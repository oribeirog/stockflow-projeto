import { Component, computed, input } from '@angular/core';
import { Badge } from './badge';
import { Icon } from './icon';
import { statusPresentation } from './commercial-presentation';
@Component({
  selector: 'mnr-status-badge',
  host: { '[attr.data-status]': 'status()' },
  imports: [Badge, Icon],
  template:
    '<mnr-badge [tone]="appearance().tone"><mnr-icon [name]="appearance().icon" />{{appearance().label}}</mnr-badge>',
  styles: [
    ':host { display: inline-flex; max-width: 100%; white-space: nowrap; overflow-wrap: normal; } mnr-icon { width: 15px; height: 15px; flex-basis: 15px; }',
  ],
})
export class StatusBadge {
  readonly status = input.required<string>();
  readonly appearance = computed(() => statusPresentation(this.status()));
}
