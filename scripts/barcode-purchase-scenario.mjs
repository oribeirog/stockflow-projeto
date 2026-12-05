// External keyboard/UI test only. All purchase effects use the official IPC.
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fill, focus, enter, read, go, assertBarcodeLabel } from './barcode-scenario.mjs';
import { selectTheme } from './theme-scenario.mjs';

async function idle(ctx) {
  await ctx.e('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  await ctx.until(`!document.getElementById('compra-leituras-pendentes')`);
}
async function newPurchase(ctx) {
  await go(ctx, 'produtos', `!!document.getElementById('produto-search')`);
  await go(ctx, 'compras/nova', `!!document.getElementById('compra-produto-busca')`);
}
const quantity = (ctx, n = 0) => ctx.e(`document.getElementById('item-q-${n}')?.value`);
const itemCount = (ctx) => ctx.e(`document.querySelectorAll('[id^="item-q-"]').length`);
async function error(ctx, text) {
  await idle(ctx);
  await ctx.until(
    `document.getElementById('compra-leitura-erros')?.innerText.includes(${JSON.stringify(text)})`,
  );
}
export async function barcodePurchaseUnlicensedScenario(ctx) {
  const before = ctx.snapshot();
  await newPurchase(ctx);
  await read(ctx, 'compra-produto-busca', ctx.examples.empty.codigoBarras);
  await idle(ctx);
  assert.equal(await quantity(ctx), '1');
  assert.equal(await ctx.e(`document.getElementById('item-v-0').value`), '0,00');
  await fill(ctx, 'compra-motivo', 'Ensaio E3 compra sem licenca');
  await ctx.click('Salvar rascunho');
  await ctx.until(
    `document.querySelector('mnr-compra-editor .feedback')?.innerText.includes('É necessário ativar')`,
  );
  assert.equal(ctx.snapshot(), before);
  await go(ctx, 'configuracoes/licenca', `!!document.getElementById('licenca-situacao')`);
  console.log('BARCODE_PURCHASE_UNLICENSED_OK', ctx.mode);
}

export async function barcodePurchaseScenario(ctx) {
  const { e, m, until, call, mode, examples: x } = ctx,
    dir = join('.cache/barcode', mode);
  mkdirSync(dir, { recursive: true });
  const before = ctx.snapshot(),
    shots = [];
  async function shot(theme) {
    const url = (await e('location.href')).split('#')[0];
    for (const [width, height, zoom] of [
      [1366, 900, 1],
      [900, 700, 1.25],
      [640, 600, 1],
    ]) {
      await m(
        `(()=>{const w=__e.BrowserWindow.getAllWindows().find(w=>!w.isDestroyed()&&w.webContents.getURL().split('#')[0]===${JSON.stringify(url)});w.setContentSize(${width},${height});})()`,
      );
      await call('Emulation.setDeviceMetricsOverride', {
        width: Math.round(width / zoom),
        height: Math.round(height / zoom),
        deviceScaleFactor: zoom,
        mobile: false,
      });
      await e(`document.getElementById('compra-produto-busca').scrollIntoView({block:'center'})`);
      await assertBarcodeLabel(ctx, 'compra-produto-busca', 'compra-produto');
      const png = await call('Page.captureScreenshot', { format: 'png' }),
        name = 'nova-compra-' + theme + '-' + width + '.png';
      writeFileSync(join(dir, name), Buffer.from(png.data, 'base64'));
      shots.push(name);
    }
    await call('Emulation.clearDeviceMetricsOverride');
  }
  await m(
    `(()=>{const c='cadastros:produtos:listar',h=__e.ipcMain._invokeHandlers.get(c),s={h,delay:200};globalThis.__purchaseBarcodeHarness=s;__e.ipcMain.removeHandler(c);__e.ipcMain.handle(c,async(event,input)=>{const result=await h(event,input);if(input?.codigoBarrasExato)await new Promise(r=>setTimeout(r,s.delay));return result;});})()`,
  );
  try {
    for (const theme of ['dark', 'light']) {
      await go(ctx, 'configuracoes', `!!document.getElementById('theme-dark')`);
      await selectTheme(ctx, theme);
      await newPurchase(ctx);
      await read(ctx, 'compra-produto-busca', x.empty.codigoBarras, true);
      await idle(ctx);
      assert.equal(await quantity(ctx), '1', 'Zero stock is eligible for acquisition');
      assert.equal(
        await e(`document.getElementById('item-v-0').value`),
        '0,00',
        'Never copy selling price',
      );
      await fill(ctx, 'compra-fornecedor', String(x.supplierId));
      await fill(ctx, 'item-v-0', '2,75');
      await fill(ctx, 'item-d-0', '0,41');
      await fill(ctx, 'item-m-0', 'Custo negociado E3');
      await fill(ctx, 'compra-desconto', '0,17');
      await fill(ctx, 'compra-frete', '0,20');
      await fill(ctx, 'compra-despesas', '0,13');
      await fill(ctx, 'compra-observacoes', 'Preservar dados E3');
      await ctx.click('Adicionar pagamento');
      await fill(ctx, 'pagamento-forma-0', String(ctx.paymentId));
      await fill(ctx, 'pagamento-valor-0', '8,00');
      await read(ctx, 'compra-produto-busca', x.empty.codigoBarras);
      await read(ctx, 'compra-produto-busca', x.empty.codigoBarras);
      await until(`!!document.getElementById('compra-leituras-pendentes')`);
      assert(
        await e(
          `Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim()==='Salvar rascunho').disabled`,
        ),
      );
      await e(`document.querySelector('nav a[href="#/dashboard"]').click()`);
      assert.equal(await e('location.hash'), '#/compras/nova');
      await idle(ctx);
      assert.equal(await quantity(ctx), '3');
      assert.equal(await e('document.activeElement.id'), 'compra-produto-busca');
      for (const [id, value] of [
        ['item-v-0', '2,75'],
        ['item-d-0', '0,41'],
        ['item-m-0', 'Custo negociado E3'],
        ['compra-frete', '0,20'],
        ['compra-despesas', '0,13'],
        ['compra-desconto', '0,17'],
        ['compra-observacoes', 'Preservar dados E3'],
        ['compra-fornecedor', String(x.supplierId)],
        ['pagamento-valor-0', '8,00'],
        ['pagamento-forma-0', String(ctx.paymentId)],
      ])
        assert.equal(
          await e(`document.getElementById(${JSON.stringify(id)}).value`),
          value,
          id + ' preserved',
        );
      await until(`document.getElementById('compra-previa')?.innerText.includes('8,00')`);
      await fill(ctx, 'item-t-0', 'PONTOS_BASE');
      await fill(ctx, 'item-d-0', '10,00');
      await fill(ctx, 'item-q-0', '2');
      await read(ctx, 'compra-produto-busca', x.empty.codigoBarras);
      await idle(ctx);
      assert.equal(await quantity(ctx), '3');
      assert.equal(await e(`document.getElementById('item-t-0').value`), 'PONTOS_BASE');
      assert.equal(await e(`document.getElementById('item-d-0').value`), '10,00');
      await fill(ctx, 'item-t-0', 'CENTAVOS');
      await fill(ctx, 'item-d-0', '0,41');
      await read(ctx, 'compra-produto-busca', 'NAO-CADASTRADO-E3');
      await read(ctx, 'compra-produto-busca', x.zeros.codigoBarras);
      await read(ctx, 'compra-produto-busca', x.alpha.codigoBarras);
      await error(ctx, 'Produto não encontrado');
      await idle(ctx);
      assert.equal(await itemCount(ctx), 3, 'Error does not drop later distinct reads');
      await ctx.click('Remover produto 3');
      await ctx.click('Remover produto 2');
      await read(ctx, 'compra-produto-busca', x.inactive.codigoBarras);
      await error(ctx, 'Produto inativo');
      await read(ctx, 'compra-produto-busca', '0978');
      await idle(ctx);
      await until(`document.getElementById('compra-produto').options.length>3`);
      assert.equal(await itemCount(ctx), 1, 'Short exact and partial never auto-add');
      await fill(ctx, 'compra-produto', String(x.short.id));
      assert.equal(await itemCount(ctx), 2);
      await ctx.click('Remover produto 2');
      await fill(ctx, 'compra-produto-busca', 'SEM-CODIGO');
      await until(
        `Array.from(document.getElementById('compra-produto').options).some(o=>o.value==='${x.noCode.id}')`,
      );
      await fill(ctx, 'compra-produto', String(x.noCode.id));
      assert.equal(await itemCount(ctx), 2);
      await ctx.click('Remover produto 2');
      await fill(ctx, 'item-v-0', '-');
      await read(ctx, 'compra-produto-busca', x.empty.codigoBarras);
      await error(ctx, 'Informe valores em reais');
      assert.equal(await quantity(ctx), '3');
      await fill(ctx, 'item-v-0', '2,75');
      await fill(ctx, 'item-q-0', '2');
      await read(ctx, 'compra-produto-busca', x.empty.codigoBarras);
      await e(`document.getElementById('compra-fornecedor-busca').focus()`);
      await idle(ctx);
      assert.equal(await e('document.activeElement.id'), 'compra-fornecedor-busca');
      assert.equal(await quantity(ctx), '3');
      await ctx.click('Limpar avisos de leitura');
      await focus(ctx, 'compra-produto-busca');
      await enter(ctx);
      assert.equal(await quantity(ctx), '3');
      assert.equal(await e(`!!document.querySelector('dialog[open]')`), false);
      assert.equal(ctx.snapshot(), before, 'Preparing purchase items never writes');
      await shot(theme);
      await go(ctx, 'produtos', `!!document.getElementById('produto-search')`);
    }
    await newPurchase(ctx);
    await m('__purchaseBarcodeHarness.delay=0');
    for (let n = 0; n < 3; n++) await read(ctx, 'compra-produto-busca', x.empty.codigoBarras);
    await idle(ctx);
    assert.equal(await quantity(ctx), '3');
    for (const [id, v] of [
      ['compra-fornecedor', String(x.supplierId)],
      ['item-v-0', '2,75'],
      ['item-d-0', '0,41'],
      ['item-m-0', 'Custo negociado E3'],
      ['compra-desconto', '0,17'],
      ['compra-frete', '0,20'],
      ['compra-despesas', '0,13'],
      ['compra-motivo', 'Compra E3 salva explicitamente'],
    ])
      await fill(ctx, id, v);
    await until(`document.getElementById('compra-previa')?.innerText.includes('8,00')`);
    await ctx.click('Salvar rascunho');
    await until(
      `document.querySelector('mnr-compra-editor .feedback')?.innerText.includes('Rascunho salvo.')`,
    );
    const saved = await e(
      `window.mnrApi.compras.listar({limite:200}).then(r=>r.data.itens.find(v=>v.numero===document.querySelector('.document-heading h2').innerText.trim()))`,
    );
    assert(saved);
    const draft = await e(`window.mnrApi.compras.obter(${saved.id})`);
    assert(draft.ok);
    assert.equal(draft.data.totalCentavos, 800);
    assert.equal(draft.data.estado, 'RASCUNHO');
    assert.equal((await e(`window.mnrApi.estoque.obter(${x.empty.id})`)).data.quantidade, 0);
    const persisted = ctx.snapshot();
    await ctx.click('Adicionar pagamento');
    await fill(ctx, 'pagamento-forma-0', String(ctx.paymentId));
    await fill(ctx, 'pagamento-valor-0', '8,00');
    await ctx.click('Salvar e revisar compra');
    await until(`!!document.querySelector('[aria-label="Revisão pronta"]')`);
    await focus(ctx, 'compra-produto-busca');
    await enter(ctx);
    assert.equal(ctx.snapshot(), persisted);
    assert.equal(await e(`!!document.querySelector('dialog[open]')`), false);
    await ctx.click('Confirmar compra revisada');
    await until(`!!document.querySelector('dialog[open]')`);
    await e(
      `document.getElementById('compra-produto-busca').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))`,
    );
    assert.equal(ctx.snapshot(), persisted);
    await ctx.click('Confirmar');
    await until(
      `document.querySelector('mnr-compra-editor .feedback')?.innerText.includes('Compra confirmada.')`,
    );
    const balance = (await e(`window.mnrApi.estoque.obter(${x.empty.id})`)).data;
    assert.equal(balance.quantidade, 3);
    assert.equal(balance.valorTotalCentavos, 800);
    assert.equal(balance.custoMedioDecimal, '2,67');
    const after = ctx.snapshot();
    const denied = await e(
      `window.mnrApi.compras.confirmar(${JSON.stringify({ operacaoId: randomUUID(), motivo: 'Nao confirmar novamente', dados: { id: saved.id, versaoEsperada: draft.data.versao, pagamentos: [{ formaPagamentoId: ctx.paymentId, valorCentavos: 800 }] } })})`,
    );
    assert.equal(denied.ok, false);
    assert.equal(ctx.snapshot(), after);
    await go(ctx, 'produtos', `!!document.getElementById('produto-search')`);
    writeFileSync(
      join(dir, 'purchase-result.json'),
      JSON.stringify(
        {
          mode,
          shots,
          zeroStockAllowed: true,
          preservedAcquisitionValues: true,
          totalCentavos: 800,
          confirmedQuantity: 3,
          confirmedStockValueCentavos: 800,
          physicalScannerHomologated: false,
        },
        null,
        2,
      ),
    );
    console.log('BARCODE_PURCHASE_QUEUE_VALUES_AND_OFFICIAL_CONFIRMATION_OK', mode, saved.id);
  } finally {
    await m(
      `(()=>{const s=globalThis.__purchaseBarcodeHarness;if(s){__e.ipcMain.removeHandler('cadastros:produtos:listar');__e.ipcMain.handle('cadastros:produtos:listar',s.h);delete globalThis.__purchaseBarcodeHarness;}})()`,
    );
  }
}
