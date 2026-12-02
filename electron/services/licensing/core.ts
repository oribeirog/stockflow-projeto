import { createPublicKey, verify, type KeyObject } from 'node:crypto';
import type {
  AuthorizedIssuer,
  LicenseEnvelope,
  LicensePayload,
  LicenseResult,
} from '../../../shared/licensing';
import { isDeviceCode } from './device-code';

export const LICENSE_MAX_BYTES = 8192;
const identifier = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const fields = [
  'format',
  'version',
  'algorithm',
  'keyId',
  'licenseId',
  'customerId',
  'deviceId',
  'type',
  'issuedAt',
  'expiresAt',
];
const fail = (code: Exclude<LicenseResult, { ok: true }>['code']): LicenseResult => ({
  ok: false,
  code,
});
function record(value: unknown, keys: string[]): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key))
  );
}

// Schema-specific canonical JSON: field order, escaping and spelling are normative.
// Re-encoding the ENTIRE envelope also rejects duplicate keys, BOM, extra whitespace,
// alternate escapes, alternate numeric representations and nested unknown fields.
export function canonicalPayload(p: LicensePayload): string {
  return JSON.stringify({
    format: p.format,
    version: p.version,
    algorithm: p.algorithm,
    keyId: p.keyId,
    licenseId: p.licenseId,
    customerId: p.customerId,
    deviceId: p.deviceId,
    type: p.type,
    issuedAt: p.issuedAt,
    expiresAt: p.expiresAt,
  });
}
export function licenseSigningBytes(p: LicensePayload): Buffer {
  return Buffer.from('MENARSS\0OFFLINE-LICENSE\0V1\0' + canonicalPayload(p), 'utf8');
}
export function canonicalEnvelope(e: LicenseEnvelope): Buffer {
  return Buffer.from(
    '{"payload":' +
      canonicalPayload(e.payload) +
      ',"signature":' +
      JSON.stringify(e.signature) +
      '}',
    'utf8',
  );
}

export class LicenseVerifier {
  readonly #keys = new Map<string, KeyObject>();
  constructor(issuers: readonly AuthorizedIssuer[]) {
    for (const issuer of issuers) {
      if (
        !identifier.test(issuer.keyId) ||
        this.#keys.has(issuer.keyId) ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(issuer.publicKeySpki)
      )
        throw new Error('INVALID_ISSUER_CONFIGURATION');
      const der = Buffer.from(issuer.publicKeySpki, 'base64');
      if (der.length !== 44 || der.toString('base64') !== issuer.publicKeySpki)
        throw new Error('INVALID_ISSUER_CONFIGURATION');
      const key = createPublicKey({ key: der, format: 'der', type: 'spki' });
      if (
        key.type !== 'public' ||
        key.asymmetricKeyType !== 'ed25519' ||
        !key.export({ format: 'der', type: 'spki' }).equals(der)
      )
        throw new Error('INVALID_ISSUER_CONFIGURATION');
      this.#keys.set(issuer.keyId, key);
    }
  }

  verify(bytes: Uint8Array | undefined, deviceId: string): LicenseResult {
    if (bytes === undefined) return fail('ABSENT');
    if (bytes.byteLength > LICENSE_MAX_BYTES) return fail('TOO_LARGE');
    if (!bytes.byteLength) return fail('INVALID_FILE');
    try {
      const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
      const e: unknown = JSON.parse(text);
      if (!record(e, ['payload', 'signature']) || !record(e['payload'], fields))
        return fail('INVALID_FILE');
      const p = e['payload'];
      if (p['format'] !== 'MENARSS-LICENSE') return fail('UNSUPPORTED_FORMAT');
      if (p['version'] !== 1) return fail('UNSUPPORTED_VERSION');
      if (p['algorithm'] !== 'Ed25519') return fail('UNSUPPORTED_ALGORITHM');
      if (
        typeof p['keyId'] !== 'string' ||
        !identifier.test(p['keyId']) ||
        typeof p['licenseId'] !== 'string' ||
        !uuid.test(p['licenseId']) ||
        typeof p['customerId'] !== 'string' ||
        !identifier.test(p['customerId']) ||
        !isDeviceCode(p['deviceId'])
      )
        return fail('INVALID_IDENTIFIER');
      if (p['type'] !== 'permanent' || p['expiresAt'] !== null) return fail('UNSUPPORTED_TYPE');
      if (
        typeof p['issuedAt'] !== 'string' ||
        !/^[2-9][0-9]{3}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/.test(
          p['issuedAt'],
        ) ||
        !Number.isFinite(Date.parse(p['issuedAt'])) ||
        new Date(p['issuedAt']).toISOString() !== p['issuedAt']
      )
        return fail('INVALID_DATE');
      if (typeof e['signature'] !== 'string' || !/^[A-Za-z0-9_-]{86}$/.test(e['signature']))
        return fail('INVALID_FILE');
      const signature = Buffer.from(e['signature'], 'base64url');
      if (signature.length !== 64 || signature.toString('base64url') !== e['signature'])
        return fail('INVALID_FILE');
      const envelope = e as unknown as LicenseEnvelope;
      if (!canonicalEnvelope(envelope).equals(Buffer.from(bytes))) return fail('NON_CANONICAL');
      const key = this.#keys.get(envelope.payload.keyId);
      if (!key) return fail('UNKNOWN_ISSUER');
      if (!verify(null, licenseSigningBytes(envelope.payload), key, signature))
        return fail('INVALID_SIGNATURE');
      if (!isDeviceCode(deviceId)) return fail('DEVICE_UNAVAILABLE');
      if (envelope.payload.deviceId !== deviceId) return fail('DEVICE_MISMATCH');
      // Permanent V1 has no expiry/not-before check and does not depend on local clock.
      return { ok: true, license: Object.freeze({ ...envelope.payload }) };
    } catch {
      return fail('INVALID_FILE');
    }
  }
}
