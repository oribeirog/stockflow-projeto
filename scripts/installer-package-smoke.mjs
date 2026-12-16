// Startup/reopen of the installer payload, not an installation/uninstallation test.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { resolve, join, relative, isAbsolute } from 'node:path';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { environment } from './env.mjs';
import { connect, pause } from './exportacoes-cdp.mjs';

const executable = resolve(process.argv[2] ?? '');
const inside = relative(resolve('release'), executable);
assert.ok(
  inside && !inside.startsWith('..') && !isAbsolute(inside),
  'Payload must be under release',
);
assert.ok(executable.endsWith('win-unpacked\\MENARSS.exe'), 'Use the unpacked installer payload');
const commercial = process.argv.includes('--commercial');
mkdirSync('.local-data/test', { recursive: true });
mkdirSync('.cache', { recursive: true });
const profile = mkdtempSync(resolve('.local-data/test/installer-startup-'));
const evidence = mkdtempSync(resolve('.cache/installer-startup-'));
const expectedRoot = join(profile, 'MNR Software', 'MNR Perfumes');
const records = [];
for (const reopened of [false, true]) {
  const child = spawn(executable, ['--remote-debugging-port=19346', '--inspect=19347'], {
    cwd: profile,
    stdio: ['ignore', 'ignore', 'pipe'],
    env: environment({ LOCALAPPDATA: profile, MNR_DEV: '0', MNR_SMOKE: '0', MNR_UI_TEST_RUN: '' }),
  });
  // Capture only safe startup errors; no receipt, license payload or device code.
  let stderr = '';
  child.stderr.on('data', (data) => {
    stderr = (stderr + data).slice(-8000);
  });
  let renderer, main;
  let phase = 'renderer-startup';
  const exited = once(child, 'exit');
  const timeout = setTimeout(() => child.kill(), 45000);
  try {
    renderer = await connect(
      19346,
      (target) => target.type === 'page' && target.url.startsWith('mnr://app/'),
      child,
    );
    for (let n = 0; n < 100; n++) {
      if (await renderer.evaluate('!!window.mnrApi?.system && !!document.querySelector("main")'))
        break;
      await pause(50);
    }
    phase = 'main-identity';
    main = await connect(19347, () => true, child);
    assert.equal(await main.evaluate('process.pid'), child.pid);
    assert.equal(await main.evaluate('process.execPath'), executable);
    await main.evaluate(
      `globalThis.__installerElectron=process.mainModule.require('electron');void 0`,
    );
    assert.equal(await main.evaluate('__installerElectron.app.getPath("userData")'), expectedRoot);
    assert.equal(await main.evaluate('__installerElectron.app.isPackaged'), true);
    phase = 'status';
    const status = await renderer.evaluate('window.mnrApi.system.getStatus()');
    assert.equal(status.ok, true);
    assert.equal(status.data.database, 'ready');
    assert.deepEqual(status.data.licenseBuild, {
      kind: commercial ? 'commercial' : 'development',
      enforcement: commercial ? 'enforced' : 'preparation',
    });
    const license = await renderer.evaluate(
      `window.mnrApi.licenca.consultar().then(r=>({ok:r.ok,state:r.data?.state,issuerConfigured:r.data?.issuerConfigured,accessMode:r.data?.accessMode}))`,
    );
    assert.equal(license.ok, true);
    assert.equal(license.state, 'absent');
    assert.equal(license.issuerConfigured, commercial);
    if (commercial) {
      const denied = await renderer.evaluate(
        `window.mnrApi.cadastros.clientes.salvar({operacaoId:'327be452-21b3-4cc0-a87b-2c1f99658819',motivo:'Teste isolado de bloqueio',dados:{nome:'Registro que deve ser recusado'}})`,
      );
      assert.equal(denied.ok, false);
      assert.equal(denied.error.code, 'LICENSE_REQUIRED');
    }
    const preferences = await main.evaluate(
      `(()=>{const p=__installerElectron.BrowserWindow.getAllWindows()[0].webContents.getLastWebPreferences();return {contextIsolation:p.contextIsolation,sandbox:p.sandbox,nodeIntegration:p.nodeIntegration};})()`,
    );
    assert.deepEqual(preferences, {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    });
    const geometry = await renderer.evaluate(
      `(()=>{const main=document.querySelector('main');window.scrollTo(0,100000);return {position:getComputedStyle(main).position,documentHeight:document.documentElement.scrollHeight,viewport:innerHeight,outer:scrollY};})()`,
    );
    assert.equal(geometry.position, 'relative', 'Shared scroll correction absent');
    assert.ok(geometry.documentHeight <= geometry.viewport + 1);
    assert.equal(geometry.outer, 0);
    await renderer.evaluate(`document.querySelector('nav a[href="#/configuracoes"]').click()`);
    for (let n = 0; n < 100; n++) {
      if (await renderer.evaluate(`!!document.getElementById('theme-dark')`)) break;
      await pause(50);
    }
    if (reopened)
      assert.equal(await renderer.evaluate('document.documentElement.dataset.theme'), 'dark');
    else await renderer.evaluate(`document.getElementById('theme-dark').click()`);
    const screenshot = await renderer.call('Page.captureScreenshot', { format: 'png' });
    writeFileSync(
      join(evidence, reopened ? 'reopened.png' : 'startup.png'),
      Buffer.from(screenshot.data, 'base64'),
    );
    records.push({
      reopened,
      licenseBuild: status.data.licenseBuild,
      database: status.data.database,
      license,
      preferences,
      geometry,
    });
    // Schedule graceful quit after inspector response; wait for the owned PID.
    phase = 'natural-exit';
    await main.evaluate(`setTimeout(()=>__installerElectron.app.quit(),100);void 0`);
    // Node intentionally waits for attached debuggers. Detach before observing exit.
    main.close();
    renderer.close();
    const [code] = await exited;
    assert.equal(code, 0, 'Payload did not close naturally');
    records.at(-1).naturalExit = true;
  } catch (error) {
    console.error('INSTALLER_PAYLOAD_PHASE', phase);
    console.error(stderr);
    child.kill();
    throw error;
  } finally {
    clearTimeout(timeout);
    renderer?.close();
    main?.close();
  }
}
const require = createRequire(import.meta.url);
const Database = require('better-sqlite3');
const db = new Database(join(expectedRoot, 'data/mnr-perfumes.db'), { readonly: true });
try {
  assert.equal(db.prepare('SELECT MAX(versao) AS version FROM schema_migrations').get().version, 7);
  assert.equal(db.pragma('integrity_check', { simple: true }), 'ok');
  assert.deepEqual(db.pragma('foreign_key_check'), []);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM clientes').get().n, 0);
} finally {
  db.close();
}
writeFileSync(
  join(evidence, 'results.json'),
  JSON.stringify({ records, schema: 7, integrity: 'ok', profile }, null, 2),
);
console.log('INSTALLER_PAYLOAD_STARTUP_REOPEN_OK', evidence);
