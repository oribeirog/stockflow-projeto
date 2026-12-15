const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const JSZip = require('jszip');
const ExcelJS = require('exceljs');
const {
  identificadorXlsxSeguro,
  validarXmlPlanilha,
} = require('../dist/electron/services/planilhas-catalogo/xml-limits');
const fmt = require('../dist/electron/services/planilhas-catalogo/formato');
const { backupFixture } = require('./helpers/backup-fixture.cjs');
const { snapshot } = require('./helpers/financeiro-consulta-fixture.cjs');
const {
  createPlanilhasController,
} = require('../dist/electron/services/planilhas-catalogo/controller');
const native = require('./fixtures/xlsx-excel-defined-names.json');
const row = () => [
  '',
  '',
  '000056',
  '000123000456',
  'Óleo compatível',
  'Descrição 14/12/2026; á & ç',
  'Categoria 1',
  'Marca 1',
  'UN',
  '189.90',
  2,
  'ATIVO',
];
const aux = (count = 1) => ({
  categorias: Array.from({ length: count }, (_, i) => 'Categoria ' + (i + 1)),
  marcas: Array.from({ length: count }, (_, i) => 'Marca ' + (i + 1)),
});
const parse = (body, file = 'xl/workbook.xml') =>
  validarXmlPlanilha(body, file, { elements: 0, cells: 0 });
const workbook = (names) => `<workbook><definedNames>${names}</definedNames></workbook>`;
const named = (attributes, text = "'Produtos'!$A$1:$A$2") =>
  `<definedName ${attributes}>${text}</definedName>`;
