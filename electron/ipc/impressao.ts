import { CANAIS_IMPRESSAO } from '../../shared/impressao';
import type { Result } from '../../shared/contracts';
import { PrintError } from '../services/impressao/preferences';
import { CadastroError } from '../services/catalog-validation';
import type { PrintingController } from '../services/impressao/controller';
export function printingHandlers(controller: PrintingController) {
  return new Map(
    Object.entries(CANAIS_IMPRESSAO).map(([method, channel]) => [
      channel,
      async (...args: unknown[]): Promise<Result<unknown>> => {
        try {
          const noArgs = method === 'estado';
          if (args.length !== (noArgs ? 0 : 1))
            throw new PrintError('VALIDATION', 'Argumentos de impressão inválidos.');
          const data =
            method === 'estado'
              ? await controller.estado()
              : await controller[method as Exclude<keyof typeof CANAIS_IMPRESSAO, 'estado'>](
                  args[0],
                );
          return { ok: true, data };
        } catch (e) {
          return {
            ok: false,
            error: {
              code:
                e instanceof PrintError
                  ? e.code
                  : e instanceof CadastroError
                    ? 'VALIDATION'
                    : 'PRINT_FAILED',
              message:
                e instanceof PrintError
                  ? e.message
                  : 'Não foi possível preparar a impressão. Confira os dados e a configuração; a venda não foi alterada.',
            },
          };
        }
      },
    ]),
  );
}
