import type Database from 'better-sqlite3';
import { randomUUID } from 'node:crypto';
import { open, lstat } from 'node:fs/promises';
import { extname, basename } from 'node:path';
import { record } from '../catalog-validation';
import { regularFile } from '../backup/io';
import { createPlanilhasDomain, type PlanoCatalogo } from './dominio';
import { LIMITES_PLANILHA, PlanilhaError, type MatrizCatalogo } from './formato';
import { planilhaJob } from './jobs';
import type {
  FormatoCatalogo,
  PreviaCatalogo,
  ResultadoLoteCatalogo,
  ArquivoCatalogo,
} from '../../../shared/planilhas-catalogo';
interface Review {
  plano: PlanoCatalogo;
  rows: MatrizCatalogo;
  expires: number;
  result?: ResultadoLoteCatalogo;
  allow?: boolean;
}
export function createPlanilhasController(
  db: Database.Database,
  version: string,
  deps: {
    chooseOpen: () => Promise<string | undefined>;
    chooseSave: (name: string, format: FormatoCatalogo) => Promise<string | undefined>;
    save: (path: string, format: FormatoCatalogo, bytes: Uint8Array) => Promise<string>;
  },
) {
  const domain = createPlanilhasDomain(db, version),
    reviews = new Map<string, Review>();
  let busy = false;
  async function exclusive<T>(work: () => Promise<T>) {
    if (busy)
      throw new PlanilhaError('BUSY', 'Uma operação de planilha está em andamento. Aguarde.');
    busy = true;
    try {
      return await work();
    } finally {
      busy = false;
    }
  }
  async function output(format: FormatoCatalogo, model: boolean): Promise<ArquivoCatalogo> {
    return exclusive(async () => {
      const path = await deps.chooseSave(
        model ? 'modelo-catalogo-mnr-gestao.xlsx' : `catalogo-mnr-gestao.${format}`,
        format,
      );
      if (!path) return { cancelado: true };
      const c = domain.exportRows(),
        rows = model ? [] : c.rows;
      const bytes = await planilhaJob<Uint8Array>({
        task: 'gerar',
        formato: format,
        rows,
        aux: c.aux,
      });
      if (bytes.length > LIMITES_PLANILHA.bytes)
        throw new PlanilhaError(
          'LIMITE',
          'A planilha excedeu 8 MiB. Nenhum catálogo foi truncado.',
        );
      const nome = await deps.save(path, format, bytes);
      return { cancelado: false, nome, registros: rows.length };
    });
  }
  function get(input: unknown) {
    const r = record(input, ['token', 'confirmarAuxiliares']);
    if (typeof r['token'] !== 'string' || !/^[0-9a-f-]{36}$/.test(r['token']))
      throw new PlanilhaError('VALIDATION', 'Revisão inválida. Selecione a planilha novamente.');
    const v = reviews.get(r['token']);
    if (!v || (!v.result && v.expires < Date.now()))
      throw new PlanilhaError(
        'PREVIA_EXPIRADA',
        'A prévia expirou. Selecione novamente a planilha.',
      );
    return { r, v, token: r['token'] };
  }
  return {
    modelo: () => output('xlsx', true),
    exportar: (input: unknown) => {
      const r = record(input, ['formato']);
      if (r['formato'] !== 'xlsx' && r['formato'] !== 'csv')
        throw new PlanilhaError('VALIDATION', 'Escolha XLSX ou CSV.');
      return output(r['formato'], false);
    },
    selecionar: () =>
      exclusive(async (): Promise<PreviaCatalogo | null> => {
        const path = await deps.chooseOpen();
        if (!path) return null;
        for (const [id, r] of reviews) if (!r.result) reviews.delete(id);
        const format = extname(path).slice(1).toLowerCase();
        if (format !== 'xlsx' && format !== 'csv')
          throw new PlanilhaError('FORMATO', 'Selecione um arquivo XLSX ou CSV.');
        const initial = await lstat(path);
        if (initial.size > LIMITES_PLANILHA.bytes)
          throw new PlanilhaError(
            'LIMITE',
            'O arquivo excede 8 MiB. Divida o catálogo em lotes menores.',
          );
        if (!initial.size || !initial.isFile() || initial.isSymbolicLink())
          throw new PlanilhaError(
            'PLANILHA_INVALIDA',
            'Arquivo vazio ou não permitido. Selecione uma planilha XLSX/CSV válida.',
          );
        const before = await regularFile(path, LIMITES_PLANILHA.bytes),
          file = await open(path, 'r');
        let bytes: Buffer;
        try {
          const s = await file.stat();
          if (s.ino !== before.ino || s.dev !== before.dev || s.size !== before.size)
            throw new PlanilhaError(
              'ARQUIVO_ALTERADO',
              'Arquivo alterado durante a seleção. Tente novamente.',
            );
          bytes = Buffer.alloc(s.size);
          let offset = 0;
          while (offset < bytes.length) {
            const r = await file.read(bytes, offset, bytes.length - offset, offset);
            if (!r.bytesRead)
              throw new PlanilhaError('ARQUIVO_ALTERADO', 'Arquivo truncado durante a leitura.');
            offset += r.bytesRead;
          }
          const after = await file.stat();
          if (after.size !== s.size || after.mtimeMs !== s.mtimeMs)
            throw new PlanilhaError('ARQUIVO_ALTERADO', 'Arquivo alterado durante a leitura.');
        } finally {
          await file.close();
        }
        const rows = await planilhaJob<MatrizCatalogo>({
          task: 'ler',
          formato: format,
          bytes: bytes!,
        });
        const plano = domain.preview(rows),
          token = randomUUID(),
          expires = Date.now() + 15 * 60 * 1000;
        for (const [id, r] of reviews) if (!r.result || reviews.size >= 10) reviews.delete(id);
        reviews.set(token, { plano, rows, expires });
        return {
          token,
          expiraEm: new Date(expires).toISOString(),
          nomeArquivo: basename(path),
          total: plano.linhas.length,
          novos: plano.linhas.filter((l) => l.acao === 'novo').length,
          atualizados: plano.linhas.filter((l) => l.acao === 'atualizar').length,
          inalterados: plano.linhas.filter((l) => l.acao === 'inalterado').length,
          erros: plano.linhas.filter((l) => l.erros.length).length,
          auxiliares: plano.auxiliares,
          linhas: plano.linhas,
        };
      }),
    confirmar: (input: unknown) =>
      exclusive(async () => {
        const { r, v, token } = get(input);
        if (typeof r['confirmarAuxiliares'] !== 'boolean')
          throw new PlanilhaError('VALIDATION', 'Confirme as opções de importação.');
        if (v.result) {
          if (v.allow !== r['confirmarAuxiliares'])
            throw new PlanilhaError('CONFLITO', 'Repita a mesma confirmação original.');
          return v.result;
        }
        const result = domain.apply(v.rows, v.plano.revisao, token, r['confirmarAuxiliares']);
        v.result = result;
        v.allow = r['confirmarAuxiliares'];
        return result;
      }),
    descartar: (input: unknown) => {
      record(input, ['token']);
      const { token } = get(input);
      if (busy) throw new PlanilhaError('BUSY', 'Aguarde a operação terminar.');
      reviews.delete(token);
      return null;
    },
  };
}
