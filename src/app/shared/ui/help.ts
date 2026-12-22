import { Component, input, signal } from '@angular/core';
import { Modal } from './modal';
import { Icon } from './icon';
@Component({
  selector: 'mnr-help',
  imports: [Modal, Icon],
  template: ` <button
      type="button"
      [attr.aria-label]="label()"
      aria-haspopup="dialog"
      (click)="open.set(true)"
    >
      <mnr-icon name="info" />
    </button>
    @if (open()) {
      <mnr-modal class="compact" [title]="label()" (dismissed)="open.set(false)"
        ><ng-content
      /></mnr-modal>
    }`,
  styles: `
    :host {
      display: inline-flex;
      vertical-align: middle;
      text-align: left;
      white-space: normal;
      font-weight: var(--font-regular);
    }
    button {
      display: grid;
      place-items: center;
      color: var(--focus);
      background: var(--info-soft);
      border-radius: 50%;
      border: 0;
      cursor: pointer;
      width: 32px;
      height: 32px;
    }
  `,
})
export class Help {
  readonly label = input.required<string>();
  readonly open = signal(false);
}
