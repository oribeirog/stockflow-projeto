import { mkdirSync, writeFileSync, existsSync, copyFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { pause } from './exportacoes-cdp.mjs';
import { geometryExpression } from './redesign-geometry.mjs';
import { typographyExpression } from './typography-audit.mjs';
import { operationalVisualScenario } from './operational-visual-scenario.mjs';

export async function visualScenario({
  e,
  m,
  call,
  until,
  mode,
  stage,
  productId,
  artifactRoot = '.cache/visual',
}) {
  assert(['before', 'after'].includes(stage));
  const folder = `${artifactRoot}/${stage}/${mode}`;
  mkdirSync(folder, { recursive: true });
  // Crop the operational scroll area, without scrolling hidden shell ancestors.
  const scrollContent = (selector) =>
    e(
      `(()=>{const target=document.querySelector(${JSON.stringify(selector)}),main=document.querySelector('main');if(!target||!main)return;window.scrollTo(0,0);document.querySelector('.shell').scrollTop=0;main.scrollTop+=target.getBoundingClientRect().top-main.getBoundingClientRect().top;})()`,
    );
  const previewShot = `.cache/ui/planilhas-${mode}-previa.png`;
  if (artifactRoot === '.cache/visual' && existsSync(previewShot))
    copyFileSync(previewShot, join(folder, 'planilhas-previa-1366x768-z1.png'));
  const pages = [
    ['dashboard', 'dashboard', 'mnr-dashboard'],
    ['produtos', 'produtos', 'mnr-perfumes'],
    ['produto-editor', `produtos/${productId}/editar`, 'mnr-perfume-editor'],
    ['vendas', 'vendas', 'mnr-vendas'],
    ['financeiro', 'financeiro/parcelas', 'mnr-financeiro-lista'],
    ['reembolsos', 'financeiro/reembolsos', 'mnr-financeiro-lista'],
    ['compras', 'compras', 'mnr-compras'],
    ['estoque', 'estoque', 'mnr-estoque'],
    ['estoque-detalhe', `estoque/${productId}`, 'mnr-estoque-detalhe'],
    ['relatorios', 'relatorios', 'mnr-relatorios'],
    ['backup', 'configuracoes/backup', 'mnr-backup'],
    ['configuracoes', 'configuracoes', 'mnr-settings'],
    ['clientes', 'clientes', 'mnr-pessoas'],
    ['fornecedores', 'fornecedores', 'mnr-pessoas'],
    ['cliente-editor', 'clientes/novo', 'mnr-pessoa-editor'],
    ['venda-editor', 'vendas/nova', 'mnr-venda-editor'],
    ['compra-editor', 'compras/nova', 'mnr-compra-editor'],
    ['formas-pagamento', 'configuracoes/formas-pagamento', 'mnr-formas-pagamento'],
  ];
  const documents = await e(
    `Promise.all([window.mnrApi.vendas.listar({}),window.mnrApi.compras.listar({}),window.mnrApi.financeiro.listarParcelas({}),window.mnrApi.financeiro.listarReembolsos({situacao:'TODAS'})]).then(([v,c,p,r])=>({sale:v.ok?v.data.itens.find(x=>x.estado==='CONFIRMADO')?.id:null,purchase:c.ok?c.data.itens.find(x=>x.estado==='CONFIRMADO')?.id:null,parcel:p.ok?p.data.itens[0]:null,refund:r.ok?(r.data.itens.find(x=>x.ativa)||r.data.itens[0]):null}))`,
  );
  assert(
    documents.sale && documents.purchase && documents.parcel,
    'Filled visual fixture must include commercial documents and a pending installment',
  );
  pages.push(
    ['venda-documento', `vendas/${documents.sale}`, 'mnr-venda-editor'],
    ['compra-documento', `compras/${documents.purchase}`, 'mnr-compra-editor'],
    ['parcela-detalhe', `financeiro/parcelas/${documents.parcel.id}`, 'mnr-financeiro-detalhe'],
    ['recebimento', `financeiro/vendas/${documents.parcel.vendaId}/receber`, 'mnr-recebimento'],
    ['compra-correcoes', `compras/${documents.purchase}/correcoes`, 'mnr-compra-correcoes'],
    ['devolucao-venda', `vendas/${documents.sale}/devolver`, 'mnr-correcao-venda'],
    ['devolucao-compra', `compras/${documents.purchase}/devolver`, 'mnr-correcao-compra'],
  );
  if (documents.refund)
    pages.push(
      [
        'reembolso-detalhe',
        `financeiro/reembolsos/${documents.refund.id}?vendaId=${documents.refund.vendaId}`,
        'mnr-financeiro-detalhe',
      ],
      [
        'reembolso-pagamento',
        `financeiro/reembolsos/${documents.refund.id}/pagar?vendaId=${documents.refund.vendaId}`,
        'mnr-operacao-financeira',
      ],
    );
  const records = [];
  const pageFilter = process.argv.find((arg) => arg.startsWith('--visual-page='))?.split('=')[1];
  const requestedPages = pageFilter?.split(',') ?? [];
  assert(
    !pageFilter ||
      (stage === 'after' &&
        requestedPages.every((page) => pages.some(([name]) => name === page)) &&
        new Set(requestedPages).size === requestedPages.length),
  );
  const windowId = await m(
    `__e.BrowserWindow.getAllWindows().find(w=>!w.isDestroyed()&&w.webContents.getURL().startsWith(${JSON.stringify(mode === 'http' ? 'http://127.0.0.1:4200' : 'mnr://app')})).id`,
  );
  for (const [name, route, selector] of pages.filter(
    ([name]) => !pageFilter || requestedPages.includes(name),
  )) {
    const routeStarted = performance.now();
    await e(`location.hash=${JSON.stringify('#/' + route)}`);
    await until(
      `location.hash===${JSON.stringify('#/' + route)}&&!!document.querySelector(${JSON.stringify(selector)})`,
    );
    const routeReadyMs = performance.now() - routeStarted;
    await pause(300);
    if (name === 'clientes' || name === 'fornecedores') {
      await e(
        `(()=>{const select=document.getElementById('pessoa-active');select.value='all';select.dispatchEvent(new Event('change',{bubbles:true}));})()`,
      );
      await until('!!document.querySelector("mnr-pessoas tbody tr")');
    }
    if (name === 'reembolsos' && documents.refund) {
      await e(
        `(()=>{const select=document.getElementById('financeiro-situacao');select.value='TODAS';select.dispatchEvent(new Event('change',{bubbles:true}));})()`,
      );
      await until('!!document.querySelector("mnr-financeiro-lista tbody tr")');
    }
    if (name === 'dashboard')
      await e(
        `[...document.querySelectorAll('mnr-dashboard-chart details:not([open]) summary')].forEach(summary=>summary.click())`,
      );
    const sizes =
      stage === 'before'
        ? [
            [1366, 768, 1],
            [640, 480, 2],
          ]
        : [
            ...[
              [1920, 1080],
              [1600, 900],
              [1366, 768],
              [1280, 720],
              [1024, 768],
              [1000, 700],
              [800, 600],
              [640, 480],
            ].flatMap(([w, h]) => [1, 1.25, 1.5, 2].map((z) => [w, h, z])),
          ];
    for (const [width, height, zoom] of sizes) {
      await m(`__e.BrowserWindow.fromId(${windowId}).setContentSize(${width},${height})`);
      await call('Emulation.setDeviceMetricsOverride', {
        width: Math.round(width / zoom),
        height: Math.round(height / zoom),
        deviceScaleFactor: zoom,
        mobile: false,
      });
      await e(`(()=>{window.scrollTo(0,0);document.querySelector('main').scrollTo(0,0);})()`);
      await pause(25);
      const state = await e(
        `(()=>{const main=document.querySelector('main');return {globalOverflow:document.documentElement.scrollWidth>innerWidth+1,mainOverflow:main.scrollWidth>main.clientWidth+1,mainHeight:main.clientHeight,unlabelled:[...main.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(x=>!x.labels?.length&&!x.getAttribute('aria-label')&&!x.getAttribute('aria-labelledby')&&!x.title).map(x=>x.id||x.outerHTML.slice(0,100)),active:document.querySelectorAll('#main-navigation [aria-current=page]').length};})()`,
      );
      state.brokenMoney = await e(
        `(()=>{const result=[];for(const cell of document.querySelectorAll('main table td')){const walker=document.createTreeWalker(cell,NodeFilter.SHOW_TEXT);let node;while((node=walker.nextNode())){const text=node.textContent.trim();if(!/^[−-]?R\\$\\s*\\d[\\d.,\\s]*$/.test(text))continue;const range=document.createRange();range.selectNodeContents(node);const lines=new Set([...range.getClientRects()].filter(r=>r.width&&r.height).map(r=>Math.round(r.top)));if(lines.size>1)result.push(text);}}return result;})()`,
      );
      const geometry = await e(geometryExpression);
      if (width === 1366 && (zoom === 1 || zoom === 1.25)) {
        state.typography = await e(typographyExpression);
        assert.deepEqual(state.typography.issues, [], `Typography ${name} ${zoom}`);
      }
      if (state.mainOverflow)
        state.overflowNodes = await e(
          `(()=>{const main=document.querySelector('main'),r=main.getBoundingClientRect();return [...main.querySelectorAll('*')].filter(el=>!el.closest('.table-wrap,.table-scroll')&&el.getBoundingClientRect().right>r.right+1).slice(0,25).map(el=>({tag:el.tagName,cls:el.className,text:el.textContent.slice(0,70),width:el.getBoundingClientRect().width,right:el.getBoundingClientRect().right,mainRight:r.right}));})()`,
        );
      state.geometry =
        zoom === 1 || (width === 1366 && zoom === 1.25) || (width === 640 && zoom === 2)
          ? geometry
          : {
              issues: geometry.issues,
              panels: geometry.panels.length,
              grids: geometry.grids.length,
              metrics: geometry.metrics.length,
            };
      let file;
      if (
        (width === 1366 && (zoom === 1 || zoom === 1.25)) ||
        (width === 1920 && zoom === 1) ||
        (width === 1600 && zoom === 1) ||
        (width === 640 && zoom === 2) ||
        state.globalOverflow ||
        state.mainOverflow ||
        state.brokenMoney.length ||
        geometry.issues.length
      ) {
        file = `${name}-${width}x${height}-z${zoom}.png`;
        const shot = await call('Page.captureScreenshot', { format: 'png' });
        writeFileSync(join(folder, file), Buffer.from(shot.data, 'base64'));
        if (name === 'produto-editor' && zoom === 1) {
          for (const [part, selector] of [
            ['classificacoes', 'mnr-reference-picker'],
            ['fotografia', 'mnr-photo-editor'],
          ]) {
            await scrollContent(selector);
            const sectionShot = await call('Page.captureScreenshot', { format: 'png' });
            writeFileSync(
              join(folder, `produto-${part}-${width}x${height}-z${zoom}.png`),
              Buffer.from(sectionShot.data, 'base64'),
            );
          }
        }
        if (name === 'dashboard' || name === 'financeiro' || name === 'reembolsos') {
          const target = name === 'dashboard' ? '.metrics' : '.table-wrap';
          await scrollContent(target);
          const sectionShot = await call('Page.captureScreenshot', { format: 'png' });
          const section = name === 'dashboard' ? 'indicadores' : 'resultados';
          writeFileSync(
            join(folder, `${name}-${section}-${width}x${height}-z${zoom}.png`),
            Buffer.from(sectionShot.data, 'base64'),
          );
        }
        if (
          (width === 1366 || width === 1920) &&
          (zoom === 1 || zoom === 1.25) &&
          ['produtos', 'estoque', 'vendas', 'compras', 'clientes', 'fornecedores'].includes(name)
        ) {
          await scrollContent('mnr-panel[data-panel-kind="results"]');
          const tableShot = await call('Page.captureScreenshot', { format: 'png' });
          writeFileSync(
            join(folder, `${name}-resultados-${width}x${height}-z${zoom}.png`),
            Buffer.from(tableShot.data, 'base64'),
          );
          if (name === 'produtos' && width === 1366 && process.argv.includes('--menarss')) {
            await e(
              `(()=>{const table=document.querySelector('mnr-perfumes .table-wrap');table.scrollLeft=table.scrollWidth;})()`,
            );
            const actionsShot = await call('Page.captureScreenshot', { format: 'png' });
            writeFileSync(
              join(folder, `produtos-acoes-${width}x${height}-z${zoom}.png`),
              Buffer.from(actionsShot.data, 'base64'),
            );
            await e(`document.querySelector('mnr-perfumes .table-wrap').scrollLeft=0`);
          }
        }
        if (name === 'dashboard') {
          await scrollContent('mnr-dashboard-chart');
          const chartShot = await call('Page.captureScreenshot', { format: 'png' });
          writeFileSync(
            join(folder, `dashboard-graficos-${width}x${height}-z${zoom}.png`),
            Buffer.from(chartShot.data, 'base64'),
          );
          await scrollContent('mnr-dashboard-chart .table-scroll');
          const dataShot = await call('Page.captureScreenshot', { format: 'png' });
          writeFileSync(
            join(folder, `dashboard-dados-${width}x${height}-z${zoom}.png`),
            Buffer.from(dataShot.data, 'base64'),
          );
          await scrollContent('mnr-dashboard .rankings');
          const rankings = await call('Page.captureScreenshot', { format: 'png' });
          writeFileSync(
            join(folder, `01-dashboard-rankings-${width}x${height}-z${zoom}.png`),
            Buffer.from(rankings.data, 'base64'),
          );
        }
        if (
          (width === 1366 || width === 1920) &&
          (zoom === 1 || zoom === 1.25) &&
          ['venda-documento', 'devolucao-venda', 'compra-documento'].includes(name)
        ) {
          await scrollContent('.table-wrap');
          const shot = await call('Page.captureScreenshot', { format: 'png' });
          writeFileSync(
            join(folder, `${name}-itens-${width}x${height}-z${zoom}.png`),
            Buffer.from(shot.data, 'base64'),
          );
        }
      }
      records.push({ page: name, route, width, height, zoom, routeReadyMs, ...state, file });
      if (stage === 'after') {
        assert.equal(state.globalOverflow, false, JSON.stringify(records.at(-1)));
        assert.equal(state.mainOverflow, false, JSON.stringify(records.at(-1)));
        assert(state.mainHeight >= 64, JSON.stringify(records.at(-1)));
        assert.equal(state.active, 1);
        assert.deepEqual(state.unlabelled, [], JSON.stringify(records.at(-1)));
        assert.deepEqual(state.brokenMoney, [], JSON.stringify(records.at(-1)));
        assert.deepEqual(geometry.issues, [], JSON.stringify(records.at(-1)));
      }
    }
  }
  await call('Emulation.setDeviceMetricsOverride', {
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await m(`__e.BrowserWindow.fromId(${windowId}).setContentSize(1366,768)`);
  if (!process.argv.includes('--estoque-centralizado') && !process.argv.includes('--menarss'))
    await operationalVisualScenario({ e, m, windowId, call, until, folder, productId });
  let output = { stage, mode, records, ...(pageFilter ? { scope: requestedPages } : {}) };
  if (pageFilter && existsSync(join(folder, 'index.json'))) {
    const previous = JSON.parse(readFileSync(join(folder, 'index.json'), 'utf8'));
    assert.equal(previous.mode, mode);
    assert.equal(previous.stage, stage);
    assert(
      previous.records.length === 864 ||
        previous.records.every((r) => requestedPages.includes(r.page)),
    );
    const preserved = previous.records.filter((r) => !requestedPages.includes(r.page));
    assert.equal(
      preserved.length,
      previous.records.length === 864 ? 864 - requestedPages.length * 32 : 0,
    );
    assert.equal(records.length, requestedPages.length * 32);
    output = {
      stage,
      mode,
      records: [...preserved, ...records],
      refreshes: [
        ...(previous.refreshes || []),
        { page: pageFilter, at: new Date().toISOString(), checkedLayouts: records.length },
      ],
    };
  }
  writeFileSync(join(folder, 'index.json'), JSON.stringify(output, null, 2));
  console.log('VISUAL_AUDIT_OK', stage, mode, records.length);
}

export async function visualDialog({ e, m, call, mode, stage, artifactRoot = '.cache/visual' }) {
  const folder = `${artifactRoot}/${stage}/${mode}`;
  const windowId = await m(
    `__e.BrowserWindow.getAllWindows().find(w=>!w.isDestroyed()&&w.webContents.getURL().startsWith(${JSON.stringify(mode === 'http' ? 'http://127.0.0.1:4200' : 'mnr://app')})).id`,
  );
  const records = [];
  for (const [width, height, zoom] of [
    [1366, 768, 1],
    [1000, 700, 1.25],
    [640, 480, 1.5],
    [640, 480, 2],
  ]) {
    await m(`__e.BrowserWindow.fromId(${windowId}).setContentSize(${width},${height})`);
    await call('Emulation.setDeviceMetricsOverride', {
      width: Math.round(width / zoom),
      height: Math.round(height / zoom),
      deviceScaleFactor: zoom,
      mobile: false,
    });
    await pause(30);
    const state = await e(
      `(()=>{const d=document.querySelector('dialog[open]');const buttons=[...d.querySelectorAll('button')];d.querySelector('h2').focus();buttons.at(-1).focus();const r=d.getBoundingClientRect(),b=buttons.at(-1).getBoundingClientRect();return {within:r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1,confirmReachable:b.top>=0&&b.bottom<=innerHeight+1,label:!!d.getAttribute('aria-labelledby'),focusInDialog:d.contains(document.activeElement),dialogRect:{top:r.top,bottom:r.bottom},buttonRect:{top:b.top,bottom:b.bottom}};})()`,
    );
    records.push({ width, height, zoom, ...state });
    writeFileSync(join(folder, 'dialog.json'), JSON.stringify(records, null, 2));
    const shot = await call('Page.captureScreenshot', { format: 'png' });
    writeFileSync(
      join(folder, `restauracao-dialog-${width}x${height}-z${zoom}.png`),
      Buffer.from(shot.data, 'base64'),
    );
    if (stage === 'after') {
      assert(state.within, JSON.stringify(records.at(-1)));
      assert(state.confirmReachable, JSON.stringify(records.at(-1)));
      assert(state.label);
      assert(state.focusInDialog);
    }
  }
  writeFileSync(join(folder, 'dialog.json'), JSON.stringify(records, null, 2));
  await call('Emulation.setDeviceMetricsOverride', {
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await m(`__e.BrowserWindow.fromId(${windowId}).setContentSize(1366,768)`);
}
