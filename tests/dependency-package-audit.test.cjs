const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

test('E5.2 ASAR audit distinguishes declared production typings from an unrelated development package', async () => {
  const { inspectDependencyPackage } = await import(
    pathToFileURL(path.resolve('scripts/dependency-package-audit.mjs'))
  );
  const asar = require('@electron/asar');
  fs.mkdirSync('.local-data/test', { recursive: true });
  const root = fs.mkdtempSync(path.resolve('.local-data/test/e52-asar-'));
  const app = path.join(root, 'app');
  const put = (file, data) => {
    const target = path.join(app, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, JSON.stringify(data));
  };
  put('package.json', {
    name: 'fixture',
    version: '1.0.0',
    dependencies: { 'public-helper': '1.0.0' },
  });
  put('node_modules/public-helper/package.json', {
    name: 'public-helper',
    version: '1.0.0',
    dependencies: { '@types/node': '14.18.63' },
  });
  put('node_modules/@types/node/package.json', { name: '@types/node', version: '14.18.63' });
  const first = path.join(root, 'production.asar');
  await asar.createPackage(app, first);
  const report = inspectDependencyPackage(first);
  assert.equal(report.reachableProductionManifests, 2);
  assert.deepEqual(report.unexpectedDirectDevDependencies, []);
  put('node_modules/eslint/package.json', { name: 'eslint', version: '10.17.0' });
  const second = path.join(root, 'unexpected-dev.asar');
  await asar.createPackage(app, second);
  assert.throws(() => inspectDependencyPackage(second), /development dependencies/);
});
