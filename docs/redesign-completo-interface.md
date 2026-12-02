# Pré-5.2 C — Redesign completo da interface

Complemento posterior: consulte a [revisão de tipografia e legibilidade](complemento-tipografia-legibilidade.md).
Ela evolui a escala descrita neste registro, preservando as regras e os resultados
históricos aqui documentados. Capturas anteriores ao complemento estão preservadas
em `.cache/typography/before`; os resultados novos são documentados separadamente.

## Diagnóstico anterior e referência

HEAD inicial `3799365`, com 88 entradas de alterações locais preservadas. AGENTS,
README, relatório anterior, templates, tokens, componentes e harnesses examinados.
O proprietário recusou a composição anterior. Aprovações técnicas anteriores não
constituem aprovação estética deste redesign.

As capturas finais da revisão anterior representam exatamente o estado inicial
desta etapa e foram preservadas em `.cache/redesign/before`, nos dois temas.
O código anterior e diff estão em `.cache/redesign/source-before` e
`.cache/redesign/git-before.patch`. Nenhum checkout, reset ou limpeza foi usado.

| Área                 | Diferença para a referência                                | Reconstrução executada                                       |
| -------------------- | ---------------------------------------------------------- | ------------------------------------------------------------ |
| Shell                | Marca/ícones e menu com presença pequena                   | Marca, ícones e hierarquia proporcionais                     |
| Resultados           | Títulos, tabela e paginação soltos                         | Painel único com cabeçalho, corpo e rodapé                   |
| Financeiro           | Filtros sem agrupamento interno, ação anexada ao saldo     | Grid proporcional, datas com calendário, coluna real de ação |
| Produtos             | Planilhas altas; controles desalinhados                    | Toolbar compacta e painel de resultados coeso                |
| Estoque              | Total oficial em frase, busca expandida demais             | Cartão de saldo filtrado e filtros proporcionais             |
| Dashboard            | Cinco cartões distribuídos como 4+1; informações repetidas | Grid equilibrado, KPIs horizontais expressivos e seções      |
| Formulários          | Sequência vertical de fieldsets pouco articulada           | Layout de grupos e barras de ações claras                    |
| Detalhes/correções   | Blocos e tabelas visualmente desconectados                 | Painéis consistentes para documento, histórico e operações   |
| Backup/configurações | Cartões excessivamente textuais                            | Mesma arquitetura, distinção da restauração sensível         |
| Relatórios/planilhas | Prévia e ações sem composição unificada                    | Cabeçalhos e rodapés próprios, tabelas dentro do painel      |

A referência possui composição mais forte, ícones maiores, botões confortáveis,
cartões com valores destacados e resultados integrados. Seus quatro KPIs do
Financeiro não existem como totais no DTO paginado: não serão inventados.
Notificações, administrador, impressão e exportação financeira fictícias não
serão criadas. Schema 6, IPC, backend, contratos e regras permanecem preservados.

## Design System e arquitetura visual implementados

A mudança inclui templates, projeção de conteúdo, grids e componentes, além das
cores. Os painéis de resultados agora possuem cabeçalho, tabela/estado e rodapé
de paginação no mesmo componente. Os filtros possuem título, ícone e grid próprio.

| Fundação      | Implementação                                                                                               |
| ------------- | ----------------------------------------------------------------------------------------------------------- |
| Paleta clara  | Sidebar `#172A44`, ação `#0961DB`, fundo `#F4F7FC`, cartões brancos, textos `#18253B`                       |
| Paleta escura | Fundo `#0D1420`, superfície `#162032`, sidebar `#102038`; mesma estrutura e tokens semânticos               |
| Tipografia    | Segoe UI local; corpo 15px, auxílio 13px, seção 19px, página 28px, métricas 24–29px                         |
| Controles     | Altura 44px, raios 8px, cartões 12px, foco visível, disabled nativo                                         |
| Estrutura     | Sidebar 240px, ícones de navegação 24px, emblema de página 56px, ações no cabeçalho                         |
| Painéis       | `mnr-panel`: cabeçalho/ícone, descrição, ações, corpo e rodapé projetados; variações filtros/resultados     |
| Indicadores   | `mnr-metric-card`: ícone, rótulo, valor, explicação e ação existente; tons funcionais                       |
| Formulários   | Grupos em Grid e container queries; identificação/classificação em largura completa; ações em barra própria |
| Tabelas       | Cabeçalho suave, linhas alternadas, hover, dinheiro sem quebra, ações acessíveis e rolagem local            |
| Estados       | Ícones em placas discretas, títulos legíveis, mensagens e ações existentes preservadas                      |

