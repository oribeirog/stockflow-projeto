const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { join, resolve } = require('node:path');
const Database = require('better-sqlite3');
const { fixture, cadastro } = require('./helpers/estoque-fixture.cjs');
const { dataNascimentoCivil } = require('../dist/shared/pessoa-values');
const { createCatalogService } = require('../dist/electron/services/catalogos');
const { openDatabase } = require('../dist/electron/infrastructure/database');
const {
  migrations,
  migrateDatabase,
  inspectDatabase,
} = require('../dist/electron/infrastructure/database/migrate');
const { snapshot } = require('./helpers/financeiro-consulta-fixture.cjs');

test('E.2 civil date rules: empty, today, leap centuries, invalid values and local calendar', () => {
  const today = new Date(2026, 11, 4, 0, 5);
  for (const date of ['0001-01-01', '2000-02-29', '2024-02-29', '2026-12-04'])
    assert.equal(dataNascimentoCivil(date, today), date);
  for (const empty of ['', null]) assert.equal(dataNascimentoCivil(empty, today), null);
  for (const invalid of [
    undefined,
    0,
    {},
    [],
    true,
    ' ',
    '1900-02-29',
    '2100-02-29',
    '2023-02-29',
    '2024-02-30',
    '2026-04-31',
    '0000-01-01',
    '2020-00-01',
    '2020-13-01',
    '2020-01-00',
    '2026-12-05',
    '9999-12-31',
    '04/12/2026',
    '2026-12-04T00:00:00Z',
    '2000-02-29\n',
    '2000-02-29\r',
  ])
    assert.throws(() => dataNascimentoCivil(invalid, today));
});

for (const kind of ['CLIENTE', 'FORNECEDOR']) {
  test(`E.2 ${kind}: create, read, edit, legacy omission, explicit clear, invalid IPC and reopen`, async (t) => {
    const f = await fixture(t),
      cat = f.catalog;
    const empty = cat.savePerson(kind, cadastro({ nome: 'Somente nome' }));
    assert.equal(empty.dataNascimento, null);
    const original = cadastro({ nome: 'Nascimento de teste', dataNascimento: '2000-02-29' });
    const saved = cat.savePerson(kind, original);
    assert.equal(saved.dataNascimento, '2000-02-29');
    assert.equal(cat.getPerson(kind, saved.id).dataNascimento, '2000-02-29');
    assert.equal(
      cat.listPeople(kind, {}).find((p) => p.id === saved.id).dataNascimento,
      '2000-02-29',
    );
    cat.savePerson(
      kind,
      cadastro({ id: saved.id, nome: saved.nome, dataNascimento: '1996-12-31' }),
    );
    cat.savePerson(kind, cadastro({ id: saved.id, nome: saved.nome, ativo: false }));
    assert.equal(cat.getPerson(kind, saved.id).dataNascimento, '1996-12-31');
    assert.deepEqual(cat.savePerson(kind, original), saved, 'Original idempotent result');
    const { criarHandlersCadastros } = require('../dist/electron/ipc/cadastros');
    const handler = criarHandlersCadastros(f.db, 'test').get(
      `cadastros:${kind === 'CLIENTE' ? 'clientes' : 'fornecedores'}:salvar`,
    );
    const before = snapshot(f.db);
    for (const dataNascimento of [
      '2023-02-29',
      '1900-02-29',
      '2026-04-31',
      '9999-01-01',
      123,
      {},
      '2024-2-29',
      '2000-02-29\n',
    ]) {
      const result = handler(cadastro({ nome: 'Inválido', dataNascimento }));
      assert.equal(result.error.code, 'VALIDATION');
      assert(!result.error.message.includes(String(dataNascimento)));
      assert.equal(snapshot(f.db), before);
    }
    f.db.close();
    const db = await openDatabase(f.directory, 'test');
    try {
      const reopened = createCatalogService(db, 'test');
      assert.equal(reopened.getPerson(kind, saved.id).dataNascimento, '1996-12-31');
      for (const clear of [null, '']) {
        reopened.savePerson(
          kind,
          cadastro({ id: saved.id, nome: saved.nome, dataNascimento: clear }),
        );
        assert.equal(reopened.getPerson(kind, saved.id).dataNascimento, null);
      }
    } finally {
      db.close();
    }
  });
}

const project = (value, version) =>
  JSON.parse(value).map(([name, rows]) => [
    name,
    rows
      .filter((r) => name !== 'schema_migrations' || r.versao <= version)
      .map((r) => {
        const x = { ...r };
        if (name === 'clientes' || name === 'fornecedores') delete x.data_nascimento;
        if (version === 5 && name === 'produtos') delete x.unidade_comercial;
        if (version === 5 && name === 'itens_documento') delete x.unidade_historica;
        return x;
      }),
  ]);

