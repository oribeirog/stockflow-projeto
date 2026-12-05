// External HID keyboard harness. No USB driver and no production test switches.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { selectTheme } from './theme-scenario.mjs';
const require = createRequire(import.meta.url);

export function seedBarcodeExamples(f) {
  const { createStockService } = require('../dist/electron/services/estoque');
  const stock = createStockService(f.db, 'E3-test');
  const make = (suffix, code, quantity, ativo = true) => {
    const p = f.cycle.cat.saveProduct(
      f.command({
        ...f.cycle.productData,
        sku: 'E3-' + suffix,
        nome: 'Ensaio leitor ' + suffix,
        codigoBarras: code,
        precoVendaCentavos: 500,
        estoqueMinimo: 2,
        ativo,
      }),
    );
    if (quantity)
      stock.registrarEntrada({
        ...f.command({ produtoId: p.id, quantidade: quantity, custoTotalCentavos: quantity * 100 }),
        dataEfetiva: '2026-12-01',
      });
    return p;
  };
  const examples = {
    supplierId: f.cycle.cat.savePerson('FORNECEDOR', f.command({ nome: 'Fornecedor leitor E3' }))
      .id,
    primary: make('PRINCIPAL', '7908227230978', 3),
    zeros: make('ZEROS', '00000042', 10),
    alpha: make('ALFANUMERICO', 'ALFA-E3-01', 2),
    inactive: make('INATIVO', 'INATIVO-E3', 0, false),
    empty: make('SEM-ESTOQUE', 'ZERO-E3-00', 0),
    noCode: make('SEM-CODIGO', null, 2),
    suffix: make('SUFIXO', '99990978', 2),
    middle: make('MEIO', '00009780000', 2),
    short: make('CURTO', '0978', 2),
  };
  for (let n = 0; n < 31; n++) make('PAG-' + String(n).padStart(2, '0'), null, 0);
  return examples;
}

