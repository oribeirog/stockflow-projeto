import { Icon } from './icon';
import { Component, input, output } from '@angular/core';
import { dateForDisplay, dateFromDisplay } from './date-presentation';
import { editDateMask, normalizeDateMask, type DateMaskValue } from './date-mask';
@Component({
  imports: [Icon],
  selector: 'mnr-date-field',
  template: `
    <label [for]="controlId()">{{ label() }}</label>
    <div class="date-control">
      <input
        [id]="controlId()"
        type="text"
        [disabled]="disabled()"
        [required]="required()"
        inputmode="numeric"
        maxlength="4000"
        placeholder="dd/mm/aaaa"
        [value]="display(value())"
        [attr.aria-invalid]="error() ? 'true' : null"
        [attr.aria-describedby]="error() ? controlId() + '-error' : null"
        (beforeinput)="beforeInput($event)"
        (paste)="paste($event)"
        (input)="textInput($event)"
        (compositionend)="mask() && textInput($event)"
      />
      <label class="sr-only" [for]="controlId() + '-calendar'"
        >Escolher {{ label() }} no calendário</label
      >
      <button
        type="button"
        class="picker"
        [disabled]="disabled()"
        [attr.aria-label]="'Escolher ' + label() + ' no calendário'"
        (click)="calendar.showPicker()"
      >
        <mnr-icon name="calendar" />
      </button>
      <input
        #calendar
        tabindex="-1"
        aria-hidden="true"
        class="calendar"
        [id]="controlId() + '-calendar'"
        type="date"
        lang="pt-BR"
        [disabled]="disabled()"
        [value]="value()"
        [attr.aria-invalid]="error() ? 'true' : null"
        [attr.aria-describedby]="error() ? controlId() + '-error' : null"
        (input)="valueChanged.emit($any($event.target).value)"
      />
    </div>
    @if (error()) {
      <p class="field-error" [id]="controlId() + '-error'">{{ error() }}</p>
    }
  `,
  styles: `
    :host {
      display: grid;
      align-content: start;
      gap: 8px;
      min-width: 0;
    }
    label {
      font-size: 14px;
      font-weight: var(--font-semibold);
      line-height: 21px;
    }
    .date-control {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1fr) 44px;
    }
    input {
      width: 100%;
      min-width: 0;
      height: var(--control-height);
      font: inherit;
      font-weight: var(--font-data);
      color: var(--text);
      background: var(--control-background);
      border: 1px solid var(--control-border);
      padding: 8px 12px;
      border-radius: var(--radius-control) 0 0 var(--radius-control);
    }

    .picker {
      display: grid;
      place-items: center;
      background: var(--control-background);
      border: 1px solid var(--control-border);
      border-left: 0;
      border-radius: 0 var(--radius-control) var(--radius-control) 0;
      color: var(--focus);
      cursor: pointer;
    }
    .picker:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .calendar {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 44px;
      opacity: 0;
      pointer-events: none;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    .field-error {
      margin: 0;
      color: var(--danger);
      font-size: 14px;
    }
    [aria-invalid='true'] {
      border-color: var(--error);
    }
  `,
})
export class DateField {
  readonly controlId = input.required<string>();
  readonly label = input.required<string>();
  readonly value = input('');
  readonly error = input('');
  readonly mask = input(true);
  readonly disabled = input(false);
  readonly required = input(false);
  readonly valueChanged = output<string>();
  readonly display = dateForDisplay;
  readonly fromDisplay = dateFromDisplay;

  beforeInput(event: Event) {
    const inputEvent = event as InputEvent;
    if (!this.mask() || !event.cancelable || inputEvent.isComposing) return;
    const control = event.target as HTMLInputElement;
    const action = {
      insertText: 'insert',
      insertReplacementText: 'insert',
      deleteContentBackward: 'backward',
      deleteContentForward: 'forward',
      deleteByCut: 'cut',
    } as const;
    const operation = action[inputEvent.inputType as keyof typeof action];
    if (!operation || (operation === 'insert' && inputEvent.data === null)) return;
    event.preventDefault();
    this.apply(
      control,
      editDateMask(
        control.value,
        control.selectionStart ?? 0,
        control.selectionEnd ?? 0,
        operation,
        inputEvent.data ?? '',
      ),
    );
  }

  paste(event: ClipboardEvent) {
    if (!this.mask() || !event.clipboardData) return;
    event.preventDefault();
    const control = event.target as HTMLInputElement;
    this.apply(
      control,
      editDateMask(
        control.value,
        control.selectionStart ?? 0,
        control.selectionEnd ?? 0,
        'insert',
        dateForDisplay(event.clipboardData.getData('text')),
      ),
    );
  }

  textInput(event: Event) {
    const control = event.target as HTMLInputElement;
    if (!this.mask()) {
      this.valueChanged.emit(dateFromDisplay(control.value));
      return;
    }
    if ((event as InputEvent).isComposing) return;
    const formatted = normalizeDateMask(
      dateForDisplay(control.value),
      control.selectionStart ?? control.value.length,
      control.selectionEnd ?? control.value.length,
    );
    if (formatted) this.apply(control, formatted);
    else control.value = dateForDisplay(this.value());
  }

  private apply(control: HTMLInputElement, value: DateMaskValue) {
    control.value = value.text;
    control.setSelectionRange(value.start, value.end);
    const converted = dateFromDisplay(value.text);
    // Inputs can still contain the previous render's value during rapid edits.
    // Always publish the latest text, including when it matches that older input.
    this.valueChanged.emit(converted);
  }
}
