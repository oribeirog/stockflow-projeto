import {
  Component,
  ElementRef,
  afterNextRender,
  input,
  output,
  viewChild,
  signal,
  OnDestroy,
} from '@angular/core';
import { Button } from './button';
import { Field } from './field';

@Component({
  selector: 'mnr-confirm',
  imports: [Button, Field],
  template: `<dialog
    #dialog
    aria-labelledby="confirm-title"
    aria-describedby="confirm-description"
    (keydown.escape)="$event.preventDefault(); $event.stopPropagation(); cancelled.emit()"
    (cancel)="$event.preventDefault(); cancelled.emit()"
  >
    <div class="stack">
      <header class="dialog-heading">
        <h2 id="confirm-title" tabindex="-1">{{ title() }}</h2>
        <button type="button" class="dialog-close" aria-label="Fechar" (click)="cancelled.emit()">
          ×
        </button>
      </header>
      <p id="confirm-description">{{ description() }}</p>
      @if (reasonRequired()) {
        <mnr-field
          controlId="confirm-reason"
          label="Justificativa"
          [maxLength]="4000"
          [required]="true"
          [multiline]="true"
          [value]="reason()"
          [error]="reasonError()"
          (valueChanged)="reason.set($event)"
        />
      }
      <ng-content />
      <div class="dialog-actions">
        <mnr-button variant="secondary" (pressed)="cancelled.emit()">{{ cancelText() }}</mnr-button
        ><mnr-button
          [variant]="danger() ? 'danger' : 'primary'"
          [disabled]="reasonRequired() && !reason().trim()"
          (pressed)="confirmed.emit(reason())"
          >{{ confirmText() }}</mnr-button
        >
      </div>
    </div>
  </dialog>`,
  styles: [
    `
      dialog {
        width: min(520px, calc(100% - 32px));
        max-height: calc(100% - 32px);
        overflow: auto;
        border: 1px solid var(--control-border);
        border-radius: var(--radius-card);
        background: var(--surface);
        color: var(--text);
        padding: 24px;
        box-shadow: var(--shadow-dialog);
      }
      dialog::backdrop {
        background: var(--backdrop);
      }
      p {
        white-space: pre-line;
        overflow-wrap: anywhere;
      }
      .dialog-heading {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .dialog-actions {
        display: flex;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 12px;
        padding-top: 18px;
        border-top: 1px solid var(--border);
      }
    `,
  ],
})
export class Confirm implements OnDestroy {
  private readonly origin = document.activeElement;
  readonly cancelText = input('Voltar');
  readonly confirmText = input('Confirmar');
  readonly danger = input(false);
  readonly focusReview = input(false);
  readonly title = input.required<string>();
  readonly description = input('');
  readonly reasonRequired = input(false);
  readonly reasonError = input('');
  readonly confirmed = output<string>();
  readonly cancelled = output<void>();
  readonly reason = signal('');
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  constructor() {
    afterNextRender(() => {
      const dialog = this.dialog().nativeElement;
      dialog.showModal();
      if (this.focusReview()) dialog.querySelector<HTMLElement>('h2')?.focus();
    });
  }
  ngOnDestroy() {
    const origin = this.origin;
    queueMicrotask(() => {
      if (
        (document.activeElement === document.body || !document.activeElement?.isConnected) &&
        origin instanceof HTMLElement &&
        origin.isConnected &&
        !origin.matches(':disabled')
      )
        origin.focus({ preventScroll: true });
    });
  }
}