`PageActions` projeta os links reais de criação no cabeçalho, sem alterar rotas,
handlers ou permissões. `Panel` centraliza os slots de composição; `_layout.scss`
contém as primitivas comuns. Não há framework visual, fonte remota ou dependência
nova. Estilos obsoletos de composição foram removidos onde deixaram de ser usados.

O Claro continua padrão absoluto; Escuro continua opcional. A implementação de
preferência e a chave `mnr-gestao.theme.v1` foram preservadas. Não há preferência
automática do Windows nem novo armazenamento comercial.

## Telas efetivamente reconstruídas

| Tela / fluxo                         | Composição implementada                                                                                      | Impacto anterior / risco de regressão                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Shell / navegação                    | Marca e ícones maiores; hierarquia, ações principais e menu ativo claros                                     | Alto / médio: foco e rotas verificados                   |
| Dashboard                            | Filtros em painel; 13 cartões oficiais, grid 3+2 em largura comum; gráficos e rankings separados             | Alto / médio: métricas e filtros preservados             |
| Financeiro                           | Abas segmentadas, filtros proporcionais, datas brasileiras com calendário, resultados e paginação integrados | Alto / alto: datas, recebimentos e seletores preservados |
| Produtos                             | Ação Cadastrar no cabeçalho; toolbar compacta de planilhas; filtros e resultados em painéis                  | Alto / médio                                             |
| Cadastro / edição de produto         | Identificação, classificação, descrição, comercial e fotografia separados                                    | Alto / médio: associações e validações intactas          |
| Categorias / marcas                  | Seletores oficiais em blocos equivalentes, criação contextual identificável                                  | Médio / médio: nenhum cadastro novo inventado            |
| Clientes / fornecedores              | Cabeçalho, busca, situação, resultados e paginação comuns; editor em grupos                                  | Médio / médio                                            |
| Estoque                              | Filtros proporcionais ao lado do total oficial filtrado; painel de saldos e ajustes                          | Alto / alto: nenhum cálculo novo                         |
| Vendas / compras                     | Ação principal no cabeçalho, filtros, tabela e paginação; formulários em grupos                              | Alto / alto: operações sensíveis                         |
| Documentos / correções               | Resumos e tabelas agrupados; histórico em painéis; ações de perigo distintas                                 | Alto / alto                                              |
| Parcelas / recebimentos / reembolsos | Painéis de dados e valores oficiais, formulários e ações organizados                                         | Alto / alto                                              |
| Relatórios                           | Filtros e revisão em painéis; instrução curta sem título duplicado                                           | Médio / médio                                            |
| Planilhas                            | Resumo de prévia, diferenças, confirmação e tabela agrupados                                                 | Alto / alto: parser/transação não alterados              |
| Backup / restauração                 | Situação recorrente, destino/última cópia, métodos e revisão separados                                       | Alto / alto: protocolo não alterado                      |
| Configurações                        | Aparência e diagnóstico em painéis; seleção de tema imediata                                                 | Médio / baixo                                            |
| Modais / estados / fotografia        | Cabeçalho com ícone, rodapé claro, prévia e ações proporcionais                                              | Alto / alto: guards e confirmação preservados            |

O Financeiro não recebeu totais calculados a partir de uma página. O resumo
identifica explicitamente os registros **nesta página**. A ação real Registrar
recebimento passou para coluna própria, preservando todas as colunas financeiras.
Tabelas extensas continuam com rolagem horizontal interna, inclusive no Financeiro.

