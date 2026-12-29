import { PaymentPicker } from '../../shared/ui/payment-picker';
import { Modal } from '../../shared/ui/modal';
import { instantLabel } from '../dashboard/presentation';
import { dateForDisplay as civil } from '../../shared/ui/date-presentation';
import { DateField } from '../../shared/ui/date-field';
import { Combo } from '../../shared/ui/combo';
import { Panel } from '../../shared/ui/panel';
import { ThermalReceipt } from '../../shared/ui/thermal-receipt';
import { Photo } from '../perfumes/photo';
import {
  Component,
  HostListener,
  OnInit,
  OnDestroy,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CorrecoesService } from '../../core/correcoes.service';
import type { ContextoVendaConsulta } from '../../../../shared/correcoes-ipc';
import { VendasService, IntencaoVenda } from '../../core/vendas.service';
import { EstoqueService } from '../../core/estoque.service';
import { ClientesService } from '../../core/cadastros/clientes.service';
import { ProdutosService } from '../../core/cadastros/produtos.service';
import { FormasPagamentoService } from '../../core/cadastros/formas-pagamento.service';
import type { Pessoa, Produto, Referencia } from '../../../../shared/catalogos';
import type { Venda, DadosRascunhoVenda } from '../../../../shared/vendas-ipc';
import type { RevisaoVenda } from '../../../../shared/vendas-ipc';
import type { DadosConfirmacao as DadosConfirmacaoVenda } from '../../../../shared/comercial';
type DadosDescarteVenda = { id: number; versaoEsperada: number };
type DetalheVenda = Venda;
import type { Desconto, PagamentoConfirmacao } from '../../../../shared/comercial';
import { decimalInteger, decimalText } from '../../../../shared/perfume-values';
import { Button } from '../../shared/ui/button';
import { StatusBadge } from '../../shared/ui/status-badge';
import { Field } from '../../shared/ui/field';
import { Confirm } from '../../shared/ui/confirm';
import { FormasPagamento } from '../compras/formas';
import { reais, hojeLocal } from '../estoque/format';
import { BarcodeReadQueue } from '../../shared/barcode-read-queue';
import type { PreviaRascunhoVenda } from '../../../../shared/vendas-ipc';

