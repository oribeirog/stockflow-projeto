const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { parseArgs, prerequisites } = require('../scripts/diagnostics/financeiro-cli.cjs');
const root = path.resolve(__dirname, '..');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));

test('E5.1 benchmark defaults to one small cooperative run, with bounded timeout', () => {
  assert.deepEqual(parseArgs([]), {
    volume: 10,
    variant: 'cooperative',
    permitLarge: false,
    previousRunId: '',
    timeout: 60,
  });
  for (const args of [
    ['--volume=501'],
    ['--timeout-seconds=0'],
    ['--timeout-seconds=241'],
    ['--variant=unknown'],
    ['--unknown'],
    ['--variant=reference', '--volume=100'],
    ['--volume=500'],
    ['--reopen=real-profile'],
  ])
    assert.throws(() => parseArgs(args));
  assert.equal(parseArgs(['--volume=500', '--permit-large']).timeout, 240);
});

function completed(volume) {
  return [
    {
      guard: { reason: 'NATURAL_EXIT', exitCode: 0, variant: 'cooperative', volume },
      result: { runId: String(volume), revision: 'receipts-checkpoints', schema: 7, batchSize: 1 },
      phases: [
        { phase: 'integrity-end' },
        { phase: 'after-close', open: false },
        { phase: 'exit', normal: true, code: 0 },
      ],
    },
    {
      guard: { reason: 'NATURAL_EXIT', exitCode: 0, variant: 'reopen' },
      result: { previousRunId: String(volume), integrity: true, reopened: 2 },
      phases: [],
    },
  ];
}
test('E5.1 large volumes require closed databases, natural exit and two verified reopenings', () => {
  const runs = [10, 25, 50, 100].flatMap(completed);
  assert.deepEqual(prerequisites(runs, 250), [10, 25, 50, 100]);
  assert.throws(() => prerequisites(runs, 500), /250/);
  assert.deepEqual(prerequisites([...runs, ...completed(250)], 500), [10, 25, 50, 100, 250]);
  for (const mutate of [
    (r) => (r[0].guard.reason = 'MEMORY_LIMIT'),
    (r) => (r[0].guard.exitCode = 1),
    (r) => r[0].phases.pop(),
    (r) => r[0].phases.shift(),
    (r) => (r[0].phases[1].open = true),
    (r) => (r[0].result.schema = 6),
    (r) => (r[1].result.reopened = 1),
    (r) => (r[1].guard.reason = 'TIME_LIMIT'),
  ]) {
    const broken = structuredClone(runs);
    mutate(broken);
    assert.throws(() => prerequisites(broken, 250), /10/);
  }
});

function supervised(t, args) {
  const result = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-File', path.join(root, 'scripts/diagnostics/supervise.ps1'), ...args],
    { cwd: root, windowsHide: true, encoding: 'utf8', timeout: 30000 },
  );
  assert.ifError(result.error);
  const records = fs
    .readdirSync(path.join(root, '.cache/e5-1'), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => {
      const directory = path.join(root, '.cache/e5-1', d.name),
        file = path.join(directory, 'guard.json');
      return fs.existsSync(file) ? [{ directory, guard: read(file) }] : [];
    });
  const match = records.find((r) => result.stdout.includes(r.guard.runId));
  if (!match && /Insufficient free physical memory/.test(result.stderr)) {
    t.skip('Supervisor refused workload before starting a child: insufficient free RAM.');
    return null;
  }
  assert(match, result.stderr || result.stdout);
  return { ...match, process: result };
}
const windows = { skip: process.platform !== 'win32' };

test('E5.1 external deadline stops only the identified diagnostic child', windows, (t) => {
  // Separate synthetic control, never an application process. It also expires by itself.
  const control = spawn(process.execPath, ['-e', 'setTimeout(()=>{},30000)'], {
    windowsHide: true,
    stdio: 'ignore',
  });
  try {
    const run = supervised(t, ['-Worker', 'watchdog-test', '-TimeoutSeconds', '1']);
    if (!run) return;
    assert.equal(run.guard.reason, 'TIME_LIMIT');
    assert.equal(run.process.status, 1);
    assert.equal(read(path.join(run.directory, 'waiting.json')).pid, run.guard.pid);
    assert(run.guard.creationDate);
    assert(run.guard.command.includes(run.guard.runId));
    assert.throws(() => process.kill(run.guard.pid, 0));
    assert.doesNotThrow(() => process.kill(control.pid, 0));
  } finally {
    control.kill();
  }
});

test(
  'E5.1 cooperative worker closes naturally and reopens the exact synthetic snapshot twice',
  windows,
  (t) => {
    const run = supervised(t, [
      '-Volume',
      '10',
      '-Variant',
      'cooperative',
      '-BatchSize',
      '1',
      '-TimeoutSeconds',
      '20',
    ]);
    if (!run) return;
    assert.equal(run.guard.reason, 'NATURAL_EXIT');
    assert.equal(run.process.status, 0);
    const phases = fs
      .readFileSync(path.join(run.directory, 'phases.jsonl'), 'utf8')
      .trim()
      .split('\n')
      .map(JSON.parse);
    for (const phase of [
      'generation-start',
      'generation-end',
      'queries-start',
      'queries-end',
      'integrity-end',
      'report-write-end',
      'finally-enter',
      'before-close',
      'after-close',
      'before-exit',
      'exit',
    ])
      assert(
        phases.some((p) => p.phase === phase),
        phase,
      );
    assert(phases.some((p) => p.phase === 'after-close' && p.open === false));
    assert(phases.some((p) => p.phase === 'exit' && p.normal && p.code === 0));
    const reopened = supervised(t, [
      '-Volume',
      '10',
      '-Variant',
      'reopen',
      '-PreviousRunId',
      run.guard.runId,
      '-TimeoutSeconds',
      '20',
    ]);
    if (!reopened) return;
    assert.equal(reopened.process.status, 0);
    assert.equal(read(path.join(reopened.directory, 'result.json')).reopened, 2);
  },
);

for (const variant of ['injected', 'locked'])
  test(
    `E5.1 ${variant} publication failure preserves schema5, photos and official recovery`,
    windows,
    (t) => {
      // Independent lock handshakes, not retries: any failure fails the test.
      for (let attempt = 0; attempt < (variant === 'locked' ? 3 : 1); attempt++) {
        const run = supervised(t, ['-Worker', 'fs', '-Variant', variant, '-TimeoutSeconds', '20']);
        if (!run) return;
        assert.equal(run.process.status, 0);
        const result = read(path.join(run.directory, 'result.json'));
        assert.equal(result.failure.code, 'EPERM');
        assert.equal(result.originalSchema, 5);
        assert.equal(result.finalSchema, 7);
        assert(result.logicalDataPreserved && result.photosPreserved && result.reopened);
        assert.equal(result.explicitFdsAtEnd, 0);
        assert(result.protections.some((n) => n.includes('.assets.partial-')));
        if (variant === 'locked') {
          assert.equal(result.lockObservation.shareDelete, false);
          assert.equal(result.lockObservation.renameError, 'EPERM');
        }
      }
    },
  );
