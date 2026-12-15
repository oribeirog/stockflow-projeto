// Development-only SQL attribution. Never retain a statement, result row or bound parameter.
const crypto = require('node:crypto');
const fs = require('node:fs');
function installSqlProfile(Database, nativePrepare = Database.prototype.prepare) {
  const probe = new Database(':memory:');
  const prototype = Object.getPrototypeOf(nativePrepare.call(probe, 'SELECT 1'));
  probe.close();
  const originalPrepare = Database.prototype.prepare;
  const originalMethods = {};
  const statements = new WeakMap(),
    sqls = new Map(),
    scopes = new Map(),
    phases = new Map();
  const operations = [],
    stack = [],
    restorers = [];
  let phase = 'boot',
    prepares = 0,
    executions = 0;
  const stat = () => ({
    prepares: 0,
    prepareMs: 0,
    executions: 0,
    executionMs: 0,
    rows: 0,
    errors: 0,
  });
  const phaseStat = () => {
    if (!phases.has(phase)) phases.set(phase, stat());
    return phases.get(phase);
  };
  Database.prototype.prepare = function (sql, ...args) {
    let item = sqls.get(sql);
    if (!item) {
      if (sqls.size >= 1024) throw Error('Diagnostic SQL template limit');
      const normalized = sql.replace(/\s+/g, ' ').trim();
      item = {
        id: crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 16),
        sql: normalized,
        firstStack: new Error().stack
          .split('\n')
          .slice(2, 9)
          .map((x) => x.replace(process.cwd(), '<repo>')),
        ...stat(),
        contexts: {},
      };
      sqls.set(sql, item);
    }
    const context = stack.at(-1)?.name ?? 'unscoped';
    item.contexts[context] = (item.contexts[context] ?? 0) + 1;
    const p = phaseStat();
    prepares++;
    item.prepares++;
    p.prepares++;
    const start = performance.now();
    try {
      const statement = originalPrepare.call(this, sql, ...args);
      statements.set(statement, item);
      return statement;
    } catch (error) {
      item.errors++;
      p.errors++;
      throw error;
    } finally {
      const ms = performance.now() - start;
      item.prepareMs += ms;
      p.prepareMs += ms;
    }
  };
  for (const method of ['get', 'all', 'run', 'iterate']) {
    originalMethods[method] = prototype[method];
    prototype[method] = function (...args) {
      const item = statements.get(this);
      if (!item) return originalMethods[method].apply(this, args);
      const p = phaseStat(),
        start = performance.now();
      executions++;
      item.executions++;
      p.executions++;
      try {
        const value = originalMethods[method].apply(this, args);
        const rows =
          method === 'all' ? value.length : method === 'get' && value !== undefined ? 1 : 0;
        item.rows += rows;
        p.rows += rows;
        return value;
      } catch (error) {
        item.errors++;
        p.errors++;
        throw error;
      } finally {
        const ms = performance.now() - start;
        item.executionMs += ms;
        p.executionMs += ms;
      }
    };
  }
  function scope(name, fn) {
    if (!scopes.has(name))
      scopes.set(name, { calls: 0, inclusiveMs: 0, exclusiveMs: 0, prepares: 0, executions: 0 });
    const s = scopes.get(name),
      beforeP = prepares,
      beforeE = executions;
    const frame = { name, start: performance.now(), children: 0 };
    stack.push(frame);
    s.calls++;
    try {
      return fn();
    } finally {
      const elapsed = performance.now() - frame.start;
      stack.pop();
      if (stack.length) stack.at(-1).children += elapsed;
      s.inclusiveMs += elapsed;
      s.exclusiveMs += elapsed - frame.children;
      s.prepares += prepares - beforeP;
      s.executions += executions - beforeE;
    }
  }
  function wrap(object, prefix, names = Object.keys(object)) {
    for (const name of names) {
      const original = object[name];
      if (typeof original !== 'function') continue;
      object[name] = function (...args) {
        return scope(prefix + '.' + name, () => original.apply(this, args));
      };
      restorers.push(() => {
        object[name] = original;
      });
    }
  }
  function operation(name, meta, fn) {
    if (operations.length >= 1500) throw Error('Diagnostic operation limit');
    const beforeP = prepares,
      beforeE = executions,
      start = performance.now();
    try {
      return scope(name, fn);
    } finally {
      operations.push({
        name,
        ...meta,
        ms: performance.now() - start,
        prepares: prepares - beforeP,
        executions: executions - beforeE,
      });
    }
  }
  const result = () => ({
    revision: 'sql-attribution-v1',
    prepares,
    executions,
    sqls: [...sqls.values()],
    scopes: Object.fromEntries(scopes),
    phases: Object.fromEntries(phases),
    operations,
    notes: [
      'Inclusive scope times overlap; exclusive removes nested scopes only.',
      'prepare count is not live statements; WeakMap does not retain them.',
      'No parameters/results retained; iterate timing covers iterator creation only.',
      'PRAGMA/exec/transaction-control calls bypassing public prepare are not SQL execution counts.',
    ],
  });
  return {
    scope,
    wrap,
    operation,
    result,
    setPhase: (value) => {
      phase = value;
    },
    write: (file) => fs.writeFileSync(file, JSON.stringify(result(), null, 2) + '\n'),
    restore() {
      for (const restore of restorers.reverse()) restore();
      Database.prototype.prepare = originalPrepare;
      for (const [name, original] of Object.entries(originalMethods)) prototype[name] = original;
    },
  };
}
module.exports = { installSqlProfile };
