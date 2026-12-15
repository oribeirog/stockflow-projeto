const { test } = require('node:test');
const assert = require('node:assert/strict');
const Database = require('better-sqlite3');
const {
  withFinancialReadScope,
  financialOne,
  financialMany,
  financialIntegerRows,
} = require('../dist/electron/services/financeiro-read-scope');
const { one, many, total } = require('../dist/electron/services/financeiro');
function observed() {
  const db = new Database(':memory:'),
    prepared = [];
  const prepare = db.prepare;
  db.prepare = function (sql) {
    const s = prepare.call(this, sql);
    prepared.push(s);
    return s;
  };
  return { db, prepared };
}
test('E5.4 same SQL is prepared once per mode/scope and every parameter/result remains live', () => {
  const { db, prepared } = observed();
  db.exec(
    'CREATE TABLE item(id INTEGER PRIMARY KEY,value INTEGER);INSERT INTO item VALUES(1,10),(2,20)',
  );
  try {
    db.transaction(() =>
      withFinancialReadScope(db, (source) => {
        const sql = 'SELECT value FROM item WHERE id=?';
        const first = one(source, sql, 1);
        assert.equal(first.value, 10);
        first.value = -1;
        assert.equal(one(source, sql, 2).value, 20);
        assert.equal(prepared.length, 1);
        db.exec('UPDATE item SET value=30 WHERE id=1');
        assert.equal(one(source, sql, 1).value, 30);
        const rows = many(source, sql, 1);
        rows[0].value = -2;
        assert.equal(many(source, sql, 1)[0].value, 30);
        assert.equal(prepared.length, 2);
        assert.deepEqual(Object.keys(source), []);
      }),
    )();
  } finally {
    db.close();
  }
});
test('E5.4 new reconciliations/connections do not share statements or retain a usable reader', () => {
  const a = observed(),
    b = observed();
  let escaped;
  try {
    for (const target of [a, a, b])
      target.db.transaction(() =>
        withFinancialReadScope(target.db, (source) => {
          escaped = source;
          assert.equal(financialOne(source, 'SELECT ? AS n', [7]).n, 7);
        }),
      )();
    assert.equal(a.prepared.length, 2);
    assert.equal(b.prepared.length, 1);
    assert.notEqual(a.prepared[0], a.prepared[1]);
    assert.notEqual(a.prepared[0], b.prepared[0]);
    b.db.transaction(() =>
      assert.throws(() => financialOne(escaped, 'SELECT ? AS n', [9]), /no longer active/),
    )();
    assert.throws(() => withFinancialReadScope(a.db, () => true), /requires a transaction/);
  } finally {
    a.db.close();
    b.db.close();
  }
});
test('E5.4 BigInt totals/default reads have separate statements and connection defaults stay intact', () => {
  const { db, prepared } = observed();
  try {
    db.transaction(() =>
      withFinancialReadScope(db, (s) => {
        const sql = 'SELECT CAST(? AS INTEGER) AS valor';
        assert.equal(total(s, sql, 9007199254740991), 9007199254740991);
        assert.equal(typeof one(s, sql, 12).valor, 'number');
        assert.equal(typeof many(s, sql, 13)[0].valor, 'number');
        assert.equal(typeof financialIntegerRows(s, sql, [14])[0].valor, 'bigint');
        assert.equal(prepared.length, 3);
        assert.equal(typeof one(db, sql, 15).valor, 'number');
      }),
    )();
    db.defaultSafeIntegers(true);
    db.transaction(() =>
      withFinancialReadScope(db, (s) => {
        assert.equal(typeof one(s, 'SELECT 16 AS valor').valor, 'bigint');
        assert.equal(total(s, 'SELECT 17 AS valor'), 17);
      }),
    )();
  } finally {
    db.close();
  }
});
test('E5.4 native exceptions preserve identity, rollback fully and dispose the scope', () => {
  const { db } = observed();
  let escaped;
  db.exec('CREATE TABLE demo(n INTEGER)');
  const expected = new Error('rollback controlled');
  try {
    assert.throws(
      () =>
        db.transaction(() =>
          withFinancialReadScope(db, (s) => {
            escaped = s;
            db.exec('INSERT INTO demo VALUES(1)');
            one(s, 'SELECT n FROM demo');
            throw expected;
          }),
        )(),
      (e) => e === expected,
    );
    assert.equal(db.prepare('SELECT count(*) n FROM demo').get().n, 0);
    assert.throws(() => one(escaped, 'SELECT 1'), /no longer active/);
    db.transaction(() =>
      withFinancialReadScope(db, (s) => {
        assert.throws(() => one(s, 'SELECT ? AS n'), /Too few parameter/);
        assert.equal(one(s, 'SELECT ? AS n', 42).n, 42);
        assert.throws(
          () => one(s, 'INSERT INTO demo VALUES(2) RETURNING n'),
          /read statements only/,
        );
        assert.equal(db.prepare('SELECT count(*) n FROM demo').get().n, 0);
      }),
    )();
    assert.throws(
      () => db.transaction(() => withFinancialReadScope(db, () => Promise.resolve(1)))(),
      /must be synchronous/,
    );
  } finally {
    db.close();
  }
});
test('E5.4 active iterator cannot reuse a busy cached statement; independent iterators stay independent', () => {
  const { db, prepared } = observed();
  db.exec('CREATE TABLE demo(n INTEGER);INSERT INTO demo VALUES(1),(2)');
  try {
    db.transaction(() =>
      withFinancialReadScope(db, (s) => {
        const sql = 'SELECT n FROM demo WHERE n>=? ORDER BY n';
        assert.equal(one(s, sql, 1).n, 1);
        const iterator = prepared[0].iterate(1);
        iterator.next();
        try {
          assert.throws(() => one(s, sql, 2), /is busy/);
        } finally {
          iterator.return();
        }
        assert.equal(one(s, sql, 2).n, 2);
        const other = db.prepare(sql).iterate(1);
        other.next();
        try {
          assert.deepEqual(financialMany(s, sql, [2]), [{ n: 2 }]);
        } finally {
          other.return();
        }
      }),
    )();
  } finally {
    db.close();
  }
});
test('E5.4 close invalidates a retained scope and disposal does not operate on the closed database', () => {
  const { db } = observed();
  let escaped;
  assert.throws(() =>
    db.transaction(() =>
      withFinancialReadScope(db, (s) => {
        escaped = s;
        one(s, 'SELECT 1');
        db.close();
        assert.throws(() => one(s, 'SELECT 1'), /no longer active/);
      }),
    )(),
  );
  // The transaction wrapper also notices its closed connection; the scope is already disposed.
  assert.equal(db.open, false);
  assert.throws(() => one(escaped, 'SELECT 1'), /no longer active/);
});

test('E5.4 an execution exception resets cached native statements and retains no prior result', () => {
  const { db } = observed();
  let fail = true;
  const expected = new Error('controlled SQL function');
  db.function('scoped_test', () => {
    if (fail) throw expected;
    return 7;
  });
  try {
    db.transaction(() =>
      withFinancialReadScope(db, (s) => {
        assert.throws(
          () => one(s, 'SELECT scoped_test() AS n'),
          (e) => e === expected,
        );
        fail = false;
        assert.equal(one(s, 'SELECT scoped_test() AS n').n, 7);
      }),
    )();
  } finally {
    db.close();
  }
});
