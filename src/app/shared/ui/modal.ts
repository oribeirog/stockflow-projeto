import {
  Component,
  ElementRef,
  afterNextRender,
  input,
  output,
  viewChild,
  OnDestroy,
} from '@angular/core';

@Component({
  selector: 'mnr-modal',
  host: { style: 'display:contents' },
  template: ` <dialog
    #dialog
    (pointerdown)="outside = onBackdrop($event)"
    (click)="ifBackdrop($event)"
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
    header {
      display: flex;
      gap: 14px;
      align-items: center;
    }
    header {
      margin-bottom: 18px;
    }
  `,
})
export class Modal implements OnDestroy {
  readonly informative = input(true);
  outside = false;
  onBackdrop(event: MouseEvent) {
    const d = this.ref().nativeElement,
      r = d.getBoundingClientRect();
    return (
      event.target === d &&
      (event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom)
    );
  }
  ifBackdrop(event: MouseEvent) {
    if (this.informative() && this.outside && this.onBackdrop(event)) this.close();
    this.outside = false;
  }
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
        origin.focus({ preventScroll: true });
    });
  }
}
