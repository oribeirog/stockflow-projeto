const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { transpileModule, ModuleKind } = require('typescript');
const { runInNewContext } = require('node:vm');
const api = {};
runInNewContext(
  transpileModule(readFileSync('src/app/core/theme-preference.ts', 'utf8'), {
    compilerOptions: { module: ModuleKind.CommonJS },
  }).outputText,
  { exports: api },
);

test('Theme: clear default, invalid/blocked storage, saved dark and returning to light', () => {
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  assert.equal(api.readTheme(storage), 'light');
  data.set(api.THEME_STORAGE_KEY, 'system');
  assert.equal(api.readTheme(storage), 'light');
  const doc = { documentElement: { dataset: {} }, defaultView: { localStorage: storage } };
  assert.equal(api.initializeTheme(doc), 'light');
  assert(api.saveTheme(storage, 'dark'));
  assert.equal(api.initializeTheme(doc), 'dark');
  assert.equal(doc.documentElement.dataset.theme, 'dark');
  assert(api.saveTheme(storage, 'light'));
  assert.equal(api.initializeTheme(doc), 'light');
  const blocked = {
    getItem() {
      throw new Error('denied');
    },
    setItem() {
      throw new Error('full');
    },
  };
  assert.equal(api.readTheme(blocked), 'light');
  assert.equal(api.saveTheme(blocked, 'dark'), false);
  Object.defineProperty(doc.defaultView, 'localStorage', {
    get() {
      throw new Error('denied');
    },
  });
  assert.equal(api.initializeTheme(doc), 'light');
});
