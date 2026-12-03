#!/usr/bin/env node
// Manual owner-only CLI. Passwords are never accepted via argv/env/stdin pipe.
const fs = require('node:fs/promises'),
  path = require('node:path'),
  os = require('node:os');
const { createInterface } = require('node:readline/promises');
const { timingSafeEqual } = require('node:crypto');
const { IssuerVault, passwordCheck, regular } = require('./vault.cjs');
const { validatePublic } = require('./public.cjs');
const { LicenseVerifier } = require('../../dist/electron/services/licensing/core');
const workspace = path.resolve(__dirname, '../..');
function inside(base, p) {
  base = path.resolve(base).toLowerCase();
  p = path.resolve(p).toLowerCase();
  return p === base || p.startsWith(base + path.sep);
}
async function safeLocation(input) {
  if (!input || !path.isAbsolute(input)) throw Error('ABSOLUTE_SECURE_LOCATION_REQUIRED');
  const root = path.resolve(input);
  if (
    inside(workspace, root) ||
    inside(os.tmpdir(), root) ||
    root
      .split(/[\\/]/)
      .some((p) => /^(onedrive.*|dropbox|google drive|\.cache|\.git|node_modules)$/i.test(p))
  )
    throw Error('VAULT_LOCATION_FORBIDDEN');
  for (const p of [
    process.env.OneDrive,
    process.env.OneDriveConsumer,
    process.env.OneDriveCommercial,
  ].filter(Boolean))
    if (inside(p, root)) throw Error('VAULT_LOCATION_FORBIDDEN');
  let parent = path.dirname(root);
  for (;;) {
    const s = await fs.lstat(parent);
    if (!s.isDirectory() || s.isSymbolicLink()) throw Error('VAULT_LOCATION_FORBIDDEN');
    const next = path.dirname(parent);
    if (next === parent) break;
    parent = next;
  }
  try {
    const s = await fs.lstat(root);
    if (s.isSymbolicLink()) throw Error('VAULT_LOCATION_FORBIDDEN');
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  return root;
}
async function confirm(word, description) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw Error('INTERACTIVE_TERMINAL_REQUIRED');
  const r = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const value = await r.question(description + '\nDigite ' + word + ' para confirmar: ');
    if (value !== word) throw Error('CANCELLED');
  } finally {
    r.close();
  }
}
async function secret(prompt) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw Error('INTERACTIVE_TERMINAL_REQUIRED');
  process.stdout.write(prompt + ': ');
  process.stdin.setRawMode(true);
  process.stdin.resume();
  return new Promise((resolve, reject) => {
    const parts = [];
    let length = 0;
    const finish = (error) => {
      process.stdin.off('data', onData);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
      const result = Buffer.concat(parts);
      for (const b of parts) b.fill(0);
      if (error) {
        result.fill(0);
        reject(error);
      } else resolve(result);
    };
    const onData = (chunk) => {
      for (const byte of chunk) {
        if (byte === 3) return finish(Error('CANCELLED'));
        if (byte === 13 || byte === 10) return finish();
        if (byte === 8 || byte === 127) {
          if (parts.length) {
            do {
              const b = parts.pop(),
                continuation = (b[0] & 0xc0) === 0x80;
              b.fill(0);
              length--;
              if (!continuation) break;
            } while (parts.length);
          }
          continue;
        }
        if (byte < 32 || length >= 256) return finish(Error('PASSWORD_INVALID'));
        parts.push(Buffer.from([byte]));
        length++;
      }
    };
    process.stdin.on('data', onData);
  });
}
function options(args) {
  const result = {};
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i];
    if (
      ![
        '--vault',
        '--key-id',
        '--customer',
        '--device',
        '--license-id',
        '--issued-at',
        '--previous',
        '--notes',
        '--output',
        '--file',
        '--public',
      ].includes(key) ||
      result[key] !== undefined ||
      !args[i + 1] ||
      args[i + 1].startsWith('--')
    )
      throw Error('INVALID_ARGUMENTS_NO_PASSWORD_FLAGS');
    result[key] = args[i + 1];
  }
  return result;
}
async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === 'help') {
    console.log(
      'MENARSS Emissor offline (somente proprietario)\ninit --vault LOCAL_SEGURO --key-id ID\npublic-info --vault LOCAL\nexport-public --vault LOCAL --output ARQUIVO_PUBLICO\nissue --vault LOCAL --customer ID --device MEN1 [--license-id UUID] [--issued-at UTC] [--notes TEXTO]\ntransfer --vault LOCAL --previous UUID --customer ID --device MEN1\nresend --vault LOCAL --license-id UUID\nhistory|recover|unlock --vault LOCAL\nbackup --vault LOCAL --output ARQUIVO_CRIPTOGRAFADO\ninspect|verify --file LICENCA --public EMISSOR_PUBLICO --device MEN1\nSenhas somente no terminal interativo; nunca por argumentos ou ambiente.',
    );
    return;
  }
  const o = options(args);
  if (['inspect', 'verify'].includes(command)) {
    const manifest = JSON.parse(await regular(path.resolve(o['--public']), 8192));
    const issuer = validatePublic(manifest);
    const bytes = await regular(path.resolve(o['--file']), 8192),
      result = new LicenseVerifier([issuer]).verify(bytes, o['--device']);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exitCode = 1;
    return;
  }
  const root = await safeLocation(o['--vault']);
  if (command === 'init') {
    await confirm(
      'GERAR',
      'Gerar chave Ed25519 DEFINITIVA neste local. Nao use repositorio, nuvem ou pasta temporaria. Guarde a senha em local seguro.',
    );
    let a, b;
    try {
      a = await secret('Senha forte (minimo 16 caracteres)');
      b = await secret('Repita a senha');
      passwordCheck(a);
      if (a.length !== b.length || !timingSafeEqual(a, b)) throw Error('PASSWORD_MISMATCH');
      try {
        await fs.mkdir(root, { mode: 0o700 });
      } catch (e) {
        if (e.code !== 'EEXIST') throw e;
      }
      console.log(
        JSON.stringify(
          await IssuerVault.initialize(root, a, { keyId: o['--key-id'], purpose: 'production' }),
          null,
          2,
        ),
      );
    } finally {
      a?.fill(0);
      b?.fill(0);
    }
    return;
  }
  if (command === 'unlock') {
    await confirm('DESBLOQUEAR', 'Remover somente lock comprovadamente sem processo ativo.');
    console.log(JSON.stringify(await IssuerVault.unlockStale(root)));
    return;
  }
  const password = await secret('Senha do cofre');
  let vault;
  try {
    vault = await IssuerVault.open(root, password);
    password.fill(0);
    if (command === 'public-info') console.log(JSON.stringify(vault.publicInfo(), null, 2));
    else if (command === 'export-public') {
      console.log(JSON.stringify(await vault.exportPublic(o['--output']), null, 2));
    } else if (command === 'history') console.log(JSON.stringify(vault.history(), null, 2));
    else if (command === 'issue' || command === 'transfer') {
      if (command === 'transfer' && !o['--previous']) throw Error('TRANSFER_SOURCE_REQUIRED');
      await confirm(
        command === 'transfer' ? 'TRANSFERIR' : 'EMITIR',
        `Cliente: ${o['--customer']}\nDispositivo: ${o['--device']}\nPermanente. Transferencia offline NAO revoga automaticamente a licenca antiga.`,
      );
      console.log(
        JSON.stringify(
          await vault.emit({
            customerId: o['--customer'],
            deviceId: o['--device'],
            licenseId: o['--license-id'],
            issuedAt: o['--issued-at'],
            keyId: o['--key-id'],
            previousLicenseId: command === 'transfer' ? o['--previous'] : undefined,
            notes: o['--notes'],
          }),
          null,
          2,
        ),
      );
    } else if (command === 'resend') {
      await confirm('REENVIAR', 'Reexportar os mesmos bytes, sem criar outra licenca.');
      console.log(JSON.stringify(await vault.resend(o['--license-id']), null, 2));
    } else if (command === 'recover') {
      await confirm('RECUPERAR', 'Retomar exportacoes pendentes sem duplicar licencas.');
      console.log(JSON.stringify(await vault.recover(), null, 2));
    } else if (command === 'backup') {
      await safeLocation(o['--output']);
      await confirm('COPIAR', 'Copiar o cofre CRIPTOGRAFADO completo para outro local seguro.');
      console.log(JSON.stringify(await vault.backup(o['--output'])));
    } else throw Error('UNKNOWN_COMMAND');
  } finally {
    password.fill(0);
    vault?.close();
  }
}
if (require.main === module)
  main().catch((error) => {
    const rawCode =
      typeof error.code === 'string'
        ? error.code
        : /^[A-Z0-9_]+$/.test(error.message)
          ? error.message
          : 'OWNER_OPERATION_FAILED';
    const code = /^[A-Z0-9_]+$/.test(rawCode) ? rawCode : 'OWNER_OPERATION_FAILED';
    console.error('Operacao nao concluida:', code);
    process.exitCode = 1;
  });
module.exports = { safeLocation };
