const { test } = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  { randomUUID } = require('node:crypto');
const ExcelJS = require('exceljs');
const { backupFixture } = require('./helpers/backup-fixture.cjs');
const { snapshot } = require('./helpers/financeiro-consulta-fixture.cjs');
const { createCatalogService } = require('../dist/electron/services/catalogos');
const { createPlanilhasDomain } = require('../dist/electron/services/planilhas-catalogo/dominio');
const {
  createPlanilhasController,
} = require('../dist/electron/services/planilhas-catalogo/controller');
const fmt = require('../dist/electron/services/planilhas-catalogo/formato');
const { MODELO_CATALOGO, COLUNAS_CATALOGO } = require('../dist/shared/planilhas-catalogo');
const row = (sku = '000-COS-1', over = {}) =>
  Object.assign(
    [
      '',
      '',
      sku,
      '000123000456',
      'Óleo cosmético',
      'Descrição; com "aspas"\ne acentos',
      'Cosméticos',
      'Marca da loja',
      'UN',
      '189.90',
      2,
      'ATIVO',
    ],
    over,
  );
async function fixture(t, full = false) {
  const f = await backupFixture(t, full);
  return {
    ...f,
    domain: createPlanilhasDomain(f.db, 'test'),
    cat: createCatalogService(f.db, 'test'),
  };
}
function apply(d, rows, aux = true, op = randomUUID()) {
  const p = d.preview(rows);
  return { p, result: d.apply(rows, p.revisao, op, aux), op };
}
test('Catalog spreadsheet: empty official template has three sheets, instructions, validation and examples outside import data', async () => {
  const bytes = await fmt.gerarXlsx([], { categorias: [], marcas: [] }),
    b = new ExcelJS.Workbook();
  await b.xlsx.load(Buffer.from(bytes));
  assert.deepEqual(
    b.worksheets.map((s) => s.name),
    ['Produtos', 'Instruções', 'Valores permitidos'],
  );
  assert.equal(b.getWorksheet('Produtos').getCell('A1').value, MODELO_CATALOGO);
  assert.equal(b.getWorksheet('Produtos').getCell('C3').numFmt, '@');
  assert(b.getWorksheet('Produtos').getCell('I3').dataValidation);
  assert.equal(b.getWorksheet('Produtos').getCell('I5002').dataValidation.type, 'list');
  assert.equal(b.getWorksheet('Produtos').autoFilter, 'A2:L5002');
  assert(b.getWorksheet('Instruções').getColumn(1).values.join(' ').includes('EXEMPLOS'));
  assert(
    (await fmt.lerXlsx(bytes)).every((r) => !r.length || r.every((v) => v === null || v === '')),
  );
});
test('Catalog spreadsheet lists: empty, single and hundreds of options use nonblocking named ranges through row 5002', async (t) => {
  const f = await fixture(t),
    manifests = [];
  for (const count of [0, 1, 350]) {
    const aux = {
      categorias: Array.from(
        { length: count },
        (_, i) => `Categoria ${String(i).padStart(3, '0')} Açúcar e acessórios`,
      ),
      marcas: Array.from(
        { length: count },
        (_, i) => `Marca ${String(i).padStart(3, '0')} ${'á'.repeat(105)}`,
      ),
    };
    for (const exported of [false, true]) {
      const rows = exported ? [row('LISTAS')] : [],
        bytes = await fmt.gerarXlsx(rows, aux),
        book = new ExcelJS.Workbook();
      await book.xlsx.load(Buffer.from(bytes));
      const sheet = book.getWorksheet('Produtos');
      for (const [column, key, name] of [
        ['G', 'categorias', 'MNR_Categorias'],
        ['H', 'marcas', 'MNR_Marcas'],
      ]) {
        for (const n of [3, 2500, 5002]) {
          const validation = sheet.getCell(`${column}${n}`).dataValidation;
          if (count) {
            assert.equal(validation.type, 'list');
            assert.equal(Boolean(validation.showErrorMessage), false);
            assert.equal(validation.errorStyle, 'warning');
            assert.deepEqual(validation.formulae, [name]);
            assert.equal(validation.allowBlank, true);
          } else assert(!validation || !validation.type);
        }
        if (count) assert.equal(book.definedNames.getRanges(name).ranges.length, 1);
        assert.equal(
          book
            .getWorksheet('Valores permitidos')
            .getCell(`${column === 'G' ? 'B' : 'C'}${count + 1}`).value,
          count ? aux[key][count - 1] : column === 'G' ? 'Categorias ativas' : 'Marcas ativas',
        );
      }
      assert.equal(sheet.getCell('L5002').dataValidation.formulae[0], 'MNR_Status');
      assert.equal(sheet.getCell('I5002').dataValidation.formulae[0], 'MNR_Unidades');
      const parsed = (await fmt.lerXlsx(bytes)).filter((r) => r.length);
      assert.equal(parsed.length, rows.length);
      const pathOut = path.join(
        f.outputs,
        `listas-${count}-${exported ? 'exportado' : 'modelo'}.xlsx`,
      );
      fs.writeFileSync(pathOut, bytes);
      manifests.push({ path: pathOut, ...aux });
    }
    if (count === 350) {
      f.db.transaction(() => {
        for (const [kind, names] of [
          ['CATEGORIA', aux.categorias],
          ['MARCA', aux.marcas],
        ])
          for (const nome of names) f.cat.saveReference(kind, f.command({ nome }));
      })();
      const before = snapshot(f.db);
      assert.deepEqual(
        f.domain.exportRows().aux,
        aux,
        'Official paginated source must include all 350 options',
      );
      assert.equal(snapshot(f.db), before);
    }
  }
  fs.mkdirSync('.cache/planilhas', { recursive: true });
  fs.writeFileSync('.cache/planilhas/listas-fixtures.json', JSON.stringify(manifests, null, 2));
});
test('Catalog spreadsheet lists: official active options preserve spelling, alphabetic order and inactive product links without writes', async (t) => {
  const f = await fixture(t),
    category = (nome, ativo = true) => f.cat.saveReference('CATEGORIA', f.command({ nome, ativo })),
    brand = (nome, ativo = true) => f.cat.saveReference('MARCA', f.command({ nome, ativo }));
  category('Zeladoria');
  category('Acessórios');
  category('Acessórios especiais');
  brand('Óleos do Brasil');
  brand('Água de Cheiro');
  const oldCategory = category('Categoria inativa', false),
    oldBrand = brand('Marca inativa', false);
  // Associate while active through the official service; inactivate only afterwards.
  const c = category('Histórica'),
    b = brand('Histórica');
  apply(f.domain, [row('ANTIGO', { 6: c.nome, 7: b.nome })]);
  f.cat.saveReference('CATEGORIA', f.command({ id: c.id, nome: c.nome, ativo: false }));
  f.cat.saveReference('MARCA', f.command({ id: b.id, nome: b.nome, ativo: false }));
  const before = snapshot(f.db);
  f.db.pragma('query_only=ON');
  const output = f.domain.exportRows();
  f.db.pragma('query_only=OFF');
  assert.deepEqual(output.aux.categorias, ['Acessórios', 'Acessórios especiais', 'Zeladoria']);
  assert.deepEqual(output.aux.marcas, ['Água de Cheiro', 'Óleos do Brasil']);
  assert(!output.aux.categorias.includes(oldCategory.nome));
  assert(!output.aux.marcas.includes(oldBrand.nome));
  const bytes = await fmt.gerarXlsx(output.rows, output.aux),
    rows = await fmt.lerXlsx(bytes),
    p = f.domain.preview(rows);
  assert.equal(p.linhas[0].acao, 'inalterado');
  assert.deepEqual(p.auxiliares, { categorias: [], marcas: [] });
  assert.equal(snapshot(f.db), before);
});
test('Catalog spreadsheet lists: existing suggestions and typed new names roundtrip with explicit auxiliary approval', async (t) => {
  const f = await fixture(t);
  f.cat.saveReference('CATEGORIA', f.command({ nome: 'Cosméticos' }));
  f.cat.saveReference('MARCA', f.command({ nome: 'Marca da loja' }));
  const { aux } = f.domain.exportRows();
  const bytes = await fmt.gerarXlsx(
      [row('EXISTENTE'), row('NOVO', { 3: '', 6: 'Categoria digitada', 7: 'Marca digitada' })],
      aux,
    ),
    rows = await fmt.lerXlsx(bytes),
    before = snapshot(f.db),
    p = f.domain.preview(rows);
  assert.deepEqual(p.auxiliares, {
    categorias: ['Categoria digitada'],
    marcas: ['Marca digitada'],
  });
  assert.equal(snapshot(f.db), before);
  assert.throws(() => f.domain.apply(rows, p.revisao, randomUUID(), false));
  assert.equal(snapshot(f.db), before);
  const result = f.domain.apply(rows, p.revisao, randomUUID(), true);
  assert.equal(result.novos, 2);
  assert.equal(result.categorias, 1);
  assert.equal(result.marcas, 1);
  const out = f.domain.exportRows();
  assert.equal(
    f.domain
      .preview(await fmt.lerXlsx(await fmt.gerarXlsx(out.rows, out.aux)))
      .linhas.filter((r) => r.acao === 'inalterado').length,
    2,
  );
});
test('Catalog spreadsheet: CSV UTF8/BOM, comma/semicolon, quotes, multiline, zeros and safe reversible formula-like text', () => {
  assert.deepEqual(fmt.lerCsv(fmt.gerarCsv([])), []);
  for (const name of [
    '=1+2',
    '+CMD',
    '-CMD',
    '@SUM(1)',
    "'início",
    ' Açúcar, Azul; "novo"\nlinha',
  ]) {
    const rows = [row('00000001', { 3: '00000000001', 4: name })],
      bytes = fmt.gerarCsv(rows),
      decoded = fmt.lerCsv(bytes);
    assert.deepEqual(
      decoded,
      rows.map((r) => r.map(String)),
    );
    assert(bytes.toString().includes("'" + name.replaceAll('"', '""')));
  }
  const q = (s) => '"' + s.replaceAll('"', '""') + '"';
  for (const sep of [';', ',']) {
    const raw =
      MODELO_CATALOGO +
      '\n' +
      COLUNAS_CATALOGO.join(sep) +
      '\n' +
      row()
        .map((v) => q(String(v)))
        .join(sep);
    assert.equal(fmt.lerCsv(Buffer.from(raw))[0][4], 'Óleo cosmético');
  }
  for (const s of ['', 'invalid', '\xff'])
    assert.throws(() => fmt.lerCsv(Buffer.from(s)), /CSV|Cabeçalhos/);
});
test('Catalog spreadsheet: exact cents, malformed values, safe XLSX strings and numeric-code rejection', async (t) => {
  for (const [v, n] of [
    ['189,90', 18990],
    ['189.9', 18990],
    [0, 0],
    ['90000000000.00', 9000000000000],
  ])
    assert.equal(fmt.moedaCentavos(v), n);
  for (const v of [
    '-1',
    '1e3',
    '1,234.56',
    '1.234,56',
    '1.234',
    'NaN',
    'Infinity',
    '90000000000.01',
  ])
    assert.throws(() => fmt.moedaCentavos(v));
  const f = await fixture(t),
    r = row('A', { 2: 123, 3: 456 });
  assert(f.domain.preview([r]).linhas[0].erros.length);
  const b = await fmt.gerarXlsx([row('0001', { 4: '=1+2' })], { categorias: [], marcas: [] }),
    decoded = await fmt.lerXlsx(b);
  assert.equal(decoded[0][2], '0001');
  assert.equal(decoded[0][4], '=1+2');
  assert.equal(decoded[0][9], 189.9);
});
test('Catalog spreadsheet: read-only preview under query_only, explicit auxiliary approval and atomic official creation', async (t) => {
  const f = await fixture(t),
    before = snapshot(f.db),
    rows = [row()];
  f.db.pragma('query_only=ON');
  const p = f.domain.preview(rows);
  assert.equal(p.linhas[0].acao, 'novo');
  assert.deepEqual(p.auxiliares.categorias, ['Cosméticos']);
  f.db.pragma('query_only=OFF');
  assert.equal(snapshot(f.db), before);
  assert.throws(() => f.domain.apply(rows, p.revisao, randomUUID(), false), /explicitamente/);
  assert.equal(snapshot(f.db), before);
  const r = f.domain.apply(rows, p.revisao, randomUUID(), true);
  assert.equal(r.novos, 1);
  const product = f.cat.listProducts({})[0];
  assert.equal(product.codigoBarras, '000123000456');
  assert.equal(product.precoVendaCentavos, 18990);
  assert.equal(
    f.db.prepare('SELECT quantidade FROM saldos_estoque WHERE produto_id=?').get(product.id)
      .quantidade,
    0,
  );
  assert.equal(f.db.pragma('integrity_check', { simple: true }), 'ok');
  assert.deepEqual(f.db.pragma('foreign_key_check'), []);
});
test('Catalog spreadsheet: export and no-change XLSX/CSV round trip have zero writes including operations/history', async (t) => {
  const f = await fixture(t);
  apply(f.domain, [row(), row('ACC-2', { 3: '', 4: 'Bolsa', 8: 'CX', 11: 'INATIVO' })]);
  const before = snapshot(f.db),
    ex = f.domain.exportRows();
  assert.equal(ex.rows.length, 2);
  for (const rows of [
    ex.rows,
    await fmt.lerXlsx(await fmt.gerarXlsx(ex.rows, ex.aux)),
    fmt.lerCsv(fmt.gerarCsv(ex.rows)),
  ]) {
    const p = f.domain.preview(rows);
    assert(
      p.linhas.every((l) => l.acao === 'inalterado'),
      JSON.stringify(p.linhas),
    );
    f.domain.apply(rows, p.revisao, randomUUID(), false);
    assert.equal(snapshot(f.db), before);
  }
});

