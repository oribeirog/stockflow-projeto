const { test } = require('node:test');
const assert = require('node:assert/strict');
const Database = require('better-sqlite3');
const { installSqlProfile } = require('../scripts/diagnostics/sql-profile.cjs');
const { parseArgs } = require('../scripts/diagnostics/financeiro-cli.cjs');
test('E5.3 opt-in profiling preserves the existing small defaults and large-volume gate', () => {
  assert.equal(parseArgs([]).profileSql, undefined);
  assert.equal(parseArgs(['--volume=25', '--profile-sql']).profileSql, true);
  assert.throws(() => parseArgs(['--volume=500', '--profile-sql']));
});
test('E5.3 instrumentation preserves official SQLite results, transactions, errors and restoration', () => {
  const db = new Database(':memory:');
  db.exec('CREATE TABLE demo(id INTEGER PRIMARY KEY, value TEXT)');
  const original = Database.prototype.prepare;
  const profile = installSqlProfile(Database);
  try {
    profile.setPhase('controlled');
    const put = db.prepare('INSERT INTO demo(value) VALUES (?)');
    db.transaction(() => {
      put.run('á 0001');
      put.run('15,50');
    })();
    assert.deepEqual(db.prepare('SELECT value FROM demo ORDER BY id').all(), [
      { value: 'á 0001' },
      { value: '15,50' },
    ]);
    assert.throws(
      () =>
        db.transaction(() => {
          put.run('rollback');
          throw Error('expected');
        })(),
      /expected/,
    );
    assert.equal(db.prepare('SELECT count(*) n FROM demo').get().n, 2);
    const result = profile.result();
    assert.equal(result.prepares, 3);
    assert.equal(result.executions, 5);
    assert.equal(result.phases.controlled.rows, 3);
    assert.equal(
      result.sqls.reduce((sum, x) => sum + x.prepares, 0),
      3,
    );
    assert(!JSON.stringify(result).includes('rollback'));
    assert.equal(db.pragma('integrity_check', { simple: true }), 'ok');
  } finally {
    profile.restore();
    db.close();
  }
  assert.equal(Database.prototype.prepare, original);
});
test('E5.3 nested scope attribution preserves this, return identity and original thrown error', () => {
  const profile = installSqlProfile(Database),
    failure = new Error('controlled');
  const value = {},
    object = {
      value,
      inner() {
        assert.equal(this.value, value);
        return value;
      },
      outer() {
        return this.inner();
      },
      fail() {
        throw failure;
      },
    };
  const inner = object.inner;
  profile.wrap(object, 'fixture');
  try {
    assert.equal(
      profile.operation('outer-operation', { number: 1 }, () => object.outer()),
      value,
    );
    assert.throws(
      () => object.fail(),
      (error) => error === failure,
    );
    const result = profile.result();
    assert.equal(result.scopes['fixture.inner'].calls, 1);
    assert.equal(result.scopes['fixture.outer'].calls, 1);
    assert.equal(result.scopes['fixture.fail'].calls, 1);
    assert.equal(result.operations.length, 1);
    assert.equal(result.operations[0].prepares, 0);
  } finally {
    profile.restore();
  }
  assert.equal(object.inner, inner);
});
