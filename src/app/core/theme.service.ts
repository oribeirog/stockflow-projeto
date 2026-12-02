import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { initializeTheme, saveTheme, Theme } from './theme-preference';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly selected = signal(initializeTheme(this.document));
  readonly theme = this.selected.asReadonly();
  readonly persistenceError = signal('');

  select(theme: Theme) {
    this.selected.set(theme);
    this.document.documentElement.dataset['theme'] = theme;
    let saved = false;
    try {
      const storage = this.document.defaultView?.localStorage;
      if (storage) saved = saveTheme(storage, theme);
    } catch {
      // Access itself may be unavailable in a restricted profile.
    }
    this.persistenceError.set(
      saved ? '' : 'O tema foi aplicado, mas não foi possível guardar sua escolha neste perfil.',
    );
  }
}
