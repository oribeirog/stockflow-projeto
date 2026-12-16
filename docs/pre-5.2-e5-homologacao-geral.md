# Pré-5.2 E.5 — Auditoria geral e homologação do MENARSS

> Estado atualizado em 16/12/2026: SEC-PROD, SEC-BUILD e FS-01 **ACEITOS COM RESTRIÇÕES pelo proprietário**, sem declaração de correção. Instalador definitivo autorizado; entrega final condicionada à ativação no notebook, ausência de novos bloqueios e decisão informada sobre Authenticode. As conclusões anteriores são históricas; ver o registro de decisão ao final.

## Resultado e escopo

**Resultado geral: BLOQUEADO para distribuição comercial.** A auditoria de
dependências encontrou componentes com alertas altos no pacote e alertas da cadeia
de desenvolvimento sem mitigação integral comprovada. Isso é uma condição de
liberação, não uma afirmação de exploração demonstrada no MENARSS. Há também uma
pendência alta de estabilidade no encerramento do benchmark de 500 vendas. Os resultados
funcionais e as validações manuais são registrados separadamente.

**Fluxos comerciais principais: resultados discriminados por comando e cenário.**
A homologação geral de estabilidade permanece **pendente**, com o ensaio de volume
marcado como **FALHOU**, sem aprovação global inferida dos testes menores. O defeito
localizado no cabeçalho Unidade foi corrigido com regressão. Permanecem ainda a
falha visual em 640×480/200% e o checklist manual do notebook do cliente.
Os resultados funcionais aprovados não liberam a distribuição bloqueada.

A repetição geral terminou em **374/375** por `EPERM` na publicação de uma pasta
de proteção pré-migração schema 5 (**FS-01**). O teste focado passou em novo perfil,
mas a causa da falha de filesystem permanece pendente; não se declarou resolução.

Execução iniciada em 10/12/2026, horário de São Paulo; os arquivos de execução
registram horários ISO em UTC, que já indicam 11/12 em parte dos ensaios.
Objetivo: auditar estabilidade, integração e preparação para futura 5.2, sem
novas funcionalidades, redesign, migração, instalação ou alteração preventiva do
domínio. Não foram feitos commit ou push. Não foi acessado cofre privado,
chave de emissão definitiva ou banco comercial habitual.

## Baseline Git e ambiente

- HEAD inicial: `14ac589533f39edeab6c2ff457776a04dcd53946`,
  `feat: adiciona impressao termica de comprovantes nao fiscais`.
- E.4 confirmada no histórico como commit do proprietário; árvore e índice limpos.
- Baseline SHA-256 de **748 arquivos versionados**, scripts e ambiente em
  `.cache/e5/baseline.json`, criado antes de qualquer correção/documentação.
- Host: **Windows 10 x64, build 19045**, Node 26.13.0; Angular 22.2.4,
  Electron 43.8.6, TypeScript 6.0.2 e better-sqlite3 13.0.3 fixados no projeto.
- Schema **7**, migrações 0001–0007; backup formato 1, schemas oficiais 5/6/7.
- A raiz comercial continua `%LOCALAPPDATA%/MNR Software/MNR Perfumes`.
  Gerações de recuperação selecionam `data/images`; licença e preferências locais
  ficam separadas. Nenhum caminho foi movido ou redefinido.

AGENTS, README, relatórios de Vendas 4E.1, consolidação financeira 4E.2-E,
compras/estoque 4G.1–4G.3, relatórios/exportações, backup 5.1/complemento,
cadastros/planilhas/fotos, licenciamento D.1/D.2/D.3 e E.1–E.4 foram consultados.
Registros históricos de funcionalidades futuras não substituem os contratos e
código atuais. O encerramento E.4 é a fonte da homologação física de 10/12/2026.

## Inventário atual dos módulos

| Módulo                | Funcionalidades e limites atuais                                                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Produtos              | Cadastro, edição, preços/histórico, situação, SKU/código, marca/categoria/unidade, foto, busca/paginação e E.1                                      |
| Referências           | Marcas, categorias e formas de pagamento com normalização, duplicidade, edição e inativação                                                         |
| Unidades/situações    | Listas fechadas: UN/CX/PCT/KIT/PAR/FR e estados oficiais. Não existe CRUD independente de unidades/status; não foi criado nesta auditoria           |
| Clientes/fornecedores | Nome obrigatório, dados opcionais, documentos, edição/inativação/vínculos e nascimento civil E.2                                                    |
| Catálogo por planilha | Modelo, prévia, importação atômica e exportação reimportável XLSX/CSV; listas ativas de marcas/categorias e opções oficiais de unidade/status       |
| Fotografias           | JPEG/JPG/JFIF, PNG e WebP estático; orientação, alfa, normalização, limites, vínculo transacional e compatibilidade antiga                          |
| Compras               | Rascunho, fornecedor, custo/desconto/frete/despesas, revisão, confirmação, entrada oficial, histórico, devolução/cancelamento elegíveis             |
| Estoque               | Posição, custo médio, ledger, entradas/saídas, perda/contagem, ajustes/estornos elegíveis, filtros e reconciliação                                  |
| Vendas                | Rascunhos, itens, descontos, revisão, preço abaixo do custo com justificativa, vista/prazo/entrada, parcelas, confirmação e correções               |
| Financeiro            | Contas, recebimentos parciais/antecipados/múltiplos, alocações, estornos, reembolsos, vínculos e consolidação                                       |
| Gerencial             | 13 indicadores, séries, rankings, períodos/coortes, sete modelos oficiais de relatório e XLSX/PDF                                                   |
| E.3                   | HID por campo nas quatro telas, Enter restrito, consulta exata/parcial, FIFO compartilhada, incremento seguro e regras próprias de Compra/Venda     |
| E.4                   | Configuração local genérica, papel padrão/personalizado exclusivo, calibração, logo, prévia, oferta/automática explícita, segunda via e diagnóstico |
| Backup                | Cópia integral/fotos, hashes, staging, proteção pré-restauração, gate, reinício, recuperação, legado e política por dias de uso                     |
| Licença               | Ed25519 offline, identidade SMBIOS/código público, importação, validação a cada escrita e classificação D.3                                         |
| Shell/configurações   | Dez destinos principais, navegação/atalhos, Claro/Escuro, diagnóstico, licença, backup e impressão                                                  |

Não existem contas a pagar, conversão fracionária de unidades ou cadastros
arbitrários de status no domínio aprovado. A auditoria dessas referências verifica
o comportamento existente, sem inventar recursos. Somente nome é obrigatório
nos dados cadastrais de pessoas; justificativas de alteração continuam exigidas.
Produtos mantêm suas validações oficiais próprias.

## Matriz de cenários e rastreabilidade

Matriz completa: [matriz-cenarios.json](evidencias-pre-5.2-e5/matriz-cenarios.json), **71 casos**: 50 APROVADO; 3 FALHOU; 11 PENDENTE; 7 BLOQUEADO. Dois APROVADOS são relatos físicos históricos, identificados como tais. WIN-02 e UI-STRESS referem-se à mesma ocorrência visual; os sete casos SEC descrevem pacotes afetados, não sete vulnerabilidades independentes. A falha de volume está em REP-03. As nove verificações manuais não foram executadas pelo agente.

| Módulo                    | Aprovados | Falharam | Bloqueados | Pendentes |
| ------------------------- | --------- | -------- | ---------- | --------- |
| Cadastros                 | 4         | 0        | 0          | 0         |
| E.2                       | 2         | 0        | 0          | 0         |
| Catálogo                  | 2         | 0        | 0          | 0         |
| Fotografias               | 1         | 0        | 0          | 0         |
| E.1                       | 1         | 0        | 0          | 0         |
| Compras                   | 3         | 0        | 0          | 0         |
| Estoque                   | 2         | 0        | 0          | 0         |
| Vendas                    | 4         | 0        | 0          | 0         |
| Financeiro                | 4         | 0        | 0          | 0         |
| Dashboard/relatórios      | 1         | 0        | 0          | 0         |
| Exportações               | 1         | 0        | 0          | 0         |
| Volume                    | 0         | 1        | 0          | 0         |
| E.3                       | 3         | 0        | 0          | 0         |
| E.4                       | 3         | 0        | 0          | 0         |
| Backup                    | 2         | 0        | 0          | 1         |
| Recuperação               | 1         | 0        | 0          | 0         |
| Backup recorrente         | 1         | 0        | 0          | 0         |
| D.1/D.2                   | 1         | 0        | 0          | 0         |
| D.3                       | 1         | 0        | 0          | 0         |
| Segurança                 | 1         | 0        | 0          | 0         |
| Electron                  | 1         | 0        | 0          | 0         |
| Windows/offline           | 1         | 0        | 0          | 0         |
| Windows/UI                | 0         | 1        | 0          | 0         |
| Periféricos               | 1         | 0        | 0          | 0         |
| Ponta a ponta             | 6         | 0        | 0          | 0         |
| Homologação manual E.5    | 0         | 0        | 0          | 9         |
| Histórico físico          | 2         | 0        | 0          | 0         |
| Segurança de dependências | 0         | 0        | 7          | 0         |
| Interface                 | 1         | 1        | 0          | 0         |
| Armazenamento/migração    | 0         | 0        | 0          | 1         |

Cada caso registra identificador, módulo/funcionalidade, pré-condições, passos,
resultado esperado e observado, tipo, status, evidência e severidade. Execuções
anteriores ao marco E.5 não contam como nova execução. Códigos de saída não são
somados como testes distintos: os recortes de impressão/licenciamento estão
contidos em parte da suíte geral.

Tipos são distinguidos: unitária; integração de serviços oficiais/SQLite;
UI real Electron/Angular; ASAR Windows real; inspeção defensiva; física histórica
informada; e física/manual pendente. Teclas injetadas e spool simulado não são
nova homologação de hardware. Falhas intencionais de resposta/publicação nos
testes não são confundidas com regressões do produto.

## Cenários integrados A–F

| Cenário                                   | Execução atual e evidência                                            | Resultado |
| ----------------------------------------- | --------------------------------------------------------------------- | --------- |
| A — Compra → Estoque → Venda → Financeiro | `general`, `stock-chain`                                              | APROVADO  |
| B — Prazo → Parcial → Quitação            | `general`, `ui`                                                       | APROVADO  |
| C — Correção → Estoque → Financeiro       | `general`, `ui`, `stock-chain`                                        | APROVADO  |
| D — Backup → Alteração → Restauração      | `backup`, `integrated-local`, `integrated-http`, `integrated-asar`    | APROVADO  |
| E — Licença → Bloqueio → Recuperação      | `licensing`, `integrated-local`, `integrated-http`, `integrated-asar` | APROVADO  |
| F — Venda → Comprovante                   | `specifics`, `integrated-local`, `integrated-http`, `integrated-asar` | APROVADO  |

O ciclo integrado de estoque/financeiro conferiu **156 arquivos XLSX/PDF** por leitores independentes e sobreviveu ao fechamento/reabertura. Cada ensaio de restauração local/HTTP/ASAR conferiu também 16 arquivos, sem somá-los como novos testes unitários. O cenário de volume é separado: sua falha de encerramento não foi ocultada pelo sucesso dos cenários A–F.

As conferências matemáticas ocorrem nos testes e leitores independentes, nunca
como nova fórmula no produto. O ciclo 4G.3 compra 10×2.000 e 10×4.000 centavos:
20 unidades/60.000 centavos; devolver duas da primeira compra retira 6.000 do
estoque, preserva 4.000 históricos e deixa 18/54.000. O ledger é somado com BigInt
e confrontado com saldos/versões e reconciliações oficiais.

No financeiro 4E.2-E, a venda a prazo de 30.000 centavos recebe 5.000 e 25.000:
exigível 25.000 e depois zero, sem contar alocação como dinheiro adicional.
O ciclo de entrada/recebimento/devolução registra comercial 10.000, recebido
25.000 e reembolso 15.000; estornos individuais preservam a outra forma. Ao
estornar a devolução, comercial 30.000, recebido 25.000, exigível 5.000 e obrigação
anulada. Snapshots e custos históricos são comparados após reabertura.

O benchmark financeiro mede serviços síncronos no main, com cache aquecido,
20 consultas após aquecimento e geração da fixture excluída da latência. Em
500 vendas/999 parcelas/409 movimentos/84 correções, listagem teve p95 **5,897 ms**;
reembolsos, p95 **154,609 ms** e máximo **2.047,41 ms**. A geração dessa etapa levou
214,9 s. O pico fica registrado como observação de desempenho a repetir no notebook
de ensaio; não há diagnóstico de causa nem promessa de capacidade máxima. Não se
alteraram consultas/domínio para melhorar artificialmente o resultado.

**PERF-01 — Alta, investigação pendente:** apesar de produzir o relatório atual,
o processo do benchmark não encerrou. Às `2026-12-11T01:54:20Z`, o working set
observado era **8.342.085.632 bytes**. Após cerca de nove minutos desde o início,
foi interrompido somente o PID 18004, validado pelo comando e horário de criação
como esse benchmark sintético. O runner registrou saída `4294967295`, por essa
interrupção deliberada; a execução **não passou**. Arquivos e banco de ensaio foram
preservados. Não houve encerramento de processo comercial ou remoção de dados.

O script grava o relatório depois das asserções de reconciliação/integridade/FK e
então chama `db.close()` no `finally`. Isso delimita a suspeita ao encerramento e
liberação de recursos, sem demonstrar causa exata ou medir a mesma situação no
aplicativo comercial. Working set não é uma medida isolada de heap V8. Não se
diagnosticou definitivamente vazamento, falha de SQLite ou defeito de regra financeira.
O estado de volume/encerramento fica reprovado e separado das consultas medidas.

Plano de investigação antes de alterar produto/bibliotecas: instrumentar fases e
memória no harness, inclusive antes/depois de `db.close`; repetir volumes graduais
com prazo e limite externo de recursos; comparar consultas e retenção de statements,
runtime/ABI e reabertura de cópia sintética. Se exigir mudança profunda de domínio,
SQLite ou biblioteca de produção, apresentar impacto e regressões para decisão do
proprietário. Não repetir automaticamente a carga de 500 sem esses controles.

## Comandos reais e resultados automatizados

Resultados e horários completos, tentativas com falha, marcadores e SHA-256 dos logs: [resultados-automatizados.json](evidencias-pre-5.2-e5/resultados-automatizados.json). Logs brutos locais preservados em `.cache/e5/*.log`.

**Suíte geral inicial: 375/375; repetição final: 374/375 (EPERM)**. O reensaio focado passou em **1/1**, sem mudar produto ou asserções e sem declarar a causa resolvida; **licenciamento: 47/47**; **recorte específico: 82/82**, incluindo **22 de impressão**; **backup/lifecycle: 19/19**; **consolidação de estoque: 4/4** mais integração real. UI principal e ensaios local/HTTP/ASAR aprovados conforme os códigos abaixo. Não há aprovação global do benchmark nem da suíte visual ampla.

| Comando/recorte                                                                                                                                                                                                                                       | Resultado observado                                                 | Duração |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------- |
| `npm.cmd run typecheck`                                                                                                                                                                                                                               | APROVADO; saída 0                                                   | 7.7 s   |
| `npm.cmd run lint`                                                                                                                                                                                                                                    | APROVADO; saída 0                                                   | 8.3 s   |
| `npm.cmd run format:check`                                                                                                                                                                                                                            | APROVADO; saída 0                                                   | 19.0 s  |
| `npm.cmd run build`                                                                                                                                                                                                                                   | APROVADO; saída 0                                                   | 15.7 s  |
| `npm.cmd test`                                                                                                                                                                                                                                        | APROVADO; saída 0                                                   | 266.6 s |
| `npm.cmd run test:ui`                                                                                                                                                                                                                                 | APROVADO; saída 0                                                   | 223.6 s |
| `npm.cmd run test:licenciamento`                                                                                                                                                                                                                      | APROVADO; saída 0                                                   | 7.7 s   |
| `node --test tests/impressao.test.cjs tests/barcode.test.cjs tests/data-nascimento.test.cjs tests/date-mask.test.cjs tests/table-query.test.cjs tests/planilhas-catalogo.test.cjs tests/fotos-compatibilidade.test.cjs tests/fotos-internet.test.cjs` | APROVADO; saída 0                                                   | 29.8 s  |
| `npm.cmd run test:backup-restauracao`                                                                                                                                                                                                                 | APROVADO; saída 0                                                   | 240.9 s |
| `node scripts/backup-restauracao-smoke.mjs --data-nascimento --licenciamento-comercial`                                                                                                                                                               | APROVADO; saída 0                                                   | 54.5 s  |
| `node scripts/backup-restauracao-smoke.mjs --tabelas --licenciamento-comercial`                                                                                                                                                                       | APROVADO; saída 0                                                   | 69.8 s  |
| `node scripts/backup-restauracao-smoke.mjs --fotos-internet`                                                                                                                                                                                          | APROVADO; saída 0                                                   | 55.5 s  |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico`                                                                                                                                                                  | APROVADO; saída 0                                                   | 103.4 s |
| `npm.cmd run test:consolidacao-estoque`                                                                                                                                                                                                               | APROVADO; saída 0                                                   | 162.7 s |
| `npm.cmd run benchmark:financeiro`                                                                                                                                                                                                                    | FALHOU — interrompido após observação de recursos; saída 4294967295 | 537.7 s |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes`                                                                                                                                                         | FALHOU — main24px em640×480/200%; saída 1                           | 27.5 s  |
| `node scripts/backup-restauracao-smoke.mjs --barcode --impressao --licenciamento-comercial`                                                                                                                                                           | APROVADO; saída 0                                                   | 108.8 s |
| `node scripts/backup-restauracao-smoke.mjs --barcode --impressao --licenciamento-comercial --development`                                                                                                                                             | APROVADO; saída 0                                                   | 107.9 s |
| `npm.cmd run pack`                                                                                                                                                                                                                                    | APROVADO; saída 0                                                   | 78.0 s  |
| `node scripts/verify-package.mjs`                                                                                                                                                                                                                     | APROVADO; saída 0                                                   | 3.7 s   |
| `node scripts/backup-restauracao-smoke.mjs --barcode --impressao --licenciamento-comercial --package`                                                                                                                                                 | APROVADO; saída 0                                                   | 151.1 s |
| `npm.cmd run typecheck`                                                                                                                                                                                                                               | APROVADO; saída 0                                                   | 7.2 s   |
| `npm.cmd run lint`                                                                                                                                                                                                                                    | APROVADO; saída 0                                                   | 10.4 s  |
| `npm.cmd run format:check`                                                                                                                                                                                                                            | FALHOU; saída 1                                                     | 51.5 s  |
| `npm.cmd run format:check`                                                                                                                                                                                                                            | APROVADO; saída 0                                                   | 19.3 s  |
| `npm.cmd test`                                                                                                                                                                                                                                        | FALHOU; saída 1                                                     | 170.4 s |
| `npm.cmd run test:ui`                                                                                                                                                                                                                                 | APROVADO; saída 0                                                   | 219.3 s |

Os 375 incluem testes novamente executados nos recortes específicos; os totais não devem ser somados como cobertura independente. Os ensaios com assinatura usam apenas o emissor efêmero. Impressoras/callbacks são simulados; não se enviou trabalho físico. O encerramento do processo de benchmark foi uma ação controlada do auditor, não uma falha espontânea apresentada como tal.

O runner de auditoria está em `.cache/e5/run.mjs`, fora do produto e do commit.
Os comandos reais vêm de `package.json` e dos smokes oficiais. `npm.cmd run dist`
não foi executado, pois cria instalador. `pack` usa somente `--dir`, Windows x64.
O build de desenvolvimento não equivale a uma distribuição comercial licenciada.
Perfis `isolated-test/enforced` usam apenas a confiança efêmera do harness.

Os smokes usam diretórios novos em `.local-data/test/ui-*`; o ASAR recebe
`LOCALAPPDATA` limitado ao perfil sintético criado pelo próprio ensaio. O harness
confere a raiz antes de operar. Não se abriu a base habitual para verificar dados,
restaurar, testar permissões, gerar volume ou inserir registros.

## Segurança de dependências — investigação estritamente defensiva

A continuação foi limitada a `npm audit`, metadados publicados, versões/árvore,
leitura do código e manifests do ASAR próprio. **Nenhuma prova de exploração foi
desenvolvida ou executada nesta continuação.** O arquivo anterior
`.cache/e5/unzipper-proof.cjs` foi preservado, permaneceu ignorado e não foi usado
como fonte de evidência desta análise. Nenhum resultado desse arquivo fundamenta
as conclusões abaixo. Não houve `audit fix`, instalação/upgrade ou modificação de
`package-lock.json`/bibliotecas de produção.

`npm audit --omit=dev --json` retornou **7 pacotes sinalizados: 5 moderados e
2 altos**, sem críticos de produção. Eles não são sete falhas independentes:
`glob` e `unzipper` originam avisos propagados por seus dependentes.

| Pacote instalado | Versão        | Severidade npm | Origem do aviso / uso conhecido                                                                                                   |
| ---------------- | ------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| exceljs          | 4.4.0         | Alta           | Direta; modelo/importação/exportação de catálogo e relatórios XLSX. Severidade herdada das dependências                           |
| unzipper         | 0.10.14       | Alta           | Dependência do ExcelJS; API de leitura streaming disponível na biblioteca. O importador atual usa `Workbook.xlsx.load` em memória |
| archiver         | 5.3.2         | Moderada       | Cadeia de escrita streaming do ExcelJS, não a escrita `writeBuffer` atual                                                         |
| archiver-utils   | 2.1.0 e 3.0.4 | Moderada       | Auxiliares de archiver/zip-stream; dependência de glob                                                                            |
| glob             | 7.2.3         | Moderada       | Cadeia auxiliar sinalizada para exclusões de caminhos; não há chamada de glob no importador/backup do produto                     |
| rimraf           | 2.6.3         | Moderada       | Auxiliar transitivo de remoção/temporários, aviso herdado de glob; não substitui a recuperação própria do MENARSS                 |
| zip-stream       | 4.1.1         | Moderada       | Cadeia de escrita streaming/archiver-utils, aviso transitivo                                                                      |

A inspeção somente de manifests dos **dois ASAR recém-gerados** confirma todos os sete pacotes da tabela. O pacote reorganiza dependências: `unzipper 0.10.14` está em `node_modules/unzipper/package.json`, embora no desenvolvimento venha do diretório aninhado do ExcelJS. A cópia 0.12.5 de outra ferramenta no desenvolvimento não substituiu a versão distribuída. `cross-spawn` e `tar` não estão nesses ASAR; seus alertas pertencem à cadeia de desenvolvimento inspecionada.

- Desenvolvimento: `release/win-unpacked/resources/app.asar`, SHA-256 `2f1b645f58cbb21c1cd2025c958f43d7f9807ec36dc8d3dd956db17d95c7ced9`.
- Ensaio D.3: `release/licensing-isolated/win-unpacked/resources/app.asar`, SHA-256 `04822abf6a297a4a5a86c4c640ae5e25f8a086c21712ff110cc4831da2c1fb9d`.
- Detalhes: [dependencias-asar.json](evidencias-pre-5.2-e5/dependencias-asar.json), [pacote development](evidencias-pre-5.2-e5/dependencias-asar-development.json), [audit de produção](evidencias-pre-5.2-e5/audit-producao.json), [árvore instalada/faixas](evidencias-pre-5.2-e5/dependencias.json) e [candidatos consultados](evidencias-pre-5.2-e5/metadados-candidatos.json).

A aprovação da auditoria ASAR de isolamento/chaves/IPC não é aprovação de segurança das dependências. Esses artefatos são development/isolated-test, não distribuição comercial provisionada.

A [árvore de produção filtrada](evidencias-pre-5.2-e5/arvore-producao.json) registra
as rotas reais: ExcelJS → unzipper → fstream → rimraf → glob; e ExcelJS → archiver
→ archiver-utils/zip-stream → glob. As duas versões de archiver-utils têm caminhos
distintos. Os metadados da árvore foram lidos sem carregar essas APIs.

