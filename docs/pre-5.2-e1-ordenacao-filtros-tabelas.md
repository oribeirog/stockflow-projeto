# Pré-5.2 E.1 — Ordenação e Filtros por Coluna nas Tabelas Comerciais

Data: 03/12/2026. Escopo: consultas e apresentação. Sem commit, push, reset, descarte, migração, instalador ou acesso ao cofre definitivo do proprietário.

## Diagnóstico e Git

HEAD inicial: `fdbb0ea` — `feat: implementa licenciamento comercial offline MENARSS`. A D.3 está commitada; `git status --short` e `git diff` estavam vazios. AGENTS.md, README, contratos, serviços de consulta, templates, paginação, registradores e política de licenciamento foram examinados.

Vendas/Compras ordenavam por ID decrescente, que não garante a cronologia da data comercial. Produtos e Estoque usavam nome/ID. Parcelas e Reembolsos usavam datas crescentes. Todas essas consultas já eram paginadas no main. Os históricos de movimentos usavam cursor crescente por ID. Não seria correto filtrar somente as 25 linhas exibidas nem carregar todo o histórico no Angular.

## Tabelas efetivamente abrangidas

| Tela/tabela                          | Colunas com ordenação e filtro                                                                                                                               | Padrão e observações                                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Vendas — Vendas registradas          | Venda, Data, Cliente, Estado, Modalidade, Total oficial                                                                                                      | Data comercial DESC, ID DESC                                                                                |
| Compras — Compras registradas        | Compra, Data, Fornecedor, Estado, Total oficial                                                                                                              | Data comercial DESC, ID DESC                                                                                |
| Produtos — Produtos cadastrados      | Produto, Marca, Categoria, Unidade, Preço, Situação                                                                                                          | Nome/ID original; sete colunas e ações preservadas                                                          |
| Estoque — Saldos por produto         | Produto, Disponível/mínimo, Custo médio unitário, Valor do saldo                                                                                             | Nome/ID original; coluna de ação sem controle                                                               |
| Financeiro — Contas a receber        | Parcela/venda, Cliente histórico, Vencimento, Identificação, Situação, Recebimento, Original, Recebido líquido alocado, Abatimentos líquidos, Saldo exigível | Vencimento DESC; desempate oficial por venda/número/ID                                                      |
| Financeiro — Obrigações de reembolso | Obrigação/venda, Cliente histórico, Data efetiva, Situação, Original, Pagamentos registrados, Estornos, Pago líquido, Pendente exigível                      | Data efetiva DESC, ID ASC; data já existente no DTO agora também visível                                    |
| Financeiro — Histórico de movimentos | Movimento, Natureza, Forma histórica, Data efetiva, Valor                                                                                                    | Data efetiva DESC, ID ASC; vínculos ficam sem filtro/ordenação                                              |
| Estoque — Histórico de movimentações | Identificação, Quantidade/valor, Saldo posterior, Datas/justificativa                                                                                        | Data efetiva DESC, ID ASC; células compostas ordenam/filtram a quantidade e a data efetiva, respectivamente |

Clientes, Fornecedores e Dashboard não receberam controles de coluna. Itens históricos de documentos, distribuição de parcelas em formulários, tabelas de revisão/seleção de devolução e grades de alocação preservam a sequência/semântica dos respectivos fluxos; não foram transformados indiscriminadamente em listagens filtráveis. Históricos de documentos corretivos apresentados como cartões/listas não são tabelas de dados abrangidas. Não se afirma cobertura de toda estrutura `<table>` existente no aplicativo.

## Contrato e arquitetura

`shared/table-query.ts` define `TableQuery`, `ColumnFilter` e metadados das colunas. A consulta opcional `tabela` contém uma ordenação (`field`, `direction`) e filtros por campo. Não há strings SQL no contrato. A propriedade é encaminhada pelas APIs tipadas já existentes; nenhum canal novo foi criado.

`electron/services/table-query.ts` valida os objetos e combina predicados parametrizados com expressões SQL de uma allowlist específica por consulta. Campos, direções, opções conhecidas, tipos, comprimentos, datas reais, intervalos e inteiros seguros são validados. Campos do renderer nunca viram identificadores SQL. Texto usa a normalização oficial de nomes e `instr`, sem interpolar o conteúdo. Opções são comparadas como texto de forma explícita, incluindo IDs e Ativo/Inativo. Ordenação de opções utiliza o rótulo apresentado; Marca/Categoria ordenam pelo nome oficial relacionado.

