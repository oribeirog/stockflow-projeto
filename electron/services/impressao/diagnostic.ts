import type {
  ModoTesteImpressao,
  OpcoesImpressao,
  PreferenciasImpressao,
  TextoTecnicoSeguro,
} from '../../../shared/impressao';
import { PrintError } from './preferences';

export function validatePrintOptions(options: OpcoesImpressao): void {
  const hasCustom = Object.hasOwn(options, 'pageSize');
  const hasDefault = Object.hasOwn(options, 'usePrinterDefaultPageSize');
  if (hasCustom === hasDefault || (hasDefault && options.usePrinterDefaultPageSize !== true))
    throw new PrintError('PRINT_OPTIONS', 'As opções de papel precisam ser mutuamente exclusivas.');
  if (
    hasCustom &&
    (!options.pageSize ||
      ![58000, 80000].includes(options.pageSize.width) ||
      !Number.isSafeInteger(options.pageSize.height) ||
      options.pageSize.height < 30000 ||
      options.pageSize.height > 2000000)
  )
    throw new PrintError('PRINT_OPTIONS', 'Dimensões do papel personalizado inválidas.');
}

// Only this constant, never renderer HTML, is used by the controlled A–D tests.
export const minimalPrintHtml =
  '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>MENARSS - TESTE ELECTRON</title></head><body style="color:#000;background:#fff">MENARSS<br>TESTE ELECTRON<br>1234567890<br>VALOR R$ 15,50</body></html>';

export function printPlan(
  p: PreferenciasImpressao,
  heightMm: number,
  mode?: ModoTesteImpressao,
): { options: OpcoesImpressao; pageCss?: string } {
  if (mode)
    return {
      options: {
        silent: mode === 'C' || mode === 'D',
        ...(mode !== 'A' ? { deviceName: p.dispositivo! } : {}),
        color: false,
        printBackground: false,
        copies: 1,
        ...(mode === 'D'
          ? {
              pageSize: { width: p.larguraMm * 1000, height: 100000 },
              margins: { marginType: 'none' as const },
            }
          : { usePrinterDefaultPageSize: true as const }),
      },
      ...(mode === 'D' ? { pageCss: `@page{size:${p.larguraMm}mm 100mm;margin:0}` } : {}),
    };
  if (p.estrategiaPapel === 'PAPEL_PADRAO_DRIVER')
    return {
      options: {
        deviceName: p.dispositivo!,
        silent: !p.dialogoWindows,
        color: false,
        printBackground: false,
        copies: 1,
        usePrinterDefaultPageSize: true,
      },
    };
  return {
    options: {
      deviceName: p.dispositivo!,
      silent: !p.dialogoWindows,
      color: false,
      printBackground: false,
      landscape: false,
      margins: { marginType: 'none' },
      scaleFactor: 100,
      pagesPerSheet: 1,
      copies: 1,
      collate: false,
      duplexMode: 'simplex',
      header: '',
      footer: '',
      pageSize: { width: p.larguraMm * 1000, height: heightMm * 1000 },
    },
    pageCss: `@page{size:${p.larguraMm}mm ${heightMm}mm;margin:0}`,
  };
}

// Preserve Electron's original technical reason, redacting dynamic identifiers,
// filesystem paths, long identifiers and bounded text. Never record a stack/HTML.
export function safeTechnicalText(input: unknown): TextoTecnicoSeguro {
  const original = typeof input === 'string' ? input : '';
  const texto = original
    .slice(0, 4096)
    .replace(/-----BEGIN[\s\S]*?-----END[^\n]*-----/g, '[segredo omitido]')
    .replace(/\bMENARSS-LICENSE[^\r\n]*/gi, '[licença omitida]')
    .replace(/(?:[A-Za-z]:[\\/]|\\\\)[^\r\n"<>]*/g, '[caminho omitido]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email omitido]')
    .replace(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, '[CPF omitido]')
    .replace(/R\$\s*[\d.,]+/g, '[valor omitido]')
    .replace(/\b(?:\d[ .-]?){11,}\b/g, '[identificador omitido]')
    .replace(/\b[A-Za-z0-9_+/=-]{40,}\b/g, '[token omitido]')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .slice(0, 512);
  return { texto, redigido: texto !== original };
}
