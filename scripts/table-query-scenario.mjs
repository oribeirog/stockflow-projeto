import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { selectTheme } from './theme-scenario.mjs';
import { pause } from './exportacoes-cdp.mjs';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
const require = createRequire(import.meta.url);
export function seedTableQueryExamples(f) {
  const { createCommercialService } = require('../dist/electron/services/comercial');
  const service = createCommercialService(f.db, 'test');
  const client = f.db.prepare('SELECT id FROM clientes ORDER BY id LIMIT 1').get()?.id;
  const supplier = f.db.prepare('SELECT id FROM fornecedores ORDER BY id LIMIT 1').get()?.id;
  for (let i = 0; i < 31; i++)
    for (const tipo of ['VENDA', 'COMPRA'])
      service.salvarRascunho({
        operacaoId: randomUUID(),
        motivo: 'Fixture E1 isolada: paginação e datas',
        dados: {
          tipo,
          clienteId: tipo === 'VENDA' && i % 2 ? client : undefined,
          fornecedorId: tipo === 'COMPRA' ? supplier : undefined,
          modalidadeVenda: tipo === 'VENDA' ? (i % 2 ? 'A_PRAZO' : 'A_VISTA') : undefined,
          dataComercial: '2026-11-' + String(((i * 7) % 28) + 1).padStart(2, '0'),
          itens: [
            {
              produtoId: f.cycle.manual.id,
              quantidade: 1,
              valorUnitarioCentavos: 10000 + i * 1000,
            },
          ],
        },
      });
}

