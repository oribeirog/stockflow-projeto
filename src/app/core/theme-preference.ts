export type Theme = 'light' | 'dark';
export const THEME_STORAGE_KEY = 'mnr-gestao.theme.v1';

export function readTheme(storage: Pick<Storage, 'getItem'>): Theme {
  try {
    return storage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(storage: Pick<Storage, 'setItem'>, theme: Theme): boolean {
  try {
    storage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}

export function initializeTheme(document: Document): Theme {
  let theme: Theme = 'light';
  try {
    const storage = document.defaultView?.localStorage;
    if (storage) theme = readTheme(storage);
  } catch {
    // Visual preferences must never prevent the application from opening.
  }
  document.documentElement.dataset['theme'] = theme;
  return theme;
}
