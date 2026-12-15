const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { Readable } = require('node:stream');
const {
  validarXmlPlanilha,
  XML_LIMITS,
} = require('../dist/electron/services/planilhas-catalogo/xml-limits');

const xml = (body) =>
  `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${body}</worksheet>`;
const budget = () => ({ elements: 0, cells: 0 });
test('E5.2 XML preflight accepts small namespaces, quotes, entities and official named ranges', () => {
  validarXmlPlanilha(
    xml(
      `<dimension ref='A1:L12'/><sheetData><row r='3'><c r='A3'/></row></sheetData><mergeCells><mergeCell ref='A1:B1'/></mergeCells><dataValidations><dataValidation sqref='G3:G12'/></dataValidations>`,
    ),
    'xl/worksheets/sheet1.xml',
    budget(),
  );
  validarXmlPlanilha(
    `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><definedNames><definedName name="MNR_Categorias">'Valores permitidos'!$B$2:$B$12</definedName><definedName name="Outro">'Nome, com vírgula'!$A$1,$B$2:$B$3</definedName></definedNames></workbook>`,
    'xl/workbook.xml',
    budget(),
  );
});
test('E5.2 bounded policy tests reject excess work before any workbook interpretation', () => {
  const limits = {
    ...XML_LIMITS,
    rows: 8,
    columns: 4,
    rangeCells: 8,
    totalCells: 12,
    elements: 20,
    nameText: 40,
  };
  for (const body of [
    `<sheetData><row r='9'/></sheetData>`,
    `<cols><col min='1' max='5'/></cols>`,
    `<mergeCells><mergeCell ref='A1:D3'/></mergeCells>`,
    `<dataValidations><dataValidation sqref='A1:A8 B1:B8'/></dataValidations>`,
    `<sheetData><row r='2'><c r='E2'/></row></sheetData>`,
    `<mergeCells><mergeCell ref='Produtos!A1:A2'/></mergeCells>`,
  ])
    assert.throws(() =>
      validarXmlPlanilha(xml(body), 'xl/worksheets/sheet1.xml', budget(), limits),
    );
  for (const value of [
    "'Produtos'!$A$1:$A$9",
    "'Produtos'!A1:D3",
    "'Produtos'!A1:A8,'Produtos'!B1:B8",
    'SUM(A1:A2)',
  ])
    assert.throws(() =>
      validarXmlPlanilha(
        `<workbook><definedNames><definedName>${value}</definedName></definedNames></workbook>`,
        'xl/workbook.xml',
        budget(),
        limits,
      ),
    );
  assert.throws(() =>
    validarXmlPlanilha(xml('<r/>'.repeat(21)), 'xl/worksheets/sheet1.xml', budget(), limits),
  );
  assert.throws(() =>
    validarXmlPlanilha('<workbook><definedName>A1</workbook>', 'xl/workbook.xml', budget()),
  );
  assert.throws(() =>
    validarXmlPlanilha(
      '<workbook><sheets><sheet sheetId="4"/></sheets></workbook>',
      'xl/workbook.xml',
      budget(),
      { ...limits, sheetId: 3 },
    ),
  );
  assert.throws(() =>
    validarXmlPlanilha(
      '<workbook><sheets><sheet sheetId="1"/><sheet sheetId="2"/></sheets></workbook>',
      'xl/workbook.xml',
      budget(),
      { ...limits, sheets: 1 },
    ),
  );
});
test('E5.2 XML attributes are decoded before policy checks; no regex-only quote assumption', () => {
  const limits = { ...XML_LIMITS, rows: 8 };
  assert.throws(() =>
    validarXmlPlanilha(
      xml(`<mergeCells><mergeCell ref='A1:A&#57;'/></mergeCells>`),
      'xl/worksheets/sheet1.xml',
      budget(),
      limits,
    ),
  );
  assert.throws(() =>
    validarXmlPlanilha(
      `<workbook><definedNames><definedName>'Produtos'!A1:A&#57;</definedName></definedNames></workbook>`,
      'xl/workbook.xml',
      budget(),
      limits,
    ),
  );
});
test('E5.2 ordinary conditional formatting is rejected before the unsupported rule-ID path', () => {
  assert.throws(
    () =>
      validarXmlPlanilha(
        xml(
          `<conditionalFormatting sqref="A1"><cfRule type="expression" id="regra1"/></conditionalFormatting>`,
        ),
        'xl/worksheets/sheet1.xml',
        budget(),
      ),
    /Formatação condicional/,
  );
  assert.throws(
    () =>
      validarXmlPlanilha(
        `<x:worksheet xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><x:conditionalFormatting sqref="A1"/></x:worksheet>`,
        'xl/worksheets/sheet1.xml',
        budget(),
      ),
    /Formatação condicional/,
  );
});
test('E5.2 namespace metadata cannot shadow the unqualified reference read by ExcelJS', () => {
  const limits = { ...XML_LIMITS, rows: 8 };
  const wrap = (attributes) =>
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:meta="urn:metadata"><mergeCells><mergeCell ${attributes}/></mergeCells></worksheet>`;
  assert.throws(() =>
    validarXmlPlanilha(
      wrap('meta:ref="A1" ref="A1:A9"'),
      'xl/worksheets/sheet1.xml',
      budget(),
      limits,
    ),
  );
  assert.doesNotThrow(() =>
    validarXmlPlanilha(
      wrap('meta:ref="A1:A9" ref="A1:A2"'),
      'xl/worksheets/sheet1.xml',
      budget(),
      limits,
    ),
  );
});
test('E5.2 full importer rejects a small out-of-policy name before ExcelJS.load', async () => {
  const ExcelJS = require('exceljs'),
    book = new ExcelJS.Workbook();
  book.addWorksheet('Produtos').getCell('A1').value = 'MNR-CATALOGO-V1';
  book.definedNames.add("'Produtos'!$A$5003", 'LimiteCatalogo');
  const bytes = await book.xlsx.writeBuffer();
  const XLSX = require('exceljs/lib/xlsx/xlsx');
  const original = XLSX.prototype.load;
  let calls = 0;
  XLSX.prototype.load = async () => {
    calls++;
    throw Error('Loader must not be reached');
  };
  try {
    await assert.rejects(
      require('../dist/electron/services/planilhas-catalogo/formato').lerXlsx(bytes),
      /XML ou intervalos/,
    );
    assert.equal(calls, 0);
  } finally {
    XLSX.prototype.load = original;
  }
});
test('E5.2 retained legacy glob preserves both archiver-utils sync consumers', () => {
  fs.mkdirSync('.local-data/test', { recursive: true });
  const root = fs.mkdtempSync(path.resolve('.local-data/test/e52-glob-'));
  fs.mkdirSync(path.join(root, 'itens'));
  fs.writeFileSync(path.join(root, 'itens/um.txt'), 'á');
  fs.writeFileSync(path.join(root, 'itens/dois.log'), '2');
  const fromZip = createRequire(require.resolve('zip-stream'));
  for (const util of [require('archiver-utils'), fromZip('archiver-utils')]) {
    const options = { cwd: root, nodir: true };
    assert.deepEqual(util.file.expand(options, ['**/*.txt']), ['itens/um.txt']);
    assert.deepEqual(util.file.expand(options, ['**/*', '!**/*.log']).sort(), ['itens/um.txt']);
    assert.equal(
      util.file.expandMapping(['**/*.txt'], 'destino', options)[0].dest,
      'destino/itens/um.txt',
    );
  }
});
test(
  'E5.2 ExcelJS streaming consumers remain compatible with patched unzipper and unchanged archiver',
  { timeout: 10000 },
  async (t) => {
    fs.mkdirSync('.local-data/test', { recursive: true });
    const root = fs.mkdtempSync(path.resolve('.local-data/test/e52-stream-'));
    const old = { TEMP: process.env.TEMP, TMP: process.env.TMP };
    process.env.TEMP = root;
    process.env.TMP = root;
    t.after(() => {
      for (const [key, value] of Object.entries(old))
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
    });
    const ExcelJS = require('exceljs');
    // Inline strings are supported identically by the baseline and candidate.
    // The separate baseline experiment records the existing shared-string issue.
    const temporary = require('tmp'),
      originalFile = temporary.file,
      cleanups = [];
    temporary.file = (callback) =>
      originalFile((error, file, fd, cleanup) => {
        if (error) return callback(error);
        let complete;
        cleanups.push(
          new Promise((resolve) => {
            complete = resolve;
          }),
        );
        callback(null, file, fd, () => cleanup(complete));
      });
    t.after(() => {
      temporary.file = originalFile;
    });
    const writer = new ExcelJS.stream.xlsx.WorkbookWriter({ useSharedStrings: false });
    writer.addWorksheet('Dados').addRow(['á 0001', 15.5]).commit();
    await writer.commit();
    const bytes = writer.stream.read();
    assert(bytes?.length);
    const reader = new ExcelJS.stream.xlsx.WorkbookReader(Readable.from([bytes]), {
      worksheets: 'emit',
      sharedStrings: 'cache',
      styles: 'cache',
    });
    const rows = [];
    for await (const sheet of reader) for await (const row of sheet) rows.push(row.values.slice(1));
    assert.deepEqual(rows, [['á 0001', 15.5]]);
    assert.equal(
      require(createRequire(require.resolve('exceljs')).resolve('unzipper/package.json')).version,
      '0.12.5',
    );
    await Promise.all(cleanups);
    assert.deepEqual(fs.readdirSync(root), []);
  },
);
test('E5.2 patched cross-spawn retains ordinary Windows executable arguments', () => {
  const result = require('cross-spawn').sync(
    process.execPath,
    [
      '-e',
      'process.stdout.write(JSON.stringify(process.argv.slice(1)))',
      'texto com espaço',
      'café 0001',
    ],
    { encoding: 'utf8', windowsHide: true },
  );
  assert.ifError(result.error);
  assert.equal(result.status, 0);
  assert.deepEqual(JSON.parse(result.stdout), ['texto com espaço', 'café 0001']);
});
test(
  'E5.2 official worker accepts the 5000-row catalogue limit within existing resource bounds',
  { timeout: 90000 },
  async () => {
    const { planilhaJob } = require('../dist/electron/services/planilhas-catalogo/jobs');
    const rows = Array.from({ length: 5000 }, (_, i) => [
      '',
      '',
      String(i).padStart(6, '0'),
      'Produto sintético ' + i,
      '',
      'á & ç',
      'Categoria',
      'Marca',
      'UN',
      '15.50',
      0,
      'ATIVO',
    ]);
    const bytes = await planilhaJob({
      task: 'gerar',
      formato: 'xlsx',
      rows,
      aux: { categorias: ['Categoria'], marcas: ['Marca'] },
    });
    assert(bytes.length < 8 * 1024 ** 2);
    const actual = await planilhaJob({ task: 'ler', formato: 'xlsx', bytes });
    assert.equal(actual.length, 5000);
    assert.equal(actual[0][2], '000000');
    assert.equal(actual.at(-1)[2], '004999');
    assert.equal(actual[0][9], 15.5);
  },
);
test('E5.6 selected tar preserves builder file and current node-gyp stream extraction options', async () => {
  const tar = createRequire(require.resolve('app-builder-lib'))('tar');
  const nativeTar = createRequire(require.resolve('node-gyp'))('tar');
  const { pipeline } = require('node:stream/promises');
  fs.mkdirSync('.local-data/test', { recursive: true });
  const root = fs.mkdtempSync(path.resolve('.local-data/test/e52-tar-'));
  const source = path.join(root, 'fonte'),
    one = path.join(root, 'arquivo'),
    two = path.join(root, 'fluxo');
  fs.mkdirSync(path.join(source, 'pacote'), { recursive: true });
  fs.mkdirSync(one);
  fs.mkdirSync(two);
  fs.writeFileSync(path.join(source, 'pacote/nota.txt'), 'á 15,50');
  const file = path.join(root, 'fixture.tgz');
  await tar.create({ file, cwd: source, gzip: true }, ['pacote']);
  await tar.extract({ file, cwd: one, strip: 1 });
  await pipeline(fs.createReadStream(file), async (source) => {
    await nativeTar.extract({
      input: source.iterator({ destroyOnReturn: false }),
      cwd: two,
      strip: 1,
      filter: (name) => name.endsWith('.txt'),
    });
    // node-gyp 13 drains the checked download after tar reaches its end marker.
    for await (const chunk of source) void chunk;
  });
  for (const dir of [one, two])
    assert.equal(fs.readFileSync(path.join(dir, 'nota.txt'), 'utf8'), 'á 15,50');
});
test('E5.2 updated build selector parser preserves the Angular optimizer consumer API', () => {
  const { parseDocument } = require('htmlparser2'),
    css = require('css-select');
  const document = parseDocument(
    '<section class="painel"><button data-id="teste" disabled>ok</button><button data-id="outro">x</button></section>',
  );
  const nodes = css.selectAll('.painel > button[data-id="teste"]:disabled', document);
  assert.equal(nodes.length, 1);
  assert.equal(nodes[0].attribs['data-id'], 'teste');
});