Os filtros de vencimento usam um adaptador visual puro: DD/MM/AAAA ↔ AAAA-MM-DD.
Valores inválidos continuam chegando à validação oficial, sem correção silenciosa.
O calendário é nativo do Chromium. Outros campos comerciais mantêm seus contratos
existentes. Dois testes específicos cobrem round-trip e preservação de entradas
inválidas; o smoke financeiro mantém o cenário de data inválida.

## Comparação com a referência e inspeção

O [índice de comparação](../.cache/redesign/index.html) reúne referência original,
antes/depois, Claro/Escuro e links para as auditorias dos três ambientes. Não há
montagens com dados fictícios sobrepostas ao aplicativo: as capturas vêm do renderer
real, em perfis isolados e com documentos criados pelos serviços oficiais.
Recortes que não existiam antes são identificados como novos, sem fabricar baseline.
Os artefatos de `.cache` são locais e ignorados pelo Git; preserve essa pasta se
quiser manter as comparações após uma limpeza futura. Não são recursos do ASAR.

A referência foi seguida em sidebar, ícones, proporções, cartões, filtros e
resultados. Diferenças intencionais: não há usuário Administrador, notificações,
impressão nem exportação financeira sem implementação; não há quatro KPIs
financeiros inexistentes. A quantidade de colunas históricas reais exige mais
largura que a tabela conceitual. O aviso de backup permanece visível quando devido.

As capturas incluem páginas preenchidas, documentos, recebimentos e correções,
além dos estados vazios e formulários. O foco azul em alguns títulos é o foco real
após a navegação, preservado para teclado; não é uma moldura decorativa permanente.
A fotografia sintética de um pixel do fixture comprova associação e restauração,
mas não serve como avaliação da qualidade visual de uma fotografia comercial.

### Auditoria geométrica

`scripts/redesign-geometry.mjs` mede `getBoundingClientRect()` de painel, cabeçalho,
corpo, campos, métricas e ações. Verifica bordas alinhadas (tolerância 2px), altura
dos controles, alinhamento de campos na mesma linha (3px), contenção no grid e
ausência de sobreposição do título com as ações. Compara painéis do mesmo nível,
sem exigir que um painel interno alinhe com a margem externa da página.

O harness mantém verificações de overflow global/local, labels, item ativo e
valores monetários. Dimensões: 1920×1080, 1600×900, 1366×768, 1280×720,
1024×768, 1000×700, 800×600 e 640×480. Zoom real: 100%, 125%, 150% e 200%.
Em 640×480/200%, conteúdo é acessado por rolagem vertical; tabelas/gráficos têm
rolagem própria. Não se promete mostrar uma página completa em uma única área útil.

### Problemas encontrados e corrigidos

- A primeira composição de filtros e toolbars consumia altura excessiva: cabeçalhos
  de filtros ficaram compactos, toolbar de planilhas alinhada e total de estoque
  passou para a lateral dos filtros nas larguras adequadas.
- Classificação do produto em meia coluna criava uma faixa vazia longa: agora usa
  a largura completa com Marca e Categoria lado a lado quando há espaço.
- Auditoria inicialmente comparava painéis aninhados com painéis externos:
  comparação corrigida para a mesma hierarquia, mantendo a verificação interna.
- Foi reproduzido overflow do SVG do Dashboard em 640×480/200%: a coluna de Grid
  passou a `minmax(0, 1fr)` e a figura mantém largura confinada e rolagem local.
- Inspeção de Relatórios revelou um título duplicado deslocado para a direita:
  removido; o cabeçalho da seção continua no shell e a orientação fica alinhada.
- O smoke de fotografias aguardava um status como filho direto da antiga `.stack`:
  a mensagem estava corretamente presente no novo painel, mas o seletor falhou.
  O teste passou a localizar o status semanticamente dentro do editor; a mesma
  mensagem e a comparação do hash da fotografia após cancelar foram mantidas.
