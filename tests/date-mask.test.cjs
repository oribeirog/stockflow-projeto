const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { transpileModule, ModuleKind } = require('typescript');
const { runInNewContext } = require('node:vm');
const api = {};
runInNewContext(
  transpileModule(readFileSync('src/app/shared/ui/date-mask.ts', 'utf8'), {
    compilerOptions: { module: ModuleKind.CommonJS },
  }).outputText,
  { exports: api },
);
const edit = (text, start, end, action, inserted) =>
  JSON.parse(JSON.stringify(api.editDateMask(text, start, end, action, inserted)));

test('date mask types digits or formatted dates progressively, without inventing digits', () => {
  for (const typed of ['01012000', '01/01/2000']) {
    let state = { text: '', start: 0, end: 0 };
    let expectedDigits = '';
    for (const char of typed) {
      state = edit(state.text, state.start, state.end, 'insert', char);
      if (/\d/.test(char)) expectedDigits += char;
      assert.equal(state.text.replace(/\D/g, ''), expectedDigits);
    }
    assert.deepEqual(state, { text: '01/01/2000', start: 10, end: 10 });
  }
  for (const [raw, formatted] of [
    ['0', '0'],
    ['01', '01'],
    ['010', '01/0'],
    ['0101', '01/01'],
    ['01012', '01/01/2'],
    ['010120', '01/01/20'],
    ['', ''],
  ])
    assert.equal(edit('', 0, 0, 'insert', raw).text, formatted);
});

test('date mask paste, duplicate separators, ranges and cursor retain unselected digits', () => {
  for (const pasted of ['01012000', '01/01/2000', '01//01///2000'])
    assert.deepEqual(edit('', 0, 0, 'insert', pasted), { text: '01/01/2000', start: 10, end: 10 });
  assert.deepEqual(edit('01/01/2000', 3, 5, 'insert', '12'), {
    text: '01/12/2000',
    start: 5,
    end: 5,
  });
  assert.deepEqual(edit('01/01/2000', 0, 2, 'insert', '29'), {
    text: '29/01/2000',
    start: 2,
    end: 2,
  });
  assert.deepEqual(edit('01/01/2000', 6, 10, 'insert', '1996'), {
    text: '01/01/1996',
    start: 10,
    end: 10,
  });
  assert.deepEqual(edit('01/01/2000', 2, 2, 'insert', '/'), {
    text: '01/01/2000',
    start: 3,
    end: 3,
  });
  for (const added of ['9', '999999999', 'abc'])
    assert.deepEqual(edit('01/01/2000', 4, 4, 'insert', added), {
      text: '01/01/2000',
      start: 4,
      end: 4,
    });
});

test('date mask backspace/delete cross separators, edit middle digits and clear selection', () => {
  assert.deepEqual(edit('01/01/2000', 3, 3, 'backward'), { text: '00/12/000', start: 1, end: 1 });
  assert.deepEqual(edit('01/01/2000', 2, 2, 'forward'), { text: '01/12/000', start: 2, end: 2 });
  const removed = edit('01/01/2000', 4, 4, 'forward');
  assert.equal(edit(removed.text, removed.start, removed.end, 'insert', '2').text, '01/02/2000');
  for (const action of ['forward', 'backward', 'cut'])
    assert.deepEqual(edit('01/01/2000', 0, 10, action), { text: '', start: 0, end: 0 });
  let state = { text: '01/01/2000', start: 10, end: 10 };
  for (let n = 0; n < 8; n++) state = edit(state.text, state.start, state.end, 'backward');
  assert.deepEqual(state, { text: '', start: 0, end: 0 });
});

test('date mask leaves real-date validation and ISO conversion to existing layers', () => {
  for (const [raw, expected] of [
    ['31022000', '31/02/2000'],
    ['29022023', '29/02/2023'],
    ['29022024', '29/02/2024'],
    ['01019999', '01/01/9999'],
  ])
    assert.equal(edit('', 0, 0, 'insert', raw).text, expected);
  assert.equal(api.normalizeDateMask('01012000', 4, 4).start, 5);
  assert.equal(api.normalizeDateMask('01/01/2', 7, 7).text, '01/01/2');
  assert.equal(api.normalizeDateMask('010120000', 9, 9), null);
});