`shared/table-state.ts` mantém somente estado de consulta e conversão exata dos valores digitados. Não calcula saldo, desconto, recebimento, preço histórico ou custo de movimentação. `ColumnHeader` e `TableTools` são componentes Angular compartilhados de apresentação.

## Datas e desempates

Datas são comparadas no SQLite por seus valores ISO oficiais, equivalentes à cronologia, nunca pelo texto DD/MM/AAAA renderizado. O cabeçalho indica a ordem inicial. Clicar alterna crescente/decrescente; Restaurar ordem padrão remove a personalização e volta ao critério oficial indicado na tabela acima.

O desempate é explícito e determinístico. Nos documentos, foi mantido ID DESC; nas parcelas, venda/número/ID; nos novos modos de histórico e reembolsos, ID ASC após a data. A ordenação de leitura não modifica ordem física, relações ou registros no banco.

O padrão novo é ativado pelo modo opcional `tabela`, enviado explicitamente pelas listagens abrangidas, inclusive quando vazio. Chamadores antigos sem essa propriedade preservam o contrato anterior de ordenação. Isso mantém a sequência dos formulários de recebimento/alocação e outros consumidores operacionais; não se impõe uma ordem de tabela a fluxos que não são tabelas. Os testes novos exercitam o modo de tabelas e os testes antigos continuam validando o contrato legado.

## Filtros e composição

- Texto: contém o termo normalizado, incluindo nomes ausentes apresentados como “Não informado”.
- Opções: estados/modalidades/unidades oficiais, referências cadastradas e Ativo/Inativo. Marca/Categoria são obtidas pelas consultas oficiais paginadas, incluindo inativas identificadas como tal; nenhuma referência é criada durante a consulta.
- Datas: intervalo inclusivo; preencher as duas pontas com o mesmo dia equivale a data exata.
- Dinheiro: mínimo/máximo em reais, sem separador de milhar; conversão por dígitos/BigInt para centavos inteiros. Ex.: `189,90` ou `189.90`. Não são aceitos notação científica, arredondamento silencioso ou valores não finitos.
- Quantidade: intervalo de inteiros. No saldo, o mesmo diálogo oferece condição “Sem estoque”, “Abaixo do mínimo” e “No mínimo ou acima”, além do intervalo de estoque mínimo. No histórico, deltas negativos são permitidos porque representam saídas reais.

Os filtros de coluna são combinados por AND entre si e com os filtros gerais atuais. Limpar filtros de colunas preserva filtros gerais e ordenação. Restaurar ordem padrão preserva filtros. Cada coluna pode ser limpa em seu diálogo; chips com nome permitem remover individualmente os filtros mesmo quando não existem resultados. Alterações reiniciam a página em zero.

As classificações visuais de recebimento reutilizam os valores oficiais já existentes: não passam a ser novos estados persistidos. “Recebido” exige recebimento pelo menos igual ao original; recebimento positivo menor permanece parcial, inclusive quando abatimentos liquidaram o restante. Os predicados apenas selecionam linhas; os DTOs continuam produzidos pelos helpers financeiros oficiais.

## Paginação, totais e performance

Filtros e ORDER BY são aplicados antes de LIMIT/OFFSET. As consultas continuam limitadas a até 200 linhas por chamada; a interface mantém 25 e o indicador de próxima página. O Angular não recebe o histórico completo para ordenar localmente. Marca/Categoria carregam apenas seus cadastros de referência, por páginas oficiais de 200, para preencher as opções.

Nos históricos foi acrescentado o modo de consulta por colunas/posição, sem remover o cursor legado. O modo novo exige `tabela` para usar `deslocamento` e rejeita combinação com `aposId`. Chamadores antigos mantêm a sequência por cursor; as telas abrangidas usam data decrescente e paginação por posição. Testes comparam conteúdo oficial e compatibilidade dos dois modos.

O total de estoque continua referente a **todo o resultado filtrado**, não à página. Agora inclui também os filtros de coluna; a legenda explicita os filtros gerais e de colunas em todas as páginas. A soma continua em BigInt para preservar totais agregados acima da precisão de Number. A consulta do custo usa os centavos arredondados apresentados oficialmente nessa tela; custo indisponível permanece NULL, fica ao fim da ordenação e não é convertido em zero. Nenhuma fórmula de custeio de movimentação foi alterada.