export async function fill(ctx, id, value) {
  await ctx.e(
    `(()=>{const x=document.getElementById(${JSON.stringify(id)});x.value=${JSON.stringify(value)};x.dispatchEvent(new Event(x.tagName==='SELECT'?'change':'input',{bubbles:true}));})()`,
  );
}
export async function focus(ctx, id) {
  await ctx.e(
    `(()=>{const x=document.getElementById(${JSON.stringify(id)});x.focus();x.select();})()`,
  );
}
export async function enter(ctx, repeat = false) {
  await ctx.call('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Enter',
    code: 'Enter',
    windowsVirtualKeyCode: 13,
    text: '\r',
    autoRepeat: repeat,
  });
  await ctx.call('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Enter',
    code: 'Enter',
    windowsVirtualKeyCode: 13,
  });
}
export async function read(ctx, id, code, individual = false) {
  await focus(ctx, id);
  if (individual) {
    for (const char of code) {
      await ctx.call('Input.dispatchKeyEvent', {
        type: 'keyDown',
        key: char,
        windowsVirtualKeyCode: char.charCodeAt(0),
        text: char,
      });
      await ctx.call('Input.dispatchKeyEvent', {
        type: 'keyUp',
        key: char,
        windowsVirtualKeyCode: char.charCodeAt(0),
      });
    }
  } else await ctx.call('Input.insertText', { text: code });
  await enter(ctx);
}
export async function go(ctx, path, ready) {
  await ctx.e(`location.hash=${JSON.stringify('#/' + path)}`);
  await ctx.until(`(${ready})||!!document.querySelector('dialog[open]')`);
  if (await ctx.e(`!!document.querySelector('dialog[open]')`)) {
    assert.match(
      await ctx.e(`document.querySelector('dialog[open]').innerText`),
      /Sair da (venda|compra)/,
    );
    await ctx.e(
      `Array.from(document.querySelectorAll('dialog[open] button')).find(b=>b.textContent.trim()==='Confirmar').click()`,
    );
  }
  await ctx.until(ready);
}
export async function assertBarcodeLabel(ctx, id, selectId) {
  const result = await ctx.e(
    `(()=>{const x=document.getElementById(${JSON.stringify(id)}),label=document.querySelector('label[for="'+x.id+'"]'),hint=label?.querySelector('.barcode-hint'),s=document.getElementById(${JSON.stringify(selectId)});const a=x.getBoundingClientRect(),b=s.getBoundingClientRect();return {inline:!!hint&&label.innerText.includes('|'),hintCount:hint?document.querySelectorAll('[id="'+hint.id+'"]').length:0,paragraphs:x.parentElement.querySelectorAll('p').length,aligned:b.left<=a.left+5||Math.abs(a.top-b.top)<2,overflow:document.documentElement.scrollWidth>innerWidth+1};})()`,
  );
  assert(result.inline, id + ' inline label');
  assert.equal(result.hintCount, 1, id + ' unique help');
  assert.equal(result.paragraphs, 0, id + ' no lower help');
  assert(result.aligned, id + ' controls aligned');
  assert(!result.overflow, id + ' page overflow');
}
async function newSale(ctx) {
  await go(ctx, 'produtos', `!!document.getElementById('produto-search')`);
  await go(ctx, 'vendas/nova', `!!document.getElementById('venda-produto-busca')`);
}
const quantity = (ctx, n = 0) => ctx.e(`document.getElementById('item-q-${n}')?.value`);
async function waitReads(ctx) {
  await ctx.e('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  await ctx.until(`!document.getElementById('venda-leituras-pendentes')`);
}

export async function barcodeUnlicensedScenario(ctx) {
  const before = ctx.snapshot();
  await newSale(ctx);
  await read(ctx, 'venda-produto-busca', ctx.examples.primary.codigoBarras);
  await waitReads(ctx);
  assert.equal(await quantity(ctx), '1');
  await ctx.until(`document.getElementById('venda-previa')?.innerText.includes('5,00')`);
  await fill(ctx, 'venda-motivo', 'Ensaio E3 sem ativacao');
  await ctx.click('Salvar rascunho');
  await ctx.until(
    `document.querySelector('mnr-venda-editor .feedback')?.innerText.includes('É necessário ativar')`,
  );
  assert.equal(ctx.snapshot(), before);
  await go(ctx, 'configuracoes/licenca', `!!document.getElementById('licenca-situacao')`);
  console.log('BARCODE_UNLICENSED_QUERY_AND_SAVE_DENIAL_OK', ctx.mode);
}

export async function barcodeScenario(ctx) {
  const { examples: x, e, m, until, call, mode } = ctx;
  const dir = join('.cache/barcode', mode);
  mkdirSync(dir, { recursive: true });
  const original = ctx.snapshot();
  const shots = [];
  async function shot(name, target) {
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
      await e(`document.querySelector(${JSON.stringify(target)}).scrollIntoView({block:'center'})`);
      await assertBarcodeLabel(
        ctx,
        target.slice(1),
        target === '#produto-search'
          ? 'produto-active'
          : target === '#estoque-search'
            ? 'estoque-active'
            : 'venda-produto',
      );
      assert(
        await e('document.documentElement.scrollWidth<=innerWidth+1'),
        name + ' overflow ' + width,
      );
      const png = await call('Page.captureScreenshot', { format: 'png' });
      const file = name + '-' + width + '.png';
      writeFileSync(join(dir, file), Buffer.from(png.data, 'base64'));
      shots.push(file);
    }
  }
  async function errorContains(text) {
    await waitReads(ctx);
    await until(
      `document.getElementById('venda-leitura-erros')?.innerText.includes(${JSON.stringify(text)})`,
    );
  }
  async function wrapLookup() {
    await m(
      `(()=>{const channel='cadastros:produtos:listar';const handler=__e.ipcMain._invokeHandlers.get(channel);globalThis.__barcodeHarness={handler,delay:0,ambiguous:false,products:${JSON.stringify([x.zeros, x.alpha])}};__e.ipcMain.removeHandler(channel);const state=globalThis.__barcodeHarness;__e.ipcMain.handle(channel,async(event,input)=>{const result=await handler(event,input);if(input?.codigoBarrasExato&&state.delay)await new Promise(r=>setTimeout(r,state.delay));if(result.ok&&state.ambiguous&&(input?.codigoBarrasExato==='AMBIGUO-E3'||input?.busca==='AMBIGUO-E3'))return {ok:true,data:state.products.map(p=>({...p,codigoBarras:'AMBIGUO-E3'}))};return result;});})()`,
    );
  }
  await wrapLookup();
  try {
    for (const theme of ['dark', 'light']) {
      await go(ctx, 'configuracoes', `!!document.getElementById('theme-dark')`);
      await selectTheme(ctx, theme);
      await go(ctx, 'produtos', `!!document.getElementById('produto-search')`);
      await read(ctx, 'produto-search', x.primary.codigoBarras, true);
      await until(
        `document.querySelector('mnr-perfumes tbody')?.innerText.includes('E3-PRINCIPAL')`,
      );
      assert.equal(await e('document.activeElement.id'), 'produto-search');
      assert(await e(`!!document.querySelector('mnr-perfumes th[mnrColumn]')`));
      await shot('produtos-' + theme, '#produto-search');
      await read(ctx, 'produto-search', '0978');
      await until(`document.querySelectorAll('mnr-perfumes tbody tr').length===4`);
      assert(
        (await e(`document.querySelector('mnr-perfumes tbody tr').innerText`)).includes('E3-CURTO'),
      );
      await go(ctx, 'estoque', `!!document.getElementById('estoque-search')`);
      await read(ctx, 'estoque-search', x.primary.codigoBarras, true);
      await until(
        `document.querySelector('mnr-estoque tbody')?.innerText.includes('E3-PRINCIPAL')`,
      );
      assert.equal(await e('document.activeElement.id'), 'estoque-search');
      assert(await e(`!!document.querySelector('mnr-estoque th[mnrColumn]')`));
      await shot('estoque-' + theme, '#estoque-search');
      assert.equal(ctx.snapshot(), original, 'Catalog/stock scans never write');
      await newSale(ctx);
      await until(`document.getElementById('venda-produto').options.length===26`);
      assert(
        !(await e(
          `Array.from(document.getElementById('venda-produto').options).some(o=>o.value===${JSON.stringify(String(x.primary.id))})`,
        )),
        'Exact scan must work beyond the current options page',
      );
      await m('__barcodeHarness.delay=200');
      await read(ctx, 'venda-produto-busca', x.primary.codigoBarras, true);
      await waitReads(ctx);
      assert.equal(await quantity(ctx), '1');
      await until(`document.getElementById('venda-previa')?.innerText.includes('5,00')`);
      await focus(ctx, 'venda-produto-busca');
      await call('Input.insertText', { text: x.primary.codigoBarras });
      await enter(ctx, true);
      assert.equal(await quantity(ctx), '1', 'Held Enter does not consume another read');
      await enter(ctx);
      await read(ctx, 'venda-produto-busca', x.primary.codigoBarras);
      await until(`!!document.getElementById('venda-leituras-pendentes')`);
      assert(
        await e(
          `Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim()==='Salvar rascunho').disabled`,
        ),
      );
      await e(`document.querySelector('nav a[href="#/dashboard"]').click()`);
      assert.equal(await e('location.hash'), '#/vendas/nova', 'Pending queue blocks navigation');
      await waitReads(ctx);
      assert.equal(await quantity(ctx), '3');
      assert.equal(await e('document.activeElement.id'), 'venda-produto-busca');
      await until(`document.getElementById('venda-previa')?.innerText.includes('15,00')`);
      await read(ctx, 'venda-produto-busca', x.primary.codigoBarras);
      await errorContains('Estoque insuficiente');
      assert.equal(await quantity(ctx), '3');
      await read(ctx, 'venda-produto-busca', 'NAO-CADASTRADO-E3');
      await errorContains('Produto não encontrado para este código.');
      await read(ctx, 'venda-produto-busca', x.inactive.codigoBarras);
      await errorContains('Produto inativo');
      await read(ctx, 'venda-produto-busca', x.empty.codigoBarras);
      await errorContains('Estoque insuficiente');
      await read(ctx, 'venda-produto-busca', '0978');
      await waitReads(ctx);
      await until(`document.getElementById('venda-produto').options.length>3`);
      assert.equal(
        await e(`document.querySelectorAll('.sale-item-card').length`),
        1,
        'Four-digit exact/partial is never automatic',
      );
      await fill(ctx, 'venda-produto-busca', 'SEM-CODIGO');
      await until(
        `Array.from(document.getElementById('venda-produto').options).some(o=>o.value===${JSON.stringify(String(x.noCode.id))})`,
      );
      await fill(ctx, 'venda-produto', String(x.noCode.id));
      assert.equal(
        await e(`document.querySelectorAll('.sale-item-card').length`),
        2,
        'No-barcode item remains manually selectable',
      );
      await ctx.click('Remover produto 2');
      await m('__barcodeHarness.ambiguous=true');
      await read(ctx, 'venda-produto-busca', 'AMBIGUO-E3');
      await waitReads(ctx);
      await until(
        `document.getElementById('venda-leitura-mensagem')?.innerText.includes('ambíguo')`,
      );
      assert.equal(await e(`document.querySelectorAll('.sale-item-card').length`), 1);
      await fill(ctx, 'venda-produto', String(x.zeros.id));
      assert.equal(await e(`document.querySelectorAll('.sale-item-card').length`), 2);
      await ctx.click('Remover produto 2');
      await m('__barcodeHarness.ambiguous=false');
      await read(ctx, 'venda-produto-busca', x.zeros.codigoBarras);
      await waitReads(ctx);
      assert.equal(await e(`document.querySelectorAll('.sale-item-card').length`), 2);
      await ctx.click('Remover produto 2');
      await read(ctx, 'venda-produto-busca', x.alpha.codigoBarras);
      await waitReads(ctx);
      assert.equal(
        await e(`document.querySelectorAll('.sale-item-card').length`),
        2,
        'Not limited to EAN-13',
      );
      await ctx.click('Remover produto 2');
      await fill(ctx, 'item-q-0', '1');
      await fill(ctx, 'item-v-0', '-');
      await read(ctx, 'venda-produto-busca', x.primary.codigoBarras);
      await errorContains('Informe valores em reais');
      assert.equal(await quantity(ctx), '1');
      await fill(ctx, 'item-v-0', '7,00');
      await fill(ctx, 'item-d-0', '999999');
      await read(ctx, 'venda-produto-busca', x.primary.codigoBarras);
      await waitReads(ctx);
      assert.equal(await quantity(ctx), '1', 'Invalid discount cannot be forced by scanner');
      await fill(ctx, 'item-d-0', '0,50');
      await fill(ctx, 'item-q-0', '2');
      await read(ctx, 'venda-produto-busca', x.primary.codigoBarras);
      await waitReads(ctx);
      assert.equal(await quantity(ctx), '3');
      assert.equal(await e(`document.getElementById('item-v-0').value`), '7,00');
      assert.equal(await e(`document.getElementById('item-d-0').value`), '0,50');
      await until(`document.getElementById('venda-previa')?.innerText.includes('20,50')`);
      await fill(ctx, 'item-q-0', '2');
      await read(ctx, 'venda-produto-busca', x.primary.codigoBarras);
      await e(`document.getElementById('venda-cliente-busca').focus()`);
      await waitReads(ctx);
      assert.equal(
        await e('document.activeElement.id'),
        'venda-cliente-busca',
        'Async reply never steals focus',
      );
      assert.equal(await quantity(ctx), '3');
      await fill(ctx, 'item-v-0', '5,00');
      await fill(ctx, 'item-d-0', '0,00');
      await until(`document.getElementById('venda-previa')?.innerText.includes('15,00')`);
      await ctx.click('Limpar avisos de leitura');
      await focus(ctx, 'venda-produto-busca');
      await enter(ctx);
      assert.equal(await quantity(ctx), '3', 'Empty Enter is harmless');
      assert.equal(await e(`!!document.querySelector('dialog[open]')`), false);
      assert.equal(
        ctx.snapshot(),
        original,
        'All scanner/manual item preparation is local until explicit save',
      );
      await shot('nova-venda-' + theme, '#venda-produto-busca');
      await call('Emulation.clearDeviceMetricsOverride');
      await go(ctx, 'produtos', `!!document.getElementById('produto-search')`);
    }
    await newSale(ctx);
    await m('__barcodeHarness.delay=0');
    await read(ctx, 'venda-produto-busca', x.primary.codigoBarras);
    await read(ctx, 'venda-produto-busca', x.primary.codigoBarras);
    await read(ctx, 'venda-produto-busca', x.primary.codigoBarras);
    await waitReads(ctx);
    assert.equal(await quantity(ctx), '3');
    await fill(ctx, 'venda-motivo', 'Ensaio E3: salvar explicitamente o preenchimento do leitor');
    await ctx.click('Salvar rascunho');
    await until(`document.querySelector('.feedback')?.innerText.includes('Rascunho salvo.')`);
    const saved = await e(
      `window.mnrApi.vendas.listar({limite:200}).then(r=>r.data.itens.find(v=>v.numero===document.querySelector('.document-heading h2').innerText.trim()))`,
    );
    assert(saved);
    const data = await e(`window.mnrApi.vendas.obter(${saved.id})`);
    assert(data.ok);
    assert.equal(data.data.estado, 'RASCUNHO');
    assert.equal(data.data.totalCentavos, 1500);
    assert.equal(data.data.itens[0].quantidade, 3);
    assert.equal((await e(`window.mnrApi.estoque.obter(${x.primary.id})`)).data.quantidade, 3);
    const persisted = ctx.snapshot();
    for (const [table, rows] of JSON.parse(original)) {
      if (table === 'sqlite_sequence') continue;
      const after = new Map(JSON.parse(persisted)).get(table);
      for (const row of rows)
        assert(
          after.some((r) => JSON.stringify(r) === JSON.stringify(row)),
          'Existing row changed: ' + table,
        );
    }
    await ctx.click('Adicionar pagamento');
    await fill(ctx, 'pagamento-forma-0', String(ctx.paymentId));
    await fill(ctx, 'pagamento-valor-0', '15,00');
    await ctx.click('Salvar e revisar venda');
    await until(`!!document.querySelector('[aria-label="Revisão pronta"]')`);
    await read(ctx, 'venda-produto-busca', x.primary.codigoBarras);
    await errorContains('Estoque insuficiente');
    assert.equal(await e(`!!document.querySelector('dialog[open]')`), false);
    assert.equal(ctx.snapshot(), persisted);
    await ctx.click('Confirmar venda revisada');
    await until(`!!document.querySelector('dialog[open]')`);
    await e(
      `document.getElementById('venda-produto-busca').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))`,
    );
    assert.equal(ctx.snapshot(), persisted, 'Enter on the reader cannot confirm the sale/dialog');
    assert(await e(`!!document.querySelector('dialog[open]')`));
    await ctx.click('Voltar');
    await go(ctx, 'produtos', `!!document.getElementById('produto-search')`);
    writeFileSync(
      join(dir, 'result.json'),
      JSON.stringify(
        {
          mode,
          themes: ['dark', 'light'],
          shots,
          exactReads: 3,
          queueDelayMs: 200,
          ambiguousResponseSynthetic: true,
          queryHandlerRestored: true,
          noAutomaticWrites: true,
          explicitlySavedDraftId: saved.id,
          physicalScannerHomologatedByAutomation: false,
          ownerReportedPhysicalHomologation: {
            date: '2026-12-05',
            screens: ['Produtos', 'Estoque', 'Nova Venda'],
            passed: true,
          },
        },
        null,
        2,
      ),
    );
    console.log('BARCODE_SEARCH_HID_QUEUE_AND_SALE_OK', mode, saved.id);
    return saved.id;
  } finally {
    await m(
      `(()=>{const h=globalThis.__barcodeHarness;if(h){__e.ipcMain.removeHandler('cadastros:produtos:listar');__e.ipcMain.handle('cadastros:produtos:listar',h.handler);delete globalThis.__barcodeHarness;}})()`,
    );
  }
}