interface ItemInput {
  unidade?: string;
  produtoId: number;
  nome: string;
  quantidade: string;
  unitario: string;
  descontoTipo: 'CENTAVOS' | 'PONTOS_BASE';
  desconto: string;
  motivo: string;
}
interface PaymentInput {
  nome?: string;
  id: number;
  valor: string;
}
@Component({
  selector: 'mnr-venda-editor',
  imports: [
    PaymentPicker,
    Modal,
    DateField,
    Combo,
    Photo,
    Panel,
    Button,
    Field,
    Confirm,
    FormasPagamento,
    RouterLink,
    StatusBadge,
    ThermalReceipt,
  ],
  templateUrl: './editor.html',
  styleUrl: './vendas.scss',
})
export class VendaEditor implements OnInit, OnDestroy {
  readonly instant = instantLabel;
  readonly civil = civil;
  readonly printReceipt = viewChild(ThermalReceipt);
  private readonly service = inject(VendasService);
  get podeDevolver() {
    return (
      this.correctionContext()?.vendaEstado === 'CONFIRMADO' &&
      this.correctionContext()!.itens.some((i) => i.quantidadeDisponivel > 0)
    );
  }
  private readonly correctionsService = inject(CorrecoesService);
  readonly correctionContext = signal<ContextoVendaConsulta | null>(null);
  private readonly stock = inject(EstoqueService);
  readonly saldos = signal<Record<number, number>>({});
  private readonly clients = inject(ClientesService);
  private readonly products = inject(ProdutosService);
  private readonly forms = inject(FormasPagamentoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly doc = signal<Venda | DetalheVenda | null>(null);
  readonly reviewed = signal<RevisaoVenda | null>(null);
  readonly costReasonRequired = signal(false);
  private divideAfterReason = false;
  resumeReviewAfterReason() {
    this.costReasonRequired.set(false);
    void this.review(this.divideAfterReason);
  }
  modalidade: 'A_VISTA' | 'A_PRAZO' = 'A_VISTA';
  entrada = false;
  readonly paymentTransition = signal<{ mode?: 'A_VISTA' | 'A_PRAZO'; entry?: boolean } | null>(
    null,
  );
  readonly parcelas = signal<{ valor: string; vencimento: string }[]>([]);
  addParcela() {
    if (this.locked) return;
    this.parcelas.update((p) => [...p, { valor: '', vencimento: hojeLocal() }]);
    this.financialTouch();
  }
  parcelaChange(n: number, key: 'valor' | 'vencimento', value: string) {
    if (this.locked) return;
    this.parcelas.update((p) => p.map((v, i) => (i === n ? { ...v, [key]: value } : v)));
    this.financialTouch();
  }
  removeParcela(n: number) {
    if (this.locked) return;
    this.parcelas.update((p) => p.filter((_, i) => i !== n));
    this.financialTouch();
  }
  readonly loading = signal(false);
  readonly busy = signal(false);
  readonly uncertain = signal(false);
  readonly blocked = signal(false);
  readonly stale = signal(false);
  readonly dirty = signal(false);
  readonly message = signal('');
  readonly financialErrors = signal<Record<string, string>>({});
  readonly readError = signal('');
  readonly operationId = signal('');
  readonly items = signal<ItemInput[]>([]);
  readonly payments = signal<PaymentInput[]>([]);
  readonly clientOptions = signal<Pessoa[]>([]);
  readonly productOptions = signal<Produto[]>([]);
  readonly formOptions = signal<Referencia[]>([]);
  readonly clientSearch = signal('');
  readonly productSearch = signal('');
  readonly formSearch = signal('');
  readonly clientMore = signal(false);
  readonly productMore = signal(false);
  readonly scanPending = signal(0);
  readonly scanMessage = signal('');
  readonly scanErrors = signal<string[]>([]);
  readonly scanErrorCount = signal(0);
  readonly preview = signal<PreviaRascunhoVenda | null>(null);
  readonly previewLoading = signal(false);
  readonly previewError = signal('');
  private productTimer?: ReturnType<typeof setTimeout>;
  private previewTimer?: ReturnType<typeof setTimeout>;
  private previewSequence = 0;
  private productQuery = '';
  private readonly reader = new BarcodeReadQueue(
    (code) => this.readProduct(code),
    (count) => this.scanPending.set(count),
    (code) => this.scanFailure(code, 'Não foi possível concluir a leitura. Leia novamente.'),
  );
  readonly formMore = signal(false);
  readonly managing = signal(false);
  readonly formPending = signal(false);
  readonly confirmation = signal<'confirm' | 'discard' | 'leave' | null>(null);
  readonly description = signal('');
  cliente = '';
  data = hojeLocal();
  desconto = '0,00';
  descontoTipo: 'CENTAVOS' | 'PONTOS_BASE' = 'CENTAVOS';
  observacoes = '';
  readonly reais = reais;
  private intention?:
    | IntencaoVenda<DadosRascunhoVenda>
    | IntencaoVenda<DadosConfirmacaoVenda & { revisao: string }>
    | IntencaoVenda<DadosDescarteVenda>;
  private action: 'save' | 'confirm' | 'discard' = 'save';
  private reviewFingerprint = '';
  private savedCommercial = '';
  private destroyed = false;
  private sequence = 0;
  private optionSequences = { client: 0, product: 0, form: 0 };
  private offsets = { client: 0, product: 0, form: 0 };
  private leaveResolver?: (value: boolean) => void;
  get locked() {
    return (
      this.busy() || this.loading() || this.uncertain() || this.blocked() || this.formPending()
    );
  }
  get editable() {
    return !this.doc() || this.doc()!.estado === 'RASCUNHO';
  }
  get historicPayments() {
    const d = this.doc();
    return d && 'pagamentos' in d ? d.pagamentos : [];
  }
  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) void this.load(Number(id));
    else {
      void this.options('client');
      void this.options('product');
      void this.options('form');
    }
  }
  ngOnDestroy() {
    this.destroyed = true;
    this.reader.close();
    clearTimeout(this.productTimer);
    clearTimeout(this.previewTimer);
    ++this.previewSequence;
    ++this.sequence;
    this.leaveResolver?.(false);
  }
  touch() {
    if (this.locked) return;
    try {
      this.dirty.set(this.commercialFingerprint() !== this.savedCommercial);
    } catch {
      this.dirty.set(true);
    }
    this.invalidate();
    this.schedulePreview();
  }
  financialTouch() {
    if (this.locked) return;
    this.message.set('');
    this.invalidate();
  }
  changeMode(value: 'A_VISTA' | 'A_PRAZO') {
    if (this.locked || value === this.modalidade) return;
    if (this.payments().length || this.parcelas().length) {
      this.paymentTransition.set({ mode: value });
      return;
    }
    this.applyMode(value);
  }
  private applyMode(value: 'A_VISTA' | 'A_PRAZO') {
    this.modalidade = value;
    this.entrada = false;
    this.payments.set([]);
    this.parcelas.set([]);
    this.financialTouch();
  }
  changeEntry(value: boolean) {
    if (this.locked) return;
    if (!value && this.payments().length) {
      this.paymentTransition.set({ entry: value });
      return;
    }
    this.entrada = value;
    if (!value) this.payments.set([]);
    this.financialTouch();
  }
  confirmPaymentTransition() {
    if (this.locked) return;
    const transition = this.paymentTransition();
    this.paymentTransition.set(null);
    if (!transition) return;
    if (transition.mode) this.applyMode(transition.mode);
    else {
      this.entrada = false;
      this.payments.set([]);
      this.financialTouch();
    }
  }
  private commercialFingerprint() {
    const data = this.draft();
    delete data.id;
    delete data.versaoEsperada;
    delete data.modalidadeVenda;
    return JSON.stringify(data);
  }
  get confirmationReason() {
    return `Confirmação da venda ${this.doc()?.numero}, versão ${this.doc()?.versao}, após revisão explícita do plano financeiro.`;
  }
  invalidate() {
    this.financialErrors.set({});
    this.reviewed.set(null);
    this.reviewFingerprint = '';
    if (this.confirmation() !== 'leave') this.confirmation.set(null);
  }
  private fingerprint() {
    return JSON.stringify({
      modalidade: this.modalidade,
      entrada: this.entrada,
      parcelas: this.parcelas(),
      cliente: this.cliente,
      data: this.data,
      desconto: this.desconto,
      descontoTipo: this.descontoTipo,
      observacoes: this.observacoes,
      motivo: this.doc() ? 'Atualização de rascunho de venda' : 'Criação de rascunho de venda',
      items: this.items(),
      payments: this.payments(),
    });
  }
  async options(kind: 'client' | 'product' | 'form', more = false, productQuery?: string) {
    if (kind === 'product' && !more) this.productQuery = productQuery ?? this.productSearch();
    const seq = ++this.optionSequences[kind],
      offset = more ? this.offsets[kind] + 25 : 0;
    const query = {
      busca:
        kind === 'client'
          ? this.clientSearch()
          : kind === 'product'
            ? this.productQuery
            : this.formSearch(),
      ativo: true,
      limite: 26,
      deslocamento: offset,
    };
    const r =
      kind === 'client'
        ? await this.clients.listar(query)
        : kind === 'product'
          ? await this.products.listar(query)
          : await this.forms.listar(query);
    if (this.destroyed || seq !== this.optionSequences[kind]) return;
    if (!r.ok) {
      this.message.set(r.error.message);
      return;
    }
    this.offsets[kind] = offset;
    if (kind === 'client') {
      this.clientOptions.set([
        ...(more ? this.clientOptions() : []),
        ...(r.data.slice(0, 25) as Pessoa[]),
      ]);
      this.clientMore.set(r.data.length > 25);
    }
    if (kind === 'product') {
      this.productOptions.set([
        ...(more ? this.productOptions() : []),
        ...(r.data.slice(0, 25) as Produto[]),
      ]);
      this.productMore.set(r.data.length > 25);
    }
    if (kind === 'form') {
      this.formOptions.set([...(more ? this.formOptions() : []), ...r.data.slice(0, 25)]);
      this.formMore.set(r.data.length > 25);
      if (r.data.length > 25) await this.options('form', true);
    }
  }
  private adopt(d: Venda, preserve = false) {
    clearTimeout(this.previewTimer);
    ++this.previewSequence;
    this.previewLoading.set(false);
    this.previewError.set('');
    this.preview.set(
      d.itens.length
        ? {
            subtotalCentavos: d.subtotalCentavos,
            descontoItensCentavos: d.descontoItensCentavos,
            descontoGlobalCentavos: d.descontoGlobalCentavos,
            totalCentavos: d.totalCentavos,
          }
        : null,
    );
    this.correctionContext.set(null);
    if (d.estado === 'CONFIRMADO')
      void this.correctionsService
        .consultar((api) => api.obterContextoVenda(d.id))
        .then((r) => {
          if (!this.destroyed && this.doc()?.id === d.id && r.ok)
            this.correctionContext.set(r.data);
        });
    const pending = preserve
      ? {
          cliente: this.cliente,
          data: this.data,
          modalidade: this.modalidade,
          desconto: this.desconto,
          descontoTipo: this.descontoTipo,
          observacoes: this.observacoes,
        }
      : undefined;
    const pendingItems = this.items();
    this.doc.set(d);
    this.cliente = String(d.clienteId ?? '');
    this.data = d.dataComercial;
    this.modalidade = d.modalidadeVenda ?? 'A_VISTA';
    this.desconto = decimalText(d.descontoGlobalCentavos, 2);
    this.descontoTipo = 'CENTAVOS';
    this.observacoes = d.observacoes ?? '';
    this.items.set(
      d.itens.map((i) => ({
        produtoId: i.produtoId,
        unidade: i.unidadeHistorica ?? 'UN',
        nome: (i.descricaoHistorica ?? 'Produto') + ' · ' + (i.unidadeHistorica ?? 'UN'),
        quantidade: String(i.quantidade),
        unitario: decimalText(i.valorUnitarioCentavos, 2),
        descontoTipo: 'CENTAVOS',
        desconto: decimalText(i.descontoItemCentavos, 2),
        motivo: i.motivo ?? '',
      })),
    );
    this.savedCommercial = this.commercialFingerprint();
    this.dirty.set(false);
    if (pending) {
      Object.assign(this, pending);
      this.items.set(pendingItems);
      this.touch();
    }
  }
  async load(id = this.doc()?.id ?? Number(this.route.snapshot.paramMap.get('id'))) {
    if (this.locked || this.scanPending()) return;
    if (this.dirty() && !this.stale()) {
      this.message.set('Salve o preenchimento ou saia da edição antes de recarregar.');
      return;
    }
    const seq = ++this.sequence;
    this.loading.set(true);
    this.readError.set('');
    this.invalidate();
    const r = await this.service.obter(id);
    if (this.destroyed || seq !== this.sequence) return;
    this.loading.set(false);
    if (!r.ok) {
      this.readError.set(r.error.message);
      return;
    }
    if (this.stale() && this.dirty()) {
      if (r.data.estado !== 'RASCUNHO') {
        this.adopt(r.data);
        this.dirty.set(false);
        this.payments.set([]);
      } else {
        this.adopt(r.data, true);
        this.message.set(
          this.dirty()
            ? 'Versão atual consultada. Seu preenchimento foi preservado; confira e salve para revisar novamente.'
            : 'Versão atual consultada. Dados comerciais já salvos; revise novamente.',
        );
      }
    } else this.adopt(r.data);
    this.stale.set(false);
    if (this.editable) {
      await Promise.all([this.options('client'), this.options('product'), this.options('form')]);
    }
  }
  addProduct(raw: string) {
    if (this.locked || !raw) return;
    const p = this.productOptions().find((p) => p.id === Number(raw));
    if (!p) return;
    void this.stock.obter(p.id).then((r) => {
      if (!this.destroyed && r.ok) this.saldos.update((s) => ({ ...s, [p.id]: r.data.quantidade }));
    });
    if (this.items().some((i) => i.produtoId === p.id)) {
      this.message.set('Produto já incluído. Edite sua quantidade.');
      return;
    }
    this.appendProduct(p);
  }
  private newItem(p: Produto): ItemInput {
    return {
      produtoId: p.id,
      unidade: p.unidadeComercial,
      nome: `${p.nome} · ${p.sku}`,
      quantidade: '1',
      unitario: decimalText(p.precoVendaCentavos, 2),
      descontoTipo: 'CENTAVOS',
      desconto: '0,00',
      motivo: '',
    };
  }
  private appendProduct(p: Produto) {
    this.items.update((items) => [...items, this.newItem(p)]);
    this.touch();
  }
  searchProducts(value: string) {
    this.productSearch.set(value);
    ++this.optionSequences.product;
    clearTimeout(this.productTimer);
    this.productTimer = setTimeout(() => void this.options('product'), 300);
  }
  readProductCode(event: Event) {
    if (!(event instanceof KeyboardEvent)) return;
    event.preventDefault();
    event.stopPropagation();
    const control = event.target as HTMLInputElement;
    if (
      event.repeat ||
      event.isComposing ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      control.id !== 'venda-produto-busca' ||
      control.ownerDocument.activeElement !== control ||
      !this.canRead()
    )
      return;
    const code = control.value.trim().normalize('NFC');
    if (!code) return;
    clearTimeout(this.productTimer);
    ++this.optionSequences.product;
    if (!this.reader.enqueue(code)) {
      this.scanFailure(
        code,
        'Fila de leitura cheia. Aguarde e pressione Enter novamente; o código permanece no campo.',
      );
      return;
    }
    this.productSearch.set('');
    control.value = '';
  }
  private canRead() {
    return (
      !this.destroyed &&
      this.editable &&
      !this.locked &&
      !this.stale() &&
      !this.readError() &&
      !this.confirmation() &&
      !this.managing() &&
      !this.costReasonRequired() &&
      !this.paymentTransition() &&
      !document.querySelector('dialog[open]')
    );
  }
  private scanFailure(code: string, message: string) {
    if (this.destroyed) return;
    this.scanErrorCount.update((n) => n + 1);
    this.scanErrors.update((errors) => [...errors, `${code}: ${message}`].slice(-20));
  }
  clearScanErrors() {
    this.scanErrors.set([]);
    this.scanErrorCount.set(0);
  }
  private async readProduct(code: string) {
    if (!this.canRead()) {
      this.scanFailure(
        code,
        'A venda não está disponível para inclusão. Confira o estado e leia novamente.',
      );
      return;
    }
    if (code.length <= 4 || code.length > 128) {
      await this.options('product', false, code);
      this.scanMessage.set('Pesquisa pronta. Selecione o produto explicitamente na lista.');
      return;
    }
    const found = await this.products.listar({ codigoBarrasExato: code, limite: 2 });
    if (this.destroyed) return;
    if (!found.ok) {
      this.scanFailure(code, found.error.message);
      return;
    }
    const matches = found.data.filter((p) => p.codigoBarras === code);
    if (matches.length !== 1) {
      await this.options('product', false, code);
      if (this.destroyed) return;
      if (matches.length)
        this.scanMessage.set('Código ambíguo. Selecione o produto explicitamente na lista.');
      else this.scanFailure(code, 'Produto não encontrado para este código.');
      return;
    }
    const p = matches[0];
    if (!p.ativo) {
      this.scanFailure(code, 'Produto inativo.');
      return;
    }
    const balance = await this.stock.obter(p.id);
    if (this.destroyed) return;
    if (!balance.ok) {
      this.scanFailure(code, balance.error.message);
      return;
    }
    if (!balance.data.ativo) {
      this.scanFailure(code, 'Produto inativo.');
      return;
    }
    this.saldos.update((s) => ({ ...s, [p.id]: balance.data.quantidade }));
    for (let attempt = 0; attempt < 3; attempt++) {
      if (!this.canRead()) break;
      const existing = this.items().find((i) => i.produtoId === p.id);
      const current = existing ? decimalInteger(existing.quantidade, 0, 1, 1_000_000_000) : 0;
      if (current === null || current >= 1_000_000_000) {
        this.scanFailure(code, 'Confira a quantidade do item antes de continuar.');
        return;
      }
      const quantity = current + 1;
      if (quantity > balance.data.quantidade) {
        this.scanFailure(code, 'Estoque insuficiente para mais uma unidade.');
        return;
      }
      const fingerprint = this.fingerprint();
      const candidate = existing
        ? this.items().map((i) =>
            i.produtoId === p.id ? { ...i, quantidade: String(quantity) } : i,
          )
        : [...this.items(), this.newItem(p)];
      let input: DadosRascunhoVenda;
      try {
        input = this.draft(candidate);
      } catch (error) {
        this.scanFailure(code, (error as Error).message);
        return;
      }
      const total = await this.service.preverRascunho(input);
      if (this.destroyed) return;
      if (!this.canRead()) break;
      if (fingerprint !== this.fingerprint()) continue;
      if (!total.ok) {
        this.scanFailure(code, total.error.message);
        return;
      }
      // Same local item model and official draft builder used by manual selection.
      if (existing) this.items.set(candidate);
      else this.appendProduct(p);
      if (existing) this.touch();
      clearTimeout(this.previewTimer);
      ++this.previewSequence;
      this.previewLoading.set(false);
      this.previewError.set('');
      this.preview.set(total.data);
      this.scanMessage.set(
        `${p.nome}: ${quantity} ${quantity === 1 ? 'unidade' : 'unidades'} no preenchimento.`,
      );
      return;
    }
    this.scanFailure(
      code,
      'A venda mudou durante a consulta. Confira o preenchimento e leia novamente.',
    );
  }
  private schedulePreview() {
    clearTimeout(this.previewTimer);
    const sequence = ++this.previewSequence;
    this.preview.set(null);
    this.previewError.set('');
    this.previewLoading.set(this.items().length > 0);
    this.previewTimer = setTimeout(() => void this.refreshPreview(sequence), 150);
  }
  private async refreshPreview(sequence: number) {
    if (this.destroyed || !this.editable || !this.items().length) {
      this.previewLoading.set(false);
      return;
    }
    try {
      const result = await this.service.preverRascunho(this.draft());
      if (this.destroyed || sequence !== this.previewSequence) return;
      this.previewLoading.set(false);
      if (result.ok) this.preview.set(result.data);
      else this.previewError.set(result.error.message);
    } catch (error) {
      if (sequence !== this.previewSequence) return;
      this.previewLoading.set(false);
      this.previewError.set((error as Error).message);
    }
  }
  itemChange(index: number, key: keyof Omit<ItemInput, 'produtoId' | 'nome'>, value: string) {
    if (this.locked) return;
    this.items.update((items) => items.map((i, n) => (n === index ? { ...i, [key]: value } : i)));
    this.touch();
  }
  remove(index: number) {
    if (!this.locked) {
      this.items.update((items) => items.filter((_, n) => n !== index));
      this.touch();
    }
  }
  pickPayment(index: number, ref?: Referencia) {
    if (this.locked) return;
    if (index === this.payments().length) {
      if (!ref) return;
      this.addPayment();
    }
    this.paymentChange(index, 'id', String(ref?.id ?? 0));
    this.payments.update((rows) =>
      rows.map((row, i) => (i === index ? { ...row, nome: ref?.nome } : row)),
    );
  }
  addPayment() {
    if (!this.locked) {
      this.payments.update((p) => [...p, { id: 0, valor: '' }]);
      this.financialTouch();
    }
  }
  paymentChange(index: number, key: 'id' | 'valor', value: string) {
    if (this.locked) return;
    this.payments.update((p) =>
      p.map((v, n) => (n === index ? { ...v, [key]: key === 'id' ? Number(value) : value } : v)),
    );
    this.financialTouch();
  }
  removePayment(index: number) {
    if (!this.locked) {
      this.payments.update((p) => p.filter((_, n) => n !== index));
      this.financialTouch();
    }
  }
  private money(raw: string) {
    const v = decimalInteger(raw, 2, 0, 9_000_000_000_000);
    if (v === null)
      throw Error(
        'Informe valores em reais com até duas casas decimais, dentro do limite permitido.',
      );
    return v;
  }
  private discount(raw: string, tipo: Desconto['tipo']): Desconto {
    const valor = tipo === 'CENTAVOS' ? this.money(raw) : decimalInteger(raw, 2, 0, 10000);
    if (valor === null)
      throw Error('Informe um percentual de 0 a 100, com até duas casas decimais.');
    return { tipo, valor };
  }
  private draft(items = this.items()): DadosRascunhoVenda {
    return {
      id: this.doc()?.id,
      versaoEsperada: this.doc()?.versao,
      clienteId: this.cliente ? Number(this.cliente) : null,
      dataComercial: this.data,
      itens: items.map((i) => {
        const quantidade = decimalInteger(i.quantidade, 0, 1, 1_000_000_000);
        if (quantidade === null) throw Error('Informe quantidades inteiras positivas.');
        return {
          produtoId: i.produtoId,
          quantidade,
          valorUnitarioCentavos: this.money(i.unitario),
          desconto: this.discount(i.desconto, i.descontoTipo),
          motivo: i.motivo || null,
        };
      }),
      descontoGlobal: this.discount(this.desconto, this.descontoTipo),
      modalidadeVenda: this.modalidade,
      observacoes: this.observacoes || null,
    };
  }

  async save() {
    if (this.clientSearch().trim() && !this.cliente) {
      this.message.set('Selecione o cliente na lista ou limpe a pesquisa antes de salvar.');
      return false;
    }

    if (this.scanPending()) {
      this.message.set('Aguarde as leituras pendentes antes de salvar.');
      return false;
    }
    if (this.locked || !this.editable || this.stale() || this.readError()) return false;
    this.invalidate();
    if (this.doc() && !this.dirty() && this.doc()!.modalidadeVenda === this.modalidade) {
      this.message.set(
        'Rascunho já salvo, sem alterações comerciais. Configure o pagamento e revise.',
      );
      return true;
    }
    try {
      const modeOnly = !!this.doc() && !this.dirty();

      this.intention = this.service.intencao(
        'salvarRascunho',
        this.draft(),
        modeOnly
          ? `Atualização da modalidade da venda ${this.doc()!.numero} para ${this.modalidade}, preservando os dados comerciais salvos.`
          : this.doc()
            ? 'Atualização de rascunho de venda'
            : 'Criação de rascunho de venda',
      );
    } catch (e) {
      this.message.set((e as Error).message);
      return false;
    }
    this.action = 'save';
    return this.execute();
  }
  private normalizedPayments(): PagamentoConfirmacao[] {
    const used = new Set<number>();
    return this.payments().map((p, n) => {
      const valorCentavos = decimalInteger(p.valor, 2, 1, 9_000_000_000_000);
      if (valorCentavos === null)
        this.financialError(
          `pagamento-valor-${n}`,
          `Pagamento ${n + 1}: informe um valor positivo em reais, com até duas casas decimais.`,
        );
      if (!p.id || !valorCentavos || used.has(p.id))
        this.financialError(
          `pagamento-forma-${n}`,
          `Pagamento ${n + 1}: escolha uma forma ativa distinta das demais.`,
        );
      used.add(p.id);
      return { formaPagamentoId: p.id, valorCentavos };
    });
  }
  private financialError(id: string, message: string): never {
    this.financialErrors.set({ [id]: message });
    setTimeout(() => document.getElementById(id)?.focus(), 0);
    throw Error(message);
  }
  private futureDates() {
    if (!this.parcelas().length)
      this.financialError('venda-modalidade', 'A prazo: adicione as parcelas e seus vencimentos.');
    return this.parcelas().map((p, n) => {
      const date = new Date(`${p.vencimento}T00:00:00Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(p.vencimento) ||
        !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== p.vencimento ||
        p.vencimento < this.data
      )
        this.financialError(
          `parcela-data-${n}`,
          `Parcela ${n + 1}: informe um vencimento válido (DD/MM/AAAA), igual ou posterior à data comercial.`,
        );
      return p.vencimento;
    });
  }
  private planForDivision() {
    return {
      id: this.doc()!.id,
      versaoEsperada: this.doc()!.versao,
      comEntrada: this.modalidade === 'A_PRAZO' && this.entrada,
      pagamentos: this.normalizedPayments(),
    };
  }
  private plan() {
    return {
      id: this.doc()!.id,
      versaoEsperada: this.doc()!.versao,
      comEntrada: this.modalidade === 'A_PRAZO' && this.entrada,
      pagamentos: this.normalizedPayments(),
      parcelas:
        this.modalidade === 'A_VISTA'
          ? []
          : this.parcelas().map((p, n) => {
              const valorCentavos = decimalInteger(p.valor, 2, 1, 9_000_000_000_000);
              if (valorCentavos === null)
                this.financialError(
                  `parcela-valor-${n}`,
                  `Parcela ${n + 1}: informe um valor positivo em reais, com até duas casas decimais.`,
                );
              return { valorCentavos, vencimento: p.vencimento };
            }),
    };
  }
  async review(dividir = false) {
    if (this.scanPending()) {
      this.message.set('Aguarde as leituras pendentes antes de revisar.');
      return;
    }
    if (this.locked || !this.editable || this.stale() || this.readError()) {
      this.message.set(
        this.uncertain()
          ? 'Repita o mesmo comando para esclarecer o resultado antes de revisar.'
          : 'Aguarde a operação pendente ou consulte a versão atual antes de revisar.',
      );
      return;
    }
    this.invalidate();
    try {
      if (this.dirty() || !this.doc()) {
        if (!(await this.save())) return;
      } else if (this.doc()!.modalidadeVenda !== this.modalidade) {
        if (!(await this.save())) return;
      }
      const dates = this.modalidade === 'A_PRAZO' ? this.futureDates() : [];
      if (this.modalidade === 'A_PRAZO' && !this.cliente)
        this.financialError('venda-cliente', 'A prazo: selecione um cliente antes de revisar.');
      const input = dividir ? { ...this.planForDivision(), parcelas: [] } : this.plan();
      const paid = input.pagamentos.reduce((n, p) => n + BigInt(p.valorCentavos), 0n);
      const total = BigInt(this.doc()!.totalCentavos);
      if (
        this.modalidade === 'A_VISTA'
          ? paid !== total
          : this.entrada
            ? paid <= 0n || paid >= total
            : paid !== 0n
      )
        this.financialError(
          'venda-modalidade',
          this.modalidade === 'A_VISTA'
            ? 'À vista: a soma dos pagamentos deve ser exatamente igual ao total.'
            : this.entrada
              ? 'A entrada deve ser positiva e inferior ao total. Informe as formas de recebimento da entrada.'
              : 'A prazo sem entrada: remova os pagamentos iniciais ou marque Com entrada inicial.',
        );
      if (
        !dividir &&
        this.modalidade === 'A_PRAZO' &&
        input.parcelas.reduce((n, p) => n + BigInt(p.valorCentavos), 0n) !== total - paid
      )
        this.financialError(
          'parcela-valor-0',
          'A soma das parcelas deve corresponder exatamente ao saldo futuro (total menos entrada).',
        );
      this.busy.set(true);
      const r = await this.service.revisarPlano(
        dividir
          ? {
              ...input,
              parcelas: [],
              dividir: { vencimentos: dates },
            }
          : input,
      );
      if (this.destroyed) return;
      if (!r.ok) {
        this.message.set(r.error.message);
        this.stale.set(r.error.code === 'VERSION_CONFLICT');
        if (r.error.code === 'BELOW_COST') {
          this.divideAfterReason = dividir;
          this.costReasonRequired.set(true);
        }
        return;
      }
      this.parcelas.set(
        r.data.plano.parcelas!.map((p) => ({
          valor: decimalText(p.valorCentavos, 2),
          vencimento: p.vencimento,
        })),
      );
      this.reviewed.set(r.data);
      this.reviewFingerprint = this.fingerprint();
      this.message.set('Revisão oficial pronta. Estoque e custo serão revalidados na confirmação.');
    } catch (e) {
      this.message.set((e as Error).message);
    } finally {
      this.busy.set(false);
    }
  }
  prepareConfirm() {
    if (this.scanPending()) return;
    if (this.locked || !this.reviewed() || this.fingerprint() !== this.reviewFingerprint) {
      this.invalidate();
      this.message.set('O plano mudou ou não foi revisado. Revise novamente antes de confirmar.');
      return;
    }
    this.description.set(
      `${this.doc()!.numero}\nTotal: ${reais(this.reviewed()!.totalCentavos)}\nRecebido: ${reais(this.reviewed()!.recebidoConfirmacaoCentavos)}\nSaldo a receber: ${reais(this.reviewed()!.saldoFuturoCentavos)}\n${this.reviewed()!
        .plano.parcelas!.map(
          (p, n) => `Parcela futura ${n + 1}: ${reais(p.valorCentavos)} · ${civil(p.vencimento)}`,
        )
        .join('\n')}\n${this.payments()
        .map(
          (p) =>
            `${this.formOptions().find((f) => f.id === p.id)?.nome ?? p.nome ?? 'Forma selecionada'}: ${reais(this.money(p.valor))}`,
        )
        .join(
          '\n',
        )}\nA confirmação registra os pagamentos informados, as parcelas e a baixa do estoque.`,
    );
    this.confirmation.set('confirm');
  }
  prepareDiscard() {
    if (this.scanPending()) return;
    if (this.locked || !this.doc() || !this.editable || this.stale()) return;

    this.description.set(
      'O rascunho será descartado. O histórico será preservado e as alterações não salvas serão perdidas.',
    );
    this.confirmation.set('discard');
  }
  async confirm(discardReason = '') {
    if (this.scanPending()) return;
    const mode = this.confirmation();
    if (mode === 'discard') {
      if (!discardReason.trim() || discardReason.length > 4000 || this.locked || this.stale())
        return;
    }
    this.confirmation.set(null);
    if (mode === 'leave') {
      this.dirty.set(false);
      this.leaveResolver?.(true);
      this.leaveResolver = undefined;
      return;
    }
    if (this.locked || !this.doc() || !this.editable) return;
    if (mode === 'confirm') {
      if (
        !this.reviewed() ||
        this.fingerprint() !== this.reviewFingerprint ||
        this.doc()!.versao !== this.reviewed()!.plano.versaoEsperada
      ) {
        this.invalidate();
        this.message.set('O documento ou plano mudou. Revise novamente antes de confirmar.');
        return;
      }
      this.intention = this.service.intencao(
        this.reviewed()!.plano.comEntrada ? 'confirmarComEntrada' : 'confirmar',
        {
          id: this.reviewed()!.plano.id,
          versaoEsperada: this.reviewed()!.plano.versaoEsperada,
          pagamentos: structuredClone(this.reviewed()!.plano.pagamentos),
          parcelas: structuredClone(this.reviewed()!.plano.parcelas),
          revisao: this.reviewed()!.revisao,
        },
        this.confirmationReason,
      );
      this.action = 'confirm';
    } else if (mode === 'discard') {
      this.intention = this.service.intencao(
        'descartarRascunho',
        { id: this.doc()!.id, versaoEsperada: this.doc()!.versao },
        discardReason,
      );
      this.action = 'discard';
    } else return;
    await this.execute();
  }
  async retry() {
    if (!this.busy() && this.uncertain() && this.intention) await this.execute();
  }
  private async execute(): Promise<boolean> {
    clearTimeout(this.previewTimer);
    ++this.previewSequence;
    this.previewLoading.set(false);
    this.preview.set(null);
    this.busy.set(true);
    this.operationId.set(this.intention!.operacaoId);
    this.message.set('');
    const r = await this.intention!.executar();
    if (this.destroyed) return false;
    this.busy.set(false);
    if (!r.ok) {
      this.message.set(r.error.message);
      this.uncertain.set(['IPC_UNAVAILABLE', 'BUSY', 'INTERNAL_ERROR'].includes(r.error.code));
      this.blocked.set(r.error.code === 'IDEMPOTENCY_CONFLICT');
      this.stale.set(r.error.code === 'VERSION_CONFLICT');
      this.invalidate();
      if (!this.uncertain() && !this.blocked()) this.intention = undefined;
      return false;
    }
    this.uncertain.set(false);
    this.intention = undefined;
    this.doc.set(r.data);
    this.dirty.set(false);
    this.invalidate();
    this.message.set(
      this.action === 'save'
        ? 'Rascunho salvo.'
        : this.action === 'confirm'
          ? 'Venda confirmada. Estoque e pagamentos registrados.'
          : 'Rascunho descartado. Histórico preservado.',
    );
    // A failed refresh must never repeat a successful write.
    this.busy.set(true);
    const fresh = await this.service.obter(r.data.id);
    this.busy.set(false);
    if (fresh.ok && fresh.data.versao === r.data.versao) {
      this.adopt(fresh.data);
    } else {
      this.readError.set(
        fresh.ok ? 'A venda mudou após a gravação. Consulte novamente.' : fresh.error.message,
      );
      this.message.update(
        (m) => m + ' Gravação concluída; falhou somente a atualização da consulta.',
      );
    }
    if (this.action !== 'save') {
      this.payments.set([]);
      this.parcelas.set([]);
    }
    if (this.action === 'confirm') void this.printReceipt()?.afterConfirmation(r.data.id);
    return !this.readError();
  }
  async openForms() {
    if (this.locked || this.scanPending()) return;
    this.invalidate();
    this.managing.set(true);
  }
  async closeForms() {
    if (this.formPending()) return;
    this.managing.set(false);
    this.invalidate();
    setTimeout(
      () => document.querySelector<HTMLButtonElement>('#gerenciar-formas button')?.focus(),
      0,
    );
    await this.options('form');
  }
  cancelConfirmation() {
    const wasConfirm = this.confirmation() === 'confirm';
    this.confirmation.set(null);
    if (wasConfirm)
      setTimeout(
        () => document.querySelector<HTMLButtonElement>('#confirmar-venda button')?.focus(),
        0,
      );
    this.leaveResolver?.(false);
    this.leaveResolver = undefined;
  }
  canLeave(): boolean | Promise<boolean> {
    if (this.locked || this.managing() || this.scanPending()) {
      this.message.set('Conclua a operação pendente antes de sair.');
      return false;
    }
    if (!this.dirty() && !this.financialPending) return true;
    if (this.leaveResolver) return false;
    this.description.set(
      'Sair da edição? O rascunho salvo permanece. Pagamentos e vencimentos desta sessão precisarão ser preenchidos novamente.',
    );
    this.confirmation.set('leave');
    return new Promise((resolve) => (this.leaveResolver = resolve));
  }
  async back() {
    await this.router.navigate(['/vendas']);
  }
  private get financialPending() {
    return (
      this.editable &&
      (this.payments().length ||
        this.parcelas().length ||
        this.entrada ||
        this.modalidade !== (this.doc()?.modalidadeVenda ?? 'A_VISTA'))
    );
  }
  @HostListener('window:beforeunload', ['$event']) beforeUnload(event: BeforeUnloadEvent) {
    if (
      this.dirty() ||
      this.financialPending ||
      this.locked ||
      this.managing() ||
      this.scanPending()
    ) {
      event.preventDefault();
      event.returnValue = '';
    }
  }
}
