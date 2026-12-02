const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { transpileModule, ModuleKind } = require('typescript');
const { runInNewContext } = require('node:vm');
const api = {};
runInNewContext(
  transpileModule(readFileSync('src/app/shared/ui/date-presentation.ts', 'utf8'), {
    compilerOptions: { module: ModuleKind.CommonJS },
  }).outputText,
  { exports: api },
);
test('Date entry shows Brazilian dates and preserves the ISO wire contract in both directions', () => {
  for (const iso of ['2026-11-28', '2024-02-29', '0001-01-01'])
    assert.equal(api.dateFromDisplay(api.dateForDisplay(iso)), iso);
  assert.equal(api.dateForDisplay('2026-11-28'), '28/11/2026');
  assert.equal(api.dateFromDisplay('28/11/2026'), '2026-11-28');
});
test('Date presentation does not sanitize away invalid dates before the official validation', () => {
  for (const raw of ['', '2026-02-30', '2026-99-99', ' 2026-01-01', 'malformada', '2026-1-1'])
    assert.equal(api.dateFromDisplay(api.dateForDisplay(raw)), raw);
  assert.equal(api.dateFromDisplay('30/02/2026'), '2026-02-30');
  assert.equal(api.dateFromDisplay('2026-02-30'), '2026-02-30');
});