O aviso oficial de [unzipper GHSA-2756-j7rr-9464](https://github.com/advisories/GHSA-2756-j7rr-9464)
classifica versões até 0.12.3 como afetadas e lista correção em 0.12.4. O aviso de
[glob GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g)
abrange versões até 14.0.5 e lista 14.0.6 como corrigida. As condições descritas
nesses avisos não foram reproduzidas; as faixas são as publicadas nos metadados.

O aviso de unzipper trata de possível escrita fora do diretório de destino na
extração de arquivos; o de glob trata de exclusões de caminhos ignoradas sob
condições específicas do diretório raiz/atual. A análise não criou arquivos para
reproduzir esses comportamentos. Faixas herdadas dos demais pacotes estão no
JSON de dependências e não são apresentadas como novos advisories independentes.

### Exposição conhecida na importação de arquivos

`electron/services/planilhas-catalogo/formato.ts` limita entrada a 8 MiB/5.000
linhas e examina ZIP com yauzl antes do ExcelJS: nomes e componentes permitidos,
duplicidade, symlink, criptografia, CRC/tamanhos, até 256 entradas/64 MiB expandidos,
dimensões, XML, fórmulas, macros e links externos. Depois usa `new Workbook()` e
`xlsx.load(Buffer)`; a implementação instalada usa JSZip em memória. CSV passa
por parser/validação próprios e não chama descompactador XLSX.

Não foi encontrada chamada do produto a `unzipper.Extract`, à API de extração para
diretórios ou ao leitor streaming do ExcelJS. As exportações de catálogo e
relatórios usam `writeBuffer`; a implementação usa JSZip para esse caminho,
não a API de escrita streaming. O backup tem contêiner e validações próprios com
yauzl/yazl; não usa unzipper/glob para extrair dados comerciais.

Essas constatações reduzem a exposição conhecida ao caminho descrito, **não
demonstram ausência de risco**, nem corrigem as bibliotecas presentes no pacote.
Arquivos fornecidos por usuários continuam sendo entrada não confiável no main.
Não se declarou exploração demonstrada do MENARSS, segurança absoluta ou
mitigação completa de todas as dependências transitivas.

Mitigação operacional enquanto a decisão estiver pendente: restringir a importação
a arquivos de procedência confiável no modelo oficial; manter limites, prévia e
confirmação; não remover validadores ou introduzir extração genérica. Uso offline
não torna arquivos locais automaticamente confiáveis. Essa restrição operacional
não é considerada solução definitiva nem liberação comercial.

### Correções candidatas — impacto e testes antes de qualquer alteração

Consulta somente de metadados por `npm view` nesta E.5: a tag `latest` de ExcelJS
continua em **4.4.0**, com `unzipper ^0.10.11` e `archiver ^5.0.0`; unzipper está em
**0.12.5** e glob em **15.0.3** (engine Node `20 || >=22`). Não foi identificada uma
atualização pronta do ExcelJS nessa tag que resolva a cadeia. Esses dados não
demonstram compatibilidade de API nem ausência de outros avisos nos candidatos.
O snapshot publicado acompanha as evidências, sem instalação ou mudança de lockfile.

1. **Override restrito do unzipper do ExcelJS:** metadados de ExcelJS 4.4.0
   declaram `^0.10.11`; unzipper 0.12.5 já aparece em outra parte da árvore de
   desenvolvimento e está além da faixa afetada publicada. Forçá-lo na cadeia
   ExcelJS cruza a faixa 0.x prevista pelo fornecedor; portanto compatibilidade
   não está automaticamente assegurada. Impacto: resolução transitiva, APIs de
   streaming, fs-extra e conteúdo final do ASAR. Não foi aplicado.
2. **Atualização upstream de ExcelJS/auxiliares:** avaliar versão que incorpore as
   correções sem regressão do contrato MNR-CATALOGO-V1, estilos, listas, datas,
   tipos e buffers. A sugestão automática `exceljs@1.7.0` é downgrade incompatível
   com o projeto e não foi aceita. Override de glob 7→14 também não é substituição
   segura presumida, pois muda contratos/API e consumidores transitivos.
3. **Testes exigidos para uma proposta aprovada:** instalação reproduzível em
   diretório isolado com lockfile revisado; auditoria antes/depois; testes de
   planilhas, filtros de arquivo inválido, round-trip XLSX/CSV, exportações e leitores
   independentes; limites e volume; Node/Electron/Windows ASAR e paths especiais;
   suites gerais/UI/licenciamento/backup. Reinspecionar versões realmente
   empacotadas e comparar snapshots comerciais. Sem provas de exploração.
4. Não trocar domínio, banco, backup ou IPC para adaptar bibliotecas. Se a solução
   exigir mudança profunda ou regressão contratual, apresentar plano separado ao
   proprietário antes de executar. Não rodar `npm audit fix --force`.

A auditoria completa, incluindo desenvolvimento, retornou **27 apontamentos:
23 moderados, 3 altos e 1 crítico**. A cadeia de ferramentas sinalizou
cross-spawn 7.0.6 e tar 7.5.22. O
[aviso crítico de cross-spawn](https://github.com/advisories/GHSA-ghv9-86vm-4v8m)
descreve risco condicional no tratamento de argumentos não confiáveis no Windows.
O [aviso de tar](https://github.com/advisories/GHSA-7c32-79xj-j3jp) identifica risco
de recursos ao processar arquivos não confiáveis e lista correção em 8.0.2.
Há outros avisos no JSON da auditoria, inclusive de cross-spawn com faixa adicional;
uma atualização deve atender ao conjunto vigente, não só a esses dois exemplos.
Para cross-spawn, o [aviso adicional publicado](https://github.com/moxystudio/node-cross-spawn/security/advisories/GHSA-w3gc-668g-rf8f)
exige ao menos 7.1.1 na linha 7;
atender apenas à primeira correção em 7.1.0 deixaria outro aviso aplicável.
Essas ferramentas são avaliadas separadamente da exposição do aplicativo; não
se realizou atualização automática da cadeia de build.

## Ocorrências, correções e decisões

| Identificador | Gravidade                                               | Evidência e decisão                                                                                                                                                                                                                                                                                                                                 |
| ------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SEC-PROD      | Alta / moderada conforme npm                            | Sete componentes afetados presentes no ASAR; exposição delimitada por leitura de código, sem mitigação integral comprovada. Liberação comercial bloqueada; dependências não alteradas                                                                                                                                                               |
| SEC-BUILD     | Crítica/alta na ferramenta                              | Alertas de desenvolvimento avaliados separadamente; não equivalem a componentes distribuídos. Plano de atualização requer revisão antes de execução                                                                                                                                                                                                 |
| UI-HEADER     | Baixa, correção localizada                              | Cabeçalho Unidade comprimido entre padding e controles. Reduzidos somente padding horizontal do cabeçalho e gap/padding dos dois botões; larguras de colunas, tipografia, dados e filtros preservados. Adicionadas verificações de colisão e regressão em oito combinações de tema/resolução/zoom                                                   |
| UI-STRESS     | Média, pendente                                         | Em Produtos, 640×480/200% equivale a viewport CSS 320×240: `mainHeight=24`, menor que os 64 px exigidos. Sem overflow horizontal e sem colisão de cabeçalho após correção. A suíte completa de temas interrompeu; não se afirma aprovação do restante. Alternativa: resolução de notebook e zoom 100/125%. Nenhum ajuste global de layout foi feito |
| HARNESS-01    | Ensaio incompatível, sem defeito de produto demonstrado | Combinar lembrete de backup com licenciamento cria um backup antes da ativação e zera o contador que o cenário de lembrete esperava em 1. Reexecutado no recorte oficial independente, sem remover asserções; licenciamento mantido em ensaios próprios                                                                                             |
| HARNESS-02    | Ensaio incompatível, sem defeito de produto demonstrado | Fotos usam perfil legado 6, cujo adaptador `legacyProfile6` não fornece `cycle.pix`; o encerramento comercial combinado passa forma de pagamento ausente e recebe `VALIDATION`. O recorte oficial de fotos sem essa composição passou, incluindo restauração/reabertura. D.3 continua coberta pelos testes próprios                                 |

As tentativas com falha e os ajustes intermediários permanecem nos registros de
execução. Nenhum teste foi removido, nenhuma tolerância afrouxada e nenhum alerta
de segurança foi tratado como falso positivo apenas porque o fluxo funcional passou.
Os ensaios finais de regressão são discriminados na tabela de resultados.

Severidades da auditoria: **Bloqueante** para perda/corrupção/falha comercial ou
bypass demonstrado; **Alta** para risco importante/incorreção; **Média** para falha
com alternativa segura; **Baixa** para ocorrência não essencial. Severidade npm
é preservada em campo próprio e não significa que um impacto comercial foi
demonstrado. O bloqueio de liberação por dependências não reabre a homologação
física já concluída da E.4.

## Integridade, backup, licença e IPC

**FS-01 — Alta, pendente:** `npm test` repetido falhou somente em
`catalogo-generalista.test.cjs:144`, com `EPERM` no `rename` da pasta
`.db.assets.partial-…` para `.db.assets`. A falha ocorreu na proteção de fotografias
anterior à migração. Nenhuma proteção foi removida ou repetição automática adicionada.
O perfil com falha foi preservado; inspeção somente do cabeçalho do arquivo registra
`user_version=5`, banco de 507.904 bytes e o snapshot parcial. Isso não substitui uma
validação completa do banco. O reensaio do mesmo teste passou em **1/1** em outro
perfil, sem alteração do produto. O resultado final da suíte ampla continua 374/375.

O repositório e os perfis de ensaio estão sob OneDrive; não há evidência suficiente
para atribuir o bloqueio a sincronização, antivírus ou outro processo. Investigar
handles e condições de filesystem, reproduzir abertura/migração/restauração com
interferência controlada e conferir preservação após falha antes de propor qualquer
mudança no mecanismo de backup. A raiz comercial oficial continua em LOCALAPPDATA,
sem realocação. Não desabilitar proteções do Windows, remover validações ou introduzir
retry no produto apenas para obter um teste verde.

Comparação SHA-256 com o baseline: **744/748 arquivos existentes intactos**; somente 4 arquivos existentes alterados. HEAD final igual ao inicial; índice sem arquivos preparados. [integridade.json](evidencias-pre-5.2-e5/integridade.json) registra hashes e estado Git.

Arquivos existentes alterados:

- `scripts/redesign-geometry.mjs`
- `scripts/table-query-scenario.mjs`
- `src/app/features/perfumes/perfumes.scss`
- `src/app/shared/ui/column-header.ts`

São dois ajustes de apresentação e dois de teste. Novos arquivos: este relatório e a pasta de evidências E.5. Não houve alteração em package.json/lockfile, bibliotecas de produção, domínio, SQLite, migrações, backup, emissor, licenciamento, caminhos ou contratos IPC. A preservação dos dados comerciais foi feita por isolamento: não se abriu a base habitual para compará-la. Perfis, bancos, exportações brutas, licenças efêmeras, logs e o arquivo de prova anterior permanecem ignorados e fora dos novos arquivos de entrega. Nenhum segredo/perfil foi adicionado ao índice.

SQLite permanece em WAL, com `foreign_keys=ON` e `trusted_schema=OFF`; inspeção, migração oficial
e reconciliações precedem o uso normal. O DataGate impede iniciar comandos
comerciais enquanto restauração/proteção exclusiva exige fechamento, drena o que
já foi autorizado e só reabre após resultado seguro. Arquivos ilegítimos, schema
futuro ou geração inconsistente não fazem o aplicativo recriar o banco.

Os 119 canais tipados devem continuar classificados, com 31 escritas comerciais
protegidas no main. Remetente, frame, origem, aridade e payload são validados.
contextIsolation/sandbox estão ligados; Node no renderer desligado. Sessões
temporárias e CSP de impressão mantêm documentos locais e dados escapados.
O emissor efêmero é externo ao ASAR; nenhum emissor definitivo foi utilizado.

## Windows, offline e fronteiras da evidência

O host executado é Windows10 x64. Reabertura de processos, recuperação após
interrupções controladas e rede emulada offline não equivalem a reiniciar
fisicamente o Windows, desligar redes do notebook do cliente ou homologar
Windows11. Falhas de permissão/armazenamento têm cenários controlados/injetados;
não se alterou ACL de diretórios comerciais nem se preencheu o disco real.

Sem leitor, os campos continuam utilizáveis por teclado/colagem; o leitor é HID,
sem serviço USB obrigatório. Sem impressora, o erro é separado da confirmação
comercial; não ocorre troca silenciosa de dispositivo. Esses cenários digitais
não substituem desconectar fisicamente periféricos no notebook do cliente.

As [capturas e hashes](evidencias-pre-5.2-e5/capturas.json) são do renderer real com **dados sintéticos**; não são fotografias de papel nem nova homologação de hardware. Exemplos:

- [Produtos Claro/125%](evidencias-pre-5.2-e5/produtos-light-125.png) e [Escuro/125%](evidencias-pre-5.2-e5/produtos-dark-125.png); [geometria em oito combinações](evidencias-pre-5.2-e5/product-header.json).
- [Ocorrência inicial](evidencias-pre-5.2-e5/produtos-unidade-antes.png) e [falha de área útil no stress](evidencias-pre-5.2-e5/produtos-stress-640-200.png), com [dados observados](evidencias-pre-5.2-e5/visual-finding.json).
- [Nova Compra ASAR Claro](evidencias-pre-5.2-e5/nova-compra-asar-light.png) e [Escuro](evidencias-pre-5.2-e5/nova-compra-asar-dark.png).
- [Configurações de impressão Claro](evidencias-pre-5.2-e5/impressao-asar-settings-light-1366-1.25.png) e [Escuro](evidencias-pre-5.2-e5/impressao-asar-settings-dark-1366-1.25.png).
- [Prévia ASAR Claro](evidencias-pre-5.2-e5/impressao-asar-preview-light-1366-1.25.png), [Escuro](evidencias-pre-5.2-e5/impressao-asar-preview-dark-1366-1.25.png) e [template sintético](evidencias-pre-5.2-e5/comprovante-sintetico.png).
- [Medições do benchmark](evidencias-pre-5.2-e5/benchmark-financeiro.json) e [observação de recursos/interrupção](evidencias-pre-5.2-e5/benchmark-resource-observation.json).

## Checklist físico curto do proprietário

Executar em **perfil de ensaio** no notebook, sem restaurar nem criar registros
fictícios na base habitual. Preservar backups/licença reais. Não acessar cofre ou
chave privada. Registrar data, sistema, equipamento, resultado e evidência mínima.

- [ ] Inicialização offline, encerramento normal e abertura após reinício do Windows.
- [ ] Navegar pelos dez módulos, temas Claro/Escuro e zoom100/125%; conferir teclado,
      scroll, máscaras, campos, diálogos e estados vazios no notebook.
- [ ] Cadastro/consulta sintéticos, compra com custo conhecido e conferência do estoque.
- [ ] Venda sintética à vista e a prazo; recebimento parcial/quitação e histórico.
- [ ] Regressão HID em Produtos, Estoque, Nova Venda e Nova Compra; Enter e três
      leituras consecutivas, preservando custos e demais valores.
- [ ] Uma impressão controlada de comprovante e segunda via; conferir valores,
      bordas, logo e avanço. Manter diálogo na primeira tentativa. Não insistir
      repetidamente se houver corte, branco ou avanço indevido.
- [ ] Backup de teste em mídia e restauração **somente em perfil isolado**, com
      proteção e reabertura. Nunca usar backup de teste na base habitual.
- [ ] Conferir licença legítima na tela e após reabrir o notebook; validar operações
      apropriadas sem solicitar senha, cofre ou chave privada do emissor.
- [ ] Retirar periféricos de forma controlada e conferir teclado/uso normal, mensagens
      e preservação da venda. Não forçar falhas de ACL/disco na base habitual.

Histórico preservado: leitor HID aprovado anteriormente nas quatro telas, conforme
relato do proprietário no contexto E.4; POS-58 aprovada em10/12/2026 para VENDA-20,
VENDA-19 (200/50/150 e parcelas), logo, largura, diálogo/direto e segunda via, com
avanço final aproximado2cm. Não é homologação universal ou nova execução E.5.
80mm, outros drivers e Windows11 exigem validação própria. Instalação/máquina
limpa pertence ao procedimento futuro autorizado da5.2; nenhum instalador foi criado.

## Critérios objetivos para liberar a futura 5.2

1. Concluir uma decisão documentada de segurança para os avisos de produção e
   toolchain: correção compatível validada ou mitigação específica demonstrada e
   aceita pelo proprietário; não declarar o ASAR seguro apenas por não conter chaves.
2. Reexecutar as regressões afetadas e auditoria do pacote **após** eventual mudança
   aprovada de dependências, sem reduzir testes, proteções ou contratos.
3. Concluir o checklist essencial no notebook do cliente: offline/reinício,
   licença legítima, dados/recuperação e integração dos fluxos. Manter a aprovação
   de hardware limitada aos equipamentos realmente testados.
4. Definir o recorte Windows10/11 suportado com evidência real. Não anunciar
   Windows11 ou instalação/atualização/desinstalação como já homologados aqui.
5. Antes de distribuir, o proprietário deve provisionar **somente a confiança
   pública legítima**, gerar e auditar o perfil comercial obrigatório e confirmar
   ausência de ferramentas/chaves privadas/fixtures no artefato. Um build posterior
   restaura desenvolvimento; não publicar o pacote de ensaio ou desenvolvimento.
6. Só então autorizar separadamente a etapa5.2/instalador. Esta E.5 não a iniciou.

7. Isolar e resolver/mitigar **PERF-01**: demonstrar encerramento normal e consumo
   controlado no volume declarado, com prazo externo, integridade/reabertura de
   cópia sintética e comparação do ciclo de recursos. Não liberar estabilidade
   de 500 vendas com base somente no JSON produzido pelo processo interrompido.

Também é necessário resolver a ressalva visual no tamanho mínimo/zoom extremo ou
definir e aceitar explicitamente o limite suportado, sem apresentar a suíte ampla
como aprovada. Repetir a observação de desempenho no notebook de ensaio antes de
anunciar capacidade ou latência. Esta auditoria não alterou domínio ou layout geral
para eliminar preventivamente essas pendências.

O objetivo de concluir a auditoria não equivale a autorizar distribuição. Resultados
funcionais aprovados, pendências físicas e riscos de segurança permanecem separados.

## E.5.1 — Memória, encerramento e filesystem (11/12/2026)

**PERF-01: PENDENTE.** Há mitigação localizada no harness, comprovada até 250 vendas,
mas o ensaio 500 atingiu o prazo externo. Não foi demonstrado encerramento normal
nesse volume nem determinada a causa exata do encerramento histórico.
**FS-01: PENDENTE.** A falha Windows foi reproduzida sob bloqueio controlado e a
proteção dos dados foi verificada; o detentor do handle no incidente histórico
continua desconhecido. Nenhum retry ou mudança no produto foi introduzido.
**A E.5 global não está aprovada**; as pendências de dependências continuam para
a E.5.2, sem alteração de versões, lockfile ou investigação por exploração.

### Baseline e preservação

HEAD: `14ac589533f39edeab6c2ff457776a04dcd53946`. Leitura inicial de AGENTS, README,
relatório E.5, logs e fontes antes das alterações. O baseline contém 776 arquivos,
incluindo as alterações E.5 ainda não commitadas. A parte anterior deste relatório
foi mantida como prefixo. Node 26.13.0, Windows 10 x64, better-sqlite3 13.0.3 e
SQLite 3.53.4; não houve troca de runtime ou dependência.

Evidências complementares:

- [Baseline de hashes e Git](evidencias-pre-5.2-e 5-1/baseline.json).
- [Histórico inicial de análise/RAM insuficiente](evidencias-pre-5.2-e 5-1/diagnostico-parcial.json): é um registro **parcial anterior**, substituído nas conclusões por esta seção.
- [Execuções, fases, memória, integridade e hashes dos logs](evidencias-pre-5.2-e 5-1/execucoes.json).
- [Validações finais](evidencias-pre-5.2-e 5-1/validacoes.json).
- [Conferência dos arquivos preservados](evidencias-pre-5.2-e 5-1/preservacao.json).

Os logs brutos e bancos permanecem nas raízes ignoradas `.cache/e5-1` e
`.local-data/test/e51-financeiro-*`/`MENARSS-E51-fs-*`. Somente o ensaio FS externo
usa novas pastas sintéticas `LOCALAPPDATA/Temp/MENARSS-E51-fs-*`, conforme
autorizado; o caminho oficial do produto não mudou. Nada foi restaurado na base
habitual. Não foram acessados cofre, licenças reais ou dados do cliente.

### PERF-01 — análise e reprodução limitada

O script original é Node/SQLite, sem Electron, temporizadores, workers ou
subprocessos no seu corpo. Mantém uma conexão, os últimos documentos, três
amostras e 20 durações por consulta; não foi encontrado um grande array acumulando
resultados. Geração e consultas eram um trecho síncrono longo. O relatório era
escrito **antes** de `finally`/`db.close()`: existir JSON não demonstra que o banco
fechou ou o processo terminou.

O código nativo examinado finaliza statements/backups em `close()`, e objetos
Statement/RowBuilder têm recursos nativos e referências N-API. Memória externa
contabilizada pelo Node não cobre necessariamente toda essa alocação. **Não foi
comprovado vazamento permanente, defeito da biblioteca ou handle impedindo a saída
histórica.** Os8,34 GB anteriores eram uma observação de working set, não de heap JavaScript.

O worker registra geração, consultas, integridade, relatório, entrada no finally,
antes/depois de close e eventos beforeExit/exit. Mede RSS, heap, external,
arrayBuffers, nomes de recursos/handles/requests e chamadas públicas prepare. Essa
contagem não representa statements simultaneamente vivos. Não registra conteúdo
comercial nem força GC ou `process.exit(0)`.

O supervisor externo verifica PID, comando, UUID e criação. Limites: working set
512 MiB, memória privada 768 MiB; prazo 60 s até 100,180 s em 250 e 240 s em 500. Há reserva
inicial de RAM e piso 512 MiB durante a execução. Os primeiros ensaios foram recusados
**antes de criar filhos** por RAM insuficiente. Mais tarde havia RAM suficiente;
nenhum aplicativo do usuário foi encerrado para liberá-la.

| Variante                        | Vendas | Tempo externo | Pico WS Windows (MiB) | Pico privado (MiB) | Resultado                                         |
| ------------------------------- | -----: | ------------: | --------------------: | -----------------: | ------------------------------------------------- |
| Referência síncrona             |     10 |       0,896 s |                  99,1 |               80,9 | saída natural 0                                   |
| Referência síncrona             |     25 |       1,440 s |                 201,2 |              184,4 | saída natural 0                                   |
| Referência síncrona             |     50 |       3,294 s |                 420,6 |              410,0 | saída natural 0                                   |
| Referência síncrona             |    100 |       3,761 s |                 573,4 |              566,6 | MEMORY_LIMIT durante geração,70 vendas observadas |
| Só segmentação, sem ceder turno |     50 |       4,188 s |                 436,5 |              424,9 | saída natural 0; consumo semelhante à referência  |
| Cooperativa final               |     10 |       1,414 s |                  64,0 |               44,8 | saída natural 0 + 2 reaberturas                   |
| Cooperativa final               |     25 |       2,384 s |                  90,7 |               71,3 | saída natural 0 + 2 reaberturas                   |
| Cooperativa final               |     50 |       5,168 s |                 126,0 |              107,3 | saída natural 0 + 2 reaberturas                   |
| Cooperativa final               |    100 |      14,622 s |                 201,2 |              186,0 | saída natural 0 + 2 reaberturas                   |
| Cooperativa final               |    250 |      69,050 s |                 249,5 |              234,0 | saída natural 0 + 2 reaberturas                   |
| Cooperativa final               |    500 |     240,171 s |                 294,7 |              279,9 | TIME_LIMIT; benchmark incompleto                  |

Picos são **amostrados**, não máximos absolutos. A referência100 ultrapassou o teto
entre amostras; somente o PID 10188 identificado foi interrompido. Não foi repetida
essa variante em volume maior. HeapJS máximo observado foi36,7 MiB nessa referência,
enquanto o RSS na última fase foi cerca de 578 MiB: são medidas distintas, sem
permitir atribuir toda a diferença a um alocador. Em 50, o fechamento reduziu RSS e
o encerramento natural ocorreu sem recursos ativos observados.

O controle segmentado50 não reduziu a memória; os checkpoints entre turnos
reduziram o consumo. Isso é compatível com liberação diferida de recursos nativos
durante um trecho síncrono, **não prova a causa única**. Na variante final, os
checkpoints também ficam entre recebimentos e grupos de consultas. O heap máximo
observado em 250 foi57,0 MiB e em 500 foi65,5 MiB; external ficou próximo de 2,3 MiB.
Não se confundem esses números com memória privada ou working set Windows.

Em 500 houve progresso até as 500 vendas e 33 checkpoints de recebimentos sintéticos, mas o prazo
acabou antes das consultas/relatório/fechamento. O supervisor interrompeu somente
PID 20448, validado por UUID/comando/criação. **Não houve segunda tentativa de 500**
nem aumento de teto após a falha. Essa execução não reproduziu a fase de saída do
incidente histórico, pois ainda não havia chegado ao finally. O consumo foi
controlado, mas latência e encerramento de 500 continuam sem aprovação.

A contagem prepare cresceu de 69.251 em 50 para 1.245.259 em 250 e mais de 4,7 milhões
antes da interrupção em 500. A reconciliação oficial percorre documentos históricos
em operações comerciais; o crescimento do trabalho foi observado, não otimizado.
Não foi removida reconciliação, transação de domínio, auditoria ou consulta para
reduzir artificialmente carga. Uma análise de CPU/alocações mais profunda, se
necessária, fica como recomendação; não autoriza refatoração financeira automática.

### Mitigação no harness e integridade

`benchmark-financeiro.cjs` agora inicia um único volume pequeno por padrão, com
supervisor externo e saída separada por UUID.250/500 exigem opção explícita e
pré-requisitos de saída natural, integridade, close e duas reaberturas dos volumes
menores. Não há progressão, retry ou repetição automática. O caso watchdog provou
que um segundo processo sintético continua vivo quando o filho observado é parado.

A mitigação cede dois turnos `setImmediate` entre transações do **harness** e grupos
de consultas, sem mudar métodos, payloads comerciais, fórmulas ou runtime. A antiga
transação externa de toda a fixture foi segmentada; as transações oficiais seguem
intactas. Mantidos os métodos oficiais, modos de venda, devoluções e as 9 consultas
com aquecimento+20 medições por estágio. Cada ensaio agora começa em uma base
nova, para isolar o volume. O original executava50→200→500 cumulativamente na mesma
base, com 5+20+50 recebimentos e três rodadas de consultas; o diagnóstico executa
somente um estágio e `volume/10` recebimentos (o laço original arredonda volumes
não divisíveis por10 para cima). **Não são workloads integralmente idênticos**:
o 500 diagnóstico não reproduz o histórico de consultas/recebimentos dos estágios
anteriores. Ele não substitui a validação pendente da sequência original.
Tempos de geração e total são registrados, incluindo
o custo dessa cooperação; não comparar tempos como se os harnesses fossem idênticos.
Nos pequenos volumes que terminam em venda à vista, os recebimentos de 1 centavo são
feitos na última venda a prazo real, em vez de tentar receber uma venda quitada.
Nos volumes50/500 essa seleção coincide com a última venda da sequência;250 é
um volume diagnóstico novo e também utiliza a última venda a prazo real.

As projeções comerciais normalizadas de 10/25/50 coincidiram entre referência e
variantes: excluem timestamps/UUIDs técnicos e comparam as demais colunas, com
contagens das tabelas de operação/auditoria. Essa é uma verificação complementar.
As **reaberturas da mesma base** comparam o SHA256 do snapshot completo, sem
normalização, incluindo registros técnicos, além de schema 7, reconciliação,
`integrity_check=ok` e `foreign_key_check=[]`.

Também foram reabertas duas vezes as bases interrompidas. Em 100, a transação
externa incompleta foi revertida: 0 vendas e 1 movimento de compra previamente
confirmada. Em 500,500 vendas e 585 movimentos de estoque estavam persistidos.
Integridade, reconciliação e snapshot entre reaberturas passaram; não foi gerado
novo workload. A primeira rotina de diagnóstico dessa recuperação continha um
nome incorreto de tabela de estoque; falhou com saída 1, fechou a conexão e foi
corrigida no harness antes da verificação bem-sucedida. Isso não foi falha do produto.

O JSON histórico `.cache/benchmark-financeiro.json` não é sobrescrito. O antigo
`benchmark-financeiro-ui.mjs` ainda o lê e não foi executado nesta E.5.1; ele não
deve ser apresentado como consumidor automático dos novos relatórios por UUID.
Instruções em [scripts/diagnostics/README.md](../scripts/diagnostics/README.md).

### FS-01 — comportamento Windows e preservação

Na publicação do snapshot, descritores explícitos são fechados em finally,
conexões readonly de cópia/validação retornam de close e o backup SQLite resolve
depois de fechar seu destino. O destino usa UUID exclusivo. Não foi encontrado
handle do próprio código comprovadamente aberto sobre o staging no rename.
A instrumentação de descritores observa APIs explícitas: **não é um inventário
completo de handles nativos do Windows**.

Foram executados: publicação normal, EPERM induzido e bloqueio Windows real por
helper próprio que abre somente um arquivo do staging sintético sem FileShare.Delete.
O bloqueio produziu o mesmo EPERM tanto no repositório quanto fora dele, em Temp.
O helper libera o handle no finally e tem prazo próprio. A publicação normal em
dois processos simultâneos, com raízes distintas (repositório/Temp), passou.
Não foi reproduzida colisão de destinos nem compartilhamento indevido entre testes.

Nos erros controlados:

- A abertura oficial rejeitou; schema permaneceu 5, com snapshot original e fotos intactos.
- IDs, identidade, relacionamentos, sequências e dados anteriores foram preservados.
- O staging parcial permaneceu para investigação e não foi contado como proteção concluída; não existia `.assets` final nem manifesto `.db.json` concluído.
- Após liberar o handle, uma **nova abertura explícita** produziu outra proteção oficial, migrou para 7 e reabriu com dados/fotos preservados. Não houve retry dentro do produto nem migração após proteção falha.

O mecanismo atual falhou de forma segura nesses casos. O ensaio reproduz uma
**condição suficiente** para EPERM, não identifica o processo que interferiu no
incidente original. Não há evidência para atribuir culpa ao OneDrive, antivírus
ou outro programa. Nenhuma proteção Windows foi desativada. Se o erro voltar,
preservar perfil/logs e observar handles do PID/caminho no instante da ocorrência,
por ferramenta local autorizada, sem apagar staging ou forçar migração.

Na primeira rodada geral E.5.1 houve **380/381**, com falha apenas no novo probe
`locked`: EBUSY ao abrir `lock-ready.json`, não no rename comercial. O leitor via
o sinal de prontidão enquanto `Set-Content` ainda mantinha o arquivo aberto. O
protocolo do **harness** foi corrigido: escrever arquivo parcial, fechar a escrita
e só então publicar o sinal por rename. Sem retry no leitor ou no produto. O caso
passa a executar três handshakes independentes; qualquer falha reprova o teste.
A regressão específica pós-correção passou 6/6, sem skips. O resultado inicial e
seus logs foram preservados, incluindo UUID `9e93e99d-1129-499e-b9c0-91751ab6daf7`.
Essa causa comprovada do probe **não explica retroativamente** o FS-01 histórico.

### Regressões e resultado

| Verificação                                                                   | Resultado desta E.5.1                                         |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Typecheck / lint                                                              | exit 0 / exit 0                                               |
| Format:check final                                                            | exit 0, após formatar os arquivos novos                       |
| Build inicial / final                                                         | exit 0 / exit 0                                               |
| Sintaxe Node e PowerShell dos harnesses                                       | exit 0                                                        |
| Novos testes, antes/depois da correção de prontidão                           | 6/6 e 6/6, sem skips                                          |
| Dirigidos: catálogo/migração, backup, ciclo de vida, nascimento e diagnóstico | 46/46, sem skips                                              |
| Geral antes da correção de prontidão                                          | 380/381, falha do novo probe preservada                       |
| Geral depois da correção de prontidão                                         | **381/381**, sem skips                                        |
| Smoke desktop offline                                                         | exit 0; cadastros, pessoas e estoque preservados              |
| Backup/restauração Electron local, arquivo legado schema 5                    | exit 0; reinício e nova reabertura, 16 exportações conferidas |
| Backup/restauração Electron HTTP supervisionado                               | exit 0; reinício e nova reabertura, 16 exportações conferidas |
| Cadastros Angular nas duas origens oficiais do harness                        | exit 0, development-origin e mnr-origin                       |

A suíte geral foi serializada por arquivo (`--test-concurrency=1`), sem excluir
casos: 375 existentes + 6 novos. Os arquivos de licenciamento e impressão estão
incluídos nessa rodada; seus comandos isolados não foram repetidos à parte.
O fluxo de `npm test` foi decomposto em build, lote geral completo, cadastros e
smoke desktop para controlar concorrência. Os testes UI aqui foram os de cadastro
e recuperação local/HTTP; a suíte visual completa, novo pack/ASAR e hardware
**não foram repetidos** nesta E.5.1. Evidências E.5/E.4 anteriores continuam
históricas, sem nova aprovação inferida. Os harnesses novos não entram na lista
de arquivos distribuídos configurada em `electron-builder.yml`, que permaneceu
inalterada. Nenhum instalador foi criado.

Os seis novos testes verificam defaults/limites, pré-requisitos que rejeitam
relatório sem encerramento, watchdog que não afeta outro filho sintético,
fechamento e duas reaberturas, falha induzida e bloqueio Windows. Não há redução
de expectativas nem remoção de testes. Ensaios pesados de benchmark não foram
executados junto com suítes de integração. Nenhuma impressão física foi enviada.

Arquivos E.5.1: `scripts/benchmark-financeiro.cjs`, `scripts/diagnostics/`
(CLI, worker financeiro, supervisor, probe filesystem, helper de bloqueio e README),
`tests/diagnostic-lifecycle.test.cjs`, `tests/helpers/diagnostic-wait.cjs`, esta
seção e `docs/evidencias-pre-5.2-e5-1/`. Alterações E.5 anteriores preservadas.

**Pendências objetivas:** demonstrar fechamento/saída natural no volume 500 sob
limites justificados; identificar, caso recorrente, o detentor do bloqueio histórico
FS-01. Não presumir estabilidade de produção nem compatibilidade universal a partir
desses ensaios. Não houve alteração de schema, banco comercial habitual, migrações, caminhos oficiais, regras
comerciais, licenciamento, IPC, dependências, lockfile ou emissor. Sem commit,
push, instalador ou início da E.5.2. A distribuição continua sem liberação.

Antes de reconsiderar 500, recomenda-se medir o custo por operação/reconciliação
em volumes pequenos e planejar perfil de CPU/alocações nativas, mantendo todas as
checagens comerciais. Retomar a sequência histórica depende de orçamento de
recursos e instrumentação de sua fase final; não foi iniciado outro ensaio pesado.

## E.5.2 — Segurança de dependências

### Escopo, baseline e método

Execução de 12/12/2026, a partir do HEAD
`14ac589533f39edeab6c2ff457776a04dcd53946` (E.4 commitada). O estado inicial
já continha as alterações E.5/E.5.1 descritas acima, sem arquivos preparados no
índice. Foram registrados hashes de 790 arquivos de fonte/evidência antes da
primeira mudança. A coleta inicial continha 950 registros de dependências no
lockfile, dos quais 777 manifests estavam efetivamente instalados; os demais
registros ausentes eram condicionais/opcionais. Não confundir registros do lock
com pacotes instalados ou com pacotes distribuídos.

Hashes SHA-256 anteriores:

- `package.json`: `505c1719420223763b756a37aec5eb2f58eb0d266c5f0880abba12857bc88106`.
- `package-lock.json`: `680a3d03c0f5263783ccbd0ae3444e73c37f4628bb7ce852f5a579fe074d6f12`.

A investigação utilizou metadados npm/GitHub/CVE, árvores efetivas, inspeção
estática dos consumidores e testes benignos limitados. Não foram desenvolvidas
ou executadas provas de exploração. `unzipper-proof.cjs` permaneceu intocado e
não foi utilizado. Não houve `audit fix --force`, edição corretiva de
`node_modules`, acesso à base habitual ou ao cofre privado. As licenças dos
ensaios comerciais são efêmeras, emitidas pelo harness autorizado.

As evidências reproduzíveis estão em
[evidencias-pre-5.2-e5-2](evidencias-pre-5.2-e5-2/README.md), com metadados,
versões, hashes, alternativas rejeitadas, resultados e inventário do ASAR. Logs
brutos e cópias descartáveis permanecem em `.cache/e5-2` e `.cache/e52-*`, fora
do pacote. Nenhum dado comercial real foi usado.

### Avisos publicados e exposição conhecida

Consulta em 12/12/2026. A versão instalada é uma constatação local; a faixa
vulnerável e a versão corrigida são as informadas pelos advisories na data da
coleta. Alertas propagados não representam sete falhas independentes.

| Pacote inicial | Versão inicial distribuída | Natureza e caminho conhecido                                                                                                                                               |
| -------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| exceljs        | 4.4.0                      | Dependência direta; importação e exportação XLSX, modelos e relatórios. O alerta npm inicial propagava unzipper/archiver; há avisos próprios recentes fora dessa contagem. |
| unzipper       | 0.10.14                    | Transitiva do ExcelJS; módulo carregado pelo entrypoint, APIs Parse/Extract não chamadas no roundtrip documentado. Atualizada para 0.12.5.                                 |
| archiver       | 5.3.2                      | Transitiva; carregada pela infraestrutura streaming do ExcelJS. Sem invocação identificada nos caminhos documentais usados pelo produto.                                   |
| archiver-utils | 2.1.0 e 3.0.4              | Transitivas de archiver/zip-stream; propagação de glob.                                                                                                                    |
| glob           | 7.2.3                      | Origem de alerta moderado; carregado, sem pesquisa por glob no fluxo XLSX documental observado. Continua distribuído.                                                      |
| rimraf         | 2.6.3                      | Transitiva antiga do unzipper; presente antes, removida do ASAR com a resolução atual. Ainda existe em ferramentas de build.                                               |
| zip-stream     | 4.1.1                      | Transitiva de archiver; alerta propagado. Continua distribuída.                                                                                                            |

Os dois ASARs anteriores foram inventariados sem executar seus módulos. Os sete
nomes estavam efetivamente presentes; a auditoria não se limitou ao manifesto
raiz. A presença sem chamada identificada reduz a exposição conhecida, mas não
prova impossibilidade de alcance por outros inputs ou APIs futuras.

O advisory revisado
[GHSA-2756-j7rr-9464](https://github.com/advisories/GHSA-2756-j7rr-9464), publicado
em 07/12 e atualizado em **11/12/2026 23:33:40 UTC**, informa unzipper
**<= 0.12.4 afetado e 0.12.5 corrigido**. A referência histórica à 0.12.4 nas
seções anteriores está superada por esta atualização. A correção foi instalada
e conferida no código empacotado, sem executar a condição vulnerável.

O advisory revisado
[GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g), atualizado
em 04/12/2026, informa glob <= 14.0.5 afetado e 14.0.6 corrigido, envolvendo
`ignore` absoluto e `root`/`cwd` com chaves. Não foi encontrado esse uso no produto.
O glob 7.2.3 permanece afetado por versão: não foi reclassificado como corrigido.

No build, cross-spawn 7.0.6 estava nas faixas de três avisos revisados, atualizados
em 01/12 e 04/12: [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m),
[GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) e
[GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f).
A seleção 7.1.1 cobre as três faixas publicadas. css-what 8.0.0 foi atualizado
para 8.1.0, versão corrigida dos três avisos revisados de 10/12, incluindo
[GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4).
Esses componentes pertencem à cadeia de ferramentas, não ao processamento
comercial no ASAR produzido.

Permanecem alertas revisados de minimatch 9/10 e tar 7.5.22, com propagação por
ferramentas de empacotamento. As faixas e datas de cada aviso, inclusive os 23
avisos de tar retornados pelo auditor, estão integralmente discriminadas em
`advisories-current.json`. Não foram agrupadas como uma vulnerabilidade única
nem reproduzidas por payloads. Por exemplo,
[GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm) requer tar
8.0.0; outros avisos da coleta requerem 8.0.2. A versão atual upstream consultada
foi [tar 8.1.7, publicada em 10/12](https://github.com/isaacs/node-tar/releases/tag/v8.1.7).
O fato de tar não entrar no ASAR não elimina o risco durante download/extração
na construção do aplicativo. Os consumidores inspecionados incluem app-builder-lib
(extração de arquivo) e node-gyp (extração streaming de headers). O projeto mantém
npmRebuild: false e binários Node-API; isso evita compilação forçada neste pack,
mas não remove a cadeia nem valida todos os caminhos futuros de build. Os padrões
de minimatch/glob usados por ferramentas são sobretudo definidos pelo projeto,
não pelo XLSX recebido; erro em exclusões ainda pode afetar a integridade do pacote.

### Avisos próprios do ExcelJS e confiabilidade

O npm ainda aponta ExcelJS 4.4.0 como última versão estável; não foi identificada
uma versão oficial estável corrigindo os avisos próprios recentes. Foram
consultados os registros primários publicados no
[CVEProject/cvelistV5](https://github.com/CVEProject/cvelistV5/tree/main/cves/2026/128xxx),
CNA VulnCheck, publicados em 13/11/2026 e atualizados em 13/11 ou 17/11 conforme
`cve-records.json`. Eles atribuem os problemas ao ExcelJS até 4.4.0.

| Registros                           | Caminho descrito                                          | Aplicabilidade e ação defensiva                                                                                                  |
| ----------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| CVE-2026-128337                     | Formatação condicional x14                                | Importação documental plausível; a pré-validação agora rejeita formatação condicional, sem testar poluição de objetos.           |
| CVE-2026-128338/339/340/341/342/343 | Colunas, merges, nomes definidos, sqref, sheetId e linhas | Metadados chegam ao parser documental; limites estruturais verificados antes do Workbook.xlsx.load.                              |
| CVE-2026-128344                     | Âncoras de imagem                                         | Desenhos, gráficos e mídia rejeitados antes da interpretação; fotos de catálogo seguem serviço próprio.                          |
| CVE-2026-128345                     | Tradução de fórmulas compartilhadas                       | Fórmulas já proibidas; rejeição estrutural adicional antes do carregamento.                                                      |
| CVE-2026-128346                     | Temporários do WorkbookReader streaming                   | Nenhuma invocação dessa API pelo produto identificada. Teste benigno de contrato/limpeza não é comprovação de correção do aviso. |
| CVE-2026-128347                     | WorkbookWriter.addImage com filename                      | API não utilizada, nenhum filename fornecido pelo renderer ao ExcelJS. Não declarar correção upstream.                           |

Os espelhos GitHub consultados para CVE-128339/340/341/344/346/347 são
**unreviewed**, sem faixa npm/patched version mapeada na resposta da API. Por
exemplo, [GHSA-5pwm-xv7w-v3cm](https://github.com/advisories/GHSA-5pwm-xv7w-v3cm).
Não aparecerem no npm audit não os torna inexistentes. Os registros CNA descrevem
impacto alto de disponibilidade no ExcelJS; os vetores/CVSS genéricos não foram
transpostos automaticamente para este aplicativo offline. Selecionar arquivo
externo continua sendo uma fronteira de confiança relevante. Há referências de terceiros,
inclusive um fork que comercializa/endossa mudanças próprias; não são releases
oficiais do ExcelJS nem revisão independente equivalente à revisão GitHub.
A publicação CNA e a correspondência com o código instalado justificam defesa,
mas não certificam integralidade dos relatos ou cobertura de todos os vetores.
O aviso de repositório GHSA-7cvf-3r55-r39q sobre consumo ZIP foi tratado como
relato adicional de terceiro; não foi encontrado como advisory global na API.
Não foi instalado esse fork.

### Caminhos reais e limites antes da interpretação

`electron/services/planilhas-catalogo/formato.ts` usa
`Workbook.xlsx.load(Buffer)` e `Workbook.xlsx.writeBuffer`. Relatórios XLSX usam
`electron/services/exportacoes/xlsx.ts`, também writeBuffer, com DTOs oficiais.
CSV usa parser/serializador próprio limitado e reversão segura de texto; não
utiliza o leitor CSV do ExcelJS. Não foram encontrados usos produtivos de
WorkbookReader/WorkbookWriter streaming, addImage/getImages ou unzipper.Extract
para diretórios. Os imports raiz do ExcelJS carregam módulos streaming mesmo
sem invocá-los, razão para não simplesmente apagar esses pacotes.

Uma instrumentação temporária do carregador, sem editar dependências, observou
roundtrip XLSX/CSV sintético antes/depois: archiver, archiver-utils, glob, unzipper
e JSZip carregados; zero chamadas a archiver, unzipper.Parse e unzipper.Extract.
É evidência desses caminhos executados, não uma prova sobre todos os arquivos.
JSZip realiza a leitura/escrita documental. Fotos e recursos do catálogo são
processados separadamente pelo serviço oficial/sharp; não se adicionou imagem
recebida de planilha ao ExcelJS. Backup continua usando yauzl/yazl próprios.

Limites anteriores preservados: arquivo 8 MiB, 256 entradas ZIP, 64 MiB realmente
expandidos com CRC/tamanho conferidos, UTF-8 válido, 5000 linhas comerciais,
4000 caracteres por célula, limite agregado de texto, proibição de links externos,
macros, criptografia, symlinks e partes binárias. O worker mantém 30 segundos e
heap V8 antigo/jovem de 256/16 MiB. Isso não é limite rígido de RSS ou memória
nativa nem demonstra solução de PERF-01.

A lacuna encontrada foi a ausência de verificação estrutural completa de nomes
no workbook e a dependência de regex para atributos XML. Foi adicionado saxes
6.0.0 como dependência direta fixada, usada somente na pré-validação XML, sem
expandir intervalos em células. A versão 6 é a release oficial mais recente
consultada (2021), não um fork; a versão 5 transitiva continua isolada sob ExcelJS.
A nova dependência tem integridade fixada no lock e amplia a manutenção do
preflight, sem introduzir API nativa ou download em runtime. Antes de chamar ExcelJS:

- Resolve namespaces, aspas simples/duplas e entidades; consulta os atributos
  efetivamente não qualificados, sem aceitar que um atributo de outro namespace
  esconda o atributo relevante.
- Limita linhas a 5002, colunas a 64, folhas a 8, sheetId a 1024; rejeita IDs
  repetidos, coordenadas inválidas/invertidas e referências externas/3D.
- Limita 500.000 elementos XML no ZIP, 100.000 células potenciais por intervalo,
  250.000 agregadas e 16.384 caracteres por nome definido; não itera essas células.
- Verifica merges, validações, referências, nomes definidos e dimensões; dimension
  e autoFilter têm coordenadas verificadas sem cobrar expansão inexistente.
- Rejeita fórmulas, DTD, links externos, formatação condicional, desenhos,
  gráficos e mídia, com mensagens constantes que não expõem XML/paths recebidos.
- Processa diretórios ZIP como diretórios, sem tentar interpretá-los como XML.

**Impacto de compatibilidade:** o contrato MNR de 12 colunas não mudou. Modelos,
listas dinâmicas e exportações oficiais passaram na reimportação. Arquivos
externos com formatação condicional, desenhos, nomes com fórmulas/referências de
linhas ou colunas inteiras, ou metadados acima desses limites passam a ser
rejeitados. Salvar valores no modelo oficial/CSV é a alternativa segura. Edição
manual em versões específicas de Excel/LibreOffice ainda requer checklist abaixo.
Isso é mitigação de entrada, não correção interna de todas as falhas do ExcelJS;
limites V8 e contadores não provam segurança total contra consumo nativo ou
outros comportamentos ainda desconhecidos.

### Alternativas, experimentos e decisão

Cópias isoladas receberam lockfiles e instalações limpas; somente o candidato
que preservou os contratos dirigidos, build, UI de planilhas e auditoria ASAR foi
promovido. Nenhuma expectativa antiga foi removida para obter aprovação.

| Alternativa                                      | Evidência/impacto                                                                                                                                                                                | Decisão                                                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Atualizar ExcelJS upstream                       | Última estável ainda 4.4.0; não resolve avisos próprios.                                                                                                                                         | Manter versão, mitigar entrada e manter pendência.                                            |
| unzipper 0.12.5                                  | Override global fixado resolve cópia antiga sob ExcelJS; escopo apenas ExcelJS deixou resolução aninhada antiga/invalid no experimento. APIs carregam e contratos benignos passam.               | Promovido após npm ls válido/instalação limpa.                                                |
| archiver/archiver-utils/zip-stream/rimraf atuais | Archiver 8, archiver-utils 5, zip-stream 7 e rimraf 6 exigem mudanças principais; archiver-utils 5 ainda declara glob 10 afetado. Não há atualização compatível comprovada para o ExcelJS 4.4.0. | Não aplicar override de major para remover contagem.                                          |
| glob 14.0.6 sob archiver-utils                   | file.expand mudou `itens/um.txt` para `itens\um.txt` no Windows. Mudança principal excede faixa ^7 dos consumidores.                                                                             | Rejeitado; não ocultar diferença apenas porque expandMapping normaliza.                       |
| tar 8.1.7 global                                 | Extração de arquivo funcionou; API streaming exigida por node-gyp 12 retornou Promise e rompeu pipeline (ERR_MISSING_ARGS). 38/39 testes nesse candidato.                                        | Rejeitado. Override parcial também deduplicou para consumidor incompatível.                   |
| node-gyp 13                                      | Publicado com suporte a tar 8, mas @electron/rebuild 4.2.1 ainda requer ^12.2.0.                                                                                                                 | Mudança principal da cadeia nativa exige experimento/rebuild nativo próprio e decisão futura. |
| @electron/asar 4.3.4                             | Major validada pelas APIs criar/listar/extrair/stat/header e empacotamento Windows, Node >=22.12 atendido.                                                                                       | Promovido, sem trocar Electron ou SQLite.                                                     |
| ESLint 10.17 / typescript-eslint 8.75            | Atualizações compatíveis reduzem dependências de lint afetadas; lint/typecheck reais passaram.                                                                                                   | Promovidas.                                                                                   |
| cross-spawn 7.1.1 / css-what 8.1.0               | Mesma versão principal; contratos benignos Windows e consultas DOM testados.                                                                                                                     | Promovidos.                                                                                   |
| Lock reconstruído do zero                        | Alterava centenas de registros sem necessidade.                                                                                                                                                  | Rejeitado; resolução final preservou o seed anterior, com alterações direcionadas.            |
| Fork/substituição ampla do ExcelJS               | Origem, manutenção e compatibilidade não comprovadas; amplia muito o contrato de importação/exportação.                                                                                          | Não adotado; opção futura com avaliação independente.                                         |
| Excluir streaming/archiver do pacote             | Entry point raiz requer esses módulos; não demonstrada remoção segura.                                                                                                                           | Não remover arquivos manualmente do pacote.                                                   |
| Pré-validação estruturada                        | Lacunas locais verificadas com políticas pequenas e arquivos benignos; modelos existentes preservados.                                                                                           | Promovida; não equivale a release upstream corrigido.                                         |

Um ensaio inicial de streaming com sharedStrings retornou referência em vez de
texto **tanto no baseline quanto no candidato**; não é regressão desta atualização
nem API usada pelo produto. O teste compatível usa inline strings e verifica
limpeza após callback assíncrono do temporário. O erro e a comparação anteriores
foram mantidos nos logs, sem mudar expectativas dos testes existentes.

Na cópia descartável, o primeiro ensaio UI falhou por inexistência de `.git`,
raiz protegida cuja existência o mecanismo de autorização verifica. A mesma
falha foi reproduzida no código baseline e no candidato; criar um diretório
`.git` vazio somente nessa cópia corrigiu o ambiente. Não houve git init,
alteração do serviço de backup ou relaxamento de proteção. Isso não resolve o
EPERM histórico FS-01.

A resolução final alterou versões em 18 caminhos já existentes do lock, adicionou
9 registros e removeu 119, principalmente transitivas antigas/duplicadas e
reposicionamentos. Diferença textual grande no lock não significa atualização
geral de domínio: os detalhes por caminho e integridade estão em
`lock-comparison.json`. ExcelJS 4.4.0, Angular, Electron 43.8.6,
better-sqlite3 13.0.3, sharp 0.35.5 e TypeScript 6.0.2 foram preservados.
Um npm ci reproduziu o lock final byte a byte; npm ls completo/prod retornou zero.

### Resultados automatizados e pacote

| Verificação                          | Resultado observado                                                                                                                                                                          |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typecheck, lint, format:check, build | Código 0. Conferência final após a documentação; build novamente no pack.                                                                                                                    |
| Recorte defensivo e planilhas        | **30/30**, sem falhas/skips: 12 casos novos de dependências, 1 de grafo ASAR e 17 de planilhas existentes.                                                                                   |
| Lote geral serial                    | **394/394**, sem falhas/skips, 447,7 s. Mantém os 381 anteriores e adiciona 13.                                                                                                              |
| Licenciamento explícito              | **47/47**, sem falhas/skips, além da cobertura no lote geral.                                                                                                                                |
| Impressão                            | 22 casos existentes dentro do lote geral; cenários Electron local comercial/licenciado e ASAR com spool simulado aprovados. Nenhuma saída física.                                            |
| UI completa                          | Os dez scripts oficiais concluíram, incluindo compras, vendas, financeiro, recebimentos, correções, dashboard e estoque.                                                                     |
| Cadastros e desktop                  | Origens HTTP/custom protocol, UUID, SQLite pronto, pessoas/produtos/estoque offline aprovados.                                                                                               |
| Exportação gerencial                 | **174 XLSX/PDF** validados por openpyxl/pypdf/pdfplumber, incluindo reabertura. A suíte UI também validou seus arquivos de estoque.                                                          |
| Backup/planilhas local               | Restauração, reinício real e segunda reabertura; 16 relatórios independentes e modelo/XLSX/CSV do catálogo aprovados.                                                                        |
| Backup/planilhas HTTP supervisionado | Reensaio completo aprovado com 16 relatórios e arquivos do catálogo; primeira tentativa falhou no seletor do harness, corrigido sem relaxar assertivas.                                      |
| Migrações/backups 5, 6 e 7           | Casos oficiais do lote geral passaram, preservando dados, fotos, referências e licença.                                                                                                      |
| Windows x64 pack                     | Código 0, somente diretório, em release/e52-development; perfil development, sem instalador.                                                                                                 |
| Auditoria ASAR                       | Código 0: 8457 arquivos inspecionados, 61 bundles renderer, 119 canais IPC; verificações de isolamento e ausência de chaves privadas aprovadas.                                              |
| Dependências ASAR                    | **98 manifests / 98 alcançáveis pela produção**, contra 201 manifests no ASAR anterior; nenhum pacote direto de dev indevido. unzipper 0.12.5 e preflight compilado conferidos por conteúdo. |
| ASAR em execução                     | Planilhas, backup/restauração, duas reaberturas e impressão simulada aprovados. 16 arquivos independentes no cenário de planilhas.                                                           |
| npm audit --omit=dev                 | **7 → 5 pacotes alertados**: antes 5 moderados/2 altos; depois 5 moderados, sem alto/crítico nessa contagem. Código 1 esperado porque há alertas.                                            |
| npm audit completo                   | **27 → 15 pacotes alertados**: antes 23 moderados/3 altos/1 crítico; depois 14 moderados/1 alto, sem crítico. Código 1; não inclui todos os avisos ExcelJS unreviewed.                       |
| npm ls completo/produção             | Código 0, sem dependência inválida na resolução final.                                                                                                                                       |

O novo ASAR contém exceljs 4.4.0, unzipper 0.12.5, archiver 5.3.2,
archiver-utils 2.1.0/3.0.4, glob 7.2.3, zip-stream 4.1.1 e saxes 6.0.0/5.0.1.
Rimraf, tar, cross-spawn, css-what, ESLint, node-gyp e a ferramenta ASAR não estão
no inventário runtime desse pacote. Isso não elimina seus riscos no build.
O perfil comercial local foi ensaiado com emissor efêmero; não foi provisionado
um novo pacote comercial definitivo. Os ASARs antigos development e
licensing-isolated foram preservados com hashes iguais.

Os logs UI incluem erros intencionalmente injetados e avisos Chromium/GPU/NG0913;
os scripts aprovados concluíram suas assertivas. Nenhum asset foi redesenhado ou
proteção relaxada para remover esses avisos.

Foi encontrada e corrigida uma falha localizada do harness HTTP: o cenário de
planilhas escolhia mnr:// quando recebia o modo dev-supervisor. A aplicação e a
importação tinham aberto por HTTP; a falha ocorreu apenas ao buscar a janela
para setContentSize. As duas seleções de janela do cenário agora reconhecem
http e dev-supervisor. O log inicial e seu código 1 foram preservados; o reensaio
completo e os resultados posteriores estão discriminados em validacoes.json.
Não houve mudança de aplicação/IPC nem remoção das assertivas de responsividade.

O teste ASAR adicional inventaria manifests e alcançabilidade no grafo de
produção, confere manifesto raiz, bytes do preflight compilado e fonte do
unzipper empacotado contra a instalação fixada. O primeiro classificador acusou
@types/node apenas pelo nome compartilhado com uma devDependency; a inspeção
mostrou que a versão 14 era dependência de produção do fast-csv. A classificação
foi corrigida para considerar o grafo, com regressão que continua rejeitando um
ESLint não alcançável pela produção. Não se suprimiu indiscriminadamente a
verificação de dependências de desenvolvimento. O auditor tradicional continua
verificando isolamento, segredos e os 119 canais IPC.

Os ensaios de impressão usam o backend de teste e renderização real, sem enviar
trabalho físico. Homologação E.4 na POS-58 permanece histórica e específica do
equipamento. Os novos testes não ampliam aprovação de hardware. O ambiente executado foi
Windows 10 x64 (10.0.19045); não houve novo ensaio físico em Windows 11. A execução geral
foi serializada (`--test-concurrency=1`), seguida pelos ensaios UI, sem benchmark
financeiro 500 em paralelo ou repetição desse benchmark.

### Preservação, rollback e arquivos

Alterações E.5.2: `package.json`, `package-lock.json`,
`electron/services/planilhas-catalogo/formato.ts`, novo `xml-limits.ts`,
`tests/dependency-security.test.cjs`, `tests/dependency-package-audit.test.cjs`,
`scripts/dependency-package-audit.mjs`, `scripts/verify-package.mjs` e
`scripts/backup-restauracao-smoke.mjs`, `scripts/planilhas-catalogo-scenario.mjs`, além desta seção e das evidências E.5.2.
Os dois últimos ajustes são somente nos harnesses: reconhecimento de HTTP supervisionado
e saída de pacote própria sob `release/`,
para preservar ASARs anteriores; não muda o serviço de backup do produto.

Os hashes finais e a preservação dos demais arquivos constam de
`preservacao.json`. A parte E.5/E.5.1 deste relatório foi conservada como prefixo
byte a byte. Schema 7, migrações, banco/backup, regras comerciais, IPC,
licenciamento e emissor não receberam correções nesta etapa. Os diretórios de
ensaio ficam isolados e ignorados pelo Git; o pacote não contém perfis, bancos,
chaves privadas, ferramentas do emissor ou scripts de diagnóstico de exploração.

Rollback técnico disponível nas cópias de fonte anteriores em
`.cache/e5-2/source-before/`, `package-before.json` e `lock-before.json`: restaurar
somente os arquivos promovidos, remover os novos arquivos E.5.2 se necessário,
executar npm ci, reconstruir Electron/Angular e repetir validações. Não usar
reset global do repositório, que descartaria também progresso E.5/E.5.1. Não exige rollback de banco ou migração. Reverter dependências também
reintroduz as vulnerabilidades anteriores, portanto não libera distribuição.

### Riscos restantes e decisão

| Ocorrência | Estado E.5.2                                  | Fundamentação e próximo passo                                                                                                                                                                                |
| ---------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| SEC-PROD   | **PENDENTE**, com redução de risco comprovada | unzipper corrigido; entrada XLSX com mitigação estrutural; glob 7 e ExcelJS sem release oficial de correção integral permanecem. Não há comprovação de segurança total para arquivo de origem não confiável. |
| SEC-BUILD  | **PENDENTE**                                  | cross-spawn/css-what e parte da cadeia de lint/ASAR corrigidos; tar alto e minimatch/glob ainda afetados nas ferramentas. Override tar incompatível foi rejeitado.                                           |
| PERF-01    | **PENDENTE**, sem mudança                     | Nenhum novo ensaio de 500 vendas; não inferir resolução pelo teste de 5000 linhas de catálogo.                                                                                                               |
| FS-01      | **PENDENTE**, sem mudança                     | Regressões que passaram não identificam o detentor do bloqueio histórico.                                                                                                                                    |

**Distribuição comercial não liberada.** A E.5 continua aberta. Prioridades:

1. Buscar correção oficial/retrocompatível da cadeia archiver/glob ou planejar
   encapsulamento/substituição mínima com todos os contratos validados; não impor
   glob major silenciosamente.
2. Validar cadeia Electron rebuild/node-gyp com tar corrigido em experimento
   próprio, incluindo compilação nativa real quando aplicável, antes de mudar
   faixas principais. Construir apenas com fontes/downloads autenticados e
   versões fixadas reduz exposição, mas não comprova eliminação do risco residual.
3. Acompanhar correções oficiais dos avisos ExcelJS e revisar a suficiência dos
   limites com revisão independente. Até lá, usar somente modelos oficiais e
   arquivos de origem confiável; CSV evita o caminho ZIP/XML, mas não dispensa
   validação de conteúdo. Não aceitar automaticamente risco em nome do proprietário.
4. Manter PERF-01/FS-01 nas investigações específicas e concluir/aceitar
   formalmente os riscos restantes antes de reconsiderar distribuição.

Checklist manual complementar, ainda **pendente**: editar/regravar o modelo em
Excel/LibreOffice efetivamente usados pelo cliente, conferir listas, acentos,
zeros, números, datas e reimportação com revisão; conferir relatório exportado
em leitor independente instalado; repetir regressão de hardware somente por
solicitação explícita, sem impressão automática. Testes automatizados de leitura
independente não equivalem a homologação física/manual desses aplicativos.

Não houve commit, push, instalador ou início da etapa 5.2. A classificação desta
seção separa êxito funcional observado de pendências de segurança; queda na
contagem npm audit não é aprovação global da E.5.

## E.5.3 — Desempenho e estabilidade

Execução em **14/12/2026**, Windows 10 x64, Node 26.13.0 e better-sqlite3 13.0.3.
**PERF-01 e FS-01 permanecem PENDENTES.** Foi identificada uma origem verificável
do trabalho excessivo no caminho oficial de escrita; nenhuma otimização de domínio
foi aplicada. Não houve novo benchmark 500, liberação comercial ou alteração da
classificação de SEC-PROD/SEC-BUILD.

### Baseline e preservação

HEAD `14ac589533f39edeab6c2ff457776a04dcd53946`, sem alterações no índice.
AGENTS, README, relatório E.5/E.5.1/E.5.2, documentação dos diagnósticos, evidências
anteriores e fontes relacionadas consultados antes da instrumentação. Snapshot
SHA-256 dos **818 arquivos preexistentes**, incluindo todo o progresso anterior.
O pequeno bootstrap criado pela própria coleta foi excluído do baseline após
conferência do hash, com registro explícito, não confundido com arquivo anterior.

Hashes das dependências **preservados**:

- package.json: `03b86b1800ecf9f1289ae6c9934208e4d8e3176527470aa08dc20cd33a1552fa`.
- package-lock.json: `4e4f2b1d0e986c2cc7c684ab04d419c5ca922b41d08ec1fccba839c81c30e37c`.

Esta seção foi acrescentada mantendo o relatório anterior como prefixo byte a
byte. Evidências em [evidencias-pre-5.2-e5-3](evidencias-pre-5.2-e5-3/README.md).
Logs e bancos novos continuam isolados/ignorados, com UUID, sem substituir os
registros E.5/E.5.1/E.5.2 nem o antigo benchmark-financeiro.json. Nenhum banco
habitual, licença definitiva, cofre ou material privado de emissão foi acessado.

### Instrumentação e fases

Mudanças exclusivamente nos harnesses: opção `--profile-sql` na CLI/supervisor,
módulo sql-profile.cjs e atribuição no worker financeiro. Os defaults, limites,
checkpoints cooperativos, batchSize=1, comandos oficiais e transações permanecem.
Nada foi suprimido para reduzir carga: reconciliação, auditoria, validações,
integridade, alocações e consultas com aquecimento mais 20 medições foram mantidas.

O profiler registra preparação e execução pública get/all/run, linhas retornadas,
SQL normalizado sem parâmetros, primeira stack por template, scopes síncronos e
operações sintéticas de venda/devolução/recebimento. WeakMap associa statements
sem retê-los; resultados e parâmetros não são armazenados. Há somente 163
templates observados em cada volume, não milhões de consultas diferentes.
O profiler não implementa cache ou reutilização de statements no produto.

Fases: abertura/migrações de uma base vazia, cadastros/compra inicial, geração de
vendas e devoluções, recebimentos adicionais, nove consultas financeiras,
reconciliação/integridade/snapshot, escrita do relatório, finally/close e saída
natural. As reaberturas são processos separados, sem gerar novas vendas.

Limitações da medição: tempos de scopes inclusivos se sobrepõem; o exclusivo
remove scopes filhos instrumentados, não todo o custo interno. Stack por template
é só a primeira ocorrência, não amostragem de CPU. Iteração é contada na criação
do iterator; não houve atribuição de consumo posterior. PRAGMA/exec/controle de
transação que não passam pelo prepare público ficam fora dessa contagem. O grupo
bruto generation-receipts inclui quatro consultas de contagem/identificação após
a geração; as operações receipt isolam os recebimentos efetivos.

### Medições progressivas e encerramento

Uma execução por comando; cada volume só avançou após análise do anterior e duas
reaberturas íntegras. Limites externos: **60 s até 100; 180 s em 250; working set
512 MiB e memória privada 768 MiB**, reserva inicial de RAM e piso de 512 MiB no
host. Supervisor valida PID, comando, UUID e CreationDate antes de interromper
somente o seu filho. Não foi necessário interromper nenhuma destas execuções.
Não houve benchmark simultâneo às suítes de integração nem GC/saída forçados.

| Vendas | Geração (s) | Consultas (s) | Total externo (s) | Close (ms) | WS (MiB) | Privado (MiB) | Heap pico (MiB) |
| -----: | ----------: | ------------: | ----------------: | ---------: | -------: | ------------: | --------------: |
|     25 |       0,819 |         0,464 |             1,788 |       9,76 |    101,5 |          82,5 |            29,0 |
|     50 |       2,598 |         0,542 |             3,607 |      33,03 |    155,8 |         139,1 |            44,6 |
|    100 |       8,570 |         0,869 |             9,905 |      10,22 |    224,0 |         210,0 |            59,3 |
|    250 |      45,187 |         0,820 |            46,609 |       7,09 |    256,3 |         240,2 |            68,0 |

Todos os quatro volumes perfilados passaram por: schema 7, reconciliação oficial,
integrity_check=ok, foreign_key_check=[], fechamento, saída natural 0 e **duas
reaberturas** com snapshot completo SHA-256 idêntico. Isso inclui dados técnicos,
operações e auditoria; a igualdade normalizada não substitui essa conferência.
Os picos de Windows/RSS/heap são observações por fase/amostragem, não máximos
absolutos nem medidas intercambiáveis de memória nativa.

Controle contemporâneo em 50, sem profiler: **3,289 s**, geração 2,385 s,
consultas 0,510 s, WS 128,2 MiB e privado 110,4 MiB. Perfilado: 3,607 s,
WS 155,8 MiB. O snapshot comercial normalizado coincidiu, incluindo quantidades,
centavos, vínculos, ledger e contagens de operações/auditoria, conforme a projeção
já descrita na E.5.1. O snapshot bruto entre bases difere por UUIDs/timestamps,
portanto não foi apresentado como idêntico. Esse único par mostra custo adicional
de instrumentação de aproximadamente 9,7% no tempo externo, sem estabelecer
intervalo estatístico ou fator universal.

O total de prepares em 50 (**69.251**) e em 250 (**1.245.259**) coincide exatamente
com os registros E.5.1 dos mesmos volumes. As projeções comerciais normalizadas de **todos os quatro volumes** também
coincidiram com os respectivos registros finais E.5.1, com UUIDs rastreados em
comparacoes.json. Os tempos externos anteriores (5,168 s
e 69,050 s) não foram usados para alegar otimização: ambiente/data, instrumentação
e estado do host diferem; o produto é o mesmo. Não houve alteração financeira.

### Causa do trabalho excessivo

**Caminho identificado:** comercial.ts, função write, executa
reconciliarFinanceiro depois da ação/auditoria, dentro da transação IMMEDIATE,
inclusive ao salvar rascunho. Uma venda da fixture executa salvarRascunho e
confirmar/confirmarComEntrada, acionando esse caminho duas vezes. Operações
financeiras/correções passam por comandoFinanceiro, que também reconcilia após
persistir seus efeitos. Retorno idempotente já existente é mantido.

financeiro-reconciliation.ts percorre **todos** os documentos confirmados/estornados,
verifica componentes e, para cada venda, chama parcelasFinanceiras e
resumoFinanceiro. Percorre ainda movimentos, alocações, origens e itens corrigidos.
Em financeiro.ts, one/many/total preparam novamente os templates a cada chamada.
parcelasFinanceiras consulta recebimentos e abatimentos por parcela; o resumo
faz várias consultas por venda, com aritmética BigInt e validações oficiais.
Não se encontrou necessidade de statement diferente apenas porque os parâmetros
mudaram; isso não autoriza remover a execução ou cachear o seu resultado.

| Vendas | Prepares totais | Na reconciliação | Na fase de geração/vendas | Recebimentos (operações) | Fase de consultas |
| -----: | --------------: | ---------------: | ------------------------: | -----------------------: | ----------------: |
|     25 |          27.064 |           13.723 |                    13.898 |                    1.398 |            11.130 |
|     50 |          69.251 |           50.689 |                    49.457 |                    4.345 |            14.406 |
|    100 |         219.970 |          196.425 |                   185.855 |                   16.800 |            15.456 |
|    250 |       1.245.259 |        1.208.710 |                 1.121.355 |                  103.000 |            16.590 |

Em 250, **571 reconciliações** responderam por **1.208.710 dos 1.245.259 prepares
(97,1%)** e por **37,708 s** de tempo inclusivo. Esse tempo está contido nos tempos
comerciais/geração, não pode ser somado a eles como custo adicional. A geração
levou **45,187 s**, enquanto o conjunto das nove consultas levou **0,820 s**.
Assim, a falha de prazo anterior durante geração/recebimentos não é explicada
principalmente pela fase de consultas medidas depois da fixture.

As primeiras vendas à vista fizeram 99 prepares; a última à vista em 100 fez
3.311 e em 250, **8.161**, com 247,1 ms instrumentados nessa última operação.
O custo por venda aumenta ao crescer o histórico. A contagem da reconciliação
cresceu 3,69× de 25→50 e 3,88× de 50→100, compatível com trabalho aproximadamente
quadrático na geração desta fixture: número de escritas cresce com N e cada uma
reexamina histórico crescente. Isso não prova uma lei exata para todo catálogo,
quantidade de itens, parcelas ou correções.

Somados os templates em 250: prepare consumiu **28,585 s** e get/all/run,
**9,450 s**. Esses são tempos internos instrumentados, sobrepostos aos scopes;
o restante inclui lógica JS, validações, serialização, transações/checkpoints e
a própria instrumentação. Não são todos os ciclos de CPU do processo. As sete
consultas pontuais mais frequentes examinadas por EXPLAIN QUERY PLAN já usam
índices (parcela, documento, item ou PK); uma ordenação de parcelas usa B-tree
temporária. Não há evidência de que adicionar indiscriminadamente um índice
resolveria o custo da repetição completa. Nenhum índice ou SQL foi alterado.

**Conclusão delimitada:** não é somente trabalho inventado pelo benchmark: ele
chama os mesmos serviços oficiais que salvam/confirmam na aplicação. A rajada
sintética amplifica a repetição e sua pressão de recursos; não mede sozinha a
experiência de um caixa com pausas e outros dados. Há um gargalo real de trabalho
no caminho do produto, mas o incidente original de 8,34 GB/saída e a conclusão
normal em 500 continuam sem comprovação específica nesta rodada. Contar prepares
não mede statements vivos, vazamento ou handles presos.

### Proposta mínima para decisão, sem implementação no produto

**Não aplicada.** Como exige mudar serviços/helpers de domínio, a decisão deve
preceder qualquer alteração no produto, conforme a autorização desta E.5.3.

1. Avaliar reutilização de **statements, nunca resultados**, limitada a uma
   invocação da reconciliação e à mesma conexão/transação. Preparar cada template
   necessário uma vez e executar novamente todos os binds e validações atuais.
   Não monkeypatchar Database no produto nem criar cache global de conexões.
2. Manter políticas distintas para safeIntegers/BigInt e demais modos: flags de
   statements são mutáveis, então o cache não pode misturar um total BigInt com
   um leitor Number por simples igualdade textual do SQL. Não reter parâmetros,
   DTOs ou rows; não deixar iterator ocupado e não usar após fechamento.
3. Preservar transação IMMEDIATE, idempotência e replay, rollback, auditoria,
   somas exatas, histórico, estoque/CMPM, verificações de referências e **a mesma
   reconciliação integral após cada operação**. Sem atalhar rascunhos, desabilitar
   auditoria ou trocar integridade por amostragem.
4. Impacto: helpers internos financeiro/reconciliação e seus consumidores; sem
   necessidade demonstrada de schema, migração, IPC, dependência ou mudança de
   fórmula. Uma adaptação explícita de leitores/contexto precisa de revisão;
   este relatório não propõe implementar um cache indiscriminado de db.prepare.
5. Comparar baseline/candidato em cópias do mesmo snapshot, com clock/comandos
   controlados: respostas oficiais completas, saldo e ledger, parcelas/alocações,
   auditoria/operações, replay sem duplicidade, rollback por falhas, concorrência,
   cancelamentos, devoluções, estornos e recuperação por backup/reabertura.
   Reexecutar suíte financeira/estoque/backup/licenciamento e E.5.2 antes de promover.
6. Repetir volumes pequenos sob limites e só então planejar **uma execução 500
   explicitamente autorizada**, incluindo todas as fases, fechamento e duas
   reaberturas. Reutilizar statements reduz preparação, mas não remove por si só
   a quantidade de execuções/varreduras nem garante prazo em 500.

Uma reconciliação incremental ou reescrita em consultas agregadas poderia reduzir
mais o trabalho, mas altera fronteiras de validação/SQL e exige projeto e provas
de equivalência separados. Não foi tratada como otimização localizada autorizada.
As versões anteriores dos quatro arquivos de harness foram recuperadas da
cópia isolada E.5.2, após conferir igualdade com os hashes do baseline E.5.3, e
preservadas em .cache/e5-3/source-before. Isso permite reverter somente esta
instrumentação sem descartar E.5/E.5.1/E.5.2.

Rollback de um futuro candidato deve restaurar somente seus fontes/artefatos de
build, mantendo bases e alterações anteriores; não há proposta de rollback de dados.

### FS-01 — revisão final e novas verificações

A fonte de migração continua aguardando snapshot de fotos, backup SQLite e
manifesto antes de executar DDL. Se a publicação de staging falha, openDatabase
fecha a conexão e propaga a falha, sem recriar ou migrar a origem. O probe mantém
staging/arquivos e executa uma nova abertura explícita, não retry no produto.

Foram repetidos em raízes próprias do repositório:

- Publicação normal: uma tentativa; proteção concluída, schema 5→7 e reabertura.
- EPERM induzido na publicação: origem continua schema 5, snapshot/fotos íntegros,
  parcial preservado, sem manifesto/proteção final ou migração. Nova abertura
  explícita posterior produz outra proteção e migra normalmente.
- Bloqueio Windows real por helper próprio, sem FileShare.Delete: EPERM observado;
  handle liberado em finally; mesmas verificações de falha segura e recuperação.

Nos três casos, integridade/FK passaram; dados históricos, identidade, IDs,
sequências, associações e hashes de fotos foram preservados. O probe terminou com
zero descritores **explícitos** observados. Isso não é inventário de handles nativos
completo. Nos casos de falha, renameAttempts=2 significa tentativa interrompida e
outra publicação na abertura explícita, com UUID diferente, não repetição oculta.

Nenhum EPERM natural foi reproduzido nos novos probes normais. O tratamento é
seguro nas condições testadas; **a causa histórica continua desconhecida**.
Não foi atribuído o incidente a OneDrive/antivírus, desativada proteção Windows,
forçado rename ou apagado staging. FS-01 não foi encerrado.

Se houver recorrência: preservar diretório, DB/WAL/SHM, fotos, parciais, horário,
PID/CreationDate e erro; interromper a tentativa de migração; conferir os handles
do caminho no instante da falha por ferramenta local autorizada. Não copiar
conteúdo pessoal para suporte/logs. Após liberar o impedimento, fazer nova abertura
explícita e conferir proteção, integridade e dados. Não apagar a base nem aceitar
proteção incompleta como backup válido. O procedimento não altera a raiz oficial.

### Regressões, arquivos e resultado

| Verificação                                                                                  | Resultado E.5.3                                                                                                  |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Typecheck / lint / build                                                                     | Saída 0 em todos.                                                                                                |
| Novos testes do profiler                                                                     | 3/3, sem skips. Integrados nos lotes abaixo.                                                                     |
| Recorte dirigido (diagnóstico, migração, backup, ciclo de vida, nascimento, segurança E.5.2) | **62/62**, sem falhas/skips.                                                                                     |
| Geral serial                                                                                 | **397/397**, sem falhas/skips; 408,2 s. Preservados os 394 anteriores e adicionados 3.                           |
| Backup/restauração Electron local                                                            | Arquivo schema 5, migração oficial, reinício e nova reabertura; 16 arquivos por leitores independentes; saída 0. |
| Backup/restauração Electron HTTP supervisionado                                              | Reinício e nova reabertura; 16 arquivos por leitores independentes; saída 0.                                     |
| Financeiro UI                                                                                | Cenário oficial, consultas somente leitura e interface; saída 0.                                                 |
| Smoke desktop                                                                                | SQLite pronto e dados de produtos/pessoas/estoque offline preservados; saída 0.                                  |
| Format:check e preservação finais                                                            | Registrados em validacoes.json/preservacao.json; nenhum arquivo no índice.                                       |

Comandos, períodos e hashes dos logs em validacoes.json. O lote geral contém
licenciamento, impressão simulada, planilhas/importação e proteções da E.5.2;
não houve reexecução da suíte UI completa ou novo pack ASAR nesta rodada, pois
nenhum fonte de aplicação foi modificado. Nenhum teste foi removido ou relaxado.

Mudanças existentes: scripts/diagnostics/financeiro-worker.cjs,
financeiro-cli.cjs, supervise.ps1 e README.md dessa pasta. Novos:
scripts/diagnostics/sql-profile.cjs e tests/diagnostic-sql-profile.test.cjs,
além desta seção/evidências. Os três novos testes verificam opt-in/gates,
transparência SQLite/rollback/resultados e identidade de exceções/this/scopes.
Não houve alteração do filesystem worker, domínio financeiro, SQL comercial,
contratos, estoque, schema/migrações, backup, licenciamento, dependências ou E.5.2.

Os fontes de diagnóstico/teste ficam fora da lista de arquivos distribuídos.
Nenhum novo pack/instalador ou ensaio físico foi produzido nesta E.5.3; o ASAR e a
homologação E.4/E.5.2 permanecem históricos, sem nova aprovação inferida. Não foi
executado qualquer script de prova de exploração.

| Ocorrência | Estado após E.5.3                          | Condição restante                                                                                                                                                                        |
| ---------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PERF-01    | **PENDENTE**, gargalo atribuído            | Otimização de domínio requer decisão; demonstrar conclusão normal em 500 sob limites, integridade, close e reaberturas. O incidente histórico de saída não foi reproduzido nesta rodada. |
| FS-01      | **PENDENTE**, tratamento seguro confirmado | Identificar o impedimento histórico se recorrente e manter protocolo seguro; falha induzida não resolve causa desconhecida.                                                              |
| SEC-PROD   | **PENDENTE**, inalterado                   | Preservadas correções e limitações E.5.2; não houve nova avaliação/correção de dependências.                                                                                             |
| SEC-BUILD  | **PENDENTE**, inalterado                   | Mesma classificação E.5.2; nenhum override, atualização ou aceitação de risco nova.                                                                                                      |

Para futura aprovação de estabilidade: decisão/revisão da proposta, regressões
de equivalência caso implementada, volume necessário concluído normalmente,
recuperação e encerramento medidos, tratamento/observação de FS sem perda e
homologação do notebook em perfil isolado. Consultas rápidas em 250 e testes
verdes não liberam 500 nem distribuição. **Distribuição comercial não liberada;
E.5 continua aberta.** Sem commit, push, instalador ou início da etapa 5.2.

## E.5.4 — Otimização controlada do Financeiro

### Decisão, baseline e rollback

Execução de 14/12/2026, a partir do HEAD
`14ac589533f39edeab6c2ff457776a04dcd53946`. Preservadas as alterações ainda não
commitadas E.5/E.5.1/E.5.2/E.5.3. AGENTS, README, relatório completo e proposta
E.5.3 consultados antes de alterar o produto. Baseline SHA-256 de **831 arquivos**,
índice vazio e cópias dos dois fontes financeiros originais. O build anterior
Electron/shared foi congelado em `.cache/e5-4/baseline-dist` para comparação.

Hashes preservados:

- package.json: `03b86b1800ecf9f1289ae6c9934208e4d8e3176527470aa08dc20cd33a1552fa`.
- package-lock.json: `4e4f2b1d0e986c2cc7c684ab04d419c5ca922b41d08ec1fccba839c81c30e37c`.

Candidata aplicada na árvore de trabalho, sem commit, com bancos/perfis sintéticos
isolados. Não houve atualização de dependências, schema, migração, IPC, regras de
estoque/CMPM, licenciamento ou emissor. O relatório anterior foi preservado como
prefixo byte a byte. Evidências:
[evidencias-pre-5.2-e5-4](evidencias-pre-5.2-e5-4/README.md).

Rollback exclusivo preparado em `.cache/e5-4/rollback.cjs`, com manifesto de hashes
em rollback.json. A conferência sem escrita passou; **rollback não aplicado**.
Se necessário, `--apply` verifica os hashes atuais, restaura somente financeiro.ts
e financeiro-reconciliation.ts das cópias anteriores, arquiva/remove apenas os
arquivos novos da candidata e o JS gerado específico, e recompila Electron.
Preserva documentação/evidências, alterações anteriores, bancos, licenças e
ASARs anteriores. Se encontrar edição inesperada, aborta. Não usa reset/checkout
global, não restaura bases e não apaga diretórios recursivamente.

### Implementação e invariantes

Novo módulo **electron/services/financeiro-read-scope.ts**. Uma instância privada
é criada **dentro da transação existente** de cada reconciliarFinanceiro e
eliminada em finally. Os mapas pertencem só a essa instância/conexão; nunca são
globais ou compartilhados entre operações/conexões. O callback é síncrono, rejeita
Promise/thenable e perde acesso à conexão ao terminar, mesmo após exceção/retorno
false. Leitor escapado não pode ser reativado por outra transação.

O leitor possui somente preparação e execução de leituras; não expõe Statement,
iterator, bind permanente, raw, pluck, expand ou mutação de flags. A chave contém
SQL exato e modo. São mapas independentes para get padrão, all padrão e all com
safeIntegers. Leituras padrão herdam o default da conexão; a preparação BigInt
recebe safeIntegers somente no seu mapa. Não se misturam flags de statements.
Os defaults da conexão não são alterados e devem permanecer estáveis durante a
invocação síncrona atual, cujo corpo não altera esses defaults.

Antes do uso, verifica conexão aberta/transação ativa e Statement não busy.
Somente statements reader/readonly são aceitos no escopo. Get/all são síncronos
e completamente consumidos; iterator não é oferecido. Um iterator externo usa
outro statement e não é incorporado ao cache. Não há reutilização de statement
ocupado nem depois do fechamento/descarte.

Os únicos objetos guardados nos mapas são statements; parâmetros, rows, DTOs,
resultados e totais não são guardados. A biblioteca 13.0.3 inspecionada reseta os
statements e limpa bindings nas saídas sem bind permanente (query-macros.cpp e
statement.cpp). O leitor nunca chama bind. Em finally os mapas são limpos e a
referência à conexão removida; a finalização nativa segue o lifecycle da biblioteca,
sem hacks de finalize/GC. Isso não promete finalização nativa imediata por callback.

Os helpers one/many/total, parcelasFinanceiras, resumoFinanceiro e saldoReembolso
aceitam explicitamente a fonte de leitura interna. Fora da reconciliação, com uma
conexão normal, preservam prepare/get/all anteriores. A soma BigInt, limites,
conversões e fórmulas de total/resumo não mudaram. Não se implementou monkeypatch
de Database.prepare no produto. O profiler de testes existente continua separado.

No corpo da reconciliação, somente **29 argumentos** db foram adaptados para reader;
SQL, loops, condições e retornos foram preservados. Uma comparação estrutural da
AST, incluindo o texto dos literais SQL e normalizando apenas esse identificador,
passou e tem hash em corpo-reconciliacao.json. O diff textual é maior por causa da
indentação do callback, não de remoção de verificações.

**comercial.ts/write e comandoFinanceiro permanecem com as mesmas transações
IMMEDIATE, auditoria, idempotência, replay, rollback e reconciliação integral após
cada escrita.** Não houve reconciliação incremental, resultado cacheado, SQL
agregado alternativo ou verificações puladas. O número de execuções por template
e de linhas lidas foi comparado antes/depois, não apenas o total de prepares.

### Comparações de desempenho controladas

Reutilizado o harness E.5.3 sem modificar sua instrumentação ou limites. Baseline
e candidata foram medidos nesta rodada, em bancos novos, no mesmo host Windows
10 x64/Node 26.13.0, com a mesma geração, profiler, consultas, checkpoints e
transações. Cada volume só avançou depois de conclusão natural, integridade e
duas reaberturas dos menores. Limites externos: 60 s até 100, 180 s em 250,
512 MiB working set/768 MiB privados, reserva de RAM e watchdog com identidade do
PID/comando/UUID/criação. **Nenhuma execução 500 foi feita.**

| Vendas | Prepares antes → depois | Execuções SQL (iguais) | Tempo externo antes → depois | WS amostrado antes → depois |
| -----: | ----------------------: | ---------------------: | ---------------------------: | --------------------------: |
|     25 |         27.064 → 15.245 |                 27.062 |              1,820 → 1,331 s |            100,9 → 74,2 MiB |
|     50 |         69.251 → 22.245 |                 69.249 |              3,505 → 2,186 s |            127,1 → 96,7 MiB |
|    100 |        219.970 → 30.819 |                219.968 |             10,047 → 3,735 s |            226,6 → 96,8 MiB |
|    250 |      1.245.259 → 54.628 |              1.245.257 |            46,723 → 10,138 s |           252,0 → 123,5 MiB |

| Vendas | Preparação global antes → depois | Reconciliação inclusiva antes → depois | Geração antes → depois | Consultas antes → depois |
| -----: | -------------------------------: | -------------------------------------: | ---------------------: | -----------------------: |
|     25 |                  0,757 → 0,487 s |                        0,514 → 0,173 s |        0,873 → 0,486 s |          0,459 → 0,495 s |
|     50 |                  1,844 → 0,758 s |                        1,724 → 0,484 s |        2,485 → 1,163 s |          0,620 → 0,579 s |
|    100 |                  5,846 → 1,160 s |                        6,808 → 1,352 s |        8,833 → 2,666 s |          0,646 → 0,643 s |
|    250 |                 29,133 → 2,222 s |                       38,202 → 5,836 s |       45,277 → 8,810 s |          0,844 → 0,820 s |

Em todos os volumes: os **163 templates**, execuções/linhas/erros por template,
quantidades observadas de chamadas por método e projeção comercial normalizada
coincidiram. Dentro de cada base, fechamento, saída natural 0, schema 7,
reconciliação, integrity_check=ok, foreign_key_check=[] e **duas reaberturas com
snapshot integral idêntico** passaram. Não houve interrupção de processo ou
ampliação de limites. Os tempos de fases, scopes, memória e hashes estão em
medicoes.json, incluindo os vetores por template; resumo das assertivas em
equivalencia-desempenho.json.

Em 250: **1.245.259 → 54.628 prepares**, redução observada de aproximadamente
**95,6%**, sem remover as **1.245.257 execuções SQL**. O wrapper de reconciliação
observou **571 chamadas em ambos**. Tempo externo **46,723 → 10,138 s**,
redução observada de aproximadamente **78,3%**; working set amostrado
**252,0 → 123,5 MiB**; memória privada amostrada **235,3 → 104,8 MiB**.
RSS, heap JS e memória externa por fase constam em medicoes.json, sem equiparar
heap a working set. Não se usa o antigo 46,609 s E.5.3 como baseline deste ganho.

Tempo inclusivo atribuído à reconciliação em 250: **38,202 → 5,836 s**.
Preparação global instrumentada: **29,133 → 2,222 s**. Execução global get/all/run:
**9,436 → 4,190 s**, com a mesma contagem de execuções/linhas. Tempos inclusivos se
sobrepõem; não somá-los ao tempo total como parcelas independentes.

Há limitações herdadas da instrumentação: PRAGMA/exec/controle transacional que
não passam pelo prepare público não entram no contador SQL. O verificador final
capturou uma referência antes de envolver o export no profiler, então o número
571 é o observado pelo wrapper, não uma contagem completa de toda chamada interna.
A verificação final continua executando, aparece na fase de integridade e está
incluída nos vetores globais. O grupo bruto de recebimentos inclui as quatro
consultas de contagem já descritas na E.5.3. Condições idênticas foram mantidas
nos dois lados, sem editar o profiler para produzir redução aparente.

Controle sem profiler em 50: baseline congelado **3,276 s**, candidata **1,899 s**,
com projeção comercial igual. Nos pares instrumentados de 50: 3,505 e 2,186 s.
Isso distingue ganho real de preparação de efeitos do profiler; não é estimativa
estatística do seu overhead. Baseline congelado é selecionado só no processo
sintético por resolução de módulos de teste, sem alterar módulos do produto ou
a biblioteca instalada.

Cada volume tem um par, não amostras aleatórias repetidas. Picos são amostrados;
ambiente/cache/host podem variar. Os percentuais descrevem estas execuções e não
são garantia de latência em outro notebook, catálogo ou combinação de parcelas.
Nenhum percentual mínimo foi usado para enfraquecer critérios de teste.

### Equivalência comercial e lifecycle

O novo cenário permanente usa comandos/UUIDs e relógio controlados, serviços
oficiais, 21 respostas, nove checkpoints e **206 registros em 26 tabelas**, com
conferência de estoque/CMPM, parcelas, pagamentos, recebimento parcial/quitação,
múltiplas formas, estorno de recebimento, devolução com perda, reembolso,
estornos individuais, estorno de devolução, cancelamento de venda/compra,
rollback após falha de auditoria, retry explícito e replay sem duplicação.

O baseline congelado e a candidata produziram **as mesmas respostas e o mesmo
estado completo normalizado**, inclusive os conteúdos da auditoria/operações,
não apenas suas contagens. O JSON esperado foi obtido do baseline e preservado
em tests/fixtures/financial-read-equivalence.json; o teste permanente compara a
candidata a esse registro. Não se recalculam valores por fórmula alternativa.

A normalização entre bancos remove somente identidade e horários de criação/
migração dos metadados. Datas/horários comerciais, valores, histórico e conteúdo
de auditoria são mantidos. Em cada base, snapshots das reaberturas são comparados
**brutos**, sem normalização. A cópia SQLite online pelo método nativo backup e
quatro aberturas por lado (duas da origem, duas da cópia) também foram conferidas.
Essa cópia é um teste adicional da API SQLite, não substitui os ensaios oficiais
.mnrbackup, executados nas suítes e Electron local/HTTP/ASAR.

Sete testes específicos verificam reutilização, parâmetros/resultados novos,
isolamento entre escopos/conexões, Number/BigInt e default da conexão, exceções
nativas e identidade de erro, rollback, fechamento, uso após descarte, promessa
assíncrona recusada e iteradores ocupados/independentes. Junto ao cenário golden,
são **oito novos testes**, sem substituir testes anteriores.

### Investigações intermediárias preservadas

- Primeiro teste numérico recebeu parâmetro SQLite REAL em SELECT ? AS valor;
  total somava BigInt e o teste falhou também no baseline. O teste passou a usar
  CAST(? AS INTEGER), correspondente aos campos inteiros oficiais. Não houve
  mudança na soma monetária para aceitar REAL.
- O cenário inicial enviava vendaId a métodos diretos de estorno/reembolso que
  aceitam movimentoId/reembolsoId, enquanto vendaId pertence à camada IPC.
  Corrigido somente o input sintético, preservando validadores do produto.
- A primeira comparação de snapshots encontrou 43 diferenças de timestamps dos
  cadastros iniciais e seus registros de auditoria. createCatalogService não
  recebe clock. O relógio foi controlado somente na preparação síncrona dessa
  fixture, restaurado em finally; não foram excluídos esses dados da comparação.
  A nova comparação estrita do estado inteiro passou. Nenhuma diferença foi
  dispensada como aceitável sem verificar sua origem.
- A comparação textual inicial do printer TypeScript variava com quebras de linha;
  substituída por comparação estrutural da AST incluindo os literais SQL. Logs
  anteriores foram mantidos; a AST confirmou o mesmo corpo de validação.

Esses eram defeitos/limitações dos ensaios novos, não regressões atribuídas à
candidata. As correções não removeram testes ou afrouxaram expectativas comerciais.

### Regressões, pacote e arquivos

| Validação                                                              | Resultado atual                                                                                                                |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Typecheck / lint / format:check / build                                | Todos com saída 0                                                                                                              |
| Testes dirigidos Financeiro/backup/segurança/lifecycle                 | **61/61**, sem skips                                                                                                           |
| Testes gerais (incluem vendas, compras, estoque, estornos e impressão) | **405/405**, sem skips                                                                                                         |
| Testes novos de escopo/equivalência                                    | **8/8**, incluídos nos gerais e dirigidos                                                                                      |
| Licenciamento                                                          | **47/47**, ensaio adicional separado                                                                                           |
| Suíte UI oficial                                                       | Dez scripts, todos aprovados                                                                                                   |
| Smoke desktop                                                          | Aprovado, cadastros/estoque offline e perfil isolado                                                                           |
| Electron local, backup legado schema 5                                 | Aprovado, restauração e duas reaberturas; 16 exportações lidas independentemente                                               |
| Electron HTTP supervisionado, catálogo/planilhas                       | Aprovado, restauração/reaberturas, XLSX/CSV independentes                                                                      |
| Impressão local com política comercial                                 | Aprovada com spool simulado, chave efêmera, bloqueio D.3, confirmação oficial sem duplicação                                   |
| Pack Windows x64                                                       | Aprovado em diretório novo, sem instalador                                                                                     |
| Auditorias ASAR de segurança/dependências                              | Aprovadas; 98 manifests de produção, 119 canais classificados, 61 bundles renderer; 8.458 entradas verificadas contra segredos |
| Candidata no ASAR                                                      | Os três JS financeiros correspondem byte a byte ao build testado                                                               |
| Windows ASAR, catálogo e restauração                                   | Aprovado, 16 exportações e leitores independentes                                                                              |
| Windows ASAR, impressão                                                | Aprovado com spool simulado, sem impressão física                                                                              |

A seleção dirigida de 61 tem lista explícita em validacoes.json; não corresponde
à mesma seleção de 62 da E.5.3. A suíte geral anterior foi mantida e ampliada de
397 para 405. Nenhum teste foi removido. Os 22 testes de impressão existentes
continuam na suíte geral; não houve alteração do template ou da infraestrutura E.4.

O pacote novo é de **desenvolvimento**, isolado em
release/e54-development/win-unpacked. O ensaio comercial local usa o harness
efêmero autorizado; não se afirma geração de pacote comercial definitivo. O ASAR
novo tem SHA-256 `c6a33c336eef3901b84606ef5868b725fd6bd906f20aa4e622a6f739f7b02215`.
Os três ASARs anteriores e seus hashes foram preservados. Não há mudança de
versões de dependências em relação à E.5.2; a auditoria confirma os patches
anteriores, não elimina as pendências SEC-PROD/SEC-BUILD.

Comandos completos, horários, códigos, contagens e marcadores sanitizados:
[validacoes.json](evidencias-pre-5.2-e5-4/validacoes.json). Logs brutos permanecem
em .cache/e5-4; índice SHA-256 em logs-locais.json. As instruções de reprodução dos
volumes seguem o diagnóstico E.5.3 e a tabela desta seção, sem avanço automático.
A conferência final de formatação/preservação está registrada nas evidências
após a elaboração deste relatório.

Arquivos de produto: financeiro.ts, financeiro-reconciliation.ts e novo
financeiro-read-scope.ts. Testes novos: financial-read-scope.test.cjs,
financial-read-equivalence.test.cjs, helper e fixture golden correspondentes.
Além desta seção e evidências E.5.4, nenhum arquivo anterior fora dos dois fontes
financeiros recebeu mudança. O prefixo do relatório anterior está preservado.
Os arquivos de diagnóstico E.5.3 e as correções de dependências E.5.2 estão intactos.

### Aceitação e pendências

**Candidata mantida para revisão do proprietário.** Foi demonstrada equivalência
comercial nos cenários controlados e no benchmark, isolamento dos statements,
redução real de preparação e regressões aprovadas. A otimização é restrita à
preparação de leituras dentro de cada reconciliação, localizada e reversível.
As verificações e suas execuções permanecem integrais. A aceitação técnica desta
candidata não equivale à aprovação global da E.5 ou à liberação de distribuição.

PERF-01 permanece **PENDENTE**: houve mitigação comprovada do custo de preparação
até 250, mas não foi executado nem concluído 500 nesta E.5.4. A autorização para
esse ensaio deve vir separadamente, com limites e condições revisados após estes
resultados. A quantidade de execuções/varreduras continua crescendo com o volume;
a candidata não converte a reconciliação integral em incremental.

FS-01 permanece **PENDENTE**, separado, sem nova atribuição de causa ou declaração
de resolução. SEC-PROD e SEC-BUILD permanecem **PENDENTES**; dependências/lockfile
não foram modificados e desempenho não muda a avaliação de segurança.

**Distribuição comercial não liberada.** Sem commit, push, instalador, material
privado de emissão, banco habitual ou início da etapa 5.2. Testes de licenciamento
usam somente chaves/assinaturas efêmeras do harness previamente autorizado; nenhum
cofre ou chave privada definitiva foi acessado. Testes de impressão usam spool
simulado, sem envio físico ou nova homologação de hardware.

## E.5.5-A — Validação de 500 vendas

### Resultado e escopo da aprovação

Em 14/12/2026 foi executado **uma única vez** o cenário **isolado de 500 vendas**,
com a candidata E.5.4 intacta: **APROVADO no escopo ensaiado**. Saída natural 0,
fechamento do banco e duas reaberturas oficiais íntegras. Não houve retry,
interrupção, ampliação de limites ou mudança no produto.

**PERF-01: MITIGADA COM RESSALVAS.** O timeout do workload isolado de 500 não
ocorreu nesta execução otimizada. A aprovação não abrange o cenário cumulativo
histórico 50→200→500, uso prolongado do aplicativo Electron nem desempenho no
notebook do cliente. Esses aspectos não foram executados nem aprovados aqui.
FS-01, SEC-PROD e SEC-BUILD permanecem **PENDENTES**, sem reclassificação.
**Distribuição comercial não liberada; E.5 permanece aberta.**

Evidências: [evidencias-pre-5.2-e5-5-a](evidencias-pre-5.2-e5-5-a/README.md).

### Preparação, identidade e preservação

HEAD `14ac589533f39edeab6c2ff457776a04dcd53946`, índice vazio, alterações anteriores
não commitadas preservadas. AGENTS e a seção E.5.4 foram consultados. Baseline
SHA-256 de **853 arquivos**, três JS financeiros compilados e quatro ASARs
anteriores. Não houve rebuild ou atualização de dependências. A conferência
contra os hashes da candidata E.5.4 passou, incluindo o leitor de statements,
helpers, reconciliação e os novos testes/golden.

O cache continua privado a uma invocação síncrona da reconciliação, dentro da
transação existente, por conexão/SQL/modo, sem resultados ou parâmetros retidos.
Nenhum fonte de produção ou harness anterior foi alterado nesta etapa.

Verificadas as evidências brutas e seus hashes das execuções candidatas
25/50/100/250 e respectivas reaberturas: saída natural, schema 7, integridade,
finally, db.close(), exit normal e duas reaberturas. A CLI confirmou os
pré-requisitos 10/25/50/100/250. Isso consulta evidências anteriores, **não executa
novamente esses volumes**. Foram inspecionados supervisor, worker, ciclo de vida,
SQL profiler e critérios de snapshot.

Memória física livre na pré-checagem: **2.899,0 MiB**; nenhum outro benchmark
pesado identificado. Limites externos preservados: **240 s**, **512 MiB de working
set**, **768 MiB privados**, piso de **512 MiB livres no sistema**. O supervisor
confere PID, comando, UUID e criação antes de interromper exclusivamente seu
filho. A reserva inicial exige ao menos 1.280 MiB livres. Nenhum limite foi elevado.
O menor valor livre amostrado durante o ensaio foi **2.861,5 MiB**.

Comando executado uma vez, protegido também por marcador exclusivo de tentativa:

```powershell
node scripts/benchmark-financeiro.cjs --volume=500 --permit-large --profile-sql --timeout-seconds=240
```

UUID `3fc4db72-fbe3-44e4-9838-bd2c6c903a4c`, PID **11816**, criação
`2026-12-14T16:18:19.8173400Z`. Variante cooperative, batchSize=1, banco novo em
`.local-data/test/e51-financeiro-*`; não há acumulação com os volumes anteriores.
O processo executou somente fixtures sintéticas pelos serviços oficiais.

### Medições observadas

| Métrica                                               |                Resultado |
| ----------------------------------------------------- | -----------------------: |
| Tempo externo do supervisor                           |             **29,797 s** |
| Geração de vendas/devoluções/recebimentos             |             **27,786 s** |
| Consultas financeiras                                 |              **1,527 s** |
| Reconciliação financeira, tempo inclusivo observado   |             **20,723 s** |
| Preparação SQL global instrumentada                   |              **4,164 s** |
| Execução SQL global instrumentada                     |             **15,280 s** |
| Verificação final de integridade                      |           **104,298 ms** |
| db.close()                                            |             **7,487 ms** |
| Prepares                                              |               **92.412** |
| Execuções SQL                                         |            **4.869.036** |
| Reconciliações financeiras observadas pelo wrapper    |                **1.138** |
| Templates SQL                                         | **163**, mesmos da E.5.4 |
| Erros SQL instrumentados                              |                    **0** |
| Working set Windows, pico amostrado                   |            **167,7 MiB** |
| Memória privada Windows, pico amostrado               |            **147,9 MiB** |
| RSS, maior leitura entre os marcadores Node           |            **170,5 MiB** |
| Heap JS usado, maior leitura entre os marcadores Node |             **46,4 MiB** |

Foram coletadas 186 amostras Windows. Picos são amostrados: working set, memória
privada, RSS e heap são medidas diferentes; os valores não prometem observação
contínua entre amostras. Os marcadores Node contêm RSS/heap/external/arrayBuffers
por fase; a série Windows e os dados SQL estão nas evidências.

Os tempos de reconciliação, preparação e execução são inclusivos e se sobrepõem
à geração; não somá-los como fases independentes. Mantida a instrumentação E.5.3/
E.5.4: PRAGMA/exec/controle transacional fora do prepare público não entram nas
contagens SQL. A referência capturada do verificador final não passa pelo wrapper;
por isso **1.138 é a contagem observada**, não o total absoluto de invocações.
A reconciliação final foi executada e suas leituras integram os contadores globais.
Reaberturas e inspeção posterior não são somadas às medições da geração.

Como referência histórica da candidata, 250 tiveram 10,138 s / 54.628 prepares /
1.245.257 execuções; 500 tiveram 29,797 s / 92.412 / 4.869.036. Os volumes são
diferentes e não constituem par A/B de 500. Não houve novo baseline sem otimização,
nem se usa o timeout anterior para anunciar percentual de ganho. O custo de executar
a reconciliação integral continua crescendo com o volume.

### Fechamento e duas reaberturas

Não se tomou a existência de result.json como prova de sucesso. A sequência
verificada foi: relatório escrito → finally → before-close → after-close com
open=false → main-resolved → before-exit e exit com normal=true/code=0 → supervisor
NATURAL_EXIT/exitCode=0. O finally não tinha transação pendente. Ao sair, as listas
Node de recursos ativos/handles/requests estavam vazias; isso não equivale a um
inventário completo de handles nativos do Windows.

Somente após confirmar essa sequência, executado:

```powershell
node scripts/benchmark-financeiro.cjs --volume=500 --reopen=3fc4db72-fbe3-44e4-9838-bd2c6c903a4c --timeout-seconds=240
```

UUID de verificação `3fe8c577-b115-450b-b65d-0472478cdc19`, PID **17744**,
criação `2026-12-14T16:19:45.1039160Z`. Processo separado, mesmas proteções, saída
natural 0 em **650 ms**. Efetuou **duas aberturas oficiais**, fechando ambas.
Em cada uma: schema 7, integrity_check=ok, foreign_key_check=[], reconciliação
financeira true e abertura oficial com reconciliação de estoque/comercial.

O snapshot integral de todas as tabelas, incluindo auditoria e operações,
coincidiu com o da geração nas duas aberturas, **sem normalização**:

`d485ca747ca7f9e5f347c4f89720fb4ea191523d2081f2d55a836ccca33d6914`.

Não se comparou apenas o hash de projeção comercial reduzida. Os critérios
intrabase da E.5.4 foram mantidos. Não houve nova comparação A/B de 500 com um
produto sem a candidata, pois essa execução adicional não foi autorizada.

### Conferência dirigida dos dados persistidos

Após as duas reaberturas, uma **inspeção suplementar somente leitura** da mesma
base sintética coletou digests/contagens por tabela e projeções dos helpers oficiais
resumoFinanceiro/parcelasFinanceiras. Não gerou vendas, recebimentos ou auditoria.
Usou readonly=true, query_only=ON, fileMustExist, validação da raiz sintética e
prazo externo de 15 s; terminou em cerca de **415 ms**, fechou a conexão e manteve
o snapshot e o SHA-256 do arquivo SQLite inalterados. Essa conexão é inventário
adicional, não uma terceira rodada do benchmark nem substituto das duas aberturas
oficiais anteriores. A leitura não integra os tempos/contadores acima.

Resultados:

- 500 vendas; uma compra de entrada de 2.000 unidades; 84 devoluções e 50 comandos
  posteriores de recebimento de R$ 0,01, conforme a fixture existente.
- **999 parcelas**, **384 movimentos financeiros**, **585 movimentos de estoque**,
  **1.143 operações** e **1.143 eventos de auditoria**, preservados no snapshot.
- Estoque final: **584 unidades / R$ 584,00**, consistente com custo unitário de
  R$ 1,00 da compra sintética; reconciliação oficial sem divergências.
- Soma dos valores originais das vendas, pelos resumos oficiais: **R$ 150.000,00**.
- Recebimentos efetivos: **R$ 66.700,50**; saldo a receber: **R$ 83.299,50**.
- Reembolsos pendentes: **R$ 8.400,00**. A fixture não paga esses reembolsos.
- Saldos, recebimentos e abatimentos das projeções de parcelas conferidos com os
  resumos oficiais. Não foi criada fórmula alternativa no produto.
- 26 tabelas inventariadas, com SHA-256 individual de suas linhas. Reconciliações
  financeira/comercial true, estoque consistente, integridade SQLite e FKs aprovados.

### Validações, arquivos e restrições

A execução e a verificação dirigida passaram. **Não foram repetidas as 405 gerais,
61 dirigidas, 47 de licenciamento, UI/build/pack da E.5.4**, pois não houve mudança
no produto, dependências ou harness; esses números são baseline anterior, não novos
resultados desta etapa. Realizada conferência dirigida das evidências, templates,
projeções oficiais, snapshots, lifecycle, isolamento e hashes de preservação.
A formatação da documentação e git diff --check foram conferidos ao encerrar.

Arquivos desta etapa: esta seção acrescentada ao relatório, preservando seu prefixo
anterior byte a byte, e a pasta docs/evidencias-pre-5.2-e5-5-a. Os auxiliares locais
ficam em .cache/e5-5-a; os logs UUID e a base permanecem nas pastas de testes
ignoradas. Nenhum dado bruto de cliente, licença ou segredo foi incorporado.
Os quatro ASARs anteriores e todos os fontes/arquivos anteriores foram preservados;
somente o relatório anterior recebeu acréscimo. Não houve nova compilação/pacote.

A aprovação é limitada a **uma amostra isolada neste host Windows/Node**, com catálogo
sintético e a distribuição de operações da fixture. Não demonstra latência em todo
catálogo, perfil de dados, sessão Electron prolongada ou notebook do cliente.
O cenário cumulativo histórico permanece **NÃO EXECUTADO/PENDENTE**.

**PERF-01 mitigada com ressalvas; FS-01, SEC-PROD e SEC-BUILD pendentes.** Sem novas
otimizações, schema/migrações/IPC/licenciamento/dependências alterados, banco habitual,
cofre privado, impressão física, commit, push, instalador ou início da etapa 5.2.

## E.5.5-B — Fechamento técnico e matriz de liberação

### Conclusão e decisão atual

**APTO PARA HOMOLOGAÇÃO FÍSICA, COM RESSALVAS**, exclusivamente em perfil isolado,
com dados/arquivos sintéticos de procedência controlada e o roteiro abaixo.
Isso permite ensaios funcionais/periféricos; **não libera distribuição comercial,
instalador nem autoriza a 5.2**. O artefato atual é de desenvolvimento. A conferência
da licença legítima depende de um artefato com confiança pública/enforcement
apropriados, disponibilizado pelo proprietário em momento autorizado.

- **PERF-01: MITIGADA COM RESSALVAS**, preservando a aprovação isolada E.5.5-A.
- **FS-01: PENDENTE**, falha segura comprovada nas condições ensaiadas, causa
  histórica desconhecida e ambiente real ainda por validar.
- **SEC-PROD: PENDENTE/BLOQUEIA DISTRIBUIÇÃO**. Há mitigação parcial, não uma
  correção integral comprovada da entrada XLSX/cadeia distribuída.
- **SEC-BUILD: PENDENTE/BLOQUEIA DISTRIBUIÇÃO**, mesmo com componentes afetados
  ausentes do ASAR. Risco do processo de construção não é risco runtime equivalente.
- Interface/escopo Windows e checklist físico: **PENDENTES** de execução/aceite.

Nenhum risco foi aceito pelo Codex em nome do proprietário. Não há justificativa
para classificar o sistema como APTO PARA SOLICITAR LIBERAÇÃO DA 5.2 agora.

### Inspeção, baseline e método

Revisão de 14/12/2026, HEAD `14ac589533f39edeab6c2ff457776a04dcd53946`, sem stage.
AGENTS, README e o relatório completo foram consultados, priorizando E.5.2–E.5.5-A,
fontes de preflight/worker, paths, migração, política de pacote e evidências.
Baseline SHA-256 de **866 arquivos preexistentes** e quatro ASARs, preservados.
O relatório até E.5.5-A permanece prefixo byte a byte; esta seção é um acréscimo.

Não houve nova funcionalidade, correção/otimização, alteração de dependência,
lockfile, SQL, reconciliação, transação, IPC, schema 7, migração, backup,
licenciamento, dados habituais ou emissor. Não foram executados benchmark,
restauração, impressão física, scripts de prova técnica ou instalador.

As coletas atuais são somente metadados npm/GitHub/CVE, manifests instalados,
leitura estática e reauditoria do ASAR existente. As duas chamadas npm audit
retornaram código 1 por alertas, não por correção aplicada; não houve audit fix,
instalação nem execução de conteúdo dos advisories. Fontes, datas, faixas,
severidades e recomendações individuais estão em
[matriz-seguranca.json](evidencias-pre-5.2-e5-5-b/matriz-seguranca.json).

### PERF-01 — encerramento formal do cenário isolado

| Marco                         | Volume |  Prepares | Execuções SQL | Tempo externo |  WS amostrado | Lifecycle               |
| ----------------------------- | -----: | --------: | ------------: | ------------: | ------------: | ----------------------- |
| E.5.3, antes da otimização    |    250 | 1.245.259 |     1.245.257 |      46,609 s |     256,3 MiB | natural + 2 reaberturas |
| E.5.4, baseline contemporâneo |    250 | 1.245.259 |     1.245.257 |      46,723 s |     252,0 MiB | natural + 2 reaberturas |
| E.5.4, candidata              |    250 |    54.628 |     1.245.257 |      10,138 s |     123,5 MiB | natural + 2 reaberturas |
| E.5.5-A, candidata isolada    |    500 |    92.412 |     4.869.036 |  **29,797 s** | **167,7 MiB** | natural + 2 reaberturas |

A única execução 500 autorizada E.5.5-A tem UUID
`3fc4db72-fbe3-44e4-9838-bd2c6c903a4c`, saída 0, finally/db.close() e duas
reaberturas íntegras. Schema 7, integrity_check=ok, FKs/reconciliações oficiais,
snapshot integral/auditoria preservados. Memória privada amostrada 147,9 MiB;
limites 512/768 MiB e 240 s respeitados. O sucesso não depende apenas de result.json.
As evidências e projeções permanecem em
[evidencias-pre-5.2-e5-5-a](evidencias-pre-5.2-e5-5-a/README.md).

Apenas o par de 250 contemporâneo sustenta o ganho antes/depois da E.5.4; não se
comparam volumes diferentes como um novo A/B. Prepares não medem statements vivos,
picos são amostrados e tempos inclusivos se sobrepõem. O cache continua limitado
à reconciliação, por conexão/SQL/modo, sem reduzir a execução das verificações.

**Não repetido nesta etapa.** Cumulativo histórico 50→200→500, sessão Electron
prolongada e notebook do cliente continuam não testados por esse resultado.
Manter PERF-01 mitigada com ressalvas até F15/F16 e a definição explícita do escopo
suportado. Um novo benchmark exige autorização própria, não está no checklist.

### SEC-PROD e SEC-BUILD — revisão atual, sem mudança de dependências

Em 14/12, o audit de produção permanece em **5 pacotes moderados**, sem alto/crítico
nessa contagem; o completo permanece em **15 pacotes: 14 moderados e 1 alto**.
Os IDs dos advisories revisados retornados pelo npm são os mesmos da E.5.2.
Há **26 advisories diretos distintos** na auditoria completa (23 de tar, dois de
minimatch e um de glob), não 15 vulnerabilidades independentes. Alertas propagados
não somam novas causas. Os avisos próprios ExcelJS unreviewed ficam fora dessa
contagem: não desapareceram porque o npm não os lista.

Reauditado o **ASAR E.5.4 existente**, sem gerar pacote novo: 98 manifests
alcançáveis pela produção, 8.458 arquivos, 61 bundles renderer e 119 canais IPC
classificados; nenhuma chave privada detectada pelo auditor. SHA-256:
`c6a33c336eef3901b84606ef5868b725fd6bd906f20aa4e622a6f739f7b02215`.
Perfil **development/preparation**, não comercial. Os quatro ASARs anteriores
foram preservados; os mais antigos não representam as correções atuais e não são
candidatos à entrega. Fontes/versionamento do pacote estão em
[asar-current.json](evidencias-pre-5.2-e5-5-b/asar-current.json).

Pacotes apontados e suas versões efetivamente instaladas/distribuídas:

| Pacote / alerta npm                          | Instalado                            | ASAR atual   | Origem e âmbito                                                                                      |
| -------------------------------------------- | ------------------------------------ | ------------ | ---------------------------------------------------------------------------------------------------- |
| @electron/universal (moderate)               | 2.0.3                                | Ausente      | minimatch; ferramentas de build                                                                      |
| app-builder-lib (moderate)                   | 26.18.1                              | Ausente      | @electron/universal, dmg-builder, electron-builder-squirrel-windows, minimatch; ferramentas de build |
| archiver (moderate)                          | 5.3.2                                | 5.3.2        | archiver-utils, zip-stream; runtime/cadeia disponível                                                |
| archiver-utils (moderate)                    | 2.1.0, 3.0.4                         | 2.1.0, 3.0.4 | glob; runtime/cadeia disponível                                                                      |
| dmg-builder (moderate)                       | 26.18.1                              | Ausente      | app-builder-lib; ferramentas de build                                                                |
| electron-builder (moderate)                  | 26.18.1                              | Ausente      | app-builder-lib, dmg-builder; ferramentas de build                                                   |
| electron-builder-squirrel-windows (moderate) | 26.18.1                              | Ausente      | app-builder-lib, electron-winstaller; ferramentas de build                                           |
| electron-winstaller (moderate)               | 5.4.0                                | Ausente      | temp; ferramentas de build                                                                           |
| exceljs (moderate)                           | 4.4.0                                | 4.4.0        | archiver; runtime/cadeia disponível                                                                  |
| glob (moderate)                              | 14.0.9, 7.2.3                        | 7.2.3        | 1 aviso(s) direto(s); runtime/cadeia disponível                                                      |
| minimatch (moderate)                         | 11.0.12, 9.0.9, 3.1.5, 5.1.9, 10.2.6 | 3.1.5, 5.1.9 | 2 aviso(s) direto(s); versões runtime fora das duas faixas afetadas                                  |
| rimraf (moderate)                            | 2.6.3                                | Ausente      | glob; ferramentas de build                                                                           |
| tar (high)                                   | 7.5.22                               | Ausente      | 23 aviso(s) direto(s); ferramentas de build                                                          |
| temp (moderate)                              | 0.9.4                                | Ausente      | rimraf; ferramentas de build                                                                         |
| zip-stream (moderate)                        | 4.1.1                                | 4.1.1        | archiver-utils; runtime/cadeia disponível                                                            |

Os cinco apontamentos runtime vêm do aviso de glob; ExcelJS/archiver/auxiliares
herdam severidade. A análise documental usa Workbook.xlsx.load/writeBuffer e
JSZip; CSV tem parser próprio. Archiver/unzipper/glob são carregados pelo entry
point, mas suas operações streaming/extração/glob não foram invocadas no roundtrip
observado E.5.2. **Isso delimita exposição, não prova API inalcançável.** Não apagar
módulos arbitrariamente: o entry point continua exigindo a cadeia.

#### Advisories revisados e decisões individuais

Cada linha abaixo possui pacote/versões/caminho, presença no ASAR, mitigação,
evidência, incerteza e recomendação detalhados na matriz JSON. Faixas/primeira
correção são do publicador, não uma afirmação de compatibilidade do consumidor.
Severidade GitHub medium corresponde a moderada; mantida a severidade publicada,
sem transpor o vetor genérico automaticamente para o produto offline.

- **G — glob 7.2.3, runtime e build:** versão afetada, sem invocação vulnerável
  identificada; preservar pré-validação, APIs restritas e auditoria de inclusões.
  Recomendação: **aceitar somente com justificativa técnica e aprovação expressa
  do proprietário**, ou corrigir em execução separada. Não há aceite nesta etapa.
- **M — minimatch 9.0.9/10.2.6, build:** afetadas, ausentes do runtime nessas versões.
  Cópias runtime 3.1.5/5.1.9 não pertencem às faixas destes dois avisos; cópias
  11.0.12 na toolchain também estão fora. Recomendação: **corrigir antes da entrega**;
  major 9/10→11 exige validar consumidores e exclusões, não override automático.
- **T — tar 7.5.22, build:** não está no ASAR. Node-gyp 12.4.0/@electron/rebuild
  4.2.1 e app-builder-lib usam extração de headers/artefatos. Fontes/downloads
  controlados e npmRebuild:false reduzem exposição, não eliminam a cadeia.
  Recomendação: **corrigir antes da entrega; manter bloqueio até solução validada
  ou decisão formal específica**. Sem aceitação atual. As condições de cada aviso
  variam; hqgx é explicitamente non-Windows, enquanto há outros casos Windows/recursos.

| Advisory                                                                 | Pacote / decisão | Severidade | Faixa afetada       | Primeira correção publicada | Atualizado UTC |
| ------------------------------------------------------------------------ | ---------------- | ---------- | ------------------- | --------------------------- | -------------- |
| [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) | glob / G         | medium     | <= 14.0.5           | 14.0.6                      | 2026-12-04     |
| [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | minimatch / M    | medium     | >= 7.0.0, < 11.0.1  | 11.0.1                      | 2026-11-04     |
| [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | minimatch / M    | medium     | >= 7.4.0, <= 11.0.7 | 11.0.8                      | 2026-12-01     |
| [GHSA-25mm-r35j-6hgm](https://github.com/advisories/GHSA-25mm-r35j-6hgm) | tar / T          | high       | >= 7.5.22, < 8.0.0  | 8.0.0                       | 2026-12-01     |
| [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-02     |
| [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73) | tar / T          | high       | >= 7.5.5, < 8.0.0   | 8.0.0                       | 2026-12-02     |
| [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-02     |
| [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-02     |
| [GHSA-6wwr-g865-f46r](https://github.com/advisories/GHSA-6wwr-g865-f46r) | tar / T          | high       | >= 7.5.22, < 8.0.0  | 8.0.0                       | 2026-12-02     |
| [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6) | tar / T          | high       | >= 7.5.5, < 8.0.0   | 8.0.0                       | 2026-12-02     |
| [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339) | tar / T          | high       | >= 7.5.5, < 8.0.0   | 8.0.0                       | 2026-12-02     |
| [GHSA-98v3-7xjr-fg83](https://github.com/advisories/GHSA-98v3-7xjr-fg83) | tar / T          | high       | >= 7.5.22, < 8.0.0  | 8.0.0                       | 2026-12-02     |
| [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-02     |
| [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x) | tar / T          | high       | >= 7.5.0, < 8.0.0   | 8.0.0                       | 2026-12-02     |
| [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-02     |
| [GHSA-p96f-8xj2-g85p](https://github.com/advisories/GHSA-p96f-8xj2-g85p) | tar / T          | medium     | >= 7.0.0, < 8.0.0   | 8.0.0                       | 2026-12-02     |
| [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-02     |
| [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-02     |
| [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp) | tar / T          | high       | < 8.0.2             | 8.0.2                       | 2026-12-02     |
| [GHSA-72fp-85cc-g945](https://github.com/advisories/GHSA-72fp-85cc-g945) | tar / T          | high       | >= 7.5.22, < 8.0.0  | 8.0.0                       | 2026-12-02     |
| [GHSA-ph3c-p786-j4rp](https://github.com/advisories/GHSA-ph3c-p786-j4rp) | tar / T          | high       | >= 7.0.0, < 7.5.24  | 7.5.24                      | 2026-12-02     |
| [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-02     |
| [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-02     |
| [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-05     |
| [GHSA-5qxq-cgm8-6j7r](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-07     |
| [GHSA-343g-5v7x-x325](https://github.com/advisories/GHSA-343g-5v7x-x325) | tar / T          | high       | < 8.0.0             | 8.0.0                       | 2026-12-07     |

As datas e referências completas de todos estão em
[advisories-current.json](evidencias-pre-5.2-e5-5-b/advisories-current.json).
O aviso de unzipper GHSA-2756-j7rr-9464 continua corrigido **por versão 0.12.5**
no pacote atual; não usar a referência histórica a 0.12.4. Isso não encerra SEC-PROD.

**Aviso adicional de glob:**
[GHSA-hp5p-9wvv-f553](https://github.com/isaacs/node-glob/security/advisories/GHSA-hp5p-9wvv-f553),
publicado em 06/12, relata correção incompleta no bundle de 14.0.6/14.0.7/15.0.0;
faixas >=14.0.6 <14.0.8 e >=15.0.0 <15.0.1, corrigidas em 14.0.8/15.0.1.
O campo de severidade do advisory de repositório é **low**, embora seu texto a
chame medium; a API global retornou 404, a de repositório 200. Não foi promovido a
GitHub-reviewed. A faixa adicional não inclui glob 7.2.3 e o glob 14.0.9 da ferramenta
ASAR está fora dela; o alerta original de glob 7 continua. **14.0.6 isoladamente
não é mais uma referência suficiente de correção para uma futura candidata.**

#### ExcelJS 4.4.0 — relatos próprios e lacuna residual

Conferidos registros primários CNA/CVEProject publicados em 13/11/2026, com datas
de atualização por registro, e os espelhos GitHub **unreviewed**, sem pacote/faixa
npm mapeados. Eles justificam análise defensiva, não comprovam exploração no
MENARSS. Não é adequado descartá-los nem importar automaticamente os vetores
AV:N para um aplicativo local. Fontes em
[cve-current.json](evidencias-pre-5.2-e5-5-b/cve-current.json).

| Registro / severidade CNA                                                                                                     | Caminho / mitigação conhecida                                                                                                                                            | Recomendação atual                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| [CVE-2026-128336](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128336.json) / medium | Nomes definidos: não foi identificada verificação semântica de chaves/nomes reservados antes do load. Limites de área não demonstram mitigação de poluição de protótipo. | CORRIGIR ANTES DA ENTREGA; MANTER BLOQUEIO DE SEC-PROD.                                                           |
| [CVE-2026-128337](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128337.json) / high   | Formatação condicional rejeitada pelo preflight XML, antes do ExcelJS.                                                                                                   | Mitigação específica evidenciada; requer revisão de suficiência e aceitação formal residual, sem fechar SEC-PROD. |
| [CVE-2026-128338](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128338.json) / high   | Limites min/max de colunas até 64, contagem de elementos e orçamento de células antes do load.                                                                           | Mitigação específica evidenciada; correção upstream ou aceitação formal fundamentada antes da liberação.          |
| [CVE-2026-128339](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128339.json) / high   | Intervalos de merges limitados por coordenadas/área/orçamento antes do load, sem expansão no preflight.                                                                  | Mitigação específica evidenciada; correção upstream ou aceitação formal fundamentada antes da liberação.          |
| [CVE-2026-128340](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128340.json) / high   | Referências de nomes definidos limitadas por coordenadas, texto e área; não confundir com proteção de nomes semânticos do CVE-128336.                                    | Mitigação de expansão evidenciada; mantém bloqueio separado de nomes reservados.                                  |
| [CVE-2026-128341](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128341.json) / high   | sqref limitado por coordenadas/área/orçamento XML antes do load.                                                                                                         | Mitigação específica evidenciada; correção upstream ou aceitação formal fundamentada antes da liberação.          |
| [CVE-2026-128342](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128342.json) / high   | sheetId positivo até 1024, único; máximo de 8 folhas.                                                                                                                    | Mitigação específica evidenciada; correção upstream ou aceitação formal fundamentada antes da liberação.          |
| [CVE-2026-128343](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128343.json) / high   | row r até 5002, limites de células/elementos/XML antes do load.                                                                                                          | Mitigação específica evidenciada; correção upstream ou aceitação formal fundamentada antes da liberação.          |
| [CVE-2026-128344](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128344.json) / high   | Partes drawing/chart/media rejeitadas antes do load; fotos passam pelo serviço próprio.                                                                                  | Mitigação específica evidenciada; não habilitar imagens XLSX sem nova análise.                                    |
| [CVE-2026-128345](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128345.json) / medium | Elementos de fórmula rejeitados antes do load.                                                                                                                           | Mitigação específica evidenciada; não habilitar fórmulas sem nova análise.                                        |
| [CVE-2026-128346](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128346.json) / high   | WorkbookReader streaming não invocado nos caminhos identificados; módulos ficam disponíveis/carregados.                                                                  | ACEITAR SOMENTE COM JUSTIFICATIVA E APROVAÇÃO DO PROPRIETÁRIO ou corrigir; sem declarar risco zero.               |
| [CVE-2026-128347](https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/2026/128xxx/CVE-2026-128347.json) / high   | WorkbookWriter/addImage(filename) não invocados; renderer não fornece caminhos de imagem ao ExcelJS.                                                                     | ACEITAR SOMENTE COM JUSTIFICATIVA E APROVAÇÃO DO PROPRIETÁRIO ou corrigir; manter contrato sem imagem de arquivo. |

**CVE-2026-128336 é uma ressalva adicional à lista anterior da E.5.2**, não um
aviso recém-publicado. O registro CNA o classifica médio e descreve o caminho de
nomes definidos em Workbook.xlsx.load. A revisão estática de xml-limits.ts e dos
mapas internos do ExcelJS não encontrou proteção semântica demonstrada para
identificadores especiais usados como chaves. O limite de área/número de células
não comprova prevenção desse comportamento. Não foi criado arquivo nem chamado
parser com entrada ofensiva. Referências:
[registro primário](https://github.com/CVEProject/cvelistV5/blob/main/cves/2026/128xxx/CVE-2026-128336.json)
e [espelho unreviewed](https://github.com/advisories/GHSA-3wrp-r2q4-573c).

O processamento XLSX ocorre em **worker dedicado por tarefa**, com terminate,
timeout 30 s e heap 256/16 MiB, conforme jobs.ts. Isso reduz persistência no
isolate; **não é sandbox de filesystem nem limite rígido de memória nativa/RSS**
e não certifica a suficiência do preflight. A validação posterior do DTO não deve
ser tomada como defesa que ocorre antes do parser.

Para CVE-128337, a formatação condicional é rejeitada; para 338–343, os contadores
estruturais da E.5.2 limitam coordenadas/ranges/folhas; imagens/desenhos e fórmulas
são rejeitados nos caminhos 344/345. Os testes defensivos existentes exercitam
limites pequenos/arquivos benignos. Para 346/347, não se identificou invocação
produtiva de WorkbookReader/WorkbookWriter/addImage(filename), mas as APIs ficam
presentes. **Ausência de uso observado não é correção upstream nem risco zero.**

Recomendação principal: **corrigir ou demonstrar mitigação específica da lacuna
semântica antes da entrega; manter SEC-PROD bloqueante enquanto não comprovada**.
Uma execução separada autorizada deve revisar validação de identificadores/nomes,
preservar listas oficiais, usar testes defensivos benignos e executar regressões
XLSX/CSV, limites, UI, backup, licenciamento e ASAR. Não se implementou a correção
nesta etapa de fechamento. Não se aceita automaticamente o restante do risco.

Durante a homologação física, XLSX somente de modelos/exportações sintéticos do
próprio sistema, editados com valores comuns; nenhum arquivo externo/desconhecido.
Essa condição torna o ensaio controlado, **não certifica importação irrestrita**.
CSV evita ZIP/XML/ExcelJS no caminho de leitura, mas continua sujeito às validações.

#### Correções publicadas e compatibilidade ainda não comprovada

Metadados npm atuais: ExcelJS latest **4.4.0**, glob **15.0.5**, minimatch **11.0.13**,
tar **8.1.8**, archiver **8.0.0**, archiver-utils **5.0.2**, zip-stream **7.0.5**,
unzipper **0.12.5**, node-gyp **13.2.0**, @electron/rebuild **4.2.1**. São tags
consultadas, não versões instaladas. Uma tag latest não é necessariamente a maior
versão publicada; não foi usado esse campo para sugerir downgrade do builder.

Não se verificou release oficial ExcelJS corrigindo integralmente os relatos.
Glob 7→14/15 e minimatch 9/10→11 atravessam faixas principais. O experimento E.5.2
com glob alterou caminhos Windows; tar 8 rompeu a API streaming do node-gyp 12.
O rebuild atual ainda requer node-gyp 12; node-gyp 13 precisaria de experimento
próprio. A nova tar 8.1.8 **não foi instalada nem ensaiada**. A correção 7.5.24
publicada para um aviso específico não elimina os demais que requerem 8.x.

As sugestões do npm exceljs@0.3.0 e electron-builder@25.1.0 são downgrades principais,
não soluções compatíveis comprovadas. Não executadas. Corrigir SEC-BUILD exige
experimento isolado/lock determinístico, extração/streaming/Windows paths, binários
nativos, build/pack e inspeção do pacote; corrigir SEC-PROD exige os contratos de
planilha/relatórios e validação de entrada. Qualquer aceite alternativo precisa
registrar ID/versão, alcance, evidência, risco residual, condição/prazo e assinatura
do proprietário. **Nenhum aceite foi preenchido nesta execução.**

### FS-01 — critério de aceite e protocolo de recorrência

Consolidadas E.5.1/E.5.3: testes normais, EPERM injetado e handle Windows real sem
FileShare.Delete; raízes isoladas no repositório e fora dele; preservação de
banco/fotos, IDs, referências e sequências. Proteção incompleta não publicou
manifesto final nem autorizou DDL: origem permaneceu schema 5. Após liberar o
impedimento, nova abertura explícita criou outra proteção, migrou para 7 e reabriu
íntegra. Não houve retry indiscriminado, exclusão, recriação ou perda de dados.

Esses probes confirmam falha segura na condição ensaiada, **não identificam o
responsável pelo EPERM histórico**. Não atribuir causa a OneDrive/antivírus.
Nenhum mecanismo de backup foi alterado ou novo bloqueio provocado nesta etapa.
Fontes: [E.5.1](evidencias-pre-5.2-e5-1/execucoes.json) e
[E.5.3](evidencias-pre-5.2-e5-3/execucoes.json).

No notebook, critérios mínimos:

1. Backup/restauração e duas aberturas, **somente no perfil isolado**, preservando
   dados/fotos/saldos/licença e gates. Ausência de erro não encerra sua causa histórica.
2. Se ocorrer bloqueio, a aplicação deve impedir prosseguir com proteção/migração
   incompleta; não pode aparentar sucesso, sobrescrever origem ou repetir operação.
3. Registrar erro/fase/horário/fuso, versão/Windows, PID/criação e caminho redigido;
   preservar DB/WAL/SHM, fotos, parciais, journals, manifests e backups. Não mandar
   conteúdo pessoal a suporte. Observar handles no instante com ferramenta local
   autorizada, sem desligar proteções ou encerrar processos desconhecidos.
4. Depois de identificar/liberar o impedimento, fechar normalmente e realizar
   **uma nova abertura explícita**, conferindo proteção concluída, integridade e dados.
   Não forçar rename, apagar staging ou tentar repetidamente sem diagnóstico.
5. Recorrência impeditiva, proteção indevidamente aceita, divergência/perda ou
   impossibilidade de recuperação segura **bloqueiam entrega** e exigem investigação.

FS-01 permanece pendente. Se o proprietário considerar aceitável a causa histórica
não determinada, isso exige justificativa/aceite formal específico e protocolo de
monitoramento/suporte. Não se tomou essa decisão em seu nome.

### Interface, resolução/zoom e Windows

O stress **640×480/200%** correspondeu a viewport CSS **320×240**, com mainHeight
**24 px** frente aos 64 px exigidos pelo ensaio. Não houve overflow global, mas a
área útil essencial foi insuficiente. A suíte ampla parou nessa falha; não inferir
aprovação das combinações posteriores. Não foi feito redesign para o cenário extremo.

Evidências existentes: oito geometrias Produtos Claro/Escuro em **1366×768 e
1920×1080, zoom 100/125%**, capturas reais e suíte UI; o zoom/viewport nesses ensaios
usa emulação CDP. **Isso não simula integralmente escala/DPI nativos do Windows**.
O mínimo técnico BrowserWindow 640×480 e o tamanho inicial 1000×700 não são garantia
de conforto/validação de todos os módulos e zooms nesses limites.

**Proposta conservadora de qualificação inicial, a aceitar pelo proprietário:**
resolução nativa de **1366×768 ou maior**, janela maximizada, **escala Windows 100%
e zoom MENARSS 100%** como referência. Zoom MENARSS 125% pode ser habilitado após
F14 nessa máquina; 1920×1080 oferece mais área e também tem evidência geométrica.
Escala Windows 125/150% e sua combinação com zoom devem ser registradas e testadas,
não inferidas do zoom CDP. Se precisar de escala maior, validar o recorte real com
os controles essenciais acessíveis; se falhar, registrar bloqueio/limitação e
avaliar outro recorte, sem reduzir acessibilidade indiscriminadamente.

640×480/200% fica **fora do recorte proposto**, não declarado corrigido. O aceite
desse limite de suporte é pendente. São requisitos de qualificação propostos,
não uma nova afirmação de mínimo universal empiricamente comprovado.

Host automatizado: **Windows 10 x64, build 19045**. Windows 11 é alvo declarado,
**não fisicamente homologado por esta auditoria**. Registrar edição/build, resolução
nativa, escala, zoom, driver/porta/bobina e periféricos no notebook; validar os
sistemas anunciados ou restringir formalmente o suporte ao recorte aprovado.

### Homologação física — matriz do proprietário

Roteiro executável e preenchível:
[checklist-fisico.md](evidencias-pre-5.2-e5-5-b/checklist-fisico.md), com 16 casos,
pré-condições, sequência de valores conhecidos e campos Observado/evidência/data/
responsável/status. Versão estruturada em checklist-fisico.json. **Todos estão
PENDENTES; nenhum teste físico foi realizado pelo Codex.**

| ID  | Caso manual                   | Estado atual                                                            |
| --- | ----------------------------- | ----------------------------------------------------------------------- |
| F01 | Ambiente/offline              | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F02 | Licença legítima              | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F03 | Cadastros/E.1/E.2             | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F04 | Compra → estoque              | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F05 | Venda à vista                 | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F06 | Prazo/recebimento             | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F07 | Dashboard/relatórios          | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F08 | XLSX/CSV sintéticos           | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F09 | Leitor HID, quatro telas      | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F10 | Impressão/segunda via         | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F11 | Backup isolado                | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F12 | Restauração/recuperação       | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F13 | Sem periféricos               | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F14 | Interface/acessibilidade      | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F15 | Fluidez/recursos              | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |
| F16 | Encerramento/reinício Windows | **PENDENTE**; observado/evidência/data/responsável em branco no roteiro |

O roteiro usa duas mercadorias fictícias, compra R$250, venda à vista R$100 e
outra a prazo R$100/recebido R$25/saldo R$75. HID usa rascunhos descartados para
não mudar inadvertidamente o saldo esperado. Backup/restauração apenas em perfil
isolado; dados habituais nunca recebem registros ou backups de teste. Não há
pedido de cofre/chave privada nem alteração de licença legítima.

HID nas quatro telas e E.4 na POS-58, informados pelo proprietário, continuam
**homologações históricas**, incluindo impressão direta/diálogo e segunda via em
10/12/2026; não são aprovação nova deste conjunto. Outros equipamentos, 80 mm,
Windows 11 e o notebook atual precisam de evidência própria. O roteiro orienta
uma impressão por cenário, sem automáticas; interromper se houver branco/corte/
avanço excessivo. Não foram enviados trabalhos físicos nesta execução.

### Matriz de liberação

A aptidão para ensaio controlado não fecha os gates abaixo. O proprietário registra
aceites explícitos, sem pressupor aprovação por testes unitários ou ausência de
incidente em uma sessão. Detalhes em
[matriz-liberacao.json](evidencias-pre-5.2-e5-5-b/matriz-liberacao.json).

| Requisito                           | Evidência                                                                                                      | Status                                   | Risco residual                                                                                | Responsável                                | Aceite                                                                                                | Condição de liberação                                                                                                            |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidades comerciais          | E54 405/405 gerais, 61/61 dirigidos, UI e local/HTTP/ASAR; E55A snapshots e projeções oficiais.                | AUTOMATIZADO APROVADO; MANUAL PENDENTE   | Sem garantia de todos os perfis/dados do cliente.                                             | Proprietário + revisão técnica             | F03–F08/F11–F12/F16 aprovados com valores conhecidos, sem duplicação/perda.                           | Corrigir falhas comerciais relevantes e concluir checklist essencial.                                                            |
| Segurança de produção               | Audit atual 5 moderados propagados; ASAR 98 manifests; preflight/worker E52 e matriz individual.               | PENDENTE — BLOQUEIA DISTRIBUIÇÃO         | ExcelJS CVE-128336 sem mitigação semântica comprovada; demais avisos e glob 7.2.3.            | Revisão de segurança + proprietário        | Correção validada/mitigação específica e riscos residuais explicitamente decididos.                   | Corrigir lacuna antes da entrega; não aceitar arquivos externos como se seguros. Sem aceitação automática.                       |
| Segurança do build                  | Audit completo 15 pacotes, 1 alto/14 moderados; tar 7.5.22 e minimatch 9.0.9/10.2.6 fora do ASAR afetado.      | PENDENTE — BLOQUEIA DISTRIBUIÇÃO         | Extração/toolchain e exclusões; overrides principais ainda incompatíveis/não validados.       | Responsável pelo build + proprietário      | Experimento de cadeia corrigida, rebuild/pack e auditoria reproduzíveis ou decisão formal específica. | Não iniciar produção/instalador com risco ignorado.                                                                              |
| Estabilidade/filesystem             | E51/E53 normal, EPERM induzido e handle Windows: dados/fotos intactos, origem schema 5, nova abertura oficial. | FS-01 PENDENTE                           | Causa histórica desconhecida; erro pode impedir fluxo essencial mesmo falhando com segurança. | Proprietário + suporte técnico             | F11/F12/F16 no ambiente real, zero perda/duplicidade; protocolo de recorrência disponível.            | Falha repetida não recuperável ou divergência bloqueia; causa não encerrada só por ausência de recorrência.                      |
| Desempenho                          | E53 atribuição; E54 equivalência/250; E55A 500 isoladas 29,797 s, limites, close e duas reaberturas.           | PERF-01 MITIGADA COM RESSALVAS           | Cumulativo histórico e sessão Electron/cliente não testados.                                  | Proprietário + suporte técnico             | F15/F16 sem travamento/perda; escopo suportado e latência aceitável documentados.                     | Sem promessa de capacidade/SLA; novos ensaios pesados só por autorização separada.                                               |
| Interface/resolução                 | 1366×768/1920×1080 a 100/125% nas oito geometrias; UI real; stress 640×480/200% falhou.                        | PENDENTE DE ACEITE DO RECORTE            | Escala Windows e área lógica podem tornar a tela inacessível.                                 | Proprietário                               | F14 aprovado na resolução nativa/escala reais; requisitos mínimos aceitos.                            | Não anunciar zoom/resolução/Windows 11 não comprovados.                                                                          |
| Licenciamento/IPC                   | E54 47/47; ASAR relido 119 canais, isolamento, sem chaves privadas; artefato atual development.                | AUTOMATIZADO APROVADO; LEGÍTIMA PENDENTE | Development não prova enforcement/ativação legítima; não é pacote comercial.                  | Proprietário da licença + revisão de build | F02 em artefato com confiança pública apropriada, licença válida para notebook e persistência.        | Proprietário provisiona só material público em etapa autorizada e audita perfil enforced; nenhum cofre/chave privada ao cliente. |
| Homologação física/offline/Windows  | Histórico HID E3/POS-58 E4; testes E5 digitais e host Windows 10 build 19045.                                  | CHECKLIST ATUAL TODO PENDENTE            | Windows 11 físico, reboot real, drivers/client notebook não executados nesta etapa.           | Proprietário                               | Casos essenciais F01–F16 executados, falhas classificadas, evidências sem dados reais.                | Validar plataformas anunciadas ou restringir formalmente suporte ao recorte realmente aprovado.                                  |
| Preparação do instalador/futura 5.2 | Matriz e inventário preparados; pack Windows só diretório; nenhum instalador criado.                           | NÃO INICIADA — BLOQUEADA                 | Provisionamento comercial, máquina limpa, instalação/atualização/desinstalação ainda futuros. | Proprietário autoriza 5.2 posteriormente   | Demais gates atendidos/decididos e autorização explícita da 5.2.                                      | Não confundir aptidão para ensaio com distribuição; build development não pode ser entregue como comercial.                      |

Para considerar solicitação futura da 5.2: concluir/decidir SEC-PROD e SEC-BUILD
com evidências, aceitar ou resolver as ressalvas FS/PERF/UI no recorte anunciado,
concluir a homologação essencial, validar licença/confiança pública no equipamento
e auditar o artefato comercial apropriado. Só depois solicitar autorização própria
para instalador/5.2. Instalação/atualização/desinstalação/máquina limpa não foram
ensaiadas nem iniciadas agora.

### Inventário final para revisão de futuro commit

Nenhum arquivo foi staged. O inventário completo, caminho a caminho, categoria,
tamanho e SHA-256 está em
[inventario-commit.json](evidencias-pre-5.2-e5-5-b/inventario-commit.json).
São **32 arquivos fora de docs/** de produção/dependências/harnesses/testes,
além do relatório e evidências E.5–E.5.5-B. A listagem é de candidatos à revisão,
não aprovação automática de commit ou de distribuição.

| Arquivo candidato fora de docs/                      | Categoria               |
| ---------------------------------------------------- | ----------------------- |
| `electron/services/financeiro-read-scope.ts`         | producao                |
| `electron/services/financeiro-reconciliation.ts`     | producao                |
| `electron/services/financeiro.ts`                    | producao                |
| `electron/services/planilhas-catalogo/formato.ts`    | producao                |
| `electron/services/planilhas-catalogo/xml-limits.ts` | producao                |
| `package-lock.json`                                  | dependencias-E52        |
| `package.json`                                       | dependencias-E52        |
| `scripts/backup-restauracao-smoke.mjs`               | harness-auditoria       |
| `scripts/benchmark-financeiro.cjs`                   | harness-auditoria       |
| `scripts/dependency-package-audit.mjs`               | harness-auditoria       |
| `scripts/diagnostics/README.md`                      | harness-auditoria       |
| `scripts/diagnostics/filesystem-worker.cjs`          | harness-auditoria       |
| `scripts/diagnostics/financeiro-cli.cjs`             | harness-auditoria       |
| `scripts/diagnostics/financeiro-worker.cjs`          | harness-auditoria       |
| `scripts/diagnostics/hold-file.ps1`                  | harness-auditoria       |
| `scripts/diagnostics/sql-profile.cjs`                | harness-auditoria       |
| `scripts/diagnostics/supervise.ps1`                  | harness-auditoria       |
| `scripts/planilhas-catalogo-scenario.mjs`            | harness-auditoria       |
| `scripts/redesign-geometry.mjs`                      | harness-auditoria       |
| `scripts/table-query-scenario.mjs`                   | harness-auditoria       |
| `scripts/verify-package.mjs`                         | harness-auditoria       |
| `src/app/features/perfumes/perfumes.scss`            | producao                |
| `src/app/shared/ui/column-header.ts`                 | producao                |
| `tests/dependency-package-audit.test.cjs`            | teste-fixture-sintetica |
| `tests/dependency-security.test.cjs`                 | teste-fixture-sintetica |
| `tests/diagnostic-lifecycle.test.cjs`                | teste-fixture-sintetica |
| `tests/diagnostic-sql-profile.test.cjs`              | teste-fixture-sintetica |
| `tests/financial-read-equivalence.test.cjs`          | teste-fixture-sintetica |
| `tests/financial-read-scope.test.cjs`                | teste-fixture-sintetica |
| `tests/fixtures/financial-read-equivalence.json`     | teste-fixture-sintetica |
| `tests/helpers/diagnostic-wait.cjs`                  | teste-fixture-sintetica |
| `tests/helpers/financial-read-equivalence.cjs`       | teste-fixture-sintetica |

Documentação/evidências: docs/pre-5.2-e5-homologacao-geral.md e diretórios
`docs/evidencias-pre-5.2-e5/`, `-e5-1/`, `-e5-2/`, `-e5-3/`, `-e5-4/`,
`-e5-5-a/`, `-e5-5-b/` com seus nomes completos no inventário. Capturas/fixtures
são sintéticas segundo os harnesses e registros; o golden E.5.4 é dado de teste,
não base operacional. JSONs de evidência não substituem bancos/backup no Git.

A inspeção inicial de 131 candidatos encontrou zero material privado nos padrões
PEM/DER/JWK, tokens conhecidos ou arquivos operacionais/bancos/backups/licenças.
A conferência foi repetida com a documentação final; resultado e limitações estão
no inventário/preservação. A busca não prova ausência absoluta de todo segredo,
mas não encontrou justificativa para incluir dados operacionais. Não foram lidos
bancos habituais, licenças reais, cofre privado ou diretórios ignorados de emissão.

Permanecem **fora do futuro commit e da distribuição**: `.cache/`, `.local-data/`,
`release/`, `dist/`, `node_modules/`, bancos/WAL/SHM, .mnrbackup, arquivos de ativação,
chaves privadas, logs brutos e perfis de ensaio. O script histórico de prova técnica
permaneceu ignorado e intocado. Não executar git add amplo sem revisar os caminhos.
Os antigos pacotes de ensaio preservados não devem ser confundidos com entrega final.

### Validações desta etapa e limites

- npm audit de produção/completo atualizados, códigos 1 esperados com alertas.
- Metadados oficiais de 26 advisories npm, unzipper corrigido, aviso de repositório
  glob e 12 registros ExcelJS/CNA com suas datas; nenhuma prova de exploração.
- Manifests instalados e ASAR atual conferidos; auditorias somente leitura com saída 0.
- Candidatos Git verificados sem segredos/arquivos operacionais detectados; prefixo
  do relatório, fontes, dependências, dados anteriores e quatro ASARs preservados.
- Formatação e git diff --check conferidos após documentação, registrados nas evidências.

Não foram repetidos testes gerais/UI, build/pack, benchmark ou hardware, pois não
houve mudança de produto/harness/dependências. Os **405/405 gerais, 61/61 dirigidos,
47/47 de licenciamento** e UI/local/HTTP/ASAR da E.5.4 são baseline aprovado anterior;
o resultado 500 é da E.5.5-A, não uma nova execução E.5.5-B.

**Resultado final: APTO PARA HOMOLOGAÇÃO FÍSICA, COM RESSALVAS; BLOQUEADO PARA
DISTRIBUIÇÃO COMERCIAL.** Nenhum aceite de risco automático, commit, push,
instalador, nova otimização ou início da 5.2.

## E.5.6-A — Proteção semântica de nomes definidos XLSX

### Resultado, escopo e baseline

Implementada uma correção defensiva localizada **somente no preflight do MENARSS**.
A candidata é mantida após as validações abaixo. O ExcelJS upstream continua
**4.4.0 e não foi corrigido por esta alteração**. Para CVE-2026-128336, a avaliação
é **MITIGADA NO CAMINHO OFICIAL VALIDADO**, sem declarar segurança universal do
parser ou compatibilidade com todos os arquivos/editors. SEC-PROD continua
**PENDENTE/BLOQUEIA DISTRIBUIÇÃO**, considerando os demais avisos individualizados.

SEC-BUILD e FS-01 permanecem **PENDENTES**; PERF-01 permanece **MITIGADA COM
RESSALVAS**. Não houve benchmark de 500, instalador, commit, push ou início da 5.2.

HEAD `14ac589533f39edeab6c2ff457776a04dcd53946`, em 14/12/2026. AGENTS, README,
relatório E.5/E.5.2/E.5.5-B, contrato de catálogo, gerador, controlador/worker,
preflight e decodificador instalado foram examinados antes de modificar o produto.
Baseline SHA-256 de **886 arquivos**, quatro ASARs e cópias do preflight/formatter/
relatório. Alterações anteriores E.5–E.5.5-B preservadas; relatório anterior mantido
como prefixo byte a byte, sem reescrever conclusões históricas.

**Arquivo de produção alterado nesta etapa:**
`electron/services/planilhas-catalogo/xml-limits.ts`.
formato.ts, contratos, gerador/exportação, controller/worker, SQL, schema 7,
migrações, backup, IPC, licenciamento e as três fontes financeiras E.5.4 estão
intactos. Não houve atualização de package.json, lockfile ou node_modules.

Testes novos: tests/xlsx-defined-names.test.cjs e
tests/fixtures/xlsx-excel-defined-names.json. Além deles, somente esta seção e
docs/evidencias-pre-5.2-e5-6-a. Evidências:
[evidencias-pre-5.2-e5-6-a](evidencias-pre-5.2-e5-6-a/README.md).

### Contrato legítimo estudado antes da correção

O contrato comercial continua **MNR-CATALOGO-V1**, 12 colunas, cabeçalhos/marcador,
prévia e confirmação explícita, 5000 linhas/8 MiB, sem alteração de estoque/custo/
fotos/documentos pela planilha. O gerador oficial cria Produtos, Instruções e
Valores permitidos. Os nomes definidos pertencem às listas, não a uma linguagem
executável de fórmulas no importador.

| Nome oficial   | Referência gerada                        | Quando existe    |
| -------------- | ---------------------------------------- | ---------------- |
| MNR_Unidades   | 'Valores permitidos'!$A$2:$A$7           | Sempre           |
| MNR_Status     | 'Valores permitidos'!$D$2:$D$3           | Sempre           |
| MNR_Categorias | B2 até B(N+1), na aba Valores permitidos | N categorias > 0 |
| MNR_Marcas     | C2 até C(N+1), na aba Valores permitidos | N marcas > 0     |

No baseline foram gerados/aceitos seis arquivos: modelo vazio/exportação com
0, 1 e 350 opções. Foram também abertos/salvos **três arquivos sintéticos no
Excel instalado**, antes da mudança: modelo vazio com opções, arquivo preenchido
com texto editado e arquivo com 350 opções. Todos foram aceitos pelo importador
anterior e mantiveram os dados esperados. Isso demonstrou o uso legítimo antes de
restringir metadados. O Excel normalizou intervalos de uma célula para B2/C2,
sem dois extremos; essa representação continua aceita.

A política não é uma lista fechada dos quatro nomes MNR: nomes adicionais seguros,
metadados locais e nomes internos como **\_xlnm.\_FilterDatabase** e
**\_xlnm.Print_Area**, com referências dentro dos limites, foram preservados nos
testes. Os dois built-ins foram testados como variantes sintéticas benignas,
não apresentados como estruturas obrigatoriamente geradas pelos três saves nativos.

A documentação oficial distingue nomes internos \_xlnm e localSheetId; nomes Excel
admitem até 255 caracteres e não contêm espaços. Referências:
[Microsoft — regras de nomes](https://support.microsoft.com/en-us/excel/names-in-formulas)
e [OOXML definedName](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-oe376/ddfb7406-8921-4540-a4ed-8516b3d7d583).
Não se alterou o contrato para aceitar fórmulas, intervalos de linhas/colunas
inteiras ou outros recursos já recusados pela E.5.2.

### Correção e ordem de execução

O ExcelJS usa identificadores de nomes/abas como chaves de objetos comuns.
O preflight agora verifica os identificadores já decodificados pelo **Saxes com
namespaces habilitados**: nome do definedName, nome de sheet e rótulo de aba nas
referências qualificadas. A política usa Set de propriedades próprias de
Object.prototype e a chave prototype, com comparação sem distinção de caixa e
aparas defensivas. Não acessa propriedades por uma chave fornecida pelo arquivo,
não avalia expressões e não executa getters/fórmulas.

O helper exige identificador não vazio, até 255 caracteres e não reservado.
Para definedName, espaços são recusados. A definição deve estar em
workbook/definedNames, ser uma folha de texto e pertencer ao workbook.xml;
nome ausente, apenas em atributo de outro namespace, marcação filha ou contêiner
incompatível são recusados. Referências usam a gramática A1 e os limites anteriores.
Rótulos com apóstrofos de escape são tratados; rótulo não citado com caret é
recusado porque não pertence à unidade que o decodificador ExcelJS interpreta
como aba. O mesmo rótulo benigno devidamente citado continua aceito. Evita-se
validar um identificador e entregar outro fragmento ao decodificador da biblioteca.

Não se procura uma palavra proibida no arquivo inteiro. Categoria/marca e outros
**valores de células** podem conter texto igual a essas palavras, sem serem
identificadores de metadados; esse caso foi testado. Os quatro nomes/listas MNR,
acentos, zeros à esquerda e valores monetários permanecem. Datas em texto são
preservadas; o catálogo não tem coluna de data e esta correção não passa a aceitar
células Date/fórmulas antes incompatíveis. Relatórios/datas de outros módulos
não receberam alteração e permanecem cobertos pelas regressões existentes.

**formato.ts não mudou.** A primeira instrução de lerXlsx continua sendo
`await verificarZip(bytes)`, antes de criar/carregar o workbook. O ZIP só termina
sua pré-validação após conferir todos os componentes; qualquer erro rejeita a
Promise antes de ExcelJS.xlsx.load. A AST dessa ordem e os hashes foram conferidos.
O worker continua por tarefa, com 30 s/heap 256+16 MiB e terminate no encerramento;
isso não equivale a sandbox de filesystem ou limite rígido de RSS.

Limites/proteções E.5.2 mantidos: 256 entradas, 64 MiB realmente expandidos,
CRC/tamanhos/UTF-8, 8 folhas, sheetId até 1024, 5002 linhas/64 colunas, 500.000
elementos, áreas/contagens de células e texto, proibição de DTD, fórmulas, links,
macros, mídia e caminhos incompatíveis. Nenhum validador foi removido/relaxado.
Erros continuam constantes, sem expor identificadores ou XML recebidos.

### Aceitação/rejeição e ausência de escrita parcial

| Verificação defensiva                                  | Evidência observada                                                                                                                                            |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identificadores de propriedades intrínsecas/reservadas | Testes puros do helper, sem XML/XLSX com esses identificadores e sem chamar a biblioteca vulnerável                                                            |
| Namespaces e entidades                                 | Atributos não qualificados corretamente selecionados, nomes benignos com entidades decodificados, metadados locais preservados                                 |
| Estrutura inválida                                     | Nome ausente/vazio/com espaço, extensão excessiva, contêiner/parte errados, elementos filhos e XML inválido recusados                                          |
| Referências não permitidas                             | Formas ambíguas, externas/3D e fora de coordenadas/áreas recusadas; formas benignas citadas dentro dos limites aceitas                                         |
| Rejeição antes do loader                               | Spy transitório do teste: zero chamadas load no arquivo benigno incompatível; uma chamada no controle válido                                                   |
| Atomicidade                                            | Controlador oficial/worker rejeitam sem token; snapshot integral de todas as tabelas idêntico, inclusive operações/auditoria                                   |
| Recuperação do controlador                             | Mesmo controlador aceita arquivo válido após erro; preview sem escrita, confirmação oficial, exportação/reimportação XLSX/CSV sem mudanças ou gravações extras |
| Valores legítimos                                      | Listas/células, Unicode, zeros, centavos, descrição com data textual e valores de classificação preservados                                                    |

Os arquivos inválidos usados no teste completo têm metadados **comuns incompatíveis**
(nome ausente/com espaços), não são provas de exploração. As chaves reservadas
são testadas somente como strings em função pura. Não se montou nem carregou
XLSX com payload de poluição de protótipo. Não foram executados scripts ofensivos,
modificadas dependências internas ou usados dados comerciais habituais.

### Compatibilidade de editores — tipos de evidência separados

**Excel nativo automatizado:** versão **16.0, build 20326**, neste host Windows 10.
Três arquivos sintéticos foram abertos/salvos com macros desabilitadas, atualização
de links 0 e instância própria oculta, encerrada em finally. Um arquivo teve nome/
descrição editados. O importador baseline e a candidata aceitaram os mesmos
arquivos completos e os mesmos dados. Nenhum workbook real do proprietário foi
aberto. Os seis arquivos do gerador e os três saves nativos perfazem **nove
comparações de entrada equivalente**, com hashes, sem assumir igualdade de ZIPs
regerados com timestamps diferentes.

Somente os fragmentos legítimos de nomes definidos e os valores sintéticos
esperados foram conservados na fixture permanente. Os XLSX nativos/binários e
propriedades pessoais docProps permanecem nas pastas ignoradas, não no commit.
A fixture é uma regressão de metadados reais do Excel, não substitui repetir o
editor em toda execução de testes. Não se homologou toda versão de Excel, Mac,
Excel Web ou todo tipo de arquivo permitido por esses programas.

Houve duas falhas intermediárias do ensaio COM, preservadas: a chamada com todos
os opcionais falhou ao abrir; a assinatura reduzida abriu/salvou, mas a coleta de
hash tentou ler o arquivo que o próprio workbook ainda mantinha aberto. A coleta
foi movida após Close. A terceira execução concluiu os três saves. Não se atribuiu
a falha ao formato MENARSS, OneDrive, antivírus ou FS-01; não houve retry no produto
ou mudança de regra para acomodar o harness. A instância própria não permaneceu
ativa ao final; nenhuma instância alheia foi encerrada.

**LibreOffice: PENDENTE/NÃO EXECUTADO.** O proprietário confirmou que não está
instalado neste computador; não foi instalado. Casos benignos de namespaces,
nomes internos/locais e referências testam o formato, **não são arquivos regravados
pelo LibreOffice** nem prova de compatibilidade nativa. Conferir a versão efetivamente
usada, abrir/salvar o modelo sintético e reimportar no perfil isolado continua
necessário. Caso apareça incompatibilidade, investigar isoladamente sem relaxar
as proteções ou mudar o contrato comercial automaticamente.

### Resultados automatizados e pacote

| Validação executada                                    | Resultado observado                                                                                 |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Typecheck / lint / build                               | Todos exit 0                                                                                        |
| Novos testes semânticos                                | 9/9, incluídos abaixo                                                                               |
| Dirigidos: nomes, E.5.2, pacote e planilhas            | 39/39, sem falha/skip                                                                               |
| Gerais, execução serial isolada                        | 414/414, sem falha/skip (398,006 s)                                                                 |
| Licenciamento                                          | 47/47                                                                                               |
| Suíte UI oficial                                       | 10 scripts, exit 0                                                                                  |
| Electron local, política comercial com emissor efêmero | Planilhas, backup, relaunch e duas reaberturas; 16 exportações lidas independentemente, exit 0      |
| Electron HTTP de desenvolvimento                       | Mesmo ensaio de planilhas/restauração e 16 leituras, exit 0                                         |
| Smoke desktop                                          | SMOKE_OK, exit 0                                                                                    |
| Pack Windows x64                                       | exit 0, pasta nova de desenvolvimento                                                               |
| Auditoria ASAR oficial                                 | 8.458 arquivos, 119 canais IPC, 61 bundles renderer; exit 0                                         |
| Auditoria dependências ASAR                            | 98 manifests de produção alcançáveis, sem dependência direta dev inesperada; exit 0                 |
| ASAR: preflight e financeiro                           | Cinco módulos byte a byte iguais ao build testado; financeiro compilado E.5.4 intacto               |
| Electron Windows ASAR: planilhas                       | XLSX/CSV, backup, duas reaberturas e 16 leituras independentes; exit 0                              |
| Electron Windows ASAR: impressão                       | Spool simulado, falhas/cancelamento/prévia, restauração e reaberturas; exit 0, sem impressão física |
| Excel nativo / equivalência                            | Três saves reais; nove arquivos iguais ao baseline quanto aos dados importados                      |
| LibreOffice nativo                                     | PENDENTE: ausente, confirmado pelo proprietário                                                     |
| Format:check e preservação final                       | Resultados em preservacao.json / validacoes.json                                                    |

Comandos, horários, códigos, hashes de logs e contagens estão em
[validacoes.json](evidencias-pre-5.2-e5-6-a/validacoes.json).
A rodada dirigida inicial 38/38 também passou; a final 39/39 inclui a auditoria
de pacote adicional. As duas falhas intermediárias do harness COM são registradas
separadamente, sem mascará-las como validações de produto aprovadas.

Novo artefato: `release/e56a-development/win-unpacked`, perfil
**development/preparation**. ASAR SHA-256:
`b9155d0b15c613bd900196a2d8d400146cf547d827defa9f99eec9a5034e11d8`.
Não é instalador nem perfil comercial definitivo. O enforcement foi ensaiado
separadamente no Electron local com o emissor efêmero do harness. Os quatro ASARs
anteriores foram preservados; o novo não sobrescreve o artefato E.5.4 do roteiro
histórico E.5.5-B. Usar o
[complemento de homologação](evidencias-pre-5.2-e5-6-a/complemento-homologacao.md)
para conferir o novo SHA e as pendências de editores.
A guarda compilada está comprovadamente no pacote; isso não corrige a biblioteca
ExcelJS distribuída ou os demais alertas. O aplicativo não passa a depender de
Office/COM; foi usado somente no ensaio de compatibilidade.

Os smokes Electron usam dados sintéticos, raízes novas e emissor efêmero autorizado
quando a política comercial é necessária; não acessam cofre/emitente definitivo.
Impressão em ensaio de pacote usa spool simulado, sem papel. Os cenários de
backup/restauração preservam schemas 5/6/7, fotos, relacionamentos e licença nas
suítes; não restauram na base habitual. Não houve remoção de testes ou expectativa
flexibilizada para passar.

### Rollback localizado e preservação

Cópias anteriores em .cache/e5-6-a/before, baseline compilado e manifesto de hashes
em rollback.json. O script .cache/e5-6-a/rollback.cjs aceita conferência sem escrita;
**dry-run passou, rollback não aplicado**. Com --apply, verifica hashes, arquiva
apenas o teste/fixture novos em pasta própria, restaura somente xml-limits.ts e
recompila Electron. Caminhos de origem/destino são verificados dentro do repositório
antes de qualquer move; não usa reset/checkout global ou remoção recursiva.

Relatório/evidências, todas as mudanças E.5 anteriores, dependências, finanças,
licenças, bancos e ASARs anteriores são preservados. Reverter a candidata **remove
esta mitigação semântica** e não libera distribuição. Nenhuma restauração ou
rollback de dados é necessário por esta mudança de parser.

### Avaliação específica e riscos residuais

CVE-2026-128336: proteção aplicada às chaves e às referências do caminho oficial,
antes da biblioteca, com correlação estática do decodificador, política pura,
controle do loader, atomicidade e compatibilidade positiva demonstrados. A
classificação específica é **mitigada no caminho validado**, não falha upstream
corrigida, ausência universal de exploração ou autorização para qualquer XLSX.

Os outros avisos ExcelJS, glob/archiver e componentes distribuídos continuam
individualizados na E.5.5-B. Os limites V8/preflight não provam cobertura de todos
os formatos/recursos nativos. **SEC-PROD permanece pendente e distribuição bloqueada**;
não se inferiu aprovação de toda a cadeia desta correção. SEC-BUILD/FS-01 pendentes,
PERF-01 mitigada com ressalvas, sem nova medição financeira.

A homologação física pode seguir somente o recorte controlado já estabelecido,
com a referência atualizada de artefato abaixo; LibreOffice e outros ambientes
permanecem sem aprovação. Não se criou recurso, instalador ou autorização de 5.2.

## E.5.6-B — Segurança e compatibilidade do build Windows

### Resultado e limites da decisão

Mantida a candidata localizada de dependências de build após o experimento e as
regressões abaixo. **Não houve mudança de código de produção**, schema, migrações,
IPC, licenciamento, backup, hardware ou regras comerciais. O preflight E.5.6-A e
o cache financeiro E.5.4 permanecem byte a byte iguais às fontes anteriores.

Os avisos revisados de tar/minimatch foram corrigidos **por versão efetivamente
resolvida e testada nos consumidores**; não apenas por desaparecer um dependente
da lista do auditor. **SEC-BUILD permanece PENDENTE** por glob legado e sua
propagação pelas ferramentas, com limites adicionais descritos abaixo. SEC-PROD
continua pendente em sua análise própria, incluindo os avisos ExcelJS que não
aparecem no npm audit. FS-01 permanece pendente; PERF-01 mitigada com ressalvas.
Não houve aceite de risco pelo proprietário ou liberação comercial.

Aptidão preservada: **APTO PARA HOMOLOGAÇÃO FÍSICA CONTROLADA, COM RESSALVAS**,
conforme E.5.5-B e complemento E.5.6-A. O pacote novo não é instalador nem perfil
comercial definitivo. Não foi executado benchmark de 500 vendas, impressão
física, commit, push ou início da 5.2.

### Inspeção, baseline e isolamento

HEAD `14ac589533f39edeab6c2ff457776a04dcd53946`, em 14/12/2026; índice vazio.
AGENTS, README e conclusões E.5.2/E.5.5-B/E.5.6-A foram consultados. Baseline de
**902 arquivos anteriores e cinco ASARs**, com SHA-256, cópias exatas dos dois
manifests e do relatório. Nenhuma alteração E.5 anterior foi descartada.

Ambiente de construção: Windows 10 x64 build 19045, Node **26.13.0**, npm
**12.2.1**, Electron **43.8.6**, electron-builder/app-builder-lib **26.18.1**,
@electron/rebuild **4.2.1**, @electron/universal **2.0.3**. Estes três consumidores
foram mantidos; não houve downgrade para o dist-tag latest 26.18.0 nem promoção
da versão 27 alpha.

Experimento novo em `.cache/e56b-experiment`, a partir de arquivos de fonte
explicitamente selecionados. Sem dados comerciais, perfis habituais, licenças ou
chaves. A cópia excluiu o emissor; a única exceção de caminho owner-tools é o
**validador exclusivamente público `licensing/public.cjs`**, dependência já
existente do auditor de pack. Ele verifica assinaturas/manifests públicos e não
emite licenças, gera chaves ou acessa o cofre. Nenhum outro arquivo do emissor
foi copiado. Os ensaios comerciais posteriores usam somente o emissor efêmero
autorizado dos harnesses existentes.

Antes da promoção, os 902 arquivos e os cinco ASARs principais foram novamente
conferidos iguais ao baseline. A promoção dependeu de instalação limpa, árvore
válida, testes de consumidores, 39 testes dirigidos, build/pack/auditoria e
execução real do pacote experimental, com backup/reaberturas de base sintética.

Evidências: [índice E.5.6-B](evidencias-pre-5.2-e5-6-b/README.md).

### Versões, consumidores e compatibilidade

| Componente                         | Antes           | Candidata mantida | Fundamentação                                                                                             |
| ---------------------------------- | --------------- | ----------------- | --------------------------------------------------------------------------------------------------------- |
| tar, via app-builder-lib           | 7.5.22          | 8.1.8             | APIs de criação/extração por arquivo utilizadas pelo consumidor passaram; override restrito ao consumidor |
| node-gyp, via @electron/rebuild    | 12.4.0          | 13.2.0            | Consumidor upstream já adapta extração para tar 8; worker real testado                                    |
| tar, via node-gyp                  | 7.5.22          | 8.1.8             | input/iterador assíncrono e drenagem do download, preservando checksum/filtros                            |
| minimatch, via app-builder-lib     | 10.2.6          | 11.0.13           | Exports minimatch/Minimatch, flags e seleção real de arquivos verificadas                                 |
| minimatch, via @electron/universal | 9.0.9           | 11.0.13           | Named minimatch e matchBase preservados; não é homologação macOS                                          |
| minimatch, via dir-compare         | 3.1.5           | 3.1.5             | API CommonJS de função preservada; não alcançada pelo override corrigido                                  |
| minimatch 5 e demais 11.0.12       | 5.1.9 / 11.0.12 | Inalterados       | Fora das faixas dos dois avisos em questão; não atualizados sem necessidade                               |
| electron-builder / app-builder-lib | 26.18.1         | Inalterados       | Linha estável, configuração e rotinas oficiais preservadas                                                |

Também mudaram, **somente na cadeia dev de node-gyp**, abbrev 4→5, nopt 9→10,
proc-log 6→7, undici 6→8 e which 6→7, com versões/integridades exatas no lockfile.
O diff completo tem oito registros alterados e oito removidos; nenhum registro
de produção foi alterado. Não houve nova dependência direta de runtime.

Tar 8 **não é substituição transparente do tar 7**: trabalha com promises/web
streams/input e não devolve o stream Node esperado pelo antigo node-gyp 12.
Por isso o experimento E.5.2 foi corretamente rejeitado. Agora node-gyp 13.2.0
usa `tar.extract({input: source.iterator({destroyOnReturn:false}), ...})`, drena o
restante do download e mantém os checksums. A correção é no consumidor upstream;
não houve monkeypatch ou edição de node_modules. Requer Node
`^22.22.2 || ^24.15.0 || >=26.0.0`; o projeto já exige `^26.0.0` e foi ensaiado
em 26.13.0. Tar 8 requer Node >=22 e fornece CJS/ESM.

App-builder-lib usa `tar.extract` com file/cwd/strip e `tar.create` com
file/cwd/prefix/portable/lista. Foram conservadas as opções e verificados os
arquivos resultantes, inclusive um probe suplementar com prefix/portable e
lista ["."], strip 1 e texto acentuado integral
([tar-prefix.json](evidencias-pre-5.2-e5-6-b/tar-prefix.json)). Os consumidores de minimatch usam exports nominais,
Minimatch.set/negate/match e matchBase, disponíveis no 11; isso difere da API
funcional antiga do minimatch 3, que foi mantida.

A configuração continua `npmRebuild: false`: better-sqlite3 13 fornece binários
**Node-API**. `scripts/native.mjs` continua instalando explicitamente o Electron e
abrindo/fechando SQLite; nenhuma rotina ou dependência foi removida. Node e o
executável Electron empacotado carregaram o binário nativo e executaram operações
oficiais/reaberturas. Não se forçou compilação C++ de better-sqlite3; ferramentas
MSVC C++ não foram detectadas. O teste do worker com headers/lib sintéticos em
loopback comprova download/extração/checksum/filtros, **não uma compilação/linkagem
C++ nem suporte a qualquer addon**. Uma futura necessidade de build-from-source
exige ensaio próprio e ferramentas compatíveis, sem retirar verificações.

### Advisories oficiais e alternativas

Consulta npm Registry/GitHub em 14/12/2026. Metadados completos, faixas afetadas,
primeira correção, severidade publicada e datas estão em
[advisories-current.json](evidencias-pre-5.2-e5-6-b/advisories-current.json).
Foram reconsultados **26 advisories revisados diretos** do baseline: 23 tar,
dois minimatch e um glob. Alertas propagados não representam novas falhas.

- Tar: os avisos incluem correções somente na linha 8.0.0/8.0.2. A última 7.x
  consultada é 7.5.24; ela cobre parte dos avisos, mas não a série inteira. A
  candidata 8.1.8 está fora das faixas revisadas coletadas.
- Minimatch: GHSA-g3hv-75wg-m249 e GHSA-c859-jr93-m5j4 afetam 9/10; a candidata
  11.0.13 está além das correções 11.0.1/11.0.8. Cópias 11.0.12 já fora dessas
  faixas permaneceram. Não se executaram condições de negação de serviço.
- Glob: GHSA-c6wh-w8c3-cv3g continua aplicável por versão ao 7.2.3, inclusive
  na cadeia de ferramentas. Não foi corrigido por esta etapa.

Referências primárias: [release node-gyp 13.2.0](https://github.com/nodejs/node-gyp/releases/tag/v13.2.0),
[release tar 8.1.8](https://github.com/isaacs/node-tar/releases/tag/v8.1.8),
[discussão dos consumidores](https://github.com/electron-userland/electron-builder/issues/10683),
[backport minimatch 11](https://github.com/electron-userland/electron-builder/pull/10538),
[tar — advisory de exemplo](https://github.com/advisories/GHSA-25mm-r35j-6hgm),
[minimatch](https://github.com/advisories/GHSA-c859-jr93-m5j4).
As notas upstream não substituem a evidência local de compatibilidade.

| Alternativa                                              | Decisão e impacto                                                                                                                                                                              |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A — patches dentro das faixas antigas                    | Insuficiente: tar 7.5.24 não cobre todos os avisos; minimatch 9.0.9/10.2.6 e node-gyp 12.4.0 são os últimos das linhas consultadas                                                             |
| B — overrides restritos e consumidor node-gyp atualizado | Mantida após validação: app-builder-lib→tar 8.1.8/minimatch 11.0.13, universal→minimatch 11.0.13, rebuild→node-gyp 13.2.0, node-gyp→tar 8.1.8                                                  |
| Override minimatch sem faixa                             | Rejeitado: npm ls apontou dir-compare/minimatch 3 inválido por herança; versão inicial e logs preservados                                                                                      |
| C — atualizar consumidores                               | Builder 26.18.1 e rebuild 4.2.1 continuam estáveis atuais; builder 27.0.0-alpha.17 tem mudanças maiores e não foi promovido; universal 3 implica ESM/major macOS sem necessidade neste Windows |
| D — substituir pipeline                                  | Não justificado: alternativa localizada passou, sem criar fork, patch-package ou nova cadeia                                                                                                   |
| E — mitigação sem corrigir versões                       | Não escolhida para tar/minimatch; checksums, fontes controladas e auditoria permanecem para o risco residual glob/build                                                                        |

Os overrides minimatch usam o seletor `minimatch@>=9 <11` dentro dos dois
consumidores, sem override global. O tar é alterado nos consumidores build,
não no runtime comercial. Todas as resoluções são reproduzidas pelo lockfile.
Nenhum audit fix --force, downgrade principal automático ou edição corretiva
permanente de node_modules foi utilizado.

### Experimentos, falhas intermediárias e equivalência

A primeira instalação serviu para examinar APIs. Embora os cinco protocolos
benignos passassem, npm ls detectou a herança de override incompatível com
minimatch 3. A candidata ampla não foi promovida. A resolução foi refeita a
partir do lockfile original com seletores restritos, seguida por **npm ci limpo**;
npm ls passou sem problemas. Main também foi instalado por npm ci.

Falhas de harness preservadas, sem mudança das proteções do produto:

1. O primeiro preparo do Electron apontou TEMP para uma pasta isolada ainda
   inexistente; após criar a pasta, o script oficial de download/probe passou.
2. Uma chamada agrupada usava && no PowerShell 5, falhando antes de executar;
   foi substituída por comandos individuais com códigos/logs separados.
3. O pack inicial da cópia isolada encontrou ausente o validador público exigido
   pelo script oficial; copiou-se apenas esse módulo público, sem emissor/chaves.
4. O smoke recusou um pacote fora de release, conforme sua proteção existente.
   A pasta completa foi copiada para um diretório novo sob release; não se mudou
   o guard nem se apontou para perfil comercial.
5. A inspeção ASAR foi ajustada para normalizar caminhos Windows. Uma passagem
   incorreta de variável para PowerShell fez o protocolo usar as dependências
   baseline e falhar na asserção de versão, somente em dados sintéticos; a
   execução com a raiz isolada explícita passou. Erros de instrumentação não
   foram escondidos como execução de produto aprovada.

A árvore principal permaneceu intacta até todas as pré-condições da promoção.
Foram comparadas **5.466 decisões** de FileMatcher: caminhos reais anteriores e
canários sintéticos, arquivos/diretórios, whitelist oficial, negações, braces e
extglobs. Nenhuma diferença. Os testes permanentes verificam diretamente a
rejeição de caches, bancos, backups, licenças, emissor e arquivos fora do contrato.
Esses nomes são strings sintéticas de teste, não cópias de arquivos privados.

O ASAR experimental tem **8.007 arquivos** (8.458 entradas incluindo diretórios),
mesmos nomes do baseline E.5.6-A. Comparação de hashes de todos os arquivos,
inclusive binários nativos/unpacked: **somente `/package.json` mudou**, pelos
metadados de overrides. Código de produção, dependências runtime e assets são
idênticos. Configuração YAML/padrões/asarUnpack/extraResources não foram alterados.
A auditoria oficial confirma ausência de chaves, licenças, emissor, caches e dados
operacionais no pacote. Nenhum instalador foi gerado.

### Resultados finais

| Validação                            | Resultado                                                                                                                               |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| npm ci / npm ls, experimento e main  | Instalações limpas exit 0; árvores sem inválidos; manifests/lock idênticos                                                              |
| Probes do experimento                | Cinco protocolos aprovados; mais 39/39 de E.5.2/E.5.6-A e planilhas                                                                     |
| Typecheck / lint / build             | Exit 0 no experimento e na árvore principal                                                                                             |
| Dirigidos finais                     | 44/44, sem falha/skip                                                                                                                   |
| Gerais finais                        | 419/419, sem falha/skip (baseline 414 + cinco novos)                                                                                    |
| Licenciamento                        | 47/47                                                                                                                                   |
| UI oficial                           | Dez scripts, exit 0                                                                                                                     |
| Electron local                       | Planilhas XLSX/CSV, backup/relaunch/duas reaberturas, 16 arquivos lidos independentemente; perfil comercial com emissor efêmero, exit 0 |
| Electron HTTP                        | Mesmo ensaio documental e recuperação em perfil isolado; exit 0                                                                         |
| Smoke desktop                        | Exit 0                                                                                                                                  |
| Pack Windows x64 / auditoria oficial | Exit 0; 8.458 entradas, 119 canais e 61 bundles, sem segredos                                                                           |
| Auditoria de dependências ASAR       | 98 manifests de produção, sem dev direto inesperado; exit 0                                                                             |
| Comparação ASAR final vs E.5.6-A     | Mesmos 8.007 arquivos; somente package.json difere, sem adições/remoções                                                                |
| Executável Windows ASAR              | Planilhas/CSV, exportações independentes, backup e reaberturas; exit 0                                                                  |
| Impressão Windows ASAR               | Prévia/spool simulado/falhas/cancelamento/venda oficial; exit 0, sem papel                                                              |
| Audit completo / omit=dev            | 12 moderados / 5 moderados; ambos exit 1 pelos alertas residuais, não zero vulnerabilidades                                             |
| Format:check / preservação           | Resultados finais em validacoes.json e preservacao.json                                                                                 |

Comandos, horários, códigos e hashes de logs em
[validacoes.json](evidencias-pre-5.2-e5-6-b/validacoes.json). A suíte geral abrange
Vendas, Financeiro, Compras, estoque/CMPM, backup schemas 5/6/7, migrações,
licenciamento, impressão e planilhas, com E.5.4/E.5.6-A preservadas. Não houve
nova execução nativa de editores Office/LibreOffice ou homologação de hardware.

Artefato novo: `release/e56b-development/win-unpacked`, perfil
**development/preparation**; ASAR SHA-256:
`ee2af9841fd85e7e5489f70e261a992d8a5f1d61b2b1e27a173cc29739e048d3`.
O pacote experimental fica separado em release/e56b-experiment. Os cinco ASARs
anteriores foram preservados. Não há instalador. Referência e limites no
[artefato de ensaio](evidencias-pre-5.2-e5-6-b/artefato.md).

O ensaio HTTP registrou o aviso Angular NG0913 de dimensões intrínsecas da
logo maior que a exibição. Não houve falha de teste, alteração do asset ou
redesign para suprimi-lo; o log foi preservado.

Os cinco novos testes estão em `tests/build-toolchain.test.cjs`. O teste de tar
existente em `tests/dependency-security.test.cjs` foi atualizado **para o contrato
real do node-gyp 13**, usando input/iterador/drenagem. Continua verificando as duas
extrações, strip/filtro e conteúdo integral. Não se removeu a verificação de
streaming nem se afrouxou a expectativa para esconder incompatibilidade.
O worker real também é exercitado independentemente, incluindo o checksum.
Nenhum SQL comercial, transação, auditoria ou teste de domínio foi alterado.

### Riscos residuais e decisão de liberação

O audit completo passa de **15 pacotes (1 alto/14 moderados)** para
**12 moderados, sem alto/crítico nessa contagem**. Produção permanece em
**5 moderados**, sem mudança. Os 23 avisos tar e dois minimatch deixam de ser
aplicáveis às versões resolvidas verificadas; sobra um advisory revisado direto
de glob e sua propagação. npm audit retorna código 1 por alertas residuais:
essa saída não é erro de execução nem zero vulnerabilidades.

O caminho de build residual conhecido é
`electron-builder → app-builder-lib → electron-builder-squirrel-windows →
electron-winstaller → temp → rimraf → glob 7.2.3`. Os consumidores antigos do
runtime via archiver também permanecem. A presença de ferramentas para outros
targets não significa invocação no `--dir --win --x64`; tampouco sua ausência de
invocação observada prova segurança ou autoriza remover dependências.

A consulta residual também encontrou electron-winstaller **5.4.4**, mas ele
continua exigindo temp ^0.9.0; o último temp **0.9.4** continua com rimraf
~2.6.2. Portanto, esse patch do consumidor sozinho não remove o caminho. Rimraf
**6.1.5** usa glob ^15.0.3, porém temp chama rimraf como função CommonJS com
callback e maxBusyTries. A documentação do rimraf registra a mudança para
Promise e exports nominais entre essas linhas. Não foi aplicado override 2→6
sem adaptar/validar o consumidor e os procedimentos de limpeza. Metadados e
referências em [residual-build.json](evidencias-pre-5.2-e5-6-b/residual-build.json).

O glob 7 não pertence à API compatível do glob 14/15; a incompatibilidade Windows
registrada na E.5.2 continua válida. Atualizar o consumidor antigo ou validar
uma adaptação específica é uma futura alternativa, sem override amplo nesta
etapa. Não se alterou SEC-PROD para reduzir a contagem.

**SEC-BUILD: PENDENTE, com tar/minimatch corrigidos neste escopo.** Recomendação:
resolver a cadeia glob antes da distribuição, ou submeter uma justificativa
individualizada e os limites do processo de build ao aceite explícito do
proprietário. Nenhum risco foi aceito automaticamente. Manter build em fontes
controladas, downloads com checksum e entradas/padrões revisados; conferir o ASAR
a cada pack. Essas medidas não equivalem a corrigir o advisory glob.

Os testes são Windows 10 x64 neste host, com Node 26.13/Electron 43.8.6 e Node-API.
Não homologam Windows 11 fisicamente, macOS/universal, compilação nativa completa,
instalador, outras versões de Node/Electron ou sessão longa no notebook do cliente.
Não fazem prova de exploração. A ausência de novos alertas não garante segurança
universal da cadeia, do host ou de arquivos futuros.

Para solicitar liberação futura da 5.2, continuam necessários os gates E.5.5-B:
SEC-PROD/SEC-BUILD decididos/corrigidos, FS-01 e procedimentos reais revisados,
homologação física no notebook e provisionamento/auditoria comercial apropriados.
A instalação de desenvolvimento não substitui licença legítima ou release comercial.

### Arquivos, preservação e rollback

Alterações E.5.6-B: `package.json`, `package-lock.json`,
`tests/dependency-security.test.cjs`; novo `tests/build-toolchain.test.cjs`;
esta seção e `docs/evidencias-pre-5.2-e5-6-b`. Fontes comerciais/financeiras,
preflight, configurações de impressão, schema, migrações, backup, IPC e licenciamento
permanecem inalterados frente ao baseline. O relatório anterior é preservado como
prefixo exato; ASARs anteriores e artefato experimental também são conservados.

Rollback exclusivo em `.cache/e5-6-b/rollback.json` e rollback.cjs, com cópias
anteriores e hashes. Dry-run passou, **não aplicado**. A aplicação explícita
verifica hashes e caminhos dentro do repositório, arquiva somente o novo teste,
restaura os dois manifests e o teste anterior, executa npm ci, probe nativo e
build. Não usa reset/checkout global, não altera dados ou reverte E.5.2/E.5.4/
E.5.6-A. Relatório/evidências/ASARs ficam preservados. Reverter reintroduz os
riscos tar/minimatch anteriores; não libera distribuição.

## E.5.6-C — Encerramento da investigação glob legada

### Conclusão e escopo

**Nenhuma candidata foi promovida.** Foram demonstradas incompatibilidades
concretas nas alternativas de override e lacunas nas alternativas de importação/
omissão de peers. A implementação E.5.6-B, inclusive tar 8.1.8, minimatch 11.0.13,
node-gyp 13.2.0, preflight E.5.6-A e cache financeiro E.5.4, foi preservada.
Não houve modificação de dependências, lockfile, código, configuração, testes
permanentes ou empacotamento da aplicação nesta etapa.

**SEC-PROD e SEC-BUILD permanecem PENDENTES e a distribuição comercial BLOQUEADA.**
Encerrar esta investigação delimitada não encerra os avisos de segurança. A
aptidão anterior para **homologação física controlada, com ressalvas** é mantida,
sem autorização para distribuição/instalador. FS-01 continua pendente e PERF-01
mitigada com ressalvas; nenhum benchmark de 500 vendas foi executado.

### Baseline e método

HEAD `14ac589533f39edeab6c2ff457776a04dcd53946`, índice vazio. Inspeção de AGENTS,
README e conclusões E.5.2/E.5.5-B/E.5.6-A/E.5.6-B. Snapshot SHA-256 de **932
arquivos anteriores e sete ASARs**, com cópias de package.json, package-lock.json
e relatório. Todos os arquivos anteriores, exceto a extensão autorizada deste
relatório, permanecem idênticos. O texto anterior é prefixo byte a byte.

Coletas registradas em **15/12/2026 UTC**, com timestamps nos arquivos. Experimentos novos em `.cache/e56c-experiments`, somente manifests,
locks e pacotes oficiais; sem banco habitual, emissor, chaves, licença ou dados
reais. Cada candidata foi resolvida em lockfile e instalada com **npm ci
--ignore-scripts**; nenhuma correção foi escrita em node_modules. Os dados de
contrato são texto comum, caminhos Windows/Unicode e diretórios sintéticos próprios.
Não se reproduziu a condição vulnerável de ignore/root nem se executou PoC.

Evidências: [índice E.5.6-C](evidencias-pre-5.2-e5-6-c/README.md).

### Avisos e versões atuais

O advisory revisado [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g),
CVE-2026-144291, permanece **medium/moderado**, atualizado em 04/12/2026
21:47:58 UTC. A faixa publicada inclui glob <=14.0.5, com correção 14.0.6.
O glob **7.2.3** continua afetado por versão.

O aviso de repositório
[GHSA-hp5p-9wvv-f553](https://github.com/isaacs/node-glob/security/advisories/GHSA-hp5p-9wvv-f553)
continua com severidade API **low** e descreve correção incompleta no bundle:
14.0.6–14.0.7 e 15.0.0, corrigidas em 14.0.8/15.0.1. Não foi tratado como novo
advisory global revisado. O experimento usou **15.0.5**, fora dessas duas faixas,
não 14.0.6 como garantia isolada. O glob **14.0.9** já usado por @electron/asar é
separado da cópia legada e está fora das faixas coletadas.

Metadados completos, datas, engines, integridades e referências em
[registry.json](evidencias-pre-5.2-e5-6-c/registry.json) e
[advisories-current.json](evidencias-pre-5.2-e5-6-c/advisories-current.json).
Não aparecer no npm audit não encerra os avisos próprios ExcelJS/CNA já
individualizados; esta etapa não reclassifica todos eles.

### A — Runtime / SEC-PROD

Caminhos instalados e distribuídos confirmados:

- ExcelJS **4.4.0** → archiver **5.3.2** → archiver-utils **2.1.0** → glob **7.2.3**.
- Archiver → zip-stream **4.1.1** → archiver-utils **3.0.4** → a mesma versão glob.

Dois consumidores TypeScript usam o entrypoint Node oficial: formato do catálogo
e exportações XLSX gerenciais. Chamam Workbook.xlsx.load/writeBuffer, não as APIs
WorkbookWriter/Reader streaming. Porém `exceljs.nodejs.js` importa essas classes
avidamente; WorkbookWriter importa archiver, e archiver-utils carrega file.js/glob.
Portanto, **o código glob está disponível/carregado**, apesar da ausência de
invocação conhecida nos fluxos documentais examinados.

O ensaio do entrypoint oficial gerou/leu seis casos próprios MNR-CATALOGO-V1
(modelo e preenchido, com 0/1/350 opções), preservando zeros, Unicode, centavos,
listas e nomes definidos. A instrumentação transitória no **processo do harness**
registrou glob carregado e **zero chamadas glob.sync nesses seis casos**. Não é
prova de impossibilidade de alcance em outros inputs/APIs. Código e fontes dos
consumidores foram inspecionados, não apenas o número do auditor.

CSV continua com parser próprio, sem chamar Workbook.xlsx.load. Entretanto,
carregar o módulo comum de formato importa o namespace ExcelJS e pode carregar
sua cadeia; não se afirma que todo o módulo esteja ausente ao trabalhar com CSV.
As proteções ZIP/XML/nomes definidos E.5.6-A permanecem anteriores ao loader XLSX,
mas não são apresentadas como correção do glob ou da biblioteca upstream.

| Alternativa runtime           | Versões e mudança                                        | Evidência / decisão                                                                                         | Windows e risco residual / rollback                                                                                                     |
| ----------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Atualização nas faixas atuais | Últimos glob 7.2.3, archiver 5.3.2, utils 2.1.0/3.0.4    | Sem versão corrigida compatível nessas linhas                                                               | Não há promoção; manifests anteriores intactos                                                                                          |
| Archiver 7 / utils 5          | Archiver 7.0.1 usa utils 5.0.2, que ainda exige glob ^10 | Continua na faixa afetada; não instalada como correção                                                      | Major adicional sem resolver aviso; rejeitada por metadados                                                                             |
| Override glob moderno         | glob 15.0.5 sob as duas utils                            | Ambas retornaram `itens\um.txt`, frente ao contrato baseline `itens/um.txt`, em diretório comum com Unicode | Rejeitado: comportamento observável mudou; não declarar equivalência completa por passar um roundtrip XLSX                              |
| Atualizar archiver            | ExcelJS 4.4.0 → archiver 8.0.0                           | Consumidor streaming falhou: `Archiver is not a function`                                                   | ESM/exports/API novos; corrigir exige adaptação no consumidor terceiro; não implementada                                                |
| ExcelJS prerelease            | 4.4.1-prerelease.0                                       | Metadados ainda declaram archiver ^5; não corrige esta cadeia                                               | Não instalada, não substitui release estável corrigida                                                                                  |
| Importar só Workbook interno  | exceljs/lib/doc/workbook, mesma 4.4.0                    | Seis casos documentais equivalentes, glob/archiver não carregados nesse processo                            | Caminho interno sem contrato público independente; o grafo declarado/ASAR continua contendo dependências. Não promovido                 |
| Bundle browser oficial        | exceljs/dist/exceljs.js, mesma 4.4.0                     | Mesmos seis casos equivalentes e sem carregar glob externo                                                  | Entry para browser, aviso localStorage no Node; não certifica contrato Node completo e não reduz dependências declaradas. Não promovido |
| Remover pacotes manualmente   | Arquivos/ASAR/dependências declaradas                    | Não executado                                                                                               | Não seria correção suportada/reproduzível; import Node ainda exige módulos                                                              |

`file.expandMapping` normalizou caminhos nos dois ensaios, mas `file.expand`
continuou divergente. Essa diferença não foi escondida pelo caso que passou.
Não foram aplicados posix:true por monkeypatch de terceiros, wrappers glob
publicados por desconhecidos ou mudanças para omitir APIs incompatíveis.

Os probes de entradas substituem **uma importação apenas no harness**, restauram
o loader e terminam no processo próprio; não alteram módulos instalados/produto.
Aceitar seis casos não demonstra a integração comercial completa de uma nova
entrada. Substituir o import sozinho tampouco retira o pacote do npm/ASAR, pois
a distribuição atual segue as dependencies declaradas de ExcelJS. Um recorte
por bundling/closure exigiria desenho e aprovação próprios, não exclusão manual.

### B — Build / SEC-BUILD

Grafo instalado:

`electron-builder 26.18.1 → app-builder-lib 26.18.1 → [peer obrigatório]
electron-builder-squirrel-windows 26.18.1 → electron-winstaller 5.4.0 → temp 0.9.4
→ rimraf 2.6.3 → glob 7.2.3`.

O manifesto de app-builder-lib **não marca esse peer como opcional**.
A configuração MENARSS seleciona NSIS x64; o pack aprovado E.5.6-B usa --dir,
que gera a pasta do aplicativo sem executar target instalador. NSIS e Squirrel
são distintos. O despacho real foi ensaiado sem chamar fábricas ou gerar arquivos:

| Seleção  | Squirrel/winstaller carregados | Fábrica executada / instalador |
| -------- | ------------------------------ | ------------------------------ |
| dir      | Não                            | Não / nenhum                   |
| nsis     | Não                            | Não / nenhum                   |
| squirrel | Sim                            | Não / nenhum                   |

O defaultTarget observado é nsis. Isso confirma o carregamento condicional do
peer nesse ponto e a diferença entre targets; **não é uma construção NSIS**,
não certifica todo caminho possível do builder e não transforma presença de
versão afetada em ausência de risco. Não se invocaram targets/corte/instalador.

Um primeiro probe importou a classe interna WinPackager antes do entrypoint do
builder e encontrou um ciclo (`Class extends value undefined`). A inicialização
pelo entrypoint público antes do despacho corrigiu o harness. Não se alterou o
builder para suprimir essa falha de importação interna, nem se registrou o
primeiro ensaio como pack de produto defeituoso.

| Alternativa build                | Versões / mudança                               | Resultado e decisão                                                                     | Risco / validação futura / rollback                                                                    |
| -------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Patch do consumidor              | electron-winstaller 5.4.4                       | Ainda exige temp ^0.9.0; latest temp 0.9.4 ainda usa rimraf ~2.6.2                      | Não corrige glob; não promovido                                                                        |
| Atualizar rimraf na linha antiga | 2.7.1                                           | Ainda usa glob ^7.1.3 e sai de ~2.6.2                                                   | Não resolve o aviso; não promovido                                                                     |
| Override rimraf 6                | temp 0.9.4 → rimraf 6.1.5, com glob moderno     | Cleanup de diretório sintético rastreado lançou `rimraf is not a function`              | temp espera função CJS/callback/maxBusyTries e sync; precisa consumidor modernizado, não override cego |
| Omitir peers por npm             | npm ci --omit=peer em cópia exata dos manifests | Instalação concluiu, mas npm ls falhou por Squirrel obrigatório e @emnapi/core ausentes | Remoção ampla alcança outra cadeia nativa; rejeitada. Não aplicar flags para ocultar os missing        |
| Remover Squirrel seletivamente   | Alterar arquivos/manifest de terceiro           | Não executado                                                                           | Peer não opcional no contrato atual; ausência observada no pack anterior não basta                     |
| Atualizar builder para alpha     | 27 alpha                                        | Não executado                                                                           | Não há autorização explícita e seria migração maior; preservar 26.18.1                                 |

O audit **normal**, sem omit=peer para esconder avisos, permaneceu 12/5 no
experimento de omissão, pois o lock ainda descreve a cadeia. Não se usou contagem
artificialmente reduzida como critério de segurança. Omitir peer/optional
indiscriminadamente também não comprova preservação das dependências nativas.

O cleanup sem caminhos rastreados chegou a passar, mas não foi usado como
aceite: com diretório rastreado a chamada incompatível foi efetivamente executada
e falhou. O temp do ensaio rastreou somente diretório sintético sob .local-data/test;
o tracking foi desabilitado ao final, sem mexer em temporários alheios. Não houve
remoção de arquivos do cliente. As árvores descartáveis e os dados de diagnóstico
foram preservados, sem migração de bibliotecas na aplicação.

### Resultados e pacote

| Execução E.5.6-C                                | Resultado observado                                                                                              |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Locks e npm ci dos três contratos mínimos       | Seis comandos exit 0; candidatas rejeitadas por incompatibilidade efetiva, não por falha de instalação           |
| npm ci --omit=peer                              | Exit 0 isolado; npm ls exit 1, dois peers obrigatórios ausentes; rejeitada                                       |
| Entradas oficial/interna/browser                | Seis casos documentais em cada entrada, dados equivalentes; não promovidas e sem certificação ampla              |
| Despacho dir / NSIS / Squirrel                  | Três probes passaram após inicializar entry público; nenhuma fábrica invocada                                    |
| Typecheck / lint / build                        | Exit 0                                                                                                           |
| Testes dirigidos (E.5.6-B/A, E.5.2 e planilhas) | 44/44, sem falha/skip                                                                                            |
| Licenciamento                                   | 47/47, sem falha/skip                                                                                            |
| Auditoria oficial do ASAR existente             | Exit 0; 8.458 entradas, 119 canais, 61 bundles, sem segredos                                                     |
| Auditoria das dependências ASAR                 | Exit 0; mesmos 98 manifests E.5.6-B, sem dev direto inesperado                                                   |
| Electron Windows ASAR existente                 | Planilhas XLSX/CSV, backup/restauração/relaunch/duas reaberturas; 16 exportações lidas independentemente, exit 0 |
| Electron HTTP isolado                           | Mesmo fluxo de planilhas/recuperação e 16 leituras, exit 0                                                       |
| Audit completo / produção inicial e final       | 12 moderados / 5 moderados, sem alto/crítico nessa contagem; exit 1 pelos avisos residuais                       |
| npm ls principal inicial e final                | Exit 0, árvores completas idênticas                                                                              |
| Format:check / preservação final                | Resultados em validacoes.json e preservacao.json                                                                 |

Erros de incompatibilidade previstos foram capturados em JSON e assertados como
rejeição; não foram convertidos em compatibilidade aprovada. Os smokes incluem
resposta perdida após commit de maneira sintética, sem afrouxar idempotência.
O aviso Angular NG0913 da logo reapareceu no HTTP; não houve alteração visual
ou supressão para obter resultado positivo.

Reutilizado o artefato E.5.6-B **development/preparation**:
`release/e56b-development/win-unpacked`. ASAR SHA-256:
`ee2af9841fd85e7e5489f70e261a992d8a5f1d61b2b1e27a173cc29739e048d3`.
Glob 7.2.3, archiver/auxiliares continuam no pacote; builder/Squirrel/temp/rimraf
legados ficam na instalação de ferramentas e não nesse ASAR. Não se apagaram
arquivos para alterar o auditor. Os seis módulos compilados conferidos (três
financeiros E.5.4, formato, preflight e core de licença) coincidem byte a byte com
o build atual. Detalhes em
[asar-preservation.json](evidencias-pre-5.2-e5-6-c/asar-preservation.json).

Não houve código/dependência alterado nem candidata mantida, portanto a suíte
geral **419/419**, a UI completa e o pack Windows permanecem como evidência
**histórica da E.5.6-B**, não foram reclassificados como novas execuções E.5.6-C.
Nesta etapa foram repetidos os recortes abaixo para conferir preservação e
integração no executável existente; não foi criado pacote novo/instalador.
Nenhum Excel/LibreOffice nativo ou periférico foi re-homologado. A pendência
LibreOffice E.5.6-A permanece, sem instalação nesta execução.

### Recomendações individualizadas e liberação

| Ocorrência      | Estado                            | Recomendação técnica concreta / condição para decisão                                                                                                                                                                                                                                                                                                                               |
| --------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Glob runtime    | PENDENTE                          | Preferir correção oficial no consumidor (utils com glob corrigido e contrato Windows preservado) ou release ExcelJS estável compatível com archiver moderno. Contribuir/avaliar adaptação upstream; não adotar fork desconhecido. Alternativa futura: recorte documental empacotado com closure auditável e licenças, em escopo aprovado, preservando ExcelJS e todos os contratos. |
| Glob build      | PENDENTE                          | Preferir consumidor temp/winstaller modernizado, ou upstream documentar target/peer opcional com instalação limpa válida. Não substituir callback por Promise sem adaptar consumidor. Validar limpeza, encerramento, Unicode, filtros, árvore, binários e pack.                                                                                                                     |
| SEC-PROD global | PENDENTE / bloqueia distribuição  | Glob não foi corrigido; avisos próprios ExcelJS continuam individualizados. Mesmo corrigir glob futuramente não encerra esses avisos.                                                                                                                                                                                                                                               |
| SEC-BUILD       | PENDENTE / bloqueia distribuição  | Preservar patches tar/minimatch/node-gyp E.5.6-B; resolver/decidir explicitamente glob, sem inferir aceite pela ausência de chamada no pack.                                                                                                                                                                                                                                        |
| FS-01 / PERF-01 | Pendente / mitigada com ressalvas | Sem reclassificação ou novo benchmark nesta execução.                                                                                                                                                                                                                                                                                                                               |

Qualquer implementação futura deve começar em ambiente isolado com lock e
rollback específicos; exigir equivalência XLSX/CSV/modelos/listas/nomes definidos,
relatórios/valores/datas/imagens suportadas, importação atômica, native Excel e
LibreOffice quando aplicáveis, testes gerais/UI/licença/backup, Windows paths e
comparação ASAR/binários. Não modificar terceiros profundamente automaticamente.

Se o proprietário optar por aceitação formal, registrar **separadamente para
runtime e build**: ID/versão, superfície conhecida, evidências/limitações, risco
residual, regras operacionais, responsável, data/prazo e gatilhos de revisão
(novas entradas/recursos, target, versões ou pipeline). Este relatório **não é
esse aceite**. A recomendação padrão continua corrigir antes da distribuição ou
manter o bloqueio até decisão expressa fundamentada.

Para homologação física controlada, manter as condições E.5.5-B/E.5.6-A: somente
workbooks próprios/sintéticos de procedência controlada; nenhum arquivo externo
ou desconhecido; operações e restaurações em perfil isolado. Isso é condição de
ensaio, não nova restrição implementada no produto nem prova de segurança para
importação irrestrita. CSV usa parser próprio, mas não certifica ausência do
namespace ExcelJS carregado. Evitar entradas/padrões de build não controlados,
verificar downloads/checksums e repetir auditoria de conteúdo a cada pack; tais
cuidados não corrigem a versão vulnerável.

### Preservação e rollback

Alterações no repositório: somente esta seção e
`docs/evidencias-pre-5.2-e5-6-c`. Manifests, lockfile, fontes, testes, configurações,
e sete ASARs anteriores preservados por hashes. Dados/licenças reais não foram
acessados ou manipulados. Nenhum arquivo
operacional, banco, workbook, backup, chave ou licença foi preparado para Git;
índice permanece vazio.

**Rollback de produto: não necessário**, porque nenhuma candidata foi promovida.
Experimentos permanecem isolados/ignorados e não fazem parte do build. Reverter
somente a documentação E.5.6-C, se solicitado, não altera E.5.6-B/A/E.5.4 ou dados.
Não fazer reset/checkout global, npm ci no projeto principal por causa desses
experimentos ou excluir evidências/bases para desfazer um diagnóstico.

## Homologação física final — preparação e acompanhamento F01–F16

Em 15/12/2026, o proprietário solicitou preparação e acompanhamento humano das
F01–F16 e informou que o destino é **outro notebook do cliente**. Este workspace
não foi tratado como se fosse o equipamento de homologação. Windows/build/RAM,
resolução nativa, escala, periféricos e responsável no destino ainda aguardam relato.

**Nenhum teste físico desta rodada foi executado/aprovado.** O checklist oficial
foi atualizado no mesmo caminho, com pré-condições, passos, valores, evidência
mínima e parada segura por caso:
[checklist-fisico.md](evidencias-pre-5.2-e5-5-b/checklist-fisico.md).
Os valores P1/P2 e os critérios anteriores foram preservados; corrigidos somente
referência de artefato desatualizada, campos de registro e clareza operacional.
A versão anterior exata está preservada no baseline/cópia local de preparação.

### Artefato e kit para copiar

Origem inalterada: `release/e56b-development/win-unpacked`, **development/preparation**,
ASAR SHA-256
`ee2af9841fd85e7e5489f70e261a992d8a5f1d61b2b1e27a173cc29739e048d3`.
Criado **por cópia, sem novo build/pack/instalador** o kit
`release/homologacao-f01-f16-20261215`, cerca de 460 MiB. O manifesto cobre
**190 arquivos**, incluindo EXE, ASAR e bibliotecas nativas; não se modificou o
conteúdo do aplicativo. Kit contém roteiro/instruções, iniciador, manifesto e
uma imagem PNG sintética de quadrado azul para teste opcional de foto/backup.
Não contém repositório, emissor, cofre, licença, banco ou perfil preenchido.

Manifesto SHA-256:
`9e678f6083e4df943aadb09e0d39bd3562de0d6c8d1e0935a9efa1f3eccf62a3`.
Arquivo/instruções e evidências em
[evidencias-homologacao-f01-f16](evidencias-homologacao-f01-f16/README.md).
O iniciador fixa o manifesto e o ASAR aprovados; o hash do próprio script é
registrado no inventário técnico. Copiar a pasta completa, não apenas o EXE,
e somente antes de criar a sessão no notebook. Não levar perfis de testes antigos.

### Método de isolamento e condições de execução

O iniciador PowerShell tem default **Verificar**, que somente confere arquivos.
**Preparar** exige apelido, resolução/escala reais e captura Windows/build/modelo/
RAM localmente; cria uma árvore vazia e registro, sem abrir o aplicativo.
**Iniciar** exige sessão existente e correspondente à mesma pasta/computador;
nunca cria novo perfil automaticamente ao reabrir. Não usa setx, ambiente permanente,
admin, ExecutionPolicy Bypass, alteração de registro, comandos de shell ou debug.

Raiz projetada no notebook:
`KIT\Sessao-F01-F16\LocalAppData\MNR Software\MNR Perfumes`.
Backups/Planilhas/Exportacoes/Evidencias/Temp são pastas irmãs fora da LocalAppData
e de win-unpacked. O produto continua com a raiz oficial legada; somente o
**processo filho** recebe LOCALAPPDATA isolado. preparePaths do pacote fixa
userData/sessionData antes de SQLite/licença/fotos; relaunch oficial herda esse
ambiente. A restauração usa a raiz desse processo e suas gerações internas.
Não foi criado canal IPC ou modificado o mecanismo de backup.

Guardas recusam sobreposição/ancestralidade com a raiz habitual, caminhos de rede,
links/junctions/reparse points, manifesto/arquivos divergentes, sessão desconhecida/
movida/de outro computador e MENARSS já aberto. Não matam processos nem apagam
bancos/staging. Ambiente do PowerShell original não é alterado. As evidências
locais registram apenas campos necessários, PID/criação/raiz e estado de lançamento;
não despejam ambiente completo, licença ou identificador criptográfico.

Isso é **isolamento de perfil neste procedimento**, não sandbox de sistema
operacional nem proteção contra o usuário abrir outro atalho/selecionar dados reais.
Por isso o proprietário precisa comprovar F01 no destino: caminho e log de início,
perfil inicialmente vazio, SQLite pronto e banco sob a raiz isolada. Nenhuma
escrita comercial ou restauração está liberada sem essa conferência. F12 exige
reconferência da mesma raiz e F11 aprovado. Se houver dúvida, registrar BLOQUEADO
e parar; não inferir segurança só por a UI abrir.

O perfil **ainda não foi criado no notebook** e nenhum MENARSS foi iniciado pela
preparação. O kit entregue não contém Sessao-F01-F16; ela será criada no destino
pela ação humana Preparar. F16 exige reinício real do Windows pelo proprietário e
reuso do mesmo caminho/ID; não há comando de reinicialização no iniciador.

### Verificações técnicas realizadas, distintas da homologação

- Parsing PowerShell aprovado e **21 verificações de guardas** aprovadas, sem
  executar Process.Start/Electron e sem criar banco/perfil do cliente.
- Hashes e contagem dos 190 arquivos conferidos. ASAR original e cópia idênticos.
- Rejeição de sobreposição, raiz de unidade, ancestralidade case-insensitive,
  perfil estranho, caminho de rede, junction em ancestral e no diretório raiz.
- Objeto ProcessStartInfo verificado: LOCALAPPDATA do filho fixo, flags de harness
  removidas, sem shell/debug/ação automática; ambiente do pai preservado.
- Iniciar sem sessão e Preparar sem ambiente informado foram recusados antes
  de qualquer início do app ou criação de perfil. Fixtures de junction são
  diretórios vazios próprios em cache, não foram copiadas ao kit.
- Preparar/Iniciar completos **no notebook e o caminho efetivamente aberto pelo
  aplicativo permanecem a observar em F01**. A conferência técnica não aprova F01.

Nenhuma nova suíte comercial/benchmark pesado foi disparada: aplicativo e
dependências não mudaram. Baselines 419/419 E.5.6-B e 44/44/47 E.5.6-C continuam
históricos. Formatação e preservação desta entrega estão nas evidências técnicas.
Não houve impressão automática/física ou envio ao spooler durante a preparação.

### Estado F01–F16 e próximos relatos

**0 APROVADO, 0 FALHOU, 15 PENDENTE, 1 BLOQUEADO (F02), 0 NÃO APLICÁVEL.**
F02 está bloqueado porque development/preparation não demonstra confiança pública
legítima/enforcement comercial. Nenhuma licença real ou efêmera foi usada para
aprovar esse caso. Outro artefato apropriado exige execução especificamente
autorizada; não se altera a política de licença nesta entrega.

LibreOffice no destino fica **NÃO TESTADO**, disponibilidade/suporte a confirmar;
a ausência informada anteriormente era deste computador, não prova sobre o notebook.
Não se instala editor automaticamente. F08 usa somente modelos/exportações
sintéticos do próprio MENARSS. E.5.6-A não certifica importação irrestrita.

Os relatos físicos históricos E.3/E.4 (incluindo POS-58 em 10/12) permanecem
válidos no escopo anterior, sem virar nova aprovação F09/F10. Fotos de papel,
leituras HID e reboot Windows exigem observação/confirmação efetiva. Não extrapolar
para outros equipamentos ou Windows 11. O cenário 640×480/200% continua não
aprovado; resolução/escala/zoom do notebook serão registrados conforme executados.

Ao receber cada relato humano, atualizar somente resultados observados no
checklist canônico: data, equipamento, responsável, evidência, valor conferido e
status. Falha: interromper apenas o caso afetado, preservar dados/evidência e
classificar aplicação/ambiente/pendência antes de alterar código. Resposta perdida
não autoriza repetir confirmação/recebimento. FS-01 exige preservar DB/WAL/SHM,
fotos, staging e journals; não forçar migração nem desativar proteções do Windows.

SEC-PROD/SEC-BUILD continuam pendentes, sem reabrir glob ou aceitar riscos.
FS-01 pendente e PERF-01 mitigada com ressalvas. **E.5 não encerrada e distribuição
comercial bloqueada.** Nenhum commit, push, instalador ou início da 5.2.

## Decisão expressa do proprietário — 16/12/2026

Esta atualização registra uma decisão de risco; **não é nova fase ou auditoria, correção de vulnerabilidade, repetição de testes ou reclassificação automática pelo Codex**. Responsável: **proprietário do MENARSS**. Fonte: autorização expressa nesta conversa.

| Item      | Estado atual                               | Condições e limites                                                                                                                                                                                   |
| --------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SEC-PROD  | ACEITO COM RESTRIÇÕES, não corrigido       | Somente planilhas de origem confiável; preservar pré-validação ZIP/XML/nomes definidos e limites; documentar avisos residuais e revisar correção compatível.                                          |
| SEC-BUILD | ACEITO COM RESTRIÇÕES, não corrigido       | Ambiente controlado, patches e verificações de integridade preservados; sem entradas desconhecidas; revisar atualizações compatíveis.                                                                 |
| FS-01     | ACEITO COM RESTRIÇÕES, causa indeterminada | Backup/recuperação disponíveis, preservar banco/arquivos e impedir migração sem proteção prévia completa. Perda/divergência, proteção incompleta aceita ou falha irrecuperável continuam impeditivas. |

O [registro de decisão atualizado](evidencias-pre-5.2-e5-6-c/decisao.json) contém, separadamente para cada item, componentes/versões, exposição, incertezas, mitigações, condições, responsável/data, gatilhos de revisão e incidentes impeditivos. O estado anterior foi preservado como histórico. A [matriz de liberação](evidencias-pre-5.2-e5-5-b/matriz-liberacao.json) reflete o aceite condicionado, sem apagar sua versão anterior.

PERF-01 permanece **MITIGADA COM RESSALVAS**, sem novo benchmark. F02 no Windows Sandbox permanece aprovado somente no escopo relatado pelo proprietário; a ativação definitiva no notebook está pendente. O ciclo NSIS aprovado não foi repetido. A autorização permite gerar o instalador final; a entrega final ainda depende da ativação no equipamento, ausência de bloqueios técnicos novos e decisão informada do proprietário sobre distribuição sem Authenticode. Não foi acessado material privado ou banco habitual. Ver [relatório 5.2](5.2-instalador-windows.md).

O instalador definitivo autorizado foi concluído e auditado: `release/5.2-commercial-final/MENARSS-Gestao-Comercial-0.1.0-x64-Setup.exe`, SHA-256 `aacf89a3ae77b29c2883984d8307453ab9f7862fadb8a60cd5c5a1b17ac59041`, perfil commercial/enforced, somente a pública autorizada. O ASAR é idêntico ao comercial aprovado no Sandbox; não houve nova homologação funcional. EXE sem Authenticode; entrega condicionada conforme o [registro da 5.2](5.2-instalador-windows.md#instalador-comercial-definitivo--16122026). Os aceites continuam condicionados, sem declarar correção.