- Recortes de gráficos revelaram que `scrollIntoView()` do harness rolava também
  ancestrais do shell, cortando o cabeçalho e deixando uma faixa vazia na imagem.
  A captura passou a rolar somente `main`, mantendo o enquadramento do aplicativo.
  Não houve alteração do código de produção para corrigir esse artefato do teste.

Logs e imagens de falhas foram preservados, inclusive os diretórios de verificações
10:21, 10:23 e 10:25 em `.cache/backup-auto-checks-2026-11-28T*`.
A falha do seletor antigo está no
[log original de fotografias](../.cache/backup-auto-checks-2026-11-28T10-37-17-044Z/05.log).
O recorte foi repetido com sucesso em 10:51–10:53 UTC, incluindo os 20 testes e
o smoke real de fotos/restauração. `scripts/fotos-scenario.mjs` também foi
atualizado nesta reconstrução, exclusivamente para o seletor descrito acima.
Outros logs contêm erros `Test-only` intencionalmente injetados para resposta
perdida e recuperação; são avaliados pelas asserções e código de saída do
respectivo comando. Não foram apagados nem confundidos com a falha real do seletor.

## Segurança e invariantes

Não houve migração, schema 7, alteração de SQL comercial, dependência nova ou
mudança em Electron/preload/contratos. As alterações de TypeScript nas páginas
servem à apresentação/importação de componentes. O protocolo mnr://app, appId,
diretórios legados, política de três dias, snapshots, journals e formato de backup
continuam sendo os oficiais. Nenhum dado habitual foi usado como fixture.

Uma comparação sintática dos membros das classes TypeScript existentes contra
o snapshot inicial encontrou somente a adição de `Shell.pageActions`, responsável
pela projeção visual no cabeçalho. Métodos existentes permaneceram iguais; as
alterações em decorators/templates/imports foram avaliadas separadamente.
O registro está em `.cache/redesign/logic-audit.json`. Essa comparação complementa,
sem substituir, os testes comportamentais.

A consolidação de estoque passou pelo ciclo comercial completo com os 13 métodos
gerenciais e 156 arquivos XLSX/PDF validados por leitores independentes. O recorte
de exportações aprovou outros 40 arquivos e sua persistência após fechar/reabrir.
Esses números são evidências dos respectivos comandos, não novos testes unitários
somados aos 263 testes gerais.

## Checklist manual do proprietário

Antes de usar os dados habituais, mantenha uma cópia externa válida. Para validar
visuais e operações destrutivas, use um perfil de ensaio exclusivo pelo VS Code:

```powershell
$env:MNR_UI_TEST_RUN='ui-redesign-manual-'+(Get-Date -Format yyyyMMddHHmmss)
npm.cmd run dev
```

Depois de fechar o processo de desenvolvimento:

```powershell
Remove-Item Env:MNR_UI_TEST_RUN
```

1. Sem preferência salva, conferir Claro; escolher Escuro em Configurações,
   fechar/reabrir e conferir persistência. Voltar para Claro e repetir.
2. Conferir shell, sidebar ativa, títulos, botões principais e navegação por Tab.
3. Abrir Dashboard com dados e conferir cartões, gráficos, rankings e filtros.
4. Abrir Financeiro: alternar abas, usar calendário/digitação brasileira, consultar,
   rolar a tabela e conferir paginação e ação Registrar recebimento.
5. Abrir Produtos: baixar modelo, importar, conferir prévia e cancelar; exportar.
6. Cadastrar/editar produto com foto, Marca/Categoria e valores; conferir erros sem
   perda do preenchimento. Conferir listagem e estoque desse produto.
7. Conferir Clientes e Fornecedores, inclusive inativos e criação contextual de
   classificações existentes nos formulários.
8. Em dados fictícios, criar compra e venda, revisar totais, confirmar, registrar
   recebimento e abrir histórico/correções; conferir clareza de ações de perigo.
9. Gerar relatório Excel/PDF; conferir revisão, mensagens e retorno do foco.
10. Conferir destino, dias, retenção e aviso de backup; no perfil de teste, criar
    backup, alterar dados, restaurar, conferir **primeira** abertura automática,
    dados/foto/histórico e a proteção anterior. Abrir novamente.
