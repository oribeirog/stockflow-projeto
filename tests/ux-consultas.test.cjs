const { test } = require('node:test');
const assert = require('node:assert/strict');
const ExcelJS = require('exceljs');
const { fixture, cadastro } = require('./helpers/estoque-fixture.cjs');
const { cycle, day, clock } = require('./helpers/consolidacao-fixture.cjs');
const { createSalesService } = require('../dist/electron/services/vendas');
const { createPurchaseService } = require('../dist/electron/services/compras');
const { coletarDocumento } = require('../dist/electron/services/exportacoes/documento');
const { gerarExcel } = require('../dist/electron/services/exportacoes/xlsx');

test('Consulta por documento e telefone mantém a identificação e os dados anteriores', async (t) => {
  const { catalog } = await fixture(t);
  const existing = catalog.savePerson(
    'FORNECEDOR',
    cadastro({
      nome: 'Exemplo',
      tipoPessoa: 'PJ',
      documento: '12ABC34501DE35',
      telefone: '(21) 99999-2222',
      dataNascimento: '1985-10-31',
    }),
  );
  for (const busca of ['12.abc.345/01de-35', '21999992222', 'Exemplo']) {
    const [person] = catalog.listPeople('FORNECEDOR', { busca });
    assert.equal(person.id, existing.id);
    assert.equal(person.dataNascimento, '1985-10-31');
  }
});

test('Períodos inclusivos e estoque consultam dados salvos sem alterar o saldo do relatório', async (t) => {
  const { db, catalog } = await fixture(t);
  const flow = cycle(db);
  flow.buy(10, 100);
  flow.sell('credit');
  db.pragma('query_only=ON');
  for (const service of [createSalesService(db, 'test'), createPurchaseService(db, 'test')]) {
    assert.equal(service.listar({ inicio: day, fim: day }).itens.length, 1);
    assert.equal(service.listar({ inicio: '2026-11-02' }).itens.length, 0);
    assert.equal(service.listar({ fim: '2026-10-31' }).itens.length, 0);
    assert.throws(() => service.listar({ inicio: '2026-02-29' }));
    assert.throws(() => service.listar({ inicio: '2026-11-02', fim: day }));
  }
  assert.equal(catalog.listProducts({ comEstoque: true, busca: 'CICLO' })[0].saldoEstoque, 7);
  for (const direction of ['asc', 'desc']) {
    const rows = catalog.listProducts({
      comEstoque: true,
      tabela: {
        sort: { field: 'saldoEstoque', direction },
        filters: { saldoEstoque: { min: 7, max: 7 } },
      },
    });
    assert.ok(rows.length > 0);
    assert.ok(rows.every((p) => p.saldoEstoque === 7));
  }
  assert.equal(
    catalog.listProducts({
      comEstoque: true,
      busca: 'CICLO',
      tabela: { filters: { saldoEstoque: { max: 6 } } },
    }).length,
    0,
  );
  const report = coletarDocumento(db, { modelo: 'CONTAS', filtros: {} }, clock);
  const label = 'Saldo exigível atual';
  assert.equal(report.secoes[0].linhas.find((r) => r[0].includes(label))[1].valor, 30000);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await gerarExcel(report));
  let amount;
  workbook.getWorksheet('Resumo').eachRow((row) => {
    if (String(row.getCell(1).value).includes(label)) amount = row.getCell(2).value;
  });
  assert.equal(amount, 300);
});
