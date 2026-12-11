import { lstat, readFile, mkdir, open, rename, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { record, integer } from '../catalog-validation';
import { PADRAO_IMPRESSAO, type PreferenciasImpressao } from '../../../shared/impressao';
export class PrintError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}
export function preferences(input: unknown): PreferenciasImpressao {
  const v = record(input, [
    'estrategiaPapel',
    'dispositivo',
    'larguraMm',
    'larguraUtilMm',
    'margemEsquerdaMm',
    'deslocamentoMm',
    'exibirLogo',
    'estabelecimento',
    'mensagemFinal',
    'aposConfirmacao',
    'altura',
    'alturaFixaMm',
    'dialogoWindows',
  ]);
  if (
    (v['estrategiaPapel'] !== undefined &&
      !['PAPEL_PADRAO_DRIVER', 'PAPEL_PERSONALIZADO'].includes(v['estrategiaPapel'] as string)) ||
    ![58, 80].includes(v['larguraMm'] as number) ||
    (v['exibirLogo'] !== undefined && typeof v['exibirLogo'] !== 'boolean') ||
    !['OFERECER', 'AUTOMATICA', 'NAO'].includes(v['aposConfirmacao'] as string) ||
    !['CONTEUDO', 'FIXA'].includes(v['altura'] as string) ||
    typeof v['dialogoWindows'] !== 'boolean'
  )
    throw new PrintError('VALIDATION', 'Confira as preferências de impressão.');
  const string = (key: string, max: number) => {
    if (
      typeof v[key] !== 'string' ||
      (v[key] as string).length > max ||
      /[\u0000-\u0008\u000b-\u001f\u007f]/.test(v[key] as string)
    )
      throw new PrintError('VALIDATION', 'Texto de impressão inválido.');
    return (v[key] as string).trim().normalize('NFC');
  };
  const device = v['dispositivo'];
  if (
    device !== null &&
    (typeof device !== 'string' ||
      device.length === 0 ||
      device.length > 512 ||
      /[\u0000-\u001f\u007f]/.test(device))
  )
    throw new PrintError('VALIDATION', 'Identificador de impressora inválido.');
  const p: PreferenciasImpressao = {
    estrategiaPapel: (v['estrategiaPapel'] ??
      'PAPEL_PERSONALIZADO') as PreferenciasImpressao['estrategiaPapel'],
    dispositivo: device as string | null,
    larguraMm: v['larguraMm'] as 58 | 80,
    larguraUtilMm: (v['larguraUtilMm'] ?? (v['larguraMm'] === 80 ? 68 : 42)) as number,
    margemEsquerdaMm: (v['margemEsquerdaMm'] ?? (v['larguraMm'] === 80 ? 2 : 1)) as number,
    deslocamentoMm: (v['deslocamentoMm'] ?? 0) as number,
    exibirLogo: (v['exibirLogo'] ?? true) as boolean,
    estabelecimento: string('estabelecimento', 120),
    mensagemFinal: string('mensagemFinal', 240),
    aposConfirmacao: v['aposConfirmacao'] as PreferenciasImpressao['aposConfirmacao'],
    altura: v['altura'] as PreferenciasImpressao['altura'],
    alturaFixaMm: integer(v['alturaFixaMm'], 'alturaFixaMm', 30, 500),
    dialogoWindows: v['dialogoWindows'] as boolean,
  };
  const measure = (n: number, min: number, max: number) =>
    typeof n === 'number' &&
    Number.isFinite(n) &&
    n >= min &&
    n <= max &&
    Math.abs(n * 10 - Math.round(n * 10)) < 0.000001;
  const left = p.margemEsquerdaMm + p.deslocamentoMm;
  if (
    !measure(p.larguraUtilMm, 34, p.larguraMm - 4) ||
    !measure(p.margemEsquerdaMm, 0.5, 15) ||
    !measure(p.deslocamentoMm, -3, 3) ||
    left < 0.5 ||
    left + p.larguraUtilMm > p.larguraMm - 1
  )
    throw new PrintError(
      'VALIDATION',
      'Área útil, margem e deslocamento devem caber na bobina, sem ultrapassar as bordas.',
    );
  if (p.aposConfirmacao === 'AUTOMATICA' && (!p.dispositivo || p.dialogoWindows))
    throw new PrintError(
      'VALIDATION',
      'Impressão automática exige dispositivo selecionado e envio direto, sem diálogo.',
    );
  return p;
}
export class PrintingPreferences {
  readonly directory: string;
  readonly file: string;
  constructor(root: string) {
    this.directory = join(root, 'impressao');
    this.file = join(this.directory, 'preferencias.json');
  }
  private async safe() {
    await mkdir(this.directory, { recursive: true });
    const d = await lstat(this.directory);
    if (!d.isDirectory() || d.isSymbolicLink())
      throw new PrintError('PREFERENCES', 'Pasta de impressão indisponível.');
    try {
      const f = await lstat(this.file);
      if (!f.isFile() || f.isSymbolicLink() || f.size > 16384) throw Error('unsafe');
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'ENOENT')
        throw new PrintError('PREFERENCES', 'Preferências de impressão indisponíveis.');
    }
  }
  async read(): Promise<{
    preferencias: PreferenciasImpressao;
    aviso: string;
    avisoEstrategia: string;
  }> {
    try {
      await this.safe();
      const raw = JSON.parse(await readFile(this.file, 'utf8'));
      return {
        preferencias: preferences(raw),
        aviso: '',
        avisoEstrategia: [
          raw.estrategiaPapel === undefined
            ? 'Preferências anteriores preservadas em papel personalizado, inclusive diálogo e impressão após a venda.'
            : '',
          raw.larguraUtilMm === undefined
            ? 'Novo layout: área útil conservadora e logo MENARSS habilitada. Confira a calibração antes de imprimir; impressora e comportamento anteriores foram preservados. As novas opções só serão gravadas ao salvar.'
            : '',
        ]
          .filter(Boolean)
          .join(' '),
      };
    } catch (e) {
      return {
        preferencias: { ...PADRAO_IMPRESSAO },
        avisoEstrategia: '',
        aviso:
          (e as NodeJS.ErrnoException).code === 'ENOENT'
            ? ''
            : 'Não foi possível ler as preferências de impressão. Confira e salve explicitamente para substituí-las.',
      };
    }
  }
  async save(input: PreferenciasImpressao) {
    await this.safe();
    const pending = join(this.directory, randomUUID() + '.tmp');
    let handle: Awaited<ReturnType<typeof open>> | undefined;
    try {
      handle = await open(pending, 'wx', 0o600);
      await handle.writeFile(JSON.stringify(input) + '\n');
      await handle.sync();
      await handle.close();
      handle = undefined;
      await rename(pending, this.file);
    } catch {
      throw new PrintError('PREFERENCES', 'Não foi possível salvar as preferências de impressão.');
    } finally {
      await handle?.close().catch(() => undefined);
      await unlink(pending).catch(() => undefined);
    }
  }
}
