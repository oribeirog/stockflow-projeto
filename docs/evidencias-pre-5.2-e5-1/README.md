# Evidências E.5.1

Complementam [o relatório E.5](../pre-5.2-e 5-homologacao-geral.md). **PERF-01 e
FS-01 permanecem pendentes**; resultados de testes não liberam distribuição.

- `baseline.json`: HEAD, Git e SHA256 dos 776 arquivos existentes antes da E.5.1.
- `diagnostico-parcial.json`: registro histórico inicial, quando faltava RAM e
  nenhum workload havia sido iniciado. Não representa o resultado final.
- `execucoes.json`: metadados por UUID, guardas, fases relevantes, métricas,
  relatórios sintéticos e hashes dos logs brutos. Inclui falhas e interrupções.
- `validacoes.json`: comandos, resultados e hashes dos logs de regressão.
- `preservacao.json`: comparação com baseline, prefixo original do relatório,
  estado Git e preservação de produção/dependências/migrações/E.5 anterior.

Os bancos e logs brutos ficam ignorados em `.local-data/test` e `.cache/e5-1`;
nada disso é preparado para commit ou incorporado ao banco comercial. A única
raiz externa criada para comparação é temporária, sintética e marcada como
pertencente ao ensaio. Caminhos pessoais são omitidos dos resumos publicados.

Working set, memória privada Windows, RSS, heap JavaScript e external são medidas
distintas. Picos Windows são amostrados; execução sem amostra tem pico não medido,
mesmo quando o log antigo contém 0. `prepareCalls` conta chamadas observáveis,
não statements vivos. Recursos ativos não são inventário completo de handles OS.

Comparações entre bases diferentes usam projeção comercial normalizada, descrita
no relatório. Reaberturas da mesma base usam hash do snapshot completo. Os ensaios
de volume são independentes e não reproduzem integralmente a antiga sequência
cumulativa 50→200→500. A tentativa500 foi interrompida por prazo e não foi repetida.

A falha EBUSY de prontidão do novo helper e a correção de publicação do sinal
constam nas evidências. Não se confundem com a causa desconhecida do EPERM
histórico. Nenhum retry do produto, prova de exploração, impressão física ou
acesso a cofre/cliente foi executado nesta investigação.
