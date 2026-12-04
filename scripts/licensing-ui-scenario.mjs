import assert from 'node:assert/strict';
import { generateKeyPairSync, sign, randomUUID, createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { pause } from './exportacoes-cdp.mjs';
import { selectTheme } from './theme-scenario.mjs';
import { mainAsync } from './licensing-scenario.mjs';
const require = createRequire(import.meta.url);
const {
  canonicalEnvelope,
  licenseSigningBytes,
} = require('../dist/electron/services/licensing/core');
const { deviceCodeFromUuid } = require('../dist/electron/services/licensing/device-code');
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const core =
  "process.mainModule.require(__e.app.getAppPath()+'/dist/electron/main/index.js').offlineLicensing";

async function route({ e, until }) {
  await e("location.hash='#/configuracoes/licenca'");
  await until(
    "!!document.querySelector('mnr-license #licenca-situacao') && !document.querySelector('#licenca-atualizar button').disabled",
  );
}
async function refresh(ctx) {
  await ctx.e("document.querySelector('#licenca-atualizar button').click()");
  await ctx.until("!document.querySelector('#licenca-atualizar button').disabled");
}
async function importFile(ctx, file, expected) {
  if (file) await ctx.m(`__open.push(${JSON.stringify(file)})`);
  await ctx.e("document.querySelector('#licenca-importar button').click()");
  await ctx.until(
    `document.querySelector('#licenca-mensagem')?.innerText.includes(${JSON.stringify(expected)}) && !document.querySelector('#licenca-importar button').disabled`,
  );
  assert(
    !(await ctx.e("document.querySelector('#licenca-mensagem').innerText")).includes(ctx.root),
  );
}
async function bindTestController(ctx, state, unavailable = false) {
  // External inspector-only replacement of the three registered handlers. No test
  // switch, public key, private key, or alternative trust path enters production.
  await ctx.m(
    `(()=>{const base=__e.app.getAppPath()+'/dist/';const {OfflineLicensing}=process.mainModule.require(base+'electron/services/licensing');const {LicensingController}=process.mainModule.require(base+'electron/services/licensing/controller');const {registerLicensing}=process.mainModule.require(base+'electron/ipc/licensing');const {DataGate}=process.mainModule.require(base+'electron/services/backup/gate');const channels=process.mainModule.require(base+'shared/licensing-ipc').CANAIS_LICENCA;for(const c of Object.values(channels))__e.ipcMain.removeHandler(c);const w=__e.BrowserWindow.getAllWindows().find(w=>w.isVisible());const service=new OfflineLicensing(${JSON.stringify(ctx.root)},[${JSON.stringify(state.issuer)}],async()=>(${unavailable ? "{ok:false,code:'DEVICE_UNAVAILABLE'}" : JSON.stringify({ ok: true, code: state.deviceCode })}));const controller=new LicensingController({core:service,issuerConfigured:true,chooseFile:async()=>{const r=await __e.dialog.showOpenDialog(w,{filters:[{name:'Licença MENARSS',extensions:['menarss-license']}],properties:['openFile']});return r.canceled?undefined:r.filePaths[0];},copy:code=>__e.clipboard.writeText(code)});registerLicensing(w,w.webContents.getURL().split('#')[0],controller,new DataGate());})()`,
  );
}
async function capture(ctx, label) {
  const windowId = await ctx.m('__e.BrowserWindow.getAllWindows().find(w=>w.isVisible()).id');
  const folder = join('.cache/licensing-d2', ctx.mode);
  mkdirSync(folder, { recursive: true });
  const records = [];
  // Clicking an already-selected default radio does not emit change or persist
  // a preference. Exercise a real transition before the shared persistence check.
  if ((await ctx.e("localStorage.getItem('mnr-gestao.theme.v1')")) === null)
    await selectTheme(ctx, 'dark');
  for (const theme of ['light', 'dark']) {
    await selectTheme(ctx, theme);
    await route(ctx);
    for (const [width, height, zoom] of [
      [1920, 1080, 1],
      [1366, 768, 1],
      [1366, 768, 1.25],
      [800, 600, 1],
      [640, 480, 1],
    ]) {
      await ctx.m(`__e.BrowserWindow.fromId(${windowId}).setContentSize(${width},${height})`);
      await ctx.call('Emulation.setDeviceMetricsOverride', {
        width: Math.round(width / zoom),
        height: Math.round(height / zoom),
        deviceScaleFactor: zoom,
        mobile: false,
      });
      await ctx.e("document.querySelector('main').scrollTop=0");
      await pause(70);
      const geometry = await ctx.e(
        `(()=>{const root=document.documentElement,main=document.querySelector('main'),code=document.querySelector('#licenca-codigo'),c=code.getBoundingClientRect(),p=code.closest('[data-panel-body]').getBoundingClientRect();return {noGlobalOverflow:root.scrollWidth<=root.clientWidth+1,noMainOverflow:main.scrollWidth<=main.clientWidth+1,codeFits:c.left>=p.left&&c.right<=p.right+1,codeLength:code.innerText.length,unlabelled:[...document.querySelectorAll('main button')].filter(b=>!b.innerText.trim()&&!b.getAttribute('aria-label')).length};})()`,
      );
      assert(
        geometry.noGlobalOverflow && geometry.noMainOverflow && geometry.codeFits,
        JSON.stringify({ width, height, zoom, geometry }),
      );
      assert.equal(geometry.codeLength, 85);
      assert.equal(geometry.unlabelled, 0);
      const file = `${label}-${theme}-${width}x${height}-z${zoom}.png`,
        image = await ctx.call('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(folder, file), Buffer.from(image.data, 'base64'));
      records.push({ theme, width, height, zoom, file, ...geometry });
    }
  }
  await ctx.call('Emulation.setDeviceMetricsOverride', {
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await ctx.m(`__e.BrowserWindow.fromId(${windowId}).setContentSize(1366,768)`);
  await selectTheme(ctx, 'light');
  await route(ctx);
  writeFileSync(join(folder, label + '-geometry.json'), JSON.stringify(records, null, 2));
  return records;
}
export async function licensingUiStart(ctx) {
  assert.equal(await ctx.e('document.documentElement.dataset.theme'), 'light');
  await route(ctx);
  assert(
    (await ctx.e("document.querySelector('#licenca-situacao').innerText")).includes('Não ativado'),
  );
  const production = await ctx.e('window.mnrApi.licenca.consultar()');
  assert(production.ok);
  assert.equal(production.data.issuerConfigured, false);
  assert.equal(production.data.accessMode, 'preparation');
  const deviceCode = await ctx.e("document.querySelector('#licenca-codigo').innerText");
  await ctx.e("document.querySelector('#licenca-copiar button').click()");
  await ctx.until(
    "document.querySelector('#licenca-mensagem')?.innerText.includes('Código copiado')",
  );
  assert.equal(await ctx.m('__e.clipboard.readText()'), deviceCode);
  await ctx.e("document.querySelector('#licenca-copiar button').focus()");
  await ctx.call('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
  });
  await ctx.call('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
  });
  assert.equal(await ctx.e("document.activeElement.closest('mnr-button')?.id"), 'licenca-importar');
  await ctx.call('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
    modifiers: 8,
  });
  await ctx.call('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
    modifiers: 8,
  });
  assert.equal(await ctx.e("document.activeElement.closest('mnr-button')?.id"), 'licenca-copiar');
  await importFile(ctx, undefined, 'Seleção cancelada');
  assert(!existsSync(join(ctx.root, 'licensing')));
  const pair = generateKeyPairSync('ed25519');
  const issuer = {
    keyId: 'isolated-d2-owner',
    publicKeySpki: pair.publicKey.export({ format: 'der', type: 'spki' }).toString('base64'),
  };
  const payload = {
    format: 'MENARSS-LICENSE',
    version: 1,
    algorithm: 'Ed25519',
    keyId: issuer.keyId,
    licenseId: randomUUID(),
    customerId: 'cliente-teste-d2',
    deviceId: deviceCode,
    type: 'permanent',
    issuedAt: '2026-12-02T12:00:00.000Z',
    expiresAt: null,
  };
  const bytes = (changes = {}, key = pair) => {
    const p = { ...payload, ...changes };
    return canonicalEnvelope({
      payload: p,
      signature: sign(null, licenseSigningBytes(p), key.privateKey).toString('base64url'),
    });
  };
  const inputs = join(ctx.root, 'license-inputs');
  mkdirSync(inputs);
  const file = (name, content) => {
    const path = join(inputs, name);
    writeFileSync(path, content);
    return path;
  };
  const valid = file('Ativação com espaços.MENARSS-LICENSE', bytes());
  await importFile(ctx, valid, 'Emissor ainda não autorizado');
  assert(!existsSync(join(ctx.root, 'licensing')));
  const state = {
    issuer,
    deviceCode,
    licenseHash: hash(bytes()),
    scenarios: ['absent', 'copied', 'cancelled', 'production-unknown-issuer'],
  };
  await capture(ctx, 'not-activated');
  await bindTestController(ctx, state);
  await refresh(ctx);
  await importFile(ctx, valid, 'Licença verificada e salva');
  assert(
    (await ctx.e("document.querySelector('#licenca-situacao').innerText")).includes('Ativado'),
  );
  const stored = join(ctx.root, 'licensing/license.menarss-license');
  assert.equal(hash(readFileSync(stored)), state.licenseHash);
  // Simulate pre-existing damaged/foreign local files in this owned test profile,
  // then recover through the real UI importer. Never mutate the production keys.
  for (const [content, expected] of [
    [Buffer.from('{}'), 'Licença inválida'],
    [
      bytes({ deviceId: deviceCodeFromUuid('87654321-abcd-4321-9876-123456789abc') }),
      'Licença de outro computador',
    ],
    [bytes({ keyId: 'unknown' }), 'Emissor ainda não autorizado'],
  ]) {
    writeFileSync(stored, content);
    await refresh(ctx);
    assert(
      (await ctx.e("document.querySelector('#licenca-situacao').innerText")).includes(expected),
    );
    await importFile(ctx, valid, 'Licença verificada e salva');
    assert.equal(hash(readFileSync(stored)), state.licenseHash);
  }
  await ctx.m(
    "globalThis.__licenseLstat=process.mainModule.require('node:fs/promises').lstat;process.mainModule.require('node:fs/promises').lstat=async(...args)=>{if(String(args[0]).endsWith('license.menarss-license'))throw Error('Simulated denied read');return __licenseLstat(...args);};",
  );
  try {
    await refresh(ctx);
    assert(
      (await ctx.e("document.querySelector('#licenca-situacao').innerText")).includes(
        'Erro de armazenamento',
      ),
    );
  } finally {
    await ctx.m(
      "process.mainModule.require('node:fs/promises').lstat=__licenseLstat;delete globalThis.__licenseLstat;",
    );
  }
  await refresh(ctx);
  await capture(ctx, 'activated-test');
  const tampered = JSON.parse(bytes());
  tampered.payload.customerId = 'alterado';
  const cases = [
    ['invalido.menarss-license', Buffer.from('not json'), 'não é uma licença válida'],
    ['adulterado.menarss-license', canonicalEnvelope(tampered), 'assinatura da licença'],
    [
      'assinatura.menarss-license',
      bytes({}, generateKeyPairSync('ed25519')),
      'assinatura da licença',
    ],
    ['emissor.menarss-license', bytes({ keyId: 'unknown' }), 'Emissor ainda não autorizado'],
    [
      'outro.menarss-license',
      bytes({ deviceId: deviceCodeFromUuid('87654321-abcd-4321-9876-123456789abc') }),
      'outro computador',
    ],
    ['grande.menarss-license', Buffer.alloc(8193), '8 KB'],
  ];
  for (const [name, content, message] of cases) {
    await importFile(ctx, file(name, content), message);
    assert.equal(hash(readFileSync(stored)), state.licenseHash);
    assert(
      (await ctx.e("document.querySelector('#licenca-situacao').innerText")).includes('Ativado'),
    );
    state.scenarios.push(name);
  }
  await importFile(ctx, join(inputs, 'ausente.menarss-license'), 'Não foi possível ler');
  await ctx.m(
    "globalThis.__licenseRename=process.mainModule.require('node:fs/promises').rename;process.mainModule.require('node:fs/promises').rename=async(...args)=>{if(String(args[1]).endsWith('license.menarss-license'))throw Error('Simulated write failure');return __licenseRename(...args);};",
  );
  try {
    await importFile(ctx, valid, 'Não foi possível acessar ou guardar');
  } finally {
    await ctx.m(
      "process.mainModule.require('node:fs/promises').rename=__licenseRename;delete globalThis.__licenseRename;",
    );
  }
  assert.equal(hash(readFileSync(stored)), state.licenseHash);
  await bindTestController(ctx, state, true);
  await refresh(ctx);
  assert(
    (await ctx.e("document.querySelector('#licenca-situacao').innerText")).includes(
      'Erro de identificação',
    ),
  );
  await importFile(ctx, valid, 'Não foi possível identificar');
  await bindTestController(ctx, state);
  await refresh(ctx);
  assert(
    (await ctx.e("document.querySelector('#licenca-situacao').innerText")).includes('Ativado'),
  );
  state.scenarios.push(
    'activated-test',
    'keyboard-tab-shifttab',
    'stored-invalid',
    'stored-foreign-device',
    'stored-unknown-issuer',
    'stored-read-error',
    'read-error',
    'write-error',
    'device-error',
    'recovered-active',
    'previous-license-preserved',
  );
  assert.deepEqual(
    await ctx.e('Object.keys(window.mnrApi.licenca).sort()'),
    ['consultar', 'copiarCodigo', 'importar'].sort(),
  );
  return state;
}
export async function licensingUiCheckpoint(ctx, state) {
  assert.equal(
    hash(readFileSync(join(ctx.root, 'licensing/license.menarss-license'))),
    state.licenseHash,
  );
  assert.equal((await mainAsync(ctx.m, `${core}.status()`)).code, 'UNKNOWN_ISSUER');
  await route(ctx);
  assert(
    (await ctx.e("document.querySelector('#licenca-situacao').innerText")).includes(
      'Emissor ainda não autorizado',
    ),
  );
  await bindTestController(ctx, state);
  await refresh(ctx);
  assert(
    (await ctx.e("document.querySelector('#licenca-situacao').innerText")).includes('Ativado'),
  );
}
export async function licensingUiFinish(ctx, state, manifest) {
  await licensingUiCheckpoint(ctx, state);
  assert(manifest.files.every((f) => !f.path.includes('licens')));
  assert.equal(manifest.schema, 7);
  writeFileSync(
    join('.cache/licensing-d2', ctx.mode, 'result.json'),
    JSON.stringify(
      {
        mode: ctx.mode,
        scenarios: state.scenarios,
        firstAutomaticOpening: true,
        secondOpening: true,
        excludedFromBackup: true,
        unchangedLicenseHash: state.licenseHash,
        productionIssuerAccepted: false,
        productionGateEnforced: false,
        ephemeralTrustOnlyInInspector: true,
      },
      null,
      2,
    ),
  );
  console.log('LICENSING_UI_D2_AND_RESTORE_OK', ctx.mode);
}