11. Abrir/cancelar modais com teclado; conferir Tab/Shift+Tab/Enter/Escape e foco
    retornando à origem. Operações pendentes devem conservar seus bloqueios.
12. Conferir 1366×768 e janelas pequenas, zoom 125/150/200%, acesso aos botões por
    rolagem e tabelas sem overflow global. Comparar com a referência no índice.

Para abrir o ASAR sem apontar para o perfil habitual, após `npm.cmd run pack`:

```powershell
$perfilAsar=Join-Path (Get-Location).Path ('.local-data\test\ui-redesign-asar-'+(Get-Date -Format yyyyMMddHHmmss))
$inicioAsar=New-Object System.Diagnostics.ProcessStartInfo
$inicioAsar.FileName=(Resolve-Path '.\release\win-unpacked\MNR Gestao.exe').Path
$inicioAsar.WorkingDirectory=(Get-Location).Path
$inicioAsar.UseShellExecute=$false
$inicioAsar.EnvironmentVariables['LOCALAPPDATA']=$perfilAsar
$inicioAsar.EnvironmentVariables.Remove('MNR_UI_TEST_RUN')
$inicioAsar.EnvironmentVariables.Remove('MNR_SMOKE')
[System.Diagnostics.Process]::Start($inicioAsar)
```

O perfil é alterado apenas nesse processo filho, sem mudar LOCALAPPDATA global.
Não copie dados habituais para ensaios de corrupção. Nenhum instalador é criado.

## Limitações e validação humana

O acabamento foi inspecionado em capturas reais; a aprovação estética e a
facilidade de aprendizado para os funcionários dependem da validação do
proprietário. As verificações de contraste e teclado não constituem auditoria
WCAG completa. Windows 11 e máquina limpa não são declarados testados quando não
executados neste ambiente. Não há NSIS, licenciamento, nuvem ou nova funcionalidade
comercial. Não houve commit ou push.
O pacote de ensaio segue sem certificado de assinatura configurado no Builder;
isso não é validação de um instalador distribuível.

## Resultados finais

Verificações encerradas com código 0. Logs individuais preservados abaixo;
[resumo estruturado](../.cache/redesign/validation-summary.json). As suítes se sobrepõem e não são somadas
como se fossem testes independentes. `npm.cmd test` aprovou 263 testes gerais,
além do cadastro Angular e smoke desktop incluídos no comando.

