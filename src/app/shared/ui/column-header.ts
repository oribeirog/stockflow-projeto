import { editMask } from './input-masks';
import { DateField } from './date-field';
import { validPeriod } from '../../features/dashboard/presentation';
import { Help } from './help';
import {
  Component,
  ElementRef,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  AfterViewInit,
} from '@angular/core';
import type { ColumnDefinition, ColumnFilter, TableQuery } from '../../../../shared/table-query';
import { ColumnState, parseColumnNumber } from '../../../../shared/table-state';
export { ColumnState } from '../../../../shared/table-state';
@Component({
  imports: [Help, DateField],
  selector: 'th[mnrColumn]',
  template: `<span class="column-controls"
      ><button
        type="button"
        class="column-sort"
        (click)="sort()"
        [attr.aria-label]="'Ordenar ' + definition.label"
        [title]="'Ordenar ' + definition.label"
      >
        {{ columnName }}
        <span aria-hidden="true">{{
          state.direction(definition.key) === 'asc'
            ? '↑'
            : state.direction(definition.key) === 'desc'
              ? '↓'
              : '↕'
        }}</span></button
      ><button
        #trigger
        type="button"
        class="column-filter"
        [class.active]="active()"
        (click)="open()"
        [attr.aria-label]="'Filtrar ' + filterName + (active() ? ' — filtro ativo' : '')"
        [attr.aria-expanded]="opened"
        aria-haspopup="dialog"
        title="Filtrar coluna"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <path d="M3 4h18l-7 8v7l-4 2V12Z" fill="none" stroke="currentColor" stroke-width="2" />
        </svg>
      </button>
      @if (definition.key === 'custo') {
        <mnr-help label="Sobre o custo médio"
          >Valor por unidade, arredondado para consulta. As movimentações usam o custo
          exato.</mnr-help
        >
      }
      @if (definition.key === 'recebido') {
        <mnr-help label="Sobre o valor recebido"
          >Valor líquido destinado à parcela, já descontados os estornos.</mnr-help
        >
      }
    </span>
    <dialog
      #dialog
      (close)="closed()"
      (cancel)="opened = false"
      [attr.aria-label]="'Filtrar ' + filterName"
    >
      <form (submit)="$event.preventDefault(); apply()">
        <div class="row filter-heading">
          <h3>Filtrar {{ filterName }}</h3>
          <button type="button" class="dialog-close" aria-label="Fechar" (click)="dialog.close()">
            ×
          </button>
        </div>
        @if (definition.type === 'text') {
          <label
            >Contém<input
              name="text"
              maxlength="200"
              [value]="text"
              (input)="text = $any($event.target).value"
          /></label>
        } @else if (definition.type === 'option') {
          <label
            >Selecionar<select
              name="option"
              [value]="option"
              (change)="option = $any($event.target).value"
            >
              <option value="__all">Todas as opções</option>
              @for (o of definition.options ?? []; track o.value) {
                <option [value]="o.value">{{ o.label }}</option>
              }
            </select></label
          >
        } @else {
          <div class="bounds">
            @if (definition.type === 'date') {
              <mnr-date-field
                [controlId]="'column-' + definition.key + '-from'"
                label="Data inicial"
                [value]="min"
                (valueChanged)="min = $event"
              /><mnr-date-field
                [controlId]="'column-' + definition.key + '-to'"
                label="Data final"
                [value]="max"
                (valueChanged)="max = $event"
              />
            } @else {
              <label
                >Mínimo<input
                  name="min"
                  [placeholder]="definition.type === 'money' ? '0,00' : ''"
                  (beforeinput)="money($event, 'min')"
                  (paste)="money($event, 'min')"
                  type="text"
                  inputmode="decimal"
                  [value]="min"
                  (input)="min = $any($event.target).value" /></label
              ><label
                >Máximo<input
                  name="max"
                  [placeholder]="definition.type === 'money' ? '0,00' : ''"
                  (beforeinput)="money($event, 'max')"
                  (paste)="money($event, 'max')"
                  type="text"
                  inputmode="decimal"
                  [value]="max"
                  (input)="max = $any($event.target).value"
              /></label>
            }
          </div>
          @if (definition.type === 'money') {
            <p class="hint">
              Valor preenchido da direita para a esquerda. Deixe em branco para não limitar.
            </p>
          }
          @if (definition.key === 'quantidade') {
            <label
              >Condição<select
                name="condition"
                [value]="condition"
                (change)="condition = $any($event.target).value"
              >
                <option value="__all">Todas</option>
                <option value="zero">Sem estoque</option>
                <option value="baixo">Abaixo do mínimo</option>
                <option value="regular">No mínimo ou acima</option>
              </select></label
            >
            <div class="bounds">
              <label
                >Estoque mínimo de<input
                  name="minimumStock"
                  inputmode="numeric"
                  [value]="stockMin"
                  (input)="stockMin = $any($event.target).value" /></label
              ><label
                >Estoque mínimo até<input
                  name="maximumStock"
                  inputmode="numeric"
                  [value]="stockMax"
                  (input)="stockMax = $any($event.target).value"
              /></label>
            </div>
          }
        }
        @if (error) {
          <p role="alert">{{ error }}</p>
        }
        <div class="actions">
          <button type="button" (click)="clear()">Limpar esta coluna</button
          ><button class="apply" type="submit">Aplicar filtro</button>
        </div>
      </form>
    </dialog>`,
  styles: [
    `
      :host {
        vertical-align: middle;
      }
      .column-controls {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        vertical-align: middle;
        max-width: 100%;
        gap: 3px;
      }
      :host(.col-count[data-column='unidade']) .column-controls {
        gap: 2px;
      }
      :host(.col-count[data-column='unidade']) :is(.column-sort, .column-filter) {
        padding-inline: 0;
        gap: 2px;
      }
      .column-sort,
      .column-filter {
        font: inherit;
        font-weight: 600;
        color: inherit;
        border: 0;
        background: transparent;
        min-height: 28px;
        padding: 2px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .column-sort {
        white-space: normal;
        overflow-wrap: normal;
        word-break: normal;
        text-align: center;
        text-wrap: balance;
      }
      .column-filter {
        flex-shrink: 0;
      }
      .column-sort:hover,
      .column-filter:hover,
      .active {
        color: var(--action);
        background: var(--selection);
      }
      button:focus-visible {
        outline: 2px solid var(--focus);
        outline-offset: 2px;
      }
      dialog {
        position: fixed;
        inset: 0;
        margin: auto;
        box-sizing: border-box;
        width: min(460px, calc(100vw - 32px));
        color: var(--text);
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 24px;
        max-width: min(460px, calc(100vw - 32px));
        max-height: calc(100dvh - 32px);
        overflow: auto;
        text-align: left;
        font-weight: 400;
      }
      dialog::backdrop {
        background: var(--backdrop);
      }
      h3 {
        margin: 0;
        font-size: 19px;
      }
      label {
        display: grid;
        gap: 6px;
        font-size: 14px;
        font-weight: 600;
        margin-bottom: 0;
        padding: 0;
        min-width: 0;
        grid-template-columns: minmax(0, 1fr);
      }
      input,
      select {
        width: 100%;
        min-width: 0;
        box-sizing: border-box;
        font: inherit;
        padding: 8px;
        min-height: 40px;
        border: 1px solid var(--control-border);
        border-radius: 6px;
        background: var(--surface);
        color: var(--text);
      }
      .filter-heading {
        margin-bottom: 16px;
      }
      dialog form {
        display: grid;
        gap: 12px;
      }
      .bounds {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .hint {
        font-size: 13px;
        color: var(--text-secondary);
      }
      .actions {
        justify-content: space-between;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 16px;
      }
      .actions button {
        font: inherit;
        border: 1px solid var(--control-border);
        border-radius: 6px;
        padding: 8px 12px;
        background: var(--surface);
        color: var(--text);
        min-height: 40px;
        cursor: pointer;
      }
      .actions button:not(.apply) {
        color: var(--focus);
        border-color: currentColor;
      }
      .actions .apply {
        background: var(--action);
        color: white;
        border-color: var(--action);
      }
      @media (max-width: 450px) {
        .bounds {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
  host: {
    scope: 'col',
    '[attr.data-column]': 'definition.key',
    '[attr.aria-sort]':
      "state.direction(definition.key)==='asc'?'ascending':state.direction(definition.key)==='desc'?'descending':'none'",
  },
})
export class ColumnHeader implements AfterViewInit {
  @Input({ required: true }) definition!: ColumnDefinition;
  @Input({ required: true }) state!: ColumnState;
  @Input() query?: TableQuery;
  @Output() changed = new EventEmitter<void>();
  @ViewChild('dialog', { static: true }) dialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('trigger', { static: true }) trigger!: ElementRef<HTMLButtonElement>;
  text = '';
  option = '__all';
  min = '';
  max = '';
  condition = '__all';
  stockMin = '';
  stockMax = '';
  error = '';
  opened = false;
  get columnName() {
    const labels: Record<string, string> = {
      Estado: 'Situação',
      'Disponível / mínimo': 'Disponível / mín.',
      'Quantidade / valor': 'Qtd. / valor',
      'Saldo posterior': 'Saldo final',
      'Datas e justificativa': 'Data / motivo',
      'Forma histórica': 'Forma de pagamento',
      'Data efetiva': 'Data',
      'Pagamentos registrados': 'Valor pago',
      'Pendente exigível': 'Pendente',
    };
    return labels[this.definition.label] ?? this.definition.label;
  }
  get filterName() {
    return this.columnName.charAt(0).toLocaleLowerCase('pt-BR') + this.columnName.slice(1);
  }
  money(e: Event, key: 'min' | 'max') {
    if (this.definition.type !== 'money' || !e.cancelable) return;
    const el = e.target as HTMLInputElement,
      paste = e instanceof ClipboardEvent;
    const op = paste ? 'insertFromPaste' : (e as InputEvent).inputType;
    if (!op?.startsWith('insert') && !op?.startsWith('delete')) return;
    e.preventDefault();
    const data = (paste ? e.clipboardData?.getData('text') : (e as InputEvent).data) ?? '';
    const from = el.selectionStart ?? 0,
      to = el.selectionEnd ?? 0;
    const negative =
      this.definition.signed &&
      (data.startsWith('-') ||
        (el.value.startsWith('-') && from > 0 && !(from === 1 && op === 'deleteContentBackward')));
    if (op.startsWith('delete') && from === 0 && to === el.value.length) {
      this[key] = el.value = '';
      return;
    }
    if (data === '-' && negative) {
      this[key] = el.value = '-' + el.value.replace(/^-/, '');
      return;
    }
    const result = editMask(
      el.value,
      'money',
      from,
      to,
      op,
      negative ? data.replace(/^-/, '') : data,
    );
    if (!result) return;
    this[key] = el.value = (negative ? '-' : '') + result.value;
    const caret = result.caret + (negative ? 1 : 0);
    el.setSelectionRange(caret, caret);
  }
  active() {
    return (
      !!this.state.query.filters?.[this.definition.key] ||
      (this.definition.key === 'quantidade' &&
        !!(this.state.query.filters?.['condicao'] || this.state.query.filters?.['minimo']))
    );
  }
  ngAfterViewInit() {
    const key = this.state.pendingFocus;
    if (key.endsWith(':' + this.definition.key)) {
      this.state.pendingFocus = '';
      queueMicrotask(() => {
        if (key.startsWith('filter:')) this.trigger.nativeElement.focus({ preventScroll: true });
        else
          (this.trigger.nativeElement.previousElementSibling as HTMLElement | null)?.focus({
            preventScroll: true,
          });
      });
    }
  }
  sort() {
    this.state.toggle(this.definition.key);
    this.state.pendingFocus = 'sort:' + this.definition.key;
    this.changed.emit();
  }
  open() {
    const f = this.state.query.filters?.[this.definition.key];
    const format = (v: unknown) =>
      v === undefined
        ? ''
        : this.definition.type === 'money'
          ? ((v as number) / 100).toFixed(2).replace('.', ',')
          : String(v);
    this.text = f?.text ?? '';
    this.option = f?.option ?? '__all';
    this.min = format(f?.min);
    this.max = format(f?.max);
    this.condition = this.state.query.filters?.['condicao']?.option ?? '__all';
    this.stockMin = String(this.state.query.filters?.['minimo']?.min ?? '');
    this.stockMax = String(this.state.query.filters?.['minimo']?.max ?? '');
    this.error = '';
    this.opened = true;
    this.dialog.nativeElement.showModal();
  }
  closed() {
    this.opened = false;
    this.trigger.nativeElement.focus({ preventScroll: true });
  }
  clear() {
    this.state.filter(this.definition.key, undefined);
    if (this.definition.key === 'quantidade') {
      this.state.filter('condicao', undefined);
      this.state.filter('minimo', undefined);
    }
    this.dialog.nativeElement.close();
    this.state.pendingFocus = 'filter:' + this.definition.key;
    this.changed.emit();
  }
  apply() {
    try {
      const type = this.definition.type;
      if (
        type === 'date' &&
        [this.min, this.max].some((d) => d && !validPeriod({ dataInicio: d, dataFim: d }))
      )
        throw Error('Informe uma data válida em DD/MM/AAAA.');
      let value: ColumnFilter | undefined;
      if (type === 'text') value = this.text ? { text: this.text } : undefined;
      else if (type === 'option')
        value = this.option === '__all' ? undefined : { option: this.option };
      else {
        const min =
          type === 'date'
            ? this.min || undefined
            : parseColumnNumber(this.min, type === 'money', this.definition.signed);
        const max =
          type === 'date'
            ? this.max || undefined
            : parseColumnNumber(this.max, type === 'money', this.definition.signed);
        if (min !== undefined && max !== undefined && min > max)
          throw Error('O mínimo não pode superar o máximo.');
        value = min === undefined && max === undefined ? undefined : { min, max };
      }
      let minimum: ColumnFilter | undefined;
      if (this.definition.key === 'quantidade') {
        const min = parseColumnNumber(this.stockMin, false),
          max = parseColumnNumber(this.stockMax, false);
        if (min !== undefined && max !== undefined && min > max)
          throw Error('Estoque mínimo: confira o intervalo.');
        minimum = min === undefined && max === undefined ? undefined : { min, max };
      }
      this.state.filter(this.definition.key, value);
      if (this.definition.key === 'quantidade') {
        this.state.filter(
          'condicao',
          this.condition === '__all' ? undefined : { option: this.condition },
        );
        this.state.filter('minimo', minimum);
      }
      this.dialog.nativeElement.close();
      this.state.pendingFocus = 'filter:' + this.definition.key;
      this.changed.emit();
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'Confira os filtros.';
    }
  }
}
@Component({
  selector: 'mnr-table-tools',
  template: `<div class="tools">
    <button type="button" [disabled]="!count()" (click)="state.clearFilters(); changed.emit()">
      Limpar filtros de colunas</button
    ><button
      type="button"
      [disabled]="!state.query.sort"
      (click)="state.resetOrder(); changed.emit()"
    >
      Restaurar ordem padrão
    </button>
    @for (key of keys(); track key) {
      <button
        type="button"
        (click)="state.filter(key, undefined); changed.emit()"
        [attr.aria-label]="'Limpar filtro de ' + label(key)"
      >
        {{ label(key) }} ×
      </button>
    }
  </div>`,
  styles: [
    `
      .tools {
        justify-content: flex-end;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        margin-bottom: 0;
        font-size: 13px;
      }
      button {
        font: inherit;
        font-weight: 600;
        background: var(--surface);
        color: var(--text);
        border: 1px solid var(--control-border);
        border-radius: 6px;
        padding: 6px 10px;
        min-height: 32px;
        cursor: pointer;
      }
      button:focus-visible {
        outline: 2px solid var(--focus);
        outline-offset: 2px;
      }
    `,
  ],
})
export class TableTools {
  @Input({ required: true }) state!: ColumnState;
  @Input() query?: TableQuery;
  @Input() columns: readonly ColumnDefinition[] = [];
  @Output() changed = new EventEmitter<void>();
  keys() {
    return Object.keys(this.state.query.filters ?? {});
  }
  label(key: string) {
    return (
      this.columns.find((c) => c.key === key)?.label ??
      (key === 'condicao' ? 'Condição do estoque' : 'Estoque mínimo')
    );
  }
  count() {
    return Object.keys(this.state.query.filters ?? {}).length;
  }
}
