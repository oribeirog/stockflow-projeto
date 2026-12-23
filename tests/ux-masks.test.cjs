const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { transpileModule, ModuleKind, ScriptTarget } = require('typescript');
const { runInNewContext } = require('node:vm');
const masks = {};
runInNewContext(
  transpileModule(readFileSync('src/app/shared/ui/input-masks.ts', 'utf8'), {
    compilerOptions: { module: ModuleKind.CommonJS, target: ScriptTarget.ES2022 },
  }).outputText,
  { exports: masks, require: () => require('../dist/shared/pessoa-values.js') },
);
test('Digitação em centavos mantém precisão, seleção, colagem e exclusão', () => {
  let amount = masks.maskDisplay('', 'money');
  for (const [index, expected] of ['0,01', '0,10', '1,00', '10,00', '100,00'].entries()) {
    const edit = masks.editMask(
      amount,
      'money',
      amount.length,
      amount.length,
      'insertText',
      index ? '0' : '1',
    );
    assert.equal(edit.value, expected);
    assert.equal(edit.caret, expected.length);
    amount = edit.value;
  }
  assert.equal(masks.editMask(amount, 'money', 6, 6, 'deleteContentBackward').value, '10,00');
  assert.equal(masks.editMask(amount, 'money', 1, 3, 'insertText', '23').value, '123,00');
  assert.equal(
    masks.editMask(amount, 'money', 0, 6, 'insertFromPaste', 'R$ 1.234,56').value,
    '1234,56',
  );
  assert.equal(masks.editMask(amount, 'money', 0, 6, 'insertFromPaste', '1234').value, '12,34');
  assert.equal(masks.editMask(amount, 'money', 0, 6, 'insertFromPaste', '1,234'), null);
  assert.equal(masks.maskDisplay('90000000000,00', 'money'), '90000000000,00');
});
test('CPF e CNPJ somente completos e verificados definem tipo', () => {
  for (const [display, type] of [
    ['529.982.247-25', 'PF'],
    ['04.252.011/0001-10', 'PJ'],
    ['12.ABC.345/01DE-35', 'PJ'],
  ]) {
    const raw = display.replace(/[./-]/g, '').toLowerCase();
    assert.equal(masks.editMask('', 'document', 0, 0, 'insertFromPaste', raw).value, display);
    assert.equal(masks.personType(display), type);
    assert.equal(masks.personType(display.slice(0, -1)), null);
    assert.equal(masks.personType(display.slice(0, -1) + '9'), null);
  }
  assert.equal(
    masks.editMask('529.982.247-25', 'document', 4, 4, 'deleteContentBackward').value,
    '529.822.472-5',
  );
  assert.equal(masks.editMask('12.ABC.345/01DE-35', 'cnpj', 16, 18, 'insertText', 'XY'), null);
});

test('Indicação de pessoa acompanha letras, substituição e exclusão parcial sem dispensar os verificadores', () => {
  for (const [doc, expected] of [
    ['', null],
    ['529.982', null],
    ['529.982.247-25', 'PF'],
    ['12.a', 'PJ'],
    ['12.ABC.345/01DE-3', 'PJ'],
    ['042520110001', 'PJ'],
    ['04.252.011/0001-10', 'PJ'],
  ]) {
    assert.equal(masks.documentKind(doc), expected);
  }
  let input = '529.982.247-25';
  input = masks.editMask(
    input,
    'document',
    0,
    input.length,
    'insertFromPaste',
    '12.abc.345/01de-35',
  ).value;
  assert.equal(masks.personType(input), 'PJ');
  const partial = masks.editMask(
    input,
    'document',
    input.length,
    input.length,
    'deleteContentBackward',
  ).value;
  assert.equal(partial, '12.ABC.345/01DE-3');
  assert.equal(masks.personType(partial), null);
  assert.equal(
    masks.editMask(partial, 'document', partial.length, partial.length, 'insertText', 'A'),
    null,
  );
  assert.equal(
    masks.editMask(input, 'document', 3, 4, 'insertText', 'z').value,
    '12.ZBC.345/01DE-35',
  );
  assert.equal(
    masks.personType(
      masks.editMask(input, 'document', 0, input.length, 'insertFromPaste', '52998224725').value,
    ),
    'PF',
  );
});
