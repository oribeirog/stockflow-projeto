import { Injectable, inject } from '@angular/core';
import { DesktopService } from './desktop.service';
import type { ImpressaoApi } from '../../../shared/impressao';
import type { Result } from '../../../shared/contracts';
@Injectable({ providedIn: 'root' })
export class PrintingService {
  private readonly desktop = inject(DesktopService);
  async run<T>(fn: (api: ImpressaoApi) => Promise<Result<T>>): Promise<Result<T>> {
    const api = this.desktop.printingApi();
    if (!api)
      return {
        ok: false,
        error: {
          code: 'DESKTOP_UNAVAILABLE',
          message: 'Abra pelo aplicativo desktop para usar impressão.',
        },
      };
    try {
      return await fn(api);
    } catch {
      return {
        ok: false,
        error: {
          code: 'IPC_UNAVAILABLE',
          message:
            'Resposta de impressão não confirmada. Confira a fila antes de repetir. A venda não foi alterada.',
        },
      };
    }
  }
}
