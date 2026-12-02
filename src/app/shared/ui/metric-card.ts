import { Component, input } from '@angular/core';
import { Icon, type IconName } from './icon';
@Component({
  selector: 'mnr-metric-card',
  imports: [Icon],
  host: { '[attr.data-tone]': 'tone()' },
  template: `
    <div class="metric-main">
      <span class="metric-icon"><mnr-icon [name]="icon()" /></span>
      <div class="metric-copy">
        <h3>{{ label() }}</h3>
        <strong [attr.data-metric]="metricId() || null">{{ value() }}</strong>
        <p>{{ hint() }}</p>
      </div>
    </div>
    <div class="metric-actions"><ng-content /></div>
  `,
  styleUrl: './metric-card.scss',
})
export class MetricCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly hint = input('');
  readonly metricId = input('');
  readonly icon = input<IconName>('finance');
  readonly tone = input<'info' | 'success' | 'warning' | 'error'>('info');
}
