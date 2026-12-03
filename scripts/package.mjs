import { spawnSync } from 'node:child_process';
import { environment } from './env.mjs';
import { createRequire } from 'node:module';
import { validateBuildProfile } from './license-build-profile.mjs';
const require = createRequire(import.meta.url);
const kind = process.argv.includes('--commercial')
  ? 'commercial'
  : process.argv.includes('--isolated-test')
    ? 'isolated-test'
    : 'development';
try {
  validateBuildProfile(
    require('../dist/electron/services/licensing/build-profile.js').LICENSE_BUILD_PROFILE,
    kind,
  );
} catch {
  console.error('Empacotamento bloqueado: perfil de licenciamento nao provisionado ou inadequado.');
  process.exit(1);
}
const args = process.argv.slice(2).filter((a) => !['--commercial', '--isolated-test'].includes(a));
const result = spawnSync(
  process.execPath,
  ['node_modules/electron-builder/cli.js', '--win', '--x64', '--publish', 'never', ...args],
  { stdio: 'inherit', env: environment() },
);
process.exit(result.status ?? 1);