const meaningful = (rows) => rows.filter((r) => r.length);
async function replaceNames(bytes, names) {
  // Inputs are our own benign generated workbooks. Never assemble a reserved-key workbook.
  const zip = await JSZip.loadAsync(bytes);
  const xml = await zip.file('xl/workbook.xml').async('string');
  assert.match(xml, /<definedNames>/);
  zip.file('xl/workbook.xml', xml.replace(/<definedNames>[\s\S]*?<\/definedNames>/, names));
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

test('E5.6 identifiers reject intrinsic object keys without constructing or loading a hostile workbook', () => {
  const before = Reflect.ownKeys(Object.prototype);
  for (const name of [...Object.getOwnPropertyNames(Object.prototype), 'prototype']) {
    assert.equal(identificadorXlsxSeguro(name), false);
    assert.equal(identificadorXlsxSeguro(' ' + name.toUpperCase() + ' '), false);
  }
  for (const name of [undefined, '', ' ', 'a'.repeat(256)])
    assert.equal(identificadorXlsxSeguro(name), false);
  for (const name of [
    'MNR_Categorias',
    'MNR_Marcas',
    '_xlnm._FilterDatabase',
    'Açúcar',
    "D'Ávila",
    'a'.repeat(255),
  ])
    assert.equal(identificadorXlsxSeguro(name), true);
  assert.deepEqual(Reflect.ownKeys(Object.prototype), before);
});

test('E5.6 semantic XML preserves namespaces, entities, legitimate local names and built-in filter metadata', () => {
  parse(`<m:workbook xmlns:m="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:meta="urn:metadata">
    <m:sheets><m:sheet name="Produtos" sheetId="1"/><m:sheet name="Valores permitidos" sheetId="2"/></m:sheets>
    <m:definedNames>
      <m:definedName meta:name="ignored" name="MNR&#95;Categorias">'Valores permitidos'!$B$2:$B$4</m:definedName>
      <m:definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Produtos!$A$2:$L$3</m:definedName>
      <m:definedName name="Açúcar.Local" localSheetId="1">'D''Ávila, filial'!$A$1,$B$2:$B$3</m:definedName>
    </m:definedNames></m:workbook>`);
});

test('E5.6 missing/invalid name metadata, wrong container, nested markup and malformed XML fail closed', () => {
  for (const body of [
    workbook(named('')),
    workbook(named('name=""')),
    workbook(named('name="Nome com espaços"')),
    workbook(named(`name="${'a'.repeat(256)}"`)),
    workbook(named('xmlns:meta="urn:metadata" meta:name="Nome"')),
    workbook(named('name="Nome"', '<span>A1</span>')),
    '<workbook>' + named('name="Nome"') + '</workbook>',
    '<workbook><definedNames>' + named('name="Nome"') + '</workbook>',
  ])
    assert.throws(() => parse(body));
  assert.throws(() => parse(workbook(named('name="Nome"')), 'xl/worksheets/sheet1.xml'));
});

test('E5.6 reference parsing keeps bounded quoted labels and rejects ambiguous/unpermitted reference forms', () => {
  parse(workbook(named('name="Nome"', "'Nome^Comum'!$A$1")));
  for (const reference of [
    'Nome^Comum!$A$1',
    "'[externo]Produtos'!A1",
    'Folha1:Folha2!A1',
    "'Produtos'!A5003",
    "'Produtos'!BM1",
    "'Produtos'!B2:A1",
    "'Produtos!A1",
  ])
    assert.throws(() => parse(workbook(named('name="Nome"', reference))));
});

test('E5.6 official models/exports with zero, one and 350 list options remain reimportable', async () => {
  for (const count of [0, 1, 350])
    for (const filled of [false, true]) {
      const bytes = await fmt.gerarXlsx(filled ? [row()] : [], aux(count));
      const result = meaningful(await fmt.lerXlsx(bytes));
      assert.equal(result.length, filled ? 1 : 0);
      if (filled) {
        assert.equal(result[0][2], '000056');
        assert.equal(result[0][3], '000123000456');
        assert.equal(result[0][9], 189.9);
      }
    }
});

test('E5.6 preserved native Excel name metadata and benign built-in names work through the complete importer', async () => {
  for (const c of native.cases) {
    const values = row();
    if (c.edited) {
      values[4] = c.expectedRows[0][4];
      values[5] = c.expectedRows[0][5];
    }
    const bytes = await fmt.gerarXlsx(c.filled ? [values] : [], aux(c.count));
    const modified = await replaceNames(bytes, c.namesXml);
    assert.deepEqual(meaningful(await fmt.lerXlsx(modified)), c.expectedRows);
  }
  const bytes = await fmt.gerarXlsx([row()], aux());
  const withFilter = await replaceNames(
    bytes,
    '<definedNames>' +
      named('name="_xlnm._FilterDatabase" localSheetId="0" hidden="1"', 'Produtos!$A$2:$L$3') +
      named('name="_xlnm.Print_Area" localSheetId="0"', 'Produtos!$A$1:$L$3') +
      '</definedNames>',
  );
  assert.equal(meaningful(await fmt.lerXlsx(withFilter))[0][2], '000056');
});

test('E5.6 ordinary incompatible name metadata is rejected before any ExcelJS.load call', async () => {
  const good = await fmt.gerarXlsx([row()], aux());
  const bad = await replaceNames(good, '<definedNames>' + named('') + '</definedNames>');
  const XLSX = require('exceljs/lib/xlsx/xlsx'),
    original = XLSX.prototype.load;
  let calls = 0;
  XLSX.prototype.load = function (...args) {
    calls++;
    return original.apply(this, args);
  };
  try {
    await assert.rejects(fmt.lerXlsx(bad), (e) => e.code === 'PLANILHA_INVALIDA');
    assert.equal(calls, 0);
    await fmt.lerXlsx(good);
    assert.equal(calls, 1);
  } finally {
    XLSX.prototype.load = original;
  }
});

test('E5.6 official controller rejection leaves every table intact, releases busy state and preserves XLSX/CSV no-change imports', async (t) => {
  const f = await backupFixture(t, false);
  const good = await fmt.gerarXlsx([row()], aux());
  const bad = await replaceNames(
    good,
    '<definedNames>' + named('name="Nome com espaços"') + '</definedNames>',
  );
  const badFile = path.join(f.outputs, 'bad-metadata.xlsx'),
    goodFile = path.join(f.outputs, 'good.xlsx');
  fs.writeFileSync(badFile, bad);
  fs.writeFileSync(goodFile, good);
  let selected = badFile,
    saved,
    serial = 0;
  const controller = createPlanilhasController(f.db, 'test', {
    chooseOpen: async () => selected,
    chooseSave: async (_, format) => path.join(f.outputs, `export-${++serial}.${format}`),
    save: async (file, _, bytes) => {
      fs.writeFileSync(file, bytes);
      saved = file;
      return path.basename(file);
    },
  });
  const before = snapshot(f.db);
  await assert.rejects(controller.selecionar(), (e) => e.code === 'PLANILHA_INVALIDA');
  assert.equal(snapshot(f.db), before);
  await assert.rejects(controller.confirmar({ token: randomUUID(), confirmarAuxiliares: true }));
  assert.equal(snapshot(f.db), before);
  selected = goodFile;
  const review = await controller.selecionar();
  assert.equal(review.erros, 0);
  assert.equal(review.novos, 1);
  assert.equal(snapshot(f.db), before);
  const result = await controller.confirmar({ token: review.token, confirmarAuxiliares: true });
  assert.equal(result.novos, 1);
  const complete = snapshot(f.db);
  for (const formato of ['xlsx', 'csv']) {
    await controller.exportar({ formato });
    selected = saved;
    const again = await controller.selecionar();
    assert.equal(again.inalterados, 1);
    assert.equal(again.erros, 0);
    await controller.confirmar({ token: again.token, confirmarAuxiliares: false });
    assert.equal(snapshot(f.db), complete);
  }
  assert.equal(f.db.pragma('integrity_check', { simple: true }), 'ok');
  assert.deepEqual(f.db.pragma('foreign_key_check'), []);
});

test('E5.6 semantic identifiers are not a text blacklist for category values, accents, zeros, money or civil-date text', async () => {
  const values = row();
  values[6] = 'constructor';
  values[7] = 'prototype';
  const bytes = await fmt.gerarXlsx([values], { categorias: [values[6]], marcas: [values[7]] });
  const actual = meaningful(await fmt.lerXlsx(bytes))[0];
  assert.deepEqual(actual.slice(2, 9), values.slice(2, 9));
  assert.equal(actual[9], 189.9);
  assert.equal(actual[10], 2);
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(Buffer.from(bytes));
  assert.deepEqual(book.getWorksheet('Produtos').getCell('G3').dataValidation.formulae, [
    'MNR_Categorias',
  ]);
  assert.deepEqual(book.getWorksheet('Produtos').getCell('H3').dataValidation.formulae, [
    'MNR_Marcas',
  ]);
});
