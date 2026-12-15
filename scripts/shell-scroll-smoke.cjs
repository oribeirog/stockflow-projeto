// Focused real-Electron layout regression. Uses only a fresh synthetic profile.
const assert = require('node:assert/strict');
const { mkdirSync, mkdtempSync, writeFileSync } = require('node:fs');
const { basename, join, resolve } = require('node:path');

if (process.versions.electron) {
  const { app } = require('electron');
  app.on('browser-window-created', (_event, window) => {
    window.webContents.once('did-finish-load', () => {
      verify(window, app).then(
        () => app.quit(),
        (error) => {
          console.error(error);
          app.exit(1);
        },
      );
    });
  });
  require('../dist/electron/main/index.js');
} else {
  launch().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

async function launch() {
  const { spawn } = require('node:child_process');
  const { environment } = await import('./env.mjs');
  const { openDatabase } = require('../dist/electron/infrastructure/database');
  const { cycle } = require('../tests/helpers/consolidacao-fixture.cjs');
  mkdirSync('.local-data/test', { recursive: true });
  mkdirSync('.cache', { recursive: true });
  const profile = mkdtempSync(resolve('.local-data/test/ui-scroll-'));
  const evidence = mkdtempSync(resolve('.cache/shell-scroll-'));
  mkdirSync(join(profile, 'data'));
  const db = await openDatabase(join(profile, 'data'), 'test');
  try {
    // Rankings need real rows: an empty Dashboard does not reproduce the defect.
    const fixture = cycle(db);
    fixture.buy(30, 100);
    fixture.sell('cash');
  } finally {
    db.close();
  }
  writeFileSync(
    join(evidence, 'package.json'),
    JSON.stringify({
      name: 'menarss-scroll-test',
      version: '0.1.0',
      main: '../../scripts/shell-scroll-smoke.cjs',
    }),
  );
  console.log('SCROLL_EVIDENCE', evidence);
  const child = spawn(require('electron'), [evidence], {
    stdio: 'inherit',
    env: environment({
      MNR_DEV: '0',
      MNR_SMOKE: '0',
      MNR_UI_TEST_RUN: basename(profile),
      MNR_SCROLL_EVIDENCE: evidence,
    }),
  });
  const timer = setTimeout(() => {
    console.error('SCROLL_TIMEOUT', child.pid);
    child.kill();
  }, 90000);
  try {
    const code = await new Promise((resolveExit, reject) => {
      child.once('error', reject);
      child.once('exit', resolveExit);
    });
    assert.equal(code, 0, 'Focused Electron scroll test failed');
  } finally {
    clearTimeout(timer);
  }
}

async function verify(window, app) {
  assert.equal(app.getPath('userData'), resolve('.local-data/test', process.env.MNR_UI_TEST_RUN));
  const evidence = process.env.MNR_SCROLL_EVIDENCE;
  assert.ok(evidence.startsWith(resolve('.cache/shell-scroll-')));
  const web = window.webContents;
  web.setBackgroundThrottling(false);
  web.debugger.attach('1.3');
  // 1366x768 notebook screen, allowing for the native window frame.
  window.setSize(1366, 768);
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const evaluate = (expression) => web.executeJavaScript(expression);
  const settle = async () => {
    await pause(100);
    await evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))');
  };
  const until = async (expression) => {
    for (let n = 0; n < 100; n++) {
      if (await evaluate(expression)) return;
      await pause(50);
    }
    throw Error('Layout did not settle: ' + expression);
  };
  const screenshot = async (name) => {
    await settle();
    writeFileSync(join(evidence, name + '.png'), (await web.capturePage()).toPNG());
  };
  const route = async (path) => {
    await evaluate(`document.querySelector('nav a[href="#/${path}"]').click()`);
    await until(
      `location.hash === '#/${path}' && document.activeElement === document.querySelector('h1')`,
    );
    if (path === 'dashboard') {
      await until(`!!document.getElementById('dashboard-start')`);
      await evaluate(
        `for(const [id,value] of [['dashboard-start','2026-11-01'],['dashboard-end','2026-11-30']]){const el=document.getElementById(id);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));}document.querySelector('.dashboard form').requestSubmit()`,
      );
      await until(`document.querySelectorAll('.rankings caption.sr-only').length === 2`);
    }
    await settle();
  };
  const records = [];
  try {
    await until(`!!document.querySelector('nav')`);
    for (const theme of ['light', 'dark']) {
      await route('configuracoes');
      await until(`!!document.getElementById('theme-${theme}')`);
      await evaluate(`document.getElementById('theme-${theme}').click()`);
      for (const zoom of [1, 1.25]) {
        web.setZoomFactor(zoom);
        for (const path of ['dashboard', 'produtos', 'estoque', 'clientes', 'dashboard']) {
          await route(path);
          const key = `${theme}-${zoom}-${path}-${records.length}`;
          const geometry = await evaluate(`(() => {
            const main=document.querySelector('main'),r=main.getBoundingClientRect();
            return {viewport:[innerWidth,innerHeight],documentHeight:document.documentElement.scrollHeight,mainHeight:main.clientHeight,mainScrollHeight:main.scrollHeight,mainBottom:r.bottom,outerScroll:scrollY,labels:[...document.querySelectorAll('main .sr-only')].map(el=>({tag:el.tagName,containingBlock:el.offsetParent?.tagName}))};
          })()`);
          records.push({ theme, zoom, path, ...geometry });
          assert.ok(
            geometry.documentHeight <= geometry.viewport[1] + 1,
            'Outer document overflow: ' + key,
          );
          assert.equal(geometry.outerScroll, 0, 'Outer document moved after navigation');
          assert.ok(geometry.mainBottom <= geometry.viewport[1] + 1);
          if (path === 'dashboard') {
            assert.ok(
              geometry.mainScrollHeight > geometry.mainHeight + 1000,
              'Long Dashboard required',
            );
            assert.ok(geometry.labels.every((l) => l.containingBlock !== 'BODY'));
            await evaluate(
              `document.querySelectorAll('mnr-dashboard-chart details').forEach(el=>el.open=true)`,
            );
            await settle();
            const point = await evaluate(
              `(() => {const r=document.querySelector('main').getBoundingClientRect();return {x:r.x+40,y:r.y+20};})()`,
            );
            await web.debugger.sendCommand('Input.dispatchMouseEvent', {
              type: 'mouseWheel',
              ...point,
              deltaX: 0,
              deltaY: 300,
            });
            await pause(200);
            assert.ok(
              await evaluate(`document.querySelector('main').scrollTop > 0`),
              'Mouse wheel must scroll main content',
            );
            await evaluate(
              `document.querySelector('main').scrollTo(0,0);document.querySelector('.sidebar').scrollTop=0`,
            );
            const table = await evaluate(
              `(() => {const el=document.querySelector('mnr-dashboard-chart .table-scroll');el.scrollTop=100000;return {scroll:el.scrollTop,height:el.clientHeight,content:el.scrollHeight};})()`,
            );
            assert.ok(table.scroll > 0, 'Chart table must still scroll');
            await screenshot(`${theme}-${zoom}-dashboard-top`);
          }
          const scrolled = await evaluate(`(() => {
            const main=document.querySelector('main');main.scrollTo(0,100000);window.scrollTo(0,100000);
            const sidebar=document.querySelector('.sidebar');sidebar.scrollTop=100000;
            const table=[...main.querySelectorAll('.table-wrap')].find(el=>el.scrollWidth>el.clientWidth+1);
            if(table)table.scrollLeft=100000;
            const last=document.querySelector('.dashboard > :last-child');
            return {outer:scrollY,documentHeight:document.documentElement.scrollHeight,viewport:innerHeight,main:main.scrollTop,max:main.scrollHeight-main.clientHeight,sidebar:sidebar.scrollTop,sidebarMax:sidebar.scrollHeight-sidebar.clientHeight,table:table?.scrollLeft,lastBottom:last?.getBoundingClientRect().bottom,mainBottom:main.getBoundingClientRect().bottom,paddingBottom:parseFloat(getComputedStyle(main).paddingBottom)};
          })()`);
          records.at(-1).scrolled = scrolled;
          assert.equal(scrolled.outer, 0, 'External scrolling exposes blank space');
          assert.ok(scrolled.documentHeight <= scrolled.viewport + 1);
          assert.ok(
            Math.abs(scrolled.main - scrolled.max) <= 1,
            'Main content end must remain reachable',
          );
          if (scrolled.sidebarMax > 1) assert.ok(scrolled.sidebar > 0, 'Sidebar must still scroll');
          if (scrolled.table !== undefined)
            assert.ok(scrolled.table > 0, 'Wide table must still scroll');
          if (path === 'dashboard') {
            assert.ok(
              Math.abs(scrolled.mainBottom - scrolled.lastBottom - scrolled.paddingBottom) < 2,
              'Unexpected blank space after Dashboard',
            );
            await screenshot(`${theme}-${zoom}-dashboard-bottom`);
          }
          if (path === 'produtos') {
            await evaluate(
              `document.querySelector('main').scrollTo(0,0);document.querySelector('button.column-filter').click()`,
            );
            await until(`!!document.querySelector('dialog[open]')`);
            const dialog = await evaluate(
              `(() => {const r=document.querySelector('dialog[open]').getBoundingClientRect();return {top:r.top,bottom:r.bottom};})()`,
            );
            assert.ok(dialog.top >= 0 && dialog.bottom <= geometry.viewport[1] + 1);
            await evaluate(`document.querySelector('dialog[open]').close()`);
          }
        }
      }
    }
    console.log('SHELL_SCROLL_OK', records.length, 'route/theme/zoom combinations');
  } catch (error) {
    await screenshot('failure');
    throw error;
  } finally {
    web.debugger.detach();
    writeFileSync(join(evidence, 'results.json'), JSON.stringify(records, null, 2));
  }
}
