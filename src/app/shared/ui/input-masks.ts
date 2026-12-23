import { documentoCanonico } from '../../../../shared/pessoa-values';

export type Mask = 'money' | 'document' | 'cnpj' | '';
const raw = (s: string) => s.replace(/[.\s/-]/g, '').toUpperCase();
export function personType(text: string) {
  const n = raw(text).length;
  const type = n === 11 ? 'PF' : n === 14 ? 'PJ' : null;
  if (!type) return null;
  try {
    return documentoCanonico(text, type) ? type : null;
  } catch {
    return null;
  }
}
// Only a valid CPF or an unambiguous CNPJ prefix identifies the person while typing.
export function documentKind(text: string) {
  const v = raw(text);
  if (!/^[A-Z0-9]{0,12}\d{0,2}$/.test(v)) return null;
  return /[A-Z]/.test(v) || v.length > 11 ? 'PJ' : personType(text);
}
export function documentText(text: string, pj = false) {
  const v = raw(text);
  if (!/^[A-Z0-9]{0,12}\d{0,2}$/.test(v)) return text;
  const marks: Record<number, string> =
    pj || v.length > 11 || /[A-Z]/.test(v)
      ? { 2: '.', 5: '.', 8: '/', 12: '-' }
      : { 3: '.', 6: '.', 9: '-' };
  return [...v].map((c, i) => (marks[i] ?? '') + c).join('');
}
function cents(digits: string) {
  const s = digits.replace(/^0+/, '').padStart(3, '0');
  return s.slice(0, -2) + ',' + s.slice(-2);
}
export function maskDisplay(value: string, mask: Mask) {
  if (!mask) return value;
  if (mask !== 'money') return documentText(value, mask === 'cnpj');
  if (!value) return '0,00';
  const m = /^(\d+)(?:[,.](\d{1,2}))?$/.exec(value);
  return m ? cents(m[1] + (m[2] ?? '').padEnd(2, '0')) : value;
}
function pastedMoney(value: string) {
  const s = value.trim().replace(/^R\$\s*/i, '');
  if (/^\d+$/.test(s)) return s;
  const match =
    /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(s) ?? /^(\d+)\.(\d{1,2})$/.exec(s);
  return match ? match[1].replaceAll('.', '') + (match[2] ?? '').padEnd(2, '0') : null;
}
export function editMask(
  text: string,
  mask: Mask,
  start: number,
  end: number,
  op: string,
  inserted = '',
) {
  const money = mask === 'money';
  const chars = (v: string) => (money ? v.replace(/\D/g, '') : raw(v));
  const current = chars(text);
  let from = chars(text.slice(0, start)).length,
    to = chars(text.slice(0, end)).length;
  let extra = '';
  if (op.startsWith('insert')) {
    if (money) {
      const v = op === 'insertFromPaste' ? pastedMoney(inserted) : inserted;
      if (!v || !/^\d+$/.test(v)) return null;
      extra = v;
    } else {
      if (!/^[a-z0-9.\s/-]+$/i.test(inserted)) return null;
      extra = raw(inserted);
      if (!extra) return null;
    }
  } else if (start === end) {
    if (op === 'deleteContentBackward') from = Math.max(0, from - 1);
    if (op === 'deleteContentForward') to++;
  }
  const next = current.slice(0, from) + extra + current.slice(to);
  if (!money && !/^[A-Z0-9]{0,12}\d{0,2}$/.test(next)) return null;
  const value = money
    ? cents(next)
    : documentText(next, mask === 'cnpj' && personType(next) !== 'PF');
  const count = from + extra.length + chars(value).length - next.length;
  let caret = 0;
  while (caret < value.length && chars(value.slice(0, caret)).length < count) caret++;
  return { value, caret };
}
