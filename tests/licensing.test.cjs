const { test } = require('node:test');
const assert = require('node:assert/strict');
const { generateKeyPairSync, randomUUID, sign, createHash } = require('node:crypto');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const { join, resolve } = require('node:path');
const { spawnSync } = require('node:child_process');
const {
  LicenseVerifier,
  canonicalEnvelope,
  licenseSigningBytes,
  LICENSE_MAX_BYTES,
} = require('../dist/electron/services/licensing/core');
const {
  deviceCodeFromUuid,
  isDeviceCode,
} = require('../dist/electron/services/licensing/device-code');
const { OfflineLicensing, createOfflineLicensing } = require('../dist/electron/services/licensing');

// Only in-memory ephemeral key pairs. No fixed secret, production key or signing
// implementation is shipped with the application.
function fixture() {
  const pair = generateKeyPairSync('ed25519');
  const issuer = {
    keyId: 'test-owner-1',
    publicKeySpki: pair.publicKey.export({ format: 'der', type: 'spki' }).toString('base64'),
  };
  const device = deviceCodeFromUuid('12345678-abcd-4321-9876-123456789abc');
  const payload = {
    format: 'MENARSS-LICENSE',
    version: 1,
    algorithm: 'Ed25519',
    keyId: issuer.keyId,
    licenseId: randomUUID(),
    customerId: 'customer-001',
    deviceId: device,
    type: 'permanent',
    issuedAt: '2026-12-02T12:00:00.000Z',
    expiresAt: null,
  };
  const bytes = (p = payload) =>
    canonicalEnvelope({
      payload: p,
      signature: sign(null, licenseSigningBytes(p), pair.privateKey).toString('base64url'),
    });
  const verifier = new LicenseVerifier([issuer]);
  return { pair, issuer, device, payload, bytes, verifier };
}
function folder() {
  fs.mkdirSync('.local-data/test', { recursive: true });
  return fs.mkdtempSync(resolve('.local-data/test/licensing-'));
}
const failure = (result, code) => assert.deepEqual(result, { ok: false, code });
const edited = (bytes, mutate) => {
  const obj = JSON.parse(bytes);
  mutate(obj);
  return canonicalEnvelope(obj);
};

test('D.1: real ephemeral Ed25519 key/signature verifies a permanent license without clock access', () => {
  const f = fixture(),
    bytes = f.bytes(),
    before = Buffer.from(bytes);
  assert.equal(f.pair.privateKey.asymmetricKeyType, 'ed25519');
  assert.deepEqual(f.verifier.verify(bytes, f.device), { ok: true, license: f.payload });
  assert(Object.isFrozen(f.verifier.verify(bytes, f.device).license));
  assert.deepEqual(bytes, before);
  for (const date of ['2000-01-01T00:00:00.000Z', '9999-12-31T23:59:59.999Z'])
    assert(f.verifier.verify(f.bytes({ ...f.payload, issuedAt: date }), f.device).ok);
});
test('D.1: absence, empty, truncation, malformed JSON, UTF-8 and byte limit fail closed', () => {
  const f = fixture();
  failure(f.verifier.verify(undefined, f.device), 'ABSENT');
  for (const bytes of [
    Buffer.alloc(0),
    f.bytes().subarray(0, -1),
    Buffer.from('{'),
    Buffer.from([0xc0, 0xaf]),
    Buffer.from([0xef, 0xbb, 0xbf, ...f.bytes()]),
  ])
    failure(f.verifier.verify(bytes, f.device), 'INVALID_FILE');
  failure(f.verifier.verify(Buffer.alloc(LICENSE_MAX_BYTES + 1), f.device), 'TOO_LARGE');
});
test('D.1: signature bit mutation and foreign issuer private key are rejected', () => {
  const f = fixture(),
    e = JSON.parse(f.bytes()),
    sig = Buffer.from(e.signature, 'base64url');
  sig[0] ^= 1;
  failure(
    f.verifier.verify(canonicalEnvelope({ ...e, signature: sig.toString('base64url') }), f.device),
    'INVALID_SIGNATURE',
  );
  const other = generateKeyPairSync('ed25519');
  e.signature = sign(null, licenseSigningBytes(e.payload), other.privateKey).toString('base64url');
  failure(f.verifier.verify(canonicalEnvelope(e), f.device), 'INVALID_SIGNATURE');
});
for (const [name, field, value, code] of [
  ['customer', 'customerId', 'customer-other', 'INVALID_SIGNATURE'],
  [
    'device',
    'deviceId',
    deviceCodeFromUuid('87654321-abcd-4321-9876-123456789abc'),
    'INVALID_SIGNATURE',
  ],
  ['license identity', 'licenseId', randomUUID(), 'INVALID_SIGNATURE'],
  ['issuance date', 'issuedAt', '2026-12-03T12:00:00.000Z', 'INVALID_SIGNATURE'],
  ['type', 'type', 'subscription', 'UNSUPPORTED_TYPE'],
  ['expiration', 'expiresAt', '2027-01-01T00:00:00.000Z', 'UNSUPPORTED_TYPE'],
  ['format', 'format', 'OTHER', 'UNSUPPORTED_FORMAT'],
  ['version', 'version', 2, 'UNSUPPORTED_VERSION'],
  ['algorithm', 'algorithm', 'HS256', 'UNSUPPORTED_ALGORITHM'],
  ['issuer', 'keyId', 'untrusted-owner', 'UNKNOWN_ISSUER'],
])
  test('D.1: changed ' + name + ' cannot retain original signature authorization', () => {
    const f = fixture();
    failure(
      f.verifier.verify(
        edited(f.bytes(), (e) => (e.payload[field] = value)),
        f.device,
      ),
      code,
    );
  });
