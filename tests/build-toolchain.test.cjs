const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const { createServer } = require('node:http');
const { fork } = require('node:child_process');
const root = path.resolve(process.env.MENARSS_BUILD_TEST_ROOT || '.');
assert(root === process.cwd() || root.startsWith(path.join(process.cwd(), '.cache') + path.sep));
const req = createRequire(path.join(root, 'package.json'));
const from = (name) => createRequire(req.resolve(name));
const temporary = () => {
  const base = path.join(root, '.local-data/test');
  fs.mkdirSync(base, { recursive: true });
  return fs.mkdtempSync(path.join(base, 'e56b-toolchain-'));
};

test('E5.6 build overrides resolve only reviewed consumers with dual-module APIs', async () => {
  for (const consumer of ['app-builder-lib', '@electron/universal']) {
    const mm = from(consumer)('minimatch');
    assert.equal(typeof mm.minimatch, 'function');
    assert.equal(typeof mm.Minimatch, 'function');
    assert.equal(from(consumer)('minimatch/package.json').version, '11.0.13');
    const esm = await import(pathToFileURL(from(consumer).resolve('minimatch')).href);
    assert.equal(typeof (esm.minimatch || esm.default.minimatch), 'function');
  }
  assert.equal(from('app-builder-lib')('tar/package.json').version, '8.1.8');
  const native = from('@electron/rebuild');
  assert.equal(native('node-gyp/package.json').version, '13.2.0');
  assert.equal(createRequire(native.resolve('node-gyp'))('tar/package.json').version, '8.1.8');
  assert.equal(typeof native('node-gyp')().parseArgv, 'function');
  const rebuild = await import(pathToFileURL(req.resolve('@electron/rebuild')).href);
  assert.equal(typeof rebuild.rebuild, 'function');
  assert.equal(typeof req('@electron/universal').makeUniversalApp, 'function');
  assert.equal(req('app-builder-lib/package.json').version, '26.18.1');
  const legacy = from('dir-compare');
  assert.equal(legacy('minimatch/package.json').version, '3.1.5');
  assert.equal(typeof legacy('minimatch'), 'function');
  assert.equal(legacy('minimatch')('item.txt', '*.txt'), true);
  const policy = req('./package.json').overrides;
  assert.equal(policy['app-builder-lib']['minimatch@>=9 <11'], '11.0.13');
  assert.equal(policy['@electron/universal']['minimatch@>=9 <11'], '11.0.13');
});

test('E5.6 builder tar creates files and its real extraction consumer strips exactly one level', async () => {
  const base = temporary(),
    source = path.join(base, 'source'),
    dest = path.join(base, 'out');
  fs.mkdirSync(path.join(source, 'bundle'), { recursive: true });
  fs.writeFileSync(path.join(source, 'bundle/nota.txt'), '\u00e1 15,50');
  const archive = path.join(base, 'bundle.tgz');
  await from('app-builder-lib')('tar').create(
    { file: archive, cwd: source, gzip: true, portable: true },
    ['bundle'],
  );
  const { extractArchive } = req('app-builder-lib/out/util/electronGet');
  await extractArchive(archive, dest);
  assert.deepEqual(fs.readdirSync(dest), ['nota.txt']);
  assert.equal(fs.readFileSync(path.join(dest, 'nota.txt'), 'utf8'), '\u00e1 15,50');
  assert.equal(fs.existsSync(dest + '.lock'), false);
});

