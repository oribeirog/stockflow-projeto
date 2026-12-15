// Developer-only bounded benchmark entry. No application/IPC surface.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
function parseArgs(args) {
  const options = { volume: 10, variant: 'cooperative', permitLarge: false, previousRunId: '' };
  for (const arg of args) {
    if (arg === '--permit-large') options.permitLarge = true;
    else if (arg === '--profile-sql') options.profileSql = true;
    else if (arg.startsWith('--volume=')) options.volume = Number(arg.slice(9));
    else if (arg.startsWith('--timeout-seconds=')) options.timeout = Number(arg.slice(18));
    else if (arg.startsWith('--variant=')) options.variant = arg.slice(10);
    else if (arg.startsWith('--reopen=')) {
      options.previousRunId = arg.slice(9);
      options.variant = 'reopen';
    } else if (arg.startsWith('--recover=')) {
      options.previousRunId = arg.slice(10);
      options.variant = 'recover-interrupted';
    } else if (arg.startsWith('--check-prerequisites=')) options.check = Number(arg.slice(22));
    else throw Error('Argumento desconhecido do benchmark.');
  }
  if (![10, 25, 50, 100, 250, 500].includes(options.volume)) throw Error('Volume não permitido.');
  if (!['cooperative', 'reference', 'reopen', 'recover-interrupted'].includes(options.variant))
    throw Error('Variante inválida.');
  if (options.variant === 'reference' && options.volume > 50)
    throw Error('Referência síncrona limitada a 50; excesso já reproduzido e preservado.');
  if (
    ['reopen', 'recover-interrupted'].includes(options.variant) &&
    !/^[0-9a-f-]{36}$/.test(options.previousRunId)
  )
    throw Error('runId sintético necessário.');
  if (
    options.volume >= 250 &&
    !['reopen', 'recover-interrupted'].includes(options.variant) &&
    !options.permitLarge &&
    !options.check
  )
    throw Error('Volume grande exige --permit-large e pré-requisitos aprovados.');
  options.timeout ??= options.volume === 500 ? 240 : options.volume === 250 ? 180 : 60;
  if (!Number.isInteger(options.timeout) || options.timeout < 1 || options.timeout > 240)
    throw Error('Timeout deve estar entre 1 e 240 segundos.');
  if (options.check !== undefined && ![250, 500].includes(options.check))
    throw Error('Pré-requisitos somente para 250/500.');
  return options;
}
function prerequisites(runs, volume) {
  const required = volume === 500 ? [10, 25, 50, 100, 250] : [10, 25, 50, 100];
  const validExit = (r) => r.guard.reason === 'NATURAL_EXIT' && r.guard.exitCode === 0;
  const complete = (n) =>
    runs.some(
      (r) =>
        validExit(r) &&
        r.guard.variant === 'cooperative' &&
        r.guard.volume === n &&
        r.result?.revision === 'receipts-checkpoints' &&
        r.result.batchSize === 1 &&
        r.result.schema === 7 &&
        r.phases.some((p) => p.phase === 'integrity-end') &&
        r.phases.some((p) => p.phase === 'after-close' && p.open === false) &&
        r.phases.some((p) => p.phase === 'exit' && p.normal === true && p.code === 0) &&
        runs.some(
          (v) =>
            validExit(v) &&
            v.guard.variant === 'reopen' &&
            v.result?.previousRunId === r.result.runId &&
            v.result.integrity === true &&
            v.result.reopened === 2,
        ),
    );
  const missing = required.filter((n) => !complete(n));
  if (missing.length)
    throw Error('Faltam execução normal e duas reaberturas nos volumes: ' + missing.join(', '));
  return required;
}
function loadRuns() {
  const base = path.join(root, '.cache/e5-1');
  if (!fs.existsSync(base)) return [];
  return fs
    .readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => {
      const folder = path.join(base, d.name);
      if (!fs.existsSync(path.join(folder, 'guard.json'))) return [];
      const guard = read(path.join(folder, 'guard.json'));
      const result = fs.existsSync(path.join(folder, 'result.json'))
        ? read(path.join(folder, 'result.json'))
        : null;
      const phases = fs.existsSync(path.join(folder, 'phases.jsonl'))
        ? fs
            .readFileSync(path.join(folder, 'phases.jsonl'), 'utf8')
            .trim()
            .split('\n')
            .filter(Boolean)
            .map(JSON.parse)
        : [];
      return [{ guard, result, phases }];
    });
}
function main(args) {
  try {
    const o = parseArgs(args);
    if (o.check) {
      console.log('BENCHMARK_PREREQUISITES_OK', prerequisites(loadRuns(), o.check).join(','));
      return;
    }
    if (o.volume >= 250 && !['reopen', 'recover-interrupted'].includes(o.variant))
      prerequisites(loadRuns(), o.volume);
    if (process.platform !== 'win32') throw Error('Supervisor desta homologação exige Windows.');
    const command = [
      '-NoProfile',
      '-File',
      path.join(__dirname, 'supervise.ps1'),
      '-Volume',
      String(o.volume),
      '-Variant',
      o.variant,
      '-BatchSize',
      '1',
      '-TimeoutSeconds',
      String(o.timeout),
      '-MaxWorkingSetMB',
      '512',
      '-MaxPrivateMB',
      '768',
    ];
    if (o.previousRunId) command.push('-PreviousRunId', o.previousRunId);
    if (o.profileSql) command.push('-ProfileSql');
    if (o.permitLarge) command.push('-PermitLarge');
    const result = spawnSync('powershell.exe', command, {
      cwd: root,
      windowsHide: true,
      stdio: 'inherit',
    });
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { main, parseArgs, prerequisites, loadRuns };
