import { criarHandlersVendas } from './vendas';
import { printingHandlers } from './impressao';
import type { PrintingController } from '../services/impressao/controller';
import { registerExportacoes } from './exportacoes';
import { registerPlanilhasCatalogo } from './planilhas-catalogo';
import { criarHandlersRelatorios } from './relatorios';
import { criarHandlersConsultasFinanceiras } from './financeiro';
import { isTrustedRequest, isTrustedSender } from './trust';
import { criarHandlersCadastros } from './cadastros';
import { criarHandlersEstoque } from './estoque';
import { criarHandlersCompras } from './compras';
import { criarHandlersCorrecoesCompras } from './correcoes-compras';
import { criarHandlersEstornosEstoque } from './estornos-estoque';
import { app, ipcMain, type BrowserWindow } from 'electron';
import type Database from 'better-sqlite3';
import { STATUS_CHANNEL, type Result, type SystemStatus } from '../../shared/contracts';
import { registerFotos } from './fotos';
import type { FotoService } from '../services/fotos';
import { registerBackup } from './backup';
import type { BackupController } from '../services/backup/controller';
import { LICENSE_BUILD_PROFILE } from '../services/licensing/build-profile';
export function registerIpc(
  window: BrowserWindow,
  db: Database.Database,
  allowedUrl: string,
  photos?: FotoService,
  backup?: BackupController,
  outer: Pick<typeof ipcMain, 'handle'> = ipcMain,
  printing?: PrintingController,
) {
  const registrar: Pick<typeof ipcMain, 'handle'> = {
    handle: (channel, handler) =>
      outer.handle(channel, (event, ...args: unknown[]) => {
        if (!isTrustedSender(event, window, allowedUrl))
          throw new Error('Operação IPC não autorizada.');
        return backup ? backup.gate.run(() => handler(event, ...args)) : handler(event, ...args);
      }),
  };
  registerExportacoes(window, db, allowedUrl, registrar);
  registerPlanilhasCatalogo(window, db, allowedUrl, registrar, app.getVersion());
  if (photos) registerFotos(window, allowedUrl, photos, registrar);
  if (backup) registerBackup(window, allowedUrl, backup, outer);
  for (const [channel, handler] of [
    ...(printing ? printingHandlers(printing) : []),
    ...criarHandlersCadastros(db, app.getVersion()),
    ...criarHandlersEstoque(db, app.getVersion()),
    ...criarHandlersCompras(db, app.getVersion()),
    ...criarHandlersCorrecoesCompras(db, app.getVersion()),
    ...criarHandlersEstornosEstoque(db, app.getVersion()),
    ...criarHandlersVendas(db, app.getVersion()),
    ...criarHandlersRelatorios(db),
    ...criarHandlersConsultasFinanceiras(db, undefined, app.getVersion()),
  ]) {
    registrar.handle(channel, (event, ...args: unknown[]) => {
      if (!isTrustedSender(event, window, allowedUrl)) {
        throw new Error('Operação IPC não autorizada.');
      }
      return handler(...args);
    });
  }
  outer.handle(STATUS_CHANNEL, (event, ...args: unknown[]): Result<SystemStatus> => {
    if (!isTrustedRequest(event, window, allowedUrl, args)) {
      throw new Error('Operação IPC não autorizada.');
    }
    try {
      if (backup?.gate.blocked)
        return {
          ok: false,
          error: {
            code: 'BUSY',
            message: 'Proteção de dados em andamento. Aguarde a reabertura validada.',
          },
        };
      db.prepare('SELECT 1').get();
      return {
        ok: true,
        data: {
          database: 'ready',
          version: app.getVersion(),
          licenseBuild: {
            kind: LICENSE_BUILD_PROFILE.kind,
            enforcement: LICENSE_BUILD_PROFILE.enforcement,
          },
        },
      };
    } catch (error) {
      console.error('Database status failed', error);
      return { ok: false, error: { code: 'DATABASE_UNAVAILABLE', message: 'Banco indisponível.' } };
    }
  });
}
