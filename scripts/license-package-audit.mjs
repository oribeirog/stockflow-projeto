import assert from 'node:assert/strict';
import { createPrivateKey } from 'node:crypto';
import { normalize } from 'node:path';

// Build-time auditor only, excluded from ASAR. Parsing a key here does not emit,
// generate or publish any key. The client verifier has no private-key operation.
export function assertNoPrivateMaterial(bytes, label) {
  const text = bytes.toString('utf8');
  assert(
    !/-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/.test(
      text,
    ),
    'Private PEM material distributed: ' + label,
  );
  assert(
    !/"kty"\s*:\s*"(?:OKP|RSA|EC)"[^{}]*"d"\s*:\s*"[A-Za-z0-9_-]+"/.test(text) &&
      !/"d"\s*:\s*"[A-Za-z0-9_-]+"[^{}]*"kty"\s*:\s*"(?:OKP|RSA|EC)"/.test(text),
    'Private JWK material distributed: ' + label,
  );
  // PKCS#8 DER starts with an ASN.1 sequence. Try parsing binary candidates only.
  if (bytes[0] === 0x30) {
    let privateKey = false;
    try {
      privateKey =
        createPrivateKey({ key: bytes, format: 'der', type: 'pkcs8' }).type === 'private';
    } catch {
      /* Not a PKCS#8 private key. */
    }
    assert(!privateKey, 'Private DER material distributed: ' + label);
  }
}

export function auditLicensePackage(archive, files, extractFile) {
  for (const file of files) {
    assert(!/\.menarss-license$/i.test(file), 'Activation file baked into package: ' + file);
    if (/\.(js|cjs|mjs|json|pem|key|der|p8|p12|pfx)$/i.test(file))
      assertNoPrivateMaterial(extractFile(archive, normalize(file.slice(1))), file);
  }
  for (const file of files.filter((f) =>
    /^\/dist\/electron\/services\/licensing\/.*\.js$/.test(f),
  )) {
    const source = extractFile(archive, normalize(file.slice(1))).toString();
    assert(
      !/\b(?:generateKeyPairSync|generateKeyPair|createPrivateKey|sign)\s*\(/.test(source),
      'Issuing operation in client: ' + file,
    );
  }
  const issuers = extractFile(
    archive,
    normalize('dist/electron/services/licensing/issuers.js'),
  ).toString();
  assert(issuers.includes('Object.freeze([])'), 'D.1 production issuers unexpectedly provisioned');
  console.log('LICENSE_PACKAGE_NO_PRIVATE_KEYS_OK', files.length);
}
