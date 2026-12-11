// External tests only: real HTML/PNG rendering; printer enumeration and spool callback simulated.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fill, go } from './barcode-scenario.mjs';
import { selectTheme } from './theme-scenario.mjs';
const require = createRequire(import.meta.url),
  device = '__MENARSS_TEST_DRIVER_58__';
export function seedThermalExamples(f) {
  const seeded = require('../tests/helpers/financeiro-consulta-fixture.cjs').seedFinanceiro(f.db);
  const stock = require('../dist/electron/services/estoque').createStockService(f.db, 'E4');
  const commercial = require('../dist/electron/services/comercial').createCommercialService(
    f.db,
    'E4',
  );
  const products = Array.from({ length: 24 }, (_, n) => {
    const p = f.cycle.cat.saveProduct(
      f.command({
        ...f.cycle.productData,
        sku: 'THERMAL-' + n,
        nome:
          'Produto térmico ' +
          String(n).padStart(2, '0') +
          ' · água, essência e fragrância com descrição longa para testar quebra de linha',
      }),
    );
    stock.registrarEntrada({
      ...f.command({ produtoId: p.id, quantidade: 1, custoTotalCentavos: 100 }),
      dataEfetiva: '2026-12-01',
    });
    return { produtoId: p.id, quantidade: 1, valorUnitarioCentavos: 1000 };
  });
  const draft = commercial.salvarRascunho(
    f.command({
      tipo: 'VENDA',
      modalidadeVenda: 'A_VISTA',
      dataComercial: '2026-12-01',
      itens: products,
    }),
  );
  const many = commercial.confirmar(
    f.command({
      id: draft.id,
      versaoEsperada: draft.versao,
      pagamentos: [
        { formaPagamentoId: f.cycle.pix, valorCentavos: 12000 },
        { formaPagamentoId: f.cycle.cash, valorCentavos: 12000 },
      ],
    }),
  );
  return { ...seeded, many: many.id, productId: f.cycle.manual.id, paymentId: f.cycle.pix };
}
async function mock(ctx) {
  await ctx.m(
    `(()=>{if(globalThis.__thermalTest)return;const w=__e.BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().includes('app/index.html')||w.webContents.getURL().includes('127.0.0.1:4200'));const owner=w.webContents;const s={owner,printers:owner.getPrintersAsync,visible:true,response:'accepted',jobs:[],originals:[],delay:200};globalThis.__thermalTest=s;const C=process.mainModule.require(__e.app.getAppPath()+'/dist/electron/services/impressao/controller').PrintingController;s.P=process.mainModule.require(__e.app.getAppPath()+'/dist/electron/services/impressao/windows-paper');s.originalPaper=s.P.readWindowsPaper;s.P.readWindowsPaper=async()=>({larguraMm:58.057,alturaMm:3275.974});s.C=C;s.originalPreview=C.prototype.prever;C.prototype.prever=async function(input){try{return await s.originalPreview.call(this,input);}catch(e){s.lastError={name:e.name,message:e.message,stack:e.stack,console:s.console};throw e;}};owner.getPrintersAsync=async()=>s.hang?new Promise(()=>{}):s.visible?[{name:${JSON.stringify(device)},displayName:'Térmica de ensaio 58 mm',description:'Impressora sintética do harness',options:{},status:null}]:[];s.console=[];s.patch=(_e,wc)=>{wc.on('console-message',(_e,...args)=>s.console.push(args.map(v=>typeof v==='object'?v.message:v)));s.originals.push([wc,wc.print]);wc.print=(options,callback)=>{if(wc.getURL()!=='mnr://thermal/receipt.html')throw Error('Unexpected printing URL');if(Object.hasOwn(options,'pageSize')&&Object.hasOwn(options,'usePrinterDefaultPageSize'))throw Error('usePrinterDefaultPageSize cannot be combined with pageSize');const prefs=wc.getLastWebPreferences();s.jobs.push({title:wc.getTitle(),options,prefs:{sandbox:prefs.sandbox,contextIsolation:prefs.contextIsolation,nodeIntegration:prefs.nodeIntegration,javascript:prefs.javascript,preload:!!prefs.preload}});const response=s.response;setTimeout(()=>callback(response==='accepted',response==='canceled'?'Print job canceled':response==='failed'?(s.failureReason??'Invalid printer settings: private-details-test'):''),s.delay);};};__e.app.on('web-contents-created',s.patch);})()`,
  );
  await ctx.m(
    `(()=>{const s=__thermalTest, prior=s.patch;__e.app.removeListener('web-contents-created',prior);s.patch=(event,wc)=>{prior(event,wc);const print=wc.print;wc.print=(options,cb)=>{wc.executeJavaScriptInIsolatedWorld(1004,[{code:"(()=>{const a=document.querySelector('article')||document.body,r=a.getBoundingClientRect(),c=getComputedStyle(a);return {width:r.width,contentWidth:r.width-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),pageSized:[...document.querySelectorAll('style')].some(s=>s.textContent.includes('@page{size:'))};})()"}]).then(layout=>print(options,(success,reason)=>{s.jobs.at(-1).layout=layout;cb(success,reason);}));};};__e.app.on('web-contents-created',s.patch);})()`,
  );
}
async function restore(ctx) {
  await ctx.m(
    `(()=>{const s=globalThis.__thermalTest;if(!s)return;__e.app.removeListener('web-contents-created',s.patch);s.owner.getPrintersAsync=s.printers;s.P.readWindowsPaper=s.originalPaper;s.C.prototype.prever=s.originalPreview;for(const[wc,print]of s.originals)if(!wc.isDestroyed())wc.print=print;delete globalThis.__thermalTest;})()`,
  );
}
export async function thermalUnlicensedScenario(ctx) {
  await mock(ctx);
  const before = ctx.snapshot();
  const p = await ctx.e(`window.mnrApi.impressao.estado()`);
  assert(p.ok);
  assert.equal(p.data.preferencias.aposConfirmacao, 'OFERECER');
  assert(
    (
      await ctx.e(
        `window.mnrApi.impressao.configurar({...${JSON.stringify(p.data.preferencias)},dispositivo:${JSON.stringify(device)},estabelecimento:'Loja de ensaio'})`,
      )
    ).ok,
  );
  const preview = await ctx.e(
    `window.mnrApi.impressao.prever({vendaId:${ctx.records.cash},segundaVia:true}).then(r=>r.ok?{ok:true,token:r.data.token,images:r.data.imagens.length}:r)`,
  );
  assert(preview.ok, JSON.stringify({ ...preview, debug: await ctx.m('__thermalTest.lastError') }));
  assert(preview.images > 0);
  const job = await ctx.e(
    `window.mnrApi.impressao.imprimir({token:${JSON.stringify(preview.token)},requisicaoId:crypto.randomUUID()})`,
  );
  assert(job.ok);
  assert.equal(job.data.situacao, 'ACEITO');
  assert.equal(ctx.snapshot(), before);
  console.log('THERMAL_UNLICENSED_READ_AND_SPOOL_NO_WRITES_OK', ctx.mode);
}
export async function thermalScenario(ctx) {
  const { e, m, call, until, mode, records: r } = ctx,
    dir = join('.cache/thermal', mode);
  mkdirSync(dir, { recursive: true });
  await mock(ctx);
  const before = ctx.snapshot(),
    shots = [],
    commercialPlans = [],
    strategyShots = [],
    diagnosticShots = [],
    diagnosticModes = [];
  async function capture(name, target) {
    const url = (await e('location.href')).split('#')[0];
    // The surrounding smoke suite starts with a fixed emulated viewport. Remove
    // it before testing native window resizing and Electron's actual zoom.
    await call('Emulation.clearDeviceMetricsOverride');
    for (const [width, height, zoom] of [
      [1366, 768, 1],
      [1366, 768, 1.25],
      [900, 700, 1.25],
      [640, 600, 1],
    ]) {
      await m(
        `(()=>{const w=__e.BrowserWindow.getAllWindows().find(w=>!w.isDestroyed()&&w.webContents.getURL().split('#')[0]===${JSON.stringify(url)});w.setContentSize(${width},${height});w.webContents.setZoomFactor(${zoom});})()`,
      );
      await until(
        `Math.abs(innerWidth-${width / zoom})<=2 && Math.abs(innerHeight-${height / zoom})<=2`,
      );
      await e('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
      await e(`document.querySelector(${JSON.stringify(target)}).scrollIntoView({block:'start'})`);
      assert(
        await e('document.documentElement.scrollWidth<=innerWidth+1'),
        name + ' page overflow',
      );
      assert(
        await e(
          `(()=>{const d=document.querySelector('#thermal-preview-dialog[open]');if(!d)return true;const r=d.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth+1;})()`,
        ),
        name + ' dialog outside viewport',
      );
      const n = name + '-' + width + '-' + zoom + '.png',
        png = await call('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(dir, n), Buffer.from(png.data, 'base64'));
      (name.startsWith('pos58-')
        ? diagnosticShots
        : name.startsWith('strategy-')
          ? strategyShots
          : shots
      ).push(n);
    }
    await m(
      `(()=>{const w=__e.BrowserWindow.getAllWindows().find(w=>!w.isDestroyed()&&w.webContents.getURL().split('#')[0]===${JSON.stringify(url)});w.webContents.setZoomFactor(1);w.setContentSize(1366,768);})()`,
    );
  }
  async function button(text) {
    await ctx.click(text);
  }
  async function close() {
    await button('Dispensar / Fechar');
    await until(`!document.querySelector('#thermal-preview-dialog[open]')`);
  }
  async function mainAsync(expression) {
    await m(
      `globalThis.__thermalRenderResult=null;void Promise.resolve(${expression}).then(result=>{globalThis.__thermalRenderResult={result};},e=>{globalThis.__thermalRenderResult={error:String(e)};});`,
    );
    for (let n = 0; n < 1500; n++) {
      const ready = await m('globalThis.__thermalRenderResult');
      if (ready) {
        await m('delete globalThis.__thermalRenderResult');
        assert(!ready.error, ready.error ?? '');
        return ready.result;
      }
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    throw Error('Real rendering test timed out');
  }
  try {
    for (const theme of ['dark', 'light']) {
      await go(ctx, 'configuracoes', `!!document.getElementById('printing-device')`);
      await selectTheme(ctx, theme);
      await until(`document.getElementById('printing-device').options.length===2`);
      await fill(ctx, 'printing-device', device);
      await fill(ctx, 'printing-store', 'Loja de ensaio áéãç');
      await fill(ctx, 'printing-footer', 'Obrigado pela preferência!');
      await button('Salvar impressão');
      await until(`document.getElementById('printing-message')?.innerText.includes('salvas')`);
      await button('Imprimir teste');
      await until(
        `document.getElementById('printing-message')?.innerText.includes('Trabalho aceito')`,
      );
      await capture('settings-' + theme, '#printing-title');
      await capture('calibration-' + theme, '#printing-paper-title');
      await capture('branding-' + theme, '#printing-branding-title');
      await capture('strategy-' + theme, '#printing-paper-strategy');
      await go(ctx, 'vendas/' + r.partial, `!!document.getElementById('sale-reprint')`);
      await button('Reimprimir comprovante');
      await until(`document.querySelectorAll('#thermal-preview-dialog img').length>0`);
      assert(
        await e(
          `document.querySelector('#thermal-preview-dialog pre').textContent.includes('2ª VIA')`,
        ),
      );
      assert(
        await e(
          `document.querySelector('#thermal-preview-dialog pre').textContent.includes('VENDA A PRAZO')`,
        ),
      );
      assert.equal(
        await e(
          `document.querySelector('#thermal-preview-dialog').scrollWidth<=document.querySelector('#thermal-preview-dialog').clientWidth+1`,
        ),
        true,
      );
      await capture('preview-' + theme, '#thermal-title');
      await call('Input.dispatchKeyEvent', {
        type: 'keyDown',
        key: 'Tab',
        windowsVirtualKeyCode: 9,
      });
      await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', windowsVirtualKeyCode: 9 });
      assert(await e(`!!document.activeElement.closest('#thermal-preview-dialog')`));
      await button('Imprimir comprovante');
      await until(
        `document.getElementById('thermal-status')?.innerText.includes('Trabalho aceito')`,
      );
      await close();
    }
    assert.equal(ctx.snapshot(), before, 'Printing and previews are strictly read-only');
    const commercialPrefs = (await e('window.mnrApi.impressao.estado()')).data.preferencias;
    const layoutCases = [];
    for (const [width, useful, logo, fallback] of [
      [58, 34, true, false],
      [58, 42, true, false],
      [58, 46, false, false],
      [80, 68, true, false],
      [80, 72, true, false],
      [58, 42, true, true],
    ]) {
      const prefs = {
        ...commercialPrefs,
        larguraMm: width,
        larguraUtilMm: useful,
        margemEsquerdaMm: 1,
        deslocamentoMm: 0,
        exibirLogo: logo,
      };
      const geometryCode = `(()=>{const a=document.querySelector('article'),b=a.getBoundingClientRect(),walker=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);let node;const outside=[];while(node=walker.nextNode()){if(node.parentElement.closest('svg'))continue;const range=document.createRange();range.selectNodeContents(node);for(const r of range.getClientRects())if(r.width&&(r.left<b.left-1||r.right>b.right+1))outside.push(node.textContent);}return {text:[...a.querySelectorAll('p')].map(p=>p.textContent),outside,logo:!!a.querySelector('svg'),width:b.width,body:document.body.getBoundingClientRect().width,viewBox:a.querySelector('svg')?.getAttribute('viewBox')??null};})()`;
      const result = await mainAsync(`(async()=>{
        const base=__e.app.getAppPath()+'/dist/electron/services/impressao/';
        const doc=process.mainModule.require(base+'document'),brand=process.mainModule.require(base+'brand');
        const saved=brand.thermalBrand;if(${fallback})brand.thermalBrand=()=>'';
        let rendered;
        try {
          const receipt={signature:'RENDER_TEST',layout:${JSON.stringify(prefs)},lines:[
            {kind:'store',text:'Loja sintética áéãç'}, {kind:'heading',text:'COMPROVANTE DE VENDA'},
            {kind:'center',text:'NÃO É DOCUMENTO FISCAL'}, {kind:'text',text:'Produto com nome longo < & > e acentuação '.repeat(5)},
            {kind:'pair',text:'1000000000 UN × '+doc.money(9000000000000),value:doc.money(9000000000000)},
            {kind:'pair',text:'TOTAL DA VENDA COM RÓTULO LONGO',value:doc.money(9000000000000)},
            {kind:'pair',text:'12/12 — 31/12/2027',value:doc.money(125090)}]};
          const html=doc.receiptHtml(receipt,'PAPEL_PADRAO_DRIVER');
          const expected=receipt.lines.map(l=>l.text+(l.value?l.value:''));
          const owner=__e.BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().includes('app/index.html')||w.webContents.getURL().includes('127.0.0.1:4200'));
          rendered=await process.mainModule.require(base+'electron').electronPrinting(owner).render(html,true);
          const w=__e.BrowserWindow.getAllWindows().find(w=>w.webContents.getURL()==='mnr://thermal/receipt.html');
          const geometry=await w.webContents.executeJavaScriptInIsolatedWorld(1004,[{code:${JSON.stringify(geometryCode)}}]);
          return {height:rendered.heightMm,overflow:rendered.overflow,geometry,expected,pngs:rendered.images.map(b=>Buffer.from(b).toString('base64'))};
        } finally {brand.thermalBrand=saved;await rendered?.dispose();}
      })()`);
      assert.equal(result.overflow, false, JSON.stringify(result.geometry));
      assert.deepEqual(result.geometry.outside, [], 'Every glyph must fit within the safe area');
      assert.deepEqual(
        result.geometry.text,
        result.expected.map((text) => text.replaceAll('\u00a0', ' ')),
        'All original text and complete monetary values must survive the DOM',
      );
      assert.equal(result.geometry.logo, logo && !fallback);
      assert(Math.abs(result.geometry.width - (useful * 96) / 25.4) < 1);
      assert(Math.abs(result.geometry.body - (width * 96) / 25.4) < 1);
      const name = `layout-${width}-${useful}-${logo}-${fallback}.png`;
      writeFileSync(join(dir, name), Buffer.from(result.pngs[0], 'base64'));
      layoutCases.push({
        width,
        useful,
        logo,
        fallback,
        height: result.height,
        geometry: result.geometry,
        screenshot: name,
      });
    }
    const cashPreview = await e(
      `window.mnrApi.impressao.prever({vendaId:${r.cash},segundaVia:true}).then(r=>r.ok?{ok:true,text:r.data.texto,pngs:r.data.imagens.map(b=>Array.from(b))}:r)`,
    );
    assert(cashPreview.ok);
    writeFileSync(join(dir, 'receipt-cash.png'), Buffer.from(cashPreview.pngs[0]));
    assert(!cashPreview.text.includes('SALDO'));
    assert.equal((cashPreview.text.match(/NÃO É DOCUMENTO FISCAL/g) || []).length, 1);
    // Calibration edits alone never print; the explicit action sends once and does not save.
    await go(ctx, 'configuracoes', `!!document.getElementById('printing-alignment')`);
    const calibrationCount = await m('__thermalTest.jobs.length');
    await fill(ctx, 'printing-width', '80');
    assert.equal(await e(`document.getElementById('printing-useful-width').value`), '68');
    assert.equal(await e(`document.getElementById('printing-left-margin').value`), '2');
    assert.equal(await m('__thermalTest.jobs.length'), calibrationCount);
    await fill(ctx, 'printing-width', '58');
    await fill(ctx, 'printing-useful-width', '40');
    await fill(ctx, 'printing-offset', '0.5');
    assert.equal(await m('__thermalTest.jobs.length'), calibrationCount);
    await button('Testar alinhamento');
    await until(
      `document.getElementById('printing-message')?.innerText.includes('Trabalho aceito')`,
    );
    assert.equal(await m('__thermalTest.jobs.length'), calibrationCount + 1);
    assert.deepEqual(
      (await e('window.mnrApi.impressao.estado()')).data.preferencias,
      commercialPrefs,
    );
    for (const [strategy, dialog, id] of [
      ['PAPEL_PADRAO_DRIVER', true, r.cash],
      ['PAPEL_PADRAO_DRIVER', false, r.cash],
      ['PAPEL_PADRAO_DRIVER', false, r.partial],
      ['PAPEL_PADRAO_DRIVER', false, r.many],
      ['PAPEL_PERSONALIZADO', true, r.cash],
      ['PAPEL_PERSONALIZADO', false, r.partial],
    ]) {
      assert(
        (
          await e(
            `window.mnrApi.impressao.configurar({...${JSON.stringify(commercialPrefs)},estrategiaPapel:${JSON.stringify(strategy)},dialogoWindows:${dialog}})`,
          )
        ).ok,
      );
      await go(ctx, 'vendas/' + id, `!!document.getElementById('sale-reprint')`);
      await button('Reimprimir comprovante');
      await until(`document.querySelectorAll('#thermal-preview-dialog img').length>0`);
      if (strategy === 'PAPEL_PADRAO_DRIVER')
        assert(
          await e(`document.getElementById('thermal-driver-paper').innerText.includes('3275.974')`),
        );
      await button('Imprimir comprovante');
      await until(
        `document.getElementById('thermal-status')?.innerText.includes('Trabalho aceito')`,
      );
      const job = await m('__thermalTest.jobs.at(-1)');
      assert.equal(job.options.silent, !dialog);
      assert.equal(job.options.deviceName, device);
      assert.equal(job.layout.pageSized, strategy === 'PAPEL_PERSONALIZADO');
      assert(Math.abs(job.layout.width - (commercialPrefs.larguraUtilMm * 96) / 25.4) < 2);
      assert(Math.abs(job.layout.contentWidth - (commercialPrefs.larguraUtilMm * 96) / 25.4) < 2);
      if (strategy === 'PAPEL_PADRAO_DRIVER') assert(!Object.hasOwn(job.options, 'pageSize'));
      else assert(!Object.hasOwn(job.options, 'usePrinterDefaultPageSize'));
      commercialPlans.push({ strategy, dialog, ...job });
      assert.equal(ctx.snapshot(), before);
      await close();
    }
    assert((await e(`window.mnrApi.impressao.configurar(${JSON.stringify(commercialPrefs)})`)).ok);
    for (const outcome of ['canceled', 'failed']) {
      const prefsBefore = (await e('window.mnrApi.impressao.estado()')).data.preferencias;
      if (outcome === 'canceled')
        assert(
          (
            await e(
              `window.mnrApi.impressao.configurar({...${JSON.stringify(prefsBefore)},dialogoWindows:true,estrategiaPapel:'PAPEL_PERSONALIZADO',altura:'FIXA',alturaFixaMm:100})`,
            )
          ).ok,
        );
      await m(`__thermalTest.response=${JSON.stringify(outcome)}`);
      await go(ctx, 'vendas/' + r.cash, `!!document.getElementById('sale-reprint')`);
      await button('Reimprimir comprovante');
      await until(`document.querySelectorAll('#thermal-preview-dialog img').length>0`);
      await button('Imprimir comprovante');
      await until(
        `document.getElementById('thermal-status')?.innerText.includes(${JSON.stringify(outcome === 'canceled' ? 'cancelada' : 'falha')})`,
      );
      assert.equal(ctx.snapshot(), before);
      await close();
      if (outcome === 'canceled') {
        const job = await m('__thermalTest.jobs.at(-1)');
        assert.equal(job.options.silent, false);
        assert.equal(job.options.pageSize.height, 100000);
        assert((await e(`window.mnrApi.impressao.configurar(${JSON.stringify(prefsBefore)})`)).ok);
      }
    }
    await m(`__thermalTest.visible=false`);
    await go(ctx, 'configuracoes', `!!document.getElementById('printing-device')`);
    await button('Atualizar lista');
    await until(`document.querySelector('mnr-print-settings').innerText.includes('indisponível')`);
    assert.equal(
      await e(`document.getElementById('printing-device').value`),
      device,
      'Missing device must not fall back',
    );
    await m('__thermalTest.hang=true');
    const unavailable = await e('window.mnrApi.impressao.estado()');
    assert(unavailable.ok);
    assert(unavailable.data.aviso.includes('Windows'));
    await m('__thermalTest.hang=false');
    await m(`__thermalTest.visible=true;__thermalTest.response='accepted'`);
    const payload = await e(
      `window.mnrApi.impressao.prever({vendaId:${r.many},segundaVia:true}).then(r=>r.ok?{ok:true,images:r.data.imagens.map(b=>Array.from(b)),text:r.data.texto}:r)`,
    );
    assert(payload.ok, JSON.stringify(payload));
    for (let n = 0; n < payload.images.length; n++)
      writeFileSync(join(dir, 'receipt-' + n + '.png'), Buffer.from(payload.images[n]));
    assert(payload.images.length > 1, 'Many items must render complete multiple preview segments');
    const sharp = require('sharp');
    let ink = false;
    for (const p of payload.images) {
      const { data } = await sharp(Buffer.from(p))
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      assert(
        data.some((v) => v < 200),
        'Every preview segment must contain text',
      );
      if (data.some((v) => v < 200)) ink = true;
    }
    assert(ink, 'Native receipt must not be all white');
    const jobs = await m('__thermalTest.jobs');
    assert(jobs.length > 0);
    for (const j of jobs) {
      assert.equal(j.options.deviceName, device);
      assert.equal(j.options.copies, 1);
      assert.notEqual(
        Object.hasOwn(j.options, 'pageSize'),
        Object.hasOwn(j.options, 'usePrinterDefaultPageSize'),
      );
      if (j.options.pageSize) {
        assert.equal(j.options.pageSize.width, 58000);
        assert(j.options.pageSize.height >= 30000);
      } else assert.equal(j.options.usePrinterDefaultPageSize, true);
      assert.equal(j.prefs.sandbox, true);
      assert.equal(j.prefs.contextIsolation, true);
      assert.equal(j.prefs.nodeIntegration, false);
      assert.equal(j.prefs.javascript, false);
      assert.equal(j.prefs.preload, false);
    }
    assert.equal(ctx.snapshot(), before);
    assert.equal(
      await m('__e.BrowserWindow.getAllWindows().length'),
      1,
      'Temporary print windows must be released',
    );
    // Real Electron loading/rendering, with only the external driver callback
    // intercepted. No native dialog or paper job is opened by this harness.
    const preferencesBeforeDiagnostic = (await e('window.mnrApi.impressao.estado()')).data
      .preferencias;
    const invalidDevice = await e(
      `window.mnrApi.impressao.testar({requisicaoId:crypto.randomUUID(),modo:'C',dispositivo:'unregistered-private-renderer-value'})`,
    );
    assert(invalidDevice.ok);
    assert.equal(invalidDevice.data.diagnostico.codigo, 'PRINTER_UNAVAILABLE');
    assert.equal(invalidDevice.data.diagnostico.tentativa.opcoes, null);
    assert(!JSON.stringify(invalidDevice).includes('unregistered-private-renderer-value'));
    for (const theme of ['dark', 'light']) {
      await go(ctx, 'configuracoes', `!!document.getElementById('printing-test-mode')`);
      await selectTheme(ctx, theme);
      await until(`!document.querySelector('#printing-device').closest('fieldset').disabled`);
      await button('Atualizar lista');
      await until(`document.getElementById('printing-device').options.length===2`);
      await e(`document.getElementById('printing-advanced').open=true`);
      for (const mode of ['A', 'B', 'C', 'D']) {
        await fill(ctx, 'printing-test-mode', mode);
        if (mode === 'D') {
          await e(
            `(()=>{const c=document.getElementById('printing-compared-defaults');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));})()`,
          );
        }
        await m(
          `__thermalTest.response=${JSON.stringify(mode === 'B' ? 'canceled' : mode === 'C' ? 'failed' : 'accepted')};__thermalTest.failureReason='Print job failed'`,
        );
        const count = await m('__thermalTest.jobs.length');
        await e(
          `(()=>{const b=document.querySelector('#printing-minimal-run button');b.click();b.click();})()`,
        );
        await until(
          `(()=>{const r=JSON.parse(document.getElementById('printing-technical-record')?.value||'[]').at(-1);return r?.modo===${JSON.stringify(mode)} && !!r.fim;})()`,
        );
        const attempt = await e(
          `JSON.parse(document.getElementById('printing-technical-record').value).at(-1)`,
        );
        assert(attempt.htmlCarregado && attempt.renderizacaoConcluida && attempt.printChamado);
        assert.equal(attempt.readyState, 'complete');
        assert.equal(attempt.carregandoAntesDeImprimir, false);
        assert.equal(attempt.timeout, false);
        assert.equal(attempt.filaWindows, 'NAO_VERIFICADA');
        assert.equal(
          attempt.callback.failureReason.texto,
          mode === 'B' ? 'Print job canceled' : mode === 'C' ? 'Print job failed' : '',
        );
        assert.equal(
          await m('__thermalTest.jobs.length'),
          count + 1,
          'Double click cannot send two jobs',
        );
        const job = await m('__thermalTest.jobs.at(-1)');
        assert.equal(job.title, 'MENARSS - TESTE ELECTRON');
        assert.deepEqual(job.options, attempt.opcoes);
        assert.equal(job.options.copies, 1);
        assert.equal(job.options.silent, mode === 'C' || mode === 'D');
        if (mode === 'A') assert(!Object.hasOwn(job.options, 'deviceName'));
        else assert.equal(job.options.deviceName, device);
        if (mode === 'D') assert.deepEqual(job.options.pageSize, { width: 58000, height: 100000 });
        else assert(!Object.hasOwn(job.options, 'pageSize'));
        if (mode === 'D') assert(!Object.hasOwn(job.options, 'usePrinterDefaultPageSize'));
        else assert.equal(job.options.usePrinterDefaultPageSize, true);
        diagnosticModes.push({ theme, ...attempt });
      }
      await capture('pos58-' + theme, '#printing-advanced');
    }
    assert.equal(ctx.snapshot(), before, 'Minimal printing must not change any business data');
    assert.deepEqual(
      (await e('window.mnrApi.impressao.estado()')).data.preferencias,
      preferencesBeforeDiagnostic,
    );
    assert.equal(await m('__e.BrowserWindow.getAllWindows().length'), 1);
    await m(`__thermalTest.response='accepted';delete __thermalTest.failureReason`);
    async function sell() {
      await go(ctx, 'produtos', `!!document.getElementById('produto-search')`);
      await go(ctx, 'vendas/nova', `!!document.getElementById('venda-produto-busca')`);
      await fill(ctx, 'venda-produto-busca', 'AJ-CICLO');
      await until(
        `Array.from(document.getElementById('venda-produto').options).some(p=>p.value==='${r.productId}')`,
      );
      await fill(ctx, 'venda-produto', String(r.productId));
      await fill(ctx, 'item-v-0', '1000,00');
      await fill(ctx, 'venda-motivo', 'Venda sintética para teste de impressão');
      await button('Adicionar pagamento');
      await fill(ctx, 'pagamento-forma-0', String(r.paymentId));
      await fill(ctx, 'pagamento-valor-0', '1000,00');
      await button('Salvar e revisar venda');
      await until(`!!document.querySelector('[aria-label="Revisão pronta"]')`);
      await button('Confirmar venda revisada');
      await until(`!!document.querySelector('mnr-confirm dialog[open]')`);
      await button('Confirmar');
      await until(
        `document.querySelector('mnr-venda-editor .feedback')?.innerText.includes('Venda confirmada.')`,
      );
      return await e(
        `window.mnrApi.vendas.listar({limite:200}).then(r=>r.data.itens.find(d=>d.numero===document.querySelector('.document-heading h2').innerText.trim()).id)`,
      );
    }
    // The default offer is not a modal or an automatic print.
    let state = await e('window.mnrApi.impressao.estado()');
    await e(
      `window.mnrApi.impressao.configurar({...${JSON.stringify(state.data.preferencias)},aposConfirmacao:'OFERECER'})`,
    );
    const count = await m('__thermalTest.jobs.length'),
      first = await sell();
    await until(`!!document.getElementById('thermal-offer')`);
    assert.equal(await m('__thermalTest.jobs.length'), count);
    await button('Dispensar impressão');
    state = await e('window.mnrApi.impressao.estado()');
    await e(
      `window.mnrApi.impressao.configurar({...${JSON.stringify(state.data.preferencias)},aposConfirmacao:'AUTOMATICA',dialogoWindows:false})`,
    );
    await m(`__thermalTest.response='failed'`);
    const second = await sell();
    await until(`document.getElementById('thermal-status')?.innerText.includes('falha')`);
    const confirmed = await e(`window.mnrApi.vendas.obter(${second})`);
    assert.equal(confirmed.data.estado, 'CONFIRMADO');
    const after = ctx.snapshot();
    await close();
    state = await e('window.mnrApi.impressao.estado()');
    await e(
      `window.mnrApi.impressao.configurar({...${JSON.stringify(state.data.preferencias)},aposConfirmacao:'OFERECER'})`,
    );
    await m(`__thermalTest.response='accepted'`);
    await button('Reimprimir comprovante');
    await until(`document.querySelectorAll('#thermal-preview-dialog img').length>0`);
    await button('Imprimir comprovante');
    await until(`document.getElementById('thermal-status')?.innerText.includes('Trabalho aceito')`);
    assert.equal(ctx.snapshot(), after, 'Print retry cannot confirm another sale');
    await close();
    await go(ctx, 'produtos', `!!document.getElementById('produto-search')`);
    const preferences = await e('window.mnrApi.impressao.estado().then(r=>r.data.preferencias)');
    const cashNumber = await e(
      `window.mnrApi.vendas.obter(${r.cash}).then(r=>r.ok?r.data.numero:null)`,
    );
    const creditNumber = await e(
      `window.mnrApi.vendas.obter(${r.partial}).then(r=>r.ok?r.data.numero:null)`,
    );
    assert(cashNumber && creditNumber);
    const result = {
      mode,
      shots,
      diagnosticShots,
      diagnosticModes,
      commercialPlans,
      layoutCases,
      strategyShots,
      manualExamples: {
        root: ctx.root,
        cash: {
          id: r.cash,
          numero: cashNumber,
          quantity: 1,
          unitCents: 10000,
          totalCents: 10000,
          receivedCents: 10000,
          balanceCents: 0,
        },
        credit: {
          id: r.partial,
          numero: creditNumber,
          quantity: 2,
          unitCents: 10000,
          totalCents: 20000,
          receivedCents: 5000,
          balanceCents: 15000,
        },
      },
      spoolSimulated: true,
      realHtmlRendering: true,
      zoom: 'webContents.setZoomFactor',
      physicalPrinterHomologated: false,
      firstSale: first,
      secondSale: second,
      preferences,
      receiptSegments: payload.images.length,
    };
    writeFileSync(join(dir, 'result.json'), JSON.stringify(result, null, 2));
    console.log('THERMAL_NATIVE_PREVIEW_SIMULATED_SPOOL_AND_OFFICIAL_SALE_OK', mode);
    return result;
  } finally {
    await restore(ctx);
  }
}
export async function thermalCheckpoint(ctx, state) {
  const r = await ctx.e('window.mnrApi.impressao.estado()');
  assert(r.ok);
  assert.deepEqual(r.data.preferencias, state.preferences);
  const old = JSON.parse(readFileSync(join('.cache/thermal', ctx.mode, 'result.json'), 'utf8'));
  old.preferencesSurvivedRestore = true;
  writeFileSync(join('.cache/thermal', ctx.mode, 'result.json'), JSON.stringify(old, null, 2));
  console.log('THERMAL_LOCAL_PREFERENCES_SURVIVED_RESTORE', ctx.mode);
  // Leave this synthetic profile ready for manual configuration with a real
  // printer. Never clear or replace an actual OS device selected by its owner.
  if (r.data.preferencias.dispositivo === device) {
    const cleaned = await ctx.e(
      `window.mnrApi.impressao.configurar({...${JSON.stringify(r.data.preferencias)},dispositivo:null,dialogoWindows:true,aposConfirmacao:'OFERECER'})`,
    );
    assert(cleaned.ok);
    old.syntheticPrinterClearedForManualUse = true;
    writeFileSync(join('.cache/thermal', ctx.mode, 'result.json'), JSON.stringify(old, null, 2));
  }
}
