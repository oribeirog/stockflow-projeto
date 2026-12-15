// Synthetic schema-5 publication/migration checks. No business profile is opened.
const fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto'),
  assert = require('node:assert/strict');
const config = JSON.parse(
  Buffer.from(process.argv.find((a) => a.startsWith('--config=')).slice(9), 'base64url').toString(
    'utf8',
  ),
);
const runId = process.argv.find((a) => a.startsWith('--run-id=')).slice(9);
assert.equal(runId, config.runId);
assert(/^[0-9a-f-]{36}$/.test(runId));
const repo = path.resolve(__dirname, '../..'),
  output = path.resolve(config.output),
  log = path.join(output, 'phases.jsonl');
assert(output.startsWith(path.join(repo, '.cache/e5-1') + path.sep));
let directory,
  renameAttempts = 0,
  lockObservation = null;
const trace = (phase, extra = {}) =>
  fs.appendFileSync(
    log,
    JSON.stringify({
      at: new Date().toISOString(),
      pid: process.pid,
      phase,
      memory: process.memoryUsage(),
      ...extra,
    }) + '\n',
  );
const hash = (data) => crypto.createHash('sha256').update(data).digest('hex');
process.on('beforeExit', (code) => trace('before-exit', { code }));
process.on('exit', (code) => trace('exit', { code }));
const Native = require(path.join(repo, 'node_modules/better-sqlite3'));
const { legacyFixture } = require(path.join(repo, 'tests/helpers/catalogo-v5-fixture.cjs'));
const { snapshot } = require(path.join(repo, 'tests/helpers/financeiro-consulta-fixture.cjs'));
const { openDatabase } = require(path.join(repo, 'dist/electron/infrastructure/database'));
const rename = fs.renameSync,
  close = Native.prototype.close,
  backup = Native.prototype.backup;
const explicitFds = new Set(),
  openFd = fs.openSync,
  closeFd = fs.closeSync;
