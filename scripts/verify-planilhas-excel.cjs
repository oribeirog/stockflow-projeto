// Optional development check after verify-planilhas-excel.ps1. Never shipped in ASAR.
const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  { randomUUID } = require('node:crypto');
const { backupFixture } = require('../tests/helpers/backup-fixture.cjs');
const { snapshot } = require('../tests/helpers/financeiro-consulta-fixture.cjs');
const { createPlanilhasDomain } = require('../dist/electron/services/planilhas-catalogo/dominio');
const fmt = require('../dist/electron/services/planilhas-catalogo/formato');
test('Microsoft Excel saved copies import with explicit auxiliary confirmation and no partial effects', async (t) => {
  const cases = JSON.parse(
    fs.readFileSync('.cache/planilhas/listas-excel.json', 'utf8').replace(/^\uFEFF/, ''),
  );
  for (const c of cases) {
    const f = await backupFixture(t, false),
      domain = createPlanilhasDomain(f.db, 'test'),
      rows = await fmt.lerXlsx(fs.readFileSync(c.path)),
      before = snapshot(f.db),
      preview = domain.preview(rows);
    assert.deepEqual(preview.auxiliares, {
      categorias: ['Categoria digitada no Excel'],
      marcas: ['Marca digitada no Excel'],
    });
    assert.equal(preview.linhas[0].acao, 'novo');
    assert.equal(snapshot(f.db), before);
    assert.throws(() => domain.apply(rows, preview.revisao, randomUUID(), false));
    assert.equal(snapshot(f.db), before);
    const result = domain.apply(rows, preview.revisao, randomUUID(), true);
    assert.equal(result.novos, 1);
    assert.equal(result.categorias, 1);
    assert.equal(result.marcas, 1);
    assert.equal(f.db.pragma('integrity_check', { simple: true }), 'ok');
    assert.deepEqual(f.db.pragma('foreign_key_check'), []);
  }
});
