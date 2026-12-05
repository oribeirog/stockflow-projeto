const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { transpileModule, ModuleKind } = require('typescript');
const { runInNewContext } = require('node:vm');
const { fixture, cadastro } = require('./helpers/estoque-fixture.cjs');
const { snapshot } = require('./helpers/financeiro-consulta-fixture.cjs');
const { createStockQueryService } = require('../dist/electron/services/estoque-consulta');
const { createSalesService } = require('../dist/electron/services/vendas');
const { createPurchaseService } = require('../dist/electron/services/compras');
const { criarHandlersCompras } = require('../dist/electron/ipc/compras');
const { CANAIS_COMPRAS } = require('../dist/shared/compras-ipc');
const { criarHandlersVendas } = require('../dist/electron/ipc/vendas');
const { criarHandlersCadastros } = require('../dist/electron/ipc/cadastros');
const { licensedRegistrar } = require('../dist/electron/ipc/licensed-registrar');
const { LicenseAuthority } = require('../dist/electron/services/licensing/authority');
const { CANAIS_VENDAS } = require('../dist/shared/vendas-ipc');
const { CANAIS_CADASTROS } = require('../dist/shared/cadastros-ipc');
const queueApi = {};
runInNewContext(
  transpileModule(fs.readFileSync('src/app/shared/barcode-read-queue.ts', 'utf8'), {
    compilerOptions: { module: ModuleKind.CommonJS },
  }).outputText,
  { exports: queueApi },
);

async function searchFixture(t) {
  const f = await fixture(t);
  const make = (nome, codigoBarras, extra = {}) =>
    f.catalog.saveProduct(
      cadastro({
        ...f.productData,
        nome,
        sku: 'BC-' + nome,
        codigoBarras,
        estoqueMinimo: 2,
        ...extra,
      }),
    );
  const exact = make('Zulu exato', '0978');
  const full = make('X produto leitor', '7908227230978');
  const middle = make('A trecho', '00009780000');
  const named = make('0978 nome', null);
  const sku = make('SKU busca', null, { sku: 'SKU-0978' });
  const alpha = make('Etiqueta alfanumerica', 'ABC-0001');
  const inactive = make('Inativo', 'INATIVO-0978', { ativo: false });
  for (const p of [exact, full, middle, named, sku, alpha, inactive])
    f.service.registrarEntrada(
      f.command({ produtoId: p.id, quantidade: 10, custoTotalCentavos: 100 }),
    );
  return {
    ...f,
    make,
    exact,
    full,
    middle,
    named,
    sku,
    alpha,
    inactive,
    stock: createStockQueryService(f.db, 'test'),
  };
}

test('E.3 search ranks exact, suffix, middle and name/SKU consistently in catalog and stock without writes', async (t) => {
  const f = await searchFixture(t),
    before = snapshot(f.db);
  const rows = f.catalog.listProducts({ busca: '0978', ativo: true, limite: 200 });
  assert.deepEqual(
    rows.map((p) => p.id),
    [f.exact.id, f.full.id, f.middle.id, f.named.id, f.sku.id],
  );
  assert.deepEqual(
    f.stock.listar({ busca: '0978', ativo: true, limite: 200 }).itens.map((p) => p.produtoId),
    rows.map((p) => p.id),
  );
  assert.equal(new Set(rows.map((p) => p.id)).size, rows.length);
  for (const busca of ['7908227230978', '7230', '0000978']) {
    const ids = f.catalog.listProducts({ busca }).map((p) => p.id);
    assert(ids.includes(busca === '0000978' ? f.middle.id : f.full.id));
    assert.deepEqual(
      f.stock.listar({ busca, limite: 200 }).itens.map((p) => p.produtoId),
      ids,
    );
  }
  for (const busca of ['978', '230', '123']) {
    assert(!f.catalog.listProducts({ busca }).some((p) => p.id === f.full.id));
    assert(!f.stock.listar({ busca }).itens.some((p) => p.produtoId === f.full.id));
  }
  for (const busca of ['produto leitor', 'X', 'bc-x produto leitor'])
    assert(f.catalog.listProducts({ busca }).some((p) => p.id === f.full.id));
  assert.equal(
    f.catalog.listProducts({ codigoBarrasExato: '00009780000' })[0].codigoBarras,
    '00009780000',
  );
  assert.equal(f.catalog.listProducts({ codigoBarrasExato: '0009780000' }).length, 0);
  assert.equal(f.catalog.listProducts({ codigoBarrasExato: 'ABC-0001' })[0].id, f.alpha.id);
  assert.equal(f.catalog.listProducts({ codigoBarrasExato: '7908227230978' }).length, 1);
  assert.equal(f.catalog.listProducts({ codigoBarrasExato: 'LEITOR-INEXISTENTE' }).length, 0);
  assert.deepEqual(
    f.stock.listar({ codigoBarrasExato: '7908227230978' }).itens.map((p) => p.produtoId),
    [f.full.id],
  );
  assert(!f.catalog.listProducts({ busca: 'nao existe' }).length);
  assert.equal(snapshot(f.db), before);
});