test('Catalog spreadsheet: equivalent new category/brand names share one canonical preview and official identity', async (t) => {
  const f = await fixture(t),
    rows = [
      row('CASE-1', { 3: '', 6: 'Acessórios', 7: 'Marca Única' }),
      row('CASE-2', { 3: '', 6: 'acessorios', 7: 'marca unica' }),
    ],
    p = f.domain.preview(rows);
  assert.deepEqual(p.auxiliares, { categorias: ['Acessórios'], marcas: ['Marca Única'] });
  for (const l of p.linhas) {
    assert.equal(l.alteracoes.find((c) => c.campo === 'Categoria').novo, 'Acessórios');
    assert.equal(l.alteracoes.find((c) => c.campo === 'Marca').novo, 'Marca Única');
  }
  const r = f.domain.apply(rows, p.revisao, randomUUID(), true);
  assert.equal(r.categorias, 1);
  assert.equal(r.marcas, 1);
  const ex = f.domain.exportRows();
  assert(ex.rows.every((r) => r[6] === 'Acessórios' && r[7] === 'Marca Única'));
});
test('Catalog spreadsheet: 100 products, ten prices/five names change exactly; stock, commercial snapshots, photos and costs preserved', async (t) => {
  const f = await fixture(t, true),
    beforeProtected = new Map(
      JSON.parse(snapshot(f.db)).filter(
        ([n]) =>
          ![
            'produtos',
            'historico_precos',
            'eventos_auditoria',
            'operacoes',
            'sqlite_sequence',
            'marcas',
            'categorias',
            'saldos_estoque',
          ].includes(n),
      ),
    );
  const rows = Array.from({ length: 100 }, (_, i) =>
    row('BULK-' + i, { 3: '', 4: 'Produto ' + i }),
  );
  apply(f.domain, rows);
  const exported = f.domain.exportRows();
  const subset = exported.rows.filter((r) => String(r[2]).startsWith('BULK-'));
  for (let i = 0; i < 10; i++) subset[i][9] = '200.01';
  for (let i = 10; i < 15; i++) subset[i][4] = 'Nome alterado ' + i;
  const before = f.db.prepare('SELECT * FROM saldos_estoque ORDER BY produto_id').all(),
    p = f.domain.preview(subset);
  assert.equal(p.linhas.filter((r) => r.acao === 'atualizar').length, 15);
  assert.equal(
    p.linhas.filter((r) => r.alteracoes.some((c) => c.campo === 'Preço de venda')).length,
    10,
  );
  const result = f.domain.apply(subset, p.revisao, randomUUID(), false);
  assert.equal(result.atualizados, 15);
  assert.deepEqual(f.db.prepare('SELECT * FROM saldos_estoque ORDER BY produto_id').all(), before);
  const afterProtected = new Map(
    JSON.parse(snapshot(f.db)).filter(([n]) => beforeProtected.has(n)),
  );
  assert.deepEqual(afterProtected, beforeProtected);
  // Update a pre-existing product that actually has sales, costs and a photo.
  const historical = f.domain.exportRows().rows.find((r) => r[1] === String(f.cycle.productId));
  assert(historical);
  historical[4] = 'Nome atual após planilha';
  historical[9] = '999.99';
  const oldPlan = f.domain.preview([historical]);
  assert.equal(f.domain.apply([historical], oldPlan.revisao, randomUUID(), false).atualizados, 1);
  assert.equal(f.cat.getProduct(f.cycle.productId).precoVendaCentavos, 99999);
  assert.deepEqual(f.db.prepare('SELECT * FROM saldos_estoque ORDER BY produto_id').all(), before);
  assert.deepEqual(
    new Map(JSON.parse(snapshot(f.db)).filter(([n]) => beforeProtected.has(n))),
    beforeProtected,
  );
});
test('Catalog spreadsheet: duplicate SKU/barcode, foreign identity, altered ID/SKU, unit changes, inactive references and unknown fields block entire batch', async (t) => {
  const f = await fixture(t);
  apply(f.domain, [row()]);
  const original = f.domain.exportRows().rows[0],
    before = snapshot(f.db);
  for (const rows of [
    [row('NEW'), row('NEW', { 3: '' })],
    [row('N1'), row('N2')],
    [Object.assign([...original], { 0: randomUUID() })],
    [Object.assign([...original], { 2: 'CHANGED' })],
    [Object.assign([...original], { 8: 'KIT' })],
    [row('ABC', { 9: '-1' })],
  ]) {
    const p = f.domain.preview(rows);
    assert(
      p.linhas.some((l) => l.erros.length),
      JSON.stringify(rows),
    );
    assert.throws(() => f.domain.apply(rows, p.revisao, randomUUID(), true));
    assert.equal(snapshot(f.db), before);
  }
  const product = f.cat.listProducts({})[0],
    brand = f.cat.getReference('MARCA', product.marcaId);
  f.cat.saveReference('MARCA', {
    operacaoId: randomUUID(),
    motivo: 'teste',
    dados: { id: brand.id, nome: brand.nome, ativo: false },
  });
  assert.equal(f.domain.preview(f.domain.exportRows().rows).linhas[0].acao, 'inalterado');
  assert(f.domain.preview([row('new', { 3: '' })]).linhas[0].erros.length);
});
test('Catalog spreadsheet: stale review across independent connection and replay after reopening preserve original result; reused UUID with different data conflicts', async (t) => {
  const f = await fixture(t),
    rows = [row()],
    p = f.domain.preview(rows),
    Database = require('better-sqlite3'),
    other = new Database(f.db.name),
    cat = createCatalogService(other, 'test');
  cat.saveReference('MARCA', {
    operacaoId: randomUUID(),
    motivo: 'concorrência',
    dados: { nome: 'Outra' },
  });
  other.close();
  const before = snapshot(f.db);
  assert.throws(() => f.domain.apply(rows, p.revisao, randomUUID(), true), /mudou/);
  assert.equal(snapshot(f.db), before);
  const op = randomUUID(),
    fresh = f.domain.preview(rows),
    r = f.domain.apply(rows, fresh.revisao, op, true),
    state = snapshot(f.db);
  assert.deepEqual(f.domain.apply(rows, 'old', op, true), r);
  assert.equal(snapshot(f.db), state);
  assert.throws(() => f.domain.apply([row('DIFERENTE')], 'old', op, true), /conteúdo/);
  const filename = f.db.name;
  f.db.close();
  const { openDatabase } = require('../dist/electron/infrastructure/database');
  const reopened = await openDatabase(path.dirname(filename), 'test');
  t.after(() => reopened.close());
  const again = createPlanilhasDomain(reopened, 'test');
  assert.deepEqual(again.apply(rows, 'old', op, true), r);
  assert.equal(snapshot(reopened), state);
});
test('Catalog spreadsheet: failure after auxiliary/product/price/audit writes rolls back all tables and integrity', async (t) => {
  for (const table of [
    'marcas',
    'categorias',
    'produtos',
    'historico_precos',
    'eventos_auditoria',
    'lote-final',
  ]) {
    const f = await fixture(t);
    f.db.exec(
      table === 'lote-final'
        ? `CREATE TEMP TRIGGER test_catalog_fault BEFORE UPDATE OF resultado_json ON operacoes WHEN NEW.tipo='PLANILHA_CATALOGO' BEGIN SELECT RAISE(ABORT,'injected'); END;`
        : `CREATE TEMP TRIGGER test_catalog_fault BEFORE INSERT ON ${table} BEGIN SELECT RAISE(ABORT,'injected'); END;`,
    );
    const before = snapshot(f.db),
      rows = [row()],
      p = f.domain.preview(rows);
    assert.throws(() => f.domain.apply(rows, p.revisao, randomUUID(), true));
    assert.equal(snapshot(f.db), before);
    assert.equal(f.db.pragma('integrity_check', { simple: true }), 'ok');
    assert.deepEqual(f.db.pragma('foreign_key_check'), []);
  }
});

