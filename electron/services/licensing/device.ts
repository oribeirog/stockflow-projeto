import { execFile } from 'node:child_process';
import { isAbsolute, join } from 'node:path';
import type { DeviceIdentityResult } from '../../../shared/licensing';
import { deviceCodeFromUuid } from './device-code';

// Fixed executable/arguments. No renderer path, hostname, URL or shell interpolation.
export async function readWindowsDeviceCode(): Promise<DeviceIdentityResult> {
  try {
    const systemRoot = process.env['SystemRoot'];
    if (process.platform !== 'win32' || !systemRoot || !isAbsolute(systemRoot))
      return { ok: false, code: 'DEVICE_UNAVAILABLE' };
    const executable = join(systemRoot, 'System32/WindowsPowerShell/v1.0/powershell.exe');
    const raw = await new Promise<string>((resolve, reject) => {
      execFile(
        executable,
        [
          '-NoLogo',
          '-NoProfile',
          '-NonInteractive',
          '-Command',
          '$ErrorActionPreference=\'Stop\'; @(Get-CimInstance -ClassName Win32_ComputerSystemProduct -Property UUID -OperationTimeoutSec 3 | Select-Object -ExpandProperty UUID) -join "`n"',
        ],
        { windowsHide: true, timeout: 6000, maxBuffer: 4096, encoding: 'utf8' },
        (error, stdout) => (error ? reject(new Error('DEVICE_UNAVAILABLE')) : resolve(stdout)),
      );
    });
    return { ok: true, code: deviceCodeFromUuid(raw) };
  } catch {
    return { ok: false, code: 'DEVICE_UNAVAILABLE' };
  }
}