Ordenações calculadas/textuais podem exigir varredura e ordenação SQLite. Não foi criado índice/migração nem prometido um benchmark universal. Testes verificam paginação sobre mais de uma página e os ensaios visuais incluem 31 rascunhos adicionais de venda e compra em perfil isolado. Não se introduziu leitura ilimitada do histórico comercial pelo renderer.

## Interface e acessibilidade

Cada cabeçalho aplicável mantém seu rótulo, botão discreto de ordenação, seta e funil. `aria-sort` comunica a ordem, e o nome acessível do funil informa filtro ativo. O menu de preenchimento utiliza um diálogo nativo compacto, com labels, foco, Tab/Shift+Tab, Enter e Escape. A escolha favorece contenção do foco e comportamento consistente sem dependência externa ou posicionamento absoluto de layout.

Os componentes recebem a referência imutável da consulta para atualizar corretamente inclusive elementos persistentes com change detection do Angular. Foco retorna ao controle de origem; ao recarregar a página, o novo cabeçalho recupera o foco sem deslocar a página globalmente.

Colgroups, células, fotos, placeholders, semibold e centralização de Produtos/Estoque foram preservados. Em Vendas, a largura mínima local e proporções foram ajustadas somente para acomodar rótulo/seta/funil sem quebrar “Modalidade”. Tabelas largas continuam com rolagem local; não se oculta informação financeira. Os temas usam tokens atuais e não houve redesign.

## Licenciamento e segurança

O inventário permanece em **112 canais**, sem novo canal ou alteração de classificação. As consultas novas continuam nos canais somente leitura, por registradores oficiais e validação de remetente/frame/aridade. Escritas comerciais não são executadas por filtros nem liberadas por estado Angular.

Os ensaios usam desenvolvimento e confiança efêmera `isolated-test`, com o mecanismo da D.3. O cofre definitivo, chave privada real, emissores reais e licenças habituais do proprietário não foram acessados, copiados, recriados ou provisionados. `build` restaura development conforme a arquitetura existente. A futura distribuição comercial deverá ser provisionada/auditada novamente pelo proprietário; isso não revoga licenças emitidas.

Schema 6, migrações, appId, protocolo, caminhos, emissor/cofre, contrato V1, snapshots, fotografias, planilhas e mecanismos de backup/restauração não foram alterados. As únicas mudanças em serviços comerciais são nos métodos de listagem/consulta.

## Testes, correções encontradas e evidências

Recorte dedicado: `npm.cmd run test:tabelas`. Inclui testes reais SQLite e cenário de interface pelo preload/IPC oficial. Os testes abrangem direções, padrão cronológico, desempates, acentos, moeda numérica, nulos, estoque mínimo/condição, opções reais, composição, limpeza, paginação completa, validação contra campos/direções inválidos e snapshots sem mutação.

A primeira bateria geral encontrou três testes que pressupunham parcelas crescentes. A investigação dos formulários confirmou que não se devia alterar a ordenação de consumidores antigos. A implementação final preserva esse contrato e aplica o padrão novo somente ao modo `tabela`. As asserções originais de `financeiro-consulta.test.cjs` e `recebimentos-ipc.test.cjs` foram mantidas integralmente, inclusive seus valores e posições legadas. Nenhuma regra financeira foi alterada para acomodar testes.

O smoke financeiro passou a identificar a coluna pelo atributo estável `data-column`, preservando a verificação do recebimento parcial e o snapshot sem gravação. Sua verificação de ausência de controles comerciais distingue agora os campos exclusivamente de consulta nos diálogos de coluna. O smoke de recebimentos tinha uma corrida: após clicar na parcela, podia selecionar um link de recebimento da listagem anterior antes de o detalhe abrir. Foi corrigido para aguardar o link no detalhe da parcela exata e afirmar o parâmetro `parcelaId`; nenhuma asserção de recebimento foi removida.

A inspeção real encontrou overflow causado por texto oculto absolutamente posicionado do indicador ativo dentro da tabela rolável. O anúncio foi transferido ao nome acessível do botão, eliminando o elemento que escapava do recorte. Também foram corrigidos atualização dos chips por referência imutável, foco após recarga, quebra do rótulo Modalidade e detalhes do harness de teclado/tema inicial. As falhas intermediárias não são contadas como aprovação.

