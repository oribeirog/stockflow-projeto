# Evidências E.5.2 — Segurança de dependências

Coleta defensiva em 12/12/2026. Dados sintéticos; sem provas de exploração,
sem banco comercial habitual e sem acesso ao emissor privado. Este conjunto não
constitui aprovação de distribuição ou homologação física.

- `baseline.json`: HEAD, hashes anteriores e manifests realmente instalados,
  diferenciados dos registros condicionais/opcionais do lockfile.
- `registry-current.json` e `build-consumer-current.json`: versões publicadas,
  origens, integridades e requisitos de consumidores, sem instalar forks.
- `advisories-current.json`: metadados oficiais GitHub, datas e faixas revisadas;
  distingue avisos unreviewed. `cve-records.json`: registros CNA publicados,
  sem descrições de exploração ou payloads.
- `audit-*-before.json` / `audit-*-after.json`: saídas npm completas, incluindo
  alertas propagados. Não tomar a contagem como certificação.
- `runtime-trace-*.json`: módulos carregados e chamadas observadas no roundtrip
  sintético do caminho documental XLSX/CSV, sem registrar conteúdo de células.
- `lock-comparison.json` e `promotion.json`: resolução selecionada e hashes
  dos nove arquivos promovidos após testes em cópia isolada.
- `candidate-environment.json`: ENOENT de ambiente reproduzido antes/depois;
  não é evidência de resolução do EPERM histórico FS-01.
- `asar-*.json`: inventários reais antes/depois; verificação de versão/código
  não equivale a aprovação de segurança.
- `validacoes.json`: comandos, saídas, contagens e marcadores observados.
- `preservacao.json`: comparação dos arquivos anteriores, relatório como
  prefixo preservado, HEAD/índice e artefatos anteriores conservados.
- `experiment-log-index.json`: índice SHA-256 dos logs locais em
  `.cache/e5-2/`, incluindo falhas e alternativas rejeitadas. Os logs brutos
  ficam fora do pacote; cópias `.cache/e52-*` são ambientes descartáveis.

## Reproduzir os recortes seguros

Usar Node/npm da versão declarada no projeto e um checkout/perfil de ensaio.
Não executar scripts históricos de prova técnica nem benchmarks financeiros.

```powershell
npm.cmd ci
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npm.cmd run build
node --test --test-concurrency=1 tests/dependency-security.test.cjs tests/dependency-package-audit.test.cjs tests/planilhas-catalogo.test.cjs
node --test --test-concurrency=1 tests/*.test.cjs
npm.cmd run test:licenciamento
npm.cmd run test:ui
npm.cmd run test:cadastros
node scripts/smoke.mjs
node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico
node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --supervised-development
node scripts/backup-restauracao-smoke.mjs --impressao --licenciamento-comercial
npm.cmd run pack -- --config.directories.output=release/e52-development
node scripts/verify-package.mjs release/e52-development/win-unpacked/resources/app.asar
node scripts/dependency-package-audit.mjs release/e52-development/win-unpacked/resources/app.asar .cache/e5-2/asar-recheck.json --require-patched
node scripts/backup-restauracao-smoke.mjs --package --package-directory=release/e52-development --planilhas-catalogo
node scripts/backup-restauracao-smoke.mjs --package --package-directory=release/e52-development --impressao
```

Pack usa `--dir`, não cria instalador. Não abrir o executável de teste fora do
harness com LOCALAPPDATA habitual. Ensaios de impressão usam backend simulado;
não homologam papel. Audits npm retornam código 1 quando há alertas; npm ls
retorna 0 na árvore selecionada. O relatório principal registra as restrições
novas para metadados/formatação em arquivos XLSX e os riscos não resolvidos.
