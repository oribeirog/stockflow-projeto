// OWNER ONLY. Never imported by electron/, shared/, Angular or the customer package.
const fs = require('node:fs/promises'),
  path = require('node:path');
const {
  generateKeyPairSync,
  createPrivateKey,
  createPublicKey,
  sign,
  randomUUID,
  randomBytes,
  scryptSync,
  createCipheriv,
  createDecipheriv,
  createHash,
} = require('node:crypto');
const {
  canonicalEnvelope,
  licenseSigningBytes,
  LicenseVerifier,
} = require('../../dist/electron/services/licensing/core');
const { isDeviceCode } = require('../../dist/electron/services/licensing/device-code');
const { publicBytes, fingerprint, validatePublic } = require('./public.cjs');
const MAX_VAULT = 64 * 1024 * 1024;
const digest = (b) => createHash('sha256').update(b).digest('hex');
async function regular(file, max = MAX_VAULT) {
  const s = await fs.lstat(file);
  if (!s.isFile() || s.isSymbolicLink() || s.nlink !== 1 || s.size > max)
    throw Error('OWNER_FILE_INVALID');
  return fs.readFile(file);
}
async function directory(p) {
  const parent = path.dirname(p);
  if (parent !== p) await directory(parent);
  const s = await fs.lstat(p);
  if (!s.isDirectory() || s.isSymbolicLink()) throw Error('OWNER_DIRECTORY_INVALID');
}
async function atomic(file, bytes, exclusive = false) {
  if (bytes.length > MAX_VAULT) throw Error('VAULT_CAPACITY_BACKUP_REQUIRED');
  await directory(path.dirname(file));
  const temp = file + '.' + randomUUID() + '.tmp';
  let created = false;
  try {
    const h = await fs.open(temp, 'wx', 0o600);
    created = true;
    try {
      await h.writeFile(bytes);
      await h.sync();
    } finally {
      await h.close();
    }
    if (exclusive) {
      await fs.link(temp, file);
      await fs.unlink(temp);
      created = false;
    } else {
      try {
        await regular(file);
      } catch (e) {
        if (e.code !== 'ENOENT') throw e;
      }
      await fs.rename(temp, file);
      created = false;
    }
  } finally {
    if (created) await fs.unlink(temp).catch(() => {});
  }
}
function passwordCheck(password) {
  if (!Buffer.isBuffer(password) || password.length > 256) throw Error('PASSWORD_INVALID');
  const text = new TextDecoder('utf8', { fatal: true }).decode(password);
  if ([...text].length < 16 || /[\x00-\x1f\x7f]/.test(text))
    throw Error('PASSWORD_REQUIRES_16_CHARACTERS');
}
function headerBytes(header) {
  return Buffer.from(JSON.stringify(header));
}
function seal(header, payload, key) {
  const iv = randomBytes(12),
    c = createCipheriv('aes-256-gcm', key, iv);
  c.setAAD(headerBytes(header));
  const plain = Buffer.from(JSON.stringify(payload));
  try {
    const ciphertext = Buffer.concat([c.update(plain), c.final()]);
    return Buffer.from(
      JSON.stringify({
        header,
        iv: iv.toString('base64'),
        tag: c.getAuthTag().toString('base64'),
        ciphertext: ciphertext.toString('base64'),
      }),
    );
  } finally {
    plain.fill(0);
  }
}
function validatePayload(payload, manifest) {
  if (
    !payload ||
    typeof payload.pkcs8 !== 'string' ||
    !Array.isArray(payload.records) ||
    payload.records.length > 100000 ||
    !Number.isSafeInteger(payload.revision) ||
    payload.revision < 0
  )
    throw Error('VAULT_INVALID');
  const verifier = new LicenseVerifier([validatePublic(manifest)]),
    ids = new Set();
  for (const r of payload.records) {
    if (
      !r ||
      !['issue', 'transfer'].includes(r.kind) ||
      !['pending-export', 'exported'].includes(r.state) ||
      typeof r.bytes !== 'string' ||
      !Array.isArray(r.resends)
    )
      throw Error('VAULT_INVALID');
    const bytes = Buffer.from(r.bytes, 'base64');
    const parsed = JSON.parse(bytes);
    const result = verifier.verify(bytes, parsed.payload.deviceId);
    if (
      !result.ok ||
      ids.has(result.license.licenseId) ||
      r.id !== result.license.licenseId ||
      digest(bytes) !== r.sha256
    )
      throw Error('VAULT_INVALID');
    ids.add(r.id);
  }
}
class IssuerVault {
  #root;
  #header;
  #payload;
  #key;
  #queue = Promise.resolve();
  #closed = false;
  constructor(root, header, payload, key) {
    this.#root = root;
    this.#header = header;
    this.#payload = payload;
    this.#key = key;
  }
  static async initialize(root, password, { keyId, purpose = 'production' } = {}) {
    passwordCheck(password);
    root = path.resolve(root);
    await directory(root);
    if (
      typeof keyId !== 'string' ||
      !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(keyId) ||
      !['production', 'isolated-test'].includes(purpose)
    )
      throw Error('ISSUER_INVALID');
    try {
      await fs.lstat(path.join(root, 'issuer-vault.json'));
      throw Error('VAULT_EXISTS');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    const pair = generateKeyPairSync('ed25519'),
      spki = pair.publicKey.export({ format: 'der', type: 'spki' }).toString('base64');
    const manifest = { format: 'MENARSS-ISSUER-PUBLIC-1', purpose, keyId, publicKeySpki: spki };
    manifest.proof = sign(null, publicBytes(manifest), pair.privateKey).toString('base64url');
    const salt = randomBytes(16),
      header = {
        format: 'MENARSS-OWNER-VAULT-1',
        kdf: 'scrypt',
        N: 32768,
        r: 8,
        p: 1,
        salt: salt.toString('base64'),
        cipher: 'aes-256-gcm',
        issuer: manifest,
      };
    const key = scryptSync(password, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
    const pkcs8 = pair.privateKey.export({ format: 'der', type: 'pkcs8' });
    try {
      await atomic(
        path.join(root, 'issuer-vault.json'),
        seal(header, { pkcs8: pkcs8.toString('base64'), revision: 0, records: [] }, key),
        true,
      );
    } finally {
      key.fill(0);
      pkcs8.fill(0);
    }
    return { keyId, fingerprint: fingerprint(spki), purpose };
  }
  static async open(root, password) {
    passwordCheck(password);
    root = path.resolve(root);
    await directory(root);
    const doc = JSON.parse(await regular(path.join(root, 'issuer-vault.json'))),
      h = doc.header;
    if (
      !h ||
      h.format !== 'MENARSS-OWNER-VAULT-1' ||
      h.kdf !== 'scrypt' ||
      h.N !== 32768 ||
      h.r !== 8 ||
      h.p !== 1 ||
      h.cipher !== 'aes-256-gcm'
    )
      throw Error('VAULT_INVALID');
    validatePublic(h.issuer);
    const salt = Buffer.from(h.salt, 'base64'),
      iv = Buffer.from(doc.iv, 'base64'),
      tag = Buffer.from(doc.tag, 'base64');
    if (salt.length !== 16 || iv.length !== 12 || tag.length !== 16) throw Error('VAULT_INVALID');
    const key = scryptSync(password, salt, 32, {
      N: h.N,
      r: h.r,
      p: h.p,
      maxmem: 64 * 1024 * 1024,
    });
    let plain;
    try {
      const d = createDecipheriv('aes-256-gcm', key, iv);
      d.setAAD(headerBytes(h));
      d.setAuthTag(tag);
      plain = Buffer.concat([d.update(Buffer.from(doc.ciphertext, 'base64')), d.final()]);
      const payload = JSON.parse(plain);
      validatePayload(payload, h.issuer);
      const raw = Buffer.from(payload.pkcs8, 'base64');
      try {
        const privateKey = createPrivateKey({ key: raw, format: 'der', type: 'pkcs8' });
        if (
          privateKey.asymmetricKeyType !== 'ed25519' ||
          createPublicKey(privateKey).export({ format: 'der', type: 'spki' }).toString('base64') !==
            h.issuer.publicKeySpki
        )
          throw Error('VAULT_KEY_MISMATCH');
      } finally {
        raw.fill(0);
      }
      return new IssuerVault(root, h, payload, key);
    } catch {
      key.fill(0);
      throw Error('VAULT_PASSWORD_OR_INTEGRITY');
    } finally {
      plain?.fill(0);
    }
  }
  close() {
    this.#closed = true;
    this.#key.fill(0);
    this.#payload = undefined;
  }
  publicInfo() {
    return {
      manifest: { ...this.#header.issuer },
      fingerprint: fingerprint(this.#header.issuer.publicKeySpki),
    };
  }
  history() {
    return this.#payload.records.map((r) => {
      const p = JSON.parse(Buffer.from(r.bytes, 'base64')).payload;
      return {
        licenseId: r.id,
        customerId: p.customerId,
        deviceId: p.deviceId,
        issuedAt: p.issuedAt,
        type: p.type,
        keyId: p.keyId,
        kind: r.kind,
        state: r.state,
        previousLicenseId: r.previousLicenseId,
        notes: r.notes,
        resends: [...r.resends],
      };
    });
  }
  inspect(bytes) {
    const parsed = JSON.parse(bytes);
    return new LicenseVerifier([validatePublic(this.#header.issuer)]).verify(
      bytes,
      parsed?.payload?.deviceId,
    );
  }
  #serialize(fn) {
    const task = this.#queue.then(() => {
      if (this.#closed) throw Error('VAULT_CLOSED');
      return this.#locked(fn);
    });
    this.#queue = task.catch(() => {});
    return task;
  }
  async #locked(fn) {
    const lock = path.join(this.#root, 'issuer.lock');
    const h = await fs.open(lock, 'wx', 0o600).catch(() => {
      throw Error('VAULT_BUSY');
    });
    try {
      await h.writeFile(JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() }));
      await h.sync();
      // Reject stale sessions rather than overwrite another process's history.
      const current = JSON.parse(await regular(path.join(this.#root, 'issuer-vault.json')));
      if (current.header.salt !== this.#header.salt) throw Error('VAULT_CHANGED');
      const d = createDecipheriv('aes-256-gcm', this.#key, Buffer.from(current.iv, 'base64'));
      d.setAAD(headerBytes(current.header));
      d.setAuthTag(Buffer.from(current.tag, 'base64'));
      const plain = Buffer.concat([d.update(Buffer.from(current.ciphertext, 'base64')), d.final()]);
      try {
        if (JSON.parse(plain).revision !== this.#payload.revision)
          throw Error('VAULT_CHANGED_REOPEN');
      } finally {
        plain.fill(0);
      }
      return await fn();
    } finally {
      await h.close();
      await fs.unlink(lock);
    }
  }
  async #commit(payload) {
    payload = { ...payload, revision: this.#payload.revision + 1 };
    await atomic(
      path.join(this.#root, 'issuer-vault.json'),
      seal(this.#header, payload, this.#key),
    );
    this.#payload = payload;
  }
  emit({
    customerId,
    deviceId,
    licenseId = randomUUID(),
    issuedAt = new Date().toISOString(),
    keyId = this.#header.issuer.keyId,
    previousLicenseId,
    notes = '',
  }) {
    return this.#serialize(async () => {
      if (
        keyId !== this.#header.issuer.keyId ||
        !isDeviceCode(deviceId) ||
        typeof notes !== 'string' ||
        notes.length > 500 ||
        /[\x00-\x1f\x7f]/.test(notes)
      )
        throw Error('ISSUE_INPUT_INVALID');
      const prior = this.#payload.records.find((r) => r.id === previousLicenseId);
      if (
        previousLicenseId &&
        (!prior || JSON.parse(Buffer.from(prior.bytes, 'base64')).payload.customerId !== customerId)
      )
        throw Error('TRANSFER_SOURCE_INVALID');
      if (this.history().some((r) => r.customerId === customerId && r.deviceId === deviceId))
        throw Error('ALREADY_ISSUED_USE_RESEND');
      if (
        previousLicenseId &&
        JSON.parse(Buffer.from(prior.bytes, 'base64')).payload.deviceId === deviceId
      )
        throw Error('SAME_DEVICE_USE_RESEND');
      const payload = {
        format: 'MENARSS-LICENSE',
        version: 1,
        algorithm: 'Ed25519',
        keyId,
        licenseId,
        customerId,
        deviceId,
        type: 'permanent',
        issuedAt,
        expiresAt: null,
      };
      if (this.#payload.records.some((r) => r.id === licenseId)) throw Error('LICENSE_ID_EXISTS');
      const preflight = new LicenseVerifier([validatePublic(this.#header.issuer)]).verify(
        canonicalEnvelope({ payload, signature: Buffer.alloc(64).toString('base64url') }),
        deviceId,
      );
      if (preflight.ok || preflight.code !== 'INVALID_SIGNATURE')
        throw Error('ISSUE_INPUT_INVALID');
      const raw = Buffer.from(this.#payload.pkcs8, 'base64');
      let bytes;
      try {
        const key = createPrivateKey({ key: raw, format: 'der', type: 'pkcs8' });
        bytes = canonicalEnvelope({
          payload,
          signature: sign(null, licenseSigningBytes(payload), key).toString('base64url'),
        });
      } finally {
        raw.fill(0);
      }
      const verified = new LicenseVerifier([validatePublic(this.#header.issuer)]).verify(
        bytes,
        deviceId,
      );
      if (!verified.ok) throw Error('ISSUE_INPUT_INVALID');
      if (this.#payload.records.some((r) => r.id === licenseId)) throw Error('LICENSE_ID_EXISTS');
      const record = {
        id: licenseId,
        kind: previousLicenseId ? 'transfer' : 'issue',
        state: 'pending-export',
        previousLicenseId,
        notes,
        bytes: bytes.toString('base64'),
        sha256: digest(bytes),
        resends: [],
      };
      await this.#commit({ ...this.#payload, records: [...this.#payload.records, record] });
      return this.#export(record, false);
    });
  }
  resend(id) {
    return this.#serialize(async () => {
      const r = this.#payload.records.find((r) => r.id === id);
      if (!r) throw Error('LICENSE_NOT_FOUND');
      return this.#export(r, true);
    });
  }
  async #export(record, resend) {
    const outbox = path.join(this.#root, 'outbox');
    try {
      await fs.mkdir(outbox, { mode: 0o700 });
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
    }
    await directory(outbox);
    const file = path.join(outbox, record.id + '.menarss-license'),
      bytes = Buffer.from(record.bytes, 'base64');
    try {
      await atomic(file, bytes, true);
    } catch (e) {
      if (e.code !== 'EEXIST' || digest(await regular(file, 8192)) !== record.sha256)
        throw Error('EXPORT_PENDING_RETRY');
    }
    const updated = {
      ...record,
      state: 'exported',
      resends: resend ? [...record.resends, new Date().toISOString()] : record.resends,
    };
    await this.#commit({
      ...this.#payload,
      records: this.#payload.records.map((r) => (r.id === record.id ? updated : r)),
    });
    return { licenseId: record.id, file, sha256: record.sha256, state: 'exported' };
  }
  recover() {
    return this.#serialize(async () => {
      const results = [];
      for (const r of this.#payload.records.filter((r) => r.state === 'pending-export'))
        results.push(await this.#export(r, false));
      return results;
    });
  }
  async exportPublic(file) {
    await atomic(
      path.resolve(file),
      Buffer.from(JSON.stringify(this.#header.issuer, null, 2) + '\n'),
      true,
    );
    return this.publicInfo();
  }
  async backup(file) {
    return this.#serialize(async () => {
      await atomic(
        path.resolve(file),
        await regular(path.join(this.#root, 'issuer-vault.json')),
        true,
      );
      return { backedUp: true };
    });
  }
  static async unlockStale(root) {
    root = path.resolve(root);
    await directory(root);
    const file = path.join(root, 'issuer.lock'),
      lock = JSON.parse(await regular(file, 1024));
    if (!Number.isSafeInteger(lock.pid) || lock.pid < 1)
      throw Error('LOCK_REQUIRES_MANUAL_INSPECTION');
    try {
      process.kill(lock.pid, 0);
      throw Error('VAULT_BUSY');
    } catch (e) {
      if (e.code !== 'ESRCH') throw e;
    }
    await fs.unlink(file);
    return { unlocked: true };
  }
}
module.exports = { IssuerVault, passwordCheck, regular };
