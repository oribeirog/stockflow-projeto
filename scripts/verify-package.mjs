// Read-only inspection of the final ASAR; test artifacts must never ship.
import assert from 'node:assert/strict';
import { normalize, dirname, join } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { listPackage, extractFile } from '@electron/asar';
import { auditLicensePackage } from './license-package-audit.mjs';
import { inspectDependencyPackage } from './dependency-package-audit.mjs';
const archive =
  process.argv.slice(2).find((a) => !a.startsWith('--')) ??
  'release/win-unpacked/resources/app.asar';
const files = listPackage(archive).map((file) => file.replaceAll('\\', '/'));
auditLicensePackage(archive, files, extractFile);
inspectDependencyPackage(archive, true);
const require = createRequire(import.meta.url),
  channels = [];
const collect = (value) => {
  if (typeof value === 'string') channels.push(value);
  else for (const nested of Object.values(value)) collect(nested);
};
for (const file of readdirSync('dist/shared').filter((f) => f.endsWith('.js'))) {
  for (const [key, value] of Object.entries(require('../dist/shared/' + file)))
    if (key.startsWith('CANAIS_') || key === 'STATUS_CHANNEL') collect(value);
  assert.deepEqual(
    extractFile(archive, normalize('dist/shared/' + file)),
    readFileSync('dist/shared/' + file),
    'Stale shared contract: ' + file,
  );
}
const classes =
  require('../dist/electron/services/licensing/access-policy').LICENSE_OPERATION_CLASSES;
