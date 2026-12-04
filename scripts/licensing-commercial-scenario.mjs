// All signing happens in this external owner/test process. No IPC replacement.
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createRequire } from 'node:module';
import { randomBytes, createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { writeBuildProfile } from './license-build-profile.mjs';
import { selectTheme } from './theme-scenario.mjs';
import { pause } from './exportacoes-cdp.mjs';
const require = createRequire(import.meta.url),
  { IssuerVault } = require('../owner-tools/licensing/vault.cjs');
const { canonicalEnvelope } = require('../dist/electron/services/licensing/core');
const { deviceCodeFromUuid } = require('../dist/electron/services/licensing/device-code');
const { LICENSE_OPERATION_CLASSES } = require('../dist/electron/services/licensing/access-policy');
const protectedCalls = [];
for (const [file, group, namespace] of [
  ['cadastros-ipc', 'CANAIS_CADASTROS', 'cadastros'],
  ['vendas-ipc', 'CANAIS_VENDAS', 'vendas'],
  ['compras-ipc', 'CANAIS_COMPRAS', 'compras'],
  ['estoque-ipc', 'CANAIS_ESTOQUE', 'estoque'],
  ['financeiro-ipc', 'CANAIS_FINANCEIRO', 'financeiro'],
  ['correcoes-ipc', 'CANAIS_CORRECOES', 'correcoes'],
  ['correcoes-compras-ipc', 'CANAIS_CORRECOES_COMPRAS', 'correcoesCompras'],
  ['estornos-estoque-ipc', 'CANAIS_ESTORNOS_ESTOQUE', 'estornosEstoque'],
  ['fotos', 'CANAIS_FOTOS', 'fotos'],
  ['planilhas-catalogo', 'CANAIS_PLANILHAS_CATALOGO', 'planilhasCatalogo'],
]) {
  const walk = (value, api) => {
    for (const [name, entry] of Object.entries(value)) {
      if (typeof entry === 'object') walk(entry, api + '.' + name);
      else if (LICENSE_OPERATION_CLASSES[entry] === 'commercial-write')
        protectedCalls.push({ channel: entry, expression: api + '.' + name + '({})' });
    }
  };
  walk(require('../dist/shared/' + file)[group], 'window.mnrApi.' + namespace);
}
assert.equal(protectedCalls.length, 31);
const hash = (b) => createHash('sha256').update(b).digest('hex');
export async function prepareCommercialTest(packaged) {
  mkdirSync('.local-data/test', { recursive: true });
  const owner = mkdtempSync(resolve('.local-data/test/issuer-d3-')),
    password = Buffer.from(randomBytes(32).toString('base64'));
  const profilePath = 'dist/electron/services/licensing/build-profile.js',
    previous = readFileSync(profilePath);
  let vault;
  try {
    await IssuerVault.initialize(owner, password, {
      keyId: 'ephemeral-e2e-d3',
      purpose: 'isolated-test',
    });
    vault = await IssuerVault.open(owner, password);
    password.fill(0);
    writeBuildProfile('isolated-test', [vault.publicInfo().manifest]);
    if (packaged) {
      const p = spawnSync(
        process.execPath,
        [
          'scripts/package.mjs',
          '--isolated-test',
          '--dir',
          '-c.directories.output=release/licensing-isolated',
        ],
        { stdio: 'inherit', windowsHide: true },
      );
      assert.equal(p.status, 0);
      const a = spawnSync(
        process.execPath,
        [
          'scripts/verify-package.mjs',
          'release/licensing-isolated/win-unpacked/resources/app.asar',
          '--isolated-test',
        ],
        { stdio: 'inherit', windowsHide: true },
      );
      assert.equal(a.status, 0);
    }
    return {
      vault,
      owner,
      cleanup() {
        vault.close();
        writeFileSync(profilePath, previous);
      },
    };
  } catch (e) {
    vault?.close();
    password.fill(0);
    writeFileSync(profilePath, previous);
    throw e;
  }
}
async function licensePage(ctx) {
  await ctx.e("location.hash='#/configuracoes/licenca'");
  await ctx.until(
    "!!document.querySelector('#licenca-situacao')&&!document.querySelector('#licenca-importar button').disabled",
  );
}
async function importLicense(ctx, file, message) {
  await ctx.m(`__open.push(${JSON.stringify(file)})`);
  await ctx.e("document.querySelector('#licenca-importar button').click()");
  await ctx.until(
    `document.querySelector('#licenca-mensagem')?.innerText.includes(${JSON.stringify(message)})&&!document.querySelector('#licenca-importar button').disabled`,
  );
}
async function capture(ctx, name) {
  const dir = join('.cache/licensing-d3', ctx.mode);
  mkdirSync(dir, { recursive: true });
  const r = await ctx.call('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(dir, name + '.png'), Buffer.from(r.data, 'base64'));
}
export async function commercialStart(ctx, owner) {
  await licensePage(ctx);
  const status = await ctx.e('window.mnrApi.licenca.consultar()');
  assert.equal(status.data.accessMode, 'enforced');
  assert.equal(status.data.buildKind, 'isolated-test');
  assert.equal(status.data.issuerConfigured, true);
  assert.equal(status.data.state, 'absent');
  const before = ctx.snapshot();
  const denied = [];
  for (const { channel, expression } of protectedCalls) {
    const birthCommand = {
      operacaoId: 'e2-unlicensed-' + channel.split(':')[1],
      motivo: 'Ensaio E2 sem licen?a',
      dados: { nome: 'Ensaio E2', dataNascimento: '2000-02-29' },
    };
    const input = /^cadastros:(clientes|fornecedores):salvar$/.test(channel)
      ? expression.replace('{}', JSON.stringify(birthCommand))
      : expression;
    const r = await ctx.e(input);
    assert.equal(r.error.code, 'LICENSE_REQUIRED');
    denied.push(channel);
  }
  assert.equal(ctx.snapshot(), before);
  assert((await ctx.e('window.mnrApi.vendas.listar({})')).ok);
  assert((await ctx.e('window.mnrApi.backup.estado()')).ok);
  const unlicensedBackup = join(ctx.outputs, 'unlicensed-recovery.mnrbackup');
  await ctx.m(`__save.push(${JSON.stringify(unlicensedBackup)})`);
  assert((await ctx.e('window.mnrApi.backup.criar()')).ok);
  await ctx.readArchive(unlicensedBackup);
  assert.equal(ctx.snapshot(), before);
  await ctx.until(
    "document.querySelector('mnr-license-notice').innerText.includes('É necessário ativar')",
  );
  await capture(ctx, 'sem-licenca-bloqueio');
  const code = await ctx.e("document.querySelector('#licenca-codigo').innerText");
  await ctx.e("document.querySelector('#licenca-copiar button').click()");
  await ctx.until(
    "document.querySelector('#licenca-mensagem')?.innerText.includes('Código copiado')",
  );
  assert.equal(await ctx.m('__e.clipboard.readText()'), code);
  const issued = await owner.vault.emit({ customerId: 'e2e-store-d3', deviceId: code });
  await importLicense(ctx, issued.file, 'Licença verificada e salva');
  assert.equal((await ctx.e('window.mnrApi.licenca.consultar()')).data.state, 'active');
  const stored = join(ctx.root, 'licensing/license.menarss-license'),
    original = readFileSync(issued.file),
    licenseHash = hash(original);
  const other = await owner.vault.emit({
    customerId: 'other-device-test',
    deviceId: deviceCodeFromUuid('87654321-abcd-4321-9876-123456789abc'),
  });
  await importLicense(ctx, other.file, 'outro computador');
  assert.equal(hash(readFileSync(stored)), licenseHash);
  const bad = JSON.parse(original);
  bad.payload.customerId = 'tampered';
  const badFile = join(owner.owner, 'tampered.menarss-license');
  writeFileSync(badFile, canonicalEnvelope(bad));
  await importLicense(ctx, badFile, 'assinatura da licença');
  assert.equal(hash(readFileSync(stored)), licenseHash);
  // Disk tampering after a previous valid status must not reuse cached authority.
  writeFileSync(stored, canonicalEnvelope(bad));
  assert.equal(
    (await ctx.e('window.mnrApi.vendas.salvarRascunho({})')).error.code,
    'LICENSE_REQUIRED',
  );
  const resent = await owner.vault.resend(issued.licenseId);
  await importLicense(ctx, resent.file, 'Licença verificada e salva');
  assert.equal(hash(readFileSync(stored)), licenseHash);
  for (const theme of ['dark', 'light']) {
    await selectTheme(ctx, theme);
    await licensePage(ctx);
    await capture(ctx, 'ativado-' + theme);
    assert.equal(
      await ctx.e('document.documentElement.scrollWidth<=document.documentElement.clientWidth+1'),
      true,
    );
  }
  return {
    licenseHash,
    denied,
    deviceCodeHash: hash(Buffer.from(code)),
    licenseId: issued.licenseId,
  };
}
export async function commercialCheckpoint(ctx, state) {
  assert.equal((await ctx.e('window.mnrApi.licenca.consultar()')).data.state, 'active');
  assert.equal(
    hash(readFileSync(join(ctx.root, 'licensing/license.menarss-license'))),
    state.licenseHash,
  );
}
export async function commercialFinish(ctx, state, manifest) {
  await commercialCheckpoint(ctx, state);
  assert.equal(manifest.schema, 7);
  assert(manifest.files.every((f) => !f.path.includes('licens')));
  const sale = await ctx.e(
    `(async()=>{const d=await window.mnrApi.vendas.salvarRascunho({operacaoId:crypto.randomUUID(),motivo:'Ensaio D3 autorizado',dados:{modalidadeVenda:'A_VISTA',dataComercial:'2026-10-01',itens:[{produtoId:${ctx.productId},quantidade:1,valorUnitarioCentavos:100000,motivo:'Ensaio D3 autorizado'}]}});if(!d.ok)return d;const r=await window.mnrApi.vendas.revisarPlano({id:d.data.id,versaoEsperada:d.data.versao,comEntrada:false,pagamentos:[{formaPagamentoId:${ctx.paymentId},valorCentavos:100000}],parcelas:[]});if(!r.ok)return r;const {comEntrada,...plan}=r.data.plano;return window.mnrApi.vendas.confirmar({operacaoId:crypto.randomUUID(),motivo:'Ensaio D3 autorizado',dados:{...plan,revisao:r.data.revisao}});})()`,
  );
  assert(sale.ok, JSON.stringify(sale));
  assert.equal(sale.data.estado, 'CONFIRMADO');
  await ctx.e(`location.hash='#/vendas/${sale.data.id}'`);
  await ctx.until(
    "!!document.querySelector('mnr-venda-editor') || document.querySelector('main').innerText.includes('Confirmada')",
  );
  await pause(100);
  await capture(ctx, 'venda-confirmada-autorizada');
  writeFileSync(
    join('.cache/licensing-d3', ctx.mode, 'result.json'),
    JSON.stringify(
      {
        mode: ctx.mode,
        build: 'isolated-test',
        enforced: true,
        deniedWithoutMutation: state.denied,
        deviceCodeHash: state.deviceCodeHash,
        licenseHash: state.licenseHash,
        issuerToolExternal: true,
        noIpcReplacement: true,
        firstAutomaticOpening: true,
        secondOpening: true,
        backupExcluded: true,
        backupWithoutLicense: true,
        confirmedSaleId: sale.data.id,
        productionIssuerTested: false,
      },
      null,
      2,
    ),
  );
  console.log('D3_ENFORCED_END_TO_END_OK', ctx.mode);
}