test(
  'E5.6 real rebuild worker uses node-gyp 13 download, checksum and tar 8 input contract',
  { timeout: 30000 },
  async (context) => {
    const base = temporary(),
      source = path.join(base, 'source');
    fs.mkdirSync(path.join(source, 'node-v26.13.0/include/node'), { recursive: true });
    fs.writeFileSync(
      path.join(source, 'node-v26.13.0/include/node/fixture.h'),
      '// Synthetic header, never compiled\n',
    );
    fs.writeFileSync(path.join(source, 'node-v26.13.0/include/node/omit.txt'), 'not a header');
    const archive = path.join(base, 'headers.tgz');
    await from('app-builder-lib')('tar').create({ file: archive, cwd: source, gzip: true }, [
      'node-v26.13.0',
    ]);
    const data = fs.readFileSync(archive),
      lib = Buffer.from('synthetic library; never linked');
    const hash = (b) => createHash('sha256').update(b).digest('hex');
    const sums = Buffer.from(
      hash(data) + '  node-v26.13.0-headers.tar.gz\n' + hash(lib) + '  win-x64/node.lib\n',
    );
    const requests = [];
    const server = createServer((request, response) => {
      requests.push(request.url);
      const bytes = request.url.endsWith('/node-v26.13.0-headers.tar.gz')
        ? data
        : request.url.endsWith('/SHASUMS256.txt')
          ? sums
          : request.url.endsWith('/win-x64/node.lib')
            ? lib
            : null;
      response.writeHead(bytes ? 200 : 404);
      response.end(bytes || 'not found');
    });
    let child;
    const abort = () => {
      if (child && child.exitCode === null && child.signalCode === null) child.kill();
    };
    context.signal.addEventListener('abort', abort, { once: true });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    try {
      const worker = path.join(
        path.dirname(req.resolve('@electron/rebuild')),
        'module-type/node-gyp/worker.js',
      );
      child = fork(worker, {
        cwd: base,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
        env: { ...process.env, TEMP: base, TMP: base },
      });
      let output = '';
      child.stdout.on('data', (b) => {
        output += b;
      });
      child.stderr.on('data', (b) => {
        output += b;
      });
      const exit = new Promise((resolve, reject) => {
        child.on('error', reject);
        child.on('exit', (code, signal) => resolve({ code, signal }));
      });
      child.send({
        moduleName: 'synthetic-headers-only',
        nodeGypArgs: [
          'node',
          'node-gyp',
          'install',
          '26.13.0',
          '--arch=x64',
          '--dist-url=http://127.0.0.1:' + server.address().port,
        ],
        extraNodeGypArgs: [],
        devDir: path.join(base, 'gyp-cache'),
      });
      const result = await exit;
      assert.equal(result.code, 0, output);
      assert.equal(result.signal, null);
      const target = path.join(base, 'gyp-cache/26.13.0');
      assert.equal(
        fs.readFileSync(path.join(target, 'include/node/fixture.h'), 'utf8'),
        '// Synthetic header, never compiled\n',
      );
      assert.equal(fs.existsSync(path.join(target, 'include/node/omit.txt')), false);
      assert(fs.existsSync(path.join(target, 'installVersion')));
      assert.equal(requests.length, process.platform === 'win32' ? 3 : 2);
      if (process.platform === 'win32')
        assert(fs.readFileSync(path.join(target, 'x64/node.lib')).equals(lib));
    } finally {
      if (child && child.exitCode === null && child.signalCode === null) child.kill();
      context.signal.removeEventListener('abort', abort);
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    }
  },
);

test('E5.6 actual FileMatcher preserves whitelist, negation, partial traversal and protected exclusions', () => {
  const { FileMatcher } = req('app-builder-lib/out/fileMatcher');
  const matcher = new FileMatcher(root, path.join(root, 'unused'), (x) => x, [
    'dist/electron/**',
    'dist/shared/**',
    'dist/renderer/browser/**',
    'package.json',
  ]);
  const filter = matcher.createFilter();
  const file = { isDirectory: () => false };
  for (const name of [
    'dist/electron/main/index.js',
    'dist/shared/ipc.js',
    'dist/renderer/browser/main.js',
    'package.json',
  ])
    assert.equal(filter(path.join(root, name), file), true, name);
  for (const name of [
    '.cache/synthetic.db',
    '.local-data/test/fixture.db',
    'owner-tools/issuer.js',
    'issuer-secrets/synthetic.key',
    'backup.mnrbackup',
    'synthetic.menarss-license',
    'package-lock.json',
    'tests/fixture.json',
    'docs/test.md',
    'src/app/main.ts',
    'release/old/app.asar',
  ])
    assert.equal(filter(path.join(root, name), file), false, name);
  assert.equal(filter(path.join(root, 'dist'), { isDirectory: () => true }), true);
  const mm = from('app-builder-lib')('minimatch');
  const excluded = new FileMatcher(root, root, (x) => x, [
    '**/*',
    '!**/*.{db,mnrbackup,menarss-license}',
    '!owner-tools/**',
  ]);
  for (const name of ['data.db', 'save.mnrbackup', 'real.menarss-license', 'owner-tools/a.js'])
    assert.equal(excluded.createFilter()(path.join(root, name), file), false);
  assert.equal(mm.minimatch('native/binding.node', '**/*.@(js|node)', { dot: true }), true);
  assert.equal(mm.minimatch('native/binding.node', '*.node', { matchBase: true }), true);
});

test('E5.6 Node-API SQLite remains usable without forcing native compilation', () => {
  const db = new (req('better-sqlite3'))(':memory:');
  try {
    db.exec('CREATE TABLE sample (id INTEGER PRIMARY KEY, amount INTEGER NOT NULL) STRICT');
    db.prepare('INSERT INTO sample VALUES (?, ?)').run(1, 1550);
    assert.deepEqual(db.prepare('SELECT * FROM sample').get(), { id: 1, amount: 1550 });
    assert.equal(db.pragma('integrity_check', { simple: true }), 'ok');
  } finally {
    db.close();
  }
  const config = fs.readFileSync(path.join(root, 'electron-builder.yml'), 'utf8');
  assert.match(config, /npmRebuild: false/);
  assert.match(config, /node_modules\/better-sqlite3\/\*\*/);
});
