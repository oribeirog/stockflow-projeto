const fs = require('fs'),
  path = require('path'),
  crypto = require('crypto'),
  assert = require('assert/strict');
const { openDatabase } = require('../../dist/electron/infrastructure/database');
const { createCatalogService } = require('../../dist/electron/services/catalogos');
const { createCommercialService } = require('../../dist/electron/services/comercial');
const { createFinancialService } = require('../../dist/electron/services/financeiro');
const { createCorrectionService } = require('../../dist/electron/services/correcoes');
const { createFinancialQueryService } = require('../../dist/electron/services/financeiro-consulta');
const { reconciliarFinanceiro } = require('../../dist/electron/services/financeiro-reconciliation');
const { reconciliarEstoque } = require('../../dist/electron/services/estoque-reconciliation');
const { snapshot } = require('./financeiro-consulta-fixture.cjs');
const clock = () => new Date('2026-11-06T15:00:00Z'),
  day = '2026-11-01';
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
async function financialReadEquivalence(root) {
  assert(path.resolve(root).startsWith(path.resolve('.local-data/test') + path.sep));
  const directory = path.join(root, 'data');
  fs.mkdirSync(directory, { recursive: true });
  let db = await openDatabase(directory, 'e54-equivalence');
  const identity = db.prepare('SELECT identificador FROM metadados_banco').get().identificador;
  const normalize = (value) => {
    if (typeof value === 'string') return value.replaceAll(identity, '<database-id>');
    if (Array.isArray(value)) return value.map(normalize);
    if (value && typeof value === 'object')
      return Object.fromEntries(
        Object.keys(value)
          .sort()
          .map((k) => [k, normalize(value[k])]),
      );
    return value;
  };
  function normalizedSnapshot() {
    return normalize(
      JSON.parse(snapshot(db)).map(([name, rows]) => [
        name,
        rows.map((row) =>
          Object.fromEntries(
            Object.entries(row).filter(
              ([key]) =>
                !(['metadados_banco', 'schema_migrations'].includes(name) && key.endsWith('_em')),
            ),
          ),
        ),
      ]),
    );
  }
  let serial = 0;
  const command = (dados) => ({
    operacaoId: `e5400000-0000-4000-8000-${(++serial).toString(16).padStart(12, '0')}`,
    motivo: 'E54 equivalência controlada',
    dados,
  });
  const cat = createCatalogService(db, 'e54', clock),
    com = createCommercialService(db, 'e54', clock),
    fin = createFinancialService(db, 'e54', clock),
    cor = createCorrectionService(db, 'e54', clock),
    q = createFinancialQueryService(db, clock);
  const responses = [],
    checkpoints = [];
  const record = (name, fn) => {
    const result = fn();
    responses.push({ name, result: normalize(result) });
    return result;
  };
  const reference = (kind) => cat.saveReference(kind, command({ nome: 'E54 ' + kind })).id;
  const RealDate = globalThis.Date;
  let brand, category, pix, cash, client, supplier, product;
  try {
    globalThis.Date = class extends RealDate {
      constructor(value) {
        super(arguments.length ? value : '2026-11-06T15:00:00.000Z');
      }
      static now() {
        return RealDate.parse('2026-11-06T15:00:00.000Z');
      }
    };
    ((brand = reference('MARCA')),
      (category = reference('CATEGORIA')),
      (pix = reference('FORMA_PAGAMENTO')));
    cash = cat.saveReference('FORMA_PAGAMENTO', command({ nome: 'E54 Dinheiro' })).id;
    ((client = cat.savePerson('CLIENTE', command({ nome: 'E54 Cliente' })).id),
      (supplier = cat.savePerson('FORNECEDOR', command({ nome: 'E54 Fornecedor' })).id));
    product = cat.saveProduct(
      command({
        nome: 'E54 Produto',
        sku: '000054',
        marcaId: brand,
        categoriaId: category,
        unidadeComercial: 'UN',
        precoVendaCentavos: 10000,
        estoqueMinimo: 0,
      }),
    ).id;
  } finally {
    globalThis.Date = RealDate;
  }
  const docs = [];
  const check = (name) => {
    assert.equal(reconciliarFinanceiro(db), true);
    assert.equal(reconciliarEstoque(db).consistente, true);
    assert.equal(db.pragma('integrity_check', { simple: true }), 'ok');
    assert.deepEqual(db.pragma('foreign_key_check'), []);
    const before = snapshot(db);
    db.pragma('query_only=ON');
    try {
      checkpoints.push({
        name,
        snapshot: hash(JSON.stringify(normalizedSnapshot())),
        stock: db.prepare('SELECT * FROM saldos_estoque ORDER BY produto_id').all(),
        sales: docs.map((d) => q.obterVenda(d.id)),
        installments: q.listarParcelas({ situacao: 'TODAS', limite: 200 }),
        refunds: q.listarReembolsos({ situacao: 'TODAS', limite: 200 }),
      });
    } finally {
      db.pragma('query_only=OFF');
    }
    assert.equal(snapshot(db), before);
  };
  function buy(n, cost) {
    const draft = com.salvarRascunho(
      command({
        tipo: 'COMPRA',
        fornecedorId: supplier,
        dataComercial: day,
        itens: [{ produtoId: product, quantidade: n, valorUnitarioCentavos: cost }],
      }),
    );
    return record('buy', () =>
      com.confirmar(
        command({
          id: draft.id,
          versaoEsperada: draft.versao,
          pagamentos: [{ formaPagamentoId: cash, valorCentavos: draft.totalCentavos }],
        }),
      ),
    );
  }
  function sell(mode = 'cash', n = 3) {
    const draft = com.salvarRascunho(
      command({
        tipo: 'VENDA',
        clienteId: client,
        modalidadeVenda: mode === 'cash' ? 'A_VISTA' : 'A_PRAZO',
        dataComercial: day,
        itens: [{ produtoId: product, quantidade: n, valorUnitarioCentavos: 10000 }],
      }),
    );
    const data = { id: draft.id, versaoEsperada: draft.versao };
    if (mode !== 'credit')
      data.pagamentos = [
        { formaPagamentoId: pix, valorCentavos: mode === 'cash' ? draft.totalCentavos : 10000 },
      ];
    if (mode !== 'cash')
      data.parcelas = [
        { vencimento: '2026-12-01', valorCentavos: mode === 'entry' ? 10000 : 15000 },
        { vencimento: '2027-01-01', valorCentavos: mode === 'entry' ? 10000 : 15000 },
      ];
    const sale = record('sell-' + mode, () =>
      com[mode === 'entry' ? 'confirmarComEntrada' : 'confirmar'](command(data)),
    );
    docs.push(sale);
    return sale;
  }
  const receive = (id, payments) =>
    record('receive', () =>
      fin.registrarRecebimento(command({ vendaId: id, dataEfetiva: day, pagamentos: payments })),
    );
  try {
    buy(30, 100);
    const vista = sell(),
      credit = sell('credit'),
      entry = sell('entry');
    check('initial');
    const receiptIntent = command({
      vendaId: credit.id,
      dataEfetiva: day,
      pagamentos: [{ formaPagamentoId: pix, valorCentavos: 5000 }],
    });
    const partial = record('partial', () => fin.registrarRecebimento(receiptIntent));
    const raw = snapshot(db);
    assert.deepEqual(fin.registrarRecebimento(receiptIntent), partial);
    assert.equal(snapshot(db), raw);
    responses.push({ name: 'receipt-replay', unchanged: true });
    receive(credit.id, [{ formaPagamentoId: pix, valorCentavos: 25000 }]);
    check('paid');
    record('undo-receipt', () =>
      fin.estornarRecebimento(command({ movimentoId: partial.movimentos[0], dataEfetiva: day })),
    );
    receive(credit.id, [
      { formaPagamentoId: pix, valorCentavos: 2000 },
      { formaPagamentoId: cash, valorCentavos: 3000 },
    ]);
    receive(entry.id, [{ formaPagamentoId: pix, valorCentavos: 15000 }]);
    check('multiple-and-partial');
    const returnIntent = command({
      documentoId: entry.id,
      dataEfetiva: day,
      itens: [{ itemId: entry.itens[0].id, quantidade: 2, quantidadePerda: 1 }],
    });
    const returned = record('return', () => cor.devolverVenda(returnIntent));
    const detail = q.obterDocumento({ vendaId: entry.id, documentoId: returned.documentoId }),
      rid = detail.reembolsoIds[0];
    check('returned');
    const paid = record('refund', () =>
      fin.pagarReembolso(
        command({
          reembolsoId: rid,
          dataEfetiva: day,
          pagamentos: [
            { formaPagamentoId: pix, valorCentavos: 9000 },
            { formaPagamentoId: cash, valorCentavos: 6000 },
          ],
        }),
      ),
    );
    check('refunded');
    for (const id of paid.movimentos)
      record('undo-refund', () =>
        fin.estornarReembolso(command({ movimentoId: id, dataEfetiva: day })),
      );
    record('undo-return', () =>
      cor.estornarDevolucao(command({ documentoId: returned.documentoId, dataEfetiva: day })),
    );
    check('undo-return');
    const latest = sell('cash', 1);
    record('cancel-sale', () =>
      cor.cancelarVenda(command({ documentoId: latest.id, dataEfetiva: day })),
    );
    check('canceled');
    const purchase = buy(2, 500);
    record('cancel-purchase', () =>
      cor.cancelarCompra(command({ documentoId: purchase.id, dataEfetiva: day })),
    );
    check('purchase-canceled');
    const draft = com.salvarRascunho(
      command({
        tipo: 'VENDA',
        clienteId: client,
        modalidadeVenda: 'A_VISTA',
        dataComercial: day,
        itens: [{ produtoId: product, quantidade: 1, valorUnitarioCentavos: 10000 }],
      }),
    );
    const intent = command({
      id: draft.id,
      versaoEsperada: draft.versao,
      pagamentos: [{ formaPagamentoId: pix, valorCentavos: draft.totalCentavos }],
    });
    const prior = snapshot(db),
      prepare = db.prepare;
    let injected = false;
    db.prepare = function (sql, ...args) {
      if (!injected && sql.includes('INSERT INTO eventos_auditoria')) {
        injected = true;
        throw Error('E54 injected audit failure');
      }
      return prepare.call(this, sql, ...args);
    };
    try {
      assert.throws(() => com.confirmar(intent));
    } finally {
      db.prepare = prepare;
    }
    assert(injected);
    assert.equal(snapshot(db), prior);
    responses.push({ name: 'rollback-audit', unchanged: true });
    const retried = record('retry-after-rollback', () => com.confirmar(intent));
    docs.push(retried);
    const committed = snapshot(db);
    assert.deepEqual(com.confirmar(intent), retried);
    assert.equal(snapshot(db), committed);
    check('retry');
    const end = snapshot(db),
      normalized = normalizedSnapshot();
    const backupDir = path.join(root, 'native-snapshot');
    fs.mkdirSync(backupDir);
    await db.backup(path.join(backupDir, 'mnr-perfumes.db'));
    db.close();
    for (const target of [directory, directory, backupDir, backupDir]) {
      db = await openDatabase(target, 'e54-equivalence');
      assert.equal(snapshot(db), end);
      assert.equal(reconciliarFinanceiro(db), true);
      assert.deepEqual(db.pragma('foreign_key_check'), []);
      assert.equal(db.pragma('integrity_check', { simple: true }), 'ok');
      db.close();
    }
    return normalize({
      responses,
      checkpoints,
      finalState: normalized,
      finalSnapshot: hash(JSON.stringify(normalized)),
      tableCounts: normalized.map(([name, rows]) => [name, rows.length]),
      reopenings: 4,
      source: 'official services; fixed clock and operation IDs',
      nativeBackupEqual: true,
    });
  } finally {
    if (db.open) db.close();
  }
}
module.exports = { financialReadEquivalence };
