import type Database from 'better-sqlite3';

type Mode = 'one' | 'many' | 'integers';
// Only this synchronous callback may own the statements. No statement escapes.
class ScopedFinancialReader {
  #db: Database.Database | undefined;
  #statements = new Map<Mode, Map<string, Database.Statement>>();
  constructor(db: Database.Database) {
    if (!db.open || !db.inTransaction)
      throw new Error('Financial read scope requires a transaction.');
    this.#db = db;
  }
  read(mode: Mode, sql: string, params: (string | number)[]): unknown {
    const db = this.#db;
    if (!db?.open || !db.inTransaction)
      throw new Error('Financial read scope is no longer active.');
    let cache = this.#statements.get(mode);
    if (!cache) this.#statements.set(mode, (cache = new Map()));
    let statement = cache.get(sql);
    if (!statement) {
      statement = db.prepare(sql);
      if (!statement.reader || !statement.readonly)
        throw new Error('Financial read scope accepts read statements only.');
      // Default-mode statements preserve the connection default. BigInt has its own map.
      if (mode === 'integers') statement.safeIntegers();
      cache.set(sql, statement);
    }
    if (statement.busy) throw new Error('Financial read statement is busy.');
    return mode === 'one' ? statement.get(...params) : statement.all(...params);
  }
  dispose() {
    this.#statements.clear();
    this.#db = undefined;
  }
}
export type FinancialReadSource = Database.Database | ScopedFinancialReader;
export function withFinancialReadScope<T>(
  db: Database.Database,
  action: (reader: FinancialReadSource) => T,
): T {
  const reader = new ScopedFinancialReader(db);
  try {
    const result = action(reader);
    if (result && typeof (result as { then?: unknown }).then === 'function')
      throw new Error('Financial read scope must be synchronous.');
    return result;
  } finally {
    reader.dispose();
  }
}
export function financialOne<T>(
  source: FinancialReadSource,
  sql: string,
  params: (string | number)[],
): T | undefined {
  return (
    source instanceof ScopedFinancialReader
      ? source.read('one', sql, params)
      : source.prepare(sql).get(...params)
  ) as T | undefined;
}
export function financialMany<T>(
  source: FinancialReadSource,
  sql: string,
  params: (string | number)[],
): T[] {
  return (
    source instanceof ScopedFinancialReader
      ? source.read('many', sql, params)
      : source.prepare(sql).all(...params)
  ) as T[];
}
export function financialIntegerRows(
  source: FinancialReadSource,
  sql: string,
  params: (string | number)[],
): { valor: bigint }[] {
  return (
    source instanceof ScopedFinancialReader
      ? source.read('integers', sql, params)
      : source
          .prepare(sql)
          .safeIntegers()
          .all(...params)
  ) as { valor: bigint }[];
}
