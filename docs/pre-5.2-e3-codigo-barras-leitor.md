# Pré-5.2 E.3 — Busca flexível e leitor de código de barras

## Diagnóstico e escopo

Implementação autorizada pelo proprietário, sem commit, push, instalador ou
impressão térmica. HEAD inicial: `2a2200ee488b2efd62c8450939b9be894cba1da2`.
O Git iniciou limpo, sem diff. A E.2 e o ajuste da máscara já estavam consolidados
nesse HEAD. Schema SQLite **7**, com migrações oficiais 0001–0007.

Refinamento autorizado em **05/12/2026**, ainda no mesmo HEAD e antes do commit:
a E.3 anterior estava presente como alterações não commitadas. Foram revisados
o diff e os arquivos atuais, formulário de criação/edição de Compra, fronteira
tipada de Compras, validadores, confirmação, rateios, estoque/CMPM, pagamentos,
idempotência e proteção D.3. Nenhuma migração ou dependência foi adicionada.

Foram lidos `AGENTS.md`, `README.md`, os relatórios E.1, E.2 e D.3 e a documentação
do fluxo oficial de Vendas (4E.1). Foram inspecionados catálogo, consulta de
estoque, editor de venda, contratos/preload, handlers, validação, registrador
protegido e infraestrutura de ensaios/empacotamento.

O catálogo guarda código de barras em TEXT anulável, com até 128 caracteres e
unicidade, inclusive para produtos inativos. Não limita o catálogo a EAN-13.
Produtos e Estoque já pesquisavam nome/SKU e código exato. A busca ocorre no
SQLite, antes do LIMIT/OFFSET. Os filtros e a ordenação E.1 também são aplicados
no serviço. O editor tinha seleção manual paginada, preenchimento local e
salvamento, revisão e confirmação explícitos. O total oficial dependia do
rascunho salvo. Produtos/Estoque possuem formulários de pesquisa; o editor da
venda não possui submissão HTML implícita.

Em **05/12/2026 o proprietário informou ter homologado o leitor USB HID real do
cliente nas telas Produtos, Estoque e Nova Venda, com todas as funcionalidades
da checklist aprovadas**. Essa homologação é atribuída ao relato do proprietário;
não foi executada pelo agente. O código físico informado é `7908227230978`.
Os novos ensaios automatizados usam teclado no Chromium/Electron. **Nova Compra
ainda requer homologação física pelo proprietário**.

## Busca oficial e prioridade

`electron/services/barcode-search.ts` centraliza o predicado e a prioridade para
catálogo e estoque. Os valores são parametrizados e os nomes de coluna vêm de
duas constantes permitidas. Não há concatenação de entrada do usuário no SQL.

| Entrada                                   | Comportamento                                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------------ |
| Código exato                              | Igualdade literal, inclusive alfanuméricos e zeros à esquerda                  |
| Trecho só numérico, 4–128 caracteres      | Contém o trecho em qualquer posição do código                                  |
| Nome/SKU                                  | Mantém busca normalizada, inclusive termos curtos                              |
| Trecho numérico com menos de 4 caracteres | Não amplia para substring de código; nome/SKU e código exato continuam válidos |

A ordem é código exato, sufixo, outros trechos e demais correspondências de
nome/SKU. Dentro de cada grupo, vale a ordenação E.1 escolhida, com seu desempate
estável. A prioridade não remove resultados. Filtros gerais e de coluna se
combinam antes da paginação. Não há JOIN que multiplique produtos. O valor total
filtrado de Estoque continua cobrindo todas as páginas.

O parâmetro tipado `codigoBarrasExato` foi acrescentado à consulta existente de
Produtos/Estoque, com validação no processo principal. Nome, SKU ou trecho não
satisfazem esse parâmetro. O índice único existente atende a igualdade; não foi
criada migração. Busca parcial exige varredura de texto; não foi introduzido
índice de substring ou promessa de tempo constante. A listagem continua limitada
a até 200 registros por chamada, com paginação, e a interface usa páginas de 25.

## Integração nas quatro telas e Enter

