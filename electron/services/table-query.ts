import type { ColumnDefinition } from '../../shared/table-query';
import { CadastroError, nameKey, record } from './catalog-validation';
import type Database from 'better-sqlite3';
const registered = new WeakSet<Database.Database>();
export function registerTableFunctions(db: Database.Database) {
  if (registered.has(db)) return;
  db.function('mnr_nome_chave', { deterministic: true }, nameKey);
  // Same half-up cents displayed by the stock query; no costing mutation.
  db.function('mnr_custo_centavos', { deterministic: true }, (v: number, q: number) =>
    q === 0 ? null : Number((2n * BigInt(v) + BigInt(q)) / (2n * BigInt(q))),
  );
  registered.add(db);
}
type SqlColumn = {
  expression: string;
  definition: ColumnDefinition;
  order?: string;
  optionPredicates?: Readonly<Record<string, string>>;
};
export type SqlColumns = Record<string, SqlColumn>;
const invalid = (): never => {
  throw new CadastroError('VALIDATION', 'Ordenação ou filtro de coluna inválido.');
};
export function columnSql(input: unknown, columns: SqlColumns, fallback: string) {
  const q = input === undefined ? {} : record(input, ['sort', 'filters']);
  const params: Record<string, string | number> = {};
  const predicates: string[] = [];
  let order = fallback;
  const get = (key: string) => (Object.hasOwn(columns, key) ? columns[key] : invalid());
  if (q['sort'] !== undefined) {
    const s = record(q['sort'], ['field', 'direction']);
    if (typeof s['field'] !== 'string' || !['asc', 'desc'].includes(s['direction'] as string))
      invalid();
    const c = get(s['field'] as string);
    const e = c.order ?? c.expression;
    order = `(${c.expression}) IS NULL ASC, ${e} ${s['direction'] === 'asc' ? 'ASC' : 'DESC'}, ${fallback}`;
  }
  if (q['filters'] !== undefined) {
    if (
      typeof q['filters'] !== 'object' ||
      !q['filters'] ||
      Array.isArray(q['filters']) ||
      Object.keys(q['filters']).length > 20
    )
      invalid();
    for (const [field, value] of Object.entries(q['filters'] as object)) {
      const c = get(field),
        f = record(value, ['text', 'option', 'min', 'max']),
        e = c.expression,
        type = c.definition.type;
      const bind = (v: string | number) => {
        const key = 'col' + Object.keys(params).length;
        params[key] = v;
        return '@' + key;
      };
      if (type === 'text') {
        if (
          Object.keys(f).some((k) => k !== 'text') ||
          typeof f['text'] !== 'string' ||
          f['text'].length > 200
        )
          invalid();
        predicates.push(
          `instr(mnr_nome_chave(coalesce(${e},'Não informado')),${bind(nameKey(f['text'] as string))})>0`,
        );
      } else if (type === 'option') {
        if (
          Object.keys(f).some((k) => k !== 'option') ||
          typeof f['option'] !== 'string' ||
          f['option'].length > 120
        )
          invalid();
        if (c.definition.options && !c.definition.options.some((o) => o.value === f['option']))
          invalid();
        if (c.optionPredicates) {
          const key = f['option'] as string;
          if (!Object.hasOwn(c.optionPredicates, key)) invalid();
          predicates.push(c.optionPredicates[key]);
        } else predicates.push(`CAST(coalesce(${e},'') AS TEXT)=${bind(f['option'] as string)}`);
      } else {
        if (Object.keys(f).some((k) => k !== 'min' && k !== 'max')) invalid();
        for (const side of ['min', 'max'] as const)
          if (f[side] !== undefined) {
            const v = f[side];
            if (type === 'date') {
              if (
                typeof v !== 'string' ||
                !/^\d{4}-\d{2}-\d{2}$/.test(v) ||
                !Number.isFinite(Date.parse(v)) ||
                new Date(v).toISOString().slice(0, 10) !== v
              )
                invalid();
            } else if (
              typeof v !== 'number' ||
              !Number.isSafeInteger(v) ||
              (v < 0 && !c.definition.signed)
            )
              invalid();
            predicates.push(`(${e}) ${side === 'min' ? '>=' : '<='} ${bind(v as string | number)}`);
          }
        if (
          f['min'] !== undefined &&
          f['max'] !== undefined &&
          (f['min'] as string | number) > (f['max'] as string | number)
        )
          invalid();
      }
    }
  }
  return {
    where: predicates.length ? ' AND ' + predicates.map((p) => '(' + p + ')').join(' AND ') : '',
    order,
    params,
  };
}
export function sqlColumns(
  definitions: readonly ColumnDefinition[],
  expressions: readonly string[],
): SqlColumns {
  return Object.fromEntries(
    definitions.map((definition, i) => [
      definition.key,
      {
        definition,
        expression: expressions[i],
        order:
          definition.type === 'text'
            ? `mnr_nome_chave(coalesce(${expressions[i]},'Não informado'))`
            : definition.type === 'option' && definition.options?.length
              ? `CASE CAST(coalesce(${expressions[i]},'') AS TEXT) ${definition.options.map((o) => `WHEN '${o.value.replaceAll("'", "''")}' THEN '${nameKey(o.label).replaceAll("'", "''")}'`).join(' ')} ELSE '' END`
              : undefined,
      },
    ]),
  );
}
