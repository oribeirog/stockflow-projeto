const { test } = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  fsp = require('node:fs/promises'),
  path = require('node:path');
const { randomBytes, randomUUID } = require('node:crypto');
const { IssuerVault } = require('../owner-tools/licensing/vault.cjs');
const { deviceCodeFromUuid } = require('../dist/electron/services/licensing/device-code');
const { LicenseVerifier } = require('../dist/electron/services/licensing/core');
const { OfflineLicensing } = require('../dist/electron/services/licensing');
const {
  LicenseAuthority,
  DeviceIdentityCache,
} = require('../dist/electron/services/licensing/authority');
const { licensedRegistrar } = require('../dist/electron/ipc/licensed-registrar');
const { LICENSE_OPERATION_CLASSES } = require('../dist/electron/services/licensing/access-policy');
const { criarHandlersCadastros } = require('../dist/electron/ipc/cadastros');
const { criarHandlersVendas } = require('../dist/electron/ipc/vendas');
const { criarHandlersCompras } = require('../dist/electron/ipc/compras');
const { criarHandlersEstoque } = require('../dist/electron/ipc/estoque');
const { criarHandlersConsultasFinanceiras } = require('../dist/electron/ipc/financeiro');
const { snapshot } = require('./helpers/financeiro-consulta-fixture.cjs');
function directory() {
  fs.mkdirSync('.local-data/test', { recursive: true });
  return fs.mkdtempSync(path.resolve('.local-data/test/d3-'));
}
const device = deviceCodeFromUuid('12345678-abcd-4321-9876-123456789abc');
const other = deviceCodeFromUuid('87654321-abcd-4321-9876-123456789abc');
async function fixture(t) {
  const root = directory(),
    password = Buffer.from(randomBytes(32).toString('base64'));
  await IssuerVault.initialize(root, password, {
    keyId: 'ephemeral-owner-d3',
    purpose: 'isolated-test',
  });
  const vault = await IssuerVault.open(root, password);
  t.after(() => {
    vault.close();
    password.fill(0);
  });
  return { root, password, vault };
}
test('D.3 issuer: encrypted PKCS8, strong password, authenticated history, wrong password/key access and no private export', async (t) => {
  const f = await fixture(t),
    bytes = fs.readFileSync(path.join(f.root, 'issuer-vault.json'));
  for (const keyId of [undefined, null, '', '../invalid']) {
    const empty = directory();
    await assert.rejects(
      IssuerVault.initialize(empty, f.password, { keyId, purpose: 'isolated-test' }),
    );
    assert.equal(fs.readdirSync(empty).length, 0);
  }
  assert(!bytes.includes('PRIVATE KEY'));
  assert(!bytes.includes('pkcs8'));
  assert.equal(JSON.stringify(f.vault), '{}');
  assert.equal(JSON.parse(bytes).header.cipher, 'aes-256-gcm');
  assert.equal(JSON.parse(bytes).header.N, 32768);
  await assert.rejects(
    IssuerVault.open(f.root, Buffer.from(randomBytes(32).toString('base64'))),
    /VAULT_PASSWORD_OR_INTEGRITY/,
  );
  await assert.rejects(IssuerVault.open(directory(), f.password));
  await assert.rejects(
    IssuerVault.initialize(f.root, f.password, { keyId: 'duplicate', purpose: 'isolated-test' }),
  );
  await assert.rejects(
    IssuerVault.initialize(directory(), Buffer.from('short'), {
      keyId: 'test',
      purpose: 'isolated-test',
    }),
  );
  const doc = JSON.parse(bytes);
  doc.ciphertext = doc.ciphertext.replace(/^./, (c) => (c === 'A' ? 'B' : 'A'));
  fs.writeFileSync(path.join(f.root, 'issuer-vault.json'), JSON.stringify(doc));
  await assert.rejects(IssuerVault.open(f.root, f.password), /VAULT_PASSWORD_OR_INTEGRITY/);
  fs.writeFileSync(path.join(f.root, 'issuer-vault.json'), bytes);
});
test('D.3 issuer: exact V1 emission, device binding, tampering, unknown issuer, duplicate prevention, resend and transfer', async (t) => {
  const f = await fixture(t),
    issued = await f.vault.emit({ customerId: 'store-01', deviceId: device });
  const bytes = fs.readFileSync(issued.file),
    pub = f.vault.publicInfo().manifest;
  const v = new LicenseVerifier([{ keyId: pub.keyId, publicKeySpki: pub.publicKeySpki }]);
  const result = v.verify(bytes, device);
  assert(result.ok);
  assert.equal(result.license.customerId, 'store-01');
  assert.equal(result.license.type, 'permanent');
  assert.equal(v.verify(bytes, other).code, 'DEVICE_MISMATCH');
  assert.equal(new LicenseVerifier([]).verify(bytes, device).code, 'UNKNOWN_ISSUER');
  const bad = Buffer.from(bytes);
  bad[20] ^= 1;
  assert(!v.verify(bad, device).ok);
  await assert.rejects(
    f.vault.emit({ customerId: 'store-01', deviceId: device }),
    /ALREADY_ISSUED/,
  );
  await assert.rejects(
    f.vault.emit({ customerId: 'new', deviceId: device, keyId: 'wrong' }),
    /ISSUE_INPUT_INVALID/,
  );
  for (const input of [
    { customerId: '../bad', deviceId: device },
    { customerId: 'x', deviceId: 'MEN1-invalid' },
    { customerId: 'x', deviceId: device, issuedAt: 'invalid' },
    { customerId: 'x', deviceId: device, licenseId: 'invalid' },
  ])
    await assert.rejects(f.vault.emit(input));
  await f.vault.resend(issued.licenseId);
  assert.deepEqual(fs.readFileSync(issued.file), bytes);
  assert.equal(f.vault.history().length, 1);
  assert.equal(f.vault.history()[0].resends.length, 1);
  const transfer = await f.vault.emit({
    customerId: 'store-01',
    deviceId: other,
    previousLicenseId: issued.licenseId,
    notes: 'Transferencia autorizada',
  });
  assert(v.verify(fs.readFileSync(transfer.file), other).ok);
  assert.equal(f.vault.history()[1].previousLicenseId, issued.licenseId);
  assert.equal(f.vault.history()[1].kind, 'transfer');
  assert(v.verify(bytes, device).ok, 'Offline old license is not magically revoked');
  const reopened = await IssuerVault.open(f.root, f.password);
  assert.equal(reopened.history().length, 2);
  reopened.close();
});
test('D.3 issuer: record failure publishes nothing; interrupted outbox is pending, recoverable and never duplicated', async (t) => {
  const f = await fixture(t),
    rename = fsp.rename,
    link = fsp.link;
  t.after(() => {
    fsp.rename = rename;
    fsp.link = link;
  });
  fsp.rename = async () => {
    throw Error('injected record failure');
  };
  await assert.rejects(f.vault.emit({ customerId: 'before', deviceId: device }));
  assert.equal(f.vault.history().length, 0);
  assert(!fs.existsSync(path.join(f.root, 'outbox')));
  fsp.rename = rename;
  fsp.link = async (a, b) => {
    if (String(b).endsWith('.menarss-license')) throw Error('injected publication failure');
    return link(a, b);
  };
  await assert.rejects(
    f.vault.emit({ customerId: 'pending', deviceId: device }),
    /EXPORT_PENDING_RETRY/,
  );
  assert.equal(f.vault.history()[0].state, 'pending-export');
  fsp.link = link;
  const recovered = await f.vault.recover();
  assert.equal(recovered.length, 1);
  assert.equal(f.vault.history()[0].state, 'exported');
  assert.equal(f.vault.history().length, 1);
  assert.equal((await f.vault.recover()).length, 0);
});
test('D.3 issuer: stale sessions cannot lose administrative history; encrypted backup recovers key and licenses', async (t) => {
  const f = await fixture(t),
    stale = await IssuerVault.open(f.root, f.password);
  t.after(() => stale.close());
  await f.vault.emit({ customerId: 'first', deviceId: device });
  await assert.rejects(
    stale.emit({ customerId: 'second', deviceId: device }),
    /VAULT_CHANGED_REOPEN/,
  );
  const copy = directory();
  await f.vault.backup(path.join(copy, 'issuer-vault.json'));
  const recovered = await IssuerVault.open(copy, f.password);
  assert.equal(recovered.history().length, 1);
  assert.equal(recovered.publicInfo().fingerprint, f.vault.publicInfo().fingerprint);
  recovered.close();
});
test('D.3 build: commercial package refuses empty trust, disabled protection, development and ephemeral provenance', async () => {
  const { spawnSync } = require('node:child_process');
  const before = fs.readFileSync('dist/electron/services/licensing/build-profile.js');
  for (const args of [
    ['scripts/package.mjs', '--commercial', '--dir'],
    ['scripts/license-build-profile.mjs'],
    [
      'owner-tools/licensing/cli.cjs',
      'init',
      '--vault',
      path.resolve('.cache/forbidden-production'),
      '--key-id',
      'owner-real',
    ],
    ['owner-tools/licensing/cli.cjs', 'init', '--password', 'ARGUMENT_MUST_NOT_BE_ECHOED'],
  ]) {
    const result = spawnSync(process.execPath, args, {
      encoding: 'utf8',
      windowsHide: true,
      timeout: 10000,
    });
    assert.notEqual(result.status, 0);
    assert(!(result.stdout + result.stderr).includes('ARGUMENT_MUST_NOT_BE_ECHOED'));
  }
  assert.deepEqual(fs.readFileSync('dist/electron/services/licensing/build-profile.js'), before);
  const { validateBuildProfile, writeBuildProfile, decodeBuildProfile } = await import(
    '../scripts/license-build-profile.mjs'
  );
  assert.equal(decodeBuildProfile(before.toString()).kind, 'development');
  assert.throws(() => decodeBuildProfile(before.toString() + '\nprocess.exit(0);'));
  assert.throws(() =>
    validateBuildProfile(
      { kind: 'commercial', enforcement: 'enforced', issuers: [], provenance: [] },
      'commercial',
    ),
  );
  assert.throws(() =>
    validateBuildProfile(
      { kind: 'commercial', enforcement: 'preparation', issuers: [], provenance: [] },
      'commercial',
    ),
  );
  assert.throws(() =>
    validateBuildProfile(
      { kind: 'development', enforcement: 'preparation', issuers: [], provenance: [] },
      'commercial',
    ),
  );
  const root = directory(),
    password = Buffer.from(randomBytes(32).toString('base64'));
  await IssuerVault.initialize(root, password, {
    keyId: 'ephemeral-build',
    purpose: 'isolated-test',
  });
  const v = await IssuerVault.open(root, password);
  try {
    const p = v.publicInfo().manifest;
    const target = path.join(root, 'profile.cjs');
    assert.throws(() => writeBuildProfile('commercial', [p], target));
    const profile = writeBuildProfile('isolated-test', [p], target);
    assert.equal(profile.enforcement, 'enforced');
    assert.deepEqual(decodeBuildProfile(fs.readFileSync(target, 'utf8')), profile);
    assert.throws(() => decodeBuildProfile(fs.readFileSync(target, 'utf8') + '\nprocess.exit(0);'));
    assert.equal(require(target).LICENSE_BUILD_PROFILE.kind, 'isolated-test');
  } finally {
    v.close();
    password.fill(0);
  }
  const { safeLocation } = require('../owner-tools/licensing/cli.cjs');
  await assert.rejects(safeLocation(path.resolve('.cache/real-production-key')));
  await assert.rejects(safeLocation(path.join(require('node:os').tmpdir(), 'production-key')));
});
test('D.3 identity cache: coalescing, bounded monotonic lifetime, failure and explicit invalidation', async () => {
  let calls = 0,
    now = 0;
  const cache = new DeviceIdentityCache(
    async () => {
      calls++;
      return { ok: true, code: device };
    },
    () => now,
  );
  await Promise.all(Array.from({ length: 100 }, () => cache.read()));
  assert.equal(calls, 1);
  now = 59999;
  await cache.read();
  assert.equal(calls, 1);
  now = 60001;
  await cache.read();
  assert.equal(calls, 2);
  cache.invalidate();
  await cache.read();
  assert.equal(calls, 3);
  const bad = new DeviceIdentityCache(async () => {
    throw Error('private details');
  });
  assert.deepEqual(await bad.read(), { ok: false, code: 'DEVICE_UNAVAILABLE' });
});
test('D.3 authority: all 112 actual categories deny writes and unknown handlers, allow queries/recovery/export/activation', async () => {
  let calls = 0,
    reads = 0;
  const a = new LicenseAuthority(
    async () => {
      reads++;
      return { ok: false, code: 'ABSENT' };
    },
    'enforced',
    () => {},
  );
  for (const [channel, category] of Object.entries(LICENSE_OPERATION_CLASSES)) {
    const result = await a.run(channel, () => {
      calls++;
      return { ok: true };
    });
    assert.equal(result.ok, category !== 'commercial-write', channel);
  }
  assert.equal(reads, 31);
  assert.equal(calls, 81);
  assert.equal(
    (
      await a.run('unknown:write', () => {
        throw Error('must not execute');
      })
    ).error.code,
    'LICENSE_REQUIRED',
  );
});
test('D.3 authority: real commercial handlers cannot mutate any table through direct protected IPC', async (t) => {
  const { backupFixture } = require('./helpers/backup-fixture.cjs');
  const f = await backupFixture(t, true),
    before = snapshot(f.db);
  const frame = { url: 'mnr://app/index.html' },
    webContents = { mainFrame: frame },
    window = { webContents },
    event = { sender: webContents, senderFrame: frame };
  const handlers = new Map();
  let auth = 0;
  const authority = new LicenseAuthority(
    async () => {
      auth++;
      return { ok: false, code: 'DEVICE_UNAVAILABLE' };
    },
    'enforced',
    () => {},
  );
  const registrar = licensedRegistrar(window, frame.url, authority, {
    handle: (c, h) => handlers.set(c, h),
  });
  for (const [channel, fn] of [
    ...criarHandlersCadastros(f.db, 'test'),
    ...criarHandlersVendas(f.db, 'test'),
    ...criarHandlersCompras(f.db, 'test'),
    ...criarHandlersEstoque(f.db, 'test'),
    ...criarHandlersConsultasFinanceiras(f.db, undefined, 'test'),
  ])
    registrar.handle(channel, (_e, ...args) => fn(...args));
  for (const channel of [
    'cadastros:produtos:salvar',
    'vendas:confirmar',
    'compras:confirmar',
    'estoque:registrar-saida',
    'financeiro:registrar-recebimento',
  ]) {
    const r = await handlers.get(channel)(event, {});
    assert.equal(r.error.code, 'LICENSE_REQUIRED');
  }
  assert.equal(snapshot(f.db), before);
  assert((await handlers.get('cadastros:produtos:listar')(event, {})).ok);
  await assert.rejects(
    async () => handlers.get('vendas:confirmar')({ ...event, sender: {} }, {}),
    /não autorizada/,
  );
  assert.equal(auth, 5);
});
test('D.3 concurrency: started transaction finishes, import serializes, later writes see invalid state without stale license cache', async () => {
  let valid = true,
    release,
    started,
    invalidations = 0;
  const began = new Promise((r) => (started = r));
  const a = new LicenseAuthority(
    async () => (valid ? { ok: true, license: {} } : { ok: false, code: 'INVALID_SIGNATURE' }),
    'enforced',
    () => invalidations++,
  );
  const first = a.run('vendas:confirmar', async () => {
    started();
    await new Promise((r) => (release = r));
    return 'committed';
  });
  await began;
  const imported = a.run('licenca:importar', () => {
    valid = false;
    return 'changed';
  });
  const next = a.run('compras:confirmar', () => {
    throw Error('stale authorization');
  });
  release();
  assert.equal(await first, 'committed');
  assert.equal(await imported, 'changed');
  assert.equal((await next).error.code, 'LICENSE_REQUIRED');
  assert.equal(invalidations, 2);
});
test('D.3 fresh file validation: valid license permits, adulterated file denies next write; valid reimport/reopen restores access', async (t) => {
  const f = await fixture(t),
    issued = await f.vault.emit({ customerId: 'bound', deviceId: device }),
    p = f.vault.publicInfo().manifest,
    root = directory();
  const service = () =>
    new OfflineLicensing(root, [{ keyId: p.keyId, publicKeySpki: p.publicKeySpki }], async () => ({
      ok: true,
      code: device,
    }));
  const core = service(),
    bytes = fs.readFileSync(issued.file);
  assert((await core.storeVerified(bytes)).ok);
  const a = new LicenseAuthority(
    () => core.status(),
    'enforced',
    () => {},
  );
  assert.equal(await a.run('vendas:confirmar', () => 42), 42);
  fs.writeFileSync(path.join(root, 'licensing/license.menarss-license'), 'tampered');
  assert.equal((await a.run('vendas:confirmar', () => 43)).error.code, 'LICENSE_REQUIRED');
  assert(!(await core.storeVerified(Buffer.from('invalid'))).ok);
  assert((await core.storeVerified(bytes)).ok);
  assert((await service().status()).ok);
  assert.equal(await a.run('estoque:registrar-entrada', () => 44), 44);
});

