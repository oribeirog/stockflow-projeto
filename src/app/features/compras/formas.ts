import { Panel } from '../../shared/ui/panel';
import { Badge } from '../../shared/ui/badge';
import { Component, HostListener, OnInit, OnDestroy, inject, signal, output } from '@angular/core';
import { FormasPagamentoService } from '../../core/cadastros/formas-pagamento.service';
import { GravacaoEstado } from '../../core/cadastros/estado';
import type { Referencia, EntradaReferencia } from '../../../../shared/catalogos';
import { Button } from '../../shared/ui/button';
import { Field } from '../../shared/ui/field';
import { Confirm } from '../../shared/ui/confirm';

@Component({
  selector: 'mnr-formas-pagamento',
  imports: [Panel, Badge, Button, Field, Confirm],
  templateUrl: './formas.html',
  styleUrl: './compras.scss',
})
export class FormasPagamento implements OnInit, OnDestroy {
  private readonly service = inject(FormasPagamentoService);
  readonly pending = output<boolean>();
  readonly changed = output<void>();
  readonly rows = signal<Referencia[]>([]);
  readonly search = signal('');
  readonly status = signal('true');
  readonly loading = signal(false);
  readonly busy = signal(false);
  readonly locked = signal(false);
  readonly dirty = signal(false);
  readonly message = signal('');
  readonly nameError = signal('');
  readonly reasonError = signal('');
  readonly more = signal(false);
  readonly editing = signal(false);
  readonly id = signal<number | undefined>(undefined);
  readonly name = signal('');
  readonly active = signal(true);
  readonly reason = signal('');
  readonly changing = signal<Referencia | null>(null);
  get filtersActive() {
    return !!(this.appliedSearch || this.search() || this.status() !== 'true');
  }
  clearFilters() {
    this.status.set('true');
    this.search.set('');
    void this.load();
  }
  async changeStatus(reason: string) {
    const row = this.changing();
    if (!row || !reason.trim() || this.busy() || this.dirty() || this.locked()) return;
    this.changing.set(null);
    this.intention = this.service.novaGravacao(
      { id: row.id, nome: row.nome, ativo: !row.ativo },
      reason,
    );
    await this.save();
  }
  readonly confirmation = signal(false);
  readonly discarding = signal(false);
  page = 0;
  private appliedSearch = '';
  private sequence = 0;
  private destroyed = false;
  private intention?: GravacaoEstado<Referencia, EntradaReferencia>;
  ngOnInit() {
    void this.load();
  }
  ngOnDestroy() {
    this.destroyed = true;
    ++this.sequence;
  }
  async load(page = 0, apply = true) {
    if (apply) this.appliedSearch = this.search();
    const seq = ++this.sequence;
    this.loading.set(true);
    const r = await this.service.listar({
      busca: this.appliedSearch,
      ativo: this.status() === '' ? undefined : this.status() === 'true',
      limite: 26,
      deslocamento: page * 25,
    });
    if (this.destroyed || seq !== this.sequence) return;
    this.loading.set(false);
    if (!r.ok) {
      this.message.set(r.error.message);
      return;
    }
    if (page && !r.data.length) {
      await this.load(page - 1, false);
      return;
    }
    this.page = page;
    this.rows.set(r.data.slice(0, 25));
    this.more.set(r.data.length > 25);
  }
  async edit(id?: number) {
    if (this.locked() || this.busy() || this.dirty()) return;
    this.message.set('');
    this.nameError.set('');
    this.reasonError.set('');
    if (id !== undefined) {
      this.busy.set(true);
      const r = await this.service.obter(id);
      this.busy.set(false);
      if (!r.ok) {
        this.message.set(r.error.message);
        return;
      }
      this.id.set(id);
      this.name.set(r.data.nome);
      this.active.set(r.data.ativo);
    } else {
      this.id.set(undefined);
      this.name.set('');
      this.active.set(true);
    }
    this.reason.set('');
    this.editing.set(true);
    setTimeout(() => document.getElementById('forma-nome')?.focus());
    this.dirty.set(false);
  }
  change() {
    this.dirty.set(true);
    this.pending.emit(true);
  }
  prepare() {
    if (this.locked() || this.busy()) return;
    this.nameError.set(
      !this.name().trim() || this.name().length > 120
        ? 'Informe um nome de até 120 caracteres.'
        : '',
    );
    this.reasonError.set(
      this.id() && (!this.reason().trim() || this.reason().length > 4000)
        ? 'Informe uma justificativa de até 4.000 caracteres.'
        : '',
    );
    if (
      !this.name().trim() ||
      this.name().length > 120 ||
      (this.id() && (!this.reason().trim() || this.reason().length > 4000))
    ) {
      this.message.set(this.nameError() || this.reasonError());
      setTimeout(
        () =>
          document
            .querySelector<HTMLInputElement>('mnr-formas-pagamento [aria-invalid="true"]')
            ?.focus(),
        0,
      );
      return;
    }
    if (this.id()) this.confirmation.set(true);
    else void this.save();
  }
  async save() {
    if (this.busy()) return;
    this.confirmation.set(false);
    this.intention ??= this.service.novaGravacao(
      this.id() ? { id: this.id(), nome: this.name() } : { nome: this.name(), ativo: true },
      this.id() ? this.reason() : 'Cadastro de forma de pagamento',
    );
    this.busy.set(true);
    this.pending.emit(true);
    const r = await this.intention.executar();
    if (this.destroyed) return;
    this.busy.set(false);
    if (!r.ok) {
      this.message.set(r.error.message);
      this.locked.set(
        ['IPC_UNAVAILABLE', 'DATABASE_BUSY', 'INTERNAL_ERROR', 'IDEMPOTENCY_CONFLICT'].includes(
          r.error.code,
        ),
      );
      if (!this.locked()) {
        this.intention = undefined;
        this.pending.emit(this.dirty());
      }
      return;
    }
    this.intention = undefined;
    this.locked.set(false);
    this.dirty.set(false);
    this.editing.set(false);
    this.pending.emit(false);
    this.changed.emit();
    this.message.set('Forma de pagamento salva.');
    await this.load(this.page, false);
  }
  cancel() {
    if (this.dirty() && !this.discarding()) {
      this.discarding.set(true);
      return;
    }
    this.discarding.set(false);
    if (this.locked() || this.busy()) return;
    this.editing.set(false);
    this.dirty.set(false);
    this.pending.emit(false);
  }
  canLeave() {
    return !this.locked() && !this.busy() && !this.dirty();
  }
  @HostListener('window:beforeunload', ['$event']) beforeUnload(event: BeforeUnloadEvent) {
    if (!this.canLeave()) {
      event.preventDefault();
      event.returnValue = '';
    }
  }
}
