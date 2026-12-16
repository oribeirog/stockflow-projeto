// Build -> public provisioning (when authorized) -> NSIS -> existing ASAR audit.
// Neither kind is commercially released: the NSIS warning and name are mandatory.
import { spawnSync } from 'node:child_process';
import { readFileSync, lstatSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { environment } from './env.mjs';

const args = process.argv.slice(2);
const kind = args.shift();
if (!['--validation', '--commercial'].includes(kind))
  throw Error('Explicit installer kind required');
const publics = [];
while (args.length) {
  if (args.shift() !== '--public' || !args[0]) throw Error('Use --public PUBLIC_MANIFEST.json');
  publics.push(args.shift());
}
if (kind === '--commercial' && !publics.length)
  throw Error('Commercial installer requires an independently reviewed public manifest');
if (kind === '--validation' && publics.length)
  throw Error('Validation build cannot provision issuers');
if (!process.env.npm_execpath)
  throw Error('Run through npm.cmd run installer:validation or installer:commercial');
const run = (script, parameters = []) => {
  const result = spawnSync(process.execPath, [script, ...parameters], {
    stdio: 'inherit',
    env: environment(),
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
};
run(process.env.npm_execpath, ['run', 'build']);
if (kind === '--commercial') {
  // Use the existing official public-only validator. Never read a vault or key.
  const { writeBuildProfile } = await import('./license-build-profile.mjs');
  const manifests = publics.map((file) => {
    const info = lstatSync(file);
    if (!info.isFile() || info.isSymbolicLink() || info.size > 8192)
      throw Error('PUBLIC_MANIFEST_INVALID');
    return JSON.parse(readFileSync(file, 'utf8'));
  });
  const profile = writeBuildProfile('commercial', manifests);
  console.log('COMMERCIAL_PUBLIC_PROFILE_PROVISIONED', profile.issuers.length);
}
const output = `release/5.2-${kind === '--commercial' ? 'commercial-validation' : 'development-validation'}`;
run('scripts/package.mjs', [
  ...(kind === '--commercial' ? ['--commercial'] : []),
  `--config.directories.output=${output}`,
]);
run('scripts/verify-package.mjs', [
  resolve(output, 'win-unpacked/resources/app.asar'),
  ...(kind === '--commercial' ? ['--commercial'] : []),
]);
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const installer = resolve(
  output,
  `MENARSS-Gestao-Comercial-${pkg.version}-x64-VALIDACAO-NAO-DISTRIBUIR-Setup.exe`,
);
console.log('INSTALLER_VALIDATION_ONLY', installer);
console.log('INSTALLER_SHA256', createHash('sha256').update(readFileSync(installer)).digest('hex'));