test('Catalog spreadsheet: all 500 products cross API pagination; inactive, long descriptions and cent precision round trip', async (t) => {
  const f = await fixture(t),
    rows = Array.from({ length: 500 }, (_, i) =>
      row('500-' + String(i).padStart(4, '0'), {
        3: '',
        5: 'Descrição acentuada '.repeat(100),
        9: fmt.decimalCentavos(i % 2 ? 9000000000000 - i : i),
        11: i % 5 ? 'ATIVO' : 'INATIVO',
      }),
    );
  apply(f.domain, rows);
  const before = snapshot(f.db),
    ex = f.domain.exportRows();
  assert.equal(ex.rows.length, 500);
  const started = performance.now(),
    bytes = await fmt.gerarXlsx(ex.rows, ex.aux),
    decoded = await fmt.lerXlsx(bytes),
    p = f.domain.preview(decoded);
  assert.equal(p.linhas.length, 500);
  assert(
    p.linhas.every((x) => x.acao === 'inalterado'),
    JSON.stringify(p.linhas.filter((x) => x.erros.length).slice(0, 3)),
  );
  f.domain.apply(decoded, p.revisao, randomUUID(), false);
  assert.equal(snapshot(f.db), before);
  console.log(
    'CATALOGO_500_ROUNDTRIP',
    JSON.stringify({
      ms: performance.now() - started,
      bytes: bytes.length,
      rss: process.memoryUsage().rss,
      rows: 500,
    }),
  );
});