test('E.3 all pages and E.1 filters/sort compose before LIMIT; stock total covers the full filtered set', async (t) => {
  const f = await searchFixture(t);
  for (let n = 0; n < 34; n++)
    f.make('Pagina ' + n, `PAG-${String(n).padStart(3, '0')}-0978`, {
      precoVendaCentavos: 100 + n,
    });
  const before = snapshot(f.db);
  const all = f.catalog.listProducts({ busca: '0978', ativo: true, limite: 200 });
  const paged = [];
  for (let offset = 0; offset < all.length; offset += 3)
    paged.push(
      ...f.catalog.listProducts({ busca: '0978', ativo: true, limite: 3, deslocamento: offset }),
    );
  assert.deepEqual(
    paged.map((p) => p.id),
    all.map((p) => p.id),
  );
  const filtered = f.catalog.listProducts({
    busca: '0978',
    ativo: true,
    limite: 200,
    tabela: {
      sort: { field: 'preco', direction: 'desc' },
      filters: { preco: { min: 110, max: 130 }, unidade: { option: 'UN' } },
    },
  });
  assert.equal(filtered.length, 21);
  assert(
    filtered.every((p, n) => !n || filtered[n - 1].precoVendaCentavos >= p.precoVendaCentavos),
  );
  const stockAll = f.stock.listar({ busca: '0978', ativo: true, limite: 200 });
  const stockFirst = f.stock.listar({ busca: '0978', ativo: true, limite: 2 });
  assert.equal(stockFirst.valorTotalFiltradoCentavos, stockAll.valorTotalFiltradoCentavos);
  assert(stockFirst.temMais);
  const below = f.stock.listar({
    busca: '0978',
    somenteBaixo: true,
    tabela: { filters: { condicao: { option: 'zero' } } },
    limite: 200,
  });
  assert.equal(below.itens.length, 34);
  assert(below.itens.every((p) => p.quantidade === 0));
  assert.equal(f.catalog.listProducts({ busca: "0978%' OR 1=1--" }).length, 0);
  assert.equal(snapshot(f.db), before);
});

