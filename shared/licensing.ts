// Internal D.1 contracts; deliberately absent from DesktopApi/preload/IPC.
export interface LicensePayload {
  readonly format: 'MENARSS-LICENSE';
  readonly version: 1;
  readonly algorithm: 'Ed25519';
  readonly keyId: string;
  readonly licenseId: string;
  readonly customerId: string;
  readonly deviceId: string;
  readonly type: 'permanent';
  readonly issuedAt: string;
  readonly expiresAt: null;
}
export interface LicenseEnvelope {
  readonly payload: LicensePayload;
  readonly signature: string;
}
export type LicenseFailure =
  | 'ABSENT'
  | 'INVALID_FILE'
  | 'TOO_LARGE'
  | 'NON_CANONICAL'
  | 'UNSUPPORTED_FORMAT'
  | 'UNSUPPORTED_VERSION'
  | 'UNSUPPORTED_ALGORITHM'
  | 'UNKNOWN_ISSUER'
  | 'INVALID_SIGNATURE'
  | 'INVALID_IDENTIFIER'
  | 'INVALID_DATE'
  | 'UNSUPPORTED_TYPE'
  | 'DEVICE_MISMATCH'
  | 'DEVICE_UNAVAILABLE'
  | 'STORAGE_ERROR';
export type LicenseResult =
  | { readonly ok: true; readonly license: LicensePayload }
  | { readonly ok: false; readonly code: LicenseFailure };
export type DeviceIdentityResult =
  | { readonly ok: true; readonly code: string }
  | { readonly ok: false; readonly code: 'DEVICE_UNAVAILABLE' };
export interface AuthorizedIssuer {
  readonly keyId: string;
  // Canonical base64 SPKI DER public key, never private key material.
  readonly publicKeySpki: string;
}
