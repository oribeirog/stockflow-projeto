# Evidências E.5.3 — Desempenho e estabilidade

Coleta de 14/12/2026, em perfis sintéticos isolados. Não constitui aprovação de
distribuição. PERF-01, FS-01, SEC-PROD e SEC-BUILD continuam pendentes.

- `baseline.json`: HEAD, Git, hashes dos 818 arquivos preexistentes. O bootstrap
  desta própria coleta foi explicitamente excluído, após verificar seu hash.
- `execucoes.json`: volumes 25/50/100/250, controle sem profiler em 50,
  reaberturas, três probes FS e hashes dos logs individuais por UUID.
- `sql-25.json`, `sql-50.json`, `sql-100.json`, `sql-250.json`: templates sem
  parâmetros, contagens, tempos, scopes e operações. Não contêm linhas comerciais.
- `query-plans.json`: EXPLAIN QUERY PLAN somente leitura sobre a base sintética
  de 250, sem criação de índices ou alteração de SQL comercial.
- `validacoes.json`: comandos reais de regressão, códigos e marcadores. O lote
  geral contém os recortes dirigidos; não somar como testes distintos.
- `preservacao.json`: hashes finais, preservação da E.5/E.5.1/E.5.2 e do prefixo
  anterior do relatório, dependências/lock, migrações e domínio intactos.

Os logs brutos e bancos ficam ignorados em `.cache/e5-1`, `.cache/e5-3` e
`.local-data/test/e51-financeiro-*` / `MENARSS-E51-fs-*`. Nenhuma evidência anterior
foi sobrescrita. Não houve benchmark 500 nesta rodada, impressão física, acesso
à base habitual, chave privada, cofre ou alteração do produto.

O código de instrumentação está em `scripts/diagnostics/sql-profile.cjs` e é
ativado por `--profile-sql` na CLI existente. O supervisor mantém limites externos
por PID/comando/runId/criação. A sequência não é automática: conferir fechamento,
recursos, integridade e reaberturas antes de avançar cada volume.

Tempos inclusivos de scopes se sobrepõem. Prepares não são statements vivos;
WeakMap não retém statements/linhas. Há overhead de instrumentação e gravação.
PRAGMA/exec/controle de transação não entram na contagem da API prepare pública.
O grupo bruto de recebimentos inclui quatro consultas posteriores de contagem;
os contadores das operações `receipt` distinguem esse trabalho. As latências
não são promessa para outro equipamento, catálogo ou topologia financeira.

Ver a seção E.5.3 do relatório para medições, interpretação, proposta que requer
autorização antes de mudar o domínio, limites da evidência e procedimento FS.
