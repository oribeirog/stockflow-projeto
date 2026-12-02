import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Only drives presentation in the isolated profile owned by the desktop harness.
// All commercial writes remain in the existing official integration scenarios.
export async function operationalVisualScenario({ e, m, windowId, call, until, folder }) {
  const records = [];
  const click = async (text) => {
    const expression = `[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}&&!b.disabled)`;
    await until(`!!(${expression})`);
    await e(`${expression}.click()`);
  };
  const shot = async (name, selector) => {
    await e(
      `(()=>{const main=document.querySelector('main'),el=document.querySelector(${JSON.stringify(selector)});window.scrollTo(0,0);document.querySelector('.shell').scrollTop=0;main.scrollTop+=el.getBoundingClientRect().top-main.getBoundingClientRect().top;})()`,
    );
    const image = await call('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(folder, name + '.png'), Buffer.from(image.data, 'base64'));
  };
  for (const kind of ['clientes', 'fornecedores']) {
    const id = await e(
      `window.mnrApi.cadastros.${kind}.listar(${process.argv.includes('--correcoes-operacionais') ? '{ativo:true}' : '{}'}).then(r=>r.ok?r.data[0]?.id:null)`,
    );
    assert(id, 'Filled fixture must include ' + kind);
    await e(`location.hash='#/${kind}/${id}/editar'`);
    await until(`!!document.querySelector('#pessoa-motivo')`);
    const geometry = await e(
      `(()=>{const footer=document.querySelector('.person-editor-footer'),field=footer.querySelector('fieldset'),actions=footer.querySelector('.person-editor-actions'),buttons=[...actions.querySelectorAll('button,a')];const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};return {field:rect(field),actions:rect(actions),buttons:buttons.map(rect)}})()`,
    );
    assert.equal(geometry.buttons.length, 3);
    assert(
      Math.max(...geometry.buttons.map((b) => b.height)) -
        Math.min(...geometry.buttons.map((b) => b.height)) <
        2,
    );
    assert(Math.abs(geometry.field.bottom - geometry.actions.bottom) < 2);
    await shot('09-' + kind + '-acoes', 'main .person-editor-footer');
    records.push({ kind, geometry });
  }
  await e(`location.hash='#/vendas/nova'`);
  await until(`!!document.querySelector('#venda-produto option[value]:not([value=""])')`);
  const productId = await e(
    `(()=>{const options=[...document.querySelector('#venda-produto').options];return (options.find(o=>o.textContent.includes('AJ-CICLO'))||options.find(o=>o.value)).value;})()`,
  );
  await e(
    `(()=>{const p=document.querySelector('#venda-produto');p.value='${productId}';p.dispatchEvent(new Event('change',{bubbles:true}));})()`,
  );
  await until(`!!document.querySelector('.sale-item-content mnr-photo')`);
  if (process.argv.includes('--card-produto')) {
    await until(`!!document.querySelector('.sale-item-card mnr-photo img')`);
    await shot('13-card-um-produto', '.sale-item-card');
  }
  const otherId = await e(
    `(()=>{const id='${productId}';return [...document.querySelector('#venda-produto').options].find(o=>o.value&&o.value!==id)?.value;})()`,
  );
  assert(otherId, 'Fixture must include a second product without a photo');
  await e(
    `(()=>{const p=document.querySelector('#venda-produto');p.value='${otherId}';p.dispatchEvent(new Event('change',{bubbles:true}));})()`,
  );
  await until(`document.querySelectorAll('.sale-item-card').length===2`);
  await until(`!!document.querySelector('.sale-item-card mnr-photo .placeholder')`);
  if (process.argv.includes('--correcoes-operacionais'))
    await until(`!!document.querySelector('.sale-item-card mnr-photo img')`);
  assert.equal(
    await e(`!!document.querySelector('#item-m-0')`),
    false,
    'Below-cost reason is absent from the product cards',
  );
  assert.equal(await e(`!!document.querySelector('#venda-forma-busca')`), false);
  await shot('12-item-venda-fotografia', '.sale-item-card');
  for (const [width, height, zoom] of [
    [1920, 1080, 1],
    [1366, 768, 1],
    [1366, 768, 1.25],
    [800, 600, 1],
    [640, 480, 1],
    [640, 480, 1.25],
    [640, 480, 2],
  ]) {
    await m(`__e.BrowserWindow.fromId(${windowId}).setContentSize(${width},${height})`);
    await call('Emulation.setDeviceMetricsOverride', {
      width: Math.round(width / zoom),
      height: Math.round(height / zoom),
      deviceScaleFactor: zoom,
      mobile: false,
    });
    const geometry = await e(
      `(()=>{const main=document.querySelector('main');return {globalOverflow:document.documentElement.scrollWidth>innerWidth,mainOverflow:main.scrollWidth>main.clientWidth+1,items:[...document.querySelectorAll('.sale-item-content')].map(card=>{const c=card.getBoundingClientRect();return [...card.querySelectorAll('input,select,mnr-photo')].map(el=>{const r=el.getBoundingClientRect();return {id:el.id||el.tagName,left:r.left,right:r.right,within:r.left>=c.left-1&&r.right<=c.right+1}})})}})()`,
    );
    assert.equal(geometry.globalOverflow, false, JSON.stringify({ width, height, zoom, geometry }));
    assert.equal(geometry.mainOverflow, false, JSON.stringify({ width, height, zoom, geometry }));
    assert(
      geometry.items.flat().every((c) => c.within),
      JSON.stringify({ width, height, zoom, geometry }),
    );
    if (process.argv.includes('--card-produto')) {
      const cards = await e(
        `(()=>{const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};return [...document.querySelectorAll('.sale-item-card')].map(card=>({legend:!!card.querySelector('legend'),photo:rect(card.querySelector('mnr-photo')),title:rect(card.querySelector('h3')),availability:rect(card.querySelector('.sale-item-availability')),controls:[...card.querySelector('.sale-item-fields').querySelectorAll('input,select,button')].map(rect)}))})()`,
      );
      for (const card of cards) {
        assert.equal(card.legend, false);
        assert.equal(card.controls.length, 5);
        if (zoom === 1 && width >= 1366) {
          assert(card.photo.x < card.title.x);
          assert(card.title.right <= card.availability.x);
          assert(
            Math.max(...card.controls.map((c) => c.bottom)) -
              Math.min(...card.controls.map((c) => c.bottom)) <
              2,
          );
          assert.equal(Math.round(card.photo.width), 128);
        }
      }
      records.push({ kind: 'approved-card-geometry', width, height, zoom, cards });
      await shot('13-card-produto-' + width + 'x' + height + '-z' + zoom, '.sale-item-card');
    }
    await shot('12-itens-preenchidos-' + width + 'x' + height + '-z' + zoom, '.sale-item-card');
    records.push({ kind: 'filled-sale-responsive', width, height, zoom, geometry });
  }
  await m(`__e.BrowserWindow.fromId(${windowId}).setContentSize(1366,768)`);
  await call('Emulation.setDeviceMetricsOverride', {
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    mobile: false,
  });
  const firstItem = await e(
    `({name:document.querySelector('.sale-item-card h3')?.textContent,quantity:document.querySelector('#item-q-0').value})`,
  );
  await click('Remover produto 2');
  await until(`document.querySelectorAll('.sale-item-card').length===1`);
  assert.deepEqual(
    await e(
      `({name:document.querySelector('.sale-item-card h3')?.textContent,quantity:document.querySelector('#item-q-0').value})`,
    ),
    firstItem,
  );
  await click('Adicionar pagamento');
  if (process.argv.includes('--correcoes-operacionais'))
    await until(
      `!![...document.querySelectorAll('#pagamento-forma-0 option')].find(o=>o.textContent.trim()==='Forma visual 28')`,
    );
  else await until(`document.querySelectorAll('#pagamento-forma-0 option').length>1`);
  await shot('11-pagamento-a-vista', '.payment-group');
  await click('Remover pagamento 1');
  const changeMode = async (value) =>
    e(
      `(()=>{const s=document.querySelector('#venda-modalidade');s.value='${value}';s.dispatchEvent(new Event('change',{bubbles:true}));})()`,
    );
  await changeMode('A_PRAZO');
  await until(`!!document.querySelector('#venda-entrada')`);
  assert.equal(await e(`!!document.querySelector('#gerenciar-formas')`), false);
  assert.equal(
    await e(
      `!![...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Adicionar parcela')`,
    ),
    true,
  );
  await shot('11-prazo-sem-entrada', '#venda-modalidade');
  await e(`document.querySelector('#venda-entrada').click()`);
  await until(`!!document.querySelector('.payment-group')`);
  assert.equal(
    await e(`document.querySelector('.payment-group h3').textContent.trim()`),
    'Pagamento da entrada inicial',
  );
  await shot('11-prazo-com-entrada', '#venda-modalidade');
  await click('Adicionar pagamento');
  await until(`!!document.querySelector('#pagamento-valor-0')`);
  await e(
    `(()=>{const v=document.querySelector('#pagamento-valor-0');v.value='1,00';v.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#venda-entrada').click();})()`,
  );
  await until(`!!document.querySelector('mnr-confirm dialog[open]')`);
  await shot('11-confirmacao-remover-entrada', 'mnr-confirm dialog');
  await click('Voltar');
  assert.equal(await e(`document.querySelector('#pagamento-valor-0').value`), '1,00');
  assert.equal(await e(`document.querySelector('#venda-entrada').checked`), true);
  await e(`document.querySelector('#venda-entrada').click()`);
  await until(`!!document.querySelector('mnr-confirm dialog[open]')`);
  await click('Confirmar');
  await until(`!document.querySelector('.payment-group')`);
  records.push({
    kind: 'payments',
    cash: true,
    creditWithoutEntry: true,
    creditWithEntry: true,
    reasonPreserved: true,
    photo: true,
  });
  await click('Voltar às vendas');
  await until(`!!document.querySelector('mnr-confirm dialog[open]')`);
  await click('Confirmar');
  await until(`!!document.querySelector('mnr-vendas')`);
  if (process.argv.includes('--correcoes-operacionais')) {
    await e(`location.hash='#/produtos'`);
    await until(`!!document.querySelector('#produto-search')`);
    await e(
      `(()=>{const s=document.querySelector('#produto-search');s.value='ZZZ-sem-produto-visual';s.dispatchEvent(new Event('input',{bubbles:true}));})()`,
    );
    await click('Pesquisar');
    await until(
      `document.querySelector('mnr-perfumes mnr-content-state h3')?.textContent==='Nenhum produto encontrado'`,
    );
    await shot('02-produtos-vazio', 'mnr-perfumes mnr-content-state');
    await e(
      `(()=>{const s=document.querySelector('#produto-search');s.value='';s.dispatchEvent(new Event('input',{bubbles:true}));})()`,
    );
    await click('Pesquisar');
    await until(`document.querySelectorAll('mnr-perfumes tbody tr').length===25`);
    await click('Próxima');
    await until(
      `document.querySelector('nav[aria-label="Páginas de produtos"]')?.textContent.includes('Página 2')`,
    );
    await shot('02-produtos-segunda-pagina', 'mnr-perfumes .table-wrap');
    await e(
      `(()=>{const s=document.querySelector('#produto-active');s.value='false';s.dispatchEvent(new Event('change',{bubbles:true}));})()`,
    );
    await until(`document.querySelector('mnr-perfumes tbody')?.textContent.includes('Inativo')`);
    await shot('02-produtos-inativos', 'mnr-perfumes .table-wrap');
    records.push({ kind: 'catalog', empty: true, many: true, pagination: true });
  }
  writeFileSync(join(folder, 'operational-flows.json'), JSON.stringify(records, null, 2));
  return records;
}
