import { Component } from '@angular/core';
@Component({
  selector: 'mnr-card',
  template: '<ng-content />',
  styles: [
    ':host { display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; padding: var(--space-5); border: 1px solid var(--border); border-radius: var(--radius-card); background: var(--surface); box-shadow: var(--shadow-card); }',
  ],
})
export class Card {}
