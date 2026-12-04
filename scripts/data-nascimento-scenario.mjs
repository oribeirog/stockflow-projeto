import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { selectTheme } from './theme-scenario.mjs';
import { dateMaskScenario, dateFieldConsumersScenario } from './date-mask-scenario.mjs';

export async function nascimentoScenario(ctx) {
  const { e, m, until, click, call, mode } = ctx;
  const evidence = join('.cache/data-nascimento', mode);
  mkdirSync(evidence, { recursive: true });
  const fill = async (id, value) => {
    await e(
      `(()=>{const x=document.getElementById(${JSON.stringify(id)});x.value=${JSON.stringify(value)};x.dispatchEvent(new Event('input',{bubbles:true}));})()`,
    );
  };
  const records = [];
  for (const [path, singular] of [
    ['clientes', 'cliente'],
    ['fornecedores', 'fornecedor'],
  ]) {
    const read = (id) => e(`window.mnrApi.cadastros.${path}.obter(${id})`);
    for (const withDate of [false, true]) {
      await e(`location.hash='#/${path}/novo'`);
      await until(
        `!!document.getElementById('pessoa-dataNascimento')&&!document.querySelector('fieldset').disabled`,
      );
      assert.equal(
        await e(`document.querySelector('label[for="pessoa-dataNascimento"]').textContent`),
        'Data de nascimento',
      );
      assert.equal(await e(`document.getElementById('pessoa-dataNascimento').required`), false);
      await fill('pessoa-nome', `Ensaio E2 ${singular} ${withDate ? 'com data' : 'sem data'}`);
      if (withDate) {
        await dateMaskScenario(ctx, singular);
        for (const invalid of ['29/02/2023', '01/01/9999']) {
          await fill('pessoa-dataNascimento', invalid);
          await click(`Salvar ${singular}`);
          await until(
            `document.getElementById('pessoa-dataNascimento').getAttribute('aria-invalid')==='true'`,
          );
          assert.equal(await e('document.activeElement.id'), 'pessoa-dataNascimento');
        }
        await fill('pessoa-dataNascimento', '29/02/2000');
      }
      await click(`Salvar ${singular}`);
      await until(
        `location.hash.endsWith('/editar')&&!!document.querySelector('.feedback.success')&&!document.querySelector('fieldset').disabled`,
      );
      const id = await e(`Number(location.hash.split('/')[2])`);
      assert.equal((await read(id)).data.dataNascimento, withDate ? '2000-02-29' : null);
      records.push({ path, id, date: withDate ? '2000-02-29' : null });
      if (!withDate) continue;
      for (const [display, iso] of [
        ['31/12/1996', '1996-12-31'],
        ['', null],
        ['29/02/2000', '2000-02-29'],
      ]) {
        await fill(
          iso === '2000-02-29' ? 'pessoa-dataNascimento-calendar' : 'pessoa-dataNascimento',
          iso === '2000-02-29' ? iso : display,
        );
        await fill('pessoa-motivo', 'Ensaio isolado de edição da data');
        await click(`Salvar ${singular}`);
        await until(
          `!!document.querySelector('.feedback.success')&&!document.querySelector('fieldset').disabled`,
        );
        assert.equal((await read(id)).data.dataNascimento, iso);
      }
      for (const theme of ['dark', 'light']) {
        await selectTheme(ctx, theme);
        await e(`location.hash='#/${path}/${id}/editar'`);
        await until(`document.getElementById('pessoa-dataNascimento')?.value==='29/02/2000'`);
        await dateMaskScenario(ctx, singular, true);
        const baseUrl = (await e('location.href')).split('#')[0];
        for (const [width, height, zoom] of [
          [1366, 900, 1],
          [900, 700, 1.25],
          [640, 600, 1],
        ]) {
          await m(
            `(()=>{const w=__e.BrowserWindow.getAllWindows().find(w=>!w.isDestroyed()&&w.webContents.getURL().split('#')[0]===${JSON.stringify(baseUrl)});w.setContentSize(${width},${height});})()`,
          );
          await call('Emulation.setDeviceMetricsOverride', {
            width: Math.round(width / zoom),
            height: Math.round(height / zoom),
            deviceScaleFactor: zoom,
            mobile: false,
          });
          await e(
            `document.getElementById('pessoa-dataNascimento').scrollIntoView({block:'center'})`,
          );
          assert(
            await e(`document.documentElement.scrollWidth<=innerWidth+1`),
            `${path} ${theme} ${width} ${zoom}`,
          );
          assert(
            await e(
              `(()=>{const r=document.getElementById('pessoa-dataNascimento').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.width>80;})()`,
            ),
          );
          const pixels = await call('Page.captureScreenshot', { format: 'png' });
          writeFileSync(
            join(evidence, `${path}-${theme}-${width}.png`),
            Buffer.from(pixels.data, 'base64'),
          );
        }
      }
    }
    await e(`location.hash='#/${path}'`);
    await until(`!!document.querySelector('mnr-pessoas table')`);
    assert(
      !(await e(`document.querySelector('mnr-pessoas thead').textContent.includes('nascimento')`)),
    );
  }
  await call('Emulation.clearDeviceMetricsOverride');
  await dateFieldConsumersScenario(ctx);
  writeFileSync(
    join(evidence, 'result.json'),
    JSON.stringify(
      {
        mode,
        records,
        themes: ['light', 'dark'],
        widths: [1366, 900, 640],
        zooms: [1, 1.25],
        civilDates: true,
        cleared: true,
      },
      null,
      2,
    ),
  );
  console.log('DATA_NASCIMENTO_UI_OK', mode);
  return records;
}

export async function nascimentoCheckpoint({ e }, records) {
  for (const { path, id, date } of records) {
    const result = await e(`window.mnrApi.cadastros.${path}.obter(${id})`);
    assert(result.ok);
    assert.equal(result.data.dataNascimento, date);
  }
}
