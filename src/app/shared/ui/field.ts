import { editMask, maskDisplay, type Mask } from './input-masks';
import { Component, input, output } from '@angular/core';
@Component({ selector: 'mnr-field', templateUrl: './field.html', styleUrl: './field.scss' })
export class Field {
  readonly controlId = input.required<string>();
  readonly label = input.required<string>();
  readonly hideLabel = input(false);
  readonly value = input('');
  readonly placeholder = input('');
  readonly hint = input('');
  readonly inlineHint = input('');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly error = input('');
  readonly maxLength = input(4000);
  readonly inputMode = input<'text' | 'decimal' | 'numeric'>('text');
  readonly mask = input<Mask>('');
  readonly display = maskDisplay;
  moneyFocus(event: Event) {
    const target = event.target as HTMLInputElement;
    if (
      this.mask() === 'money' &&
      target.value === '0,00' &&
      target.selectionStart === target.selectionEnd
    )
      target.setSelectionRange(4, 4);
  }
  before(event: Event) {
    const e = event as InputEvent;
    if (
      !this.mask() ||
      !e.cancelable ||
      e.isComposing ||
      ![
        'insertText',
        'insertReplacementText',
        'deleteContentBackward',
        'deleteContentForward',
        'deleteByCut',
      ].includes(e.inputType)
    )
      return;
    this.apply(e, e.inputType, e.data ?? '');
  }
  paste(e: ClipboardEvent) {
    if (this.mask() && e.clipboardData)
      this.apply(e, 'insertFromPaste', e.clipboardData.getData('text'));
  }
  private apply(e: Event, op: string, inserted: string) {
    e.preventDefault();
    const el = e.target as HTMLInputElement;
    const result = editMask(
      el.value,
      this.mask(),
      el.selectionStart ?? 0,
      el.selectionEnd ?? 0,
      op,
      inserted,
    );
    if (!result || result.value.length > this.maxLength()) return;
    el.value = result.value;
    el.setSelectionRange(result.caret, result.caret);
    this.valueChanged.emit(result.value);
  }
  changed(e: Event) {
    const el = e.target as HTMLInputElement;
    if (!this.mask()) {
      this.valueChanged.emit(el.value);
      return;
    }
    const result = editMask('', this.mask(), 0, 0, 'insertFromPaste', el.value);
    el.value =
      el.value === ''
        ? maskDisplay('', this.mask())
        : (result?.value ?? maskDisplay(this.value(), this.mask()));
    this.valueChanged.emit(el.value);
  }
  readonly multiline = input(false);
  readonly valueChanged = output<string>();
}
