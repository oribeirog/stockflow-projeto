import type { DeviceIdentityResult, LicenseResult } from '../../../shared/licensing';
import { licenseAccessDecision } from './access-policy';
import { readWindowsDeviceCode } from './device';
export const LICENSE_REQUIRED_MESSAGE =
  'É necessário ativar o MENARSS para utilizar esta funcionalidade.';
export class DeviceIdentityCache {
  #cached: { value: DeviceIdentityResult; until: number } | undefined;
  #pending: Promise<DeviceIdentityResult> | undefined;
  #generation = 0;
  constructor(
    private readonly reader = readWindowsDeviceCode,
    private readonly now = () => performance.now(),
  ) {}
  invalidate() {
    this.#generation++;
    this.#cached = undefined;
    this.#pending = undefined;
  }
  read = (): Promise<DeviceIdentityResult> => {
    if (this.#cached && this.now() < this.#cached.until) return Promise.resolve(this.#cached.value);
    if (this.#pending) return this.#pending;
    const generation = this.#generation;
    const pending = Promise.resolve()
      .then(() => this.reader())
      .catch(() => ({ ok: false, code: 'DEVICE_UNAVAILABLE' }) as const)
      .then((value) => {
        if (generation === this.#generation)
          this.#cached = { value, until: this.now() + (value.ok ? 60000 : 1000) };
        return value;
      });
    this.#pending = pending;
    void pending.then(() => {
      if (this.#pending === pending) this.#pending = undefined;
    });
    return pending;
  };
}
// Protected writes/imports serialize. No license cache: reread and verify the
// bounded file immediately before each write. In-flight transactions may finish.
export class LicenseAuthority {
  #queue: Promise<unknown> = Promise.resolve();
  constructor(
    private readonly status: () => Promise<LicenseResult>,
    private readonly mode: 'preparation' | 'enforced',
    private readonly invalidate: () => void,
    private readonly denied: () => void = () => {},
  ) {}
  run<T>(
    channel: string,
    operation: () => T,
  ): Promise<T | { ok: false; error: { code: string; message: string } }> {
    const category = licenseAccessDecision(channel, false, this.mode);
    if (this.mode === 'preparation') return Promise.resolve().then(operation);
    if (category.reason === 'unclassified') return Promise.resolve(this.reject());
    const protectedWrite = category.reason === 'license-required';
    const activationImport = channel === 'licenca:importar';
    if (!protectedWrite && !activationImport) return Promise.resolve().then(operation);
    const task = this.#queue.then(async () => {
      if (activationImport) {
        this.invalidate();
        try {
          return await operation();
        } finally {
          this.invalidate();
        }
      }
      let status: LicenseResult;
      try {
        status = await this.status();
      } catch {
        return this.reject();
      }
      if (!status.ok) return this.reject();
      return await operation();
    });
    this.#queue = task.then(
      () => undefined,
      () => undefined,
    );
    return task;
  }
  private reject() {
    this.denied();
    return {
      ok: false as const,
      error: { code: 'LICENSE_REQUIRED', message: LICENSE_REQUIRED_MESSAGE },
    };
  }
}
