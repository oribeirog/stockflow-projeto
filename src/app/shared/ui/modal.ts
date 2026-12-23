import {
  Component,
  ElementRef,
  afterNextRender,
  input,
  output,
  viewChild,
  OnDestroy,
} from '@angular/core';
import { Button } from './button';
@Component({
  selector: 'mnr-modal',
  imports: [Button],
  template: ` <dialog
    #dialog
    [attr.aria-label]="title()"
    (keydown.escape)="$event.preventDefault(); $event.stopPropagation(); close()"
    (cancel)="$event.preventDefault(); close()"
  >
    <header>
      <h2>{{ title() }}</h2>
      <button
        type="button"
        class="dialog-close"
        aria-label="Fechar"
        [disabled]="busy()"
        (click)="close()"
      >
        ×
      </button>
    </header>
    <ng-content />
    <footer>
      <mnr-button variant="secondary" [disabled]="busy()" (pressed)="close()">{{
        closeLabel()
      }}</mnr-button>
    </footer>
  </dialog>`,
  styles: `
    dialog {
      width: min(820px, calc(100vw - 40px));
      max-height: calc(100dvh - 48px);
      overflow: auto;
      border: 1px solid var(--control-border);
      border-radius: var(--radius-card);
      background: var(--surface);
      color: var(--text);
      box-shadow: var(--shadow-dialog);
      padding: 22px;
    }
    :host(.compact) dialog {
      width: min(500px, calc(100vw - 40px));
    }
    header,
    footer {
      display: flex;
      gap: 14px;
      align-items: center;
    }
    header {
      margin-bottom: 18px;
    }
    footer {
      justify-content: flex-end;
      border-top: 1px solid var(--border);
      padding-top: 14px;
      margin-top: 18px;
    }
  `,
})
export class Modal implements OnDestroy {
  readonly closeLabel = input('Fechar');
  readonly title = input.required<string>();
  readonly busy = input(false);
  readonly dismissed = output<void>();
  private readonly ref = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly origin = document.activeElement;
  constructor() {
    afterNextRender(() => this.ref().nativeElement.showModal());
  }
  close() {
    if (!this.busy()) this.dismissed.emit();
  }
  ngOnDestroy() {
    const origin = this.origin;
    queueMicrotask(() => {
      if (
        origin instanceof HTMLElement &&
        origin.isConnected &&
        document.activeElement === document.body
      )
        origin.focus();
    });
  }
}