test('E.2 real person handlers deny birth-date writes without a license and permit them with an isolated signed license', async (t) => {
  const owner = await fixture(t);
  const { backupFixture } = require('./helpers/backup-fixture.cjs');
  const f = await backupFixture(t, true);
  const p = owner.vault.publicInfo().manifest;
  const license = new OfflineLicensing(
    f.root,
    [{ keyId: p.keyId, publicKeySpki: p.publicKeySpki }],
    async () => ({ ok: true, code: device }),
  );
  const authority = new LicenseAuthority(
    () => license.status(),
    'enforced',
    () => {},
  );
  const frame = { url: 'mnr://app/index.html' },
    webContents = { mainFrame: frame };
  const event = { sender: webContents, senderFrame: frame },
    handlers = new Map();
  const registrar = licensedRegistrar({ webContents }, frame.url, authority, {
    handle: (c, h) => handlers.set(c, h),
  });
  for (const [channel, fn] of criarHandlersCadastros(f.db, 'test'))
    registrar.handle(channel, (_e, ...args) => fn(...args));
  const before = snapshot(f.db);
  const commands = ['clientes', 'fornecedores'].map((path) => ({
    path,
    command: {
      operacaoId: randomUUID(),
      motivo: 'Ensaio E2',
      dados: { nome: 'Nascimento protegido', dataNascimento: '2000-02-29' },
    },
  }));
  for (const { path, command } of commands)
    assert.equal(
      (await handlers.get(`cadastros:${path}:salvar`)(event, command)).error.code,
      'LICENSE_REQUIRED',
    );
  assert.equal(snapshot(f.db), before);
  const issued = await owner.vault.emit({ customerId: 'isolated-e2', deviceId: device });
  assert((await license.storeVerified(fs.readFileSync(issued.file))).ok);
  for (const { path, command } of commands) {
    const r = await handlers.get(`cadastros:${path}:salvar`)(event, command);
    assert(r.ok);
    assert.equal(r.data.dataNascimento, '2000-02-29');
    assert.deepEqual(await handlers.get(`cadastros:${path}:salvar`)(event, command), r);
  }
});
