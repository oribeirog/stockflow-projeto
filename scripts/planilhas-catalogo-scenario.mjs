// External harness only. Native dialogs are controlled after verifying the isolated root.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url),
  ExcelJS = require('exceljs');
const { snapshot } = require('../tests/helpers/financeiro-consulta-fixture.cjs');
const { gerarCsv } = require('../dist/electron/services/planilhas-catalogo/formato');
export async function planilhasScenario({ e, m, until, click, key, call, db, outputs, mode }) {
  const windowUrl =
    mode === 'http' || mode === 'dev-supervisor' ? 'http://127.0.0.1:4200' : 'mnr://app';
  const api = 'window.mnrApi.planilhasCatalogo',
    start = snapshot(db),
    model = join(outputs, 'modelo-catalogo.xlsx'),
    filled = join(outputs, 'preenchida.xlsx'),
    exported = join(outputs, 'catalogo-completo.xlsx'),
    changed = join(outputs, 'alterada.xlsx'),
    csv = join(outputs, 'catalogo-completo.csv');
  await e(`location.hash='#/produtos'`);
  await until(
    `Array.from(document.querySelectorAll('button')).some(b=>b.textContent.trim()==='Baixar modelo XLSX')`,
  );
  await m(`__save.push(${JSON.stringify(model)})`);
  await click('Baixar modelo XLSX');
  await until(
    `document.getElementById('catalogo-planilha-mensagem')?.textContent.includes('Modelo salvo')`,
  );
  assert.equal(snapshot(db), start);
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(readFileSync(model));
  const sheet = book.getWorksheet('Produtos');
  function verifyLists(workbook) {
    const sheet = workbook.getWorksheet('Produtos');
    for (const [column, name] of [
      ['G', 'MNR_Categorias'],
      ['H', 'MNR_Marcas'],
    ]) {
      assert(workbook.definedNames.getRanges(name).ranges.length);
      for (const line of [3, 2500, 5002]) {
        const validation = sheet.getCell(`${column}${line}`).dataValidation;
        assert.equal(validation.type, 'list');
        assert.equal(Boolean(validation.showErrorMessage), false);
        assert.deepEqual(validation.formulae, [name]);
      }
    }
  }
  verifyLists(book);
  for (let i = 0; i < 5; i++)
    sheet.getRow(i + 3).values = [
      '',
      '',
      'PLAN-000' + i,
      '00000000000' + i,
      i === 4 ? '=Nome literal' : 'Produto planilha ' + i,
      'Descrição; acentuada "cor"\nsegunda linha',
      'Categoria planilha',
      'Marca planilha',
      ['UN', 'CX', 'PCT', 'KIT', 'PAR'][i],
      189.9,
      2,
      i === 4 ? 'INATIVO' : 'ATIVO',
    ];
  await book.xlsx.writeFile(filled);
  async function select(file) {
    await m(`__open.push(${JSON.stringify(file)})`);
    await click('Importar planilha');
    await until(`!!document.getElementById('catalogo-previa-resumo')`);
  }
  async function checked(id) {
    await e(`document.getElementById(${JSON.stringify(id)}).click()`);
  }
  async function confirm(text, lostReply = false) {
    await checked('catalogo-revisado');
    const expr = `Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()==='Confirmar importação')`;
    await e(`${expr}.focus()`);
    await key('Enter');
    await e(`${expr}?.click()`);
    let committed;
    if (lostReply) {
      await until(
        `document.getElementById('catalogo-planilha-mensagem')?.textContent.includes('resposta')&&Array.from(document.querySelectorAll('button')).some(b=>b.textContent.trim()==='Repetir mesma confirmação'&&!b.disabled)`,
      );
      committed = snapshot(db);
      await e(`location.hash='#/dashboard'`);
      await until(`location.hash==='#/produtos'`);
      await click('Repetir mesma confirmação');
    }
    await until(
      `document.getElementById('catalogo-planilha-mensagem')?.textContent.includes(${JSON.stringify(text)})`,
    );
    if (lostReply)
      assert.equal(snapshot(db), committed, 'Lost IPC reply must replay without further writes');
  }
  await select(filled);
  assert.equal(snapshot(db), start);
  assert(
    await e(`document.getElementById('catalogo-previa-resumo').textContent.includes('5 novos')`),
  );
  assert(
    await e(
      `Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()==='Confirmar importação').disabled`,
    ),
  );
  await checked('catalogo-confirmar-auxiliares');
  await confirm('5 novos');
  const products = db.prepare("SELECT * FROM produtos WHERE sku LIKE 'PLAN-%' ORDER BY sku").all();
  assert.equal(products.length, 5);
  assert.equal(products[0].codigo_barras, '000000000000');
  assert.equal(products[4].ativo, 0);
  const afterCreate = snapshot(db);
  await m(`__save.push(${JSON.stringify(exported)})`);
  await click('Exportar catálogo completo');
  await until(
    `document.getElementById('catalogo-planilha-mensagem')?.textContent.includes('Catálogo exportado')`,
  );
  assert.equal(snapshot(db), afterCreate);
  const out = new ExcelJS.Workbook();
  await out.xlsx.load(readFileSync(exported));
  verifyLists(out);
  const data = out.getWorksheet('Produtos');
  let actual = 0;
  data.eachRow((r, n) => {
    if (n > 2 && r.getCell(3).value) actual++;
  });
  assert.equal(actual, db.prepare('SELECT count(*) n FROM produtos').get().n);
  await select(exported);
  assert(
    await e(
      `document.getElementById('catalogo-previa-resumo').textContent.includes('0 atualizações')`,
    ),
  );
  await confirm('0 novos, 0 atualizados');
  assert.equal(snapshot(db), afterCreate);
  const balances = db.prepare('SELECT * FROM saldos_estoque ORDER BY produto_id').all(),
    history = db.prepare('SELECT * FROM itens_documento ORDER BY id').all();
  data.eachRow((r, n) => {
    if (n > 2 && ['PLAN-0000', 'PLAN-0001'].includes(r.getCell(3).value))
      r.getCell(10).value = 199.91;
    if (n > 2 && r.getCell(3).value === 'PLAN-0002')
      r.getCell(5).value = 'Nome revisado por planilha';
  });
  await out.xlsx.writeFile(changed);
  await select(changed);
  assert(
    await e(
      `document.getElementById('catalogo-previa-resumo').textContent.includes('3 atualizações')`,
    ),
  );
  await m(
    `(()=>{const ipc=__e.ipcMain,ch='catalogo-planilha:confirmar',original=ipc._invokeHandlers.get(ch);globalThis.__catalogReplyLost=true;ipc.removeHandler(ch);ipc.handle(ch,async(...args)=>{const r=await original(...args);if(r.ok&&__catalogReplyLost){__catalogReplyLost=false;throw Error('Injected catalog reply lost after commit');}return r;});})()`,
  );
  await e(
    `(()=>{window.scrollTo(0,0);const main=document.querySelector('main'),title=document.getElementById('catalogo-previa-titulo');main.scrollTop+=title.getBoundingClientRect().top-main.getBoundingClientRect().top-16;})()`,
  );
  const reviewShot = await call('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`.cache/ui/planilhas-${mode}-previa.png`, Buffer.from(reviewShot.data, 'base64'));
  if (process.argv.includes('--themes')) {
    const originalTheme = await e('document.documentElement.dataset.theme');
    for (const theme of ['light', 'dark']) {
      await e(`document.documentElement.dataset.theme='${theme}'`);
      const shot = await call('Page.captureScreenshot', { format: 'png' });
      const folder = `.cache/themes/${theme}/after/${mode}`;
      mkdirSync(folder, { recursive: true });
      writeFileSync(
        join(folder, 'planilhas-previa-1366x768-z1.png'),
        Buffer.from(shot.data, 'base64'),
      );
    }
    await e(`document.documentElement.dataset.theme=${JSON.stringify(originalTheme)}`);
  }
  await confirm('3 atualizados', true);
  assert.deepEqual(db.prepare('SELECT * FROM saldos_estoque ORDER BY produto_id').all(), balances);
  assert.deepEqual(db.prepare('SELECT * FROM itens_documento ORDER BY id').all(), history);
  assert.equal(
    db.prepare('SELECT preco_venda_centavos p FROM produtos WHERE sku=?').get('PLAN-0000').p,
    19991,
  );
  await e(
    `(()=>{document.getElementById('catalogo-formato').value='csv';document.getElementById('catalogo-formato').dispatchEvent(new Event('change',{bubbles:true}));})()`,
  );
  await m(`__save.push(${JSON.stringify(csv)})`);
  await click('Exportar catálogo completo');
  await until(
    `document.getElementById('catalogo-planilha-mensagem')?.textContent.includes('Catálogo exportado')`,
  );
  const stable = snapshot(db);
  await select(csv);
  await confirm('0 novos, 0 atualizados');
  assert.equal(snapshot(db), stable);
  const bad = join(outputs, 'duplicados.csv'),
    row = [
      '',
      '',
      'DUP',
      '',
      'Nome',
      '',
      'Nova categoria',
      'Nova marca',
      'UN',
      '10.00',
      0,
      'ATIVO',
    ];
  writeFileSync(bad, gerarCsv([row, row]));
  await select(bad);
  assert(
    await e(
      `document.getElementById('catalogo-previa-resumo').textContent.includes('2 com erros')`,
    ),
  );
  assert.equal(snapshot(db), stable);
  await checked('catalogo-apenas-erros');
  assert(
    await e(
      `Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()==='Confirmar importação').disabled`,
    ),
  );
  await click('Cancelar importação');
  assert.equal(snapshot(db), stable);
  await select(csv);
  const prior = products[0];
  const existing = await e(`window.mnrApi.cadastros.produtos.obter(${prior.id})`);
  assert(existing.ok);
  const p = existing.data;
  const payload = {
    operacaoId: crypto.randomUUID(),
    motivo: 'Concorrência controlada do teste',
    dados: {
      id: p.id,
      sku: p.sku,
      codigoBarras: p.codigoBarras,
      nome: p.nome + ' concorrente',
      descricao: p.descricao,
      marcaId: p.marcaId,
      categoriaId: p.categoriaId,
      unidadeComercial: p.unidadeComercial,
      precoVendaCentavos: p.precoVendaCentavos,
      estoqueMinimo: p.estoqueMinimo,
      ativo: p.ativo,
    },
  };
  assert((await e(`window.mnrApi.cadastros.produtos.salvar(${JSON.stringify(payload)})`)).ok);
  const concurrent = snapshot(db);
  await checked('catalogo-revisado');
  await click('Confirmar importação');
  await until(
    `document.getElementById('catalogo-planilha-mensagem')?.textContent.includes('catálogo mudou')`,
  );
  assert.equal(snapshot(db), concurrent);
  await click('Cancelar importação');
  // A separate invalid-file failure must remain recoverable.
  const invalid = join(outputs, 'texto.xlsx');
  writeFileSync(invalid, 'arquivo inválido');
  await m(`__open.push(${JSON.stringify(invalid)})`);
  await click('Importar planilha');
  await until(
    `document.getElementById('catalogo-planilha-mensagem')?.textContent.includes('XLSX')`,
  );
  assert.equal(snapshot(db), concurrent);
  for (const [width, height] of [
    [1366, 768],
    [1000, 700],
    [640, 480],
  ])
    for (const zoom of [1, 1.25, 1.5]) {
      await m(
        `__e.BrowserWindow.getAllWindows().find(w=>!w.isDestroyed()&&w.webContents.getURL().startsWith(${JSON.stringify(windowUrl)})).setContentSize(${width},${height})`,
      );
      await call('Emulation.setDeviceMetricsOverride', {
        width: Math.round(width / zoom),
        height: Math.round(height / zoom),
        deviceScaleFactor: zoom,
        mobile: false,
      });
      await e(
        `(()=>{window.scrollTo(0,0);const main=document.querySelector('main'),target=document.querySelector('mnr-planilhas-catalogo button');main.scrollTop+=target.getBoundingClientRect().top-main.getBoundingClientRect().top-(main.clientHeight-target.clientHeight)/2;})()`,
      );
      assert(await e(`document.documentElement.scrollWidth<=innerWidth`));
      assert(
        await e(
          `(()=>{const r=document.querySelector('mnr-planilhas-catalogo button').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()`,
        ),
      );
      if (width === 640 || zoom === 1) {
        const shot = await call('Page.captureScreenshot', { format: 'png' });
        writeFileSync(
          `.cache/ui/planilhas-${mode}-${width}-${zoom}.png`,
          Buffer.from(shot.data, 'base64'),
        );
      }
    }
  await call('Emulation.setDeviceMetricsOverride', {
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    mobile: false,
  });
  console.log('PLANILHAS_CATALOGO_SCENARIO_OK', mode, actual);
  await m(
    `__e.BrowserWindow.getAllWindows().find(w=>!w.isDestroyed()&&w.webContents.getURL().startsWith(${JSON.stringify(windowUrl)})).setContentSize(1366,768)`,
  );
  return {
    products: 5,
    completeExport: actual,
    updatedPrices: 2,
    updatedNames: 1,
    noChangeXlsx: true,
    noChangeCsv: true,
    duplicateBlocked: true,
    staleBlocked: true,
    protectedBalances: true,
    protectedHistory: true,
    lostReplyReplay: true,
    layouts: 9,
    files: { model, filled, exported, changed, csv },
    productIds: products.map((p) => p.id),
  };
}