Produtos e Estoque usam o rótulo “Nome, SKU ou código de barras | Leitor USB:
Enter • Trechos: 4+ dígitos”. Venda e Compra usam “Ler código de barras ou
pesquisar produto | Leitor USB: Enter • Busca parcial: seleção manual”. O título
mantém sua hierarquia e a orientação fica discreta, inline, sem parágrafo abaixo.
A opção `inlineHint` de `mnr-field` só afeta campos que a utilizam. SCSS opt-in
compartilhado aplica tipografia e quebra controlada, sem novos estilos globais.
Os controles mantêm altura e alinhamento inferior, inclusive se o rótulo quebrar
em largura reduzida. As linhas de leitura reservam mais espaço ao campo principal;
o filtro de situação de Estoque mantém largura suficiente para suas opções.

Em Produtos e Estoque, o próprio campo de pesquisa aceita teclado, colagem e
leitor HID. Enter impede a ação padrão e a propagação, executa a consulta na
primeira página e seleciona o texto para a próxima leitura. Os filtros E.1 e as
ações de editar/consultar/ajustar continuam no fluxo existente. Nenhum movimento
de estoque é disparado pela pesquisa.

Na Nova Venda foi adaptado o campo existente, rotulado **Ler código de barras ou
pesquisar produto**, com orientação discreta. Não há captura global de teclas,
detecção por velocidade, driver, acesso USB ou dependência nova. Enter é tratado
somente nesse campo, com foco ativo. Repetição automática da tecla, composição
de texto e modificadores não enfileiram leituras. Diálogos, operações pendentes,
vendas não editáveis e estados de erro impedem a inclusão.

Código com mais de quatro caracteres só inclui automaticamente quando há uma
única correspondência literal do código completo. A consulta usa limite 2 e
independe da página carregada no seletor. Códigos de até quatro caracteres,
trechos, nome/SKU e ambiguidades ficam para seleção explícita. Não se presume
EAN-13 nem se converte código em número.

O código é capturado no Enter e o campo é limpo imediatamente para a próxima
leitura. Uma fila FIFO serializa as consultas e a atualização dos itens. Códigos
iguais não são deduplicados: três leituras completas representam três unidades.
A fila comporta 100 entradas, contando a ativa. Se lotar, avisa e conserva a
entrada recusada no campo, para reenvio explícito. Falha de uma leitura não
descarta as seguintes. Há contagem de falhas e histórico das últimas 20
ocorrências, com limpeza explícita.

Enquanto existem leituras pendentes, salvar, revisar, confirmar, descartar,
recarregar e sair aguardam. A edição normal pode continuar; se o preenchimento
mudar durante uma consulta, a inclusão reconcilia o candidato com o estado atual
(até três tentativas) ou informa a necessidade de nova leitura. Respostas
assíncronas não roubam o foco de outro campo. Se o foco permanecer no leitor,
continua disponível após a inclusão.

## Regras comerciais, total e licença

Um novo item usa o mesmo construtor local e montagem de rascunho da seleção
manual. Segunda leitura incrementa a linha existente, preservando preço,
desconto e justificativa. Produto inativo, quantidade inválida, limite de
quantidade, saldo insuficiente e candidato comercial inválido são recusados.
Produto inexistente informa “Produto não encontrado para este código.” sem
alterar os itens. Produto sem código continua selecionável manualmente.

Para exibir o total sem salvar automaticamente, foi criada a consulta tipada
`vendas:prever-rascunho`. Ela reutiliza a normalização oficial e o cálculo de
valores extraído do salvamento, sem mudar a aritmética, rateio ou arredondamento.
Executa somente leitura em transação; não cria documento, item, operação,
auditoria ou movimento. O teste com `PRAGMA query_only=ON` comprova ausência de
escrita, e os valores são comparados ao salvamento oficial.

O novo canal é registrado pelo mecanismo protegido existente, valida remetente,
aridade, campos e argumentos, e está classificado como consulta no inventário
D.3. São **114 canais, 31 escritas comerciais**. O preload e o serviço Angular
permanecem tipados. Consultar/preparar preenchimento local não libera gravações
sem licença. Salvar e confirmar continuam usando os comandos oficiais,
idempotência, revisão, auditoria e autorização comercial existentes.

A prévia não autoriza confirmação, venda abaixo do custo ou qualquer exceção
comercial. A revisão e a confirmação oficiais continuam revalidando produto,
estoque, preço, descontos, custo, justificativa e pagamento. O leitor nunca
conclui venda. Não há escrita ao consultar Produto/Estoque ou ao preparar os
itens localmente. Salvar o rascunho é ação explícita; também não baixa estoque.

## Nova Compra e reutilização

