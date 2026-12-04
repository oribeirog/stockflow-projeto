export interface DateMaskValue {
  text: string;
  start: number;
  end: number;
}

const digits = (text: string) => text.replace(/\D/g, '');
const format = (text: string) =>
  text.replace(/^(\d{2})(\d)/, '$1/$2').replace(/^(\d{2}\/\d{2})(\d)/, '$1/$2');
function position(text: string, count: number) {
  if (!count) return 0;
  for (let index = 0; index < text.length; index++) {
    if (/\d/.test(text[index]) && --count === 0) return index + 1;
  }
  return text.length;
}

/** Edit civil-date digits without truncating existing digits or inventing missing ones. */
export function editDateMask(
  text: string,
  start: number,
  end: number,
  action: 'insert' | 'backward' | 'forward' | 'cut',
  inserted = '',
): DateMaskValue {
  const unchanged = { text, start, end };
  const current = digits(text);
  let from = digits(text.slice(0, start)).length;
  let to = digits(text.slice(0, end)).length;
  if (action === 'insert') {
    if (!/^[\d/]*$/.test(inserted)) return unchanged;
    if (inserted === '/') {
      const caret = text[start] === '/' && start === end ? start + 1 : start;
      return { text, start: caret, end: start === end ? caret : end };
    }
  } else if (start === end) {
    if (action === 'backward') from = Math.max(0, from - 1);
    if (action === 'forward') to = Math.min(current.length, to + 1);
  }
  const addition = action === 'insert' ? digits(inserted) : '';
  const next = current.slice(0, from) + addition + current.slice(to);
  if (next.length > 8) return unchanged;
  const formatted = format(next);
  const caret = position(formatted, from + addition.length);
  return { text: formatted, start: caret, end: caret };
}

/** Fallback for non-cancelable browser input (e.g. autofill/history). */
export function normalizeDateMask(text: string, start: number, end: number): DateMaskValue | null {
  if (!/^[\d/]*$/.test(text) || digits(text).length > 8) return null;
  const formatted = format(digits(text));
  return {
    text: formatted,
    start: position(formatted, digits(text.slice(0, start)).length),
    end: position(formatted, digits(text.slice(0, end)).length),
  };
}
