import { Component, input } from '@angular/core';
@Component({
  selector: 'mnr-badge',
  template: '<span [class]="tone()"><ng-content /></span>',
  styles: [
    ':host { display: inline-flex; max-width: 100%; } span { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; background: var(--surface-raised); color: var(--text-secondary); font-size: var(--text-badge); font-weight: var(--font-semibold); } .info { color: var(--focus); background: var(--info-soft); } .success { color: var(--success); background: var(--success-soft); } .warning { color: var(--warning); background: var(--warning-soft); } .error { color: var(--error); background: var(--error-soft); }',
  ],
})
export class Badge {
  readonly tone = input<'neutral' | 'success' | 'warning' | 'error' | 'info'>('neutral');
}
