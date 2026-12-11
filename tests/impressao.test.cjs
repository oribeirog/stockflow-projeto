const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { join } = require('node:path');
const { randomUUID } = require('node:crypto');
const { fixture, cadastro } = require('./helpers/estoque-fixture.cjs');
const { seedFinanceiro, snapshot } = require('./helpers/financeiro-consulta-fixture.cjs');
const { PrintingController } = require('../dist/electron/services/impressao/controller');
const {
  PrintingPreferences,
  preferences,
  PrintError,
} = require('../dist/electron/services/impressao/preferences');
const {
  saleReceipt,
  testReceipt,
  receiptHtml,
  receiptText,
  money,
} = require('../dist/electron/services/impressao/document');
const { PADRAO_IMPRESSAO, CANAIS_IMPRESSAO } = require('../dist/shared/impressao');
const { printingHandlers } = require('../dist/electron/ipc/impressao');
const { licensedRegistrar } = require('../dist/electron/ipc/licensed-registrar');
const { LicenseAuthority } = require('../dist/electron/services/licensing/authority');
const device = '__MENARSS_TEST_DRIVER_58__';
function backend() {
  const b = {
    electron: '43.8.6',
    platform: 'win32',
    calls: 0,
    disposed: 0,
    rendered: [],
    devices: [
      { nome: device, nomeExibicao: 'Térmica teste 58', descricao: 'Sintética', status: null },
    ],
    outcome: { success: true, reason: '' },
    height: 100,
    overflow: false,
  };
  b.printers = async () => b.devices;
  b.paperData = { larguraMm: 58.057, alturaMm: 3275.974 };
  b.paper = async () => b.paperData;
  b.render = async (html) => {
    b.rendered.push(html);
    return {
      heightMm: b.height,
      overflow: b.overflow,
      images: [new Uint8Array([1, 2, 3])],
      dispose: async () => {
        b.disposed++;
      },
      print: async (p, height, mode) => {
        const {
          printPlan,
          validatePrintOptions,
        } = require('../dist/electron/services/impressao/diagnostic');
        const options = printPlan(p, height, mode).options;
        validatePrintOptions(options);
        b.calls++;
        b.last = { p, height, mode, options };
        if (b.wait) await b.wait;
        if (b.failure) throw b.failure;
        return b.outcome;
      },
    };
  };
  return b;
}
async function setup(t) {
  const f = await fixture(t),
    s = seedFinanceiro(f.db),
    b = backend(),
    root = join(f.directory, 'print-profile'),
    controller = new PrintingController(root, f.db, 'test', b);
  await controller.configurar({ ...PADRAO_IMPRESSAO, dispositivo: device });
  return { ...f, s, b, root, controller };
}

