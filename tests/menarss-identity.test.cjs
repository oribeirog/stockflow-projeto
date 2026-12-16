const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const sharp = require('sharp');
test('MENARSS: ICO contains all Windows sizes and real PNG alpha', async () => {
  const ico = fs.readFileSync('build/menarss.ico');
  assert.equal(ico.readUInt16LE(0), 0);
  assert.equal(ico.readUInt16LE(2), 1);
  const sizes = [];
  for (let i = 0; i < ico.readUInt16LE(4); i++) {
    const at = 6 + i * 16,
      w = ico[at] || 256,
      h = ico[at + 1] || 256;
    assert.equal(w, h);
    sizes.push(w);
    const n = ico.readUInt32LE(at + 8),
      offset = ico.readUInt32LE(at + 12);
    assert(offset + n <= ico.length);
    const image = await sharp(ico.subarray(offset, offset + n)).metadata();
    assert.equal(image.width, w);
    assert.equal(image.height, h);
    assert.equal(image.hasAlpha, true);
  }
  for (const size of [16, 24, 32, 48, 256]) assert(sizes.includes(size));
  const logo = await sharp('src/assets/brand/menarss-logo.png').stats();
  assert.equal(logo.isOpaque, false);
  assert.equal(logo.channels[3].min, 0);
  assert.equal(logo.channels[3].max, 255);
});
test('MENARSS: technical identifiers and protected schema stay legacy-compatible', () => {
  const text = (p) => fs.readFileSync(p, 'utf8');
  assert.match(text('electron-builder.yml'), /^appId: br\.com\.mnrsoftware\.mnrperfumes$/m);
  assert.match(text('electron-builder.yml'), /^productName: MENARSS Gestão Comercial$/m);
  assert.match(text('electron/infrastructure/paths/index.ts'), /'MNR Software', 'MNR Perfumes'/);
  assert.match(text('electron/main/index.ts'), /scheme: 'mnr'/);
  assert.match(
    text('electron/services/backup/format.ts'),
    /BACKUP_APP = 'br\.com\.mnrsoftware\.mnrperfumes'/,
  );
});
test('Installer refuses commercial build without a public manifest before changing its profile', () => {
  const { spawnSync } = require('node:child_process');
  const target = 'dist/electron/services/licensing/build-profile.js';
  const before = fs.existsSync(target) ? fs.readFileSync(target) : null;
  const result = spawnSync(process.execPath, ['scripts/installer.mjs', '--commercial'], {
    encoding: 'utf8',
    timeout: 5000,
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /requires an independently reviewed public manifest/);
  assert.deepEqual(fs.existsSync(target) ? fs.readFileSync(target) : null, before);
});
test('Definitive installer cannot use the development validation profile', () => {
  const { spawnSync } = require('node:child_process');
  const result = spawnSync(
    process.execPath,
    ['scripts/installer.mjs', '--validation', '--release'],
    {
      encoding: 'utf8',
      timeout: 5000,
    },
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Definitive installer requires the commercial profile/);
});
