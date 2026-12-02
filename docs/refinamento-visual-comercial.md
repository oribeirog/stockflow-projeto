# Pré-5.2 C — Refinamento Visual Comercial com Referência Aprovada

## Diagnóstico antes da implementação

HEAD `3799365`; todas as alterações locais anteriores foram preservadas.
AGENTS, README, relatórios da revisão visual e de temas, rotas, tokens, shell,
componentes, consultas financeiras e harnesses foram examinados. A referência
anexada pelo proprietário foi inspecionada visualmente em 27/11/2026.

A referência usa navegação azul-marinho, seleção azul sólida, ícone de seção,
cartões brancos com sombra discreta, filtros titulados, resultados separados e
badges suaves. Não serão copiados usuário Administrador, sino, ajuda, impressão,
exportação financeira, novas páginas numeradas ou indicadores fictícios.

A consulta financeira existente retorna itens paginados, temMais e data de
referência. Não fornece os quatro totais da referência. Somar uma página como
total seria incorreto; novos KPIs financeiros não serão inventados. O Dashboard
já fornece indicadores oficiais, que podem receber ícones e hierarquia visual.

| Área                 | Situação anterior                                           | Refinamento previsto                                           | Risco                      |
| -------------------- | ----------------------------------------------------------- | -------------------------------------------------------------- | -------------------------- |
| Fundação             | Tokens e temas existentes, aparência pouco expressiva       | Superfícies, elevação, cores de estado e controles comuns      | Médio: contraste           |
| Shell                | Sidebar clara no tema Claro, cabeçalho só textual           | Sidebar marinho nos dois temas, ícone e título de seção        | Médio: zoom/foco           |
| Financeiro           | Estados em códigos, filtros sem título, datas ISO na tabela | Filtros titulados, badges reais e datas brasileiras na leitura | Médio: sem mudar contratos |
| Dashboard            | Indicadores oficiais em blocos textuais                     | Ícones contextuais e cards com hierarquia                      | Baixo: sem cálculos novos  |
| Produtos/Pessoas     | Formulários e tabela reutilizados                           | Filtros identificados, ações e resultados com acabamento comum | Médio: DOM estável         |
| Compras/Vendas       | Estilos comuns existentes                                   | Badges, datas de leitura e agrupamento                         | Médio: testes de texto     |
| Estoque              | Saldos e alertas oficiais existentes                        | Mesma linguagem de painéis, tabelas e estados                  | Baixo                      |
| Relatórios           | Fieldsets e geradores existentes                            | Apresentação de painel, controles e cabeçalhos                 | Baixo                      |
| Planilhas            | Prévia e confirmação reais                                  | Superfícies e captura da prévia nos dois temas                 | Médio: intenção preservada |
| Backup/Configurações | Cards e controles oficiais                                  | Seções, elevação e operações sensíveis consistentes            | Médio: acesso em zoom      |
| Modais/estados       | Componentes nativos compartilhados                          | Tokens e feedback funcionais, sem mudar guards                 | Médio: foco                |

## Preservação e evidências iniciais

O estado anterior foi copiado para `.cache/commercial/before`, o código Angular
para `.cache/commercial/source-before` e o diff para
`.cache/commercial/before-working.patch`. Não houve checkout ou descarte.
Uma captura adicional da prévia de planilhas nos dois temas usa o renderer
anterior já compilado e perfil isolado, antes do primeiro build deste refinamento.

## Estado

Implementação e validação técnica concluídas. Aguardando validação manual do proprietário, sem commit/push e sem avanço para instalador ou licenciamento.

## Referência traduzida para componentes reais

O marinho estrutural é `#172A44` no Claro e `#102038` no Escuro, com tokens
próprios para texto, hover, seleção e foco. A área principal clara usa `#F4F7FC`,
cartões brancos, seleção/ação `#175FCE`, bordas suaves e elevação discreta.
O Escuro compartilha componentes e organização, com superfícies azul-grafite.
Espaçamentos continuam na escala existente; controles usam 42px, raios 8/12px,
títulos 28px, seções 19px e corpo 14px. Não há dependência, CDN ou fonte remota nova.

