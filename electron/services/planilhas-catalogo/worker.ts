import { parentPort, workerData } from 'node:worker_threads';
import { gerarCsv, gerarXlsx, lerCsv, lerXlsx, PlanilhaError } from './formato';
void (async () => {
  try {
    const t = workerData;
    const data =
      t.task === 'ler'
        ? t.formato === 'csv'
          ? lerCsv(t.bytes)
          : await lerXlsx(t.bytes)
        : t.formato === 'csv'
          ? gerarCsv(t.rows)
          : await gerarXlsx(t.rows, t.aux);
    parentPort!.postMessage({ ok: true, data });
  } catch (e) {
    parentPort!.postMessage({
      ok: false,
      error:
        e instanceof PlanilhaError
          ? { code: e.code, message: e.message }
          : {
              code: 'PLANILHA_INVALIDA',
              message: 'Não foi possível processar a planilha. Confira o formato e os limites.',
            },
    });
  }
})();
