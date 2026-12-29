import {
  Component,
  ElementRef,
  afterRenderEffect,
  viewChild,
  input,
  output,
  signal,
} from '@angular/core';
import { documentText } from './input-masks';
interface Option {
  id: number;
  nome: string;
  ativo: boolean;
  documento?: string | null;
  telefone?: string | null;
  sku?: string;
  unidadeComercial?: string;
  codigoBarras?: string | null;
}
@Component({
  selector: 'mnr-combo',
  template: `
    <label [for]="controlId()">{{ label() }}{{ required() ? ' *' : '' }}</label>
    <div class="box">
      <input
        #field
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        [id]="controlId()"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="open() ? controlId() + '-list' : null"
        [attr.aria-activedescendant]="
          open() && current() ? controlId() + '-option-' + current()?.id : null
        "
        [attr.aria-required]="required()"
        [attr.aria-invalid]="invalid() || null"
        [attr.aria-describedby]="describedBy() || null"
        [disabled]="disabled()"
        [value]="selected() ? selection() : query()"
        [maxLength]="limit()"
        [placeholder]="
          placeholder() || (reader() ? 'Código de barras ou nome' : 'Digite para pesquisar')
        "
        (focus)="show(field)"
        (click)="open.set(true)"
        (blur)="close()"
        (input)="type(field.value)"
        (keydown)="key($event)"
      />
      @if (selected() || query()) {
        <button
          type="button"
          [disabled]="disabled()"
          [attr.aria-label]="'Limpar ' + label()"
          (click)="clear(field)"
        >
          ×
        </button>
      } @else if (!reader()) {
        <span aria-hidden="true" class="chevron">⌄</span>
      }
    </div>
    @if (open()) {
      <div
        #list
        popover="manual"
        [id]="controlId() + '-list'"
        role="listbox"
        [attr.aria-label]="label()"
      >
        @for (row of rows(); track row.id) {
          <div
            role="option"
            [id]="controlId() + '-option-' + row.id"
            [class.active]="current() === row"
            [attr.aria-selected]="selected() === row.id.toString()"
            (mousedown)="$event.preventDefault()"
            (click)="choose(row, field)"
          >
            {{ describe(row) }}
          </div>
        } @empty {
          <small role="status">{{ emptyText() }}</small>
        }
        @if (more() && rows().length) {
          <div
            role="option"
            aria-selected="false"
            (mousedown)="$event.preventDefault()"
            (click)="loadMore.emit()"
          >
            Carregar mais opções ↓
          </div>
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: grid;
      align-content: start;
      gap: var(--space-2);
      min-width: 0;
    }
    label {
      font-size: var(--text-label);
      font-weight: var(--font-semibold);
    }
    .box {
      display: flex;
      position: relative;
    }
    input {
      height: var(--control-height);
      width: 100%;
      min-width: 0;
      font: inherit;
      color: var(--text);
      background: var(--control-background);
      border-radius: var(--radius-control);
      border: 1px solid var(--control-border);
      padding: 8px 34px 8px 12px;
      text-overflow: ellipsis;
    }
    input[aria-invalid='true'] {
      border-color: var(--error);
    }
    button {
      position: absolute;
      right: 0;
      top: 0;
      bottom: 0;
      width: 34px;
      background: transparent;
      border: 0;
      cursor: pointer;
      color: var(--text);
      font-size: 20px;
    }
    .chevron {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-60%);
      pointer-events: none;
      color: var(--focus);
    }
    [role='listbox'] {
      position: fixed;
      inset: auto;
      margin: 0;
      padding: 4px;
      color: var(--text);
      box-shadow: var(--shadow-dialog);
      overscroll-behavior: contain;
      max-height: 12rem;
      overflow: auto;
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      background: var(--surface);
    }
    [role='option'],
    small {
      display: block;
      padding: 8px 12px;
      overflow-wrap: anywhere;
      font-size: var(--text-small);
    }
    [role='option'] {
      cursor: pointer;
    }
    [role='option']:hover,
    .active {
      background: var(--panel-footer);
      box-shadow: inset 3px 0 var(--focus);
    }
  `,
})
export class Combo {
  readonly controlId = input.required<string>();
  readonly label = input.required<string>();
  readonly selected = input('');
  readonly fallback = input('');
  readonly query = input('');
  readonly rows = input.required<readonly Option[]>();
  readonly disabled = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly describedBy = input('');
  readonly limit = input(200);
  readonly reader = input(false);
  readonly queried = output<string>();
  readonly picked = output<string>();
  readonly scan = output<KeyboardEvent>();
  readonly more = input(false);
  readonly loadMore = output<void>();
  readonly open = signal(false);
  readonly current = signal<Option | null>(null);
  readonly placeholder = input('');
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');
  private last?: Option;
  constructor() {
    afterRenderEffect((cleanup) => {
      const list = this.list()?.nativeElement;
      if (!list) return;
      const input = this.field().nativeElement;
      const position = () => {
        const rect = input.getBoundingClientRect();
        const below = window.innerHeight - rect.bottom - 10;
        const up = below < 190 && rect.top > below;
        Object.assign(list.style, {
          left: rect.left + 'px',
          width: rect.width + 'px',
          top: up ? 'auto' : rect.bottom + 4 + 'px',
          bottom: up ? window.innerHeight - rect.top + 4 + 'px' : 'auto',
          maxHeight: Math.max(0, Math.min(224, up ? rect.top - 10 : below)) + 'px',
        });
      };
      position();
      list.showPopover();
      const observer = new ResizeObserver(position);
      observer.observe(input);
      document.addEventListener('scroll', position, true);
      window.addEventListener('resize', position);
      cleanup(() => {
        observer.disconnect();
        document.removeEventListener('scroll', position, true);
        window.removeEventListener('resize', position);
      });
    });
  }
  emptyText() {
    if (/cliente/i.test(this.label())) return 'Nenhum cliente encontrado';
    if (/fornecedor/i.test(this.label())) return 'Nenhum fornecedor encontrado';
    return 'Nenhum resultado disponível';
  }
  describe(row: Option) {
    const info = row.sku
      ? [row.sku, row.unidadeComercial ?? 'UN', row.codigoBarras]
      : [documentText(row.documento ?? ''), row.telefone];
    const matches = this.rows().filter(
      (o) =>
        o.nome === row.nome &&
        o.documento === row.documento &&
        o.telefone === row.telefone &&
        o.sku === row.sku &&
        o.ativo === row.ativo,
    );
    return [
      row.nome,
      ...info,
      matches.length > 1 ? 'Opção ' + (matches.indexOf(row) + 1) : '',
      row.ativo ? '' : 'Inativo',
    ]
      .filter(Boolean)
      .join(' · ');
  }
  selection() {
    const option =
      this.rows().find((o) => String(o.id) === this.selected()) ??
      (String(this.last?.id) === this.selected() ? this.last : null);
    return option ? this.describe(option) : this.fallback() || 'Registro selecionado';
  }
  show(field: HTMLInputElement) {
    this.open.set(true);
    if (this.selected()) field.select();
  }
  close() {
    this.open.set(false);
    this.current.set(null);
  }
  type(text: string) {
    this.current.set(null);
    if (this.selected()) this.picked.emit('');
    this.queried.emit(text);
    this.open.set(true);
  }
  clear(field: HTMLInputElement) {
    this.type('');
    field.focus();
  }
  choose(row: Option, field: HTMLInputElement) {
    if (!this.rows().includes(row) || field.matches(':disabled')) return;
    this.last = row;
    this.picked.emit(String(row.id));
    this.queried.emit('');
    this.close();
    if (this.reader()) field.value = '';
    else
      setTimeout(() => {
        if (document.activeElement === field) field.select();
      });
  }
  key(e: KeyboardEvent) {
    if (e.isComposing) return;
    const field = e.target as HTMLInputElement;
    if (e.key === 'Escape' && this.open()) {
      e.preventDefault();
      e.stopPropagation();
      this.close();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      const row = this.current();
      if (this.open() && row && !e.repeat) this.choose(row, field);
      else if (this.reader()) {
        this.close();
        this.scan.emit(e);
      }
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    this.open.set(true);
    const rows = this.rows();
    const index = this.current() ? rows.indexOf(this.current()!) : -1;
    const row =
      rows[
        e.key === 'ArrowDown'
          ? Math.min(index + 1, rows.length - 1)
          : index < 0
            ? rows.length - 1
            : Math.max(0, index - 1)
      ];
    this.current.set(row ?? null);
    if (e.key === 'ArrowDown' && row && row === rows.at(-1) && this.more() && !e.repeat)
      this.loadMore.emit();
    if (row)
      setTimeout(() =>
        document
          .getElementById(this.controlId() + '-option-' + row.id)
          ?.scrollIntoView({ block: 'nearest' }),
      );
  }
}
