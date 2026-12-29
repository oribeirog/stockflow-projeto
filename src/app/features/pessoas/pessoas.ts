import { documentText } from '../../shared/ui/input-masks';
import { PageActions } from '../../shared/ui/page-actions';
import { Panel } from '../../shared/ui/panel';
import { Component, OnDestroy, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Pessoa } from '../../../../shared/catalogos';
import { Badge } from '../../shared/ui/badge';
import { Button } from '../../shared/ui/button';
import { ContentState } from '../../shared/ui/content-state';
import { contextoPessoa } from './contexto';
import { Icon } from '../../shared/ui/icon';

@Component({
  selector: 'mnr-pessoas',
  imports: [PageActions, Panel, RouterLink, Badge, Button, ContentState, Icon],
  templateUrl: './pessoas.html',
  styleUrl: './pessoas.scss',
})
export class Pessoas implements OnDestroy {
  readonly documentText = documentText;
  readonly contexto = contextoPessoa();
  readonly consulta = this.contexto.service.novaConsulta();
  readonly rows = signal<Pessoa[]>([]);
  readonly page = signal(0);
  readonly next = signal(false);
  readonly first = signal(false);
  readonly search = signal('');
  readonly active = signal('true');
  private appliedSearch = '';
  private generation = 0;
  constructor() {
    void this.load();
  }
  async load(page = this.page()) {
    const generation = ++this.generation;
    this.page.set(page);
    await this.consulta.carregar({
      busca: this.appliedSearch,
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
    this.first.set(false);
    if (!state.dados.length && !this.appliedSearch.trim() && this.active() !== 'false') {
      const any = await this.contexto.service.listar({ limite: 1 });
      if (generation !== this.generation) return;
      this.first.set(any.ok && !any.data.length);
    }
    this.rows.set(state.dados.slice(0, 25));
    this.next.set(state.dados.length > 25);
  }
  get filtersActive() {
    return !!(this.search() || this.appliedSearch || this.active() !== 'true');
  }
  clearFilters() {
    this.active.set('true');
    this.search.set('');
    this.filter();
  }
  filter() {
    this.appliedSearch = this.search();
    void this.load(0);
  }
  ngOnDestroy() {
    ++this.generation;
  }
}