test('E.3 exact lookup stays literal, validates input and preserves barcode uniqueness including inactive records', async (t) => {
  const f = await searchFixture(t),
    before = snapshot(f.db);
  assert(
    f.catalog.listProducts({ busca: '0978' }).length > 1,
    'Partial is ambiguous and must remain a selection list',
  );
  assert.throws(
    () => f.make('Duplicado', f.inactive.codigoBarras),
    (e) => e.code === 'CONFLICT',
  );
  assert.deepEqual(
    f.catalog.listProducts({ codigoBarrasExato: '0978', ativo: true }).map((p) => p.id),
    [f.exact.id],
  );
  for (const codigoBarrasExato of ['', null, 123, {}, 'x'.repeat(129)]) {
    assert.throws(
      () => f.catalog.listProducts({ codigoBarrasExato }),
      (e) => e.code === 'VALIDATION',
    );
    assert.throws(
      () => f.stock.listar({ codigoBarrasExato }),
      (e) => e.code === 'VALIDATION',
    );
  }
  assert.throws(
    () => f.catalog.listPeople('CLIENTE', { codigoBarrasExato: '0978' }),
    (e) => e.code === 'VALIDATION',
  );
  assert(
    !f.catalog.listProducts({ codigoBarrasExato: f.named.sku }).length,
    'SKU is not an exact barcode',
  );
  const plans = f.db
    .prepare('EXPLAIN QUERY PLAN SELECT id FROM produtos WHERE codigo_barras=? LIMIT 2')
    .all('7908227230978');
  assert(
    plans.some((p) => /INDEX/.test(p.detail)),
    'Existing unique index supports exact lookup',
  );
  assert.equal(snapshot(f.db), before);
});

test('E.3 preview reuses official saved totals and discount allocation, with zero commercial side effects', async (t) => {
  const f = await searchFixture(t),
    sales = createSalesService(f.db, 'test');
  for (const descontoGlobal of [
    { tipo: 'CENTAVOS', valor: 11 },
    { tipo: 'PONTOS_BASE', valor: 3333 },
  ]) {
    const input = {
      modalidadeVenda: 'A_VISTA',
      dataComercial: '2026-12-01',
      itens: [
        {
          produtoId: f.full.id,
          quantidade: 3,
          valorUnitarioCentavos: 123,
          desconto: { tipo: 'PONTOS_BASE', valor: 1700 },
        },
        {
          produtoId: f.middle.id,
          quantidade: 2,
          valorUnitarioCentavos: 199,
          desconto: { tipo: 'CENTAVOS', valor: 17 },
        },
      ],
      descontoGlobal,
    };
    const before = snapshot(f.db);
    f.db.pragma('query_only=ON');
    const preview = sales.preverRascunho(input);
    f.db.pragma('query_only=OFF');
    assert.equal(snapshot(f.db), before);
    const saved = sales.salvarRascunho(cadastro(input));
    for (const field of Object.keys(preview)) assert.equal(preview[field], saved[field], field);
    assert.equal(saved.estado, 'RASCUNHO');
    const stable = snapshot(f.db);
    for (const invalid of [
      { ...input, tipo: 'COMPRA' },
      { ...input, freteCentavos: 1 },
      { ...input, itens: [{ ...input.itens[0], quantidade: 0 }] },
      { ...input, descontoGlobal: { tipo: 'PONTOS_BASE', valor: 10001 } },
      { ...input, itens: [{ ...input.itens[0], desconto: { tipo: 'CENTAVOS', valor: 999999 } }] },
    ])
      assert.throws(() => sales.preverRascunho(invalid));
    assert.equal(snapshot(f.db), stable);
  }
});