test('D.1: every missing or unexpected envelope/payload field is refused', () => {
  const f = fixture(),
    e = JSON.parse(f.bytes());
  for (const field of Object.keys(e.payload)) {
    const copy = JSON.parse(f.bytes());
    delete copy.payload[field];
    failure(f.verifier.verify(Buffer.from(JSON.stringify(copy)), f.device), 'INVALID_FILE');
  }
  for (const mutation of [
    (x) => delete x.signature,
    (x) => delete x.payload,
    (x) => (x.path = 'C:/outside'),
    (x) => (x.payload.admin = true),
    (x) => (x.payload = null),
    (x) => (x.payload = []),
  ]) {
    const copy = JSON.parse(f.bytes());
    mutation(copy);
    failure(f.verifier.verify(Buffer.from(JSON.stringify(copy)), f.device), 'INVALID_FILE');
  }
});
test('D.1: strict IDs, dates and base64url reject ambiguous encodings', () => {
  const f = fixture();
  for (const [field, value] of [
    ['licenseId', '../x'],
    ['licenseId', randomUUID().toUpperCase()],
    ['customerId', 'cliente com nome'],
    ['keyId', ''],
    ['deviceId', f.device.slice(0, -1) + '!'],
  ])
    failure(
      f.verifier.verify(
        edited(f.bytes(), (e) => (e.payload[field] = value)),
        f.device,
      ),
      'INVALID_IDENTIFIER',
    );
  for (const value of [
    '2026-02-30T12:00:00.000Z',
    '2026-12-02',
    '2026-12-02T12:00:00Z',
    '2026-12-02T12:00:00.000+00:00',
  ])
    failure(
      f.verifier.verify(
        edited(f.bytes(), (e) => (e.payload.issuedAt = value)),
        f.device,
      ),
      'INVALID_DATE',
    );
  failure(
    f.verifier.verify(
      edited(f.bytes(), (e) => (e.signature += '==')),
      f.device,
    ),
    'INVALID_FILE',
  );
});
test('D.1: canonical full envelope rejects whitespace, reordered keys, duplicate keys and alternate escapes/numbers', () => {
  const f = fixture(),
    s = f.bytes().toString(),
    e = JSON.parse(s);
  for (const source of [
    s + '\n',
    ' ' + s,
    JSON.stringify(e, null, 2),
    JSON.stringify({ signature: e.signature, payload: e.payload }),
    s.replace('"version":1', '"version":1.0'),
    s.replace('"version":1', '"version":1,"version":1'),
    s.replace(
      '"customerId":"customer-001"',
      '"customerId":"customer-001","customerId":"customer-001"',
    ),
    s.replace('customer-001', 'customer-00\\u0031'),
  ])
    failure(f.verifier.verify(Buffer.from(source), f.device), 'NON_CANONICAL');
});
test('D.1: signature is domain-separated; raw JSON signature cannot authorize a license', () => {
  const f = fixture(),
    e = JSON.parse(f.bytes());
  e.signature = sign(null, Buffer.from(JSON.stringify(e.payload)), f.pair.privateKey).toString(
    'base64url',
  );
  failure(f.verifier.verify(canonicalEnvelope(e), f.device), 'INVALID_SIGNATURE');
});
test('D.1: controlled rotation trusts only compiled authorized Ed25519 public keys', () => {
  const a = fixture(),
    b = fixture();
  b.issuer.keyId = 'test-owner-2';
  b.payload.keyId = b.issuer.keyId;
  const rotating = new LicenseVerifier([a.issuer, b.issuer]);
  assert(rotating.verify(a.bytes(), a.device).ok);
  assert(rotating.verify(b.bytes(), b.device).ok);
  failure(new LicenseVerifier([b.issuer]).verify(a.bytes(), a.device), 'UNKNOWN_ISSUER');
  failure(new LicenseVerifier([]).verify(a.bytes(), a.device), 'UNKNOWN_ISSUER');
  assert.throws(() => new LicenseVerifier([a.issuer, a.issuer]));
  const rsa = generateKeyPairSync('rsa', { modulusLength: 2048 });
  assert.throws(
    () =>
      new LicenseVerifier([
        {
          keyId: 'rsa',
          publicKeySpki: rsa.publicKey.export({ format: 'der', type: 'spki' }).toString('base64'),
        },
      ]),
  );
  assert.throws(
    () =>
      new LicenseVerifier([
        {
          keyId: 'secret',
          publicKeySpki: a.pair.privateKey.export({ format: 'pem', type: 'pkcs8' }).toString(),
        },
      ]),
  );
});
test('D.1: device codes are reproducible, versioned, checksummed and disclose no raw UUID', () => {
  const raw = '12345678-abcd-4321-9876-123456789abc',
    code = deviceCodeFromUuid(raw);
  assert.equal(code, deviceCodeFromUuid('  ' + raw.toUpperCase() + '\r\n'));
  assert(isDeviceCode(code));
  assert(!code.toLowerCase().includes(raw));
  assert(!isDeviceCode(code.replace('MEN1', 'MEN2')));
  assert(!isDeviceCode(code.slice(0, -8) + '00000000'));
  for (const invalid of [
    '',
    '00000000-0000-0000-0000-000000000000',
    'FFFFFFFF-FFFF-FFFF-FFFF-FFFFFFFFFFFF',
    raw + '\n' + raw,
  ])
    assert.throws(() => deviceCodeFromUuid(invalid));
  const f = fixture();
  failure(
    f.verifier.verify(f.bytes(), deviceCodeFromUuid('99999999-abcd-4321-9876-123456789abc')),
    'DEVICE_MISMATCH',
  );
  failure(f.verifier.verify(f.bytes(), 'invalid'), 'DEVICE_UNAVAILABLE');
});
test('D.1: device reader failure is sanitized; no identity file or commercial lock is created', async () => {
  const f = fixture(),
    root = folder();
  const s = new OfflineLicensing(root, [f.issuer], async () => {
    throw new Error('private raw UUID/path');
  });
  failure(await s.status(), 'ABSENT');
  failure(await s.inspect(f.bytes()), 'DEVICE_UNAVAILABLE');
  failure(await s.storeVerified(f.bytes()), 'DEVICE_UNAVAILABLE');
  assert.deepEqual(await s.installationCode(), { ok: false, code: 'DEVICE_UNAVAILABLE' });
  assert.deepEqual(fs.readdirSync(root), []);
});
test('D.1: persistence, restart recovery, overwrite and invalid import preserve the last valid license', async () => {
  const f = fixture(),
    root = folder(),
    service = () =>
      new OfflineLicensing(root, [f.issuer], async () => ({ ok: true, code: f.device }));
  const s = service();
  assert.deepEqual(fs.readdirSync(root), []);
  assert((await s.storeVerified(f.bytes())).ok);
  const file = join(root, 'licensing/license.menarss-license'),
    before = fs.readFileSync(file);
  assert((await service().status()).ok);
  failure(await s.storeVerified(Buffer.from('invalid')), 'INVALID_FILE');
  assert.deepEqual(fs.readFileSync(file), before);
  const next = f.bytes({ ...f.payload, licenseId: randomUUID() });
  assert((await s.storeVerified(next)).ok);
  assert.equal((await service().status()).license.licenseId, JSON.parse(next).payload.licenseId);
  const copy = folder();
  fs.mkdirSync(join(copy, 'licensing'));
  fs.copyFileSync(file, join(copy, 'licensing/license.menarss-license'));
  const other = new OfflineLicensing(copy, [f.issuer], async () => ({
    ok: true,
    code: deviceCodeFromUuid('77777777-abcd-4321-9876-123456789abc'),
  }));
  failure(await other.status(), 'DEVICE_MISMATCH');
  failure(await createOfflineLicensing(root).inspect(f.bytes()), 'UNKNOWN_ISSUER');
});
test('D.1: serialized concurrent writes copy caller bytes before awaiting', async () => {
  const f = fixture(),
    root = folder(),
    s = new OfflineLicensing(root, [f.issuer], async () => ({ ok: true, code: f.device }));
  const first = f.bytes(),
    pending = s.storeVerified(first);
  first.fill(0);
  assert((await pending).ok);
  const payloads = Array.from({ length: 8 }, () => ({ ...f.payload, licenseId: randomUUID() }));
  assert((await Promise.all(payloads.map((p) => s.storeVerified(f.bytes(p))))).every((x) => x.ok));
  assert.equal((await s.status()).license.licenseId, payloads.at(-1).licenseId);
  assert.deepEqual(fs.readdirSync(join(root, 'licensing')), ['license.menarss-license']);
});
test('D.1: publication failure leaves previous license and cleans only its own staging file', async (t) => {
  const f = fixture(),
    root = folder(),
    s = new OfflineLicensing(root, [f.issuer], async () => ({ ok: true, code: f.device }));
  await s.storeVerified(f.bytes());
  const file = join(root, 'licensing/license.menarss-license'),
    before = fs.readFileSync(file);
  const original = fsp.rename;
  t.after(() => (fsp.rename = original));
  fsp.rename = async () => {
    const e = new Error('C:/sensitive disk full');
    e.code = 'ENOSPC';
    throw e;
  };
  failure(
    await s.storeVerified(f.bytes({ ...f.payload, licenseId: randomUUID() })),
    'STORAGE_ERROR',
  );
  assert.deepEqual(fs.readFileSync(file), before);
  assert.deepEqual(fs.readdirSync(join(root, 'licensing')), ['license.menarss-license']);
});
test('D.1: process loss before atomic publish never activates staging and permits later recovery', async () => {
  const f = fixture(),
    root = folder(),
    s = new OfflineLicensing(root, [f.issuer], async () => ({ ok: true, code: f.device }));
  await s.storeVerified(f.bytes());
  const next = f.bytes({ ...f.payload, licenseId: randomUUID() });
  const script = `const p=require('node:fs/promises');p.rename=async()=>process.exit(73);const {OfflineLicensing}=require('./dist/electron/services/licensing');new OfflineLicensing(process.argv[1],[JSON.parse(process.argv[2])],async()=>({ok:true,code:process.argv[3]})).storeVerified(Buffer.from(process.argv[4],'base64')).then(()=>process.exit(74));`;
  const child = spawnSync(
    process.execPath,
    ['-e', script, root, JSON.stringify(f.issuer), f.device, next.toString('base64')],
    { windowsHide: true, encoding: 'utf8', timeout: 15000 },
  );
  assert.equal(child.status, 73, child.stderr);
  assert.equal((await s.status()).license.licenseId, f.payload.licenseId);
  assert(fs.readdirSync(join(root, 'licensing')).some((x) => x.endsWith('.tmp')));
  assert((await s.storeVerified(next)).ok);
  assert.equal((await s.status()).license.licenseId, JSON.parse(next).payload.licenseId);
});
test('D.1: junctions, hardlinks, non-files and relative roots cannot redirect license I/O', async () => {
  const f = fixture(),
    root = folder(),
    outside = folder(),
    s = new OfflineLicensing(root, [f.issuer], async () => ({ ok: true, code: f.device }));
  assert.throws(
    () =>
      new OfflineLicensing('../outside', [f.issuer], async () => ({ ok: true, code: f.device })),
  );
  fs.symlinkSync(
    outside,
    join(root, 'licensing'),
    process.platform === 'win32' ? 'junction' : 'dir',
  );
  failure(await s.storeVerified(f.bytes()), 'STORAGE_ERROR');
  assert.deepEqual(fs.readdirSync(outside), []);
  failure(await s.status(), 'STORAGE_ERROR');
  fs.unlinkSync(join(root, 'licensing'));
  fs.mkdirSync(join(root, 'licensing'));
  const file = join(root, 'licensing/license.menarss-license'),
    target = join(outside, 'unrelated');
  fs.writeFileSync(target, f.bytes());
  fs.linkSync(target, file);
  failure(await s.status(), 'STORAGE_ERROR');
  failure(await s.storeVerified(f.bytes()), 'STORAGE_ERROR');
  assert.equal(fs.statSync(target).nlink, 2);
  fs.unlinkSync(file);
  fs.mkdirSync(file);
  failure(await s.storeVerified(f.bytes()), 'STORAGE_ERROR');
});
test('D.1: license is excluded from official commercial backup, schema and business data remain unchanged', async (t) => {
  const { backupFixture } = require('./helpers/backup-fixture.cjs');
  const { snapshot } = require('./helpers/financeiro-consulta-fixture.cjs');
  const { BackupController } = require('../dist/electron/services/backup/controller');
  const { readArchive } = require('../dist/electron/services/backup/format');
  const f = await backupFixture(t, true),
    crypto = fixture(),
    before = snapshot(f.db);
  const s = new OfflineLicensing(f.root, [crypto.issuer], async () => ({
    ok: true,
    code: crypto.device,
  }));
  assert((await s.storeVerified(crypto.bytes())).ok);
  assert.equal(snapshot(f.db), before);
  const destination = join(f.outputs, 'licensing-excluded.mnrbackup');
  const controller = new BackupController({
    root: f.root,
    db: f.db,
    photos: f.photos,
    version: 'test',
    protectedRoots: [f.root],
    chooseBackup: async () => destination,
    chooseRestore: async () => undefined,
    restart: () => {},
    openProtections: async () => {},
  });
  const result = await controller.create();
  assert(result);
  const manifest = await readArchive(destination);
  assert.equal(manifest.schema, 6);
  assert(manifest.files.every((x) => !x.path.includes('licens')));
  assert.equal(snapshot(f.db), before);
  const file = join(f.root, 'licensing/license.menarss-license');
  assert.equal(
    createHash('sha256').update(fs.readFileSync(file)).digest('hex'),
    createHash('sha256').update(crypto.bytes()).digest('hex'),
  );
});

