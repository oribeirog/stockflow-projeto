import { Worker } from 'node:worker_threads';
import { join } from 'node:path';
import { PlanilhaError, type MatrizCatalogo } from './formato';
export type PlanilhaTask =
  | { task: 'ler'; formato: 'xlsx' | 'csv'; bytes: Uint8Array }
  | {
      task: 'gerar';
      formato: 'xlsx' | 'csv';
      rows: MatrizCatalogo;
      aux: { categorias: string[]; marcas: string[] };
    };
export function planilhaJob<T>(task: PlanilhaTask): Promise<T> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(join(__dirname, 'worker.js'), {
      workerData: task,
      resourceLimits: { maxOldGenerationSizeMb: 256, maxYoungGenerationSizeMb: 16 },
    });
    let done = false;
    const timer = setTimeout(
      () => finish(new PlanilhaError('LIMITE', 'A planilha excedeu o tempo de processamento.')),
      30000,
    );
    function finish(error?: unknown, data?: T) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      void worker.terminate().then(() => (error ? reject(error) : resolve(data!)));
    }
    worker.once('message', (r) =>
      r.ok ? finish(undefined, r.data) : finish(new PlanilhaError(r.error.code, r.error.message)),
    );
    worker.once('error', () =>
      finish(
        new PlanilhaError(
          'LIMITE',
          'A planilha excedeu os recursos de processamento ou está inválida.',
        ),
      ),
    );
    worker.once('exit', () => {
      if (!done)
        finish(
          new PlanilhaError(
            'PLANILHA_INVALIDA',
            'A leitura foi interrompida. Selecione o arquivo novamente.',
          ),
        );
    });
  });
}