| Comando                                                                                                     | Código | Duração | Evidência                                                           |
| ----------------------------------------------------------------------------------------------------------- | ------ | ------- | ------------------------------------------------------------------- |
| `npm.cmd run typecheck`                                                                                     | 0      | 7 s     | [log](../.cache/backup-auto-checks-2026-11-28T11-20-12-130Z/02.log) |
| `npm.cmd run lint`                                                                                          | 0      | 13 s    | [log](../.cache/backup-auto-checks-2026-11-28T11-20-12-130Z/03.log) |
| `npm.cmd run format:check`                                                                                  | 0      | 20 s    | [log](../.cache/backup-auto-checks-2026-11-28T11-24-29-376Z/01.log) |
| `npm.cmd run test:temas`                                                                                    | 0      | 198 s   | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/14.log) |
| `npm.cmd test`                                                                                              | 0      | 208 s   | [log](../.cache/backup-auto-checks-2026-11-28T10-37-17-044Z/01.log) |
| `npm.cmd run test:ui`                                                                                       | 0      | 235 s   | [log](../.cache/backup-auto-checks-2026-11-28T10-37-17-044Z/02.log) |
| `npm.cmd run test:catalogo-generalista`                                                                     | 0      | 153 s   | [log](../.cache/backup-auto-checks-2026-11-28T10-37-17-044Z/03.log) |
| `npm.cmd run test:planilhas-catalogo`                                                                       | 0      | 99 s    | [log](../.cache/backup-auto-checks-2026-11-28T10-37-17-044Z/04.log) |
| `npm.cmd run test:fotos-internet`                                                                           | 0      | 90 s    | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/01.log) |
| `npm.cmd run test:financeiro`                                                                               | 0      | 90 s    | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/02.log) |
| `npm.cmd run test:consolidacao-estoque`                                                                     | 0      | 200 s   | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/03.log) |
| `npm.cmd run test:relatorios`                                                                               | 0      | 22 s    | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/04.log) |
| `npm.cmd run test:exportacoes`                                                                              | 0      | 95 s    | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/05.log) |
| `npm.cmd run test:backup-restauracao`                                                                       | 0      | 257 s   | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/06.log) |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --development` | 0      | 185 s   | [log](../.cache/backup-auto-checks-2026-11-28T11-20-12-130Z/01.log) |
| `npm.cmd run pack`                                                                                          | 0      | 104 s   | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/08.log) |
| `node scripts/verify-package.mjs`                                                                           | 0      | 0 s     | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/09.log) |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --package`     | 0      | 183 s   | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/10.log) |
| `node scripts/backup-restauracao-smoke.mjs --legacy-schema5 --package`                                      | 0      | 46 s    | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/11.log) |
| `node scripts/backup-restauracao-smoke.mjs --legacy-schema6 --package`                                      | 0      | 45 s    | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/12.log) |
| `npm.cmd run test:visual`                                                                                   | 0      | 147 s   | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/13.log) |
| `node scripts/redesign-visual-index.mjs`                                                                    | 0      | 0 s     | [log](../.cache/backup-auto-checks-2026-11-28T10-51-38-881Z/15.log) |
| `npm.cmd run build`                                                                                         | 0      | 13 s    | [log](../.cache/backup-auto-checks-2026-11-28T11-20-12-130Z/04.log) |

### Matriz visual final

| Ambiente | Tema  | Páginas/fluxos | Combinações | Falhas geométricas/overflow/labels/moeda |
| -------- | ----- | -------------- | ----------- | ---------------------------------------- |
| local    | light | 26             | 832         | 0                                        |
| local    | dark  | 26             | 832         | 0                                        |
| http     | light | 26             | 832         | 0                                        |
| http     | dark  | 26             | 832         | 0                                        |
| package  | light | 26             | 832         | 0                                        |
| package  | dark  | 26             | 832         | 0                                        |

Os quatro cenários de modal por tema/ambiente também verificam foco dentro do
diálogo e botão de confirmação alcançável. Os JSONs de tema comprovam Claro
inicial, troca/reload, preferência Escuro na primeira reabertura automática e
segunda abertura, retorno para Claro na terceira abertura. Os smokes comerciais
comprovam estado A restaurado, ausência do produto exclusivo de B, proteção
exatamente B e ausência de erro de abertura. Backups antigos dos schemas 5 e 6
foram exercitados separadamente, sem modificar os arquivos de origem.

Host executado: `win32 10.0.19045 x64`. Os três ambientes
são modos de execução neste host, não três versões diferentes do Windows.
O ASAR foi empacotado e verificado; nenhum instalador NSIS foi criado.

### Evidências inspecionadas

[Manifesto de inspeção](../.cache/redesign/inspected.json) registra capturas
efetivamente abertas para inspeção, cópias preservadas e SHA-256. A matriz
automatizada é mais ampla que o conjunto inspecionado individualmente. O índice
HTML permite ao proprietário comparar referência, baseline e resultado.

### Arquivos desta reconstrução

O snapshot inicial continha trabalho anterior não commitado. A lista abaixo
compara os arquivos de `src` contra esse snapshot, e não atribui toda a diferença
do Git a esta reconstrução. Foram alterados 72 arquivos de apresentação:

