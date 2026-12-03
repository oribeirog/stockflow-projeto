import { ipcMain, type BrowserWindow } from 'electron';
import { isTrustedSender } from './trust';
import type { LicenseAuthority } from '../services/licensing/authority';
export function licensedRegistrar(
  window: BrowserWindow,
  url: string,
  authority: LicenseAuthority,
  target: Pick<typeof ipcMain, 'handle'> = ipcMain,
): Pick<typeof ipcMain, 'handle'> {
  return {
    handle: (channel, handler) =>
      target.handle(channel, (event, ...args: unknown[]) => {
        if (!isTrustedSender(event, window, url)) throw new Error('Operação IPC não autorizada.');
        return authority.run(channel, () => handler(event, ...args));
      }),
  };
}
