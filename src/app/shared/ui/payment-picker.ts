import { Component, inject, input, output, signal } from '@angular/core';
import { Combo } from './combo';

import type { Referencia } from '../../../../shared/catalogos';
import { FormasPagamentoService } from '../../core/cadastros/formas-pagamento.service';
@Component({
  selector: 'mnr-payment-picker',
  imports: [Combo],
  template: `<mnr-combo
      [more]="!loading() && (query().trim() ? more() : moreOptions())"
      (loadMore)="query().trim() ? search(query(), true) : nextPage.emit()"
      [controlId]="controlId()"
      [disabled]="disabled()"
      label="Forma de pagamento"
      placeholder="Selecione uma forma"
      [selected]="selected()?.toString() || ''"
      [fallback]="fallback()"
      [rows]="matches() ?? options()"
      [query]="query()"
      [invalid]="invalid()"
      [describedBy]="describedBy()"
      (queried)="search($event)"
      (picked)="choose($event)"
    />

    @if (error()) {
      <small role="alert">{{ error() }}</small>
    }`,
  styles: ':host{min-width:0;display:grid;gap:6px}',
})
export class PaymentPicker {
  readonly moreOptions = input(false);
  readonly nextPage = output<void>();
  readonly disabled = input(false);
  readonly controlId = input.required<string>();
  readonly options = input.required<Referencia[]>();
  readonly selected = input<number>();
  readonly fallback = input('');
  readonly invalid = input(false);
  readonly describedBy = input('');
  readonly picked = output<Referencia | undefined>();
  readonly query = signal('');
  readonly matches = signal<Referencia[] | null>(null);
  readonly loading = signal(false);
  readonly more = signal(false);
  readonly error = signal('');
  private readonly service = inject(FormasPagamentoService);
  private sequence = 0;
  async search(value: string, append = false) {
    const seq = ++this.sequence;
    this.query.set(value);
    this.error.set('');
    if (!append) {
      this.matches.set(null);
      this.more.set(false);
    }
    if (!value.trim()) {
      this.loading.set(false);
      return;
    }
    const prev = append ? (this.matches() ?? []) : [];
    this.matches.set(prev);
    this.loading.set(true);
    const result = await this.service.listar({
      ativo: true,
      busca: value,
      limite: 26,
      deslocamento: prev.length,
    });
    if (this.sequence !== seq) return;
    this.loading.set(false);
    if (!result.ok) {
      this.error.set(result.error.message);
      return;
    }
    this.matches.set([...prev, ...result.data.slice(0, 25)]);
    this.more.set(result.data.length > 25);
  }
  choose(value: string) {
    this.picked.emit((this.matches() ?? this.options()).find((o) => o.id === Number(value)));
  }
}
