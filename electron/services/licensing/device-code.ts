import { createHash } from 'node:crypto';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const checksum = (base: string) =>
  createHash('sha256')
    .update('MENARSS\0DEVICE-CODE-CHECK\0' + base)
    .digest('hex')
    .slice(0, 8)
    .toUpperCase();

// Pure derivation. The raw platform identifier must never be persisted or logged.
export function deviceCodeFromUuid(value: string): string {
  const uuid = value.trim().toLowerCase();
  if (!uuidPattern.test(uuid) || /^(0+|f+)$/.test(uuid.replaceAll('-', '')))
    throw new Error('DEVICE_UNAVAILABLE');
  const digest = createHash('sha256')
    .update('MENARSS\0DEVICE-ID\0SMBIOS-UUID\0V1\0' + uuid)
    .digest('hex')
    .toUpperCase();
  const base = 'MEN1-' + digest.match(/.{8}/g)!.join('-');
  return base + '-' + checksum(base);
}

export function isDeviceCode(value: unknown): value is string {
  if (typeof value !== 'string' || !/^MEN1-(?:[0-9A-F]{8}-){8}[0-9A-F]{8}$/.test(value))
    return false;
  const base = value.slice(0, -9);
  return value.slice(-8) === checksum(base);
}
