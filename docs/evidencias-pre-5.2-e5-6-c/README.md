# Evidências E.5.6-C — Glob legada

> Atualização de decisão em 16/12/2026: SEC-PROD, SEC-BUILD e FS-01 foram aceitos COM RESTRIÇÕES pelo proprietário, sem declaração de correção. Ver [registro formal](../evidencias-pre-5.2-e5-6-c/decisao.json) e [relatório 5.2](../5.2-instalador-windows.md). Os resultados e estados anteriores deste README são históricos. A entrega final continua condicionada.

Nenhuma candidata promovida. Produto/manifests/lock/testes permanentes intactos.
SEC-PROD e SEC-BUILD permanecem pendentes; distribuição comercial bloqueada.
Homologação física apenas no recorte controlado anterior, sem aceite automático.

- `baseline.json`: HEAD/índice e 932 arquivos + sete ASARs anteriores.
- `registry.json` / `compatible-lines.json`: versões, faixas, engines, datas e
  integridades oficiais; não são versões promovidas ao MENARSS.
- `advisories-current.json`: advisory revisado glob e aviso adicional de bundle,
  sem texto/payload de exploração.
- `installed-before.json`, `chains.json`, `trees.json`: cópias efetivas, caminhos
  de importação e grafo antes/depois idêntico; peer obrigatório distinto de target.
- `audit-*-before.json` / `audit-*-final.json`: completo 12 moderados, produção 5;
  código 1 esperado pelos avisos residuais, sem flags para esconder dependentes.
- `compatibility-results.json`: diferenças reais Windows/Unicode dos dois utils,
  erro Archiver/ExcelJS e erro do callback temp/rimraf. Entradas são comuns e
  sintéticas, sem reproduzir a condição de vulnerabilidade.
- `entry-comparison.json`: seis modelos/exportações por entrada, dados equivalentes;
  entrada oficial carrega glob, zero chamadas sync observadas nesse recorte.
  Ausência de chamada finita não prova ausência absoluta de risco.
- `target-dispatch.json`: seleção dir/NSIS/Squirrel real, fábricas nunca executadas;
  nenhum instalador gerado. Inclui a limitação do primeiro import interno do harness.
- `experiments/`: manifests e locks determinísticos das candidatas **rejeitadas**,
  somente para auditoria. Não aplicar no projeto principal, instalar aqui ou usar
  como pacote do cliente. Reprodução deve ocorrer em outra pasta isolada/cache.
- `install-results.json`: resoluções e npm ci dos três contratos mínimos.
- `asar-current.json` / `asar-preservation.json`: 98 manifests e seis módulos
  compilados idênticos ao build atual; ASAR E.5.6-B e binários não foram alterados.
- `validacoes.json`: execuções desta etapa separadas do baseline histórico E.5.6-B.
- `preservacao.json`: 931 arquivos anteriores intactos e relatório anterior
  preservado como prefixo; sete ASARs, índice, fontes e correções anteriores intactos.
- `logs-locais.json`: caminhos/hashes dos logs locais ignorados.
- `decisao.json`: estados e próximos passos, sem aceite de risco do proprietário.

A omissão global de peers foi instalada apenas no experimento, que deixou dois
peers obrigatórios ausentes e não foi promovido. O alvo Squirrel não ser usado
no pack --dir não torna seu peer opcional no manifesto atual. A entrada documental
interna/browser funcionar em seis casos tampouco elimina dependencies de ExcelJS
ou certifica sua compatibilidade Node completa.

Os scripts transitórios, processos, bancos de ensaio e arquivos de teste ficam
ignorados em `.cache/e5-6-c`, `.cache/e56c-experiments` e `.local-data/test`.
Não há banco real, chave, licença, workbook binário ou dado operacional nestas
evidências. Não executar provas históricas de exploração.

Rollback de produto não se aplica: nada foi promovido. Não instalar os locks
experimentais no produto, fazer reset/checkout global ou excluir evidências.
Não houve benchmark de 500 vendas, impressão física, novo pack, instalador,
commit, push ou início da 5.2.
