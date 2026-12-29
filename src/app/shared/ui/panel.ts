import { Component, input } from '@angular/core';
import { Icon, type IconName } from './icon';

/** Presentation only: callers own filters, queries, actions and pagination. */
@Component({
  selector: 'mnr-panel',
  imports: [Icon],
  host: { '[attr.data-panel-kind]': 'kind()' },
  template: `
    <section class="panel" [class.results]="kind() === 'results'">
      <header class="panel-heading" data-panel-heading>
        @if (icon() !== 'info') {
          <span class="panel-icon"><mnr-icon [name]="icon()" /></span>
        }
        <div class="panel-copy">
          <h2 [attr.id]="headingId() || null" tabindex="-1">
            {{ title() }} <ng-content select="[panel-help]" />
          </h2>
          @if (description()) {
            <p>{{ description() }}</p>
          }
          <ng-content select="[panel-summary]" />
        </div>
        <div class="panel-actions"><ng-content select="[panel-actions],mnr-table-tools" /></div>
      </header>
      <div class="panel-body" data-panel-body><ng-content /></div>
      <footer class="panel-footer" data-panel-footer><ng-content select="[panel-footer]" /></footer>
    </section>
  `,
  styleUrl: './panel.scss',
})
export class Panel {
  readonly title = input.required<string>();
  readonly description = input('');
  readonly headingId = input('');
  readonly icon = input<IconName>('info');
  readonly kind = input<'standard' | 'filters' | 'results'>('standard');
}
