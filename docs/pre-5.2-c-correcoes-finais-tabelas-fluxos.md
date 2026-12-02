# Pré-5.2 C — Correções Finais de Tabelas e Fluxos Operacionais

## Estado: implementação e verificação técnica concluídas; aguardando validação manual

A identidade visual, paleta, tipografia e temas estão aprovados pelo proprietário
e não serão reconstruídos. HEAD `3799365`. AGENTS, README, Git e o código dos
componentes afetados foram consultados. Todo o trabalho local anterior permanece
preservado. Não houve commit, push, reset, descarte ou operação sobre dados reais.

As referências foram disponibilizadas em `referencias-visuais/`: o modelo `00`
e as 12 capturas marcadas foram inspecionados visualmente. Este documento foi
retomado a partir do diagnóstico anterior. A implementação preserva a identidade
aprovada; não é um novo redesign. A aprovação final depende dos resultados reais
registrados nas seções de testes e evidências, não apenas das alterações de código.

## Causas identificadas no código

- `_primitives.scss` alinha `th`/`td` à esquerda e no topo; `.numeric` alinha as
  células numéricas à direita, mas vários cabeçalhos correspondentes não possuem
  a mesma classificação. Isso explica o desencontro entre rótulo e conteúdo.
- `dashboard.scss` e `chart.scss` possuem regras genéricas de alinhamento à direita
  em `td`, enquanto os cabeçalhos permanecem à esquerda. Quantidades e dinheiro
  precisam de políticas distintas, aplicadas à coluna inteira.
- A largura mínima genérica de 100px por célula e o layout automático não definem
  proporções específicas para texto, quantidade, estado e ações. `_catalog.scss`
  reserva 30% à primeira coluna, mas não estabelece um contrato completo de colunas.
- Não foi identificada, nos estilos consultados, conversão das linhas `tr` em
  flex. Não se deve atribuir a causa a esse padrão sem evidência.
- Links contextuais usam mínimo de 32px; `mnr-button` usa 44px. O cartão
  `document-heading` ainda acrescenta padding próprio. Misturá-los na mesma linha
  não assegura altura nem alinhamento equivalentes.
- `.stack` distribui as ações do documento em linhas separadas. `.row` operacional
  usa alinhamento ao final. São necessárias primitivas compartilhadas próprias
  para cabeçalho de detalhe, ações do documento e finalização de formulário.
- Labels operacionais usam Grid. Checkboxes inseridos no mesmo label ficam acima
  do texto em alguns fluxos. Precisam de apresentação horizontal específica.
- A tabela de devolução combina cabeçalhos sem quebra, campos com mínimo de 148px
  e labels repetidos, sem definição explícita de colunas e alinhamento central.
- O harness atual mede painéis/grids e overflow, mas não mede os limites de cada
  coluna nem a borda do conteúdo monetário. Será ampliado, sem retirar asserções.

O diagnóstico de código foi confirmado pela reprodução no renderer, por capturas
e por medições das colunas; os resultados constam abaixo.

## Rastreabilidade das 12 imagens

