import type { ColumnFilter, TableQuery } from './table-query';
export class ColumnState {
  query: TableQuery = {};
  pendingFocus = '';
  constructor(
    readonly defaultField = '',
    readonly defaultDirection: 'asc' | 'desc' = 'asc',
  ) {}
  direction(key: string) {
    return this.query.sort?.field === key
      ? this.query.sort.direction
      : !this.query.sort && key === this.defaultField
        ? this.defaultDirection
        : undefined;
  }
  toggle(key: string) {
    const current = this.query.sort;
    this.query = {
      ...this.query,
      sort:
        current?.field === key
          ? current.direction === 'asc'
            ? { field: key, direction: 'desc' }
            : undefined
          : {
              field: key,
              direction:
                !current && key === this.defaultField && this.defaultDirection === 'asc'
                  ? 'desc'
                  : 'asc',
            },
    };
  }
  filter(key: string, value: ColumnFilter | undefined) {
    const filters = { ...this.query.filters };
    if (value) filters[key] = value;
    else delete filters[key];
    this.query = { ...this.query, filters };
  }
  clearFilters() {
    this.query = { ...this.query, filters: {} };
  }
  resetOrder() {
    this.query = { ...this.query, sort: undefined };
  }
}
export function parseColumnNumber(
  value: string,
  money: boolean,
  signed = false,
): number | undefined {
  if (!value.trim()) return undefined;
  if (
    !(signed && !money ? /^-?\d+$/ : /^\d+(?:[.,]\d{1,2})?$/).test(value) ||
    (!money && /[.,]/.test(value))
  )
    throw Error('Informe um valor válido, sem separador de milhar.');
  const [whole, decimal = ''] = value.replace(',', '.').split('.');
  const result = money ? BigInt(whole) * 100n + BigInt(decimal.padEnd(2, '0')) : BigInt(whole);
  if (result > BigInt(Number.MAX_SAFE_INTEGER) || result < -BigInt(Number.MAX_SAFE_INTEGER))
    throw Error('Valor muito elevado.');
  return Number(result);
}