test('Catalog spreadsheet: ZIP duplicates, symlinks, DTD, sparse dimensions and aggregate/byte limits are rejected', async () => {
  const yazl = require('yazl');
  const zip = async (entries) =>
    new Promise((resolve, reject) => {
      const z = new yazl.ZipFile(),
        chunks = [];
      z.outputStream.on('data', (b) => chunks.push(b));
      z.outputStream.on('end', () => resolve(Buffer.concat(chunks)));
      z.outputStream.on('error', reject);
      for (const [name, body, options] of entries) z.addBuffer(Buffer.from(body), name, options);
      z.end();
    });
  for (const entries of [
    [
      ['xl/workbook.xml', '<x/>'],
      ['XL/WORKBOOK.XML', '<x/>'],
    ],
    [['xl/workbook.xml', '<x/>', { mode: 0o120777 }]],
    [['xl/workbook.xml', '<!DOCTYPE x [<!ENTITY bomb "bad">]><x/>']],
    [['xl/worksheets/sheet1.xml', '<worksheet><row r="99999999"/></worksheet>']],
    [
      [
        'xl/worksheets/sheet1.xml',
        '<worksheet><cols><col min="1" max="99999999"/></cols></worksheet>',
      ],
    ],
  ])
    await assert.rejects(fmt.verificarZip(await zip(entries)));
  assert.throws(() => fmt.lerCsv(Buffer.alloc(fmt.LIMITES_PLANILHA.bytes + 1)), /8 MiB/);
  assert.throws(
    () => fmt.gerarCsv(Array.from({ length: 2500 }, () => row('x', { 5: 'a'.repeat(4000) }))),
    /texto total/,
  );
  assert.throws(() => fmt.gerarCsv(Array.from({ length: 5001 }, () => row('x'))), /5000/);
});
test('Catalog spreadsheet: invalid ZIP/XML, formulas with cached values, fake formats, row dimensions and external hyperlinks rejected', async () => {
  for (const cell of [
    { formula: '1+2', result: 3 },
    { text: 'Click', hyperlink: 'https://example.com' },
  ]) {
    const b = new ExcelJS.Workbook(),
      s = b.addWorksheet('Produtos');
    s.addRow([MODELO_CATALOGO]);
    s.addRow([...COLUNAS_CATALOGO]);
    s.addRow(row());
    s.getCell('E3').value = cell;
    await assert.rejects(fmt.lerXlsx(await b.xlsx.writeBuffer()), /Fórmulas|links/);
  }
  await assert.rejects(fmt.lerXlsx(Buffer.from('not zip')));
  const valid = await fmt.gerarXlsx([], { categorias: [], marcas: [] });
  await assert.rejects(fmt.lerXlsx(valid.slice(0, 100)));
});
test('Catalog spreadsheet: native selection cancellation, immutable review copy, repeated confirmation, no path payload and exclusive publication', async (t) => {
  const { erroPlanilha } = require('../dist/electron/ipc/planilhas-catalogo');
  for (const [code, expected] of [
    ['SQLITE_BUSY', 'DATABASE_BUSY'],
    ['SQLITE_CONSTRAINT_UNIQUE', 'CONFLICT'],
    ['EACCES', 'EACCES'],
    ['ENOENT', 'ENOENT'],
    ['UNKNOWN', 'PLANILHA_FALHOU'],
  ]) {
    const error = erroPlanilha(
      Object.assign(new Error('SECRET SELECT * C:\\private'), { code }),
      'selecionar',
    );
    assert.equal(error.code, expected);
    assert(!/SECRET|SELECT|private|relatório/i.test(error.message));
  }
  const f = await fixture(t);
  let selected, saveTo;
  const ctrl = createPlanilhasController(f.db, 'test', {
    chooseOpen: async () => selected,
    chooseSave: async () => saveTo,
    save: async (p, format, bytes) => {
      fs.writeFileSync(p, bytes, { flag: 'wx' });
      return path.basename(p);
    },
  });
  assert.equal(await ctrl.selecionar(), null);
  assert.equal((await ctrl.modelo()).cancelado, true);
  selected = path.join(f.outputs, 'cat.csv');
  fs.writeFileSync(selected, fmt.gerarCsv([row()]));
  const p = await ctrl.selecionar();
  fs.writeFileSync(selected, 'changed');
  const r = await ctrl.confirmar({ token: p.token, confirmarAuxiliares: true }),
    before = snapshot(f.db);
  assert.equal(r.novos, 1);
  assert.deepEqual(await ctrl.confirmar({ token: p.token, confirmarAuxiliares: true }), r);
  assert.equal(snapshot(f.db), before);
  await assert.rejects(
    ctrl.confirmar({ token: p.token, confirmarAuxiliares: true, path: 'C:/arbitrary' }),
  );
  saveTo = path.join(f.outputs, 'export.csv');
  await ctrl.exportar({ formato: 'csv' });
  await assert.rejects(ctrl.exportar({ formato: 'csv' }));
  assert.equal(snapshot(f.db), before);
  for (const [filename, bytes, code] of [
    ['vazia.csv', Buffer.alloc(0), 'PLANILHA_INVALIDA'],
    ['grande.xlsx', Buffer.alloc(fmt.LIMITES_PLANILHA.bytes + 1), 'LIMITE'],
  ]) {
    selected = path.join(f.outputs, filename);
    fs.writeFileSync(selected, bytes);
    await assert.rejects(ctrl.selecionar(), (e) => e.code === code);
    assert.equal(snapshot(f.db), before);
  }
});