A FIFO aprovada foi movida sem alterar seu algoritmo para
`src/app/shared/barcode-read-queue.ts`; Venda e Compra a utilizam sem dependência
entre seus editores. A busca exata/parcial existente e seus canais foram
reutilizados. A lógica de busca/incremento da Venda não foi reescrita.

Compra tem uma linha por produto: a seleção manual rejeita repetição, o
normalizador rejeita produto duplicado e existe `UNIQUE(documento_id,produto_id)`.
Não há lote ou unidade editável por linha nesse formulário. Portanto não se
fundem linhas com custos diferentes. Há também defesa no leitor para recusar
mais de uma linha do mesmo produto, orientando conferência explícita; o contrato
oficial continua recusando duplicação, inclusive com custos diferentes.

O construtor manual continua definindo quantidade 1 e custo R$ 0,00. A leitura
usa esse construtor, sem copiar preço de venda. Uma nova leitura incrementa
somente a quantidade da linha única e preserva custo, desconto em reais ou
percentual, justificativa, fornecedor, frete, despesas, desconto global,
observações e pagamentos. A unidade continua vindo do catálogo e dos snapshots
oficiais, como antes. Não foram acrescentados lotes, tributos ou conversões.

Produto ativo com estoque zero é aceito: não se aplica a regra de saldo suficiente
da Venda. Inativo, inexistente, ambiguidade, código curto e entrada inválida têm
tratamento seguro. A fila, erros intermediários, foco, limites, bloqueio de
salvamento/navegação e Enter restrito ao campo seguem o padrão E.3. As consultas
e o preenchimento não criam produtos, documentos, movimentos ou lançamentos.

O novo canal **`compras:prever-rascunho`** foi necessário porque não existia uma
prévia de Compra sem gravar; reutilizar o canal de Venda violaria sua fronteira
tipada. Ele valida DTO próprio, remetente/aridade e tipo do documento, é
classificado como consulta e usa o mesmo `draftValues` oficial, incluindo frete,
despesas e descontos. A prévia de Venda mantém sua fronteira específica.
Não houve mudança na aritmética, comandos de escrita ou política de autorização.
Salvar, revisar e confirmar Compra continuam explícitos. Bonificação com custo
zero exige justificativa na confirmação conforme a regra existente. Estoque,
CMPM e financeiro só são atualizados pela confirmação oficial e idempotente.

## Preservação

Schema 7, migrações, backup/restauração, E.2, componente de data/máscara, CMPM,
movimentos de estoque, financeiro, correções, recebimentos, emissor, contrato
criptográfico e chaves não foram alterados. O módulo comercial mudou apenas
para extrair o cálculo já existente e oferecer a consulta de prévia. As funções
de confirmação comercial permanecem no caminho original. O mecanismo E.1 de
filtros/ordenação não foi reescrito; as consultas compõem a prioridade de busca
com seus critérios existentes.

Os ensaios usam registros sintéticos e perfis em `.local-data/test`. A ativação
usa autoridade efêmera de ensaio, política comercial obrigatória e pacote
isolated-test. O cofre definitivo e as chaves de produção não foram acessados.
Nenhuma configuração externa ao repositório foi modificada. Não há integração
externa, telemetria ou envio de código/dados pessoais.

## Testes automatizados

Nove testes em `tests/barcode.test.cjs` cobrem:

- Exato, sufixo, meio, zeros, nome/SKU curto, alfanumérico, inexistente e ausência de duplicações.
- Busca antes da paginação, filtros E.1, ordenação por preço, total filtrado do estoque e entrada SQL literal.
- Validação da consulta exata, unicidade inclusive inativos e ambiguidade da busca parcial.
- Prévia sem escrita, totais oficiais, descontos em reais/percentual e valores inválidos.
- Consultas protegidas por remetente/aridade e negativa de gravação sem licença.
- FIFO com três códigos iguais, atraso, falha intermediária e ausência de concorrência.
- Capacidade, recusa explícita e encerramento da fila.
- Prévia de Compra em `query_only`, saldo zero, custo editado, descontos, frete/despesas, entrada oficial e idempotência.
- Rejeição de duplicação com custos diferentes, argumentos incompatíveis e escrita sem licença na Compra.

