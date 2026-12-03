const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { backupFixture } = require('./helpers/backup-fixture.cjs');
const { snapshot, seedFinanceiro } = require('./helpers/financeiro-consulta-fixture.cjs');
const { createCatalogService } = require('../dist/electron/services/catalogos');
const { createStockQueryService } = require('../dist/electron/services/estoque-consulta');
const { createStockService } = require('../dist/electron/services/estoque');
const { createSalesService } = require('../dist/electron/services/vendas');
const { createPurchaseService } = require('../dist/electron/services/compras');
const { createCommercialService } = require('../dist/electron/services/comercial');
const { createFinancialQueryService } = require('../dist/electron/services/financeiro-consulta');
const { columnSql, sqlColumns } = require('../dist/electron/services/table-query');
const { SALE_COLUMNS } = require('../dist/shared/table-query');
const cmd = (dados) => ({ operacaoId: randomUUID(), motivo: 'E1 fixture isolada', dados });
test('E.1: read-only column queries, full result pagination and deterministic defaults', async (t) => {
  const { db } = await backupFixture(t, false),
    catalog = createCatalogService(db, 'test');
  const brand = catalog.saveReference('MARCA', cmd({ nome: 'Água marca extensa' }));
  const otherBrand = catalog.saveReference('MARCA', cmd({ nome: 'Zulu marca' }));
  const category = catalog.saveReference('CATEGORIA', cmd({ nome: 'Categoria de ensaio' }));
  const client = catalog.savePerson('CLIENTE', cmd({ nome: 'Cliente Z' }));
  const supplier = catalog.savePerson('FORNECEDOR', cmd({ nome: 'Fornecedor extenso' }));
  const stock = createStockService(db, 'test'),
    stockQuery = createStockQueryService(db, 'test');
  const products = [];
  for (let i = 0; i < 34; i++) {
    const p = catalog.saveProduct(
      cmd({
        nome: (i % 2 ? 'Água ' : 'Zulu ') + String(i).padStart(2, '0'),
        sku: 'E1-' + i,
        marcaId: i % 2 ? brand.id : otherBrand.id,
        categoriaId: category.id,
        unidadeComercial: i % 2 ? 'CX' : 'UN',
        precoVendaCentavos: 100 + (33 - i) * 1100,
        estoqueMinimo: 5,
        ativo: true,
      }),
    );
    products.push(p);
    if (i % 3)
      stock.registrarEntrada({
        ...cmd({ produtoId: p.id, quantidade: i + 1, custoTotalCentavos: (i + 1) * (i + 100) }),
        dataEfetiva: '2026-12-01',
      });
  }
  const commercial = createCommercialService(db, 'test'),
    sales = createSalesService(db, 'test'),
    purchases = createPurchaseService(db, 'test');
  for (let i = 0; i < 31; i++)
    for (const tipo of ['VENDA', 'COMPRA'])
      commercial.salvarRascunho(
        cmd({
          tipo,
          clienteId: tipo === 'VENDA' && i % 2 ? client.id : undefined,
          fornecedorId: tipo === 'COMPRA' ? supplier.id : undefined,
          modalidadeVenda: tipo === 'VENDA' ? (i % 2 ? 'A_PRAZO' : 'A_VISTA') : undefined,
          dataComercial: '2026-11-' + String(((i * 7) % 28) + 1).padStart(2, '0'),
          itens: [{ produtoId: products[i].id, quantidade: 1, valorUnitarioCentavos: 10000 }],
        }),
      );
  seedFinanceiro(db);
  const financial = createFinancialQueryService(db, () => new Date('2026-12-03T12:00:00Z'));
  const before = snapshot(db);
  await t.test('products: alphabetical both directions, accents, all pages and stable ties', () => {
    const asc = catalog.listProducts({
      tabela: { sort: { field: 'nome', direction: 'asc' } },
      limite: 200,
    });
    const desc = catalog.listProducts({
      tabela: { sort: { field: 'nome', direction: 'desc' } },
      limite: 200,
    });
    assert(asc[0].nome.startsWith('Água'));
    assert(desc[0].nome.startsWith('Zulu'));
    assert.equal(new Set(asc.map((p) => p.id)).size, asc.length);
    const page = catalog.listProducts({
      tabela: { sort: { field: 'nome', direction: 'desc' } },
      limite: 5,
      deslocamento: 5,
    });
    assert.deepEqual(
      page.map((p) => p.id),
      desc.slice(5, 10).map((p) => p.id),
    );
  });
  await t.test('products: exact numeric money order and price range across pages', () => {
    const result = catalog.listProducts({
      tabela: {
        sort: { field: 'preco', direction: 'desc' },
        filters: { preco: { min: 1000, max: 30000 } },
      },
      limite: 200,
    });
    assert(result.length > 20);
    assert(result.every((p) => p.precoVendaCentavos >= 1000 && p.precoVendaCentavos <= 30000));
    assert(
      result.every((p, i) => i === 0 || result[i - 1].precoVendaCentavos >= p.precoVendaCentavos),
    );
  });
  await t.test('products: official brand/category/unit/status and general search compose', () => {
    const result = catalog.listProducts({
      busca: 'água',
      ativo: true,
      tabela: {
        filters: {
          marca: { option: String(brand.id) },
          categoria: { option: String(category.id) },
          unidade: { option: 'CX' },
          ativo: { option: '1' },
          nome: { text: 'água' },
        },
      },
      limite: 200,
    });
    assert.equal(result.length, 17);
    assert(result.every((p) => p.marcaId === brand.id && p.unidadeComercial === 'CX'));
    assert.equal(
      catalog.listProducts({ ativo: false, tabela: { filters: { ativo: { option: '1' } } } })
        .length,
      0,
    );
  });
  for (const [label, service] of [
    ['sales', sales],
    ['purchases', purchases],
  ]) {
    await t.test(label + ': date descending default, inversion and stable tie pagination', () => {
      const recent = service.listar({ limite: 200, tabela: {} }).itens;
      assert(recent.every((p, i) => !i || recent[i - 1].dataComercial >= p.dataComercial));
      const old = service.listar({
        limite: 200,
        tabela: { sort: { field: 'data', direction: 'asc' } },
      }).itens;
      assert(old.every((p, i) => !i || old[i - 1].dataComercial <= p.dataComercial));
      assert.deepEqual(
        service
          .listar({
            limite: 5,
            deslocamento: 5,
            tabela: { sort: { field: 'data', direction: 'asc' } },
          })
          .itens.map((p) => p.id),
        old.slice(5, 10).map((p) => p.id),
      );
    });
    await t.test(
      label + ': date interval, person text, state and general filters intersect',
      () => {
        const filters = {
          data: { min: '2026-11-01', max: '2026-11-15' },
          estado: { option: 'RASCUNHO' },
          pessoa: { text: label === 'sales' ? 'Cliente Z' : 'Fornecedor' },
        };
        const result = service.listar({
          estado: 'RASCUNHO',
          limite: 200,
          tabela: { filters },
        }).itens;
        assert(result.length);
        assert(result.every((p) => p.dataComercial <= '2026-11-15' && p.estado === 'RASCUNHO'));
      },
    );
  }
  await t.test('sales: modality, missing client and numeric totals', () => {
    const result = sales.listar({
      limite: 200,
      tabela: {
        filters: {
          modalidade: { option: 'A_VISTA' },
          pessoa: { text: 'Não informado' },
          total: { min: 0, max: 1000000 },
        },
        sort: { field: 'total', direction: 'desc' },
      },
    }).itens;
    assert(result.length);
    assert(result.every((p) => p.modalidadeVenda === 'A_VISTA' && !p.contraparteNome));
  });
  await t.test('stock: unavailable costs remain null, numerical ranges and quantities', () => {
    const noStock = stockQuery.listar({
      limite: 200,
      tabela: { filters: { condicao: { option: 'zero' } } },
    });
    assert(noStock.itens.length);
    assert(noStock.itens.every((p) => p.custoMedioDecimal === null && p.quantidade === 0));
    const low = stockQuery.listar({
      limite: 200,
      tabela: { filters: { condicao: { option: 'baixo' } } },
    }).itens;
    assert(low.length && low.every((p) => p.baixo));
    assert(low.some((p) => p.quantidade === 0 && p.estoqueMinimo > 0));
    const withCost = stockQuery.listar({
      limite: 200,
      tabela: {
        filters: { custo: { min: 0 }, quantidade: { min: 1 }, minimo: { min: 5, max: 5 } },
      },
    });
    assert(withCost.itens.length);
    assert(
      withCost.itens.every(
        (p) => p.custoMedioDecimal !== null && p.quantidade >= 1 && p.estoqueMinimo === 5,
      ),
    );
  });
  await t.test('stock: full filtered total remains exact and independent of pagination', () => {
    const query = {
      sort: { field: 'valor', direction: 'desc' },
      filters: { nome: { text: 'água' } },
    };
    const all = stockQuery.listar({ limite: 200, tabela: query }),
      page = stockQuery.listar({ limite: 3, tabela: query });
    assert.equal(page.valorTotalFiltradoCentavos, all.valorTotalFiltradoCentavos);
    assert.equal(
      BigInt(all.valorTotalFiltradoCentavos),
      all.itens.reduce((a, p) => a + BigInt(p.valorTotalCentavos), 0n),
    );
    assert(
      all.itens.every((p, i) => !i || all.itens[i - 1].valorTotalCentavos >= p.valorTotalCentavos),
    );
  });
  await t.test(
    'financial installments: chronological default and filters retain official values',
    () => {
      const all = financial.listarParcelas({ situacao: 'TODAS', limite: 200, tabela: {} }).itens;
      assert(all.every((p, i) => !i || all[i - 1].vencimento >= p.vencimento));
      const filtered = financial.listarParcelas({
        situacao: 'TODAS',
        limite: 200,
        tabela: {
          filters: { pessoa: { text: 'histórico' }, original: { min: 1 } },
          sort: { field: 'data', direction: 'asc' },
        },
      }).itens;
      assert(filtered.length);
      assert(filtered.every((p, i) => !i || filtered[i - 1].vencimento <= p.vencimento));
      for (const row of filtered)
        assert.deepEqual(
          row,
          all.find((p) => p.id === row.id),
        );
    },
  );
  await t.test('financial refunds: numeric range and labels preserve official balances', () => {
    const all = financial.listarReembolsos({ situacao: 'TODAS', limite: 200 }).itens;
    const active = financial.listarReembolsos({
      situacao: 'TODAS',
      limite: 200,
      tabela: {
        filters: { estado: { option: 'CONFIRMADO' }, saldo: { min: 0 } },
        sort: { field: 'pago', direction: 'desc' },
      },
    }).itens;
    assert(active.length);
    for (const row of active) {
      assert(row.ativa);
      assert.deepEqual(
        row,
        all.find((p) => p.id === row.id),
      );
    }
  });
  await t.test(
    'strict field/direction/type/date allowlists reject injection and malformed input',
    () => {
      const columns = sqlColumns(SALE_COLUMNS, [
        'numero',
        'data',
        'pessoa',
        'estado',
        'modalidade',
        'total',
      ]);
      for (const q of [
        { sort: { field: 'id;DROP TABLE produtos', direction: 'asc' } },
        { sort: { field: 'data', direction: 'up' } },
        { filters: { unknown: { text: 'x' } } },
        { filters: { data: { min: '2026-02-31' } } },
        { filters: { total: { min: -1 } } },
        { filters: { total: { min: 1.5 } } },
        { filters: { total: { min: 10, max: 1 } } },
        { filters: { estado: { option: 'INVENTADO' } } },
        { filters: { pessoa: { text: 'x', sql: '1=1' } } },
      ])
        assert.throws(() => columnSql(q, columns, 'id'));
      assert.equal(
        sales.listar({ tabela: { filters: { pessoa: { text: "' OR 1=1 --" } } } }).itens.length,
        0,
      );
    },
  );
  await t.test(
    'read queries cause no commercial, stock, financial, audit or license mutation',
    () => assert.equal(snapshot(db), before),
  );
  await t.test(
    'stock history: dates, full-set offset pagination and legacy cursor remain compatible',
    () => {
      const id = products[1].id;
      const history = stockQuery.listarMovimentacoes({
        produtoId: id,
        tabela: {},
        limite: 200,
      }).itens;
      assert(history.length);
      assert(history.every((p, i) => !i || history[i - 1].dataEfetiva >= p.dataEfetiva));
      assert.deepEqual(
        stockQuery.listarMovimentacoes({ produtoId: id, tabela: {}, limite: 1 }).itens,
        history.slice(0, 1),
      );
      const legacy = stockQuery.listarMovimentacoes({ produtoId: id, limite: 200 }).itens;
      assert.deepEqual(history.map((p) => p.id).sort(), legacy.map((p) => p.id).sort());
    },
  );
  await t.test(
    'financial history: offset sorting precedes pagination, every official movement preserved',
    () => {
      const id = db
        .prepare(
          "SELECT id FROM documentos WHERE tipo='VENDA' AND estado='CONFIRMADO' ORDER BY id LIMIT 1",
        )
        .get().id;
      const all = financial.listarMovimentos({ vendaId: id, tabela: {}, limite: 200 }).itens;
      assert(all.length);
      assert(all.every((p, i) => !i || all[i - 1].dataEfetiva >= p.dataEfetiva));
      assert.deepEqual(
        financial.listarMovimentos({ vendaId: id, tabela: {}, limite: 1, deslocamento: 1 }).itens,
        all.slice(1, 2),
      );
      const legacy = financial.listarMovimentos({ vendaId: id, limite: 200 }).itens;
      for (const row of all)
        assert.deepEqual(
          row,
          legacy.find((p) => p.id === row.id),
        );
      assert.equal(snapshot(db), before);
    },
  );
});
test('E.1: column state resets only requested settings, keeps filters and toggles date defaults', () => {
  const { ColumnState, parseColumnNumber } = require('../dist/shared/table-state');
  const state = new ColumnState('data', 'desc');
  assert.equal(state.direction('data'), 'desc');
  state.toggle('data');
  assert.equal(state.direction('data'), 'asc');
  state.toggle('data');
  assert.equal(state.direction('data'), 'desc');
  state.filter('modalidade', { option: 'A_PRAZO' });
  state.filter('total', { min: 100 });
  state.filter('total', undefined);
  assert.deepEqual(state.query.filters, { modalidade: { option: 'A_PRAZO' } });
  state.resetOrder();
  assert.equal(state.direction('data'), 'desc');
  assert(state.query.filters.modalidade);
  state.clearFilters();
  assert.deepEqual(state.query.filters, {});
  assert.equal(parseColumnNumber('189,90', true), 18990);
  assert.equal(parseColumnNumber('0.01', true), 1);
  assert.equal(parseColumnNumber('123456789,12', true), 12345678912);
  assert.equal(parseColumnNumber('25', false), 25);
  assert.equal(parseColumnNumber('-2', false, true), -2);
  for (const value of ['1.000,00', '1e3', 'NaN', 'Infinity', '-1', '1,123'])
    assert.throws(() => parseColumnNumber(value, true));
  assert.throws(() => parseColumnNumber('1.1', false));
});