O shell usa o ícone da rota já cadastrada junto ao título e descrição. A marca
continua MNR Gestão, com subtítulo Gestão comercial. Menu ativo azul sólido,
rótulos completos em desktop, foco e rolagem próprios continuam disponíveis.
Em janelas pequenas o emblema de seção é recolhido para preservar espaço útil;
o título, nomes acessíveis e operações permanecem.

`Button` recebeu ícone opcional, sem alterar emitters, disabled ou tipo. `Badge`
agora usa fundos funcionais suaves e suporta o tom informativo. O novo
`StatusBadge` reutiliza Badge/Icon para apresentar estados oficiais em linguagem
legível: Confirmado, Rascunho, Parcialmente paga, Quitada, Vencida e Estornado.
Estados desconhecidos permanecem literais e neutros, sem inferir elegibilidade.
As naturezas de movimentos e identificadores necessários à rastreabilidade não
foram reinterpretados nem ocultados.

Tabelas compartilham cabeçalho suave, separadores, alternância discreta de linhas
e hover. Valores monetários continuam alinhados e sem quebra, com scroll no
contêiner. Paginação mostra somente controles e página conhecidos pelo domínio;
não inventa contagem total nem botões para páginas cuja existência não se conhece.
Formulários e fieldsets usam as mesmas superfícies, bordas, controles e tipografia.

## Financeiro

A navegação contextual possui ícones, botão azul ativo e nomes preservados.
Filtros receberam título e grid adaptável, com todos os campos e handlers
existentes. Buscar cliente e Número da venda substituem redações técnicas;
o select continua incluindo clientes inativos. Os filtros de vencimento ainda
usam o formato ISO existente, explicitado por hint, para preservar a validação.
As datas **de leitura** das listas passam a DD/MM/AAAA, por transformação textual,
sem conversão de fuso ou alteração do valor comercial original.

Resultados têm título, data de referência e quantidade **nesta página**. Não se
apresenta esse número como total do banco. Todas as colunas, links, saldos,
descontos/abatimentos e estados de origem continuam disponíveis. Badges usam o
status enviado pelo backend; vencimento/recebimento parcial não são recalculados.
O complemento “parcialmente paga” de uma parcela vencida continua visível.
Estados vazios orientam ajustar os filtros. Não foram criados KPIs de totais,
impressão, edição de parcelas ou exportação financeira nova.

## Dashboard e demais módulos

O Dashboard conserva seus 13 métodos gerenciais, cálculos, períodos, coortes,
séries e tabelas alternativas. Os cartões existentes ganharam ícones contextuais.
Alertas de vencidos, reembolsos pendentes e contagens de estoque usam somente os
valores oficiais já presentes no DTO, positivos, sem uma nova regra de domínio.
A introdução redundante foi reduzida para dar espaço aos indicadores. Os filtros
e todas as explicações temporais continuam disponíveis.

Produtos, Clientes, Fornecedores e Estoque receberam títulos de busca com ícones,
com a mesma base de filtros/tabelas/paginação. Categorias e Marcas continuam nos
seletores e cadastros existentes, com controles e painéis compartilhados.
Compras e Vendas usam datas de leitura brasileiras e badges; os valores dos
selects continuam sendo os mesmos códigos internos. Documentos confirmados
apresentam número, situação e versão separados. Recebimentos e detalhe de parcela
reutilizam o mesmo badge, sem modificar a revisão nem a confirmação.

Relatórios, planilhas, backup e Configurações herdam os cartões/fieldsets,
cabeçalhos e controles da mesma fundação. Fotografias não foram processadas
novamente. A prévia de planilhas continua com diferenças, consentimentos e
identidades originais. Backup mantém mensagens, adiamento, retenção e operação
sensível de restauração, com sua primeira reinicialização obrigatória.

## Segurança, temas e acessibilidade