test('E.2 official schema 6→7 opening preserves every old row, IDs, photos, sequences and cached person reply', async () => {
  const old = await require('./helpers/approved-v6.cjs').legacyFixture6();
  const root = fs.mkdtempSync(resolve('.local-data/test/nascimento-migration-'));
  fs.cpSync(old.paths.data, join(root, 'data'), { recursive: true });
  fs.cpSync(old.paths.images, join(root, 'images'), { recursive: true });
  const legacyDb = new Database(join(root, 'data/mnr-perfumes.db'));
  const legacyService = require(
    join(
      require('./helpers/approved-v6.cjs').approvedRuntime6(),
      'dist/electron/services/catalogos',
    ),
  ).createCatalogService(legacyDb, 'test');
  const legacyCommand = cadastro({ nome: 'Comando legado sem nascimento' });
  const legacyResult = legacyService.savePerson('CLIENTE', legacyCommand);
  const previous = snapshot(legacyDb);
  const sequences = legacyDb.prepare('SELECT * FROM sqlite_sequence ORDER BY name').all();
  legacyDb.close();
  const db = await openDatabase(join(root, 'data'), 'test', undefined, join(root, 'images'));
  try {
    assert.equal(inspectDatabase(db).version, 7);
    assert.deepEqual(project(snapshot(db), 6), project(previous, 6));
    assert.deepEqual(db.prepare('SELECT * FROM sqlite_sequence ORDER BY name').all(), sequences);
    for (const table of ['clientes', 'fornecedores']) {
      assert.equal(
        db.prepare(`SELECT count(*) n FROM ${table} WHERE data_nascimento IS NOT NULL`).get().n,
        0,
      );
      assert.throws(() => db.prepare(`UPDATE ${table} SET data_nascimento=?`).run('2023-02-29'));
    }
    const cat = createCatalogService(db, 'test');
    assert(!Object.hasOwn(legacyResult, 'dataNascimento'));
    assert.deepEqual(cat.savePerson('CLIENTE', legacyCommand), legacyResult);
  } finally {
    db.close();
  }
});

test('E.2 migration 0007 rolls back first ALTER and markers when second statement fails', async () => {
  const root = fs.mkdtempSync(resolve('.local-data/test/nascimento-rollback-'));
  const db = new Database(join(root, 'mnr-perfumes.db'));
  try {
    await migrateDatabase(
      db,
      { directory: root, existed: false, appVersion: 'test' },
      migrations.slice(0, 6),
    );
    const before = snapshot(db),
      sql = migrations[6].sql.replace(
        'ALTER TABLE fornecedores',
        'INSERT INTO nonexistent VALUES(1); ALTER TABLE fornecedores',
      );
    await assert.rejects(
      migrateDatabase(db, { directory: root, existed: true, appVersion: 'test' }, [
        ...migrations.slice(0, 6),
        { ...migrations[6], sql },
      ]),
    );
    assert.equal(snapshot(db), before);
    assert.equal(db.pragma('user_version', { simple: true }), 6);
    assert(!db.pragma('table_info(clientes)').some((c) => c.name === 'data_nascimento'));
  } finally {
    db.close();
  }
});

for (const version of [5, 6, 7]) {
  test(`E.2 official backup schema ${version} restores to 7 preserving finance/photos/license and source archive`, async (t) => {
    const { backupFixture } = require('./helpers/backup-fixture.cjs');
    const { BackupController } = require('../dist/electron/services/backup/controller');
    const {
      recoverAndOpen,
      selectedPaths,
      selection,
      recoveryPaths,
    } = require('../dist/electron/services/backup/control');
    const { readArchive } = require('../dist/electron/services/backup/format');
    const { hashFile } = require('../dist/electron/services/backup/io');
    const f = await backupFixture(t, true);
    for (const kind of ['CLIENTE', 'FORNECEDOR'])
      f.cycle.cat.savePerson(kind, cadastro({ nome: kind, dataNascimento: '2000-02-29' }));
    const licenseDir = join(f.root, 'licensing');
    fs.mkdirSync(licenseDir);
    const license = join(licenseDir, 'license.menarss-license');
    fs.writeFileSync(license, 'isolated preservation sentinel');
    const licenseBefore = fs.readFileSync(license);
    let archive = join(f.outputs, 'current.mnrbackup'),
      sourceState = snapshot(f.db);
    const controller = new BackupController({
      root: f.root,
      db: f.db,
      photos: f.photos,
      version: 'test',
      protectedRoots: [f.root],
      chooseBackup: async () => archive,
      chooseRestore: async () => archive,
      restart: () => {},
      openProtections: async () => {},
    });
    if (version === 7) await controller.create();
    else {
      const old =
        version === 5
          ? await require('./helpers/catalogo-v5-fixture.cjs').legacyFixture()
          : await require('./helpers/approved-v6.cjs').legacyFixture6();
      archive = old.archive;
      sourceState = old.stateA;
    }
    assert.equal((await readArchive(archive)).schema, version);
    const original = await hashFile(archive);
    const review = await controller.inspect();
    await controller.restore({ token: review.token, confirmacao: 'RESTAURAR' });
    f.db.close();
    for (let n = 0; n < 2; n++) {
      const opened = await recoverAndOpen(f.root, 'test');
      try {
        assert.equal(opened.db.pragma('user_version', { simple: true }), 7);
        if (version === 7) assert.equal(snapshot(opened.db), sourceState);
        else assert.deepEqual(project(snapshot(opened.db), version), project(sourceState, version));
        for (const table of ['clientes', 'fornecedores'])
          assert.equal(
            opened.db
              .prepare(`SELECT count(*) n FROM ${table} WHERE data_nascimento IS NOT NULL`)
              .get().n,
            version === 7 ? 1 : 0,
          );
        const media = opened.db
          .prepare('SELECT f.* FROM foto_arquivos f JOIN produto_fotos p ON p.foto_id=f.id')
          .all();
        assert(media.length > 0);
        for (const photo of media)
          assert(fs.existsSync(join(opened.images, 'objects', photo.id + '.image')));
        assert.equal(opened.db.pragma('integrity_check', { simple: true }), 'ok');
        assert.deepEqual(opened.db.pragma('foreign_key_check'), []);
        assert.deepEqual(fs.readFileSync(license), licenseBefore);
        assert.equal(
          resolve(selectedPaths(f.root, await selection(f.root)).data),
          resolve(opened.data),
        );
      } finally {
        opened.db.close();
      }
    }
    assert.deepEqual(await hashFile(archive), original);
    assert(fs.readdirSync(recoveryPaths(f.root).protection).some((p) => p.endsWith('.mnrbackup')));
  });
}

