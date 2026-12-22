import { DateField } from '../../shared/ui/date-field';
import { ColumnHeader, ColumnState, TableTools } from '../../shared/ui/column-header';
import { SALE_COLUMNS } from '../../../../shared/table-query';
import { PageActions } from '../../shared/ui/page-actions';
import { Panel } from '../../shared/ui/panel';
import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VendasService } from '../../core/vendas.service';
import { ClientesService } from '../../core/cadastros/clientes.service';
import type { PaginaVendas } from '../../../../shared/vendas-ipc';
import type { EstadoDocumento } from '../../../../shared/comercial';
import type { Pessoa } from '../../../../shared/catalogos';
import { Button } from '../../shared/ui/button';
import { Combo } from '../../shared/ui/combo';
import { reais } from '../estoque/format';
import { Icon } from '../../shared/ui/icon';
import { StatusBadge } from '../../shared/ui/status-badge';
import { commercialDate } from '../../shared/ui/commercial-presentation';
@Component({
  selector: 'mnr-vendas',
  imports: [
    DateField,
    ColumnHeader,
    TableTools,
    PageActions,
    Panel,
    RouterLink,
    Button,
    Combo,
    Icon,
    StatusBadge,
  ],
  templateUrl: './lista.html',
  styleUrl: './vendas.scss',
})
export class Vendas implements OnInit, OnDestroy {
  readonly table = new ColumnState('data', 'desc');
  readonly columns = SALE_COLUMNS;

  private readonly service = inject(VendasService);
  private readonly clients = inject(ClientesService);
  readonly result = signal<PaginaVendas | null>(null);
  readonly date = commercialDate;
  readonly loading = signal(false);
  readonly message = signal('');
  readonly inicio = signal('');
  readonly fim = signal('');
  readonly state = signal('');
  readonly client = signal('');
  readonly search = signal('');
  readonly options = signal<Pessoa[]>([]);
  readonly clientMore = signal(false);
  readonly reais = reais;
  page = 0;
  private seq = 0;
  private clientSeq = 0;
  private destroyed = false;
  private clientOffset = 0;
  ngOnInit() {
    void this.load();
    void this.findClients();
  }
  ngOnDestroy() {
    this.destroyed = true;
    ++this.seq;
    ++this.clientSeq;
  }
  async findClients(more = false) {
    const seq = ++this.clientSeq;
    const offset = more ? this.clientOffset + 25 : 0;
    const r = await this.clients.listar({
      busca: this.search(),
      limite: 26,
      deslocamento: offset,
    });
    if (this.destroyed || seq !== this.clientSeq) return;
    if (!r.ok) {
      this.message.set(r.error.message);
      return;
    }
    this.clientOffset = offset;
    this.options.set([...(more ? this.options() : []), ...r.data.slice(0, 25)]);
    this.clientMore.set(r.data.length > 25);
  }
  private applied = false;
  get filtersActive() {
    return !!(this.applied || this.search() || this.hasCriteria());
  }
  private hasCriteria() {
    return !!(
      this.state() !== '' ||
      this.inicio() ||
      this.fim() ||
      this.client() ||
      Object.keys(this.table.query.filters ?? {}).length
    );
  }
  clearFilters() {
    this.state.set('');
    this.inicio.set('');
    this.fim.set('');
    this.client.set('');
    this.search.set('');
    this.options.set([]);
    this.clientMore.set(false);
    this.table.clearFilters();
    void this.findClients();
    void this.load();
  }
  async load(page = 0) {
    const seq = ++this.seq;
    this.loading.set(true);
    this.message.set('');
    this.applied = this.hasCriteria();
    const r = await this.service.listar({
      inicio: this.inicio() || undefined,
      fim: this.fim() || undefined,
      tabela: this.table.query,
      estado: this.state() ? (this.state() as EstadoDocumento) : undefined,
      clienteId: this.client() ? Number(this.client()) : undefined,
      limite: 25,
      deslocamento: page * 25,
    });
    if (this.destroyed || seq !== this.seq) return;
    this.loading.set(false);
    if (!r.ok) {
      this.message.set(r.error.message);
      return;
    }
    this.page = page;
    this.result.set(r.data);
  }
}