test('E.4 local preferences persist exact system identifier, defaults and validation without changing commercial data', async (t) => {
  const f = await setup(t),
    before = snapshot(f.db);
  const p = {
    ...PADRAO_IMPRESSAO,
    dispositivo: device,
    estabelecimento: 'Loja áéãç',
    mensagemFinal: 'Até breve!',
  };
  await f.controller.configurar(p);
  assert.deepEqual((await new PrintingPreferences(f.root).read()).preferencias, p);
  const opaque = '  Dispositivo ' + String.fromCodePoint(101, 0x301) + '  ';
  f.b.devices.push({
    nome: opaque,
    nomeExibicao: 'Nome amigável diferente',
    descricao: 'Teste Unicode',
    status: null,
  });
  await f.controller.configurar({ ...p, dispositivo: opaque });
  assert.equal(
    (await new PrintingPreferences(f.root).read()).preferencias.dispositivo,
    opaque,
    'Preserve exact OS identifier without trim or Unicode normalization',
  );
  await f.controller.configurar(p);
  for (const value of [
    { ...p, larguraMm: 79 },
    { ...p, alturaFixaMm: 0 },
    { ...p, dispositivo: 'Térmica teste 58' },
    { ...p, aposConfirmacao: 'AUTOMATICA', dialogoWindows: true },
    { ...p, comando: 'cmd' },
    { ...p, estabelecimento: 'x'.repeat(121) },
  ])
    await assert.rejects(() => f.controller.configurar(value));
  assert.equal(snapshot(f.db), before);
});
test('E.4 missing/corrupt preferences are visible and do not block unrelated business data', async (t) => {
  const f = await fixture(t),
    store = new PrintingPreferences(join(f.directory, 'new'));
  assert.deepEqual((await store.read()).preferencias, PADRAO_IMPRESSAO);
  fs.writeFileSync(store.file, 'broken');
  assert((await store.read()).aviso);
  await store.save({ ...PADRAO_IMPRESSAO });
  assert.equal((await store.read()).aviso, '');
  assert.throws(() => preferences({ ...PADRAO_IMPRESSAO, html: '<script>' }));
});
test('E.4 native test never consults SQLite; absence is explicit and never selects a default device', async (t) => {
  const f = await fixture(t),
    b = backend(),
    db = new Proxy(
      {},
      {
        get() {
          throw Error('SQLite accessed by test');
        },
      },
    ),
    c = new PrintingController(join(f.directory, 'no-db'), db, 'test', b);
  assert.equal(
    (await c.testar({ requisicaoId: randomUUID() })).diagnostico.codigo,
    'PRINTER_REQUIRED',
  );
  await c.configurar({ ...PADRAO_IMPRESSAO, dispositivo: device });
  b.devices = [];
  assert.equal(
    (await c.testar({ requisicaoId: randomUUID() })).diagnostico.codigo,
    'PRINTER_UNAVAILABLE',
  );
  assert.equal(b.calls, 0);
  b.devices = [{ nome: device, nomeExibicao: device, descricao: '', status: 0 }];
  assert.equal((await c.testar({ requisicaoId: randomUUID() })).situacao, 'ACEITO');
  assert.match(b.rendered.at(-1), /TESTE DE IMPRESSÃO/);
  assert.match(b.rendered.at(-1), /á, é, ã, ç/);
  assert.equal(b.last.p.dispositivo, device);
  assert.equal(b.calls, 1);
  b.devices[0].status = 0x80;
  assert.equal(
    (await c.testar({ requisicaoId: randomUUID() })).diagnostico.codigo,
    'PRINTER_STATUS',
  );
  assert.equal(b.calls, 1);
});
test('E.4 official historical receipts cover cash, credit, partial, refunds and cancellation with zero writes', async (t) => {
  const f = await setup(t),
    before = snapshot(f.db);
  f.db.pragma('query_only=ON');
  for (const id of [f.s.cash, f.s.partial, f.s.integrated, f.s.cancelledSale, f.s.annulledSale]) {
    const r = saleReceipt(f.db, 'test', id, true, PADRAO_IMPRESSAO, '2026-12-05T15:00:00Z'),
      plain = receiptText(r);
    assert.match(plain, /COMPROVANTE DE VENDA/);
    assert.match(plain, /NÃO É DOCUMENTO FISCAL/);
    assert.match(plain, /2ª VIA/);
    assert.match(plain, /Reimpressão:/);
    assert(
      plain.includes(
        money(
          require('../dist/electron/services/vendas').createSalesService(f.db, 'test').obter(id)
            .totalCentavos,
        ),
      ),
    );
    assert(!plain.includes('Forma atual inativa'));
    assert(!plain.includes('CPF'));
    assert(!plain.includes('dataNascimento'));
    if (id === f.s.partial) {
      assert.match(plain, /VENDA A PRAZO/);
      assert.match(plain, /SALDO PENDENTE/);
      assert.match(plain, /Financeiro atualizado nesta via/);
    }
    if (id === f.s.cancelledSale) assert.match(plain, /ESTORNADA|CANCELADA/);
  }
  f.db.pragma('query_only=OFF');
  assert.equal(snapshot(f.db), before);
});
test('E.4 stored discounts and multiple payment forms remain official; no customer data is invented', async (t) => {
  const f = await fixture(t),
    { createCommercialService } = require('../dist/electron/services/comercial');
  const cash = f.catalog.saveReference('FORMA_PAGAMENTO', cadastro({ nome: 'Dinheiro' })),
    pix = f.catalog.saveReference('FORMA_PAGAMENTO', cadastro({ nome: 'Pix' }));
  f.service.registrarEntrada(
    f.command({ produtoId: f.product.id, quantidade: 10, custoTotalCentavos: 10 }),
  );
  const com = createCommercialService(f.db, 'test', () => new Date('2026-12-01T15:30:00Z'));
  for (const discount of [
    { tipo: 'CENTAVOS', valor: 13 },
    { tipo: 'PONTOS_BASE', valor: 1725 },
  ]) {
    const d = com.salvarRascunho(
      cadastro({
        tipo: 'VENDA',
        modalidadeVenda: 'A_VISTA',
        dataComercial: '2026-12-01',
        itens: [
          {
            produtoId: f.product.id,
            quantidade: 2,
            valorUnitarioCentavos: 1234,
            desconto: discount,
          },
        ],
        descontoGlobal: { tipo: 'CENTAVOS', valor: 7 },
      }),
    );
    const sale = com.confirmar(
      cadastro({
        id: d.id,
        versaoEsperada: d.versao,
        pagamentos: [
          { formaPagamentoId: cash.id, valorCentavos: 100 },
          { formaPagamentoId: pix.id, valorCentavos: d.totalCentavos - 100 },
        ],
      }),
    );
    const receipt = saleReceipt(
        f.db,
        'test',
        sale.id,
        false,
        PADRAO_IMPRESSAO,
        new Date().toISOString(),
      ),
      plain = receiptText(receipt);
    assert(plain.includes(money(sale.totalCentavos)));
    assert(plain.includes(money(sale.itens[0].valorLiquidoCentavos)));
    assert(plain.includes(money(sale.descontoItensCentavos)));
    assert(plain.includes('Dinheiro | ' + money(100)));
    assert(plain.includes('Pix | ' + money(d.totalCentavos - 100)));
    assert(!plain.includes('Cliente:'));
    assert(!plain.includes('2ª VIA'));
    assert.match(plain, /Data: /);
    assert(!plain.includes('Data comercial:'));
    assert(!plain.includes('Confirmada:'));
  }
});
test('E.4 HTML escapes arbitrary names and handles long labels, money and many items in one template', () => {
  const malicious = '<img src="https://example.invalid" onerror="alert(1)">';
  const lines = Array.from({ length: 250 }, () => [
    { kind: 'text', text: malicious + 'á'.repeat(160) },
    { kind: 'pair', text: 'Quantidade 1000000000', value: money(9000000000000) },
  ]).flat();
  const html = receiptHtml({ lines, signature: '' });
  assert(!html.includes('<img'));
  assert(html.includes('&lt;img'));
  assert(!html.includes('<script'));
  assert.match(html, /width:58mm/);
  assert.match(html, /width:42mm/);
  assert.match(html, /margin-left:1mm/);
  assert.match(html, /background:#fff/);
  assert.match(html, /overflow-wrap:anywhere/);
  assert.equal((html.match(/&lt;img/g) || []).length, 250);
  assert.match(money(1), /0,01/);
});
test('E.4 preview, spool success and duplicate intentions never write or send two copies', async (t) => {
  const f = await setup(t),
    before = snapshot(f.db),
    preview = await f.controller.prever({ vendaId: f.s.cash, segundaVia: true });
  let release;
  f.b.wait = new Promise((r) => (release = r));
  const input = { token: preview.token, requisicaoId: randomUUID() },
    a = f.controller.imprimir(input),
    b = f.controller.imprimir(input);
  await new Promise((r) => setTimeout(r, 10));
  assert((await f.controller.estado()).ocupado);
  release();
  assert.deepEqual(await a, await b);
  assert.equal(f.b.calls, 1);
  assert.equal((await a).situacao, 'ACEITO');
  assert.match((await a).mensagem, /não confirma impressão física/);
  assert.equal(f.b.disposed, 2);
  await assert.rejects(
    () => f.controller.imprimir({ ...input, requisicaoId: randomUUID() }),
    (e) => e.code === 'ALREADY_SENT',
  );
  assert.equal(snapshot(f.db), before);
  assert(!JSON.stringify((await a).diagnostico).includes('Cliente'));
  assert(!JSON.stringify((await a).diagnostico).includes('totalCentavos'));
});
test('E.4 failure, cancellation, unknown completion and resource cleanup allow explicit recovery', async (t) => {
  const f = await setup(t),
    before = snapshot(f.db);
  for (const [outcome, expected] of [
    [{ success: false, reason: 'Print job canceled' }, 'CANCELADO'],
    [{ success: false, reason: 'Invalid printer settings; CPF 123.456.789-09' }, 'FALHA'],
    [{ success: true, reason: '' }, 'ACEITO'],
  ]) {
    f.b.outcome = outcome;
    const p = await f.controller.prever({ vendaId: f.s.cash, segundaVia: true });
    const r = await f.controller.imprimir({ token: p.token, requisicaoId: randomUUID() });
    assert.equal(r.situacao, expected);
    assert(!JSON.stringify(r).includes('123.456.789-09'));
  }
  f.b.failure = new PrintError('PRINT_TIMEOUT', 'Confira a fila antes de repetir.');
  const p = await f.controller.prever({ vendaId: f.s.cash, segundaVia: true });
  assert.equal(
    (await f.controller.imprimir({ token: p.token, requisicaoId: randomUUID() })).situacao,
    'INDETERMINADO',
  );
  assert.equal(f.b.disposed, 8);
  assert.equal(snapshot(f.db), before);
  const render = f.b.render;
  f.b.render = async () => {
    throw Error('private-render-details');
  };
  await assert.rejects(
    () => f.controller.prever({ vendaId: f.s.cash, segundaVia: true }),
    (e) => e.code === 'RENDER_FAILED' && !e.message.includes('private-render-details'),
  );
  assert.equal((await f.controller.estado()).ocupado, false);
  assert.equal((await f.controller.estado()).diagnostico.codigo, 'RENDER_FAILED');
  f.b.render = render;
  assert((await f.controller.prever({ vendaId: f.s.cash, segundaVia: true })).token);
});
test('E.4 preview expires, catches changed preferences/financial state, rejects draft and injected payloads', async (t) => {
  const f = await setup(t);
  let now = new Date('2026-12-05T15:00:00Z');
  const c = new PrintingController(f.root, f.db, 'test', f.b, () => now);
  const p = await c.prever({ vendaId: f.s.cash, segundaVia: true });
  now = new Date(now.getTime() + 600001);
  await assert.rejects(
    () => c.imprimir({ token: p.token, requisicaoId: randomUUID() }),
    (e) => e.code === 'PREVIEW_EXPIRED',
  );
  const partial = await c.prever({ vendaId: f.s.partial, segundaVia: true });
  const form = f.catalog.saveReference(
    'FORMA_PAGAMENTO',
    cadastro({ nome: 'Pagamento posterior E4' }),
  );
  require('../dist/electron/services/financeiro')
    .createFinancialService(f.db, 'test')
    .registrarRecebimento(
      cadastro({
        vendaId: f.s.partial,
        dataEfetiva: '2026-12-01',
        pagamentos: [{ formaPagamentoId: form.id, valorCentavos: 1 }],
      }),
    );
  await assert.rejects(
    () => c.imprimir({ token: partial.token, requisicaoId: randomUUID() }),
    (e) => e.code === 'PREVIEW_STALE',
  );
  for (const input of [
    { vendaId: f.s.cash, segundaVia: true, html: '<b>' },
    { vendaId: '1', segundaVia: false },
    { vendaId: f.s.cash, segundaVia: 'true' },
  ])
    await assert.rejects(() => c.prever(input));
  const draft = require('../dist/electron/services/comercial')
    .createCommercialService(f.db, 'test')
    .salvarRascunho(
      cadastro({
        tipo: 'VENDA',
        modalidadeVenda: 'A_VISTA',
        dataComercial: '2026-12-01',
        itens: [],
      }),
    );
  await assert.rejects(
    () => c.prever({ vendaId: draft.id, segundaVia: false }),
    (e) => e.code === 'INVALID_STATE',
  );
  const current = await c.prever({ vendaId: f.s.cash, segundaVia: true });
  await c.configurar({ ...PADRAO_IMPRESSAO, dispositivo: device, mensagemFinal: 'Nova mensagem' });
  await assert.rejects(() => c.imprimir({ token: current.token, requisicaoId: randomUUID() }));
});
test('E.4 all fixed print IPC validates sender, URL, frame, arity and keeps commercial writes license protected', async (t) => {
  const f = await setup(t),
    before = snapshot(f.db),
    registered = new Map(),
    frame = { url: 'mnr://app/index.html' },
    webContents = { mainFrame: frame },
    event = { sender: webContents, senderFrame: frame };
  const auth = new LicenseAuthority(
      async () => ({ ok: false, code: 'ABSENT' }),
      'enforced',
      () => {},
    ),
    reg = licensedRegistrar({ webContents }, frame.url, auth, {
      handle: (c, h) => registered.set(c, h),
    });
  for (const [c, h] of printingHandlers(f.controller)) reg.handle(c, (_e, ...args) => h(...args));
  for (const [c, h] of registered) {
    await assert.rejects(async () => h({ ...event, sender: {} }, {}), /não autorizada/);
    await assert.rejects(
      async () => h({ ...event, senderFrame: { url: frame.url } }, {}),
      /não autorizada/,
    );
    assert.equal((await h(event, {}, {})).error.code, 'VALIDATION');
    if (c !== CANAIS_IMPRESSAO.estado) assert.equal((await h(event)).error.code, 'VALIDATION');
  }
  assert((await registered.get(CANAIS_IMPRESSAO.estado)(event)).ok);
  assert(
    (await registered.get(CANAIS_IMPRESSAO.prever)(event, { vendaId: f.s.cash, segundaVia: true }))
      .ok,
  );
  assert.equal(snapshot(f.db), before);
});

test('POS-58 A/B/C omit custom paper and A omits device; D is the isolated 58x100 alternative', () => {
  const { printPlan, minimalPrintHtml } = require('../dist/electron/services/impressao/diagnostic');
  const p = { ...PADRAO_IMPRESSAO, dispositivo: device };
  for (const mode of ['A', 'B', 'C']) {
    const plan = printPlan(p, 999, mode);
    assert(!Object.hasOwn(plan.options, 'pageSize'));
    assert(!Object.hasOwn(plan.options, 'margins'));
    assert(!Object.hasOwn(plan, 'pageCss'));
    assert.equal(plan.options.usePrinterDefaultPageSize, true);
    assert.equal(plan.options.silent, mode === 'C');
    assert.equal(plan.options.copies, 1);
    if (mode === 'A') assert(!Object.hasOwn(plan.options, 'deviceName'));
    else assert.equal(plan.options.deviceName, device);
  }
  const custom = printPlan(p, 999, 'D');
  assert.deepEqual(custom.options.pageSize, { width: 58000, height: 100000 });
  assert(!Object.hasOwn(custom.options, 'usePrinterDefaultPageSize'));
  assert.equal(custom.options.silent, true);
  assert.match(custom.pageCss, /58mm 100mm/);
  const commercial = printPlan({ ...p, estrategiaPapel: 'PAPEL_PERSONALIZADO' }, 215);
  assert.deepEqual(commercial.options.pageSize, { width: 58000, height: 215000 });
  assert.equal(commercial.options.scaleFactor, 100);
  assert.match(minimalPrintHtml, /MENARSS<br>TESTE ELECTRON<br>1234567890<br>VALOR R\$ 15,50/);
  assert(!/@page|<img|<table|<article|<script/.test(minimalPrintHtml));
});

test('POS-58 controlled modes never access SQLite or save preferences, serialize, and deduplicate intentions', async (t) => {
  const f = await fixture(t),
    b = backend();
  const db = new Proxy(
    {},
    {
      get() {
        throw Error('Diagnostic accessed SQLite');
      },
    },
  );
  const root = join(f.directory, 'minimal');
  const c = new PrintingController(root, db, 'test', b);
  for (const mode of ['A', 'B', 'C', 'D']) {
    const input = {
      requisicaoId: randomUUID(),
      modo: mode,
      ...(mode !== 'A' ? { dispositivo: device } : {}),
      ...(mode === 'D' ? { comparouPadrao: true } : {}),
    };
    const [a, repeated] = await Promise.all([c.testar(input), c.testar(input)]);
    assert.equal(a.situacao, 'ACEITO');
    assert.deepEqual(a, repeated);
    assert.equal(a.diagnostico.tentativa.modo, mode);
    assert.equal(a.diagnostico.larguraMm, mode === 'D' ? 58 : null);
    assert.equal(a.diagnostico.areaUtilMm, null);
    assert.equal(a.diagnostico.tentativa.filaWindows, 'NAO_VERIFICADA');
    assert.equal(a.diagnostico.tentativa.callback.success, true);
    assert.equal(b.last.mode, mode);
    assert(!fs.existsSync(join(root, 'impressao/preferencias.json')));
  }
  assert.equal(b.calls, 4);
  assert.equal(b.disposed, 4);
  b.devices = [];
  assert.equal((await c.testar({ requisicaoId: randomUUID(), modo: 'A' })).situacao, 'ACEITO');
  const absent = await c.testar({ requisicaoId: randomUUID(), modo: 'C', dispositivo: device });
  assert.equal(absent.diagnostico.codigo, 'PRINTER_UNAVAILABLE');
  assert.equal(absent.diagnostico.tentativa.printChamado, false);
  assert.equal(
    absent.diagnostico.tentativa.opcoes,
    null,
    'Do not record an unvalidated device supplied by the renderer',
  );
  for (const input of [
    { modo: 'X' },
    { modo: 'A', dispositivo: device },
    { modo: 'B' },
    { modo: 'D', dispositivo: device },
    { modo: 'D', dispositivo: device, comparouPadrao: false },
    { modo: 'C', dispositivo: device, pageSize: { width: 1, height: 1 } },
    { modo: 'C', dispositivo: device, html: '<b>' },
  ])
    await assert.rejects(() => c.testar({ requisicaoId: randomUUID(), ...input }));
});

test('POS-58 original callbacks, sanitized exceptions and bounded attempt history expose failures without private data', async (t) => {
  const { safeTechnicalText } = require('../dist/electron/services/impressao/diagnostic');
  for (const text of [
    'Print job failed',
    'Print job canceled',
    'Invalid printer settings',
    'Failed to initialize backend HRESULT 0x80004005',
  ])
    assert.deepEqual(safeTechnicalText(text), { texto: text, redigido: false });
  const privateText =
    'CPF 123.456.789-09; user@example.invalid; R$ 9.876,54; C:\\Users\\Owner\\private.license';
  const clean = safeTechnicalText(privateText);
  assert(clean.redigido);
  for (const sensitive of ['123.456.789-09', 'user@example.invalid', '9.876,54', 'Owner'])
    assert(!clean.texto.includes(sensitive));
  const f = await setup(t);
  f.b.outcome = { success: false, reason: 'Print job failed' };
  const r = await f.controller.testar({
    requisicaoId: randomUUID(),
    modo: 'C',
    dispositivo: device,
  });
  assert.equal(r.diagnostico.codigo, 'PRINT_FAILED');
  assert.deepEqual(r.diagnostico.tentativa.callback, {
    success: false,
    failureReason: { texto: 'Print job failed', redigido: false },
  });
  f.b.failure = new PrintError('PRINT_TIMEOUT', 'Timeout de ensaio');
  const timeout = await f.controller.testar({
    requisicaoId: randomUUID(),
    modo: 'C',
    dispositivo: device,
  });
  assert.equal(timeout.situacao, 'INDETERMINADO');
  assert.equal(timeout.diagnostico.tentativa.timeout, true);
  assert.equal(timeout.diagnostico.tentativa.callback, null);
  f.b.failure = null;
  f.b.outcome = { success: false, reason: 'Print job canceled' };
  for (let i = 0; i < 13; i++) await f.controller.testar({ requisicaoId: randomUUID(), modo: 'A' });
  const history = (await f.controller.estado()).tentativas;
  assert.equal(history.length, 12);
  assert(history.every((x) => x.fim && x.codigo === 'WINDOWS_CANCELED'));
});

test('E.4 commercial paper plans are exclusive for dialog/direct, including false/undefined collisions', () => {
  const {
    printPlan,
    validatePrintOptions,
  } = require('../dist/electron/services/impressao/diagnostic');
  for (const estrategiaPapel of ['PAPEL_PADRAO_DRIVER', 'PAPEL_PERSONALIZADO'])
    for (const dialogoWindows of [true, false]) {
      const p = { ...PADRAO_IMPRESSAO, dispositivo: device, estrategiaPapel, dialogoWindows };
      const plan = printPlan(p, 215);
      validatePrintOptions(plan.options);
      assert.equal(plan.options.deviceName, device);
      assert.equal(plan.options.silent, !dialogoWindows);
      assert.equal(plan.options.copies, 1);
      assert.notEqual(
        Object.hasOwn(plan.options, 'pageSize'),
        Object.hasOwn(plan.options, 'usePrinterDefaultPageSize'),
      );
      if (estrategiaPapel === 'PAPEL_PADRAO_DRIVER') {
        assert.equal(plan.options.usePrinterDefaultPageSize, true);
        assert.equal(plan.pageCss, undefined);
        assert(
          !/@page\{[^}]*size:/.test(
            receiptHtml(testReceipt('2026-12-09T12:00:00Z'), estrategiaPapel),
          ),
        );
      } else assert(!Object.hasOwn(plan.options, 'usePrinterDefaultPageSize'));
    }
  const p = { ...PADRAO_IMPRESSAO, dispositivo: device, estrategiaPapel: 'PAPEL_PERSONALIZADO' };
  for (const invalid of [
    { ...printPlan(p, 100).options, usePrinterDefaultPageSize: false },
    { ...printPlan(p, 100).options, usePrinterDefaultPageSize: undefined },
    { ...printPlan(p, 100).options, usePrinterDefaultPageSize: true },
    { ...printPlan(p, 100).options, pageSize: { width: 210000, height: 297000 } },
  ])
    assert.throws(() => validatePrintOptions(invalid));
});

test('E.4 saved legacy preferences retain custom strategy without rewrite and explicit driver preference persists', async (t) => {
  const f = await fixture(t),
    root = join(f.directory, 'legacy-paper'),
    store = new PrintingPreferences(root);
  await store.read();
  const old = { ...PADRAO_IMPRESSAO, dispositivo: device, dialogoWindows: false };
  delete old.estrategiaPapel;
  const original = JSON.stringify(old);
  fs.writeFileSync(store.file, original);
  const loaded = await store.read();
  assert.equal(loaded.preferencias.estrategiaPapel, 'PAPEL_PERSONALIZADO');
  assert.equal(loaded.preferencias.dialogoWindows, false);
  assert(loaded.avisoEstrategia);
  assert.equal(loaded.aviso, '');
  assert.equal(fs.readFileSync(store.file, 'utf8'), original);
  const c = new PrintingController(root, f.db, 'test', backend());
  await c.configurar({
    ...loaded.preferencias,
    estrategiaPapel: 'PAPEL_PADRAO_DRIVER',
    dialogoWindows: true,
  });
  const reopened = await new PrintingPreferences(root).read();
  assert.equal(reopened.preferencias.estrategiaPapel, 'PAPEL_PADRAO_DRIVER');
  assert.equal(reopened.preferencias.dialogoWindows, true);
  assert.equal(reopened.avisoEstrategia, '');
  assert.equal(PADRAO_IMPRESSAO.aposConfirmacao, 'OFERECER');
  assert.equal(PADRAO_IMPRESSAO.dialogoWindows, true);
});

test('E.4 official receipt content is identical in both paper strategies and print stays read-only', async (t) => {
  const f = await setup(t),
    before = snapshot(f.db),
    now = '2026-12-09T12:00:00Z';
  for (const id of [f.s.cash, f.s.partial, f.s.integrated, f.s.cancelledSale]) {
    const driver = { ...PADRAO_IMPRESSAO, dispositivo: device };
    const custom = { ...driver, estrategiaPapel: 'PAPEL_PERSONALIZADO' };
    assert.equal(
      receiptText(saleReceipt(f.db, 'test', id, true, driver, now)),
      receiptText(saleReceipt(f.db, 'test', id, true, custom, now)),
    );
    for (const p of [driver, custom]) {
      await f.controller.configurar(p);
      const preview = await f.controller.prever({ vendaId: id, segundaVia: true });
      assert.equal(preview.estrategiaPapel, p.estrategiaPapel);
      assert.equal(preview.alturaConteudoMm, 100);
      assert.equal(preview.alturaPapelMm, p === driver ? 3275.974 : 102);
      assert.equal(preview.paginasEstimadas, 1);
      const r = await f.controller.imprimir({ token: preview.token, requisicaoId: randomUUID() });
      assert.equal(r.situacao, 'ACEITO');
      assert.equal(r.diagnostico.tentativa.estrategiaPapel, p.estrategiaPapel);
      assert.notEqual(
        Object.hasOwn(f.b.last.options, 'pageSize'),
        Object.hasOwn(f.b.last.options, 'usePrinterDefaultPageSize'),
      );
      assert.equal(snapshot(f.db), before);
    }
  }
});

test('E.4 driver paper verification refuses unknown/A4, allows preview, detects changed profile and validates read-only PrintTicket numbers', async (t) => {
  const { parseWindowsPaper } = require('../dist/electron/services/impressao/windows-paper');
  assert.deepEqual(parseWindowsPaper('{"width":58057,"height":3275974}'), {
    larguraMm: 58.057,
    alturaMm: 3275.974,
  });
  for (const v of ['', '{}', '{"width":210000,"height":297000}', '{"width":58000,"height":0}'])
    assert.equal(parseWindowsPaper(v), null);
  const f = await setup(t),
    before = snapshot(f.db);
  for (const data of [null, { larguraMm: 210, alturaMm: 297 }]) {
    f.b.paperData = data;
    const preview = await f.controller.prever({ vendaId: f.s.cash, segundaVia: true });
    assert.equal(preview.papelDriver, null);
    assert.equal(preview.alturaPapelMm, null);
    const r = await f.controller.imprimir({ token: preview.token, requisicaoId: randomUUID() });
    assert.equal(r.diagnostico.codigo, 'DRIVER_PAPER_UNKNOWN');
    assert.equal(r.diagnostico.tentativa.printChamado, false);
    assert.equal(f.b.calls, 0);
  }
  f.b.paperData = { larguraMm: 58, alturaMm: 3276 };
  const preview = await f.controller.prever({ vendaId: f.s.cash, segundaVia: true });
  f.b.paperData = { larguraMm: 58, alturaMm: 100 };
  const changed = await f.controller.imprimir({ token: preview.token, requisicaoId: randomUUID() });
  assert.equal(changed.diagnostico.codigo, 'PREVIEW_STALE');
  assert.equal(f.b.calls, 0);
  f.b.paper = async () => {
    throw new PrintError('DRIVER_PAPER_TIMEOUT', 'Nenhum trabalho foi enviado.');
  };
  const timeout = await f.controller.testar({ requisicaoId: randomUUID() });
  assert.equal(timeout.situacao, 'FALHA');
  assert.equal(timeout.diagnostico.tentativa.timeout, true);
  assert.equal(timeout.diagnostico.tentativa.printChamado, false);
  assert.equal(snapshot(f.db), before);
});

test('E.4 monochrome brand comes from official contours, stays local and has a safe optional fallback', () => {
  const { createHash } = require('node:crypto');
  const manifest = JSON.parse(fs.readFileSync('src/assets/brand/menarss-thermal-source.json'));
  assert.equal(
    manifest.sha256,
    createHash('sha256').update(fs.readFileSync(manifest.source)).digest('hex'),
  );
  assert.equal(manifest.arcs.components.length, 2);
  assert.equal(manifest.word.components.length, 7);
  const brand = require('../dist/electron/services/impressao/brand');
  const svg = brand.thermalBrand();
  assert(svg.length > 1000);
  assert.equal((svg.match(/<path /g) || []).length, 2);
  assert(!/<text|<image|<script|href|url\(|fill="(?!#000)/i.test(svg));
  for (const larguraMm of [58, 80]) {
    const r = {
      ...testReceipt('2026-12-10T15:00:00Z'),
      layout: { ...PADRAO_IMPRESSAO, larguraMm },
    };
    assert(receiptHtml(r).includes(svg));
    assert(!receiptHtml({ ...r, layout: { ...r.layout, exibirLogo: false } }).includes('<svg'));
  }
  const original = brand.thermalBrand;
  try {
    brand.thermalBrand = () => '';
    const html = receiptHtml(testReceipt('2026-12-10T15:00:00Z'));
    assert(!html.includes('<div class="brand">'));
    assert(html.includes('Texto normal: á, é, ã, ç.'));
  } finally {
    brand.thermalBrand = original;
  }
  const read = fs.readFileSync;
  try {
    for (const failure of [
      null,
      '<svg onload="alert(1)"><path fill="#000"/></svg>',
      '<svg><image href="https://example.invalid"/></svg>',
    ]) {
      fs.readFileSync = (...args) => {
        if (String(args[0]).endsWith('menarss-thermal.svg')) {
          if (failure === null) throw Error('Synthetic missing asset');
          return failure;
        }
        return read(...args);
      };
      assert.equal(brand.thermalBrand(), '');
      assert(
        receiptHtml(testReceipt('2026-12-10T15:00:00Z')).includes('Texto normal: á, é, ã, ç.'),
      );
    }
  } finally {
    fs.readFileSync = read;
  }
});

test('E.4 safe printable area validates geometry, persists 58/80 calibration and preserves old preference bytes', async (t) => {
  const f = await setup(t),
    before = snapshot(f.db);
  for (const larguraMm of [58, 80]) {
    const p = {
      ...PADRAO_IMPRESSAO,
      dispositivo: device,
      larguraMm,
      larguraUtilMm: larguraMm === 80 ? 68 : 42,
      margemEsquerdaMm: 2,
      deslocamentoMm: -1,
      exibirLogo: false,
    };
    await f.controller.configurar(p);
    assert.deepEqual((await new PrintingPreferences(f.root).read()).preferencias, p);
    f.b.paperData = { larguraMm, alturaMm: 3276 };
    const preview = await f.controller.prever({ vendaId: f.s.cash, segundaVia: true });
    assert.equal(preview.larguraMm, larguraMm);
    assert.equal(preview.larguraUtilMm, p.larguraUtilMm);
    await f.controller.imprimir({ token: preview.token, requisicaoId: randomUUID() });
    const html = f.b.rendered.at(-1);
    assert.equal(html, f.b.rendered.at(-2), 'Preview and sending must use exactly the same HTML');
    assert(html.includes(`width:${p.larguraUtilMm}mm;margin-left:1mm`));
    assert(!html.includes('<svg'));
  }
  for (const patch of [
    { larguraUtilMm: 33 },
    { larguraUtilMm: 60 },
    { larguraUtilMm: NaN },
    { larguraUtilMm: '42' },
    { margemEsquerdaMm: -1 },
    { margemEsquerdaMm: 15, deslocamentoMm: 3, larguraUtilMm: 54 },
    { deslocamentoMm: -3 },
    { deslocamentoMm: 4 },
    { exibirLogo: 'true' },
  ])
    assert.throws(() => preferences({ ...PADRAO_IMPRESSAO, ...patch }));
  const legacy = {
    ...PADRAO_IMPRESSAO,
    dispositivo: 'Real Printer',
    dialogoWindows: false,
    aposConfirmacao: 'AUTOMATICA',
  };
  for (const key of ['larguraUtilMm', 'margemEsquerdaMm', 'deslocamentoMm', 'exibirLogo'])
    delete legacy[key];
  const store = new PrintingPreferences(f.root),
    bytes = JSON.stringify(legacy);
  fs.writeFileSync(store.file, bytes);
  const loaded = await store.read();
  assert.equal(loaded.preferencias.dispositivo, 'Real Printer');
  assert.equal(loaded.preferencias.aposConfirmacao, 'AUTOMATICA');
  assert.equal(loaded.preferencias.dialogoWindows, false);
  assert.equal(loaded.preferencias.exibirLogo, true);
  assert.match(loaded.avisoEstrategia, /Novo layout/);
  assert.equal(fs.readFileSync(store.file, 'utf8'), bytes);
  assert.equal(snapshot(f.db), before);
});

test('E.4 calibration uses only synthetic data, temporary preferences, exact printer, one intention and no SQLite', async (t) => {
  const f = await fixture(t),
    b = backend(),
    root = join(f.directory, 'alignment');
  const db = new Proxy(
    {},
    {
      get() {
        throw Error('Calibration must not read SQLite');
      },
    },
  );
  const c = new PrintingController(root, db, 'test', b);
  const p = {
    ...PADRAO_IMPRESSAO,
    dispositivo: device,
    larguraUtilMm: 34,
    margemEsquerdaMm: 2,
    deslocamentoMm: -1,
  };
  const input = { requisicaoId: randomUUID(), modo: 'ALINHAMENTO', preferencias: p };
  const [one, repeat] = await Promise.all([c.testar(input), c.testar(input)]);
  assert.deepEqual(one, repeat);
  assert.equal(one.situacao, 'ACEITO');
  assert.equal(one.diagnostico.areaUtilMm, 34);
  assert.equal(one.diagnostico.tentativa.modo, 'ALINHAMENTO');
  assert.equal(b.calls, 1);
  assert(!fs.existsSync(join(root, 'impressao/preferencias.json')));
  for (const word of ['ESQUERDA', 'CENTRO', 'DIREITA', '1.250,90', '90.000.000.000,00'])
    assert(b.rendered[0].includes(word));
  await assert.rejects(() => c.testar({ ...input, requisicaoId: randomUUID(), html: '<b>' }));
  await assert.rejects(() =>
    c.testar({ ...input, requisicaoId: randomUUID(), dispositivo: device }),
  );
  const missing = await c.testar({
    ...input,
    requisicaoId: randomUUID(),
    preferencias: { ...p, dispositivo: 'Absent' },
  });
  assert.equal(missing.diagnostico.codigo, 'PRINTER_UNAVAILABLE');
  assert.equal(b.calls, 1);
});

test('E.4 compact presentation keeps official amounts and temporal semantics without zero/redundant lines', async (t) => {
  const f = await setup(t),
    before = snapshot(f.db);
  const cash = saleReceipt(f.db, 'test', f.s.cash, false, PADRAO_IMPRESSAO, '2026-12-10T15:00:00Z');
  const plain = receiptText(cash);
  assert.equal(cash.lines.filter((l) => l.text === 'TOTAL').length, 1);
  assert.equal((plain.match(/NÃO É DOCUMENTO FISCAL/g) || []).length, 1);
  for (const absent of [
    'Subtotal',
    'Descontos dos itens',
    'Desconto global',
    'SALDO',
    'Recebimentos válidos',
    'Valor comercial líquido atual',
    'Situação financeira consultada',
    'Não é comprovante independente',
  ])
    assert(!plain.includes(absent));
  assert.match(plain, /Data comercial:/);
  assert.match(plain, /Confirmada:/);
  for (const id of [f.s.partial, f.s.cancelledSale, f.s.integrated, f.s.annulledSale]) {
    const r = saleReceipt(f.db, 'test', id, true, PADRAO_IMPRESSAO, '2026-12-10T15:00:00Z');
    const text = receiptText(r),
      official = require('../dist/electron/services/financeiro-consulta')
        .createFinancialQueryService(f.db)
        .obterVenda(id).resumo;
    assert.match(text, /2ª VIA — REIMPRESSÃO/);
    if (official.saldoReceberCentavos)
      assert(text.includes('SALDO PENDENTE | ' + money(official.saldoReceberCentavos)));
    if (official.reembolsoPagoLiquidoCentavos)
      assert(text.includes(money(official.reembolsoPagoLiquidoCentavos)));
    if (official.reembolsosPendentesCentavos)
      assert(text.includes('Reembolso pendente | ' + money(official.reembolsosPendentesCentavos)));
    if (id === f.s.partial) assert.match(text, /PARCELAS EM ABERTO/);
    if (id === f.s.cancelledSale) assert.match(text, /VENDA CANCELADA \/ ESTORNADA/);
  }
  assert.equal(snapshot(f.db), before);
});

test('E.4 80mm PrintTicket and custom plans obey the selected roll and keep exclusive API properties', async (t) => {
  const { parseWindowsPaper } = require('../dist/electron/services/impressao/windows-paper');
  const {
    printPlan,
    validatePrintOptions,
  } = require('../dist/electron/services/impressao/diagnostic');
  assert.deepEqual(parseWindowsPaper('{"width":80000,"height":300000}'), {
    larguraMm: 80,
    alturaMm: 300,
  });
  for (const estrategiaPapel of ['PAPEL_PADRAO_DRIVER', 'PAPEL_PERSONALIZADO']) {
    const p = preferences({
      ...PADRAO_IMPRESSAO,
      larguraMm: 80,
      larguraUtilMm: 68,
      estrategiaPapel,
      dispositivo: device,
    });
    for (const mode of [undefined, 'A', 'B', 'C', 'D']) {
      const options = printPlan(p, 120, mode).options;
      validatePrintOptions(options);
      assert.notEqual(
        Object.hasOwn(options, 'pageSize'),
        Object.hasOwn(options, 'usePrinterDefaultPageSize'),
      );
      if (options.pageSize) assert.equal(options.pageSize.width, 80000);
    }
  }
  const f = await setup(t);
  await f.controller.configurar({
    ...PADRAO_IMPRESSAO,
    dispositivo: device,
    larguraMm: 80,
    larguraUtilMm: 68,
  });
  assert.equal(
    (await f.controller.testar({ requisicaoId: randomUUID() })).diagnostico.codigo,
    'DRIVER_PAPER_UNKNOWN',
  );
  assert.equal(f.b.calls, 0);
});
