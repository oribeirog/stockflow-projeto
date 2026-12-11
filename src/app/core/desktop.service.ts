import { Injectable } from '@angular/core';
import type { DesktopApi } from '../../../shared/contracts';
import type { FotosApi } from '../../../shared/fotos';
import {
  MENSAGENS_CADASTRO,
  type ResultadoCadastro,
  type CadastrosApi,
} from '../../../shared/cadastros-ipc';
declare global {
  interface Window {
    mnrApi?: DesktopApi;
  }
}
@Injectable({ providedIn: 'root' })
export class DesktopService {
  licensingApi() {
    return this.getApi()?.licenca;
  }
  catalogSheetsApi() {
    return this.getApi()?.planilhasCatalogo;
  }
  recurringBackupApi() {
    return this.getApi()?.backupRecorrente;
  }
  backupApi() {
    return this.getApi()?.backup;
  }
  stockReversalsApi() {
    return this.getApi()?.estornosEstoque;
  }
  purchaseCorrectionsApi() {
    return this.getApi()?.correcoesCompras;
  }
  exportsApi() {
    return this.getApi()?.exportacoes;
  }
  reportsApi() {
    return this.getApi()?.relatorios;
  }
  financialApi() {
    return this.getApi()?.financeiro;
  }
  correctionsApi() {
    return this.getApi()?.correcoes;
  }
  salesApi() {
    return this.getApi()?.vendas;
  }
  printingApi() {
    return this.getApi()?.impressao;
  }
  purchaseApi() {
    return this.getApi()?.compras;
  }
  stockApi() {
    return this.getApi()?.estoque;
  }
  async foto<T>(
    operation: (api: FotosApi) => Promise<ResultadoCadastro<T>>,
  ): Promise<ResultadoCadastro<T>> {
    const api = this.getApi();
    if (!api)
      return {
        ok: false,
        error: { code: 'DESKTOP_UNAVAILABLE', message: MENSAGENS_CADASTRO.DESKTOP_UNAVAILABLE },
      };
    try {
      return await operation(api.fotos);
    } catch {
      return {
        ok: false,
        error: { code: 'IPC_UNAVAILABLE', message: MENSAGENS_CADASTRO.IPC_UNAVAILABLE },
      };
    }
  }
  protected getApi(): DesktopApi | undefined {
    return window.mnrApi;
  }
  async cadastro<T>(
    operation: (api: CadastrosApi) => Promise<ResultadoCadastro<T>>,
  ): Promise<ResultadoCadastro<T>> {
    const api = this.getApi();
    if (!api)
      return {
        ok: false,
        error: { code: 'DESKTOP_UNAVAILABLE', message: MENSAGENS_CADASTRO.DESKTOP_UNAVAILABLE },
      };
    try {
      return await operation(api.cadastros);
    } catch {
      return {
        ok: false,
        error: { code: 'IPC_UNAVAILABLE', message: MENSAGENS_CADASTRO.IPC_UNAVAILABLE },
      };
    }
  }
  status() {
    if (!window.mnrApi) return Promise.reject(new Error('Abra pelo aplicativo desktop.'));
    return window.mnrApi.system.getStatus();
  }
}
