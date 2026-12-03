import fs from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { validatePublic } = require('../owner-tools/licensing/public.cjs');
export function validateBuildProfile(profile, expected) {
  if (!profile || Object.keys(profile).sort().join(',') !== 'enforcement,issuers,kind,provenance')
    throw Error('BUILD_PROFILE_INVALID');
  if (
    !profile ||
    !['development', 'isolated-test', 'commercial'].includes(profile.kind) ||
    (expected && profile.kind !== expected)
  )
    throw Error('BUILD_PROFILE_MISMATCH');
  if (!Array.isArray(profile.issuers) || !Array.isArray(profile.provenance))
    throw Error('BUILD_PROFILE_INVALID');
  if (profile.kind === 'development') {
    if (
      profile.enforcement !== 'preparation' ||
      profile.issuers.length ||
      profile.provenance.length
    )
      throw Error('DEVELOPMENT_PROFILE_INVALID');
    return profile;
  }
  if (
    profile.enforcement !== 'enforced' ||
    !profile.issuers.length ||
    profile.issuers.length !== profile.provenance.length
  )
    throw Error('COMMERCIAL_PROVISIONING_REQUIRED');
  const ids = new Set();
  profile.provenance.forEach((p, i) => {
    const issuer = validatePublic(
      p,
      profile.kind === 'commercial' ? 'production' : 'isolated-test',
    );
    if (
      ids.has(issuer.keyId) ||
      JSON.stringify(issuer) !== JSON.stringify(profile.issuers[i]) ||
      (profile.kind === 'commercial' &&
        /(^|[-_.])(test|teste|ephemeral|isolated)([-_.]|$)/i.test(issuer.keyId))
    )
      throw Error('ISSUER_PROVISIONING_INVALID');
    ids.add(issuer.keyId);
  });
  return profile;
}
export function buildProfileSource(profile) {
  return `"use strict";\nconst p=${JSON.stringify(profile)};\nfor(const i of p.issuers)Object.freeze(i);Object.freeze(p.issuers);Object.freeze(p.provenance);\nexports.LICENSE_BUILD_PROFILE=Object.freeze(p);\n`;
}
export function decodeBuildProfile(source) {
  const text = source.replaceAll('\r\n', '\n');
  const match = /^"use strict";\nconst p=(\{[^\n]+\});\n/.exec(text);
  if (match) {
    const profile = JSON.parse(match[1]);
    if (buildProfileSource(profile) !== text) throw Error('BUILD_PROFILE_CODE_REJECTED');
    validateBuildProfile(profile);
    return profile;
  }
  // Only accept the exact trusted development compiler output. Never evaluate
  // code extracted from an archive, even inside a VM.
  const ts = require('typescript');
  const expected = ts
    .transpileModule(fs.readFileSync('electron/services/licensing/build-profile.ts', 'utf8'), {
      fileName: 'build-profile.ts',
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    })
    .outputText.replaceAll('\r\n', '\n');
  if (text !== expected) throw Error('BUILD_PROFILE_CODE_REJECTED');
  return { kind: 'development', enforcement: 'preparation', issuers: [], provenance: [] };
}
export function writeBuildProfile(
  kind,
  manifests,
  target = 'dist/electron/services/licensing/build-profile.js',
) {
  const profile = {
    kind,
    enforcement: 'enforced',
    issuers: manifests.map((p) => validatePublic(p)),
    provenance: manifests,
  };
  validateBuildProfile(profile, kind);
  // Frozen constants only. No runtime file, environment, argv, or renderer inputs.
  fs.writeFileSync(target, buildProfileSource(profile));
  return profile;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2),
      paths = [];
    for (let i = 0; i < args.length; i += 2) {
      if (args[i] !== '--public' || !args[i + 1]) throw Error('USE_PUBLIC_MANIFEST_ONLY');
      paths.push(args[i + 1]);
    }
    if (!paths.length) throw Error('COMMERCIAL_PROVISIONING_REQUIRED');
    const manifests = paths.map((p) => {
      const s = fs.lstatSync(p);
      if (!s.isFile() || s.isSymbolicLink() || s.size > 8192)
        throw Error('PUBLIC_MANIFEST_INVALID');
      return JSON.parse(fs.readFileSync(p, 'utf8'));
    });
    writeBuildProfile('commercial', manifests);
    console.log('COMMERCIAL_PUBLIC_PROFILE_PROVISIONED', manifests.length);
  } catch {
    console.error('Build comercial bloqueado: falta provisionamento publico legitimo e revisado.');
    process.exitCode = 1;
  }
}
