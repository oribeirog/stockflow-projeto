import type {
  AuthorizedIssuer,
  DeviceIdentityResult,
  LicenseResult,
} from '../../../shared/licensing';
import { LicenseVerifier } from './core';
import { readWindowsDeviceCode } from './device';
import { AUTHORIZED_LICENSE_ISSUERS } from './issuers';
import { LicenseFileStore } from './storage';

export class OfflineLicensing {
  readonly #verifier: LicenseVerifier;
  readonly #identity: () => Promise<DeviceIdentityResult>;
  readonly #store: LicenseFileStore;
  constructor(
    root: string,
    issuers: readonly AuthorizedIssuer[],
    identity: () => Promise<DeviceIdentityResult>,
  ) {
    this.#verifier = new LicenseVerifier(issuers);
    this.#identity = identity;
    this.#store = new LicenseFileStore(root, (bytes) => this.inspect(bytes));
  }
  async installationCode(): Promise<DeviceIdentityResult> {
    try {
      return await this.#identity();
    } catch {
      return { ok: false, code: 'DEVICE_UNAVAILABLE' };
    }
  }
  async inspect(bytes: Uint8Array): Promise<LicenseResult> {
    const device = await this.installationCode();
    if (!device.ok) return { ok: false, code: 'DEVICE_UNAVAILABLE' };
    return this.#verifier.verify(bytes, device.code);
  }
  status(): Promise<LicenseResult> {
    return this.#store.load();
  }
  // Infrastructure for D.2 only; no file dialog, IPC or renderer access in D.1.
  storeVerified(bytes: Uint8Array): Promise<LicenseResult> {
    return this.#store.save(bytes);
  }
}

export function createOfflineLicensing(root: string): OfflineLicensing {
  return new OfflineLicensing(root, AUTHORIZED_LICENSE_ISSUERS, readWindowsDeviceCode);
}