Uma repetição da bateria geral apresentou `EPERM` ao renomear `issuer-vault.json` em um perfil efêmero de teste da D.3, dentro de `.local-data/test`. O recorte de 46 testes de licenciamento passou na repetição imediata; a bateria geral foi repetida em perfil novo. Não se atribuiu causa definitiva ao bloqueio, não se alterou o emissor e não se acessou o cofre real. O log da falha permanece em `checks/2026-12-03T18-21-54-051Z/04.log`; os resultados finais são relacionados separadamente.

Resultados finais verificáveis, logs e capturas estão em `.cache/table-query/validation-summary.json` e `.cache/table-query/index.html`. A seção de fechamento abaixo deve ser consultada para os comandos efetivamente aprovados.

Capturas por ambiente `local`, `http` e `package`, em viewports 1366×768 e 1920×1080, zoom 100%: Vendas DESC/ASC, modalidade, filtros combinados, Produtos/nome e marca, Estoque/valor, Parcelas/data, Reembolsos, Compras/data, históricos financeiro/estoque, diálogos Claro/Escuro. O harness mede limites/posições de th/td e ausência de overflow global, além de usar teclado real no diálogo. Viewports são controlados no Electron real; não se afirma teste físico em outro monitor/computador.

## Arquivos modificados

Criados: `shared/table-query.ts`, `shared/table-state.ts`, `electron/services/table-query.ts`, `src/app/shared/ui/column-header.ts`, `tests/table-query.test.cjs`, `scripts/table-query-scenario.mjs` e este relatório.

Alterados: contratos `catalogos.ts`, `vendas-ipc.ts`, `compras-ipc.ts`, `estoque-ipc.ts`, `financeiro-ipc.ts`; métodos de consulta em `catalogos.ts`, `vendas.ts`, `compras.ts`, `estoque-consulta.ts`, `financeiro-consulta.ts`; listas TS/HTML de Vendas, Compras, Produtos (pasta técnica `perfumes`), Estoque e Financeiro; detalhes TS/HTML de Estoque e Financeiro; SCSS da listagem de Vendas; harness de backup e cenários `financeiro-scenario.cjs`/`recebimentos-scenario.cjs`, `package.json` e README. Sem dependências ou lockfile novo. Os dois arquivos de testes financeiros existentes citados acima terminaram sem diferenças em relação ao HEAD.

## Limitações e escolhas deliberadas

Sem preferências de tabela persistidas: ao reabrir a página retorna-se ao padrão. Não há múltiplas colunas simultâneas de ordenação personalizada; o campo escolhido tem desempate oficial. Datas usam o calendário nativo. Referências são retratos do cadastro ao abrir Produtos; atualização exige reabrir a tela. Nos históricos de estoque, células compostas usam sua quantidade como eixo de ordenação/filtro; não se recalcula valor do movimento. Campos de ações/vínculos, grades de edição e tabelas fora das oito listagens nomeadas não receberam controles.

Nenhuma data de nascimento, scanner, nova busca de código de barras ou impressão térmica foi implementada. Instalação e provisionamento comercial permanecem fora do escopo.

## Checklist manual do proprietário

1. Conferir o Git e executar `npm.cmd run dev`, reiniciando o main/preload após compilar; usar perfil isolado para ensaios.
2. Em Vendas e Compras, confirmar data mais recente primeiro; clicar em Data e conferir inversão e desempate de datas iguais.
3. Abrir funil Modalidade/Estado/Pessoa, combinar com filtros gerais e faixa monetária; conferir próxima página.
4. Limpar uma coluna pelo chip; limpar somente filtros de colunas; restaurar somente a ordem. Filtros gerais devem permanecer.
5. Em Produtos, testar nome, marca/categoria ativa/inativa, unidade, preço e situação. Conferir fotos, sete colunas e ações.
6. Em Estoque, testar quantidade, mínimo e condição, custo indisponível, custo e saldo. Conferir total sobre todas as páginas e centralização.
7. Em Parcelas/Reembolsos, testar datas, situações, recebimentos parciais e valores; conferir detalhes oficiais sem efetuar movimentação.
8. Abrir histórico de movimentos financeiro e de estoque; inverter data e filtrar antes de mudar de página. Conferir vínculos e ações intactos.
9. Testar teclado no funil, Enter para abrir/aplicar, Tab/Shift+Tab, Escape para cancelar e retorno do foco; testar Claro/Escuro e janelas menores.
10. Executar `npm.cmd run test:tabelas`, `npm.cmd test`, `npm.cmd run test:licenciamento`, `typecheck`, `lint`, `format:check`, `build`, `pack` e `node scripts/verify-package.mjs`.
11. Para ensaio obrigatório isolado: `node scripts/backup-restauracao-smoke.mjs --tabelas --licenciamento-comercial --menarss`; acrescentar `--development` para HTTP ou `--package` para ASAR. Isso cria somente confiança efêmera, sem provisionar comercial.
12. Abrir o índice das evidências e validar. Não usar dados habituais para corrupção/restauração. A distribuição real só será provisionada/auditada pelo proprietário no momento apropriado.

