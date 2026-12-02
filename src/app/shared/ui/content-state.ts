import { Component, input } from '@angular/core';
import { Icon, IconName } from './icon';
@Component({
  selector: 'mnr-content-state',
  imports: [Icon],
  templateUrl: './content-state.html',
  styles: [
    '.state-icon { display:grid;place-items:center;width:46px;height:46px;flex:0 0 46px;border-radius:12px;background:var(--info-soft);color:var(--focus); } .error .state-icon { background:var(--error-soft);color:var(--error); } h3 { font-size:18px;font-weight: var(--font-bold); } :host > div { align-items:center; }',
    ':host { display: block; min-width: 0; } :host > div { display: flex; gap: var(--space-3); padding: var(--space-5); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-control); } :host > div > div { min-width: 0; overflow-wrap: anywhere; } h3 { margin-bottom: var(--space-2); } .error { border-left: 3px solid var(--error); } .error mnr-icon { color: var(--error); } .loading mnr-icon { color: var(--focus); } p { margin-bottom: var(--space-3); } p:last-child { margin-bottom: 0; }',
  ],
})
export class ContentState {
  readonly kind = input<'loading' | 'empty' | 'error' | 'upcoming'>('empty');
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly icons: Record<'loading' | 'empty' | 'error' | 'upcoming', IconName> = {
    loading: 'clock',
    empty: 'info',
    error: 'warning',
    upcoming: 'clock',
  };
}