O Claro permanece padrão. `theme-preference.ts`, `ThemeService` e a chave
`mnr-gestao.theme.v1` não foram alterados. Os diálogos herdam os tokens da raiz;
diálogos nativos do Windows continuam seguindo o sistema operacional.
Não houve mudança em Electron/preload, contratos compartilhados, schema 6,
migrações, regras de estoque/custo/financeiro, snapshots históricos ou backups.

Os ícones são SVGs locais do componente existente, decorativos e sem foco próprio;
não substituem o texto de ações. Labels, IDs, emitters, guards e protocolos de
intenção foram preservados. Dois testes de texto foram adaptados à apresentação
humana com seletores semânticos/data-status, mantendo todas as verificações
comerciais. Contraste é conferido para superfícies, navegação, foco e badges.
Não há alegação de conformidade WCAG completa ou homologação de Windows 11.

## Checklist manual do proprietário

1. Preserve um backup externo válido antes de atualizar os dados habituais.
   Execute este roteiro somente em perfil de ensaio. No PowerShell do VS Code:

   ```powershell
   $env:MNR_UI_TEST_RUN = 'ui-comercial-manual-' + (Get-Date -Format yyyyMMddHHmmss)
   npm.cmd run dev
   ```

2. Confira sidebar marinho, título/ícone da seção, menu ativo e navegação com
   Tab/Shift+Tab/Enter/Escape. Redimensione e abra/recolha o menu.
3. Em Configurações, troque Claro/Escuro, feche e reabra no mesmo perfil.
4. No Dashboard, confira filtros, valores oficiais, gráficos e tabelas alternativas.
5. Em Produtos, confira Cadastrar produto, busca, listas, paginação e formulário
   com fotografia; repita Clientes, Fornecedores, Categorias e Marcas.
6. Baixe modelo, importe planilha fictícia e revise as diferenças antes de
   confirmar; exporte e reimporte sem mudanças para conferir ausência de duplicatas.
7. Em Compras e Vendas, confira filtros, datas DD/MM/AAAA, badges, documentos,
   totais, revisão e confirmação com dados fictícios disponíveis em estoque.
8. Em Estoque, confira saldo e custo oficial, alertas, histórico e ajuste elegível.
9. No Financeiro, alterne as duas seções, filtre cliente/venda/vencimento e confira
   quantidade da página, saldos, situação e links. Os filtros mantêm ISO; as datas
   da tabela são brasileiras. Registre recebimento somente na base de ensaio.
10. Abra correção/reembolso/estorno elegível, cancele a revisão e confira retorno
    de foco. Não devem ocorrer gravações ao apenas consultar ou cancelar.
11. Gere Excel/PDF por Relatórios e abra os arquivos reais.
12. Confira backup recorrente e crie A, altere para B e restaure A; confira primeira
    reabertura automática, dados/fotos e proteção anterior. Use somente perfil isolado.
13. Teste as seis resoluções de 1920×1080 até 640×480 e zoom 100/125/150/200%.
    Tabelas largas devem rolar localmente, sem ocultar operações essenciais.
14. Repita nos dois temas. Confira o índice `.cache/commercial/index.html` ampliando
    imagens; os recortes novos não possuem um “antes” fabricado.
15. Feche o aplicativo e remova somente a variável do terminal:
    `Remove-Item Env:MNR_UI_TEST_RUN`. Para automação: `npm.cmd run test:temas`;
    HTTP e ASAR usam os comandos completos registrados na tabela de resultados.

## Limitações e validação humana

### Ensaio manual do executável ASAR

Depois de `npm.cmd run pack`, feche outras execuções de teste e use este bloco
no PowerShell do VS Code. Ele aplica `LOCALAPPDATA` somente ao processo filho;
não altera a variável do Windows nem a pasta habitual. A variável de teste da
versão local é removida somente do ambiente filho, pois o ASAR a rejeita.

