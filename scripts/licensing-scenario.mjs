// External inspector harness only. It never ships and never installs a test trust
// anchor into the production service. Private keys remain in this parent process.
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign, randomUUID, createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { pause } from './exportacoes-cdp.mjs';
const require = createRequire(import.meta.url);
const {
  canonicalEnvelope,
  licenseSigningBytes,
} = require('../dist/electron/services/licensing/core');
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const service =
  "process.mainModule.require(__e.app.getAppPath()+'/dist/electron/main/index.js').offlineLicensing";
let sequence = 0;
// The existing main inspector helper intentionally evaluates synchronously.
// Poll an external test-owned promise slot instead of treating a Promise as its
// result or holding Electron's main thread in a CDP awaitPromise operation.
export async function mainAsync(m, expression) {
  const slot = JSON.stringify('__licenseProbe' + ++sequence);
  await m(
    `globalThis[${slot}]={done:false};Promise.resolve().then(()=>(${expression})).then(value=>globalThis[${slot}]={done:true,value},()=>globalThis[${slot}]={done:true,failed:true});undefined`,
  );
  try {
    for (let i = 0; i < 1000; i++) {
      const result = await m(`globalThis[${slot}]`);
      if (result.done) {
        assert(!result.failed, 'Main license probe rejected');
        return result.value;
      }
      await pause(20);
    }
    throw new Error('Main license probe timed out');
  } finally {
    await m(`delete globalThis[${slot}]`);
  }
}

export async function licensingRuntimeStart({ e, m, root }) {
  assert(!existsSync(join(root, 'licensing')), 'Startup must not create license state');
  assert.equal((await mainAsync(m, `${service}.status()`)).code, 'ABSENT');
  const started = performance.now(),
    identity = await mainAsync(m, `${service}.installationCode()`);
  assert(identity.ok, 'Windows CIM identity unavailable in this tested environment');
  assert.equal((await mainAsync(m, `${service}.installationCode()`)).code, identity.code);
  assert.equal(await e('document.documentElement.dataset.theme'), 'light');
  assert.deepEqual(
    await e('Object.keys(window.mnrApi.licenca).sort()'),
    ['consultar', 'copiarCodigo', 'importar'].sort(),
  );
  const pair = generateKeyPairSync('ed25519');
  const issuer = {
    keyId: 'isolated-runtime-owner',
    publicKeySpki: pair.publicKey.export({ format: 'der', type: 'spki' }).toString('base64'),
  };
  const payload = {
    format: 'MENARSS-LICENSE',
    version: 1,
    algorithm: 'Ed25519',
    keyId: issuer.keyId,
    licenseId: randomUUID(),
    customerId: 'isolated-test-customer',
    deviceId: identity.code,
    type: 'permanent',
    issuedAt: '2026-12-02T12:00:00.000Z',
    expiresAt: null,
  };
  const bytes = canonicalEnvelope({
    payload,
    signature: sign(null, licenseSigningBytes(payload), pair.privateKey).toString('base64url'),
  });
  const encoded = JSON.stringify(bytes.toString('base64'));
  assert.equal(
    (await mainAsync(m, `${service}.inspect(Buffer.from(${encoded},'base64'))`)).code,
    'UNKNOWN_ISSUER',
  );
  const result = await mainAsync(
    m,
    `(async()=>{const {OfflineLicensing}=process.mainModule.require(__e.app.getAppPath()+'/dist/electron/services/licensing');const s=new OfflineLicensing(${JSON.stringify(root)},[${JSON.stringify(issuer)}],async()=>({ok:true,code:${JSON.stringify(identity.code)}}));const result=await s.storeVerified(Buffer.from(${encoded},'base64'));const restored=await s.status();return {result,restored};})()`,
  );
  assert(result.result.ok);
  assert(result.restored.ok);
  const file = join(root, 'licensing/license.menarss-license');
  assert.equal(digest(readFileSync(file)), digest(bytes));
  return {
    deviceCode: identity.code,
    deviceCodeHash: digest(Buffer.from(identity.code)),
    licenseHash: digest(bytes),
    identityMs: performance.now() - started,
  };
}

export async function licensingRuntimeCheckpoint({ m, root, state }) {
  assert.equal((await mainAsync(m, `${service}.installationCode()`)).code, state.deviceCode);
  // Test owner was deliberately NOT added to the shipped trust store. The app
  // must still start and perform all commercial/backup operations normally.
  assert.equal((await mainAsync(m, `${service}.status()`)).code, 'UNKNOWN_ISSUER');
  assert.equal(
    digest(readFileSync(join(root, 'licensing/license.menarss-license'))),
    state.licenseHash,
  );
}
export async function licensingRuntimeFinish({ m, root, state, manifest, mode }) {
  await licensingRuntimeCheckpoint({ m, root, state });
  assert.equal(manifest.schema, 6);
  assert(manifest.files.every((f) => !f.path.includes('licens')));
  mkdirSync('.cache/licensing', { recursive: true });
  writeFileSync(
    `.cache/licensing/runtime-${mode}.json`,
    JSON.stringify(
      {
        mode,
        identityVersion: 'MEN1',
        deviceCodeHash: state.deviceCodeHash,
        licenseHash: state.licenseHash,
        identityMs: state.identityMs,
        productionIssuerAccepted: false,
        firstRelaunchPreserved: true,
        secondOpeningPreserved: true,
        excludedFromBackup: true,
        schema: manifest.schema,
        noRendererApi: true,
        defaultTheme: 'light',
      },
      null,
      2,
    ),
  );
  console.log('LICENSING_RUNTIME_BACKUP_REOPEN_OK', mode);
}
