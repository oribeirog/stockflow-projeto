# Evidências E.5.4 — Otimização controlada do Financeiro

Dados sintéticos e perfis isolados. Não constitui liberação comercial, conclusão
de PERF-01 em 500 ou homologação física. Nenhum benchmark de 500 foi executado.

- `baseline.json`: HEAD, Git e SHA-256 dos 831 arquivos anteriores, incluindo as
  alterações E.5–E.5.3 ainda não commitadas.
- `medicoes.json`: pares contemporâneos de 25/50/100/250, duas reaberturas por
  execução, fases, memória, scopes, contagens e hashes de logs por UUID.
- `sql-templates.json`: os 163 templates SQL sem parâmetros e sua primeira stack.
- `equivalencia-desempenho.json`: igualdade verificada de projeções comerciais,
  execuções/linhas/erros por template e contagens observadas de chamadas.
- `controles-sem-profiler.json`: par adicional em 50 sem instrumentação SQL;
  o baseline usa exclusivamente o build anterior congelado no processo de teste.
- `corpo-reconciliacao.json`: comparação estrutural da AST/literais SQL,
  normalizando somente o argumento db→reader. Nenhuma validação/SQL omitido.
- `equivalencia-cenarios.json`: respostas, checkpoints, estado de todas as tabelas,
  auditoria/operações, rollback/replay e cópia SQLite/reaberturas iguais.
- `tests/fixtures/financial-read-equivalence.json` no repositório é o golden obtido
  do baseline, com clock e comandos controlados, sem dados comerciais reais.
- `fixture-inicial.json` / `diferencas-relogio-inicial.json`: investigação dos
  erros dos ensaios novos, sem descartar diferenças sem examinar sua origem.
- `rollback.json`: plano de restauração exclusiva da candidata. As cópias de fonte,
  script de rollback e build anterior ficam em `.cache/e5-4`. Conferência sem
  escrita validada; rollback não aplicado se a candidata permanece aceita.
- `validacoes.json`: comandos/códigos/contagens/marcadores das regressões finais.
- `asar-*.json`: inventário e verificação do novo pacote, sem executar módulos
  arquivados durante inspeção; o funcionamento é ensaiado separadamente.
- `preservacao.json`: hashes finais, prefixo anterior do relatório, fontes
  protegidos, dependências e artefatos anteriores intactos, índice vazio.
- `logs-locais.json`: índice dos logs de desenvolvimento; falhas intermediárias
  também são mantidas. Não entram no ASAR.

Os bancos, WALs, backups e exportações brutas permanecem nas pastas ignoradas
`.local-data/test` e `.cache/e5-1`/`.cache/e5-4`. Nenhuma evidência antiga foi
sobrescrita. Não executar scripts de prova técnica históricos. Não abrir o pacote
de ensaio com o LOCALAPPDATA comercial habitual.

A reprodução usa os comandos do relatório e o diagnóstico E.5.3, um volume por
vez. Não há progressão automática. A instrumentação permanece igual nos dois
lados, com limites externos; picos de memória são amostrados e tempos inclusivos
se sobrepõem. Os testes de impressão usam spool simulado, não saída física.

PERF-01, FS-01, SEC-PROD e SEC-BUILD continuam pendentes. O ganho até 250 não
autoriza executar 500 nem distribuir o aplicativo comercialmente.
