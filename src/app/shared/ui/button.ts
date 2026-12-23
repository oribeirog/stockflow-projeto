import { Component, input, output } from '@angular/core';
import { Icon, IconName } from './icon';
@Component({
  selector: 'mnr-button',
  imports: [Icon],
  template: `<button
    [type]="type()"
    [class.outline]="variant() === 'outline'"
    [class.secondary]="variant() === 'secondary'"
    [class.tertiary]="variant() === 'tertiary'"
    [class.danger]="variant() === 'danger'"
    [disabled]="disabled()"
    (click)="pressed.emit()"
  >
    @if (icon(); as name) {
      <mnr-icon [name]="name" />
    }
    <ng-content />
  </button>`,
  styleUrl: './button.scss',
})
export class Button {
  readonly icon = input<IconName | null>(null);
  readonly variant = input<'primary' | 'outline' | 'secondary' | 'tertiary' | 'danger'>('primary');
  readonly type = input<'button' | 'submit'>('button');
  readonly disabled = input(false);
  readonly pressed = output<void>();
}
