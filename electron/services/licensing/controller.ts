import type { LicenseResult } from '../../../shared/licensing';
import type {
  LicenseImportCode,
  LicenseImportResult,
  LicenseState,
} from '../../../shared/licensing-ipc';
import type { OfflineLicensing } from './index';
import { LicenseImportError, readSelectedLicense } from './import-file';
import { LICENSE_ACCESS_MODE } from './access-policy';
import { LICENSE_BUILD_PROFILE } from './build-profile';

export const LICENSE_MESSAGES: Record<LicenseImportCode, string> = {
  ABSENT: 'Nenhuma licença foi encontrada.',
  INVALID_FILE: 'O arquivo não é uma licença válida do MENARSS.',
  TOO_LARGE: 'O arquivo ultrapassa o limite de 8 KB permitido para licenças.',
  NON_CANONICAL: 'O arquivo da licença foi modificado. Solicite o arquivo original ao fornecedor.',
  UNSUPPORTED_FORMAT: 'Este arquivo não é uma licença do MENARSS.',
  UNSUPPORTED_VERSION: 'Esta versão da licença não é compatível com o aplicativo.',
  UNSUPPORTED_ALGORITHM: 'A licença utiliza uma assinatura não compatível.',
  UNKNOWN_ISSUER:
    'Emissor ainda não autorizado. Solicite ao fornecedor uma licença compatível com esta versão.',
  INVALID_SIGNATURE:
    'A assinatura da licença não pôde ser confirmada. Solicite o arquivo original ao fornecedor.',
  INVALID_IDENTIFIER: 'As informações de identificação da licença não são válidas.',
  INVALID_DATE: 'A data informada na licença não é válida.',
  UNSUPPORTED_TYPE: 'Este tipo de licença ainda não é compatível com o aplicativo.',
  DEVICE_MISMATCH:
    'Esta licença pertence a outro computador. Envie seu código ao fornecedor para reativação.',
  DEVICE_UNAVAILABLE:
    'Não foi possível identificar este computador. Tente novamente ou entre em contato com o suporte. Seus dados foram preservados.',
  STORAGE_ERROR:
    'Não foi possível acessar ou guardar a licença. Verifique as permissões do perfil ou contate o suporte. Seus dados foram preservados.',
  READ_ERROR:
    'Não foi possível ler o arquivo selecionado. Verifique se está disponível e tente novamente.',
  UNSUPPORTED_EXTENSION: 'Selecione um arquivo com a extensão .menarss-license.',
  BUSY: 'Já existe uma importação em andamento. Aguarde a conclusão.',
};
function stateName(result: LicenseResult): LicenseState['state'] {
  if (result.ok) return 'active';
  switch (result.code) {
    case 'ABSENT':
      return 'absent';
    case 'DEVICE_MISMATCH':
      return 'different-device';
    case 'DEVICE_UNAVAILABLE':
      return 'device-error';
    case 'STORAGE_ERROR':
      return 'storage-error';
    case 'UNKNOWN_ISSUER':
      return 'issuer-unknown';
    default:
      return 'invalid';
  }
}
export class LicensingController {
  #busy = false;
  constructor(
    private readonly deps: {
      core: Pick<OfflineLicensing, 'installationCode' | 'status' | 'storeVerified'>;
      issuerConfigured: boolean;
      chooseFile: () => Promise<string | undefined>;
      copy: (code: string) => void;
    },
  ) {}
  async status(): Promise<LicenseState> {
    const device = await this.deps.core.installationCode();
    const result = await this.deps.core.status();
    return {
      state: device.ok ? stateName(result) : 'device-error',
      deviceCode: device.ok ? device.code : null,
      issuerConfigured: this.deps.issuerConfigured,
      accessMode: LICENSE_ACCESS_MODE,
      buildKind: LICENSE_BUILD_PROFILE.kind,
      license:
        result.ok && device.ok
          ? {
              type: result.license.type,
              customerId: result.license.customerId,
              licenseId: result.license.licenseId,
              issuedAt: result.license.issuedAt,
            }
          : null,
    };
  }
  async copyCode(): Promise<{ codigo: string }> {
    const result = await this.deps.core.installationCode();
    if (!result.ok) throw new LicenseImportError('DEVICE_UNAVAILABLE');
    try {
      this.deps.copy(result.code);
    } catch {
      throw new Error('CLIPBOARD_UNAVAILABLE');
    }
    return { codigo: result.code };
  }
  async importLicense(): Promise<LicenseImportResult> {
    if (this.#busy)
      return {
        outcome: 'failed',
        code: 'BUSY',
        message: LICENSE_MESSAGES.BUSY,
        state: await this.status(),
      };
    this.#busy = true;
    try {
      const file = await this.deps.chooseFile();
      if (!file)
        return {
          outcome: 'cancelled',
          message: 'Seleção cancelada. Nenhuma licença foi alterada.',
          state: await this.status(),
        };
      const bytes = await readSelectedLicense(file);
      const result = await this.deps.core.storeVerified(bytes);
      if (!result.ok)
        return {
          outcome: 'rejected',
          code: result.code,
          message: LICENSE_MESSAGES[result.code],
          state: await this.status(),
        };
      return {
        outcome: 'imported',
        message: 'Licença verificada e salva neste computador.',
        state: await this.status(),
      };
    } catch (error) {
      const code = error instanceof LicenseImportError ? error.code : 'READ_ERROR';
      return {
        outcome: 'failed',
        code,
        message: LICENSE_MESSAGES[code],
        state: await this.status(),
      };
    } finally {
      this.#busy = false;
    }
  }
}