test('D.1: corrupt regular license can be recovered; oversized reads are bounded', async () => {
  const f = fixture(),
    root = folder(),
    s = new OfflineLicensing(root, [f.issuer], async () => ({ ok: true, code: f.device }));
  fs.mkdirSync(join(root, 'licensing'));
  const file = join(root, 'licensing/license.menarss-license');
  fs.writeFileSync(file, Buffer.alloc(0));
  failure(await s.status(), 'INVALID_FILE');
  assert((await s.storeVerified(f.bytes())).ok);
  fs.writeFileSync(file, Buffer.alloc(LICENSE_MAX_BYTES + 1));
  failure(await s.status(), 'TOO_LARGE');
  assert((await s.storeVerified(f.bytes())).ok);
});
test('D.1: denied staging write reports storage failure and leaves prior license unchanged', async (t) => {
  const f = fixture(),
    root = folder(),
    s = new OfflineLicensing(root, [f.issuer], async () => ({ ok: true, code: f.device }));
  await s.storeVerified(f.bytes());
  const file = join(root, 'licensing/license.menarss-license'),
    before = fs.readFileSync(file);
  const original = fsp.open;
  t.after(() => (fsp.open = original));
  fsp.open = async (...args) => {
    if (args[1] === 'wx') {
      const error = new Error('private path');
      error.code = 'EACCES';
      throw error;
    }
    return original(...args);
  };
  failure(await s.storeVerified(f.bytes()), 'STORAGE_ERROR');
  assert.deepEqual(fs.readFileSync(file), before);
});
test('D.1: package auditor detects PEM, DER and JWK secrets; permits public SPKI', async () => {
  const { assertNoPrivateMaterial } = await import('../scripts/license-package-audit.mjs');
  const pair = generateKeyPairSync('ed25519');
  for (const bytes of [
    pair.privateKey.export({ format: 'pem', type: 'pkcs8' }),
    pair.privateKey.export({ format: 'der', type: 'pkcs8' }),
    Buffer.from(JSON.stringify(pair.privateKey.export({ format: 'jwk' }))),
  ])
    assert.throws(() => assertNoPrivateMaterial(Buffer.from(bytes), 'isolated-test'));
  assertNoPrivateMaterial(pair.publicKey.export({ format: 'der', type: 'spki' }), 'public');
  const renderer =
    fs.readFileSync('shared/contracts.ts', 'utf8') +
    fs.readFileSync('electron/preload/index.ts', 'utf8');
  assert(!/offlineLicensing|storeVerified|privateKey|SMBIOS/.test(renderer));
});
