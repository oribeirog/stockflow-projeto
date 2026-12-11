import { execFile } from 'node:child_process';
import { join } from 'node:path';
import type { PapelDriver } from '../../../shared/impressao';
import { PrintError } from './preferences';

// Read-only PrintTicket query. Device is passed through the environment, never
// interpolated as PowerShell code. No spool jobs, driver changes or document data.
const script = `$ErrorActionPreference='Stop';$ProgressPreference='SilentlyContinue';$c=Get-PrintConfiguration -PrinterName $env:MENARSS_PRINT_DEVICE;[xml]$x=$c.PrintTicketXML;$f=$x.SelectSingleNode("//*[local-name()='Feature' and substring-after(@name,':')='PageMediaSize']");$w=$f.SelectSingleNode("*[local-name()='Option']/*[local-name()='ScoredProperty' and substring-after(@name,':')='MediaSizeWidth']/*[local-name()='Value']");$h=$f.SelectSingleNode("*[local-name()='Option']/*[local-name()='ScoredProperty' and substring-after(@name,':')='MediaSizeHeight']/*[local-name()='Value']");@{width=[int]$w.InnerText;height=[int]$h.InnerText}|ConvertTo-Json -Compress`;
export function parseWindowsPaper(text: string): PapelDriver | null {
  try {
    const v = JSON.parse(text.replace(/^\uFEFF/, ''));
    if (
      !Number.isSafeInteger(v.width) ||
      !Number.isSafeInteger(v.height) ||
      !((v.width >= 57000 && v.width <= 59000) || (v.width >= 79000 && v.width <= 81000)) ||
      v.height < 30000 ||
      v.height > 5000000
    )
      return null;
    return { larguraMm: v.width / 1000, alturaMm: v.height / 1000 };
  } catch {
    return null;
  }
}
export async function readWindowsPaper(device: string): Promise<PapelDriver | null> {
  if (process.platform !== 'win32') return null;
  return new Promise((resolve, reject) => {
    const binary = join(
      process.env['SystemRoot'] || 'C:\\Windows',
      'System32',
      'WindowsPowerShell',
      'v1.0',
      'powershell.exe',
    );
    execFile(
      binary,
      ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', script],
      {
        windowsHide: true,
        timeout: 8000,
        maxBuffer: 16384,
        env: { ...process.env, MENARSS_PRINT_DEVICE: device },
      },
      (error, stdout) =>
        error?.killed
          ? reject(
              new PrintError(
                'DRIVER_PAPER_TIMEOUT',
                'A consulta do papel no Windows excedeu o prazo. Nenhum trabalho foi enviado.',
              ),
            )
          : resolve(error ? null : parseWindowsPaper(stdout)),
    );
  });
}
