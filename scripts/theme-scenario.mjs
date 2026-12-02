import assert from 'node:assert/strict';
import { visualScenario } from './visual-scenario.mjs';

export async function selectTheme({ e, until }, theme) {
  await e(`location.hash='#/configuracoes'`);
  await until(`!!document.getElementById('theme-${theme}')`);
  await e(`document.getElementById('theme-${theme}').click()`);
  await until(`document.documentElement.dataset.theme==='${theme}'`);
  assert.equal(await e(`localStorage.getItem('mnr-gestao.theme.v1')`), theme);
  assert.equal(await e(`getComputedStyle(document.documentElement).colorScheme`), theme);
  assert(await e(`document.getElementById('theme-${theme}').checked`));
}

export async function themeScenario(context) {
  const { e, until } = context;
  assert.equal(await e(`localStorage.getItem('mnr-gestao.theme.v1')`), null);
  assert.equal(await e(`document.documentElement.dataset.theme`), 'light');
  for (const theme of ['dark', 'light']) {
    await selectTheme(context, theme);
    await e('location.reload()');
    await until(`!!document.getElementById('theme-${theme}')`);
    assert.equal(await e('document.documentElement.dataset.theme'), theme);
    assert(await e(`document.getElementById('theme-${theme}').checked`));
    await visualScenario({
      ...context,
      stage: 'after',
      artifactRoot:
        (process.argv.includes('--menarss')
          ? '.cache/menarss/evidence/'
          : process.argv.includes('--estoque-centralizado')
            ? '.cache/estoque-centralizado/evidence/'
            : process.argv.includes('--card-produto')
              ? '.cache/card-produto-venda/evidence/'
              : process.argv.includes('--ajustes-finais')
                ? '.cache/ajustes-finais-20261202/evidence/'
                : process.argv.includes('--correcoes-operacionais')
                  ? '.cache/correcoes-operacionais/'
                  : '.cache/themes/') + theme,
    });
    await e(`location.hash='#/financeiro/parcelas'`);
    await until(`!!document.querySelector('.section-tabs a[aria-current=page]')`);
    assert.equal(
      await e(`document.querySelector('.section-tabs a[aria-current=page]').textContent.trim()`),
      'Contas a receber',
    );
    assert.equal(
      await e(`getComputedStyle(document.querySelector('.section-tabs a')).textDecorationLine`),
      'none',
    );
    await e(`document.querySelector('.section-tabs a[href*="reembolsos"]').click()`);
    await until(
      `document.querySelector('.section-tabs a[aria-current=page]')?.textContent.trim()==='Obrigações de reembolso'`,
    );
  }
  await selectTheme(context, 'dark');
  console.log('THEMES_DEFAULT_SWITCH_RELOAD_AND_VISUAL_OK', context.mode);
}