test('E.2 resumes a genuine schema-5 pending plan already prepared as 6 by the previous executable', async () => {
  const { spawnSync } = require('node:child_process');
  const old = await require('./helpers/catalogo-v5-fixture.cjs').legacyFixture();
  const v5 = require('./helpers/approved-v5.cjs').approvedRuntime();
  const v6 = require('./helpers/approved-v6.cjs').approvedRuntime6();
  const root = fs.mkdtempSync(resolve('.local-data/test/nascimento-pending6-'));
  for (const dir of ['data', 'images'])
    fs.cpSync(join(old.root, dir), join(root, dir), { recursive: true });
  const db5 = await require(join(v5, 'dist/electron/infrastructure/database')).openDatabase(
    join(root, 'data'),
    'test',
    undefined,
    join(root, 'images'),
  );
  const photos = require(join(v5, 'dist/electron/services/fotos')).createFotoService(
    db5,
    join(root, 'images'),
    'test',
  );
  const Controller5 = require(
    join(v5, 'dist/electron/services/backup/controller'),
  ).BackupController;
  const controller = new Controller5({
    root,
    db: db5,
    photos,
    version: 'test',
    protectedRoots: [root],
    chooseBackup: async () => undefined,
    chooseRestore: async () => old.archive,
    restart: () => {},
    openProtections: async () => {},
  });
  const review = await controller.inspect();
  await controller.restore({ token: review.token, confirmacao: 'RESTAURAR' });
  db5.close();
  const child = spawnSync(
    process.execPath,
    [
      '-e',
      `
    const base=process.argv[1],root=process.argv[2];
    const io=require(base+'/dist/electron/services/backup/io');
    const control=require(base+'/dist/electron/services/backup/control');
    const original=io.durableJson;
    io.durableJson=async(path,...args)=>{if(path===control.recoveryPaths(root).active)process.exit(42);return original(path,...args);};
    control.recoverAndOpen(root,'test').then(r=>{r.db.close();process.exit(43);}).catch(e=>{console.error(e);process.exit(1);});
  `,
      v6,
      root,
    ],
    { encoding: 'utf8', timeout: 60000, windowsHide: true },
  );
  assert.equal(child.status, 42, child.stderr);
  const { recoveryPaths, recoverAndOpen } = require('../dist/electron/services/backup/control');
  const p = recoveryPaths(root),
    binding = join(p.plans, review.token + '.upgrade.json');
  const preserved = fs.readFileSync(binding);
  const legacyUpgrade = JSON.parse(preserved);
  const { validateSet } = require('../dist/electron/services/backup/format');
  assert.equal((await validateSet(join(p.sets, legacyUpgrade.id))).manifest.schema, 6);
  const opened = await recoverAndOpen(root, 'test');
  try {
    assert.equal(opened.db.pragma('user_version', { simple: true }), 7);
    assert.deepEqual(project(snapshot(opened.db), 5), project(old.stateA, 5));
    assert.deepEqual(fs.readFileSync(binding), preserved);
    assert.equal(
      JSON.parse(fs.readFileSync(join(p.plans, review.token + '.done.json'))).status,
      'restaurado',
    );
    assert(fs.existsSync(join(p.protection, review.token + '.mnrbackup')));
  } finally {
    opened.db.close();
  }
});
