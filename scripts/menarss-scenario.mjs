import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import sharp from 'sharp';
export async function menarssScenario({ e, m, until, mode, root, launchRoot }) {
  assert.equal(await m('__e.app.getName()'), 'MENARSS');
  assert.equal(resolve(await m('__e.app.getPath("userData")')), resolve(root));
  assert(!existsSync(join(launchRoot, 'MENARSS')));
  assert(!existsSync(join(launchRoot, 'MNR Software/MENARSS')));
  await until(
    'document.querySelector(".brand-logo")?.complete && document.querySelector(".brand-logo").naturalWidth>0',
  );
  assert.equal(await e('document.querySelector(".brand-logo").alt'), 'MENARSS');
  assert((await e('document.title')).includes('MENARSS'));
  assert.equal(await e('document.querySelector(".brand").innerText.trim()'), 'Gestão Comercial');
  const handle = await m(
    '__e.BrowserWindow.getAllWindows().find(w=>w.isVisible()).getNativeWindowHandle().readBigUInt64LE().toString()',
  );
  const executable = await m('process.execPath');
  const dir = resolve('.cache/menarss/native-' + mode);
  mkdirSync(dir, { recursive: true });
  const native = spawnSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-ExecutionPolicy',
      'Bypass',
      '-File',
      resolve('scripts/menarss-native.ps1'),
      '-WindowHandle',
      handle,
      '-Executable',
      executable,
      '-Destination',
      dir,
    ],
    { encoding: 'utf8', windowsHide: true },
  );
  assert.equal(native.status, 0, native.stdout + native.stderr);
  const metadata = JSON.parse(
    readFileSync(join(dir, 'metadata.json'), 'utf8').replace(/^\uFEFF/, ''),
  );
  if (mode === 'package') {
    assert.equal(metadata.productName, 'MENARSS');
    assert.equal(metadata.description, 'MENARSS');
  }
  const comparisons = [];
  for (const file of [
    'window-small.png',
    'window-large.png',
    ...(mode === 'package' ? ['executable.png'] : []),
  ]) {
    const actual = await sharp(join(dir, file)).ensureAlpha().resize(32, 32).raw().toBuffer();
    const expected = await sharp('src/assets/brand/menarss-icon-32.png')
      .ensureAlpha()
      .raw()
      .toBuffer();
    let difference = 0;
    for (let i = 0; i < actual.length; i++) difference += Math.abs(actual[i] - expected[i]);
    const delta = difference / actual.length;
    assert(delta < 25, `${file}: native icon differs from MENARSS (${delta})`);
    comparisons.push({ file, meanDifference: delta });
  }
  writeFileSync(
    join(dir, 'verified.json'),
    JSON.stringify({ metadata, comparisons, userData: root, appName: 'MENARSS' }, null, 2),
  );
  console.log('MENARSS_RUNTIME_IDENTITY_OK', mode);
}
