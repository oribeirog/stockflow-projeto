import { DateField } from '../../shared/ui/date-field';
import { ColumnHeader, ColumnState, TableTools } from '../../shared/ui/column-header';
import { PURCHASE_COLUMNS } from '../../../../shared/table-query';
import { PageActions } from '../../shared/ui/page-actions';
import { Panel } from '../../shared/ui/panel';
import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ComprasService } from '../../core/compras.service';
import { FornecedoresService } from '../../core/cadastros/fornecedores.service';
import type { PaginaCompras } from '../../../../shared/compras-ipc';
import type { EstadoDocumento } from '../../../../shared/comercial';
import type { Pessoa } from '../../../../shared/catalogos';
import { Button } from '../../shared/ui/button';
import { Combo } from '../../shared/ui/combo';
import { reais } from '../estoque/format';
import { Icon } from '../../shared/ui/icon';
import { StatusBadge } from '../../shared/ui/status-badge';
import { commercialDate } from '../../shared/ui/commercial-presentation';
@Component({
  selector: 'mnr-compras',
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
  styleUrl: './compras.scss',
})
export class Compras implements OnInit, OnDestroy {
  readonly table = new ColumnState('data', 'desc');
  readonly columns = PURCHASE_COLUMNS;

  private readonly service = inject(ComprasService);
  private readonly suppliers = inject(FornecedoresService);
  readonly result = signal<PaginaCompras | null>(null);
  readonly date = commercialDate;
  readonly loading = signal(false);
  readonly message = signal('');
  readonly inicio = signal('');
  readonly fim = signal('');
  readonly state = signal('');
  readonly supplier = signal('');
  readonly search = signal('');
  readonly options = signal<Pessoa[]>([]);
  readonly supplierMore = signal(false);
  readonly reais = reais;
  page = 0;
  private seq = 0;
  private supplierSeq = 0;
  private destroyed = false;
  private supplierOffset = 0;
  ngOnInit() {
    void this.load();
    void this.findSuppliers();
  }
  ngOnDestroy() {
    this.destroyed = true;
    ++this.seq;
    ++this.supplierSeq;
  }
  async findSuppliers(more = false) {
    const seq = ++this.supplierSeq;
    const offset = more ? this.supplierOffset + 25 : 0;
    const r = await this.suppliers.listar({
      busca: this.search(),
      limite: 26,
      deslocamento: offset,
    });
    if (this.destroyed || seq !== this.supplierSeq) return;
    if (!r.ok) {
      this.message.set(r.error.message);
      return;
    }
    this.supplierOffset = offset;
    this.options.set([...(more ? this.options() : []), ...r.data.slice(0, 25)]);
    this.supplierMore.set(r.data.length > 25);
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
      this.supplier() ||
      Object.keys(this.table.query.filters ?? {}).length
    );
  }
  clearFilters() {
    this.state.set('');
    this.inicio.set('');
    this.fim.set('');
    this.supplier.set('');
    this.search.set('');
    this.options.set([]);
    this.supplierMore.set(false);
    this.table.clearFilters();
    void this.findSuppliers();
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
      fornecedorId: this.supplier() ? Number(this.supplier()) : undefined,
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
