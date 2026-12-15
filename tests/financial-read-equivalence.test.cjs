const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const { financialReadEquivalence } = require('./helpers/financial-read-equivalence.cjs');
const expected = require('./fixtures/financial-read-equivalence.json');
test('E5.4 controlled official scenarios match pre-candidate responses, all persisted tables and recovery', async () => {
  fs.mkdirSync('.local-data/test', { recursive: true });
  const root = fs.mkdtempSync(path.resolve('.local-data/test/e54-golden-'));
  const actual = await financialReadEquivalence(root);
  assert.deepEqual(actual, expected);
});
