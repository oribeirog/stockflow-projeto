import { constants } from 'node:fs';
import { lstat, open } from 'node:fs/promises';
import { extname, isAbsolute } from 'node:path';
import { LICENSE_MAX_BYTES } from './core';
import type { LicenseImportCode } from '../../../shared/licensing-ipc';

export class LicenseImportError extends Error {
  constructor(readonly code: LicenseImportCode) {
    super(code);
  }
}
// Called only with a path returned by the main-owned native dialog. Never IPC input.
export async function readSelectedLicense(file: string): Promise<Buffer> {
  if (!isAbsolute(file)) throw new LicenseImportError('READ_ERROR');
  if (extname(file).toLowerCase() !== '.menarss-license')
    throw new LicenseImportError('UNSUPPORTED_EXTENSION');
  try {
    const before = await lstat(file);
    if (!before.isFile() || before.isSymbolicLink() || before.nlink !== 1)
      throw new LicenseImportError('READ_ERROR');
    if (before.size > LICENSE_MAX_BYTES) throw new LicenseImportError('TOO_LARGE');
    const handle = await open(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
    try {
      const first = await handle.stat();
      if (
        !first.isFile() ||
        first.nlink !== 1 ||
        first.ino !== before.ino ||
        first.dev !== before.dev
      )
        throw new LicenseImportError('READ_ERROR');
      const bytes = Buffer.alloc(LICENSE_MAX_BYTES + 1);
      let used = 0;
      while (used < bytes.length) {
        const read = await handle.read(bytes, used, bytes.length - used, used);
        if (!read.bytesRead) break;
        used += read.bytesRead;
      }
      if (used > LICENSE_MAX_BYTES) throw new LicenseImportError('TOO_LARGE');
      const after = await handle.stat(),
        link = await lstat(file);
      if (
        after.size !== used ||
        after.mtimeMs !== first.mtimeMs ||
        link.isSymbolicLink() ||
        link.nlink !== 1 ||
        link.ino !== first.ino ||
        link.dev !== first.dev
      )
        throw new LicenseImportError('READ_ERROR');
      return bytes.subarray(0, used);
    } finally {
      await handle.close();
    }
  } catch (error) {
    if (error instanceof LicenseImportError) throw error;
    throw new LicenseImportError('READ_ERROR');
  }
}
