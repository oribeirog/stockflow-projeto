import { BrowserWindow, session } from 'electron';
import { randomUUID } from 'node:crypto';
import type { PrintBackend, RenderedPrint } from './backend';
import { PrintError } from './preferences';
import { printPlan, safeTechnicalText, validatePrintOptions } from './diagnostic';
import { readWindowsPaper } from './windows-paper';
const pxMm = 96 / 25.4;
export function electronPrinting(owner: BrowserWindow): PrintBackend {
  return {
    electron: process.versions.electron,
    platform: process.platform,
    paper: (device) => readWindowsPaper(device),
    printers: async () => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        return (
          await Promise.race([
            owner.webContents.getPrintersAsync(),
            new Promise<never>((_r, reject) => {
              timer = setTimeout(
                () =>
                  reject(
                    new PrintError(
                      'PRINTER_LIST_TIMEOUT',
                      'O Windows não forneceu a lista no prazo. Confira o serviço de impressão.',
                    ),
                  ),
                8000,
              );
            }),
          ])
        ).map((p) => {
          const status = (p as typeof p & { status?: unknown }).status;
          return {
            nome: p.name,
            nomeExibicao: p.displayName || p.name,
            descricao: p.description,
            status: typeof status === 'number' && Number.isInteger(status) ? status : null,
          };
        });
      } finally {
        clearTimeout(timer);
      }
    },
    render: async (html, images, trace) => {
      if (trace) trace.etapa = 'CARREGAMENTO';
      const isolated = session.fromPartition('mnr-thermal-' + randomUUID(), { cache: false });
      isolated.setPermissionRequestHandler((_w, _p, cb) => cb(false));
      isolated.setPermissionCheckHandler(() => false);
      const url = 'mnr://thermal/receipt.html';
      isolated.protocol.handle(
        'mnr',
        () =>
          new Response(html, {
            headers: {
              'Content-Type': 'text/html; charset=utf-8',
              'Content-Security-Policy':
                "default-src 'none'; style-src 'unsafe-inline'; script-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'",
            },
          }),
      );
      isolated.webRequest.onBeforeRequest((details, cb) => cb({ cancel: details.url !== url }));
      const win = new BrowserWindow({
        show: false,
        parent: owner,
        width: 310,
        height: 900,
        autoHideMenuBar: true,
        webPreferences: {
          session: isolated,
          sandbox: true,
          contextIsolation: true,
          nodeIntegration: false,
          javascript: false,
          webSecurity: true,
          backgroundThrottling: false,
        },
      });
      win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
      win.webContents.on('will-navigate', (event) => event.preventDefault());
      let disposed = false;
      const dispose = async () => {
        if (disposed) return;
        disposed = true;
        if (!win.isDestroyed()) win.destroy();
        isolated.protocol.unhandle('mnr');
        await isolated.clearStorageData().catch(() => undefined);
      };
      const renderTimer = setTimeout(() => {
        if (trace) trace.timeout = true;
        void dispose();
      }, 30000);
      const evaluate = (code: string) =>
        win.webContents.executeJavaScriptInIsolatedWorld(1004, [{ code }]);
      try {
        await win.loadURL(url);
        if (trace) {
          trace.htmlCarregado = true;
          trace.etapa = 'RENDERIZACAO';
        }
        const ready = async () => {
          const state = await evaluate(
            '(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return document.readyState;})()',
          );
          if (trace) trace.readyState = state as string;
          if (state !== 'complete' || win.webContents.isLoadingMainFrame())
            throw new PrintError(
              'PRINT_NOT_READY',
              'A página de impressão ainda não terminou de carregar.',
            );
        };
        await ready();
        const size = (await evaluate(
          `(()=>{const a=document.querySelector('article')||document.body,r=a.getBoundingClientRect();const outside=[...a.querySelectorAll('p,span,strong,svg,.rule,.brand')].some(e=>{const b=e.getBoundingClientRect();return b.left<r.left-1||b.right>r.right+1||e.scrollWidth>b.width+1;});return {width:Math.ceil(document.body.getBoundingClientRect().width),height:Math.ceil(a.scrollHeight),overflow:a.scrollWidth>r.width+1||outside};})()`,
        )) as { width: number; height: number; overflow: boolean };
        if (!Number.isFinite(size.height) || size.height <= 0 || size.height > 38000)
          throw new PrintError(
            'PRINT_LIMIT',
            'Comprovante extenso demais para uma prévia térmica segura. Consulte as exportações oficiais.',
          );
        const pngs: Uint8Array[] = [];
        if (images)
          for (let y = 0; y < size.height; y += 1400) {
            const height = Math.min(1400, size.height - y);
            win.setContentSize(310, height);
            await evaluate(`window.scrollTo(0,${y})`);
            await evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
            const img = await win.webContents.capturePage({
              x: 0,
              y: 0,
              width: Math.min(310, size.width),
              height,
            });
            pngs.push(new Uint8Array(img.toPNG()));
          }
        if (trace) trace.renderizacaoConcluida = true;
        const result: RenderedPrint = {
          heightMm: Math.ceil(size.height / pxMm),
          overflow: size.overflow,
          images: pngs,
          dispose,
          print: async (p, heightMm, mode) => {
            const plan = printPlan(p, heightMm, mode);
            validatePrintOptions(plan.options);
            if (trace) trace.opcoes = plan.options;
            if (plan.pageCss)
              await evaluate(
                `(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(plan.pageCss)};document.head.append(s);window.scrollTo(0,0);})()`,
              );
            await ready();
            if (trace) {
              trace.etapa = 'ENVIO';
              trace.carregandoAntesDeImprimir = win.webContents.isLoadingMainFrame();
            }
            return await new Promise((resolve, reject) => {
              const timer = setTimeout(() => {
                if (trace) trace.timeout = true;
                reject(
                  new PrintError(
                    'PRINT_TIMEOUT',
                    'O Windows não confirmou o envio. Confira a fila antes de repetir.',
                  ),
                );
              }, 45000);
              try {
                if (trace) trace.printChamado = true;
                win.webContents.print(plan.options, (success, reason) => {
                  clearTimeout(timer);
                  if (trace) {
                    trace.etapa = 'CALLBACK';
                    trace.callback = { success, failureReason: safeTechnicalText(reason) };
                  }
                  resolve({ success, reason });
                });
              } catch (e) {
                clearTimeout(timer);
                if (trace)
                  trace.excecao = safeTechnicalText(
                    e instanceof Error ? e.message : 'Exceção sem mensagem.',
                  );
                reject(e);
              }
            });
          },
        };
        return result;
      } catch (e) {
        if (trace)
          trace.excecao = safeTechnicalText(
            e instanceof Error ? e.message : 'Exceção sem mensagem.',
          );
        await dispose();
        throw e;
      } finally {
        clearTimeout(renderTimer);
      }
    },
  };
}