```powershell
$perfilAsar = Join-Path (Get-Location).Path ('.local-data\test\ui-comercial-asar-' + (Get-Date -Format yyyyMMddHHmmss))
$inicioAsar = New-Object System.Diagnostics.ProcessStartInfo
$inicioAsar.FileName = (Resolve-Path '.\release\win-unpacked\MNR Gestao.exe').Path
$inicioAsar.WorkingDirectory = (Get-Location).Path
$inicioAsar.UseShellExecute = $false
$inicioAsar.EnvironmentVariables['LOCALAPPDATA'] = $perfilAsar
$inicioAsar.EnvironmentVariables.Remove('MNR_UI_TEST_RUN')
$inicioAsar.EnvironmentVariables.Remove('MNR_SMOKE')
[System.Diagnostics.Process]::Start($inicioAsar)
```

Para reabrir o mesmo ensaio depois de fechar, execute novamente apenas a última
linha, conservando `$inicioAsar` no terminal. Um perfil novo começa vazio e no
tema Claro. Cadastre somente dados fictícios e repita os itens do checklist.
O aplicativo preserva o subdiretório técnico `MNR Software/MNR Perfumes` dentro
desse perfil. Não copie bancos habituais para realizar testes de corrupção.

### Limites da verificação

A composição foi adaptada aos dados e aos controles reais. A consulta financeira
paginada não ganhou os quatro totais conceituais nem contagem total de registros.
Inputs financeiros de data preservam formato/validação existentes. Códigos de
auditoria e naturezas necessárias ao histórico podem permanecer técnicos.
Diálogos Windows, escala física de outros monitores, leitor de tela, Windows 11
e uso cotidiano da loja dependem de homologação específica. Offline emulado não
será descrito como ensaio físico desconectado. Instalador e licenciamento continuam
fora do escopo. A aprovação estética final pertence ao proprietário.

### Ajuste do teste de rótulo

A primeira execução final de `test:ui` parou em `scripts/ui-desktop.cjs:581`,
pois esperava o texto antigo “De” no filtro inicial do Dashboard e encontrou
“Data inicial”. O rótulo foi simplificado nesta revisão; o contrato do campo
continua igual. A expectativa foi atualizada para o texto novo, preservando
as verificações de label associado, somente leitura, Tab/Shift+Tab e foco.
O log reprovado foi preservado em
`.cache/backup-auto-checks-2026-11-27T22-37-05-970Z/02.log`.

O segundo percurso de UI parou no texto legado `DESCARTADO` após o descarte de
rascunho. A tela exibia corretamente “Descartado” com operação/auditoria.
`scripts/compras-ui-desktop.cjs` passou a conferir o badge com
`data-status="DESCARTADO"` e o texto legível. As asserções oficiais de estado,
quantidade e idempotência foram mantidas. Log preservado em
`.cache/backup-auto-checks-2026-11-27T22-47-38-304Z/01.log`.

### Ajuste após inspeção de captura

A captura final inicial do Financeiro revelou quebra no meio de “Parcialmente
paga” em uma coluna estreita. `StatusBadge` recebeu `white-space: nowrap` e
`overflow-wrap: normal`, mantendo o significado e permitindo rolagem local da
tabela. A evidência que motivou o ajuste é
`.cache/visual/after/local/financeiro-resultados-1366x768-z1.png` da execução
23:00 UTC; ela será preservada em inspeção e os testes visuais locais serão
repetidos após esta alteração. Resultados anteriores de UI/visual/temas não
serão apresentados como validação final deste último ajuste.

### Ocorrência ambiental preservada

A tentativa de UI de 22:51 UTC expirou em `requestAnimationFrame` durante uma
captura, antes dos cenários comerciais. Log:
`.cache/backup-auto-checks-2026-11-27T22-51-16-588Z/01.log`.
A repetição sem alteração de timeout passou em
`.cache/backup-auto-checks-2026-11-27T22-52-49-402Z/01.log`.
Também foi medida CPU total em 100%, com carga concorrente de outros aplicativos.
Essa carga é uma possível contribuição para os timeouts; não foi comprovada como
causa individual de cada ocorrência. Nenhum aplicativo do proprietário foi
encerrado nem asserção removida para obter aprovação.

