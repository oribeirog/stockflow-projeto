import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { FinanceTabs } from './tabs';
import { Combo } from '../../shared/ui/combo';
import { ColumnHeader, ColumnState, TableTools } from '../../shared/ui/column-header';
import { INSTALLMENT_COLUMNS, REFUND_COLUMNS } from '../../../../shared/table-query';
import { DateField } from '../../shared/ui/date-field';
import { receiptPresentation } from '../../shared/ui/receipt-presentation';
import { Panel } from '../../shared/ui/panel';
import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FinanceiroService } from '../../core/financeiro.service';
import { ClientesService } from '../../core/cadastros/clientes.service';
import type { Pessoa } from '../../../../shared/catalogos';
import type {
  ParcelaConsulta,
  ReembolsoConsulta,
  ConsultaParcelas,
  ConsultaReembolsos,
} from '../../../../shared/financeiro-ipc';
import { Button } from '../../shared/ui/button';
import { Field } from '../../shared/ui/field';
import { reais } from '../estoque/format';
import { Icon } from '../../shared/ui/icon';
import { StatusBadge } from '../../shared/ui/status-badge';
import { Badge } from '../../shared/ui/badge';
import { commercialDate } from '../../shared/ui/commercial-presentation';

@Component({
  selector: 'mnr-financeiro-lista',
  imports: [
    FinanceTabs,
    Combo,
    ColumnHeader,
    TableTools,
    DateField,
    Panel,
    RouterLink,
    Button,
    Field,
    Icon,
    StatusBadge,
    Badge,
  ],
  templateUrl: './lista.html',
  styleUrl: './financeiro.scss',
})
export class FinanceiroLista implements OnInit, OnDestroy {
  readonly table = new ColumnState('data', 'desc');
  get columns() {
    return this.reembolsos ? REFUND_COLUMNS : INSTALLMENT_COLUMNS;
  }

  private readonly service = inject(FinanceiroService);
  private readonly clients = inject(ClientesService);
  private readonly route = inject(ActivatedRoute);
  readonly reembolsos = this.route.snapshot.data['financeiroTipo'] === 'reembolsos';
  readonly parcelas = signal<ParcelaConsulta[]>([]);
  readonly obrigacoes = signal<ReembolsoConsulta[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly loaded = signal(false);
  readonly reference = signal('');
  readonly more = signal(false);
  readonly clientOptions = signal<Pessoa[]>([]);
  readonly clientMore = signal(false);
  readonly clientError = signal('');
  readonly search = signal('');
  readonly client = signal('');
  private readonly destroyRef = inject(DestroyRef);
  originSale = this.route.snapshot.queryParamMap.get('vendaId') ?? '';
  readonly venda = signal(this.originSale);
  readonly state = signal(this.originSale ? 'TODAS' : this.reembolsos ? 'ATIVAS' : 'EM_ABERTO');
  readonly de = signal('');
  readonly ate = signal('');
  readonly reais = reais;
  readonly receipt = receiptPresentation;
  readonly date = commercialDate;
  page = 0;
  private sequence = 0;
  private clientSequence = 0;
  private offset = 0;
  private destroyed = false;
  ngOnInit() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const sale = params.get('vendaId') ?? '';
      if (sale === this.originSale) return;
      this.originSale = sale;
      this.clearFilters(sale);
    });
    void this.load();
    void this.findClients();
  }
  ngOnDestroy() {
    this.destroyed = true;
    ++this.sequence;
    ++this.clientSequence;
  }
  async findClients(more = false) {
    const seq = ++this.clientSequence,
      offset = more ? this.offset + 25 : 0;
    this.clientError.set('');
    const r = await this.clients.listar({ busca: this.search(), limite: 26, deslocamento: offset });
    if (this.destroyed || seq !== this.clientSequence) return;
    if (!r.ok) {
      this.clientError.set(r.error.message);
      return;
    }
    this.offset = offset;
    this.clientOptions.set([...(more ? this.clientOptions() : []), ...r.data.slice(0, 25)]);
    this.clientMore.set(r.data.length > 25);
  }
  private applied = false;
  get filtersActive() {
    return !!(this.applied || this.search() || this.hasCriteria());
  }
  private hasCriteria() {
    return !!(
      this.state() !== (this.reembolsos ? 'ATIVAS' : 'EM_ABERTO') ||
      this.de() ||
      this.ate() ||
      this.client() ||
      this.venda() ||
      Object.keys(this.table.query.filters ?? {}).length
    );
  }
  clearFilters(sale = '') {
    this.state.set(sale ? 'TODAS' : this.reembolsos ? 'ATIVAS' : 'EM_ABERTO');
    this.de.set('');
    this.ate.set('');
    this.client.set('');
    this.venda.set(sale);
    this.search.set('');
    this.clientOptions.set([]);
    this.clientMore.set(false);
    this.table.clearFilters();
    void this.findClients();
    void this.load();
  }
  async load(page = 0, focus = false) {
    const seq = ++this.sequence;
    this.loading.set(true);
    this.loaded.set(false);
    this.error.set('');
    this.applied = this.hasCriteria();
    const common = {
      tabela: this.table.query,
      clienteId: this.client() ? Number(this.client()) : undefined,
      vendaId: this.venda() ? Number(this.venda()) : undefined,
      limite: 25,
      deslocamento: page * 25,
    };
    const r = this.reembolsos
      ? await this.service.financeiro((api) =>
          api.listarReembolsos({
            ...common,
            situacao: this.state() as ConsultaReembolsos['situacao'],
          }),
        )
      : await this.service.financeiro((api) =>
          api.listarParcelas({
            ...common,
            situacao: this.state() as ConsultaParcelas['situacao'],
            vencimentoDe: this.de() || undefined,
            vencimentoAte: this.ate() || undefined,
          }),
        );
    if (this.destroyed || seq !== this.sequence) return;
    this.loading.set(false);
    if (!r.ok) {
      this.error.set(r.error.message);
      setTimeout(() => document.querySelector<HTMLElement>('.feedback')?.focus(), 0);
      return;
    }
    if (this.reembolsos) this.obrigacoes.set(r.data.itens as ReembolsoConsulta[]);
    else this.parcelas.set(r.data.itens as ParcelaConsulta[]);
    this.page = page;
    this.more.set(r.data.temMais);
    this.reference.set(r.data.dataReferencia);
    this.loaded.set(true);
    if (focus) setTimeout(() => document.getElementById('financeiro-resultados')?.focus(), 0);
  }
}