test('E.3 preview and lookups are secured queries; saving/confirming remain license protected', async (t) => {
  const f = await searchFixture(t),
    before = snapshot(f.db),
    handlers = new Map();
  const frame = { url: 'mnr://app/index.html' },
    webContents = { mainFrame: frame },
    event = { sender: webContents, senderFrame: frame };
  const authority = new LicenseAuthority(
    async () => ({ ok: false, code: 'ABSENT' }),
    'enforced',
    () => {},
  );
  const registrar = licensedRegistrar({ webContents }, frame.url, authority, {
    handle: (c, h) => handlers.set(c, h),
  });
  for (const [channel, fn] of [
    ...criarHandlersVendas(f.db, 'test'),
    ...criarHandlersCadastros(f.db, 'test'),
  ])
    registrar.handle(channel, (_event, ...args) => fn(...args));
  const data = {
    modalidadeVenda: 'A_VISTA',
    dataComercial: '2026-12-01',
    itens: [{ produtoId: f.full.id, quantidade: 3, valorUnitarioCentavos: 100 }],
  };
  assert(
    (
      await handlers.get(CANAIS_CADASTROS.produtos.listar)(event, {
        codigoBarrasExato: f.full.codigoBarras,
      })
    ).ok,
  );
  assert((await handlers.get(CANAIS_VENDAS.preverRascunho)(event, data)).ok);
  for (const channel of [
    CANAIS_VENDAS.salvarRascunho,
    CANAIS_VENDAS.confirmar,
    CANAIS_VENDAS.confirmarComEntrada,
  ])
    assert.equal(
      (await handlers.get(channel)(event, cadastro(data))).error.code,
      'LICENSE_REQUIRED',
    );
  for (const args of [[], [data, data], [null], [{ itens: 'invalid' }]])
    assert.equal(
      (await handlers.get(CANAIS_VENDAS.preverRascunho)(event, ...args)).error.code,
      'VALIDATION',
    );
  await assert.rejects(
    async () => handlers.get(CANAIS_VENDAS.preverRascunho)({ ...event, sender: {} }, data),
    /não autorizada/,
  );
  assert.equal(snapshot(f.db), before);
});

test('E.3 FIFO preserves three identical complete reads, serializes async results and reports failures', async () => {
  const events = [],
    errors = [],
    pending = [];
  let release;
  const gate = new Promise((r) => {
    release = r;
  });
  let count = 0;
  const queue = new queueApi.BarcodeReadQueue(
    async (code) => {
      events.push('start:' + code);
      if (++count === 1) await gate;
      if (code === 'bad') throw Error('expected');
      events.push('end:' + code);
    },
    (n) => pending.push(n),
    (code) => errors.push(code),
  );
  for (const code of ['7908227230978', '7908227230978', '7908227230978', 'bad', 'next'])
    assert(queue.enqueue(code));
  assert.equal(events.length, 1, 'Only first lookup may start before it resolves');
  release();
  await queue.whenIdle();
  assert.equal(events.filter((e) => e === 'end:7908227230978').length, 3);
  assert.deepEqual(errors, ['bad']);
  assert.equal(events.at(-1), 'end:next');
  assert.equal(pending.at(-1), 0);
});

test('E.3 FIFO capacity never drops an accepted read and closing cancels waiting work', async () => {
  let release,
    done = 0;
  const gate = new Promise((r) => {
    release = r;
  });
  const queue = new queueApi.BarcodeReadQueue(
    async () => {
      await gate;
      done++;
    },
    () => {},
    () => {},
    2,
  );
  assert(queue.enqueue('first'));
  assert(queue.enqueue('second'));
  assert.equal(queue.enqueue('overflow'), false);
  queue.close();
  assert.equal(queue.enqueue('closed'), false);
  release();
  await queue.whenIdle();
  assert.equal(done, 1);
});

