import { ipcMain, type BrowserWindow } from 'electron';
import { CANAIS_LICENCA } from '../../shared/licensing-ipc';
import { isTrustedRequest } from './trust';
import { LicensingController, LICENSE_MESSAGES } from '../services/licensing/controller';
import { LicenseImportError } from '../services/licensing/import-file';
import type { DataGate } from '../services/backup/gate';

export function registerLicensing(
  window: BrowserWindow,
  url: string,
  controller: LicensingController,
  gate: DataGate,
  registrar: Pick<typeof ipcMain, 'handle'> = ipcMain,
) {
  const register = (channel: string, operation: () => Promise<unknown>, coordinated = false) => {
    registrar.handle(channel, async (event, ...args: unknown[]) => {
      if (!isTrustedRequest(event, window, url, args))
        throw new Error('Operação IPC não autorizada.');
      const execute = async () => {
        try {
          return { ok: true, data: await operation() };
        } catch (error) {
          const message =
            error instanceof LicenseImportError
              ? LICENSE_MESSAGES[error.code]
              : 'Não foi possível concluir a operação de licença. Tente novamente ou contate o suporte.';
          return { ok: false, error: { code: 'LICENSE_UNAVAILABLE', message } };
        }
      };
      return coordinated ? gate.run(execute) : execute();
    });
  };
  register(CANAIS_LICENCA.consultar, () => controller.status());
  register(CANAIS_LICENCA.copiarCodigo, () => controller.copyCode());
  register(CANAIS_LICENCA.importar, () => controller.importLicense(), true);
}
