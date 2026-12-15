// Read metadata from a trusted, locally built ASAR. Never execute archived modules.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { normalize } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { listPackage, extractFile } from '@electron/asar';

const watched = new Set([
  'exceljs',
  'unzipper',
  'archiver',
  'archiver-utils',
  'glob',
  'rimraf',
  'zip-stream',
  'saxes',
  'cross-spawn',
  'tar',
  'css-what',
  '@electron/asar',
  'node-gyp',
  'eslint',
  'typescript-eslint',
]);
export function inspectDependencyPackage(archive, requirePatched = false) {
  const files = listPackage(archive).map((f) => f.replaceAll('\\', '/'));
  const app = JSON.parse(extractFile(archive, 'package.json').toString('utf8'));
  const expected = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const records = [];
  const manifests = new Map();
  for (const file of files.filter(
    (f) => f.startsWith('/node_modules/') && f.endsWith('/package.json'),
  )) {
    const bytes = extractFile(archive, normalize(file.slice(1)));
    const manifest = JSON.parse(bytes.toString('utf8'));
    manifests.set(file.slice(1), manifest);
    if (manifest.name && manifest.version)
      records.push({
        path: file.slice(1),
        name: manifest.name,
        version: manifest.version,
        sha256: createHash('sha256').update(bytes).digest('hex'),
      });
  }
  const reachable = new Set();
  const visit = (manifest, parent = '') => {
    for (const name of Object.keys({
      ...manifest.dependencies,
      ...manifest.optionalDependencies,
      ...manifest.peerDependencies,
    })) {
      let directory = parent;
      while (true) {
        const candidate =
          (directory ? directory + '/' : '') + 'node_modules/' + name + '/package.json';
        if (manifests.has(candidate)) {
          if (!reachable.has(candidate)) {
            reachable.add(candidate);
            visit(manifests.get(candidate), candidate.slice(0, -13));
          }
          break;
        }
        if (!directory) break;
        directory = directory.includes('/') ? directory.slice(0, directory.lastIndexOf('/')) : '';
      }
    }
  };
  visit(app);
  const unexpectedDev = records.filter(
    (r) => Object.hasOwn(expected.devDependencies ?? {}, r.name) && !reachable.has(r.path),
  );
  assert.equal(unexpectedDev.length, 0, 'Direct development dependencies found in ASAR');
  if (requirePatched) {
    assert.deepEqual(
      app.dependencies,
      expected.dependencies,
      'Packaged production manifest differs',
    );
    assert(
      files.includes('/dist/electron/services/planilhas-catalogo/xml-limits.js'),
      'XLSX XML preflight missing',
    );
    const unzipper = records.filter((r) => r.name === 'unzipper');
    assert(
      unzipper.length > 0 && unzipper.every((r) => r.version === '0.12.5'),
      'Unexpected unzipper version',
    );
    assert(
      records.some((r) => r.path === 'node_modules/saxes/package.json' && r.version === '6.0.0'),
      'Pinned preflight parser missing',
    );
    for (const file of ['xml-limits.js', 'formato.js']) {
      const compiled = 'dist/electron/services/planilhas-catalogo/' + file;
      assert.deepEqual(
        extractFile(archive, normalize(compiled)),
        readFileSync(new URL('../' + compiled, import.meta.url)),
        'Stale XLSX preflight: ' + file,
      );
    }
    for (const item of unzipper) {
      const source = item.path.slice(0, -12) + 'lib/extract.js';
      assert.deepEqual(
        extractFile(archive, normalize(source)),
        readFileSync(new URL('../node_modules/unzipper/lib/extract.js', import.meta.url)),
        'Packaged unzipper source differs from installed pinned package',
      );
    }
  }
  return {
    inspectedAt: new Date().toISOString(),
    archive,
    archiveSha256: createHash('sha256').update(readFileSync(archive)).digest('hex'),
    manifestCount: records.length,
    reachableProductionManifests: reachable.size,
    unexpectedDirectDevDependencies: unexpectedDev,
    records,
    watched: records.filter((r) => watched.has(r.name)),
    versionChecksRequired: requirePatched,
    securityApproval: false,
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const result = inspectDependencyPackage(
    args[0] ?? 'release/win-unpacked/resources/app.asar',
    process.argv.includes('--require-patched'),
  );
  if (args[1]) writeFileSync(args[1], JSON.stringify(result, null, 2) + '\n');
  console.log(
    'DEPENDENCY_PACKAGE_VERSION_CHECK_OK',
    result.manifestCount,
    JSON.stringify(result.watched.map((r) => ({ name: r.name, version: r.version }))),
  );
}