test('E.3 purchase preview preserves acquisition values, zero stock, official entry cost and idempotency', async (t) => {
  const f = await searchFixture(t),
    purchase = createPurchaseService(f.db, 'test');
  const supplier = f.catalog.savePerson('FORNECEDOR', cadastro({ nome: 'Fornecedor E3' }));
  const zero = f.make('Saldo zero para compra', '0000-COMPRA');
  const form = f.catalog.saveReference('FORMA_PAGAMENTO', cadastro({ nome: 'Pix E3' }));
  const input = {
    fornecedorId: supplier.id,
    dataComercial: '2026-12-01',
    itens: [
      {
        produtoId: zero.id,
        quantidade: 3,
        valorUnitarioCentavos: 275,
        desconto: { tipo: 'CENTAVOS', valor: 41 },
        motivo: 'Custo informado pelo fornecedor',
      },
    ],
    descontoGlobal: { tipo: 'CENTAVOS', valor: 17 },
    freteCentavos: 20,
    despesasDiretasCentavos: 13,
    observacoes: 'Preservar valores',
  };
  const before = snapshot(f.db);
  f.db.pragma('query_only=ON');
  const preview = purchase.preverRascunho(input);
  f.db.pragma('query_only=OFF');
  assert.equal(snapshot(f.db), before);
  assert.equal(preview.totalCentavos, 800);
  const saved = purchase.salvarRascunho(cadastro(input));
  for (const field of Object.keys(preview)) assert.equal(preview[field], saved[field]);
  assert.equal(saved.itens[0].valorUnitarioCentavos, 275);
  assert.equal(saved.itens[0].descontoItemCentavos, 41);
  assert.equal(f.stock.obter(zero.id).quantidade, 0, 'Draft never receives goods');
  const command = cadastro({
    id: saved.id,
    versaoEsperada: saved.versao,
    pagamentos: [{ formaPagamentoId: form.id, valorCentavos: 800 }],
  });
  const confirmed = purchase.confirmar(command);
  assert.equal(confirmed.estado, 'CONFIRMADO');
  assert.deepEqual(purchase.confirmar(command), confirmed);
  const balance = f.stock.obter(zero.id);
  assert.equal(balance.quantidade, 3);
  assert.equal(balance.valorTotalCentavos, 800);
  assert.equal(balance.custoMedioDecimal, '2,67');
  assert.equal(
    f.db.prepare('SELECT count(*) n FROM movimentacoes_estoque WHERE produto_id=?').get(zero.id).n,
    1,
  );
});

test('E.3 purchase preview rejects duplicate costs, foreign document fields and unsafe IPC while writes need a license', async (t) => {
  const f = await searchFixture(t),
    handlers = new Map();
  const frame = { url: 'mnr://app/index.html' },
    webContents = { mainFrame: frame },
    event = { sender: webContents, senderFrame: frame };
  const authority = new LicenseAuthority(
    async () => ({ ok: false, code: 'ABSENT' }),
    'enforced',
    () => {},
  );
  const registrar = licensedRegistrar({ webContents }, frame.url, authority, {
    handle: (c, h) => handlers.set(c, h),
  });
  for (const [c, h] of criarHandlersCompras(f.db, 'test'))
    registrar.handle(c, (_e, ...args) => h(...args));
  const input = {
    dataComercial: '2026-12-01',
    itens: [{ produtoId: f.full.id, quantidade: 1, valorUnitarioCentavos: 0 }],
  };
  const before = snapshot(f.db),
    preview = handlers.get(CANAIS_COMPRAS.preverRascunho);
  assert(
    (await preview(event, input)).ok,
    'Zero acquisition cost remains an explicit manual value',
  );
  for (const invalid of [
    { ...input, tipo: 'VENDA' },
    { ...input, clienteId: 1 },
    { ...input, itens: [...input.itens, { ...input.itens[0], valorUnitarioCentavos: 999 }] },
    { ...input, itens: [{ ...input.itens[0], quantidade: 1.5 }] },
    { ...input, freteCentavos: -1 },
    { ...input, descontoGlobal: { tipo: 'PONTOS_BASE', valor: 10001 } },
  ])
    assert.equal((await preview(event, invalid)).error.code, 'VALIDATION');
  for (const args of [[], [input, input], [null]])
    assert.equal((await preview(event, ...args)).error.code, 'VALIDATION');
  await assert.rejects(async () => preview({ ...event, sender: {} }, input), /não autorizada/);
  for (const c of [CANAIS_COMPRAS.salvarRascunho, CANAIS_COMPRAS.confirmar])
    assert.equal((await handlers.get(c)(event, cadastro(input))).error.code, 'LICENSE_REQUIRED');
  assert.equal(snapshot(f.db), before);
});
