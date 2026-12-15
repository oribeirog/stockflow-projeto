# Evidências E.5.5-A — Uma execução isolada de 500 vendas

Resultado: aprovado no cenário ensaiado; PERF-01 mitigada com ressalvas.
Não representa aprovação do cumulativo 50→200→500, Electron prolongado, notebook
do cliente ou distribuição comercial. FS-01/SEC-PROD/SEC-BUILD permanecem pendentes.

- `baseline.json`: HEAD, status, SHA-256 de 853 arquivos, três JS e quatro ASARs.
- `precondicoes.json`: hashes E.5.4, oito evidências candidatas anteriores,
  pré-requisitos, RAM disponível, ausência de benchmark concorrente e limites.
- `execucao.json`: tentativa única, UUID/PID/criação, métricas e lifecycle verificado.
- `sql-profile.json`: profiler existente completo, sem parâmetros/rows comerciais.
- `memoria-fases.json` / `memoria-windows.json`: memória JS/nativa e amostras Windows.
- `reaberturas.json`: duas aberturas oficiais, snapshots integrais idênticos e exit 0.
- `integridade-projecoes.json`: inventário adicional readonly da mesma base, projeções
  oficiais, reconciliações e digests das 26 tabelas, sem gravar dados comerciais.
- `comparacao-referencia-250.json`: referência anterior da candidata; não é A/B de 500.
- `evidencias-brutas.json`: caminhos relativos e hashes dos logs UUID preservados.
- `validacoes.json`: verificações atuais e distinção das suítes E.5.4 não repetidas.
- `preservacao.json`: prefixo do relatório, arquivos/builds/ASARs anteriores intactos,
  índice vazio e nenhuma alteração de produto/dependências.

Execução: `3fc4db72-fbe3-44e4-9838-bd2c6c903a4c`.
Reaberturas: `3fe8c577-b115-450b-b65d-0472478cdc19`.

Os bancos/logs brutos continuam em `.local-data/test/e51-financeiro-*` e
`.cache/e5-1/perf-500-*`; auxiliares em `.cache/e5-5-a`. Dados exclusivamente
sintéticos; nenhuma evidência anterior foi sobrescrita. A tentativa foi protegida
por criação exclusiva de marcador, sem retry. Não executar novamente o comando
500 desta documentação sem nova autorização. A aprovação considera o fechamento
e o exit natural após a escrita do relatório, não apenas o arquivo de resultados.
