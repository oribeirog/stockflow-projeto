import { Component, input } from '@angular/core';
export type IconName =
  | 'refresh'
  | 'profit'
  | 'money'
  | 'ticket'
  | 'photo'
  | 'finance'
  | 'dashboard'
  | 'perfumes'
  | 'stock'
  | 'sales'
  | 'purchases'
  | 'clients'
  | 'suppliers'
  | 'reports'
  | 'settings'
  | 'menu'
  | 'arrow'
  | 'info'
  | 'check'
  | 'warning'
  | 'clock'
  | 'search'
  | 'filter'
  | 'add'
  | 'edit'
  | 'download'
  | 'upload'
  | 'restore'
  | 'calendar';
const paths: Record<IconName, string> = {
  refresh: 'M20 4v6h-6 M4 20v-6h6 M20 10A8 8 0 0 0 5 8 M4 14a8 8 0 0 0 15 2',
  money: 'M12 2v20 M18 7c0-5-12-5-12 0s12 4 12 10-12 5-12 0',
  profit: 'M3 19h18 M4 15l6-6 4 4 7-9 M14 4h7v7',
  ticket: 'M5 3h14v18l-4-2-3 2-3-2-4 2z M9 8h6 M9 13h4',
  photo: 'M3 4h18v16H3z M3 17l6-6 5 5 3-3 4 4 M16 8h.01',
  add: 'M12 5v14 M5 12h14',
  edit: 'M4 16l-1 5 5-1L21 7l-4-4z M14 6l4 4',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5',
  upload: 'M12 16V4 M7 9l5-5 5 5 M4 16v5h16v-5',
  restore: 'M3 10a9 9 0 1 1 1 8 M3 4v6h6 M12 7v5l3 2',
  calendar: 'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4',
  search: 'M21 21l-5-5 M18 10a8 8 0 1 0-16 0 8 8 0 0 0 16 0',
  filter: 'M3 4h18l-7 8v7l-4 2v-9z',
  finance: 'M3 5h18v14H3z M3 9h18 M7 14h3 M16 13v3 M14 14.5h4',
  dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  perfumes: 'M3 4h8l10 10-7 7L3 10z M7 8h.01',
  stock: 'M3 7l9-4 9 4-9 4z M3 7v10l9 4 9-4V7 M12 11v10',
  sales: 'M3 3h2l3 12h11l2-8H6 M9 20h.01 M18 20h.01',
  purchases: 'M5 7h14l1 14H4z M9 8V6a3 3 0 0 1 6 0v2',
  clients:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 7 M22 21v-2a4 4 0 0 0-3-3.87',
  suppliers: 'M3 21V3h12v18 M15 9h6v12 M1 21h22 M6 7h6 M6 11h6 M6 15h6 M18 13v4',
  reports: 'M4 3v18h17 M8 17v-5 M13 17V7 M18 17v-8',
  settings:
    'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  arrow: 'M5 12h14 M14 7l5 5-5 5',
  info: 'M12 11v6 M12 7h.01 M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0',
  check: 'M5 12l4 4L19 6',
  warning: 'M12 3L2 21h20z M12 9v5 M12 18h.01',
  clock: 'M12 6v6l4 2 M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0',
};
@Component({
  selector: 'mnr-icon',
  template:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path [attr.d]="paths[name()]" /></svg>',
  styles: [
    ':host { display: inline-flex; width: 20px; height: 20px; flex: 0 0 20px; } svg { width: 100%; height: 100%; }',
  ],
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly paths = paths;
}
