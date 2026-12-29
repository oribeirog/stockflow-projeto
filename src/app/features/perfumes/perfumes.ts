import { Help } from '../../shared/ui/help';
import { Modal } from '../../shared/ui/modal';
import { ColumnHeader, ColumnState, TableTools } from '../../shared/ui/column-header';
import { PRODUCT_COLUMNS } from '../../../../shared/table-query';
import { PageActions } from '../../shared/ui/page-actions';
import { Panel } from '../../shared/ui/panel';
import { Component, OnDestroy, inject, signal, ViewChild } from '@angular/core';
import { PlanilhasCatalogo } from './planilhas';
import { RouterLink } from '@angular/router';
import type { Produto } from '../../../../shared/catalogos';
import { ProdutosService } from '../../core/cadastros/produtos.service';
import { MarcasService } from '../../core/cadastros/marcas.service';
import { CategoriasService } from '../../core/cadastros/categorias.service';
import { Badge } from '../../shared/ui/badge';
import { Button } from '../../shared/ui/button';
import { ContentState } from '../../shared/ui/content-state';
import { Photo } from './photo';
import { Icon } from '../../shared/ui/icon';

@Component({
  selector: 'mnr-perfumes',
  imports: [
    Help,
    Modal,
    ColumnHeader,
    TableTools,
    PageActions,
    Panel,
    RouterLink,
    Badge,
    Button,
    ContentState,
    Photo,
    PlanilhasCatalogo,
    Icon,
  ],
  templateUrl: './perfumes.html',
  styleUrl: './perfumes.scss',
})
export class Perfumes implements OnDestroy {
  readonly table = new ColumnState('nome', 'asc');
  readonly columns = signal(PRODUCT_COLUMNS);

  @ViewChild(PlanilhasCatalogo) planilhas?: PlanilhasCatalogo;
  canLeave() {
    return this.planilhas?.canLeave() ?? true;
  }
  readonly produtos = inject(ProdutosService);
  private readonly marcas = inject(MarcasService);
  private readonly categorias = inject(CategoriasService);
  readonly sheets = signal(false);
  readonly consulta = this.produtos.novaConsulta();
  readonly rows = signal<Produto[]>([]);
  readonly names = signal<Record<string, string>>({});
  readonly page = signal(0);
  readonly next = signal(false);
  readonly search = signal('');
  readonly active = signal('true');
  private timer?: ReturnType<typeof setTimeout>;
  private generation = 0;
  constructor() {
    void this.load();
    void this.loadColumnOptions();
  }
  private async loadColumnOptions() {
    const definitions = PRODUCT_COLUMNS.map((c) => ({ ...c }));
    for (const [key, service] of [
      ['marca', this.marcas],
      ['categoria', this.categorias],
    ] as const) {
      const options: { value: string; label: string }[] = [];
      for (let offset = 0; offset <= 1_000_000_000; offset += 200) {
        const result = await service.listar({ limite: 200, deslocamento: offset });
        if (!result.ok) break;
        options.push(
          ...result.data.map((r) => ({
            value: String(r.id),
            label: r.nome + (r.ativo ? '' : ' (inativa)'),
          })),
        );
        if (result.data.length < 200) break;
      }
      definitions.find((c) => c.key === key)!.options = options;
    }
    this.columns.set(definitions);
  }
  async load(page = this.page()) {
    const generation = ++this.generation;
    this.page.set(page);
    await this.consulta.carregar({
      tabela: this.table.query,
      comEstoque: true,
      busca: this.search(),
      ativo: this.active() === 'all' ? undefined : this.active() === 'true',
      limite: 26,
      deslocamento: page * 25,
    });
    if (generation !== this.generation) return;
    const state = this.consulta.estado();
    if (state.fase !== 'sucesso') return;
    if (!state.dados.length && page > 0) {
      await this.load(page - 1);
      return;
    }
    this.rows.set(state.dados.slice(0, 25));
    this.next.set(state.dados.length > 25);
    await Promise.all(
      this.rows().flatMap((p) => [this.resolve('m', p.marcaId), this.resolve('c', p.categoriaId)]),
    );
  }
  private readonly resolving = new Set<string>();
  private async resolve(kind: 'm' | 'c', id: number) {
    const key = kind + id;
    if (this.names()[key] || this.resolving.has(key)) return;
    this.resolving.add(key);
    const result = await (kind === 'm' ? this.marcas : this.categorias).obter(id);
    this.resolving.delete(key);
    if (result.ok) this.names.update((names) => ({ ...names, [key]: result.data.nome }));
  }
  filter() {
    clearTimeout(this.timer);
    void this.load(0);
  }
  searchEnter(event: Event) {
    if (!(event instanceof KeyboardEvent)) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat || event.isComposing) return;
    this.filter();
    (event.target as HTMLInputElement).select();
  }
  searching(value: string) {
    this.search.set(value);
    ++this.generation;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.filter(), 300);
  }
  price(value: number) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
      value / 100,
    );
  }
  ngOnDestroy() {
    clearTimeout(this.timer);
    ++this.generation;
  }
}