assert.equal(channels.length, new Set(channels).size, 'Duplicate IPC channels');
assert.deepEqual(Object.keys(classes).sort(), channels.sort(), 'Missing IPC classification');
for (const file of files.filter((f) => /^\/dist\/electron\/ipc\/.*\.js$/.test(f))) {
  const source = extractFile(archive, normalize(file.slice(1))).toString();
  assert(!/\bipcMain\.handle\s*\(/.test(source), 'Unsecured direct IPC registration: ' + file);
}
console.log('LICENSE_CHANNEL_COVERAGE_OK', channels.length);
assert(
  !files.some((file) => /^\/(tests|scripts|\.cache)(\/|$)/.test(file)),
  'Test entry/scripts/cache included',
);
const renderer = files.filter((file) => /^\/dist\/renderer\/browser\/.*\.js$/.test(file));
assert(renderer.length > 0, 'Production renderer missing');
for (const file of renderer) {
  const text = extractFile(archive, normalize(file.slice(1))).toString();
  assert(
    !text.includes('CADASTROS_ANGULAR_OK') && !text.includes('Resposta perdida no teste'),
    'Integration fixture shipped',
  );
  assert(!text.includes('MNR Perfumes'), 'Old public brand in current renderer');
  assert(!text.includes('MNR Gestão'), 'Previous public brand in current renderer');
}
assert(files.includes('/dist/electron/preload/index.cjs'), 'Production preload missing');
for (const file of [
  'core',
  'device-code',
  'device',
  'issuers',
  'storage',
  'index',
  'controller',
  'import-file',
  'access-policy',
  'build-profile',
  'authority',
]) {
  const module = `dist/electron/services/licensing/${file}.js`;
  assert(files.includes('/' + module), 'Licensing module missing: ' + module);
  if (file !== 'build-profile')
    assert.deepEqual(
      extractFile(archive, normalize(module)),
      readFileSync(module),
      'Stale licensing module: ' + module,
    );
}
for (const file of ['dist/shared/licensing-ipc.js', 'dist/electron/ipc/licensing.js']) {
  assert(files.includes('/' + file), 'License interface missing: ' + file);
  assert.deepEqual(
    extractFile(archive, normalize(file)),
    readFileSync(file),
    'Stale license interface: ' + file,
  );
}
assert(
  files.includes('/dist/electron/ipc/licensed-registrar.js'),
  'Central licensing registrar missing',
);
assert.deepEqual(
  extractFile(archive, normalize('dist/electron/ipc/licensed-registrar.js')),
  readFileSync('dist/electron/ipc/licensed-registrar.js'),
);
assert(
  files.includes('/dist/renderer/browser/assets/brand/menarss-logo.png'),
  'MENARSS logo missing',
);
for (const asset of ['menarss-window.png', 'menarss.ico'])
  assert(
    existsSync(join(dirname(archive), 'branding', asset)),
    'MENARSS native icon missing: ' + asset,
  );
assert(files.includes('/dist/electron/ipc/cadastros.js'), 'Production handlers missing');
assert(files.includes('/dist/electron/services/foto-orientation.js'), 'Photo orientation missing');
assert(files.includes('/dist/electron/services/foto-diagnostics.js'), 'Photo diagnostics missing');
assert(files.includes('/dist/electron/services/foto-webp.js'), 'WebP normalization missing');
assert(files.includes('/node_modules/sharp/dist/index.cjs'), 'Sharp decoder missing');
assert(files.includes('/node_modules/sharp/LICENSE'), 'Sharp license missing');
assert(
  files.includes('/node_modules/@img/sharp-win32-x64/LICENSE'),
  'Windows decoder license missing',
);
for (const file of ['sharp-win32-x64-0.35.5.node', 'libvips-42.dll', 'libvips-cpp-8.18.7.dll']) {
  assert(
    existsSync(archive + '.unpacked/node_modules/@img/sharp-win32-x64/lib/' + file),
    'Unpacked Windows decoder missing: ' + file,
  );
}
assert(
  extractFile(archive, 'package.json').toString().includes('MENARSS'),
  'Public package description missing',
);
assert(files.includes('/dist/electron/services/exportacoes/worker.js'), 'Export worker missing');
assert(files.includes('/node_modules/exceljs/excel.js'), 'XLSX library missing');
assert(files.includes('/dist/electron/services/backup/worker.js'), 'Backup worker missing');
for (const file of [
  'dist/shared/planilhas-catalogo.js',
  'dist/electron/main/index.js',
  'dist/electron/preload/index.cjs',
  'dist/electron/services/impressao/controller.js',
  'dist/electron/services/impressao/document.js',
  'dist/electron/services/impressao/preferences.js',
  'dist/electron/services/impressao/electron.js',
  'dist/electron/services/impressao/backend.js',
  'dist/electron/services/impressao/diagnostic.js',
  'dist/electron/services/impressao/windows-paper.js',
  'dist/electron/services/impressao/brand.js',
  'dist/electron/ipc/impressao.js',
  'dist/electron/services/catalogos.js',
  'dist/electron/services/barcode-search.js',
  'dist/electron/services/estoque-consulta.js',
  'dist/electron/services/vendas.js',
  'dist/electron/services/compras.js',
  'dist/electron/ipc/compras.js',
  'dist/electron/services/comercial.js',
  'dist/electron/ipc/vendas.js',
  'dist/electron/ipc/index.js',
  'dist/electron/ipc/planilhas-catalogo.js',
  'dist/electron/services/planilhas-catalogo/controller.js',
  'dist/electron/services/planilhas-catalogo/dominio.js',
  'dist/electron/services/planilhas-catalogo/formato.js',
  'dist/electron/services/planilhas-catalogo/jobs.js',
  'dist/electron/services/planilhas-catalogo/worker.js',
]) {
  assert(files.includes('/' + file), 'Catalog spreadsheet module missing: ' + file);
  assert.deepEqual(
    extractFile(archive, normalize(file)),
    readFileSync(file),
    'Stale catalog spreadsheet module: ' + file,
  );
}
for (const file of [
  '/dist/shared/backup-policy.js',
  '/dist/electron/ipc/backup-recorrente.js',
  '/dist/electron/services/backup/policy-store.js',
  '/dist/electron/services/backup/recurring.js',
])
  assert(files.includes(file), 'Recurring backup module missing: ' + file);
for (const file of [
  'dist/shared/backup-policy.js',
  'dist/electron/main/index.js',
  'dist/electron/preload/index.cjs',
  'dist/electron/ipc/backup-recorrente.js',
  'dist/electron/services/backup/controller.js',
  'dist/electron/services/backup/policy-store.js',
  'dist/electron/services/backup/recurring.js',
])
  assert.deepEqual(
    extractFile(archive, normalize(file)),
    readFileSync(file),
    'Stale packaged module: ' + file,
  );
for (const file of files.filter((file) => /^\/dist\/.*\.(js|cjs)$/.test(file))) {
  const source = extractFile(archive, normalize(file.slice(1))).toString();
  assert(!source.includes('__policyDay'), 'Test clock shipped: ' + file);
  assert(!source.includes('_MENARSS_TEST_DRIVER_58_'), 'Synthetic printer shipped: ' + file);
}
assert(files.includes('/node_modules/yauzl/index.js'), 'Backup ZIP reader missing');
assert(files.includes('/node_modules/yazl/index.js'), 'Backup ZIP writer missing');
assert(
  files.includes('/dist/electron/infrastructure/database/migrations/0006-catalogo-generalista.js'),
  'Universal catalog migration missing',
);
for (const file of [
  'dist/electron/infrastructure/database/migrations/0007-data-nascimento.js',
  'dist/electron/infrastructure/database/migrate.js',
  'dist/shared/pessoa-values.js',
  'dist/electron/services/backup/format.js',
  'dist/electron/services/backup/control.js',
  'dist/electron/services/backup/io.js',
]) {
  assert(files.includes('/' + file), 'Birth date/schema-7 module missing: ' + file);
  assert.deepEqual(
    extractFile(archive, normalize(file)),
    readFileSync(file),
    'Stale birth date/schema-7 module: ' + file,
  );
}
assert(
  files.includes('/dist/electron/infrastructure/database/sqlite-path.js'),
  'SQLite path support missing',
);
console.log('PACKAGE_ISOLATION_OK', renderer.length, 'production renderer bundles');
for (const file of ['menarss-thermal.svg', 'menarss-thermal-source.json']) {
  const path = 'dist/renderer/browser/assets/brand/' + file;
  assert(files.includes('/' + path), 'Thermal brand missing: ' + file);
  assert.deepEqual(extractFile(archive, normalize(path)), readFileSync('src/assets/brand/' + file));
}
