import { app, dialog, ipcMain, type BrowserWindow } from 'electron';
import type Database from 'better-sqlite3';
import { dirname, resolve } from 'node:path';
import { CANAIS_PLANILHAS_CATALOGO } from '../../shared/planilhas-catalogo';
import { createPlanilhasController } from '../services/planilhas-catalogo/controller';
import { PlanilhaError } from '../services/planilhas-catalogo/formato';
import { CadastroError } from '../services/catalog-validation';
import { salvarArquivo, mensagemExportacao } from '../services/exportacoes/arquivos';
import { isTrustedSender } from './trust';
import { erroCadastro } from './cadastros';
export function erroPlanilha(error: unknown, operation: string) {
  if (error instanceof PlanilhaError) return { code: error.code, message: error.message };
  if (error instanceof CadastroError)
    return { code: error.code, message: 'Confira os campos e opções da planilha.' };
  const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
  if (code.startsWith('SQLITE_')) {
    const mapped = erroCadastro(error);
    if (!mapped.ok) return mapped.error;
  }
  if (operation === 'selecionar' && ['ENOENT', 'EACCES', 'EPERM'].includes(code))
    return {
      code,
      message:
        'Arquivo indisponível ou sem permissão de leitura. Selecione novamente uma planilha acessível.',
    };
  const mapped = mensagemExportacao(error);
  return mapped.code === 'EXPORT_FAILED'
    ? {
        code: 'PLANILHA_FALHOU',
        message:
          'Não foi possível concluir a operação com a planilha. Os dados e arquivos existentes foram preservados. Tente novamente.',
      }
    : mapped;
}
export function registerPlanilhasCatalogo(
  window: BrowserWindow,
  db: Database.Database,
  url: string,
  registrar: Pick<typeof ipcMain, 'handle'>,
  version: string,
) {
  const service = createPlanilhasController(db, version, {
    chooseOpen: async () => {
      const r = await dialog.showOpenDialog(window, {
        title: 'Importar catálogo MNR Gestão',
        properties: ['openFile', 'dontAddToRecent'],
        filters: [{ name: 'Catálogo XLSX ou CSV', extensions: ['xlsx', 'csv'] }],
      });
      return r.canceled ? undefined : r.filePaths[0];
    },
    chooseSave: async (name, format) => {
      const r = await dialog.showSaveDialog(window, {
        title: 'Salvar planilha de catálogo',
        defaultPath: name,
        properties: ['dontAddToRecent', 'showOverwriteConfirmation'],
        filters: [
          { name: format === 'xlsx' ? 'Planilha Excel' : 'CSV UTF-8', extensions: [format] },
        ],
      });
      return r.canceled ? undefined : r.filePath;
    },
    save: (path, format, bytes) =>
      salvarArquivo(path, format, bytes, [
        app.getPath('userData'),
        ...(app.isPackaged
          ? [app.getAppPath(), dirname(process.execPath)]
          : ['electron', 'src', 'shared', 'dist', 'node_modules', '.git', 'scripts', '.cache'].map(
              (p) => resolve(p),
            )),
      ]),
  });
  for (const name of Object.keys(
    CANAIS_PLANILHAS_CATALOGO,
  ) as (keyof typeof CANAIS_PLANILHAS_CATALOGO)[])
    registrar.handle(CANAIS_PLANILHAS_CATALOGO[name], (event, ...args: unknown[]) => {
      if (!isTrustedSender(event, window, url)) throw Error('Operação IPC não autorizada.');
      return (async () => {
        try {
          if (args.length !== (['modelo', 'selecionar'].includes(name) ? 0 : 1))
            throw new PlanilhaError('VALIDATION', 'Argumentos inválidos.');
          return { ok: true, data: await service[name](args[0]) };
        } catch (e) {
          return { ok: false, error: erroPlanilha(e, name) };
        }
      })();
    });
}
