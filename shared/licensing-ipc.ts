import type { Result } from './contracts';
import type { LicenseFailure, LicensePayload } from './licensing';

export const CANAIS_LICENCA = {
  consultar: 'licenca:consultar',
  copiarCodigo: 'licenca:copiar-codigo',
  importar: 'licenca:importar',
} as const;
export type LicenseStateName =
  | 'active'
  | 'absent'
  | 'invalid'
  | 'different-device'
  | 'device-error'
  | 'storage-error'
  | 'issuer-unknown';
export interface LicenseState {
  state: LicenseStateName;
  deviceCode: string | null;
  issuerConfigured: boolean;
  accessMode: 'preparation' | 'enforced';
  buildKind: 'development' | 'isolated-test' | 'commercial';
  license: Pick<LicensePayload, 'type' | 'customerId' | 'licenseId' | 'issuedAt'> | null;
}
export type LicenseImportCode = LicenseFailure | 'READ_ERROR' | 'UNSUPPORTED_EXTENSION' | 'BUSY';
export interface LicenseImportResult {
  outcome: 'imported' | 'cancelled' | 'rejected' | 'failed';
  code?: LicenseImportCode;
  message: string;
  state: LicenseState;
}
export interface LicensingApi {
  consultar(): Promise<Result<LicenseState>>;
  copiarCodigo(): Promise<Result<{ codigo: string }>>;
  importar(): Promise<Result<LicenseImportResult>>;
}