`scripts/barcode-scenario.mjs` acoplado ao harness oficial de recuperação verifica
as três telas, teclado por eventos nativos do Chromium e inserção de texto,
Enter, filtro parcial, foco, páginas do seletor, seleção manual, três leituras,
limite de estoque, inativo, inexistente, código sem EAN, zeros, preço/desconto
inválidos, preservação de alterações, bloqueio de navegação, modal e salvamento
explícito. São usados ambos os temas em 1366×900, 900×700 com escala 125% e
640×600, com assert de ausência de overflow horizontal na página.

O catálogo legítimo não aceita códigos duplicados. Para testar a defesa da
interface contra resposta ambígua e a fila sob atraso, o harness externo envolve
somente a consulta de Produtos, chamando primeiro o handler seguro original,
injeta resposta sintética/atraso de 200 ms e restaura o handler ao terminar.
Não substitui autorização nem comandos comerciais e não introduz opções de
teste no aplicativo de produção. Demais cenários usam dados e serviços reais.

O ensaio compara snapshots de todas as tabelas antes/depois da consulta e
preparação. Após salvar explicitamente, verifica estado RASCUNHO, quantidade 3,
total R$ 15,00, estoque intacto e todas as linhas anteriores preservadas. O
harness continua com backup/restauração oficial, proteção pré-restauração,
reaberturas, verificação da licença e leitura independente de 16 exportações.

`scripts/barcode-purchase-scenario.mjs` acrescenta Nova Compra ao mesmo ensaio,
com helpers externos compartilhados. Testa saldo zero, códigos numéricos e
alfanuméricos, erros intermediários seguidos de leituras de outros produtos,
três leituras, custo/descontos editados, fornecedor, frete, despesas, pagamentos,
parcial/curto com seleção manual, foco, fila e bloqueio de navegação/salvamento.
As quatro telas têm assert de ajuda dentro do rótulo, ausência de ajuda inferior
duplicada, alinhamento geométrico dos controles e ausência de overflow na página.
As capturas abrangem Claro/Escuro e três combinações de resolução/escala.

O cenário novo confirma que 3 × R$ 2,75 − R$ 0,41 − R$ 0,17 + R$ 0,20 + R$ 0,13
= **R$ 8,00**. O saldo permanece zero ao ler e salvar o rascunho; após revisar e
confirmar explicitamente, passa a 3 unidades com valor oficial de R$ 8,00.
Uma tentativa de nova confirmação não duplica entrada ou pagamento. Os testes
anteriores de Compras cobrem adicionalmente idempotência, custos, rateios,
validação e confirmação oficiais. A suíte UI completa cobre suas correções.

### Resultados — refinamento de 05/12/2026

A E.3 anterior passou em 351 testes gerais e nos três ambientes. A tabela abaixo
registra a execução concluída após os rótulos inline e a integração de Compras.