fs.openSync = function (file, ...rest) {
  const fd = openFd.call(this, file, ...rest);
  if (directory && typeof file === 'string' && path.resolve(file).startsWith(directory + path.sep))
    explicitFds.add(fd);
  return fd;
};
fs.closeSync = function (fd, ...rest) {
  const r = closeFd.call(this, fd, ...rest);
  explicitFds.delete(fd);
  return r;
};
Native.prototype.close = function (...args) {
  const file = this.name;
  const r = close.apply(this, args);
  if (directory && path.resolve(file).startsWith(directory + path.sep))
    trace('sqlite-close-returned', { file: path.relative(directory, file), open: this.open });
  return r;
};
Native.prototype.backup = async function (file, ...args) {
  trace('sqlite-backup-start');
  const r = await backup.call(this, file, ...args);
  trace('sqlite-backup-end');
  return r;
};
fs.renameSync = function (from, to) {
  if (
    directory &&
    path.resolve(from).startsWith(directory + path.sep) &&
    /\.db\.assets\.partial-[0-9a-f-]+$/.test(from)
  ) {
    renameAttempts++;
    trace('snapshot-publication', {
      attempt: renameAttempts,
      explicitOpenFdCount: explicitFds.size,
      from: path.relative(directory, from),
      to: path.relative(directory, to),
    });
    if (config.variant === 'injected' && renameAttempts === 1) {
      const error = Object.assign(new Error('Synthetic EPERM at snapshot publication'), {
        code: 'EPERM',
      });
      throw error;
    }
    if (config.variant === 'locked' && renameAttempts === 1) {
      const settings = {
        root: directory,
        runId,
        file: path.join(from, 'data/mnr-perfumes.db'),
        ready: path.join(output, 'lock-ready.json'),
        release: path.join(output, 'lock-release'),
        closed: path.join(output, 'lock-closed'),
      };
      const encoded = Buffer.from(JSON.stringify(settings), 'utf8').toString('base64');
      const helper = require('node:child_process').spawn(
        'powershell.exe',
        [
          '-NoProfile',
          '-File',
          path.join(repo, 'scripts/diagnostics/hold-file.ps1'),
          '-Config',
          encoded,
        ],
        { windowsHide: true, stdio: 'ignore' },
      );
      const waitFor = (file) => {
        const start = performance.now();
        while (!fs.existsSync(file)) {
          if (performance.now() - start > 5000) throw Error('Lock helper deadline');
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);
        }
      };
      try {
        waitFor(settings.ready);
        lockObservation = JSON.parse(
          fs.readFileSync(settings.ready, 'utf8').replace(/^\uFEFF/, ''),
        );
        trace('external-lock-acquired', {
          helperPid: lockObservation.pid,
          shareDelete: lockObservation.shareDelete,
          lockedAt: lockObservation.at,
        });
        return rename.call(this, from, to);
      } catch (error) {
        if (lockObservation) lockObservation.renameError = error.code ?? error.name;
        throw error;
      } finally {
        fs.writeFileSync(settings.release, 'release');
        waitFor(settings.closed);
        trace('external-lock-released', { helperPid: helper.pid });
      }
    }
  }
  return rename.call(this, from, to);
};
function inspect(file) {
  const db = new Native(file, { readonly: true, fileMustExist: true });
  try {
    return {
      schema: db.pragma('user_version', { simple: true }),
      snapshot: snapshot(db),
      sequences: db.prepare('SELECT * FROM sqlite_sequence ORDER BY name').all(),
      identity: db.prepare('SELECT identificador FROM metadados_banco').get(),
      integrity: db.pragma('integrity_check', { simple: true }),
      foreignKeys: db.pragma('foreign_key_check'),
    };
  } finally {
    db.close();
  }
}
function photoFiles(root) {
  const result = {};
  function walk(dir) {
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, d.name);
      if (d.isDirectory()) walk(file);
      else result[path.relative(root, file)] = hash(fs.readFileSync(file));
    }
  }
  walk(root);
  return result;
}
function oldProjection(raw) {
  return JSON.parse(raw)
    .filter(([name]) => name !== 'schema_migrations')
    .map(([name, rows]) => [
      name,
      rows.map((row) => {
        const r = { ...row };
        if (name === 'clientes' || name === 'fornecedores') delete r.data_nascimento;
        if (name === 'produtos') delete r.unidade_comercial;
        if (name === 'itens_documento') delete r.unidade_historica;
        return r;
      }),
    ]);
}
async function main() {
  assert(['plain', 'injected', 'locked'].includes(config.variant));
  trace('boot', { variant: config.variant });
  const old = await legacyFixture();
  const base =
    config.location === 'external'
      ? path.join(process.env.LOCALAPPDATA, 'Temp')
      : path.join(repo, '.local-data/test');
  fs.mkdirSync(base, { recursive: true });
  directory = fs.mkdtempSync(path.join(base, 'MENARSS-E51-fs-'));
  fs.writeFileSync(
    path.join(directory, 'e51-owner.json'),
    JSON.stringify({ purpose: 'E5.1 synthetic migration', runId }),
  );
  for (const part of ['data', 'images'])
    fs.cpSync(path.join(old.root, part), path.join(directory, part), {
      recursive: true,
      force: false,
      errorOnExist: true,
    });
  const file = path.join(directory, 'data/mnr-perfumes.db'),
    original = inspect(file),
    images = photoFiles(path.join(directory, 'images'));
  assert.equal(original.schema, 5);
  assert.equal(original.integrity, 'ok');
  assert.deepEqual(original.foreignKeys, []);
  let failure = null;
  if (['injected', 'locked'].includes(config.variant)) {
    try {
      const db = await openDatabase(
        path.join(directory, 'data'),
        'e51',
        undefined,
        path.join(directory, 'images'),
      );
      db.close();
      if (config.variant === 'injected') assert.fail('Expected injected publication failure');
    } catch (error) {
      assert(['EPERM', 'EACCES'].includes(error.code), error.message);
      failure = { code: error.code };
    }
    if (failure) {
      const after = inspect(file);
      assert.equal(after.schema, 5);
      assert.equal(after.snapshot, original.snapshot);
      assert.deepEqual(photoFiles(path.join(directory, 'images')), images);
      const names = fs.readdirSync(path.join(directory, 'data/backups'));
      assert(names.some((n) => n.includes('.assets.partial-')));
      assert(!names.some((n) => n.endsWith('.assets') || n.endsWith('.db.json')));
      trace('failed-publication-preserves-origin', {
        schema: after.schema,
        snapshotSha256: hash(after.snapshot),
        partialPreserved: true,
        completedProtection: false,
      });
    }
  }
  trace('official-open-start');
  let db = await openDatabase(
    path.join(directory, 'data'),
    'e51',
    undefined,
    path.join(directory, 'images'),
  );
  let migrated;
  try {
    assert.equal(db.pragma('user_version', { simple: true }), 7);
    assert.equal(db.pragma('integrity_check', { simple: true }), 'ok');
    assert.deepEqual(db.pragma('foreign_key_check'), []);
    migrated = snapshot(db);
    assert.deepEqual(oldProjection(migrated), oldProjection(original.snapshot));
    assert.deepEqual(
      db.prepare('SELECT * FROM sqlite_sequence ORDER BY name').all(),
      original.sequences,
    );
  } finally {
    db.close();
  }
  trace('official-open-end');
  db = await openDatabase(
    path.join(directory, 'data'),
    'e51',
    undefined,
    path.join(directory, 'images'),
  );
  try {
    assert.equal(snapshot(db), migrated);
  } finally {
    db.close();
  }
  const finalImages = photoFiles(path.join(directory, 'images'));
  assert.deepEqual(finalImages, images);
  const protections = fs.readdirSync(path.join(directory, 'data/backups'));
  assert(protections.some((n) => n.endsWith('.assets')));
  assert(protections.some((n) => n.endsWith('.db.json')));
  fs.writeFileSync(
    path.join(output, 'result.json'),
    JSON.stringify(
      {
        runId,
        directory,
        variant: config.variant,
        location: config.location,
        originalSchema: 5,
        finalSchema: 7,
        failure,
        lockObservation,
        renameAttempts,
        logicalDataPreserved: true,
        photosPreserved: true,
        reopened: true,
        protections,
        explicitFdsAtEnd: explicitFds.size,
      },
      null,
      2,
    ),
  );
  trace('main-end');
}
main()
  .catch((error) => {
    trace('main-error', { name: error.name, code: error.code ?? null, message: error.message });
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    fs.renameSync = rename;
    fs.openSync = openFd;
    fs.closeSync = closeFd;
    Native.prototype.close = close;
    Native.prototype.backup = backup;
  });