### Watchdog da consolidação gerencial

A execução de `test:consolidacao-gerencial` em
`.cache/backup-auto-checks-2026-11-27T22-52-49-402Z/09.log` terminou com código 1
por `CDP encerrado`, após todos os checkpoints até período vazio e revisão.
O harness `scripts/exportacoes-smoke.mjs:108` encerra cada processo filho em
300000ms; o encerramento observado é compatível com esse watchdog global.
Não houve reprovação de valores nos checkpoints já concluídos, mas o comando
inteiro não foi aprovado. O limite não foi aumentado nem asserção removida;
a repetição e seu resultado estão registrados separadamente.

### Correção do mecanismo de captura do harness

A repetição de 23:31 UTC isolou uma exceção mais específica:
`ui/snapshot/snapshot_win.cc:49 Failed to print window`, seguida de
`Unable to capture screenshot`, exatamente em `export-review`.
O log foi preservado em
`.cache/backup-auto-checks-2026-11-27T23-31-21-324Z/01.log`.
A causa comprovada dessa tentativa é a captura nativa da janela do Windows,
não uma divergência de indicadores ou relatório.

`scripts/exportacoes-smoke.mjs` passou de `fromSurface:false` para
`fromSurface:true`, capturando o compositor Chromium como o harness visual.
Esse é o comportamento padrão documentado no
[protocolo oficial Page.captureScreenshot](https://github.com/ChromeDevTools/devtools-protocol/blob/master/pdl/domains/Page.pdl).
Capturas, asserções, leitores de arquivo e o watchdog de 300000ms continuam
obrigatórios. Não se descartam falhas nem se aumenta o tempo para obter aprovação.
O primeiro encerramento por watchdog permanece registrado separadamente;
não se presume que toda ocorrência de timeout teve exatamente a mesma causa.

O caminho do compositor CDP também teve `CDP timeout Page.captureScreenshot`
na tentativa seguinte, preservada em
`.cache/backup-auto-checks-2026-11-27T23-37-19-587Z/01.log`.
A captura do harness foi então unificada com a API Electron já usada na suíte
desktop: `webContents.capturePage()`, retornando PNG e rejeitando imagem vazia.
A [documentação oficial Electron](https://www.electronjs.org/docs/latest/api/web-contents#contentscapturepagerect-opts)
define a captura da área visível sem retângulo. Não houve alteração no aplicativo
empacotado, dependência nova, timeout maior ou captura opcional. As execuções
subsequentes validam esse caminho; não se declara o experimento CDP aprovado.

A execução com `capturePage()` concluiu `test:consolidacao-gerencial` com código
zero no ledger `.cache/backup-auto-checks-2026-11-27T23-41-57-581Z/01.log`.
Foram validados 174 arquivos por leitores independentes, inclusive após fechar e
reabrir. A captura real `.cache/ui/exportacoes-local-revisao.png` foi inspecionada
e registrada no manifesto de inspeção. O watchdog de 300000ms foi preservado.

### Retomada após interrupção do proprietário

A bateria anterior foi interrompida durante o trecho
`--supervised-development` de `test:backup-restauracao`, após o ciclo local ter
passado. O log parcial foi preservado em
`.cache/backup-auto-checks-2026-11-27T23-41-57-581Z/04.log`.
O processo não estava mais ativo na retomada e não havia código de saída final
registrado. Esse comando não foi contado como aprovado: foi repetido inteiro,
sem reaplicar implementação ou alterar os dados dos ensaios anteriores.

Na retomada houve conflito da porta HTTP 4200 com outra execução de
`npm run dev`, iniciada às 22h50. O ensaio isolado não pôde completar o
supervisor. Foi encerrado somente o processo de harness identificado, já sem
filhos ativos; a execução externa não foi encerrada. Log e código não zero:
`.cache/backup-auto-checks-2026-11-28T01-50-59-306Z/01.log`.
Os checks sem dependência dessa porta continuaram em outro ledger. Depois da
liberação da porta, a repetição completa passou, incluindo a primeira abertura
automática e as aberturas seguintes, conforme a tabela final.

## Resultados finais reais

Em 27/11/2026, Windows 10 Pro x64 build 19045, Node de testes 26.13.0, Electron 43.8.6 e Angular 22.2.4. Os **261 testes gerais passaram**, sem cancelados ou ignorados, além dos smokes de cadastro/inicialização. A suíte UI completa, visual e temas, catálogo, planilhas, financeiro, consolidações de estoque/gerencial, relatórios, exportações, backup/restauração, pack, verify-package e ciclos ASAR passaram. Os recortes se sobrepõem: não são somados como se fossem novos testes independentes.

| Ambiente | Tema  | Página/resolução/zoom | Diálogo | Menor área útil CSS |
| -------- | ----- | --------------------- | ------- | ------------------- |
| local    | light | 408                   | 4       | 123                 |
| local    | dark  | 408                   | 4       | 123                 |
| http     | light | 408                   | 4       | 123                 |
| http     | dark  | 408                   | 4       | 123                 |
| package  | light | 408                   | 4       | 123                 |
| package  | dark  | 408                   | 4       | 123                 |

São **2448 combinações de páginas** e **24 verificações de diálogo** nos três ambientes. O test:visual também percorreu mais 408 combinações no renderer padrão, mas não foi somado à matriz de dois temas. Foram conferidos overflow, labels, menu ativo, foco do diálogo e ausência de quebra monetária nas células. Não é uma auditoria de todos os estados possíveis nem WCAG completa.

As provas por ambiente confirmam Claro sem preferência, troca real em Configurações, persistência após reload, primeira abertura automática pós-restauração Escuro, segunda abertura Escuro e terceira abertura Claro após nova escolha. Restauração A/B, produto exclusivo B ausente, proteção exatamente B, fotografias e 13 indicadores permaneceram corretos. Cada ciclo principal reabriu 16 relatórios e quatro XLSX/um CSV de catálogo por leitores independentes. Backups legítimos dos schemas 5 e 6 também foram restaurados no ASAR. Nenhum arquivo original de backup foi alterado.

### Comparações e inspeção

O [índice offline antes/depois](../.cache/commercial/index.html) reúne 41 recortes comparáveis em cada tema, totalizando 82 comparações. Há 4 novos recortes por tema sem captura anterior, identificados como tais. As novas imagens incluem indicadores do Dashboard, resultados financeiros e prévia de planilhas. 36 capturas foram efetivamente inspecionadas; cópias/hash em `.cache/commercial/inspected.json`. As demais são evidências geradas/medidas automaticamente.

### Ocorrências e resolução

A captura adicional anterior teve um timeout CDP em Page.captureScreenshot no ledger `.cache/backup-auto-checks-2026-11-27T22-11-59-299Z`. A repetição idêntica com renderer anterior pré-compilado passou no ledger `.cache/backup-auto-checks-2026-11-27T22-16-07-502Z`. Não foi tratado como defeito comercial nem removida asserção. O exploratório `.cache/backup-auto-checks-2026-11-27T22-18-57-534Z` passou, mas recebeu ajustes posteriores de densidade/documentos; por isso a bateria final inteira foi executada depois dessas mudanças.

A inspeção intermediária mostrou repetição de cabeçalho no Dashboard, que empurrava os KPIs. A introdução foi reduzida mantendo filtros e explicações. O Financeiro preservou seus filtros adicionais e colunas reais, em vez de reproduzir as simplificações fictícias da referência. Diálogos e ações continuam acessíveis em zoom alto.

### Arquivos deste refinamento

Arquivos Angular distintos da cópia inicial preservada:

- `src/app/core/shell/shell.html`
- `src/app/core/shell/shell.scss`
- `src/app/features/compras/editor.html`
- `src/app/features/compras/editor.ts`
- `src/app/features/compras/lista.html`
- `src/app/features/compras/lista.ts`
- `src/app/features/dashboard/dashboard.html`
- `src/app/features/dashboard/dashboard.scss`
- `src/app/features/dashboard/dashboard.ts`
- `src/app/features/estoque/estoque.html`
- `src/app/features/estoque/estoque.ts`
- `src/app/features/financeiro/detalhe.html`
- `src/app/features/financeiro/detalhe.ts`
- `src/app/features/financeiro/financeiro.scss`
- `src/app/features/financeiro/lista.html`
- `src/app/features/financeiro/lista.ts`
- `src/app/features/financeiro/receber.html`
- `src/app/features/financeiro/receber.ts`
- `src/app/features/perfumes/perfumes.html`
- `src/app/features/perfumes/perfumes.ts`
- `src/app/features/pessoas/pessoas.html`
- `src/app/features/pessoas/pessoas.ts`
- `src/app/features/vendas/editor.html`
- `src/app/features/vendas/editor.ts`
- `src/app/features/vendas/lista.html`
- `src/app/features/vendas/lista.ts`
- `src/app/shared/ui/badge.ts`
- `src/app/shared/ui/button.scss`
- `src/app/shared/ui/button.ts`
- `src/app/shared/ui/commercial-presentation.ts`
- `src/app/shared/ui/field.scss`
- `src/app/shared/ui/icon.ts`
- `src/app/shared/ui/status-badge.ts`
- `src/styles/_catalog.scss`
- `src/styles/_primitives.scss`
- `src/styles/_tokens.scss`
- `src/styles.scss`

Outros arquivos criados/refinados:

- `README.md`
- `docs/refinamento-visual-comercial.md`
- `scripts/commercial-visual-index.mjs`
- `scripts/visual-scenario.mjs`
- `scripts/planilhas-catalogo-scenario.mjs`
- `scripts/financeiro-scenario.cjs`
- `scripts/consolidacao-scenario.cjs`
- `scripts/ui-desktop.cjs`
- `scripts/compras-ui-desktop.cjs`
- `scripts/exportacoes-smoke.mjs`
- `tests/design-system.test.cjs`
- `tests/commercial-presentation.test.cjs`

Não houve alteração de dependências, package.json, contratos comerciais, Electron/preload, migrações, IPC, preferência de tema ou dados habituais neste complemento. O trabalho local anterior continua preservado.

## Comandos, horários e logs

Todos os 24 comandos abaixo terminaram com código 0. Horários UTC (local UTC−3),
com o caminho de cada log individual na tabela. Nenhum teste interrompido foi
aprovado.

| Comando                                                                                                     | Início UTC               | Fim UTC                  | Código/log                                                    |
| ----------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------ | ------------------------------------------------------------- |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --development` | 2026-11-27T23:03:47.191Z | 2026-11-27T23:07:07.374Z | 0 / .cache/backup-auto-checks-2026-11-27T22-52-49-402Z/04.log |
| `npm.cmd run test:catalogo-generalista`                                                                     | 2026-11-27T23:07:07.375Z | 2026-11-27T23:12:36.040Z | 0 / .cache/backup-auto-checks-2026-11-27T22-52-49-402Z/05.log |
| `npm.cmd run test:planilhas-catalogo`                                                                       | 2026-11-27T23:12:36.041Z | 2026-11-27T23:15:36.529Z | 0 / .cache/backup-auto-checks-2026-11-27T22-52-49-402Z/06.log |
| `npm.cmd run test:financeiro`                                                                               | 2026-11-27T23:15:36.530Z | 2026-11-27T23:17:39.641Z | 0 / .cache/backup-auto-checks-2026-11-27T22-52-49-402Z/07.log |
| `npm.cmd run test:consolidacao-estoque`                                                                     | 2026-11-27T23:17:39.644Z | 2026-11-27T23:23:41.399Z | 0 / .cache/backup-auto-checks-2026-11-27T22-52-49-402Z/08.log |
| `npm.cmd run test:consolidacao-gerencial`                                                                   | 2026-11-27T23:41:57.583Z | 2026-11-27T23:47:19.849Z | 0 / .cache/backup-auto-checks-2026-11-27T23-41-57-581Z/01.log |
| `npm.cmd run test:relatorios`                                                                               | 2026-11-27T23:47:19.850Z | 2026-11-27T23:48:08.048Z | 0 / .cache/backup-auto-checks-2026-11-27T23-41-57-581Z/02.log |
| `npm.cmd run test:exportacoes`                                                                              | 2026-11-27T23:48:08.050Z | 2026-11-27T23:50:11.471Z | 0 / .cache/backup-auto-checks-2026-11-27T23-41-57-581Z/03.log |
| `npm.cmd run test:backup-restauracao`                                                                       | 2026-11-28T02:12:28.839Z | 2026-11-28T02:16:23.956Z | 0 / .cache/backup-auto-checks-2026-11-28T02-12-28-837Z/01.log |
| `npm.cmd run pack`                                                                                          | 2026-11-28T01:55:49.127Z | 2026-11-28T01:57:21.766Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/01.log |
| `node scripts/verify-package.mjs`                                                                           | 2026-11-28T01:57:21.767Z | 2026-11-28T01:57:22.177Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/02.log |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --package`     | 2026-11-28T01:57:22.177Z | 2026-11-28T01:59:23.713Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/03.log |
| `node scripts/backup-restauracao-smoke.mjs --legacy-schema5 --package`                                      | 2026-11-28T01:59:23.713Z | 2026-11-28T02:00:08.480Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/04.log |
| `node scripts/backup-restauracao-smoke.mjs --legacy-schema6 --package`                                      | 2026-11-28T02:00:08.481Z | 2026-11-28T02:00:52.952Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/05.log |
| `node scripts/commercial-visual-index.mjs`                                                                  | 2026-11-28T02:00:52.953Z | 2026-11-28T02:00:53.089Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/06.log |
| `npm.cmd run typecheck`                                                                                     | 2026-11-28T02:00:53.090Z | 2026-11-28T02:01:02.547Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/07.log |
| `npm.cmd run lint`                                                                                          | 2026-11-28T02:01:02.547Z | 2026-11-28T02:01:14.860Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/08.log |
| `npm.cmd run format:check`                                                                                  | 2026-11-28T02:01:14.860Z | 2026-11-28T02:01:40.341Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/09.log |
| `npm.cmd run build`                                                                                         | 2026-11-28T02:01:40.341Z | 2026-11-28T02:01:52.269Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/10.log |
| `npm.cmd test`                                                                                              | 2026-11-28T02:01:52.270Z | 2026-11-28T02:04:43.618Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/11.log |
| `npm.cmd run test:ui`                                                                                       | 2026-11-28T02:04:43.619Z | 2026-11-28T02:08:23.759Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/12.log |
| `npm.cmd run test:visual`                                                                                   | 2026-11-28T02:08:23.760Z | 2026-11-28T02:10:06.087Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/13.log |
| `npm.cmd run test:temas`                                                                                    | 2026-11-28T02:10:06.088Z | 2026-11-28T02:12:14.329Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/14.log |
| `node scripts/commercial-visual-index.mjs`                                                                  | 2026-11-28T02:12:14.330Z | 2026-11-28T02:12:14.412Z | 0 / .cache/backup-auto-checks-2026-11-28T01-55-49-125Z/15.log |

A tentativa inicial de npm test em .cache/backup-auto-checks-2026-11-27T22-26-20-247Z/05.log teve 261 testes, 260 aprovações e uma falha por spawnSync Electron ETIMEDOUT (limite original 30s) no fotos-runtime. Esse resultado não foi aprovado. O mesmo teste isolado passou em 2,4s sem mudar o limite ou asserções, em .cache/backup-auto-checks-2026-11-27T22-36-28-615Z. Não foi comprovado um defeito do codec ou da interface como causa desse timeout. A repetição integral de npm test após o último ajuste de badge e os checks finais estão no ledger .cache/backup-auto-checks-2026-11-28T01-55-49-125Z. O recorte supervisionado foi concluído separadamente em .cache/backup-auto-checks-2026-11-28T02-12-28-837Z, depois da liberação da porta HTTP.