| Imagem | Requisito / diagnóstico de código                                           | Componentes                                  | Correção aplicada                                                                       | Evidência / resultado                                                                                                        |
| ------ | --------------------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1      | Rankings com `td` à direita e cabeçalhos à esquerda                         | Dashboard, chart, primitives                 | Colunas semânticas; quantidade central e dinheiro à direita nos dois lados              | Implementado e verificado; [comparar 1](../.cache/correcoes-operacionais/index.html#caso-01)                                 |
| 2      | Marca/Categoria empilhadas; preço e ações com políticas distintas           | Produtos, catalog                            | Separar as colunas; semibold; ações centralizadas; larguras proporcionais               | Implementado e verificado; [comparar 2](../.cache/correcoes-operacionais/index.html#caso-02)                                 |
| 3      | Quantidade/badge, custo, saldo e ação sem política por coluna               | Estoque, catalog                             | Coordenar alinhamentos e conteúdo sem alterar cálculos                                  | Implementado e verificado; [comparar 3](../.cache/correcoes-operacionais/index.html#caso-03)                                 |
| 4      | Datas, estados e modalidade não possuem alinhamento contextual comum        | Vendas/lista                                 | Colunas centrais/semibold e total à direita; auditar tabelas internas                   | Implementado e verificado; [comparar 4](../.cache/correcoes-operacionais/index.html#caso-04)                                 |
| 5      | Status parcial aparece junto do vencimento; links têm larguras intrínsecas  | Financeiro/lista, apresentação compartilhada | Links de mesma largura; separar facetas oficiais de vencimento e recebimento            | Implementado e verificado; [comparar 5](../.cache/correcoes-operacionais/index.html#caso-05)                                 |
| 6      | Cabeçalhos e totais da compra usam políticas diferentes                     | Compras/lista e detalhes                     | Colunas consistentes; data/estado centralizados; fornecedor à esquerda                  | Implementado e verificado; [comparar 6](../.cache/correcoes-operacionais/index.html#caso-06)                                 |
| 7      | Botão 44px e cartão com padding; ações em filhos de Grid                    | Vendas/editor, layout                        | Cabeçalho compartilhado e toolbar horizontal com wrap                                   | Implementado e verificado; [comparar 7](../.cache/correcoes-operacionais/index.html#caso-07)                                 |
| 8      | Reembolso usa o mesmo filtro com botão alinhado à direita e span            | Financeiro/lista e SCSS                      | Área de ações inferior à esquerda; colunas e valores coerentes                          | Implementado e verificado; [comparar 8](../.cache/correcoes-operacionais/index.html#caso-08)                                 |
| 9      | Justificativa e ações são elementos independentes do editor Grid            | Pessoas/editor, cadastro-editor              | Finalização em Grid: justificativa à esquerda e ações verticais à direita               | Implementado e verificado; [comparar 9](../.cache/correcoes-operacionais/index.html#caso-09)                                 |
| 10     | Label de seleção contém texto repetido e checkbox; campos têm mínimos fixos | Vendas/correcao                              | Colunas explícitas, checkbox com nome acessível e controles proporcionais               | Implementado e verificado; [comparar 10](../.cache/correcoes-operacionais/index.html#caso-10)                                |
| 11     | Pagamentos precedem modalidade e sempre aparecem; transições limpam estado  | Vendas/editor TS/HTML                        | Modalidade primeiro; entrada condicional; transições explícitas e seguras               | Implementado e verificado; [comparar 11](../.cache/correcoes-operacionais/index.html#caso-11)                                |
| 12     | Cartão não usa foto; remoção no final; motivo exigido pelo domínio          | Vendas/editor, Photo, FotosService           | Reutilizar foto oficial por produtoId; reorganizar campos; preservar motivo obrigatório | Implementado e verificado; [comparar 12](../.cache/correcoes-operacionais/index.html#caso-12); motivo obrigatório preservado |

## Pagamentos: compatibilidade e cuidados

Antes da correção, `VendaEditor.changeMode()` limpava pagamentos e parcelas imediatamente;
`changeEntry(false)` também limpava pagamentos. Uma simples ocultação dos controles seria
insuficiente e poderia esconder dados financeiros ou descartar preenchimento sem
aviso. A implementação solicita confirmação quando há dados afetados
e permite cancelar mantendo o estado anterior. Ativar a entrada não pode gravar
nenhum pagamento. Revisão, fingerprint, versão e confirmação oficiais permanecem.

A consulta de formas usa paginação oficial de 25 opções, com busca separada e
"Mais formas". Retirar o campo de busca não autoriza limitar a seleção às primeiras
25 formas: o select agora carrega as demais páginas oficiais, sem SQL ou IPC novo.

## Situação da parcela e recebimento

`ParcelaConsulta` já contém `status`, `recebimentoParcial`, valores original,
recebido líquido alocado, abatimentos, saldo e vencimento. A consulta retorna
`dataReferencia`. O backend calcula a situação em `electron/domain/correcoes.ts`.

É possível separar as facetas na apresentação sem persistir estado novo, mas
`QUITADO` não comprova recebimento integral em dinheiro: pode resultar de
abatimento/devolução. A classificação não poderá chamar toda parcela quitada de
"Recebida", nem mostrar "A receber" como se houvesse saldo quando este é zero.
Esses casos receberam rótulos/explicações fiéis aos valores oficiais e testes
com abatimentos e estornos. Não são recalculados saldos financeiros no renderer.

## Fotografia no item de venda

O item já possui `produtoId`. `mnr-photo` e `FotosService.obter(produtoId,
'miniatura')` já utilizam o preload tipado e exibem placeholder quando não há
fotografia. Esse caminho permite reutilização no cartão sem ampliar o contrato
de seleção de produtos, criar URLs externas ou fornecer filesystem ao Angular.
O pipeline e os objetos imutáveis de fotografias não precisam mudar.

## Motivo abaixo do custo: incompatibilidade confirmada

O campo **não é apenas opcional de interface**:

- `electron/services/vendas.ts`: a revisão rejeita o item abaixo do custo sem
  motivo com `BELOW_COST`.
- `electron/services/comercial.ts`: a confirmação revalida o custo e exige motivo
  por item, inclusive após desconto/rateio.
- `electron/services/comercial-reconciliation.ts`: considera inconsistente item
  de venda confirmado abaixo do custo com motivo nulo.
- `0003-comercial.ts`: o trigger de confirmação exige motivo nessa situação.
- `tests/comercial.test.cjs` e `tests/vendas-ipc.test.cjs`: há asserções explícitas
  de `BELOW_COST`, rollback e confirmação com justificativa.

O motivo integra o item comercial preservado no documento histórico. Retirar
somente o campo bloquearia vendas elegíveis à regra. Não será preenchido motivo
fictício, reaproveitada justificativa genérica como bypass ou desativado o trigger.

Permitir venda abaixo do custo sem justificativa exigiria autorização específica
para alterar a política comercial, suas validações e reconciliação; o trigger
vigente precisaria de avaliação/migração incremental segura. Não basta alterar
somente o contrato ou o Angular. As migrações históricas não serão modificadas.
Até eventual autorização separada, o campo e a proteção permanecem.

## Implementação efetiva

- As 20 tabelas de apresentação receberam papéis de coluna compartilhados entre
  cabeçalho e células: texto, quantidade, centro, dinheiro e ações. Continuam
  tabelas HTML nativas; nenhuma linha foi convertida em Flex. A largura pertence
  à coluna e o alinhamento vertical é central. Quantidades não herdam mais a
  política de dinheiro. Cabeçalhos monetários também se alinham à direita.
- Dashboard: rankings e tabelas alternativas usam a mesma política; removidas
  regras locais que alinhavam todo td à direita independentemente do cabeçalho.
- Produtos: Marca e Categoria são colunas próprias, semibold; miniatura, SKU,
  código de barras, unidade, preço, situação e comandos permanecem disponíveis.
- Estoque: quantidade/mínimo e badge agrupados, custo médio e saldo à direita,
  botão centralizado. O cálculo e a abrangência do valor de estoque não mudaram.
- Vendas/Compras: data, situação e modalidade centrais; cliente/fornecedor à
  esquerda com peso 600; total oficial à direita. Incluídos detalhes, históricos,
  correções e tabelas de documentos vinculados.
- Financeiro: links de Parcela/Venda têm largura comum. Situação de vencimento
  e Recebimento ocupam colunas distintas. A faceta de recebimento é função pura
  sobre valores oficiais. Parcela quitada por abatimento não é apresentada como
  dinheiro recebido: há rótulo Sem recebimento ou Parcialmente recebido, com
  explicação. O indicador parcial usa azul e ícone informativo acessível.
- Cabeçalhos: toolbar compartilhada, retornos de 44px e cartão de documento com
  mesma altura em linha ampla; operações da venda ficam lado a lado e quebram
  naturalmente quando necessário. Cancelamento mantém aparência de perigo.
- Reembolsos: botão Consultar financeiro no rodapé esquerdo dos filtros.
- Clientes/Fornecedores: rodapé Grid com justificativa à esquerda e três ações
  verticais à direita; mesma altura/largura, distribuição entre topo e base,
  adaptação para coluna única em janela menor e inativação diferenciada.
- Devoluções: checkbox sem texto visual redundante, nome acessível descritivo,
  cabeçalho Devolver, quantidades proporcionais e alinhadas. Labels de quantidade
  continuam associados aos inputs, mas são visualmente ocultos quando o cabeçalho
  já informa a finalidade. Isso também foi aplicado à devolução de compra.
- Pagamentos: modalidade no início; grupo à vista ou entrada condicional;
  checkbox inline Registrar entrada inicial. Parcelas continuam disponíveis sem
  entrada. Busca textual removida; carregamento paginado percorre todas as formas
  ativas. Trocar modalidade ou remover entrada com dados exige confirmação;
  cancelar preserva preenchimento e confirmar descarta somente os dados descritos.
  Nenhuma ativação de checkbox grava pagamento ou confirma venda.
- Itens da venda: foto/placeholder oficial no lado direito, miniatura de 112px
  somente nesse contexto, remoção no topo e campos em grade responsiva. Arquivos
  antigos e pipeline de imagens não foram alterados. Motivo abaixo do custo
  preservado integralmente, conforme a restrição expressa do proprietário.

## Auditoria geométrica e cenários

O harness mede x/largura de cada th/td, identidade do papel da coluna,
alinhamento, borda direita real do texto monetário com Range, retângulos e centros
de badges/controles, centralização vertical e invasão de células adjacentes.
Mantém as verificações anteriores de overflow, foco, labels, contraste/tipografia
e acessibilidade dos controles. Não foram removidas asserções comerciais.

O recorte específico adiciona somente em perfis isolados: nomes e classificações
longos, preços elevados, mais de 25 produtos ativos, inativos, fotografia sintética,
ausência de fotografia, clientes/fornecedores e 28 formas extras. As gravações de
fixture usam serviços oficiais, antes do snapshot comparado na restauração.
O formulário de venda inspecionado não é confirmado; os cenários existentes de
Vendas exercitam a confirmação real à vista, a prazo com e sem entrada.

Resoluções: 1920×1080, 1600×900, 1366×768, 1280×720, 1024×768, 1000×700,
800×600 e 640×480; zoom 100%, 125%, 150% e 200%. Os dois temas compartilham
o mesmo HTML e preferência existente. Tabelas extensas mantêm rolagem local.

## Falhas encontradas durante a validação

1. A primeira versão da medição usou escape incorreto de expressão regular em
   string JavaScript, produzindo IndexSizeError. Corrigida a medição com índices
   de trimStart/trimEnd; o log original foi preservado.
2. Rótulos ocultos da devolução produziam overflow global em zoom 200%. A causa
   era o containing block dos elementos absolutos; os hosts dos campos e do
   checkbox agora estabelecem posicionamento relativo. Não se ocultou overflow
   para mascarar o problema nem se retiraram nomes acessíveis.
3. O primeiro cenário de item procurava no seletor um produto inativo da fixture
   histórica. O backend corretamente não o oferecia. O cenário foi corrigido
   para selecionar mercadoria ativa, sem reativar o produto histórico.
4. A medição vertical detectou label visível deslocando o input da devolução de
   compra. Aplicado o mesmo padrão acessível da devolução de venda; assert mantido.
5. A inspeção do PNG de Produtos encontrou identificação comprimida após separar
   Marca/Categoria. A grade de foto/nome agora reserva largura mínima de leitura;
   ações não quebram entre si e a tabela usa rolagem local quando necessário.
   A auditoria também verifica a largura útil da identificação, além de overflow.
6. Um timeout intermitente de Page.captureScreenshot interrompeu uma tentativa.
   A captura real passou para webContents.capturePage, como no harness de
   exportações, sem retirar verificações. A primeira adaptação usou o avaliador
   síncrono para uma Promise e foi corrigida para avaliação assíncrona; esse erro
   de instrumentação também está preservado nos logs.
7. O teste de Pessoas ainda procurava `form .row`, removido pelo novo rodapé.
   Atualizado para `.person-editor-actions` e rolagem somente do main, mantendo
   teclado, salvamento, inativação, perda de resposta, vínculo histórico e capturas.
   O teste financeiro agora verifica Vencida e Parcialmente recebido em células
   distintas, inclusive ícone acessível, em vez do texto antigo concatenado.

8. A inspeção dos rankings identificou SKU colado ao nome do produto. O SKU agora
   ocupa linha própria; os testes do Dashboard e da conferência pós-restauração
   foram atualizados para o rótulo explícito, preservando a comparação exata de
   nomes, códigos, quantidades e valores oficiais. As tentativas anteriores que
   esperavam texto concatenado permaneceram registradas como falha.
9. A captura do recorte Dashboard sofreu timeout de renderer em segundo plano.
   O harness passou a capturar pela janela Electron verificada, com foco e sem
   throttling apenas no ensaio. Um erro inicial ao serializar o módulo Electron
   pelo inspector também foi corrigido; não há hooks novos no aplicativo.
10. A primeira captura de reembolsos usava o filtro padrão de obrigações ativas
    e não exercitava linhas. A evidência final usa Todas e mostra obrigação
    histórica anulada, pagamentos/estornos e cliente inativo, sem criar estados
    fictícios. Os testes financeiros específicos exercitam obrigações ativas.

As tentativas com falha não são aprovação. Logs ficam nas pastas
`.cache/backup-auto-checks-*`, preservadas por execução.

## Testes e evidências

Resultados reais finais, sem contar tentativas interrompidas como aprovação.

| Comando                                                                                                                                                                 | Saída | Duração | Evidência                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------- | ------------------------------------------------------------------- |
| `npm.cmd run test:ui`                                                                                                                                                   | 0     | 222.4s  | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/01.log) |
| `npm.cmd test`                                                                                                                                                          | 0     | 206.2s  | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/02.log) |
| `npm.cmd run test:catalogo-generalista`                                                                                                                                 | 0     | 144.4s  | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/03.log) |
| `npm.cmd run test:fotos-internet`                                                                                                                                       | 0     | 86.0s   | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/04.log) |
| `npm.cmd run test:planilhas-catalogo`                                                                                                                                   | 0     | 95.2s   | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/05.log) |
| `npm.cmd run test:backup-restauracao`                                                                                                                                   | 0     | 256.6s  | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/06.log) |
| `npm.cmd run test:relatorios`                                                                                                                                           | 0     | 20.5s   | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/07.log) |
| `npm.cmd run test:exportacoes`                                                                                                                                          | 0     | 87.7s   | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/08.log) |
| `npm.cmd run test:consolidacao-estoque`                                                                                                                                 | 0     | 187.6s  | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/09.log) |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --correcoes-operacionais --development`                                    | 0     | 208.4s  | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/10.log) |
| `npm.cmd run pack`                                                                                                                                                      | 0     | 75.8s   | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/11.log) |
| `node scripts/verify-package.mjs`                                                                                                                                       | 0     | 0.3s    | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/12.log) |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --correcoes-operacionais --package`                                        | 0     | 202.5s  | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/13.log) |
| `npm.cmd run test:correcoes-operacionais`                                                                                                                               | 0     | 222.1s  | [log](../.cache/backup-auto-checks-2026-11-28T19-04-45-797Z/14.log) |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --correcoes-operacionais --visual-page=dashboard,reembolsos`               | 0     | 79.1s   | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/01.log) |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --correcoes-operacionais --visual-page=dashboard,reembolsos --development` | 0     | 87.0s   | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/02.log) |
| `npm.cmd run pack`                                                                                                                                                      | 0     | 78.7s   | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/03.log) |
| `node scripts/verify-package.mjs`                                                                                                                                       | 0     | 0.6s    | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/04.log) |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --correcoes-operacionais --visual-page=dashboard,reembolsos --package`     | 0     | 83.3s   | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/05.log) |
| `node scripts/ui-smoke.mjs`                                                                                                                                             | 0     | 81.0s   | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/06.log) |
| `node scripts/correcoes-ui-smoke.mjs`                                                                                                                                   | 0     | 13.3s   | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/07.log) |
| `node scripts/reembolsos-ui-smoke.mjs`                                                                                                                                  | 0     | 16.4s   | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/08.log) |
| `node scripts/correcoes-compras-smoke.mjs`                                                                                                                              | 0     | 12.0s   | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/09.log) |
| `npm.cmd run typecheck`                                                                                                                                                 | 0     | 5.9s    | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/10.log) |
| `npm.cmd run lint`                                                                                                                                                      | 0     | 10.9s   | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/11.log) |
| `npm.cmd run format:check`                                                                                                                                              | 0     | 17.0s   | [log](../.cache/backup-auto-checks-2026-11-28T21-15-14-144Z/12.log) |
| `npm.cmd run test:dashboard`                                                                                                                                            | 0     | 22.1s   | [log](../.cache/backup-auto-checks-2026-11-28T21-23-22-476Z/01.log) |

O npm test aprovou **264 testes gerais**, integração cadastral e smoke desktop.
O test:ui aprovou os dez fluxos existentes; os recortes afetados foram repetidos
após os ajustes finais. Exportações: 40 arquivos e outros 156 na consolidação
de estoque validados por leitores independentes, incluindo reabertura.

Foram aprovados **5.184 layouts**: 27 páginas × 8 resoluções × 4 zooms ×
2 temas × 3 ambientes. Isso é contagem de verificações de layout, não de PNGs.
Após o último ajuste localizado do SKU do Dashboard, foram repetidas 64 condições
por tema/ambiente (Dashboard e reembolsos), totalizando 384 verificações, além dos
fluxos operacionais e da restauração. Os 800 registros não afetados de cada matriz
foram preservados; os JSONs identificam a atualização, sem contar isso como uma
nova execução completa das 864 condições.
As capturas representativas e a geometria completa em 1366×768 a 100%/125%
ficam nos JSONs/PNGs. Também foram testados itens preenchidos em 1366/125%
e 640/100%,125%,200%, além de vazios, paginação e produtos inativos.

Electron local, HTTP e Windows x64 ASAR concluíram o ciclo real de backup,
alteração, restauração, **primeira reinicialização automática**, segunda abertura
e nova operação. O recorte de recuperação também aprovou interrupções e o
relaunch em desenvolvimento supervisionado. Backups legítimos dos schemas5/6
continuaram recuperáveis pelos fluxos oficiais. Não houve alteração do formato,
política de três dias, journals, schema, migrações nem dados comerciais reais.

Índice: [comparações das 12 capturas](../.cache/correcoes-operacionais/index.html).
Resumo: [matrizes e comandos](../.cache/correcoes-operacionais/validation-summary.json).
Inspeção pessoal: [arquivos e hashes](../.cache/correcoes-operacionais/inspected.json),
39 imagens efetivamente abertas. Os testes não substituem a
avaliação humana de aparência e ergonomia. Não é declaração de conformidade WCAG.

## Arquivos desta correção

O baseline das alterações locais anteriores foi preservado em
`.cache/correcoes-operacionais/source-before` e no patch/status inicial.
A lista abaixo compara o código com esse baseline, não atribui a esta correção
todo o trabalho visual anterior ainda não commitado.

- `src/app/features/compras/correcao.html`
- `src/app/features/compras/editor.html`
- `src/app/features/compras/lista.html`
- `src/app/features/dashboard/chart.scss`
- `src/app/features/dashboard/chart.ts`
- `src/app/features/dashboard/dashboard.html`
- `src/app/features/dashboard/dashboard.scss`
- `src/app/features/estoque/detalhe.html`
- `src/app/features/estoque/estoque.html`
- `src/app/features/financeiro/detalhe.html`
- `src/app/features/financeiro/financeiro.scss`
- `src/app/features/financeiro/lista.html`
- `src/app/features/financeiro/lista.ts`
- `src/app/features/financeiro/operacao.html`
- `src/app/features/financeiro/receber.html`
- `src/app/features/perfumes/editor.html`
- `src/app/features/perfumes/perfumes.html`
- `src/app/features/perfumes/photo.ts`
- `src/app/features/perfumes/planilhas.ts`
- `src/app/features/pessoas/editor.html`
- `src/app/features/pessoas/pessoas.html`
- `src/app/features/settings/backup.html`
- `src/app/features/vendas/correcao.html`
- `src/app/features/vendas/correcao.scss`
- `src/app/features/vendas/editor.html`
- `src/app/features/vendas/editor.ts`
- `src/app/features/vendas/lista.html`
- `src/app/features/vendas/vendas.scss`
- `src/app/shared/ui/button.scss`
- `src/app/shared/ui/field.html`
- `src/app/shared/ui/field.scss`
- `src/app/shared/ui/field.ts`
- `src/app/shared/ui/receipt-presentation.ts`
- `src/styles/_catalog.scss`
- `src/styles/_layout.scss`
- `src/styles/_primitives.scss`

Scripts aprimorados: backup-restauracao-smoke.mjs, visual-scenario.mjs,
redesign-geometry.mjs, theme-scenario.mjs, vendas-scenario.cjs, financeiro-scenario.cjs
, pessoas-ui.cjs, dashboard-scenario.cjs, dashboard-smoke.mjs e
consolidacao-gerencial-scenario.mjs. Novos: operational-visual-scenario.mjs e
operational-visual-index.mjs. Novo teste: tests/receipt-presentation.test.cjs.
README.md, package.json (apenas script de teste) e este relatório foram atualizados.
Não foram adicionadas dependências; lockfile, electron, shared e migrações intactos.

## Checklist manual do proprietário

Para abrir uma sessão interativa exclusiva pelo terminal PowerShell do VS Code:

```powershell
$env:MNR_UI_TEST_RUN='ui-operacional-manual-'+(Get-Date -Format yyyyMMddHHmmss)
npm.cmd run dev
```

Depois de fechar o desenvolvimento, remova somente a variável da sessão:

```powershell
Remove-Item Env:MNR_UI_TEST_RUN
```

Para localizar o backup sintético do último recorte local, consulte:

```powershell
$ensaioOperacional=Get-Content .cache/planilhas-catalogo-local-smoke.json -Raw | ConvertFrom-Json
$ensaioOperacional.archive
```

Esse arquivo pode ser escolhido pela interface de restauração **somente no perfil
de ensaio exclusivo** para preparar dados preenchidos. Não substitua a base habitual
com fixtures. O fluxo mantém inspeção, proteção anterior e confirmação explícita.

1. Executar `npm.cmd run test:correcoes-operacionais` no terminal do VS Code.
   O recorte cria perfis isolados, dados sintéticos e evidências; não usa base habitual.
2. Abrir o índice HTML e comparar os 12 cenários com as marcações originais.
3. Conferir Produto/Marca/Categoria, valores, situação e ações com e sem foto,
   nomes longos, produtos ativos/inativos e segunda página do catálogo.
4. Conferir rankings do Dashboard, estoque, vendas, compras e históricos; valores
   à direita, quantidades/datas/situações nas respectivas colunas.
5. Conferir Financeiro com vencimento/recebimento parcial separados e parcelas
   liquidadas por abatimentos sem indicação enganosa de dinheiro recebido.
6. Conferir cabeçalho de documento, retorno e três operações lado a lado.
7. Editar cliente e fornecedor; observar justificativa e coluna de ações. Cancelar
   quando não quiser salvar; não inativar registros habituais como ensaio.
8. Em perfil isolado, selecionar item de devolução por checkbox e teclado,
   preencher quantidades elegíveis e percorrer revisão/confirmar/cancelar.
9. Testar venda à vista, a prazo sem entrada e com entrada. Preencher pagamento,
   mudar modalidade ou desmarcar entrada, cancelar a confirmação e conferir que
   os valores continuam; confirmar descarte somente quando desejado.
10. Conferir miniatura/placeholder, remover segundo item e manter o primeiro.
    A justificativa abaixo do custo continua exigida nos casos oficiais.
11. Repetir em Claro/Escuro, 1366×768 a 100%/125% e janela 640×480; rolar tabelas
    localmente para alcançar todas as informações, sem cortar ações.
12. Usar exclusivamente os smokes isolados para restauração/ASAR, conferindo a
    primeira reabertura automática. Nunca testar corrupção na base habitual.

## Limites e pendências

- Remover a exigência de justificativa abaixo do custo permanece fora do escopo:
  necessita autorização específica de regra comercial. Não existe bypass.
- Validação humana da aparência, redação e ergonomia permanece com o proprietário.
- O host testado é Windows10 x64. Windows11 e instalação NSIS não foram homologados
  nesta etapa. O ASAR foi executado; nenhum instalador foi criado.
- Licenciamento, instalador e novas funcionalidades não foram iniciados.
- Não houve commit, push, reset, descarte de trabalho nem alteração de dados reais.