- `src/app/core/shell/shell.html`
- `src/app/core/shell/shell.scss`
- `src/app/core/shell/shell.ts`
- `src/app/features/compras/correcao.html`
- `src/app/features/compras/correcao.ts`
- `src/app/features/compras/correcoes.html`
- `src/app/features/compras/correcoes.ts`
- `src/app/features/compras/editor.html`
- `src/app/features/compras/editor.ts`
- `src/app/features/compras/formas.html`
- `src/app/features/compras/lista.html`
- `src/app/features/compras/lista.ts`
- `src/app/features/dashboard/chart.scss`
- `src/app/features/dashboard/dashboard.html`
- `src/app/features/dashboard/dashboard.scss`
- `src/app/features/dashboard/dashboard.ts`
- `src/app/features/estoque/detalhe.html`
- `src/app/features/estoque/detalhe.ts`
- `src/app/features/estoque/estoque.html`
- `src/app/features/estoque/estoque.ts`
- `src/app/features/estoque/estorno.html`
- `src/app/features/estoque/estorno.ts`
- `src/app/features/financeiro/detalhe.html`
- `src/app/features/financeiro/detalhe.ts`
- `src/app/features/financeiro/financeiro.scss`
- `src/app/features/financeiro/lista.html`
- `src/app/features/financeiro/lista.ts`
- `src/app/features/financeiro/operacao.html`
- `src/app/features/financeiro/operacao.ts`
- `src/app/features/financeiro/receber.html`
- `src/app/features/financeiro/receber.ts`
- `src/app/features/perfumes/editor.html`
- `src/app/features/perfumes/perfumes.html`
- `src/app/features/perfumes/perfumes.ts`
- `src/app/features/perfumes/photo-editor.ts`
- `src/app/features/perfumes/photo.ts`
- `src/app/features/perfumes/planilhas.ts`
- `src/app/features/pessoas/editor.html`
- `src/app/features/pessoas/pessoas.html`
- `src/app/features/pessoas/pessoas.ts`
- `src/app/features/relatorios/relatorios.html`
- `src/app/features/relatorios/relatorios.scss`
- `src/app/features/relatorios/relatorios.ts`
- `src/app/features/settings/backup.html`
- `src/app/features/settings/backup.ts`
- `src/app/features/settings/recurring-backup.ts`
- `src/app/features/settings/settings.html`
- `src/app/features/settings/settings.ts`
- `src/app/features/vendas/correcao.html`
- `src/app/features/vendas/correcao.ts`
- `src/app/features/vendas/editor.html`
- `src/app/features/vendas/editor.ts`
- `src/app/features/vendas/lista.html`
- `src/app/features/vendas/lista.ts`
- `src/app/shared/ui/confirm.ts`
- `src/app/shared/ui/content-state.html`
- `src/app/shared/ui/content-state.ts`
- `src/app/shared/ui/date-field.ts` (novo)
- `src/app/shared/ui/date-presentation.ts` (novo)
- `src/app/shared/ui/icon.ts`
- `src/app/shared/ui/metric-card.scss` (novo)
- `src/app/shared/ui/metric-card.ts` (novo)
- `src/app/shared/ui/page-actions.ts` (novo)
- `src/app/shared/ui/panel.scss` (novo)
- `src/app/shared/ui/panel.ts` (novo)
- `src/app/shared/ui/reference-picker.ts`
- `src/styles/_cadastro-editor.scss`
- `src/styles/_catalog.scss`
- `src/styles/_layout.scss` (novo)
- `src/styles/_primitives.scss`
- `src/styles/_tokens.scss`
- `src/styles.scss`

Outros arquivos criados/atualizados nesta reconstrução:

- `README.md` e `docs/redesign-completo-interface.md`.
- `scripts/redesign-geometry.mjs`, `scripts/redesign-visual-index.mjs` e `scripts/visual-scenario.mjs`.
- `tests/date-presentation.test.cjs`.

O estado completo do Git, incluindo as alterações anteriores preservadas, está
em `.cache/redesign/git-final-status.txt`; a versão inicial está em
`.cache/redesign/git-before-status.txt`. `source-final.json` registra os hashes
do código verificado. Não houve commit, push, reset ou descarte.

### Pendências

Aguardando validação visual e operacional do proprietário pelo checklist acima.
Windows 11/máquina limpa, licenciamento e instalador permanecem fora desta entrega.
Não há regressão conhecida pendente nos comandos executados com aprovação.
