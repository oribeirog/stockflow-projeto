// E.5.1 isolated diagnostic worker. Same official fixture/services as benchmark-financeiro.
const fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto'),
  assert = require('node:assert/strict'),
  v8 = require('node:v8');
const config = JSON.parse(
  Buffer.from(process.argv.find((a) => a.startsWith('--config=')).slice(9), 'base64url').toString(
    'utf8',
  ),
);
const runId = process.argv.find((a) => a.startsWith('--run-id=')).slice(9);
assert.equal(config.runId, runId);
assert(/^[0-9a-f-]{36}$/.test(runId));
const repo = path.resolve(__dirname, '../..');
const output = path.resolve(config.output),
  log = path.join(output, 'phases.jsonl');
assert(output.startsWith(path.join(repo, '.cache/e5-1') + path.sep));
fs.mkdirSync(output, { recursive: true });
let profiler;
let prepareCalls = 0,
  normal = false;
function resourceNames(fn) {
  try {
    return typeof fn === 'function'
      ? fn().map((h) => ({
          kind: h.constructor?.name ?? typeof h,
          ref: typeof h.hasRef === 'function' ? h.hasRef() : null,
        }))
      : [];
  } catch {
    return ['unavailable'];
  }
}
function mark(phase, extra = {}) {
  const data = {
    at: new Date().toISOString(),
    ms: performance.now(),
    pid: process.pid,
    runId,
    phase,
    memory: process.memoryUsage(),
    heapLimit: v8.getHeapStatistics().heap_size_limit,
    prepareCalls,
    activeResources: process.getActiveResourcesInfo(),
    handles: resourceNames(process._getActiveHandles),
    requests: resourceNames(process._getActiveRequests),
    ...extra,
  };
  fs.appendFileSync(log, JSON.stringify(data) + '\n');
  if (profiler) {
    if (phase === 'query-start') profiler.setPhase('query:' + extra.name);
    else if (
      [
        'before-open',
        'integrity-start',
        'before-close',
        'before-reopen',
        'before-recovery-open',
      ].includes(phase)
    )
      profiler.setPhase(phase);
    if (
      [
        'generation-progress',
        'generation-end',
        'query-end',
        'integrity-end',
        'after-close',
        'exit',
      ].includes(phase)
    )
      profiler.write(path.join(output, 'sql-profile.json'));
  }
}
process.on('beforeExit', (code) => mark('before-exit', { code, normal }));
process.on('exit', (code) => mark('exit', { code, normal }));
process.on('uncaughtExceptionMonitor', (error) =>
  mark('uncaught-exception', { name: error.name, code: error.code ?? null }),
);
mark('boot', {
  volume: config.volume,
  variant: config.variant ?? 'reference',
  node: process.version,
  revision: 'receipts-checkpoints',
});
const Database = require(path.join(repo, 'node_modules/better-sqlite3'));
const originalPrepare = Database.prototype.prepare;
Database.prototype.prepare = function (...args) {
  prepareCalls++;
  return originalPrepare.apply(this, args);
};
if (config.profileSql)
  profiler = require('./sql-profile.cjs').installSqlProfile(Database, originalPrepare);
const { openDatabase } = require(path.join(repo, 'dist/electron/infrastructure/database'));
const { cycle, command, day } = require(path.join(repo, 'tests/helpers/consolidacao-fixture.cjs'));
const { createCorrectionService } = require(path.join(repo, 'dist/electron/services/correcoes'));
const { createFinancialService } = require(path.join(repo, 'dist/electron/services/financeiro'));
const { reconciliarFinanceiro } = require(
  path.join(repo, 'dist/electron/services/financeiro-reconciliation'),
);
const { snapshot } = require(path.join(repo, 'tests/helpers/financeiro-consulta-fixture.cjs'));
const hash = (value) => crypto.createHash('sha256').update(value).digest('hex');
const businessHash = (raw) =>
  hash(
    JSON.stringify(
      JSON.parse(raw).map(([name, rows]) => [
        name,
        ['schema_migrations', 'metadados_banco', 'operacoes', 'eventos_auditoria'].includes(name)
          ? { count: rows.length }
          : rows.map((row) =>
              Object.fromEntries(
                Object.entries(row).filter(
                  ([key]) => !key.endsWith('_em') && !key.startsWith('operacao'),
                ),
              ),
            ),
      ]),
    ),
  );
