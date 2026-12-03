const { test } = require('node:test');
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const { generateKeyPairSync, sign, randomUUID } = require('node:crypto');
const { OfflineLicensing } = require('../dist/electron/services/licensing');
const { deviceCodeFromUuid } = require('../dist/electron/services/licensing/device-code');
const {
  canonicalEnvelope,
  licenseSigningBytes,
} = require('../dist/electron/services/licensing/core');
const { LicensingController } = require('../dist/electron/services/licensing/controller');
const { registerLicensing } = require('../dist/electron/ipc/licensing');
const { DataGate } = require('../dist/electron/services/backup/gate');
const { CANAIS_LICENCA } = require('../dist/shared/licensing-ipc');
const {
  licenseAccessDecision,
  LICENSE_OPERATION_CLASSES,
  LICENSE_ACCESS_MODE,
} = require('../dist/electron/services/licensing/access-policy');
function fixture() {
  fs.mkdirSync('.local-data/test', { recursive: true });
  const root = fs.mkdtempSync(path.resolve('.local-data/test/license-d2-'));
  const pair = generateKeyPairSync('ed25519'),
    issuer = {
      keyId: 'ephemeral-d2',
      publicKeySpki: pair.publicKey.export({ format: 'der', type: 'spki' }).toString('base64'),
    };
  const device = deviceCodeFromUuid('12345678-abcd-4321-9876-123456789abc');
  let unavailable = false,
    selected,
    clipboard = '',
    dialogs = 0;
  const identity = async () =>
    unavailable ? { ok: false, code: 'DEVICE_UNAVAILABLE' } : { ok: true, code: device };
  const core = new OfflineLicensing(root, [issuer], identity);
  const deps = {
    core,
    issuerConfigured: true,
    chooseFile: async () => {
      dialogs++;
      return selected;
    },
    copy: (code) => (clipboard = code),
  };
  const controller = new LicensingController(deps);
  const payload = {
    format: 'MENARSS-LICENSE',
    version: 1,
    algorithm: 'Ed25519',
    keyId: issuer.keyId,
    licenseId: randomUUID(),
    customerId: 'd2-customer',
    deviceId: device,
    type: 'permanent',
    issuedAt: '2026-12-02T12:00:00.000Z',
    expiresAt: null,
  };
  const bytes = (changes = {}, otherPair = pair) => {
    const p = { ...payload, ...changes };
    return canonicalEnvelope({
      payload: p,
      signature: sign(null, licenseSigningBytes(p), otherPair.privateKey).toString('base64url'),
    });
  };
  const choose = (bytes) => {
    selected = path.join(root, randomUUID() + '.menarss-license');
    fs.writeFileSync(selected, bytes);
    return selected;
  };
  return {
    root,
    core,
    controller,
    deps,
    payload,
    bytes,
    choose,
    device,
    clipboard: () => clipboard,
    dialogs: () => dialogs,
    select: (p) => (selected = p),
    unavailable: (v) => (unavailable = v),
  };
}
test('D.2: public status, copy, cancellation, native-selected valid license and restart', async () => {
  const f = fixture();
  const first = await f.controller.status();
  assert.equal(first.state, 'absent');
  assert.equal(first.deviceCode, f.device);
  assert.equal(first.accessMode, 'preparation');
  assert.deepEqual(await f.controller.copyCode(), { codigo: f.device });
  assert.equal(f.clipboard(), f.device);
  assert.equal((await f.controller.importLicense()).outcome, 'cancelled');
  assert(!fs.existsSync(path.join(f.root, 'licensing')));
  f.choose(f.bytes());
  const imported = await f.controller.importLicense();
  assert.equal(imported.outcome, 'imported');
  assert.equal(imported.state.state, 'active');
  assert.deepEqual(
    Object.keys(imported.state.license).sort(),
    ['type', 'customerId', 'licenseId', 'issuedAt'].sort(),
  );
  const reopened = new LicensingController({
    ...f.deps,
    core: new OfflineLicensing(f.root, [], async () => ({ ok: true, code: f.device })),
    issuerConfigured: false,
  });
  assert.equal((await reopened.status()).state, 'issuer-unknown');
  assert(!JSON.stringify(imported.state).includes('signature'));
  assert.equal(f.dialogs(), 2);
});
test('D.2: hostile imports never replace a valid license and report specific failures', async () => {
  const f = fixture();
  f.choose(f.bytes());
  await f.controller.importLicense();
  const stored = path.join(f.root, 'licensing/license.menarss-license'),
    before = fs.readFileSync(stored);
  const altered = JSON.parse(f.bytes());
  altered.payload.customerId = 'tampered';
  for (const [bytes, code] of [
    [Buffer.from('invalid'), 'INVALID_FILE'],
    [canonicalEnvelope(altered), 'INVALID_SIGNATURE'],
    [f.bytes({}, generateKeyPairSync('ed25519')), 'INVALID_SIGNATURE'],
    [f.bytes({ keyId: 'unknown' }), 'UNKNOWN_ISSUER'],
    [
      f.bytes({ deviceId: deviceCodeFromUuid('87654321-abcd-4321-9876-123456789abc') }),
      'DEVICE_MISMATCH',
    ],
    [Buffer.alloc(8193), 'TOO_LARGE'],
  ]) {
    f.choose(bytes);
    const r = await f.controller.importLicense();
    assert.equal(r.code, code);
    assert.equal(r.state.state, 'active');
    assert.deepEqual(fs.readFileSync(stored), before);
  }
  f.select(path.join(f.root, 'missing.menarss-license'));
  assert.equal((await f.controller.importLicense()).code, 'READ_ERROR');
  const file = path.join(f.root, 'license.txt');
  fs.writeFileSync(file, f.bytes());
  f.select(file);
  assert.equal((await f.controller.importLicense()).code, 'UNSUPPORTED_EXTENSION');
  assert.deepEqual(fs.readFileSync(stored), before);
});
test('D.2: device and storage failures are recoverable without changing any commercial file', async () => {
  const f = fixture();
  f.unavailable(true);
  assert.equal((await f.controller.status()).state, 'device-error');
  await assert.rejects(f.controller.copyCode(), /DEVICE_UNAVAILABLE/);
  f.choose(f.bytes());
  assert.equal((await f.controller.importLicense()).code, 'DEVICE_UNAVAILABLE');
  assert(!fs.existsSync(path.join(f.root, 'licensing')));
  f.unavailable(false);
  fs.mkdirSync(path.join(f.root, 'licensing'));
  fs.mkdirSync(path.join(f.root, 'licensing/license.menarss-license'));
  assert.equal((await f.controller.status()).state, 'storage-error');
  assert.equal((await f.controller.importLicense()).code, 'STORAGE_ERROR');
});
test('D.2: stored malformed, foreign-device and unknown-issuer licenses map to separate states', async () => {
  const f = fixture();
  fs.mkdirSync(path.join(f.root, 'licensing'));
  const file = path.join(f.root, 'licensing/license.menarss-license');
  for (const [bytes, state] of [
    [Buffer.from('{}'), 'invalid'],
    [
      f.bytes({ deviceId: deviceCodeFromUuid('87654321-abcd-4321-9876-123456789abc') }),
      'different-device',
    ],
    [f.bytes({ keyId: 'unknown' }), 'issuer-unknown'],
  ]) {
    fs.writeFileSync(file, bytes);
    assert.equal((await f.controller.status()).state, state);
  }
});
test('D.2: one native import at a time; busy call does not create a second dialog', async () => {
  const f = fixture();
  let release,
    dialogs = 0;
  const c = new LicensingController({
    ...f.deps,
    chooseFile: () => {
      dialogs++;
      return new Promise((r) => (release = r));
    },
  });
  const pending = c.importLicense();
  const busy = await c.importLicense();
  assert.equal(busy.code, 'BUSY');
  assert.equal(dialogs, 1);
  release(undefined);
  assert.equal((await pending).outcome, 'cancelled');
});
test('D.2: three zero-argument IPC channels validate sender, main frame, URL and arity before every operation', async () => {
  const f = fixture(),
    frame = { url: 'mnr://app/index.html#/configuracoes/licenca' },
    contents = { mainFrame: frame },
    window = { webContents: contents },
    event = { sender: contents, senderFrame: frame };
  const handlers = new Map(),
    gate = new DataGate();
  registerLicensing(window, 'mnr://app/index.html', f.controller, gate, {
    handle: (ch, fn) => handlers.set(ch, fn),
  });
  assert.deepEqual([...handlers.keys()].sort(), Object.values(CANAIS_LICENCA).sort());
  for (const handler of handlers.values()) {
    for (const bad of [
      { ...event, sender: {} },
      { ...event, senderFrame: { url: frame.url } },
      { ...event, senderFrame: null },
    ])
      await assert.rejects(handler(bad), /não autorizada/);
    const old = frame.url;
    frame.url = 'https://evil.example';
    await assert.rejects(handler(event), /não autorizada/);
    frame.url = old;
    for (const payload of [{ path: 'C:/arbitrary' }, null, 1, 'valid'])
      await assert.rejects(handler(event, payload), /não autorizada/);
  }
  assert.equal(f.dialogs(), 0);
  assert.equal((await handlers.get(CANAIS_LICENCA.consultar)(event)).data.state, 'absent');
  const locked = gate.protect(async () => {
    assert.equal((await handlers.get(CANAIS_LICENCA.importar)(event)).error.code, 'BUSY');
  });
  await locked;
  assert.equal(f.dialogs(), 0);
});
test('D.2: access policy inventories all channels, keeps recovery available, and never enforces normally', () => {
  const channels = [];
  function collect(value) {
    if (typeof value === 'string') channels.push(value);
    else for (const item of Object.values(value)) collect(item);
  }
  for (const file of fs.readdirSync('dist/shared').filter((f) => f.endsWith('.js'))) {
    for (const [key, value] of Object.entries(require('../dist/shared/' + file)))
      if (key.startsWith('CANAIS_') || key === 'STATUS_CHANNEL') collect(value);
  }
  assert.deepEqual(Object.keys(LICENSE_OPERATION_CLASSES).sort(), channels.sort());
  assert.equal(LICENSE_ACCESS_MODE, 'preparation');
  for (const channel of channels) {
    assert(licenseAccessDecision(channel, false).allowed);
    const c = LICENSE_OPERATION_CLASSES[channel];
    assert.equal(
      licenseAccessDecision(channel, false, 'enforced').allowed,
      c !== 'commercial-write',
    );
    assert(licenseAccessDecision(channel, true, 'enforced').allowed);
  }
  assert(!licenseAccessDecision('unknown:future-write', true, 'enforced').allowed);
  assert(licenseAccessDecision('unknown:future-write', false).allowed);
  for (const channel of [
    'vendas:confirmar',
    'compras:confirmar',
    'estoque:registrar-saida',
    'financeiro:registrar-recebimento',
    'catalogo-planilha:confirmar',
  ])
    assert.equal(LICENSE_OPERATION_CLASSES[channel], 'commercial-write');
});
