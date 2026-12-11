import type Database from 'better-sqlite3';
import { randomUUID, createHash } from 'node:crypto';
import { identifier, record, text } from '../catalog-validation';
import {
  type DiagnosticoImpressao,
  type PreferenciasImpressao,
  type PedidoPrevia,
  type PreviaComprovante,
  type RetornoImpressao,
  type EstadoImpressao,
  type ModoTesteImpressao,
  type TentativaImpressao,
  type EstrategiaPapel,
  type PapelDriver,
  PADRAO_IMPRESSAO,
} from '../../../shared/impressao';
import { PrintError, PrintingPreferences, preferences } from './preferences';
import {
  receiptHtml,
  receiptText,
  saleReceipt,
  testReceipt,
  alignmentReceipt,
  type Receipt,
} from './document';
import type { PrintBackend, RenderedPrint } from './backend';
import { minimalPrintHtml, printPlan, safeTechnicalText } from './diagnostic';
interface Prepared {
  input: PedidoPrevia;
  receipt: Receipt;
  digest: string;
  prefs: PreferenciasImpressao;
  created: number;
  used: boolean;
  paper: PapelDriver | null;
}
const digest = (s: string) => createHash('sha256').update(s).digest('hex');
const requestId = (v: unknown) => {
  const s = text(v, 'requisicaoId', 100);
  if (!/^[a-zA-Z0-9_-]{8,100}$/.test(s))
    throw new PrintError('VALIDATION', 'Identificador de impressão inválido.');
  return s;
};
export class PrintingController {
  private readonly store: PrintingPreferences;
  private busy = false;
  private readonly prepared = new Map<string, Prepared>();
  private readonly requests = new Map<
    string,
    { key: string; promise: Promise<RetornoImpressao> }
  >();
  private last: DiagnosticoImpressao;
  private readonly attempts: TentativaImpressao[] = [];
  private startAttempt(
    modo: TentativaImpressao['modo'],
    estrategiaPapel: EstrategiaPapel,
  ): TentativaImpressao {
    const trace: TentativaImpressao = {
      id: randomUUID(),
      modo,
      estrategiaPapel,
      inicio: this.clock().toISOString(),
      etapa: 'VALIDACAO',
      opcoes: null,
      htmlCarregado: false,
      readyState: null,
      carregandoAntesDeImprimir: null,
      renderizacaoConcluida: false,
      printChamado: false,
      callback: null,
      excecao: null,
      timeout: false,
      filaWindows: 'NAO_VERIFICADA',
    };
    this.attempts.push(trace);
    if (this.attempts.length > 12) this.attempts.shift();
    return trace;
  }
  private finishAttempt(trace: TentativaImpressao) {
    trace.fim = this.clock().toISOString();
    trace.codigo = this.last.codigo;
    if (trace.areaImpressao) {
      this.last.larguraMm = trace.areaImpressao.bobinaMm;
      this.last.areaUtilMm = trace.areaImpressao.utilMm;
    }
    if (['A', 'B', 'C', 'D'].includes(trace.modo)) {
      this.last.larguraMm =
        trace.modo === 'D' ? (trace.opcoes?.pageSize?.width ?? 58000) / 1000 : null;
      this.last.areaUtilMm = null;
    }
    this.last.tentativa = trace;
  }
  constructor(
    root: string,
    private readonly db: Database.Database,
    private readonly version: string,
    private readonly backend: PrintBackend,
    private readonly clock: () => Date = () => new Date(),
  ) {
    this.store = new PrintingPreferences(root);
    this.last = this.diag('INICIAL', 'AGUARDANDO');
  }
  private diag(
    fase: DiagnosticoImpressao['fase'],
    codigo: string,
    layout?: { heightMm: number },
    p?: PreferenciasImpressao,
    paper?: PapelDriver | null,
  ): DiagnosticoImpressao {
    const height = layout && p ? this.paperHeight(layout.heightMm, p, paper) : undefined;
    return {
      fase,
      codigo,
      instante: this.clock().toISOString(),
      larguraMm: p?.larguraMm ?? null,
      areaUtilMm: p?.larguraUtilMm ?? null,
      electron: this.backend.electron,
      plataforma: this.backend.platform,
      ...(layout && height
        ? {
            alturaConteudoMm: layout.heightMm,
            alturaPapelMm: height,
            paginasEstimadas: Math.ceil(layout.heightMm / height),
          }
        : {}),
    };
  }
  private paperHeight(h: number, p: PreferenciasImpressao, paper?: PapelDriver | null) {
    if (p.estrategiaPapel === 'PAPEL_PADRAO_DRIVER') return paper?.alturaMm ?? null;
    return p.altura === 'FIXA' ? p.alturaFixaMm : Math.max(30, Math.ceil(h + 2));
  }
  private async driverPaper(
    p: PreferenciasImpressao,
    required: boolean,
  ): Promise<PapelDriver | null> {
    if (p.estrategiaPapel !== 'PAPEL_PADRAO_DRIVER') return null;
    let paper: PapelDriver | null = null;
    try {
      if (p.dispositivo && (await this.backend.printers()).some((x) => x.nome === p.dispositivo))
        paper = await this.backend.paper(p.dispositivo);
    } catch (e) {
      if (required && e instanceof PrintError) throw e;
      /* An unavailable profile must not prevent reading the receipt. */
    }
    if (
      paper &&
      Number.isFinite(paper.larguraMm) &&
      Math.abs(paper.larguraMm - p.larguraMm) <= 1 &&
      Number.isFinite(paper.alturaMm) &&
      paper.alturaMm >= 30 &&
      paper.alturaMm <= 5000
    )
      return paper;
    if (required)
      throw new PrintError(
        'DRIVER_PAPER_UNKNOWN',
        'O papel padrão não corresponde à bobina selecionada ou não pôde ser verificado no Windows. Confira o driver e o formato da fila. Nenhuma página A4 foi solicitada como alternativa.',
      );
    return null;
  }
  private async exclusive<T>(fn: () => Promise<T>): Promise<T> {
    if (this.busy) throw new PrintError('BUSY', 'Aguarde a operação de impressão em andamento.');
    this.busy = true;
    try {
      return await fn();
    } finally {
      this.busy = false;
    }
  }
  async estado(): Promise<EstadoImpressao> {
    const saved = await this.store.read();
    try {
      return {
        ...saved,
        impressoras: await this.backend.printers(),
        ocupado: this.busy,
        diagnostico: this.last,
        tentativas: [...this.attempts],
      };
    } catch {
      return {
        ...saved,
        impressoras: [],
        aviso:
          saved.aviso ||
          'O Windows não forneceu a lista de impressoras. Atualize e confira o serviço de impressão.',
        ocupado: this.busy,
        diagnostico: this.last,
        tentativas: [...this.attempts],
      };
    }
  }
  async configurar(input: unknown) {
    return this.exclusive(async () => {
      const p = preferences(input);
      if (p.dispositivo && !(await this.backend.printers()).some((x) => x.nome === p.dispositivo))
        throw new PrintError(
          'PRINTER_UNAVAILABLE',
          'A impressora selecionada não está na lista do Windows. Atualize a lista.',
        );
      await this.store.save(p);
      this.prepared.clear();
      return p;
    });
  }
  private renderReceipt(receipt: Receipt, images: boolean, p: PreferenciasImpressao) {
    return this.renderHtml(receiptHtml(receipt, p.estrategiaPapel), images);
  }
  private async renderHtml(
    html: string,
    images: boolean,
    trace?: TentativaImpressao,
  ): Promise<RenderedPrint> {
    let expired = false,
      timer: ReturnType<typeof setTimeout> | undefined;
    const pending = this.backend.render(html, images, trace).then(async (r) => {
      if (expired) {
        await r.dispose();
        throw new PrintError('RENDER_TIMEOUT', 'Tempo de renderização excedido.');
      }
      return r;
    });
    try {
      return await Promise.race([
        pending,
        new Promise<never>((_r, reject) => {
          timer = setTimeout(() => {
            expired = true;
            if (trace) trace.timeout = true;
            reject(
              new PrintError(
                'RENDER_TIMEOUT',
                'A prévia não ficou pronta no prazo. Nenhum trabalho foi confirmado.',
              ),
            );
          }, 35000);
        }),
      ]);
    } catch (e) {
      const error =
        e instanceof PrintError
          ? e
          : new PrintError(
              'RENDER_FAILED',
              'Não foi possível renderizar o comprovante. A venda não foi alterada.',
            );
      this.last = this.diag('FALHA', error.code);
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }
  private async rendered(
    receipt: Receipt | string,
    images: boolean,
    fn: (r: RenderedPrint) => Promise<RetornoImpressao>,
    trace?: TentativaImpressao,
  ): Promise<RetornoImpressao> {
    let rendered: RenderedPrint | undefined, timer: ReturnType<typeof setTimeout> | undefined;
    const job = async () => {
      rendered = await this.renderHtml(
        typeof receipt === 'string' ? receipt : receiptHtml(receipt, trace?.estrategiaPapel),
        images,
        trace,
      );
      return await fn(rendered);
    };
    try {
      return await Promise.race([
        job(),
        new Promise<never>((_r, reject) => {
          timer = setTimeout(() => {
            if (trace) trace.timeout = true;
            reject(
              new PrintError(
                'PRINT_TIMEOUT',
                'A impressão não foi confirmada. Confira a fila antes de repetir.',
              ),
            );
          }, 90000);
        }),
      ]);
    } finally {
      clearTimeout(timer);
      await rendered?.dispose();
    }
  }
  async prever(input: unknown): Promise<PreviaComprovante> {
    return this.exclusive(async () => {
      const v = record(input, ['vendaId', 'segundaVia']);
      if (typeof v['segundaVia'] !== 'boolean')
        throw new PrintError('VALIDATION', 'Informe o tipo de via.');
      const data = { vendaId: identifier(v['vendaId']), segundaVia: v['segundaVia'] as boolean };
      const saved = await this.store.read();
      if (saved.aviso) throw new PrintError('PREFERENCES', saved.aviso);
      const now = this.clock().toISOString(),
        p = saved.preferencias,
        receipt = saleReceipt(this.db, this.version, data.vendaId, data.segundaVia, p, now);
      const paper = await this.driverPaper(p, false);
      let rendered: RenderedPrint | undefined;
      try {
        rendered = await this.renderReceipt(receipt, true, p);
        if (rendered.overflow)
          throw new PrintError(
            'PRINT_LAYOUT',
            'O conteúdo ultrapassou a largura térmica. Não foi impresso.',
          );
        const token = randomUUID(),
          created = this.clock().getTime();
        for (const [key, value] of this.prepared)
          if (created - value.created > 600000) this.prepared.delete(key);
        while (this.prepared.size >= 4) this.prepared.delete(this.prepared.keys().next().value!);
        this.prepared.set(token, {
          input: data,
          receipt,
          digest: digest(receipt.signature),
          prefs: p,
          created,
          used: false,
          paper,
        });
        this.last = this.diag('RENDERIZADO', 'PREVIA_PRONTA', rendered, p, paper);
        const height = this.paperHeight(rendered.heightMm, p, paper);
        return {
          larguraMm: p.larguraMm,
          larguraUtilMm: p.larguraUtilMm,
          estrategiaPapel: p.estrategiaPapel,
          papelDriver: paper,
          token,
          imagens: rendered.images,
          texto: receiptText(receipt),
          geradoEm: now,
          alturaConteudoMm: rendered.heightMm,
          alturaPapelMm: height,
          paginasEstimadas: height ? Math.ceil(rendered.heightMm / height) : null,
        };
      } finally {
        await rendered?.dispose();
      }
    });
  }
  private once(id: string, key: string, fn: () => Promise<RetornoImpressao>) {
    const old = this.requests.get(id);
    if (old) {
      if (old.key !== key)
        throw new PrintError('VALIDATION', 'Intenção de impressão utilizada com outro conteúdo.');
      return old.promise;
    }
    const promise = this.exclusive(fn);
    this.requests.set(id, { key, promise });
    while (this.requests.size > 32) this.requests.delete(this.requests.keys().next().value!);
    return promise;
  }
  async imprimir(input: unknown) {
    const v = record(input, ['token', 'requisicaoId']),
      token = text(v['token'], 'token', 100),
      id = requestId(v['requisicaoId']);
    return this.once(id, token, async () => {
      const prepared = this.prepared.get(token);
      if (!prepared || this.clock().getTime() - prepared.created > 600000)
        throw new PrintError('PREVIEW_EXPIRED', 'Atualize a prévia antes de imprimir.');
      if (prepared.used)
        throw new PrintError(
          'ALREADY_SENT',
          'Esta via já foi solicitada. Para outra tentativa, abra uma reimpressão explícita.',
        );
      const saved = await this.store.read();
      if (saved.aviso) throw new PrintError('PREFERENCES', saved.aviso);
      const current = saleReceipt(
        this.db,
        this.version,
        prepared.input.vendaId,
        prepared.input.segundaVia,
        saved.preferencias,
        this.clock().toISOString(),
      );
      if (digest(current.signature) !== prepared.digest)
        throw new PrintError(
          'PREVIEW_STALE',
          'A venda, o financeiro ou as preferências mudaram. Atualize a prévia.',
        );
      prepared.used = true;
      return this.send(prepared.receipt, prepared.prefs, prepared.paper);
    });
  }
  async testar(input: unknown) {
    const v = record(input, [
        'requisicaoId',
        'modo',
        'dispositivo',
        'comparouPadrao',
        'preferencias',
        'larguraMm',
      ]),
      id = requestId(v['requisicaoId']);
    if (v['modo'] === 'ALINHAMENTO') {
      if (
        v['dispositivo'] !== undefined ||
        v['comparouPadrao'] !== undefined ||
        v['larguraMm'] !== undefined
      )
        throw new PrintError('VALIDATION', 'Use somente as preferências no teste de alinhamento.');
      const p = preferences(v['preferencias']);
      return this.once(id, JSON.stringify(['ALINHAMENTO', p]), () =>
        this.send(alignmentReceipt(this.clock().toISOString(), p), p),
      );
    }
    if (v['preferencias'] !== undefined)
      throw new PrintError(
        'VALIDATION',
        'Preferências temporárias somente no teste de alinhamento.',
      );
    if (v['modo'] !== undefined) {
      if (!['A', 'B', 'C', 'D'].includes(v['modo'] as string))
        throw new PrintError('VALIDATION', 'Modo de diagnóstico inválido.');
      const mode = v['modo'] as ModoTesteImpressao;
      if (v['larguraMm'] !== undefined && ![58, 80].includes(v['larguraMm'] as number))
        throw new PrintError('VALIDATION', 'Selecione uma bobina de 58 ou 80 mm.');
      const width = (v['larguraMm'] ?? 58) as 58 | 80;
      const device = v['dispositivo'];
      if (
        (mode === 'A' && device !== undefined) ||
        (mode !== 'A' &&
          (typeof device !== 'string' ||
            !device.length ||
            device.length > 512 ||
            /[\u0000-\u001f\u007f]/.test(device)))
      )
        throw new PrintError(
          'VALIDATION',
          'Selecione o identificador exato da impressora para este modo.',
        );
      if (
        (mode === 'D' && v['comparouPadrao'] !== true) ||
        (mode !== 'D' && v['comparouPadrao'] !== undefined)
      )
        throw new PrintError('VALIDATION', 'Compare os modos com papel padrão antes do modo D.');
      return this.once(id, JSON.stringify(['DIAGNOSTICO', mode, device, width]), () =>
        this.sendMinimal(mode, device as string | undefined, width),
      );
    }
    if (
      v['dispositivo'] !== undefined ||
      v['comparouPadrao'] !== undefined ||
      v['larguraMm'] !== undefined
    )
      throw new PrintError('VALIDATION', 'Informe um modo de diagnóstico.');
    return this.once(id, 'TESTE', async () => {
      const saved = await this.store.read();
      if (saved.aviso) throw new PrintError('PREFERENCES', saved.aviso);
      return this.send(testReceipt(this.clock().toISOString()), saved.preferencias);
    });
  }
  private async sendMinimal(
    mode: ModoTesteImpressao,
    device?: string,
    width: 58 | 80 = 58,
  ): Promise<RetornoImpressao> {
    const trace = this.startAttempt(
      mode,
      mode === 'D' ? 'PAPEL_PERSONALIZADO' : 'PAPEL_PADRAO_DRIVER',
    );
    const p = { ...PADRAO_IMPRESSAO, dispositivo: device ?? null, larguraMm: width };
    try {
      // A intentionally delegates device choice to the native dialog; B–D never
      // use a silent default or an arbitrary renderer-provided device.
      if (mode !== 'A' && !(await this.backend.printers()).some((x) => x.nome === device))
        throw new PrintError(
          'PRINTER_UNAVAILABLE',
          'A impressora selecionada não está na lista do Windows.',
        );
      trace.opcoes = printPlan(p, 100, mode).options;
      return await this.rendered(
        minimalPrintHtml,
        false,
        async (r) => {
          const result = await r.print(p, 100, mode);
          return this.printResult(result, trace);
        },
        trace,
      );
    } catch (e) {
      return this.printFailure(e, trace);
    } finally {
      this.finishAttempt(trace);
    }
  }
  private printResult(
    result: { success: boolean; reason: string },
    trace: TentativaImpressao,
    layout?: RenderedPrint,
    p?: PreferenciasImpressao,
    paper?: PapelDriver | null,
  ): RetornoImpressao {
    trace.callback ??= { success: result.success, failureReason: safeTechnicalText(result.reason) };
    const status = result.success
      ? 'ACEITO'
      : /cancel/i.test(result.reason)
        ? 'CANCELADO'
        : 'FALHA';
    const code = result.success
      ? 'WINDOWS_ACCEPTED'
      : status === 'CANCELADO'
        ? 'WINDOWS_CANCELED'
        : /settings/i.test(result.reason)
          ? 'INVALID_PRINTER_SETTINGS'
          : 'PRINT_FAILED';
    this.last = this.diag(status, code, layout, p, paper);
    this.last.tentativa = trace;
    return {
      situacao: status,
      mensagem: result.success
        ? 'Trabalho aceito pelo subsistema de impressão. Confira o papel; este retorno não confirma impressão física.'
        : status === 'CANCELADO'
          ? 'Impressão cancelada. A venda permanece como estava.'
          : 'O Windows informou falha. Consulte o callback no diagnóstico e confira driver, papel e fila. A venda não foi alterada.',
      diagnostico: this.last,
    };
  }
  private printFailure(e: unknown, trace: TentativaImpressao): RetornoImpressao {
    const error =
      e instanceof PrintError
        ? e
        : new PrintError(
            'PRINT_FAILED',
            'Não foi possível enviar a impressão. Confira a fila e a configuração do driver.',
          );
    trace.excecao ??= safeTechnicalText(e instanceof Error ? e.message : 'Exceção sem mensagem.');
    trace.timeout ||= error.code.endsWith('TIMEOUT');
    const status =
      trace.timeout && error.code !== 'DRIVER_PAPER_TIMEOUT' ? 'INDETERMINADO' : 'FALHA';
    this.last = this.diag(status, error.code);
    this.last.tentativa = trace;
    return { situacao: status, mensagem: error.message, diagnostico: this.last };
  }
  private async send(
    receipt: Receipt,
    p: PreferenciasImpressao,
    expectedPaper?: PapelDriver | null,
  ): Promise<RetornoImpressao> {
    const trace = this.startAttempt(
      receipt.signature === 'TESTE'
        ? 'TESTE'
        : receipt.signature === 'ALINHAMENTO'
          ? 'ALINHAMENTO'
          : 'COMPROVANTE',
      p.estrategiaPapel,
    );
    trace.areaImpressao = {
      bobinaMm: p.larguraMm,
      utilMm: p.larguraUtilMm,
      margemEsquerdaMm: p.margemEsquerdaMm,
      deslocamentoMm: p.deslocamentoMm,
    };
    try {
      if (!p.dispositivo)
        throw new PrintError('PRINTER_REQUIRED', 'Configure uma impressora antes de imprimir.');
      const printer = (await this.backend.printers()).find((x) => x.nome === p.dispositivo);
      if (!printer)
        throw new PrintError(
          'PRINTER_UNAVAILABLE',
          'A impressora configurada está ausente. Nenhuma outra foi selecionada.',
        );
      if (
        this.backend.platform === 'win32' &&
        printer.status !== null &&
        printer.status & (0x80 | 0x2 | 0x8 | 0x10 | 0x20 | 0x40 | 0x800 | 0x1000)
      )
        throw new PrintError(
          'PRINTER_STATUS',
          'O Windows sinaliza erro, indisponibilidade ou falta de papel. Confira a impressora e a fila.',
        );
      const paper = await this.driverPaper(p, true);
      if (paper) trace.papelDriver = paper;
      if (
        p.estrategiaPapel === 'PAPEL_PADRAO_DRIVER' &&
        expectedPaper !== undefined &&
        JSON.stringify(paper) !== JSON.stringify(expectedPaper)
      )
        throw new PrintError(
          'PREVIEW_STALE',
          'O formato padrão do driver mudou. Atualize a prévia antes de imprimir.',
        );
      return await this.rendered(
        { ...receipt, layout: p },
        false,
        async (r) => {
          if (r.overflow)
            throw new PrintError('PRINT_LAYOUT', 'O conteúdo ultrapassou a área útil.');
          const height = this.paperHeight(r.heightMm, p, paper)!;
          if (
            (p.estrategiaPapel === 'PAPEL_PERSONALIZADO' && height > 2000) ||
            Math.ceil(r.heightMm / height) > 100
          )
            throw new PrintError(
              'PRINT_LIMIT',
              'Comprovante longo demais para este tamanho. Configure altura fixa para paginação ou consulte as exportações.',
            );
          trace.opcoes = printPlan(p, height).options;
          const result = await r.print(p, height);
          return this.printResult(result, trace, r, p, paper);
        },
        trace,
      );
    } catch (e) {
      return this.printFailure(e, trace);
    } finally {
      this.finishAttempt(trace);
    }
  }
}
