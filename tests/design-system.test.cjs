const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
for (const theme of ['light', 'dark'])
  test(`Design system: ${theme} text, actions and focus retain measurable contrast`, () => {
    const css = fs.readFileSync('src/styles/_tokens.scss', 'utf8');
    const blocks = css.split(":root[data-theme='dark']");
    const palette = theme === 'light' ? blocks[0] : css;
    const tokens = Object.fromEntries(
      [...palette.matchAll(/--([a-z-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
    );
    function color(name) {
      let value = tokens[name];
      if (value.startsWith('var(')) value = color(value.slice(6, -1));
      return value;
    }
    function luminance(hex) {
      const rgb = hex
        .replace('#', '')
        .match(/../g)
        .map((v) => parseInt(v, 16) / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
    }
    function ratio(a, b) {
      const values = [luminance(a), luminance(b)].sort((a, b) => b - a);
      return (values[0] + 0.05) / (values[1] + 0.05);
    }
    for (const surface of ['background', 'surface', 'surface-raised']) {
      for (const text of ['text', 'text-secondary', 'error', 'success', 'warning'])
        assert(ratio(color(text), color(surface)) >= 4.5, `${text}/${surface}`);
      assert(ratio(color('focus'), color(surface)) >= 3, `focus/${surface}`);
      assert(ratio(color('control-border'), color(surface)) >= 3, `control/${surface}`);
    }
    for (const token of ['nav-text', 'nav-muted'])
      assert(ratio(color(token), color('surface-navigation')) >= 4.5, `navigation ${token}`);
    assert(ratio(color('nav-focus'), color('surface-navigation')) >= 3, 'navigation focus');
    assert(ratio(color('nav-focus'), color('nav-selected')) >= 3, 'selected navigation focus');
    assert(ratio(color('nav-text'), color('nav-hover')) >= 4.5, 'navigation hover');
    assert(ratio('#ffffff', color('nav-selected')) >= 4.5, 'navigation selection');
    for (const [foreground, background] of [
      ['focus', 'info-soft'],
      ['success', 'success-soft'],
      ['warning', 'warning-soft'],
      ['error', 'error-soft'],
    ])
      assert(ratio(color(foreground), color(background)) >= 4.5, `badge ${foreground}`);
    for (const name of ['action', 'action-hover', 'danger-action', 'danger-hover'])
      assert(ratio('#ffffff', color(name)) >= 4.5, `button ${name}`);
  });