const checkpoint = async (where) => {
  mark('before-checkpoint', { where });
  await new Promise(setImmediate);
  await new Promise(setImmediate);
  mark('after-checkpoint', { where });
};
const volume = config.volume;
assert([10, 25, 50, 100, 250, 500].includes(volume));
if (profiler)
  for (const [file, name] of [
    ['financeiro-reconciliation', 'reconciliarFinanceiro'],
    ['comercial-reconciliation', 'reconciliarComercial'],
    ['estoque-reconciliation', 'reconciliarEstoque'],
  ])
    profiler.wrap(require(path.join(repo, 'dist/electron/services', file)), file, [name]);
const operation = (name, meta, fn) => (profiler ? profiler.operation(name, meta, fn) : fn());
async function main() {
  if (config.variant === 'recover-interrupted') {
    assert(/^[0-9a-f-]{36}$/.test(config.previousRunId));
    const matches = fs
      .readdirSync(path.join(repo, '.cache/e5-1'))
      .filter((n) => n.startsWith('perf-') && n.endsWith(config.previousRunId));
    assert.equal(matches.length, 1);
    const previousFolder = path.join(repo, '.cache/e5-1', matches[0]);
    const previousGuard = JSON.parse(
      fs.readFileSync(path.join(previousFolder, 'guard.json'), 'utf8').replace(/^\uFEFF/, ''),
    );
    assert.equal(previousGuard.runId, config.previousRunId);
    assert.equal(previousGuard.volume, volume);
    assert(['TIME_LIMIT', 'MEMORY_LIMIT', 'SYSTEM_MEMORY_PRESSURE'].includes(previousGuard.reason));
    const profile = JSON.parse(fs.readFileSync(path.join(previousFolder, 'profile.json'), 'utf8'));
    assert.equal(profile.runId, config.previousRunId);
    const directory = fs.realpathSync(profile.directory),
      base = fs.realpathSync(path.join(repo, '.local-data/test'));
    const relative = path.relative(base, directory);
    assert(
      !relative.startsWith('..') &&
        !path.isAbsolute(relative) &&
        path.basename(directory).startsWith('e51-financeiro-'),
    );
    assert(fs.existsSync(path.join(directory, 'mnr-perfumes.db')));
    let firstSnapshot, counts;
    for (let opening = 1; opening <= 2; opening++) {
      mark('before-recovery-open', { opening });
      const db = await openDatabase(directory, 'e51-recovery');
      try {
        assert.equal(db.pragma('user_version', { simple: true }), 7);
        assert.equal(reconciliarFinanceiro(db), true);
        assert.equal(db.pragma('integrity_check', { simple: true }), 'ok');
        assert.deepEqual(db.pragma('foreign_key_check'), []);
        const raw = snapshot(db);
        if (opening === 1) {
          firstSnapshot = hash(raw);
          counts = {
            sales: db.prepare("SELECT count(*) n FROM documentos WHERE tipo='VENDA'").get().n,
            stockMovements: db.prepare('SELECT count(*) n FROM movimentacoes_estoque').get().n,
          };
        } else assert.equal(hash(raw), firstSnapshot);
        mark('recovery-integrity-ok', { opening });
      } finally {
        mark('before-close', { opening });
        db.close();
        mark('after-close', { opening, open: db.open });
      }
    }
    fs.writeFileSync(
      path.join(output, 'result.json'),
      JSON.stringify(
        {
          runId,
          previousRunId: config.previousRunId,
          volume,
          recovered: true,
          reopened: 2,
          snapshotSha256: firstSnapshot,
          integrity: true,
          counts,
          benchmarkCompleted: false,
        },
        null,
        2,
      ),
    );
    normal = true;
    mark('main-end');
    return;
  }
  if (config.variant === 'reopen') {
    assert(/^[0-9a-f-]{36}$/.test(config.previousRunId));
    const matches = fs
      .readdirSync(path.join(repo, '.cache/e5-1'))
      .filter((n) => n.startsWith('perf-') && n.endsWith(config.previousRunId));
    assert.equal(matches.length, 1);
    const previous = JSON.parse(
      fs.readFileSync(path.join(repo, '.cache/e5-1', matches[0], 'result.json'), 'utf8'),
    );
    assert.equal(previous.runId, config.previousRunId);
    assert.equal(previous.volume, volume);
    const directory = fs.realpathSync(previous.directory),
      base = fs.realpathSync(path.join(repo, '.local-data/test'));
    const relative = path.relative(base, directory);
    assert(
      !relative.startsWith('..') &&
        !path.isAbsolute(relative) &&
        path.basename(directory).startsWith('e51-financeiro-'),
    );
    for (let opening = 1; opening <= 2; opening++) {
      mark('before-reopen', { opening });
      const db = await openDatabase(directory, 'e51-reopen');
      try {
        const raw = snapshot(db);
        assert.equal(hash(raw), previous.snapshotSha256);
        previous.businessSha256 = businessHash(raw);
        assert.equal(db.pragma('user_version', { simple: true }), 7);
        assert.equal(reconciliarFinanceiro(db), true);
        assert.equal(db.pragma('integrity_check', { simple: true }), 'ok');
        assert.deepEqual(db.pragma('foreign_key_check'), []);
        mark('reopen-integrity-ok', { opening });
      } finally {
        mark('before-close', { opening });
        db.close();
        mark('after-close', { opening, open: db.open });
      }
    }
    fs.writeFileSync(
      path.join(output, 'result.json'),
      JSON.stringify(
        {
          runId,
          previousRunId: previous.runId,
          volume,
          reopened: 2,
          snapshotSha256: previous.snapshotSha256,
          businessSha256: previous.businessSha256,
          integrity: true,
        },
        null,
        2,
      ),
    );
    normal = true;
    mark('main-end');
    return;
  }
  const directory = fs.mkdtempSync(path.join(repo, '.local-data/test/e51-financeiro-'));
  fs.writeFileSync(path.join(output, 'profile.json'), JSON.stringify({ runId, directory }));
  mark('before-open');
  const db = await openDatabase(directory, 'e51-diagnostic', (phase, ms) =>
    mark('open-timing', { phaseName: phase, durationMs: ms }),
  );
  mark('after-open', { open: db.open });
  const report = {
    runId,
    volume,
    directory,
    samples: [],
    variant: config.variant ?? 'reference',
    batchSize: config.batchSize ?? 5,
    revision: 'receipts-checkpoints',
    profileSql: !!config.profileSql,
  };
  try {
    const s = cycle(db),
      cor = createCorrectionService(db, 'test'),
      fin = createFinancialService(db, 'test');
    if (profiler) {
      profiler.setPhase('setup');
      profiler.wrap(s.com, 'comercial');
      profiler.wrap(s.q, 'consulta');
      profiler.wrap(cor, 'correcao');
      profiler.wrap(fin, 'financeiro');
    }
    s.buy(2000, 100);
    let last, lastCredit, correction, refundId;
    mark('generation-start');
    const start = performance.now();
    const generate = (first, end) => {
      for (let count = first; count < end; count++) {
        const mode = count % 3 === 0 ? 'cash' : count % 3 === 1 ? 'credit' : 'entry';
        profiler?.setPhase('generation-sales');
        last = operation('sale', { number: count + 1, mode }, () => s.sell(mode));
        if (mode === 'credit') lastCredit = last;
        if (count % 6 === 0) {
          correction = operation('return', { number: count + 1 }, () =>
            cor.devolverVenda(
              command({
                documentoId: last.id,
                dataEfetiva: day,
                itens: [{ itemId: last.itens[0].id, quantidade: 1 }],
              }),
            ),
          );
          refundId = s.q.obterDocumento({ vendaId: last.id, documentoId: correction.documentoId })
            .reembolsoIds[0];
        }
        if ((count + 1) % 10 === 0) mark('generation-progress', { sales: count + 1 });
      }
    };
    const receive = () => {
      profiler?.setPhase('generation-receipts');
      return operation('receipt', {}, () =>
        fin.registrarRecebimento(
          command({
            vendaId: lastCredit.id,
            dataEfetiva: day,
            pagamentos: [{ formaPagamentoId: s.pix, valorCentavos: 1 }],
          }),
        ),
      );
    };
    const receipts = () => {
      // Original 50/200/500 end on credit. Small diagnostic volumes may end on cash;
      // keep the official receipt rules, selecting the last real credit sale instead.
      for (let n = 0; n < volume / 10; n++) receive();
    };
    if (['cooperative', 'segmented'].includes(config.variant)) {
      const batchSize = config.batchSize ?? 5;
      for (let first = 0; first < volume; first += batchSize) {
        db.transaction(() => generate(first, Math.min(first + batchSize, volume)))();
        if (config.variant === 'cooperative') await checkpoint('generation-batch');
      }
      if (config.variant === 'cooperative') {
        for (let n = 0; n < volume / 10; n++) {
          db.transaction(receive)();
          await checkpoint('generation-receipt');
        }
      } else db.transaction(receipts)();
    } else
      db.transaction(() => {
        generate(0, volume);
        receipts();
      })();
    mark('generation-end', {
      durationMs: performance.now() - start,
      inTransaction: db.inTransaction,
    });
    const sample = {
      vendas: volume,
      queries: {},
      movimentos: db.prepare('SELECT count(*) n FROM movimentos_financeiros').get().n,
      parcelas: db.prepare('SELECT count(*) n FROM parcelas_receber').get().n,
      correcoes: db.prepare("SELECT count(*) n FROM documentos WHERE tipo='DEV_VENDA'").get().n,
    };
    const refundSale = db
      .prepare('SELECT documento_origem_id id FROM documentos WHERE id=?')
      .get(correction.documentoId).id;
    const measurements = {
      listagem: () => s.q.listarParcelas({ situacao: 'TODAS', limite: 25 }),
      filtro: () =>
        s.q.listarParcelas({ clienteId: s.clienteId, situacao: 'EM_ABERTO', limite: 25 }),
      paginacaoFinal: () =>
        s.q.listarParcelas({
          situacao: 'TODAS',
          limite: 25,
          deslocamento: Math.max(0, sample.parcelas - 25),
        }),
      resumo: () => s.q.obterVenda(last.id),
      movimentos: () => s.q.listarMovimentos({ vendaId: last.id, limite: 25 }),
      detalheMovimento: () =>
        s.q.obterMovimento({
          vendaId: last.id,
          movimentoId: s.q.listarMovimentos({ vendaId: last.id }).itens[0].id,
        }),
      reembolsos: () => s.q.listarReembolsos({ situacao: 'PENDENTES', limite: 25 }),
      detalheReembolso: () => s.q.obterReembolso({ vendaId: refundSale, reembolsoId: refundId }),
      detalheCorrecao: () =>
        s.q.obterDocumento({ vendaId: refundSale, documentoId: correction.documentoId }),
    };
    mark('queries-start');
    db.pragma('query_only=ON');
    try {
      for (const [name, fn] of Object.entries(measurements)) {
        mark('query-start', { name });
        fn();
        const times = [];
        for (let n = 0; n < 20; n++) {
          const start = performance.now();
          fn();
          times.push(performance.now() - start);
        }
        times.sort((a, b) => a - b);
        sample.queries[name] = { medianaMs: times[10], p95Ms: times[18], maxMs: times[19] };
        mark('query-end', { name });
        if (config.variant === 'cooperative') await checkpoint('query-' + name);
      }
    } finally {
      db.pragma('query_only=OFF');
    }
    mark('queries-end');
    report.samples.push(sample);
    mark('integrity-start');
    assert.equal(reconciliarFinanceiro(db), true);
    assert.equal(db.pragma('integrity_check', { simple: true }), 'ok');
    assert.deepEqual(db.pragma('foreign_key_check'), []);
    const raw = snapshot(db);
    report.snapshotSha256 = hash(raw);
    report.businessSha256 = businessHash(raw);
    report.schema = db.pragma('user_version', { simple: true });
    mark('integrity-end');
    mark('report-write-start');
    fs.writeFileSync(path.join(output, 'result.json'), JSON.stringify(report, null, 2));
    mark('report-write-end');
  } finally {
    mark('finally-enter', { open: db.open, inTransaction: db.inTransaction });
    if (config.variant === 'cooperative') await checkpoint('before-close');
    mark('before-close');
    db.close();
    mark('after-close', { open: db.open });
  }
  mark('main-end');
  normal = true;
}
main()
  .then(() => mark('main-resolved'))
  .catch((error) => {
    mark('main-error', { name: error.name, code: error.code ?? null, message: error.message });
    console.error(error);
    process.exitCode = 1;
  });
