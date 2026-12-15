# Diagnósticos E.5.1

Harnesses de desenvolvimento, sem superfície IPC e sem acesso ao perfil comercial.
Exigem Windows, Node e o build Electron já existente (`npm.cmd run build:electron`).
Não executam impressão, emissor ou provas de exploração.

O benchmark financeiro executa **um volume por comando**, com dados sintéticos:

```powershell
npm.cmd run benchmark:financeiro -- --volume=10
node scripts/benchmark-financeiro.cjs --volume=10 --reopen=<runId>
```

Repetir manualmente para 25, 50 e 100 somente após conferir saída normal, memória,
integridade e duas reaberturas do anterior. O supervisor grava `guard.json`, fases,
memória Windows e relatório em `.cache/e5-1/<execução>`. As bases ficam em
`.local-data/test/e51-financeiro-*`; os arquivos são preservados, nunca reciclados.
O arquivo histórico `.cache/benchmark-financeiro.json` não é sobrescrito. O antigo
`benchmark-financeiro-ui.mjs` ainda lê esse arquivo histórico e não é parte deste
diagnóstico; não confundir seus dados com uma execução nova.

`--recover=<runId>`, junto do volume original, somente abre duas vezes uma base
sintética própria cuja execução foi interrompida pelo supervisor. Confere schema,
reconciliação, integridade e snapshot entre aberturas, sem gerar novas vendas.
Esse resultado declara `benchmarkCompleted: false` e não satisfaz pré-requisitos
de conclusão do benchmark.

250/500 exigem `--permit-large` e evidências dos volumes menores com encerramento
natural, fechamento, integridade e duas reaberturas. 500 também exige 250. Não há
progressão nem repetição automática. A referência síncrona é limitada a 50 na CLI.
O caminho normal usa checkpoints assíncronos entre transações do harness e entre
consultas, sem GC forçado nem alteração dos serviços ou fórmulas comerciais.
Cada comando usa uma base nova e somente um estágio. A sequência histórica
50→200→500 acumulava consultas e recebimentos na mesma base; estes ensaios
independentes não são uma reprodução integral dessa sequência e não a homologam.

Limites padrão: working set 512 MiB, memória privada 768 MiB, timeout de 60 s nos
volumes pequenos, 180 s em 250 e 240 s em 500. Há reserva inicial de RAM e piso de
512 MiB durante o ensaio. Os limites são amostrados: pode ocorrer ultrapassagem
entre amostras. O supervisor externo valida PID, comando, UUID e criação antes
de parar exclusivamente seu filho. Uma interrupção não é aprovação, mesmo que o
relatório tenha sido gravado. Não aumentar limites para mascarar uma falha.

O probe de filesystem permite uma única execução controlada:

```powershell
powershell.exe -NoProfile -File scripts/diagnostics/supervise.ps1 -Worker fs -Variant plain
powershell.exe -NoProfile -File scripts/diagnostics/supervise.ps1 -Worker fs -Variant injected
powershell.exe -NoProfile -File scripts/diagnostics/supervise.ps1 -Worker fs -Variant locked
```

`injected` lança EPERM somente na publicação do staging sintético; `locked` mantém
um arquivo desse staging aberto por um helper Windows sem compartilhamento Delete.
O helper valida o marcador de propriedade do perfil e libera o handle em `finally`,
com prazo próprio. O teste confere falha segura, origem schema5 intacta e posterior
abertura oficial schema7. Essa abertura posterior é explícita no ensaio; não há
retry no produto. `-Location external` cria **apenas** uma nova raiz sintética em
LOCALAPPDATA/Temp, conforme autorização E.5.1; não muda a localização do produto.

Regressões pequenas, sem benchmark pesado:

```powershell
node --test --test-concurrency=1 tests/diagnostic-lifecycle.test.cjs
```

O caso de watchdog usa um filho fixo sem banco e confirma que um segundo processo
sintético continua vivo. A ausência de RAM impede o workload antes de iniciá-lo;
o teste registra skip e isso deve constar como não executado, nunca como aprovação.

## E.5.3 — Atribuição de SQL e custo por operação

Instrumentação **opcional**, apenas no processo filho sintético:

```powershell
node scripts/benchmark-financeiro.cjs --volume=25 --profile-sql
# Conferir saída/recursos/integridade e reabrir explicitamente antes de avançar.
node scripts/benchmark-financeiro.cjs --volume=25 --reopen=<runId>
```

Repetir manualmente para 50 e 100. Considerar 250 apenas após analisar os menores,
com `--permit-large` e os pré-requisitos existentes. A opção não autoriza nem
inicia 500; não há série, retry ou ampliação de limites automática.

`sql-profile.json` fica na pasta UUID já usada em `.cache/e5-1`. Registra:

- Templates SQL sem parâmetros, contagem e tempo de prepare/get/all/run,
  quantidade de linhas retornadas e stack da primeira preparação de cada template.
- Escopos síncronos de reconciliação e métodos oficiais, com tempo inclusivo e
  exclusivo dos escopos filhos. Não somar tempos inclusivos como independentes.
- Operações sintéticas de venda, devolução e recebimento, sem DTOs/nomes/valores
  comerciais, além de grupos de consultas e fases.

O profiler usa WeakMap e não retém statements ou resultados. Não mede quantos
statements estão vivos. Iteradores são contados na criação, não na sua consumação;
PRAGMA/exec/controle transacional que não passam pelo prepare público não entram
na contagem de execuções. Os callbacks da instrumentação mantêm `this`, resultados,
exceções e transações originais. Não há cache/reuso no produto nem supressão de SQL.

O custo da instrumentação e da gravação de checkpoints faz parte do tempo externo.
O grupo bruto `generation-receipts` inclui também quatro consultas de contagem e
identificação executadas logo após a geração; para atribuir estritamente recebimentos,
usar os contadores das operações `receipt`. Números de fases não são uma amostra
estatística de CPU e a stack por template é somente a primeira ocorrência.

Testes pequenos de transparência/defaults/rollback:

```powershell
node --test --test-concurrency=1 tests/diagnostic-sql-profile.test.cjs
```

Medições, correlação com as reaberturas, propostas ainda não implementadas e
ressalvas: `docs/pre-5.2-e5-homologacao-geral.md`, seção E.5.3. O supervisor e o
worker continuam em caminhos de desenvolvimento excluídos do pacote.
