import assert from 'node:assert/strict';

async function keyboard({ call }, key, modifiers = 0, text) {
  const code =
    key === '/'
      ? 191
      : key.length === 1
        ? key.toUpperCase().charCodeAt(0)
        : { Backspace: 8, Delete: 46, ArrowLeft: 37, ArrowRight: 39, Home: 36, End: 35 }[key];
  await call('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key,
    windowsVirtualKeyCode: code,
    modifiers,
    ...(text === undefined ? {} : { text }),
  });
  await call('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    windowsVirtualKeyCode: code,
    modifiers,
  });
}
async function type(ctx, text) {
  for (const char of text) await keyboard(ctx, char, 0, char);
}
async function select(ctx, id, start = 0, end) {
  await ctx.e(
    `(()=>{const x=document.getElementById(${JSON.stringify(id)});x.focus();x.setSelectionRange(${start},${end ?? 'x.value.length'});})()`,
  );
}
async function expect(ctx, id, text, caret) {
  // Include an Angular render cycle, so resetting the cursor on binding updates fails.
  await ctx.e('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  assert.equal(await ctx.e(`document.getElementById(${JSON.stringify(id)}).value`), text);
  if (caret !== undefined)
    assert.equal(
      await ctx.e(`document.getElementById(${JSON.stringify(id)}).selectionStart`),
      caret,
    );
}

export async function dateMaskScenario(ctx, singular, editing = false) {
  const id = 'pessoa-dataNascimento';
  for (const entry of ['01012000', '01/01/2000']) {
    await select(ctx, id);
    await keyboard(ctx, 'a', 2);
    await type(ctx, entry);
    await keyboard(ctx, 'ArrowLeft');
    await expect(ctx, id, '01/01/2000', 9);
    await keyboard(ctx, 'ArrowRight');
    await expect(ctx, id, '01/01/2000', 10);
    await keyboard(ctx, 'Home');
    await expect(ctx, id, '01/01/2000', 0);
    await keyboard(ctx, 'End');
    await expect(ctx, id, '01/01/2000', 10);
  }
  // Native Ctrl+V uses the real clipboard; its text is restored even after failure.
  await ctx.m('globalThis.__dateMaskClipboard=__e.clipboard.readText()');
  try {
    for (const pasted of ['01012000', '01/01/2000']) {
      await ctx.m(`__e.clipboard.writeText(${JSON.stringify(pasted)})`);
      await select(ctx, id);
      await keyboard(ctx, 'v', 2);
      await expect(ctx, id, '01/01/2000', 10);
    }
  } finally {
    await ctx.m(
      '__e.clipboard.writeText(globalThis.__dateMaskClipboard);delete globalThis.__dateMaskClipboard',
    );
  }
  await select(ctx, id, 3, 5);
  await type(ctx, '12');
  await expect(ctx, id, '01/12/2000', 5);
  await select(ctx, id, 6, 10);
  await type(ctx, '1996');
  await expect(ctx, id, '01/12/1996', 10);
  await select(ctx, id, 0, 2);
  await type(ctx, '29');
  await expect(ctx, id, '29/12/1996', 2);
  await select(ctx, id, 4, 4);
  await keyboard(ctx, 'Delete');
  await expect(ctx, id, '29/11/996', 4);
  await type(ctx, '2');
  await expect(ctx, id, '29/12/1996', 5);
  await select(ctx, id, 3, 3);
  await keyboard(ctx, 'Backspace');
  await expect(ctx, id, '21/21/996', 1);
  await type(ctx, '9');
  await expect(ctx, id, '29/12/1996', 2);
  await select(ctx, id, 2, 2);
  await keyboard(ctx, 'Delete');
  await type(ctx, '1');
  await expect(ctx, id, '29/12/1996', 4);
  await select(ctx, id, 4, 4);
  await type(ctx, '8');
  await expect(ctx, id, '29/12/1996', 4); // Full field never truncates existing digits.
  await select(ctx, id);
  await keyboard(ctx, 'Backspace');
  await expect(ctx, id, '', 0);
  for (const invalid of ['0101', '31022000', '29022023', '01019999']) {
    await select(ctx, id);
    await type(ctx, invalid);
    await ctx.click(`Salvar ${singular}`);
    await ctx.until(`document.getElementById('${id}').getAttribute('aria-invalid')==='true'`);
    assert.equal(await ctx.e('document.activeElement.id'), id);
  }
  await select(ctx, id);
  await type(ctx, '29022000');
  await expect(ctx, id, '29/02/2000', 10);
  if (editing) {
    await ctx.e(
      `(()=>{const x=document.getElementById('pessoa-motivo');x.value='Ensaio isolado de mascara';x.dispatchEvent(new Event('input',{bubbles:true}));})()`,
    );
    await ctx.click(`Salvar ${singular}`);
    await ctx.until(
      `!!document.querySelector('.feedback.success')&&!document.querySelector('fieldset').disabled`,
    );
  }
  console.log(
    'DATE_MASK_KEYBOARD_OK',
    ctx.mode,
    singular,
    editing ? 'edit' : 'create',
    await ctx.e('document.documentElement.dataset.theme'),
  );
}

export async function dateFieldConsumersScenario(ctx) {
  await ctx.e(`location.hash='#/financeiro/parcelas'`);
  await ctx.until(`!!document.getElementById('financeiro-de')`);
  for (const [id, date] of [
    ['financeiro-de', '01/01/2000'],
    ['financeiro-ate', '31/12/2000'],
  ]) {
    await select(ctx, id);
    await type(ctx, '01012000');
    await expect(ctx, id, '01012000'); // Opt-in mask must not change the financial filters.
    await select(ctx, id);
    await type(ctx, date);
    await expect(ctx, id, date);
  }
  await ctx.click('Consultar financeiro');
  await ctx.until(`document.activeElement.id==='financeiro-resultados'`);
  assert.equal(
    await ctx.e(`!!document.querySelector('mnr-financeiro-lista .feedback[role="alert"]')`),
    false,
  );
  await ctx.e(
    `(()=>{const x=document.getElementById('financeiro-de-calendar');x.value='2000-02-29';x.dispatchEvent(new Event('input',{bubbles:true}));})()`,
  );
  await expect(ctx, 'financeiro-de', '29/02/2000');
  console.log('DATE_FIELD_FINANCIAL_REGRESSION_OK', ctx.mode);
}
