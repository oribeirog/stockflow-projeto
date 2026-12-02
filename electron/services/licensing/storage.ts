import { constants } from 'node:fs';
import { lstat, mkdir, open, rename, unlink } from 'node:fs/promises';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { LicenseResult } from '../../../shared/licensing';
import { LICENSE_MAX_BYTES } from './core';

const storageFailure = (): LicenseResult => ({ ok: false, code: 'STORAGE_ERROR' });
class OversizedLicense extends Error {}
function missing(error: unknown): boolean {
  return (error as NodeJS.ErrnoException)?.code === 'ENOENT';
}
// Check every existing ancestor, including Windows junctions recognized by lstat.
async function directory(path: string): Promise<void> {
  const parent = dirname(path);
  if (parent !== path) await directory(parent);
  const s = await lstat(path);
  if (!s.isDirectory() || s.isSymbolicLink()) throw new Error('STORAGE_ERROR');
}
async function boundedRead(file: string): Promise<Buffer> {
  const before = await lstat(file);
  if (!before.isFile() || before.isSymbolicLink() || before.nlink !== 1)
    throw new Error('STORAGE_ERROR');
  if (before.size > LICENSE_MAX_BYTES) throw new OversizedLicense();
  const handle = await open(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const actual = await handle.stat();
    if (
      !actual.isFile() ||
      actual.nlink !== 1 ||
      actual.ino !== before.ino ||
      actual.dev !== before.dev
    )
      throw new Error('STORAGE_ERROR');
    const buffer = Buffer.alloc(LICENSE_MAX_BYTES + 1);
    let used = 0;
    while (used < buffer.length) {
      const { bytesRead } = await handle.read(buffer, used, buffer.length - used, used);
      if (!bytesRead) break;
      used += bytesRead;
    }
    const after = await handle.stat();
    const link = await lstat(file);
    if (
      used > LICENSE_MAX_BYTES ||
      after.size !== used ||
      after.mtimeMs !== actual.mtimeMs ||
      link.isSymbolicLink() ||
      link.nlink !== 1 ||
      link.ino !== actual.ino ||
      link.dev !== actual.dev
    )
      throw new Error('STORAGE_ERROR');
    return buffer.subarray(0, used);
  } finally {
    await handle.close();
  }
}

async function destination(file: string) {
  try {
    const s = await lstat(file);
    if (!s.isFile() || s.isSymbolicLink() || s.nlink !== 1) throw new Error('STORAGE_ERROR');
  } catch (error) {
    if (!missing(error)) throw error;
  }
}

// One main-process instance, serialized writes. No caller-selected filename.
export class LicenseFileStore {
  readonly #root: string;
  readonly #folder: string;
  readonly #file: string;
  readonly #validate: (bytes: Uint8Array) => Promise<LicenseResult>;
  #queue: Promise<unknown> = Promise.resolve();
  constructor(root: string, validate: (bytes: Uint8Array) => Promise<LicenseResult>) {
    if (!isAbsolute(root)) throw new Error('INVALID_LICENSE_ROOT');
    this.#root = resolve(root);
    this.#folder = join(this.#root, 'licensing');
    this.#file = join(this.#folder, 'license.menarss-license');
    this.#validate = validate;
  }
  async load(): Promise<LicenseResult> {
    try {
      await directory(this.#root);
      try {
        await directory(this.#folder);
      } catch (error) {
        if (missing(error)) return { ok: false, code: 'ABSENT' };
        throw error;
      }
      let bytes: Buffer;
      try {
        bytes = await boundedRead(this.#file);
      } catch (error) {
        if (missing(error)) return { ok: false, code: 'ABSENT' };
        throw error;
      }
      return await this.#validate(bytes);
    } catch (error) {
      return error instanceof OversizedLicense
        ? { ok: false, code: 'TOO_LARGE' }
        : storageFailure();
    }
  }
  save(input: Uint8Array): Promise<LicenseResult> {
    // Limit before copying and copy before the first await: prevent caller mutation.
    if (input.byteLength > LICENSE_MAX_BYTES)
      return Promise.resolve({ ok: false, code: 'TOO_LARGE' });
    const bytes = Buffer.from(input);
    const task = this.#queue.then(() => this.#save(bytes));
    this.#queue = task.catch(() => undefined);
    return task;
  }
  async #save(bytes: Buffer): Promise<LicenseResult> {
    let staging: string | undefined;
    try {
      const result = await this.#validate(bytes);
      if (!result.ok) return result;
      await directory(this.#root);
      try {
        await mkdir(this.#folder, { mode: 0o700 });
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      }
      await directory(this.#folder);
      // Refuse links/directories/hardlinks; allow replacing a corrupted regular
      // license with a freshly verified one without reading unbounded old bytes.
      await destination(this.#file);
      staging = join(this.#folder, '.license-' + randomUUID() + '.tmp');
      const handle = await open(staging, 'wx', 0o600);
      try {
        await handle.writeFile(bytes);
        await handle.sync();
      } finally {
        await handle.close();
      }
      if (!(await boundedRead(staging)).equals(bytes)) throw new Error('STORAGE_ERROR');
      await directory(this.#folder);
      // Recheck destination immediately before atomic replacement.
      await destination(this.#file);
      await rename(staging, this.#file);
      staging = undefined;
      // fsync(file) precedes rename. Directory fsync is not supported on all Windows
      // filesystems; never claim power-loss durability beyond OS guarantees.
      return result;
    } catch {
      return storageFailure();
    } finally {
      if (staging) await unlink(staging).catch(() => undefined);
    }
  }
}