export async function tableQueryScenario(ctx) {
  const { e, until, call, mode } = ctx;
  const dir = join('.cache/table-query', mode);
  mkdirSync(dir, { recursive: true });
  const before = ctx.snapshot(),
    evidence = [];
  let host = '';
  await selectTheme(ctx, 'dark');
  await selectTheme(ctx, 'light');
  const scoped = (s) => host + ' ' + s;
  async function settled() {
    await until(
      `!!document.querySelector(${JSON.stringify(scoped('th[mnrColumn]'))})&&!document.querySelector('main')?.innerText.includes('Carregando')`,
    );
    await pause(60);
  }
  async function route(path, selector) {
    host = selector;
    await e(`location.hash=${JSON.stringify('#/' + path)}`);
    await settled();
  }
  async function sort(index) {
    await e(
      `document.querySelectorAll(${JSON.stringify(scoped('th[mnrColumn] .column-sort'))})[${index}].click()`,
    );
    await settled();
  }
  async function reset() {
    await e(`document.querySelector(${JSON.stringify(scoped('mnr-table-tools button'))}).click()`);
    await settled();
  }
  async function filter(index, values) {
    await e(
      `document.querySelectorAll(${JSON.stringify(scoped('th[mnrColumn] .column-filter'))})[${index}].click()`,
    );
    await until("!!document.querySelector('dialog[open]')");
    for (const [name, value] of Object.entries(values))
      await e(
        `(()=>{const el=document.querySelector('dialog[open] [name=${name}]');el.value=${JSON.stringify(value)};el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));})()`,
      );
    await e("document.querySelector('dialog[open] .apply').click()");
    await settled();
  }
  async function shot(name) {
    if (
      !(await e('document.documentElement.scrollWidth<=document.documentElement.clientWidth+1'))
    ) {
      const diagnostic = await e(
        `({width:innerWidth,root:document.documentElement.scrollWidth,main:document.querySelector('main').getBoundingClientRect().toJSON(),tools:[...document.querySelectorAll('mnr-table-tools,.panel-body,.table-wrap')].map(el=>({tag:el.tagName,cls:el.className,rect:el.getBoundingClientRect().toJSON(),scroll:el.scrollWidth}))})`,
      );
      diagnostic.outside = await e(
        `Array.from(document.querySelectorAll('body *')).filter(el=>!el.closest('.table-wrap')&&el.getBoundingClientRect().right>innerWidth+1).map(el=>({tag:el.tagName,cls:el.className,text:el.textContent.slice(0,70),rect:el.getBoundingClientRect().toJSON(),overflow:getComputedStyle(el).overflow})).slice(0,30)`,
      );
      writeFileSync(join(dir, 'overflow.json'), JSON.stringify(diagnostic, null, 2));
      const fail = await call('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(dir, 'overflow.png'), Buffer.from(fail.data, 'base64'));
    }
    assert(
      await e('document.documentElement.scrollWidth<=document.documentElement.clientWidth+1'),
      'Global overflow ' + name,
    );
    const geometry = await e(
      `(()=>{const table=document.querySelector(${JSON.stringify(scoped('table'))});const th=[...table.querySelectorAll('thead th')].map(c=>{const r=c.getBoundingClientRect();return {x:r.x,width:r.width}});return [...table.querySelectorAll('tbody tr')].slice(0,10).map(r=>[...r.cells].map((c,i)=>{const b=c.getBoundingClientRect();return {left:Math.abs(b.x-th[i].x),width:Math.abs(b.width-th[i].width)};}));})()`,
    );
    assert(
      geometry.flat().every((c) => c.left < 1 && c.width < 1),
      'Header/cell geometry ' + name,
    );
    const rows = await e(
      `Array.from(document.querySelectorAll(${JSON.stringify(scoped('tbody tr'))})).map(r=>Array.from(r.cells).map(c=>c.innerText.trim()))`,
    );
    if (/-(vendas-data-(asc|desc)|compras-data|financeiro-data)$/.test(name)) {
      const column = name.includes('financeiro') ? 2 : 1;
      const dates = rows.map((r) => {
        assert(/^\d{2}\/\d{2}\/\d{4}$/.test(r[column]));
        return r[column].split('/').reverse().join('-');
      });
      if (!name.includes('financeiro')) assert(dates.length > 1);
      const expected = [...dates].sort();
      if (!name.endsWith('-asc')) expected.reverse();
      assert.deepEqual(dates, expected, 'Rendered chronology ' + name);
    }
    if (name.endsWith('-estoque-saldo-desc')) {
      const values = rows.map((r) => Number(r[3].replace(/\D/g, '')));
      assert(
        values.every((v, i) => !i || values[i - 1] >= v),
        'Rendered numeric balances',
      );
    }
    const png = await call('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(dir, name + '.png'), Buffer.from(png.data, 'base64'));
    evidence.push({
      name,
      geometry,
      rows,
      viewport: await e('({width:innerWidth,height:innerHeight})'),
      theme: await e('document.documentElement.dataset.theme'),
    });
  }
  // Regression: the narrow product unit header must retain separate controls at notebook zoom.
  const headerEvidence = [];
  for (const theme of ['light', 'dark']) {
    await selectTheme(ctx, theme);
    for (const [width, height] of [
      [1366, 768],
      [1920, 1080],
    ]) {
      for (const zoom of [1, 1.25]) {
        await call('Emulation.setDeviceMetricsOverride', {
          width: Math.round(width / zoom),
          height: Math.round(height / zoom),
          deviceScaleFactor: zoom,
          mobile: false,
        });
        await route('produtos', 'mnr-perfumes');
        const header = await e(`(()=>{
          const h=document.querySelector('mnr-perfumes th[data-column="unidade"]');
          const sort=h.querySelector('.column-sort'),filter=h.querySelector('.column-filter');
          const range=document.createRange();range.selectNodeContents(sort);
          const text=range.getBoundingClientRect(),s=sort.getBoundingClientRect(),f=filter.getBoundingClientRect(),cell=h.getBoundingClientRect();
          return {cell:cell.toJSON(),sort:s.toJSON(),filter:f.toJSON(),text:text.toJSON(),centerError:Math.abs((s.left+f.right-cell.left-cell.right)/2)};
        })()`);
        assert(header.centerError <= 2, JSON.stringify(header));
        assert(header.text.right <= header.sort.right + 1, JSON.stringify(header));
        assert(header.text.right <= header.filter.left + 1, JSON.stringify(header));
        assert(
          header.sort.left >= header.cell.left && header.filter.right <= header.cell.right,
          JSON.stringify(header),
        );
        await e(`(()=>{
          const h=document.querySelector('mnr-perfumes th[data-column="unidade"]'),main=document.querySelector('main');
          main.scrollTop+=h.getBoundingClientRect().top-main.getBoundingClientRect().top-12;
        })()`);
        const file = `produtos-unidade-${theme}-${width}-z${zoom}.png`;
        const png = await call('Page.captureScreenshot', { format: 'png' });
        writeFileSync(join(dir, file), Buffer.from(png.data, 'base64'));
        headerEvidence.push({ theme, width, height, zoom, file, ...header });
      }
    }
  }
  writeFileSync(join(dir, 'product-header.json'), JSON.stringify(headerEvidence, null, 2));
  console.log('PRODUCT_UNIT_HEADER_ZOOM_OK', mode, headerEvidence.length);
  for (const [width, height] of [
    [1366, 768],
    [1920, 1080],
  ]) {
    await call('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await selectTheme(ctx, 'light');
    await route('vendas', 'mnr-vendas');
    assert.equal(
      await e(`document.querySelectorAll('mnr-vendas th')[1].getAttribute('aria-sort')`),
      'descending',
    );
    await shot(width + '-vendas-data-desc');
    await sort(1);
    assert.equal(
      await e(`document.querySelectorAll('mnr-vendas th')[1].getAttribute('aria-sort')`),
      'ascending',
    );
    await shot(width + '-vendas-data-asc');
    await filter(4, { option: 'A_PRAZO' });
    assert(
      (
        await e(
          `Array.from(document.querySelectorAll('mnr-vendas tbody tr')).map(r=>r.cells[4].innerText)`,
        )
      ).every((t) => t.includes('A prazo')),
    );
    await shot(width + '-vendas-modalidade');
    await filter(5, { min: '0', max: '999999,99' });
    await shot(width + '-vendas-filtros-combinados');
    assert.equal(
      await e('document.querySelectorAll("mnr-vendas .column-filter.active").length'),
      2,
    );
    await reset();
    assert.equal(
      await e('document.querySelectorAll("mnr-vendas .column-filter.active").length'),
      0,
    );
    // Individual cleanup leaves the other filter untouched.
    await filter(4, { option: 'A_PRAZO' });
    await filter(5, { min: '0' });
    await e(
      `Array.from(document.querySelectorAll('mnr-vendas mnr-table-tools button')).find(b=>b.getAttribute('aria-label')==='Limpar filtro de Modalidade').click()`,
    );
    await settled();
    assert.equal(
      await e('document.querySelectorAll("mnr-vendas .column-filter.active").length'),
      1,
    );
    await route('produtos', 'mnr-perfumes');
    await sort(0);
    await shot(width + '-produtos-nome');
    await e("document.querySelectorAll('mnr-perfumes .column-filter')[1].click()");
    await until("document.querySelector('dialog[open] select')?.options.length>1");
    const firstProduct = await e('window.mnrApi.cadastros.produtos.listar({ativo:true,limite:1})');
    assert(firstProduct.ok && firstProduct.data.length);
    const brand = String(firstProduct.data[0].marcaId);
    await e('document.querySelector("dialog[open]").close()');
    await filter(1, { option: brand });
    await shot(width + '-produtos-marca');
    await route('estoque', 'mnr-estoque');
    await sort(3);
    await sort(3);
    await shot(width + '-estoque-saldo-desc');
    await route('financeiro/parcelas', 'mnr-financeiro-lista');
    assert.equal(
      await e('document.querySelectorAll("mnr-financeiro-lista th")[2].getAttribute("aria-sort")'),
      'descending',
    );
    await shot(width + '-financeiro-data');
    await route('financeiro/reembolsos', 'mnr-financeiro-lista');
    await shot(width + '-financeiro-reembolsos');
    await route('compras', 'mnr-compras');
    assert.equal(
      await e('document.querySelectorAll("mnr-compras th")[1].getAttribute("aria-sort")'),
      'descending',
    );
    await shot(width + '-compras-data');
    const sale = (await e("window.mnrApi.vendas.listar({estado:'CONFIRMADO',limite:1})")).data
      .itens[0];
    await route('financeiro/vendas/' + sale.id, 'mnr-financeiro-detalhe');
    await e(
      "document.querySelector('mnr-financeiro-detalhe th[mnrColumn]').scrollIntoView({block:'center'})",
    );
    await sort(3);
    await shot(width + '-financeiro-historico');
    const product = (await e('window.mnrApi.cadastros.produtos.listar({ativo:true,limite:1})'))
      .data[0];
    await route('estoque/' + product.id, 'mnr-estoque-detalhe');
    await e(
      "document.querySelector('mnr-estoque-detalhe th[mnrColumn]').scrollIntoView({block:'center'})",
    );
    await sort(3);
    await shot(width + '-estoque-historico');
    for (const theme of ['light', 'dark']) {
      await selectTheme(ctx, theme);
      await route('vendas', 'mnr-vendas');
      await e("document.querySelectorAll('mnr-vendas .column-filter')[1].focus()");
      await call('Input.dispatchKeyEvent', {
        type: 'keyDown',
        key: 'Enter',
        code: 'Enter',
        windowsVirtualKeyCode: 13,
        text: '\r',
      });
      await call('Input.dispatchKeyEvent', {
        type: 'keyUp',
        key: 'Enter',
        code: 'Enter',
        windowsVirtualKeyCode: 13,
      });
      await until("!!document.querySelector('dialog[open]')");
      await shot(width + '-filtro-' + theme);
      await call('Input.dispatchKeyEvent', {
        type: 'keyDown',
        key: 'Escape',
        code: 'Escape',
        windowsVirtualKeyCode: 27,
      });
      await call('Input.dispatchKeyEvent', {
        type: 'keyUp',
        key: 'Escape',
        code: 'Escape',
        windowsVirtualKeyCode: 27,
      });
      await until("!document.querySelector('dialog[open]')");
      assert(await e('document.activeElement.classList.contains("column-filter")'));
    }
  }
  await call('Emulation.clearDeviceMetricsOverride');
  await selectTheme(ctx, 'light');
  assert.equal(ctx.snapshot(), before);
  writeFileSync(
    join(dir, 'results.json'),
    JSON.stringify({ mode, readOnly: true, realIpc: true, evidence }, null, 2),
  );
  console.log('TABLE_QUERY_REAL_UI_OK', mode, evidence.length);
}
