import { SaxesParser } from 'saxes';

// Preflight only: count potential work; never expand a range into cells.
export const XML_LIMITS = {
  rows: 5002,
  columns: 64,
  elements: 500_000,
  rangeCells: 100_000,
  totalCells: 250_000,
  nameText: 16_384,
  sheetId: 1024,
  sheets: 8,
};
export interface XmlBudget {
  elements: number;
  cells: number;
}
export class XmlPlanilhaError extends Error {}
// ExcelJS uses these decoded identifiers as keys of plain objects.
const reservedKeys = new Set(
  [...Object.getOwnPropertyNames(Object.prototype), 'prototype'].map((key) => key.toLowerCase()),
);
export function identificadorXlsxSeguro(value: string | undefined): boolean {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 255 &&
    value.trim().length > 0 &&
    !reservedKeys.has(value.trim().toLowerCase())
  );
}
export function validarXmlPlanilha(
  xml: string,
  file: string,
  budget: XmlBudget,
  limits = XML_LIMITS,
) {
  const invalid = (): never => {
    throw new XmlPlanilhaError('XML ou intervalos XLSX fora dos limites.');
  };
  const add = (cells: number) => {
    if (!Number.isSafeInteger(cells) || cells > limits.rangeCells) invalid();
    budget.cells += cells;
    if (budget.cells > limits.totalCells) invalid();
  };
  const address = (value: string): [number, number] => {
    const match = /^\$?([A-Z]{1,3})\$?([1-9]\d{0,6})$/i.exec(value);
    if (!match) return invalid();
    const column = [...match[1].toUpperCase()].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
    const row = Number(match[2]);
    if (column > limits.columns || row > limits.rows) invalid();
    return [column, row];
  };
  const range = (raw: string, allocate = true, qualified = false) => {
    if (!raw || raw.length > 128 || /[\[\]]/.test(raw)) invalid();
    const separator = raw.lastIndexOf('!');
    if (separator >= 0) {
      if (!qualified) invalid();
      const sheet = raw.slice(0, separator);
      if (!sheet || /[\[\]:\\/?*]/.test(sheet)) invalid();
      if (sheet.startsWith("'")) {
        if (!/^'(?:[^']|'')+'$/.test(sheet)) invalid();
      } else if (/[!'^\s]/.test(sheet)) invalid();
      const sheetKey = sheet.startsWith("'") ? sheet.slice(1, -1).replace(/''/g, "'") : sheet;
      if (!identificadorXlsxSeguro(sheetKey)) invalid();
    }
    const value = raw.slice(separator + 1);
    const parts = value.split(':');
    if (parts.length > 2) invalid();
    const first = address(parts[0]),
      last = address(parts[1] ?? parts[0]);
    if (last[0] < first[0] || last[1] < first[1]) invalid();
    if (allocate) add((last[0] - first[0] + 1) * (last[1] - first[1] + 1));
  };
  const references = (value: string) => {
    if (value.length > limits.nameText) invalid();
    let quoted = false,
      start = 0;
    for (let i = 0; i <= value.length; i++) {
      if (value[i] === "'") {
        if (quoted && value[i + 1] === "'") i++;
        else quoted = !quoted;
      }
      if (i === value.length || (value[i] === ',' && !quoted)) {
        range(value.slice(start, i).trim(), true, true);
        start = i + 1;
      }
    }
    if (quoted) invalid();
  };
  const worksheet = /^xl\/worksheets\//i.test(file);
  const workbook = file.toLowerCase() === 'xl/workbook.xml';
  const sheetIds = new Set<number>();
  const parents: string[] = [];
  let nameText: string | null = null;
  const parser = new SaxesParser({ xmlns: true, position: false });
  parser.on('error', invalid);
  parser.on('doctype', invalid);
  parser.on('opentag', (tag) => {
    if (++budget.elements > limits.elements) invalid();
    const local = tag.local;
    const attr = (name: string) => {
      const value = tag.attributes[name];
      return value?.uri === '' ? value.value : undefined;
    };
    // A defined name is a text leaf in workbook/definedNames, never executable XML.
    if (nameText !== null) invalid();
    if (local === 'definedNames' && (!workbook || parents.at(-1) !== 'workbook')) invalid();
    if (local === 'definedName') {
      const name = attr('name');
      if (
        !workbook ||
        parents.at(-1) !== 'definedNames' ||
        !identificadorXlsxSeguro(name) ||
        /\s/u.test(name!)
      )
        invalid();
      nameText = '';
    }
    parents.push(local);
    if (
      local === 'conditionalFormatting' ||
      local === 'conditionalFormattings' ||
      local === 'cfRule'
    )
      throw new XmlPlanilhaError('Formatação condicional não é permitida no catálogo importado.');
    if (
      local === 'f' ||
      local === 'hyperlink' ||
      local === 'externalReference' ||
      attr('TargetMode')?.toLowerCase() === 'external'
    )
      throw new XmlPlanilhaError('Fórmulas, links externos e conteúdo ativo não são permitidos.');
    if (workbook && local === 'sheet') {
      const value = attr('sheetId');
      if (
        !identificadorXlsxSeguro(attr('name')) ||
        !value ||
        !/^[1-9]\d{0,3}$/.test(value) ||
        Number(value) > limits.sheetId ||
        sheetIds.has(Number(value))
      )
        invalid();
      sheetIds.add(Number(value));
      if (sheetIds.size > limits.sheets) invalid();
    }
    if (!worksheet) return;
    if (local === 'row') {
      const row = attr('r');
      if (row !== undefined && (!/^[1-9]\d{0,6}$/.test(row) || Number(row) > limits.rows))
        invalid();
    }
    if (local === 'col') {
      for (const key of ['min', 'max']) {
        const col = attr(key);
        if (col !== undefined && (!/^[1-9]\d{0,3}$/.test(col) || Number(col) > limits.columns))
          invalid();
      }
    }
    if (local === 'c') {
      const value = attr('r');
      if (value) address(value);
      add(1);
    }
    for (const key of ['ref', 'sqref']) {
      const value = attr(key);
      if (value !== undefined) {
        const tokens = value.trim().split(/\s+/);
        // dimension/autoFilter do not allocate ranges; validate their bounds only.
        for (const token of tokens) range(token, local !== 'dimension' && local !== 'autoFilter');
      }
    }
  });
  const append = (text: string) => {
    if (nameText !== null) {
      nameText += text;
      if (nameText.length > limits.nameText) invalid();
    }
  };
  parser.on('text', append);
  parser.on('cdata', append);
  parser.on('closetag', (tag) => {
    if (tag.local === 'definedName') {
      if (nameText === null) invalid();
      references(nameText!);
      nameText = null;
    }
    parents.pop();
  });
  parser.write(xml).close();
}
