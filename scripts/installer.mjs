// Build -> public provisioning (when authorized) -> NSIS -> existing ASAR audit.
// Validation stays the default. Definitive packaging is explicit and requires
// the owner's recorded conditional risk acceptance; it never publishes/installs.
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
let definitive = false;
while (args.length) {
  const option = args.shift();
  if (option === '--release' && !definitive) {
    definitive = true;
    continue;
  }
  if (option !== '--public' || !args[0]) throw Error('Use --public PUBLIC_MANIFEST.json');
  publics.push(args.shift());
}
if (definitive && kind !== '--commercial')
  throw Error('Definitive installer requires the commercial profile');
if (kind === '--commercial' && !publics.length)
  throw Error('Commercial installer requires an independently reviewed public manifest');
if (kind === '--validation' && publics.length)
  throw Error('Validation build cannot provision issuers');
if (definitive) {
  const decision = JSON.parse(readFileSync('docs/evidencias-pre-5.2-e5-6-c/decisao.json', 'utf8'));
  if (
    decision.ownerRiskAccepted !== true ||
    !decision.ownerAcceptance?.conditional ||
    !['SEC-PROD', 'SEC-BUILD', 'FS-01'].every((id) =>
      decision.ownerAcceptance.records?.some(
        (record) =>
          record.id === id &&
          record.status === 'ACEITO COM RESTRIÇÕES' &&
          record.date &&
          record.responsible &&
          record.conditions?.length,
      ),
    )
  )
    throw Error('Definitive installer requires recorded owner risk decisions');
}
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
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const output = definitive
  ? `release/${pkg.version}-commercial`
  : `release/5.2-${kind === '--commercial' ? 'commercial-validation' : 'development-validation'}`;
run('scripts/package.mjs', [
  ...(kind === '--commercial' ? ['--commercial'] : []),
  `--config.directories.output=${output}`,
  ...(definitive
    ? [
        '--config.artifactName=MENARSS-Gestao-Comercial-${version}-${arch}-Setup.${ext}',
        '--config.nsis.uninstallDisplayName=MENARSS Gestão Comercial',
        '--config.nsis.include=build/installer-release.nsh',
      ]
    : []),
]);
run('scripts/verify-package.mjs', [
  resolve(output, 'win-unpacked/resources/app.asar'),
  ...(kind === '--commercial' ? ['--commercial'] : []),
]);
const installer = resolve(
  output,
  `MENARSS-Gestao-Comercial-${pkg.version}-x64-${definitive ? '' : 'VALIDACAO-NAO-DISTRIBUIR-'}Setup.exe`,
);
console.log(
  definitive ? 'INSTALLER_DEFINITIVE_DELIVERY_CONDITIONAL' : 'INSTALLER_VALIDATION_ONLY',
  installer,
);
console.log('INSTALLER_SHA256', createHash('sha256').update(readFileSync(installer)).digest('hex'));
