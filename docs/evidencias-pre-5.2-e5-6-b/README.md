# Evidências E.5.6-B — Build Windows

Atualização restrita da toolchain. Distribuição comercial continua bloqueada;
SEC-BUILD permanece pendente por glob e sua propagação. SEC-PROD/FS-01 não foram
encerrados; PERF-01 continua mitigada com ressalvas.

- `baseline.json`: HEAD, índice, 902 hashes e cinco ASARs anteriores.
- `installed.json` / `installed-after.json`: versões e dependências efetivas.
- `registry.json`, `compatible-lines.json`, `releases-current.json`: metadados
  oficiais, linhas antigas, requisitos Node e alternativas de consumidores.
- `advisories-current.json`: 26 avisos revisados, faixas e datas reconsultadas.
- `audit-*-before.json` / `audit-*-final.json`: completo e produção, sem ocultar
  alertas residuais. Código 1 do audit é esperado pelos avisos remanescentes.
- `advisory-decisions.json`: cada aviso confrontado com todas as cópias instaladas,
  distinguindo correção por versão e a pendência glob.
- `reproducibilidade.json`: manifests/lock idênticos no experimento e main;
  duas instalações limpas e duas árvores válidas.
- `lock-comparison.json`: oito registros de build alterados/oito removidos;
  registros de produção intactos.
- `residual-build.json`: cadeia remanescente, patches atuais do consumidor e
  incompatibilidade de contrato callback/Promise que impede override cego.
- `tar-prefix.json`: criação com prefix/portable/lista ["."] e extração strip 1.
- `consumer-contracts.json`: APIs efetivamente utilizadas, hashes e limites da
  validação do worker; nenhuma compilação C++ completa alegada.
- `matcher-equivalence.json`: resumo de 5.466 decisões idênticas de seleção;
  casos completos ignorados em cache, com hash para conferência local.
- `promotion.json`: pré-condições e arquivos promovidos; cópia experimental sem
  emissor, com apenas o validador público requerido pelo auditor existente.
- `asar-experiment-comparison.json` / `asar-final-comparison.json`: nomes e bytes
  de todos os arquivos; somente metadados de package.json diferentes do baseline.
- `asar-current.json`: inventário das dependências realmente distribuídas.
- `validacoes.json`: comandos executados, horários, códigos e resultados.
- `experimentos.json`: tentativas rejeitadas/erros intermediários e resolução,
  sem apagar evidências ou confundi-los com validações finais aprovadas.
- `rollback.json`: restauração exclusiva dos manifests/teste e reinstalação;
  dry-run aprovado, não aplicado. Reversão reintroduz riscos conhecidos.
- `preservacao.json`: fontes, preflight, financeiro, arquivos protegidos e
  artefatos anteriores intactos, índice vazio e extensão somente do relatório.
- `logs-locais.json`: hashes dos logs locais, inclusive falhas intermediárias.
- `artefato.md`: pacote de desenvolvimento e limites para homologação controlada.

Testes permanentes: `tests/build-toolchain.test.cjs` e adaptação do teste tar em
`tests/dependency-security.test.cjs` ao contrato real node-gyp 13. As verificações
originais de conteúdo, filtro, strip e streaming continuam. Os testes só usam
arquivos sintéticos, memória ou servidor loopback próprio; não buscam payloads,
não executam PoCs, não disparam papel ou o benchmark de 500 vendas.

Fontes primárias estão nas matrizes JSON e no relatório. Nenhuma dependência foi
editada manualmente em node_modules, nenhum fork foi adotado e não houve
`npm audit fix --force`. O experimento inicial amplo de minimatch foi rejeitado;
o candidato mantido usa seletores versionados e foi reinstalado por npm ci.

Bancos, workbooks, perfis, logs brutos e binários permanecem em pastas ignoradas.
Não estão nos arquivos candidatos ao Git. Não executar scripts históricos de
prova técnica. Não copiar dados reais, cofre ou licenças para reproduzir ensaios.