| Verificação                                          | Resultado                                                                                                                                                                  |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm.cmd run typecheck`                              | Passou                                                                                                                                                                     |
| `npm.cmd run lint`                                   | Passou                                                                                                                                                                     |
| `npm.cmd run build`                                  | Passou, repetido também pelo pack                                                                                                                                          |
| Código de barras + Compras/Vendas — testes dirigidos | 19/19 (9 específicos E.3), incluindo custo médio oficial R$ 2,67                                                                                                           |
| `npm.cmd run test:codigo-barras`                     | Passou; ensaio local repetido com layout final, desconto percentual e observações preservadas                                                                              |
| `npm.cmd test`                                       | 353/353, integração Angular nas duas origens e smoke desktop passaram                                                                                                      |
| `npm.cmd run test:ui`                                | Passou integralmente: cadastros, estoque, compras, vendas, financeiro, recebimentos, correções, reembolsos, dashboard, correções de compras e estornos                     |
| HTTP E.3                                             | Passou nas quatro telas, recuperação, licença e 16 exportações                                                                                                             |
| `npm.cmd run pack` e auditoria ASAR                  | Passaram: Windows x64, perfil development/preparation, 114 canais, 60 bundles de produção, sem material privado ou testes no pacote                                        |
| Windows ASAR E.3                                     | Passou nas quatro telas em isolated-test/enforced, incluindo negativa sem licença, fila, valores, confirmação oficial de Compra, recuperação, reaberturas e 16 exportações |
| `npm.cmd run format:check`                           | Passou após a consolidação documental                                                                                                                                      |

Na validação anterior, houve uma expectativa antiga de contagem de IPC e uma
falha transitória de renomeação de pasta sintética; a repetição passou. No
refinamento, as contagens foram atualizadas para 114 canais completos e 94
handlers no registrador parcial, mantendo 31 escritas. Não foram relaxados
testes nem alterado o mecanismo de recuperação.

Logs novos: `.cache/barcode/refinement-{typecheck,lint,build,specific,local-final,local-layout,general,ui,http,pack,asar-audit,asar,format}.log`.
Resultados: `.cache/barcode/{local,http,package}/{result,purchase-result}.json`.
São 24 capturas por ambiente (18 das três telas anteriores e 6 de Compra),
totalizando **72 capturas reais**. Relatórios de recuperação:
`.cache/5-1-{local,http,package}-smoke.json`. Os três ambientes terminaram com
zero erros de startup, proteção pré-restauração íntegra e nenhuma restauração
pendente. A licença de ensaio permaneceu preservada nas reaberturas.

Comparação SHA-256: `.cache/barcode/preservation.json`, com 43 arquivos
protegidos rastreados intactos (banco/migrações, backup, datas, estoque,
financeiro e núcleo/emissor de licença). O perfil compilado voltou a
development/preparation após o ensaio. Pacotes development e isolated-test são
artefatos de validação; não substituem provisionamento comercial definitivo,
homologação física de Nova Compra ou instalador. HEAD final permanece
`2a2200ee488b2efd62c8450939b9be894cba1da2`, com alterações não commitadas.

## Evidências reais

Capturas sem edição, com dados sintéticos e identificação de ensaio não comercial:

| Tela        | Claro                                                       | Escuro                                                     |
| ----------- | ----------------------------------------------------------- | ---------------------------------------------------------- |
| Produtos    | [Captura](evidencias-pre-5.2-e3/produtos-light-1366.png)    | [Captura](evidencias-pre-5.2-e3/produtos-dark-1366.png)    |
| Estoque     | [Captura](evidencias-pre-5.2-e3/estoque-light-1366.png)     | [Captura](evidencias-pre-5.2-e3/estoque-dark-1366.png)     |
| Nova Venda  | [Captura](evidencias-pre-5.2-e3/nova-venda-light-1366.png)  | [Captura](evidencias-pre-5.2-e3/nova-venda-dark-1366.png)  |
| Nova Compra | [Captura](evidencias-pre-5.2-e3/nova-compra-light-1366.png) | [Captura](evidencias-pre-5.2-e3/nova-compra-dark-1366.png) |

Responsividade: [Produtos Claro 640](evidencias-pre-5.2-e3/produtos-light-640.png)
e [Nova Venda Claro 640](evidencias-pre-5.2-e3/nova-venda-light-640.png).
As demais capturas e resultados por ambiente ficam em `.cache/barcode`.
Compra em escala reduzida: [Claro 125%](evidencias-pre-5.2-e3/nova-compra-light-900.png)
e [Escuro 640](evidencias-pre-5.2-e3/nova-compra-dark-640.png).

No Windows ASAR de ensaio: [Nova Venda Claro](evidencias-pre-5.2-e3/asar-nova-venda-light-1366.png)
e [Nova Venda Escuro](evidencias-pre-5.2-e3/asar-nova-venda-dark-1366.png).
Nova Compra no ASAR: [Claro](evidencias-pre-5.2-e3/asar-nova-compra-light-1366.png)
e [Escuro](evidencias-pre-5.2-e3/asar-nova-compra-dark-1366.png).

## Arquivos alterados/criados

- Consulta: `electron/services/barcode-search.ts`, `catalogos.ts`, `estoque-consulta.ts`.
- Prévia oficial: `electron/services/comercial.ts`, `vendas.ts`.
- Contratos: `shared/catalogos.ts`, `shared/vendas-ipc.ts`, `electron/preload/index.ts`.
- Segurança: `electron/services/licensing/access-policy.ts` (classificação da consulta).
- Renderer: `src/app/core/cadastros/estado.ts`, `src/app/core/vendas.service.ts`.
- Telas: `src/app/features/perfumes/perfumes.ts/html/scss`, `estoque/estoque.ts/html/scss`, `vendas/editor.ts/html`, `vendas/vendas.scss`, `compras/editor.ts/html` e `compras/compras.scss`.
- Reutilização: `src/app/shared/barcode-read-queue.ts` (fila movida da pasta Vendas sem alteração de algoritmo), `src/styles/_barcode-label.scss` e `src/app/shared/ui/field.ts/html/scss` (opção inline).
- Compra: `shared/compras-ipc.ts`, `electron/services/compras.ts`, `src/app/core/compras.service.ts` e `tests/compras-ipc.test.cjs` (nome do teste de seis canais fixos).
- Ensaio novo: `scripts/barcode-purchase-scenario.mjs`.
- Ensaios: `tests/barcode.test.cjs`, `tests/catalogo-generalista.test.cjs` (expectativa da busca parcial), `tests/licensing-commercial.test.cjs` (contagem de consultas).
- Inventário de handlers: `tests/cadastros-ipc.test.cjs` (94 handlers nesse registrador parcial, incluindo as duas prévias).
- Infraestrutura: `scripts/barcode-scenario.mjs`, `scripts/backup-restauracao-smoke.mjs`, `scripts/verify-package.mjs`, `package.json` (comando específico).
- Documentação: `README.md`, este relatório e `docs/evidencias-pre-5.2-e3/*.png`.

## Homologação física informada — Produtos, Estoque e Nova Venda

**Informação do proprietário em 05/12/2026:** o leitor real do cliente passou em
toda a checklist das três telas anteriores, incluindo código completo/parcial,
Enter e incremento sequencial na Venda. Essa informação é do proprietário e
não é apresentada como teste físico executado pelo agente. Não foi informado
modelo específico ou identificador do leitor. A homologação automatizada do
refinamento é independente e não amplia esse relato para Nova Compra.

## Checklist físico adicional — Nova Compra

Usar perfil e dados sintéticos, com licença de ensaio válida; manter o foco no
campo de leitura. Registrar notebook, modelo/configuração do leitor e resultado.

- [ ] Conectar o mesmo USB HID e abrir Nova Compra.
- [ ] Escanear produto ativo cadastrado com saldo zero: incluir quantidade 1 e custo inicial igual ao manual, sem receber mercadoria.
- [ ] Informar custo real de aquisição; confirmar que preço de venda não é copiado.
- [ ] Preencher fornecedor, descontos, frete, despesas, justificativas e pagamento.
- [ ] Escanear mais duas vezes, inclusive rapidamente: mesma linha com quantidade 3; preservar os demais valores.
- [ ] Escanear produtos diferentes em sequência e intercalar código inexistente: nenhuma leitura seguinte pode ser perdida.
- [ ] Testar inativo, código com zeros à esquerda e alfanumérico.
- [ ] Pesquisar nome, SKU, final com quatro dígitos e código curto: exigir seleção explícita nos dois últimos casos.
- [ ] Testar seleção e remoção manuais, teclado, colagem, Tab e mouse nos demais controles.
- [ ] Conferir mensagem para quantidade/custo inválido, sem perda do preenchimento.
- [ ] Confirmar ajuda inline nas quatro telas, Claro/Escuro, resolução reduzida e zoom 125%.
- [ ] Verificar foco após leitura e ausência de salvamento, confirmação, estoque ou financeiro automáticos.
- [ ] Aguardar leituras pendentes antes de salvar, revisar ou sair; conferir totais.
- [ ] Salvar rascunho explicitamente e conferir que o estoque ainda não mudou.
- [ ] Revisar e confirmar explicitamente no perfil de ensaio; conferir uma única entrada, custo/CMPM e pagamento oficiais.
- [ ] Registrar a homologação física específica de Nova Compra e eventual configuração de prefixo/sufixo.

## Limitações e pendências

**Somente a homologação física adicional da Nova Compra permanece pendente.**
A integração usa teclado HID no campo com sufixo Enter. Não se declara
compatibilidade universal com modelos USB ou layouts/configurações de teclado.
Códigos completos de até quatro caracteres continuam exigindo seleção manual.
Fora do campo, o dispositivo continua sendo teclado para o controle ativo;
não existe captura global para distinguir scanner de digitação convencional.

A prévia não substitui revisão/validação/confirmação oficiais. A Compra atual
não suporta linhas múltiplas do mesmo produto com lotes/custos diferentes; a E.3
não introduz esse recurso nem consolida tais linhas. Custo inicial zero é o
padrão manual preexistente e precisa ser informado ou justificado como
bonificação conforme a regra oficial antes de confirmar. O banco permanece
schema 7. Não foram alterados backups, restauração, E.2, estoque/CMPM,
financeiro, emissor ou cofre definitivo. Sem E.4, impressão térmica, instalador,
commit ou push.