## Fechamento verificável

Rodada final: `.cache/table-query/checks/2026-12-03T18-26-51-402Z/results.json`. Seus 13 comandos terminaram com código zero. As rodadas intermediárias, incluindo falhas corrigidas e o `EPERM` temporário, permanecem nos registros; não foram somadas como aprovações.

| Comando/verificação                                                         | Resultado final                                                                                                                                                    |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm.cmd run typecheck`                                                     | Aprovado                                                                                                                                                           |
| `npm.cmd run lint`                                                          | Aprovado                                                                                                                                                           |
| `npm.cmd run format:check`                                                  | Aprovado                                                                                                                                                           |
| `npm.cmd test`                                                              | 330 testes Node aprovados; cadastro Angular HTTP/local e smoke desktop aprovados                                                                                   |
| `npm.cmd run test:licenciamento`                                            | 46 testes aprovados                                                                                                                                                |
| `npm.cmd run test:tabelas`                                                  | 18 testes aprovados e cenário de interface real aprovado                                                                                                           |
| `npm.cmd run test:ui`                                                       | Suíte completa aprovada: navegação/cadastros/estoque, compras, vendas, financeiro, recebimentos, correções, reembolsos, Dashboard, correções de compras e estornos |
| Build                                                                       | Aprovado, executado pelos scripts gerais, tabelas, UI e pack                                                                                                       |
| Tabelas + proteção obrigatória, Electron local                              | Aprovado                                                                                                                                                           |
| Tabelas + proteção obrigatória, HTTP                                        | Aprovado                                                                                                                                                           |
| `npm.cmd run pack`                                                          | Diretório Windows x64 de desenvolvimento gerado                                                                                                                    |
| `node scripts/verify-package.mjs`                                           | Aprovado: development/preparation, 112 canais, sem emissor/material privado distribuído                                                                            |
| Tabelas + proteção obrigatória, Windows ASAR                                | Aprovado com confiança efêmera isolada                                                                                                                             |
| Auditoria do ASAR `release/licensing-isolated/.../app.asar --isolated-test` | Aprovada: isolated-test/enforced, 112 canais                                                                                                                       |

Os recortes de 18 e 46 estão incluídos nos 330 testes gerais, não representam testes adicionais a somar ao total. Os testes gerais também preservam a validação/restauração de backups schemas 5/6 e o executor oficial da migração 0006.

Em cada ambiente houve 28 capturas, totalizando **84**, em dois tamanhos e com os diálogos nos dois temas. O harness confirmou ordem cronológica dos valores realmente renderizados, ordenação numérica de saldos, igualdade geométrica de th/td dentro de 1 px e ausência de overflow global. As consultas ocorreram antes da ativação nos ensaios obrigatórios; as 31 escritas protegidas foram negadas sem mutação e uma venda oficial foi confirmada após ativação efêmera. Reaberturas, primeira reinicialização após restauração, hash da licença, 13 métodos gerenciais e 16 arquivos Excel/PDF por ambiente foram verificados pelo harness oficial.

A inspeção visual pessoal cobriu capturas representativas de Produtos, Estoque, Financeiro/histórico, Vendas e diálogos Claro/Escuro, incluindo HTTP e ASAR. A aprovação estética e operacional do proprietário continua pendente. Não se afirma auditoria WCAG completa, teste físico em outro computador ou homologação separada de Windows 11.

`validation-summary.json` relaciona os arquivos alterados, resultados, linhas renderizadas, medições e hashes de **74 arquivos preservados byte a byte** contra `fdbb0ea`, incluindo infraestrutura/migrações, custeio, serviços comerciais centrais, IPC/preload/main, licenciamento, emissor, backup, ativos e os testes financeiros originais. HEAD permanece o mesmo. O cofre real não foi acessado; não houve provisionamento comercial, commit, push ou instalador. README e este checklist foram atualizados para validação manual da E.1.
