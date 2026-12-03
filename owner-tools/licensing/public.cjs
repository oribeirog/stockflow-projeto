const { createPublicKey, createHash, verify } = require('node:crypto');
const { LicenseVerifier } = require('../../dist/electron/services/licensing/core');
function publicBytes(p) {
  return Buffer.from(
    'MENARSS\0ISSUER-PUBLIC\0V1\0' +
      JSON.stringify({
        format: p.format,
        purpose: p.purpose,
        keyId: p.keyId,
        publicKeySpki: p.publicKeySpki,
      }),
  );
}
function fingerprint(spki) {
  return createHash('sha256').update(Buffer.from(spki, 'base64')).digest('hex');
}
function validatePublic(p, expectedPurpose) {
  if (
    !p ||
    typeof p.keyId !== 'string' ||
    typeof p.publicKeySpki !== 'string' ||
    typeof p.proof !== 'string'
  )
    throw Error('PUBLIC_MANIFEST_INVALID');
  if (
    !p ||
    Object.keys(p).sort().join(',') !== 'format,keyId,proof,publicKeySpki,purpose' ||
    p.format !== 'MENARSS-ISSUER-PUBLIC-1' ||
    !['production', 'isolated-test'].includes(p.purpose) ||
    (expectedPurpose && p.purpose !== expectedPurpose)
  )
    throw Error('PUBLIC_MANIFEST_INVALID');
  new LicenseVerifier([{ keyId: p.keyId, publicKeySpki: p.publicKeySpki }]);
  const signature = Buffer.from(p.proof, 'base64url');
  if (
    signature.length !== 64 ||
    signature.toString('base64url') !== p.proof ||
    !verify(
      null,
      publicBytes(p),
      createPublicKey({ key: Buffer.from(p.publicKeySpki, 'base64'), format: 'der', type: 'spki' }),
      signature,
    )
  )
    throw Error('PUBLIC_PROOF_INVALID');
  return { keyId: p.keyId, publicKeySpki: p.publicKeySpki };
}
module.exports = { publicBytes, fingerprint, validatePublic };
