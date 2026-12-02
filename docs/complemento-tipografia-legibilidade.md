# Pré-5.2 C — Complemento de tipografia e legibilidade

## Diagnóstico e preservação

HEAD `3799365`. As alterações da revisão visual permanecem não commitadas e
foram preservadas. AGENTS, README, tokens, estilos globais e componentes foram
consultados antes da alteração. Snapshot do código e capturas anteriores em
`.cache/typography/source-before` e `.cache/typography/before`.

O corpo já usava Segoe UI 15px, mas cabeçalhos de tabelas eram 13px em cor
secundária; a sidebar herdava peso regular; títulos usavam 650 e métricas 750;
labels e controles variavam conforme o componente. A referência pede maior
presença em nomes, valores, cabeçalhos e ações, preservando texto comum regular.

## Hierarquia implementada

| Papel                                       | Tamanho CSS | Peso    |
| ------------------------------------------- | ----------- | ------- |
| Título principal                            | 28px        | 700     |
| Seções / painéis                            | 18–19px     | 600–700 |
| Título de indicador                         | 16px        | 600     |
| Valor de indicador                          | 24–29px     | 700     |
| Cabeçalho de tabela                         | 14px        | 600     |
| Dados comuns de tabela                      | 15px        | 400     |
| Nomes, identificadores e valores relevantes | 15px        | 600     |
| Labels                                      | 14px        | 600     |
| Campos preenchidos                          | 15px        | 500     |
| Botões / sidebar                            | 15px        | 600     |
| Ação compacta de tabela / badges            | 14px        | 600     |
| Descrição / ajuda                           | 13–14px     | 400     |

Mantida Segoe UI, com fallback `system-ui, sans-serif`. Não há fonte remota,
arquivo de fonte novo ou dependência. Não se usa text-shadow, escala artificial,
contorno de texto ou ajuste de suavização específico do navegador. `font-synthesis:
none` evita simulação de estilos ausentes; o navegador seleciona as faces locais.
O peso 500 é uma preferência CSS: sua correspondência física depende das faces
instaladas. Semibold 600 distingue os dados importantes sem tornar tudo negrito.

Tokens ficam em `_tokens.scss`; `_typography.scss` centraliza as regras semânticas
e mixins usados pelos controles e tabelas. Pesos 650/750 foram substituídos por
600/700. Componentes compartilham tokens, inclusive painel, indicador, botão,
badge, campo, seletor de referência, modal e navegação. A única mudança no HTML
comercial foi a classe visual `entity` nas duas células de cliente do Financeiro;
bindings e conteúdo permaneceram iguais.

O Claro usa texto `#14233B` e secundário `#40516B`. O Escuro mantém texto principal
claro e usa secundário `#C5D0E1`. Cores funcionais e critérios de domínio não
mudaram. Números de tabelas usam `tabular-nums lining-nums`; valores não foram
reformatados nem recalculados. Altura dos controles, padding das tabelas e grids
permaneceram iguais. Quebras, alinhamentos e overflow são conferidos no renderer.

## Comparação e inspeção visual

[Comparação antes/depois](../.cache/typography/index.html), nos dois temas.
Inclui tabelas, formulários, sidebar, títulos, indicadores, filtros, badges,
modais e notificações existentes. A referência orienta presença e hierarquia;
não se promete reprodução idêntica de pixels entre monitores ou configurações
ClearType/DPI diferentes. Eixos SVG usam o token de label com peso 600; seu tamanho
visual depende da escala do gráfico, e a tabela alternativa continua disponível.

Durante a primeira inspeção, peso 500 em todas as células resultou em hierarquia
uniforme demais. O resultado final usa 400 nos dados comuns e 600 nas informações
importantes. Isso preserva uma leitura equilibrada, além de reforçar cabeçalhos,
nomes e valores. A escala não foi aumentada indiscriminadamente.
Como a referência é uma imagem rasterizada, não é possível identificar com
certeza sua família tipográfica. A comparação considera hierarquia, presença,
contraste e proporções; a escolha local de Segoe UI atende ao ambiente Windows.

O harness agora salva também 1366×768 em zoom real de 125%, além de 100%, incluindo
recortes de resultados para conferir as linhas, e não somente os filtros. Antes
em 125% não estava capturado; os recortes ausentes são identificados sem fabricar
baseline. A matriz anterior de oito resoluções e quatro zooms permanece intacta.

`scripts/typography-audit.mjs` consulta os estilos computados reais: família,
tamanho, peso, altura de linha, cor e números tabulares. Asserções conferem
títulos, navegação, cabeçalhos, dados e valores financeiros em 100%/125%.
Verificações anteriores de contraste, geometria, labels e moeda não foram retiradas.

## Escopo preservado

Não houve mudança de schema, migração, cálculo, contrato, IPC, fotografia,
backup, restauração, preferência de tema ou identidade técnica. A implementação
restringe-se aos estilos, às classes visuais indicadas e ao harness de inspeção.
Não foram utilizados dados reais do proprietário. Não houve commit nem push.

## Checklist manual

Use o perfil isolado descrito no relatório principal:

```powershell
$env:MNR_UI_TEST_RUN='ui-tipografia-manual-'+(Get-Date -Format yyyyMMddHHmmss)
npm.cmd run dev
```

1. Em Claro, conferir Financeiro, Produtos e Estoque com dados preenchidos:
   cabeçalhos, nomes, datas, quantidades, valores, badges e ações.
2. Conferir listagens de Vendas/Compras, Clientes/Fornecedores, formulários,
   indicadores, modal de confirmação e aviso de backup.
3. Repetir em Escuro, janela 1366×768, zoom 100% e 125%. Usar Tab/Shift+Tab e
   rolagem local das tabelas; conferir labels, foco e botões alcançáveis.
4. Conferir que dados comuns não competem com nomes/valores, que nenhum valor foi
   cortado e que a interface preservou densidade e alinhamentos.
5. Fechar/reabrir, conferir preferência de tema salva e comparar no índice visual.

Depois de fechar o desenvolvimento, execute `Remove-Item Env:MNR_UI_TEST_RUN`.
O roteiro do ASAR em perfil exclusivo continua no relatório principal.
Windows 11 e configurações físicas de outros monitores não são declarados validados
por testes realizados apenas neste host Windows 10 x64.

## Ocorrência preservada

O primeiro smoke ASAR parou em `CDP timeout Page.captureScreenshot`, antes de
concluir o cenário. Não foi contado como aprovado. O log está em
`.cache/backup-auto-checks-2026-11-28T13-16-32-894Z/09.log`. A causa do timeout
de captura não foi confirmada; não há evidência para atribuí-lo às regras do
aplicativo ou à tipografia. A repetição é registrada separadamente.

## Resultados

Verificações finais encerradas com código 0. O build foi executado pelos comandos
`test:ui`, `test:temas` e `pack`. O smoke desktop real e as regressões de interface
foram repetidos, incluindo cadastros, fotografias, vendas, compras, recebimentos,
correções, reembolsos, Dashboard, estoque e reabertura. Os 3 testes de contraste
e preferência incluídos no recorte de temas passaram. As unidades comerciais
gerais não foram repetidas para uma mudança restrita à apresentação; seus
resultados anteriores permanecem no relatório principal.

| Comando                                                                                                     | Código | Evidência                                                           |
| ----------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------- |
| `npm.cmd run typecheck`                                                                                     | 0      | [log](../.cache/backup-auto-checks-2026-11-28T15-41-54-190Z/01.log) |
| `npm.cmd run lint`                                                                                          | 0      | [log](../.cache/backup-auto-checks-2026-11-28T15-41-54-190Z/02.log) |
| `npm.cmd run format:check`                                                                                  | 0      | [log](../.cache/backup-auto-checks-2026-11-28T15-41-54-190Z/03.log) |
| `npm.cmd run test:ui`                                                                                       | 0      | [log](../.cache/backup-auto-checks-2026-11-28T13-16-32-894Z/04.log) |
| `npm.cmd run test:temas`                                                                                    | 0      | [log](../.cache/backup-auto-checks-2026-11-28T13-16-32-894Z/05.log) |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --development` | 0      | [log](../.cache/backup-auto-checks-2026-11-28T13-16-32-894Z/06.log) |
| `npm.cmd run pack`                                                                                          | 0      | [log](../.cache/backup-auto-checks-2026-11-28T13-16-32-894Z/07.log) |
| `node scripts/verify-package.mjs`                                                                           | 0      | [log](../.cache/backup-auto-checks-2026-11-28T13-16-32-894Z/08.log) |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --package`     | 0      | [log](../.cache/backup-auto-checks-2026-11-28T15-37-20-049Z/01.log) |
| `npm.cmd run build`                                                                                         | 0      | [log](../.cache/backup-auto-checks-2026-11-28T15-41-54-190Z/04.log) |

### Matriz de inspeção automatizada

| Ambiente | Tema  | Páginas/fluxos | Combinações geométricas | Tipografia em 1366×768 / 100% e 125% | Falhas |
| -------- | ----- | -------------- | ----------------------- | ------------------------------------ | ------ |
| local    | light | 26             | 832                     | 52                                   | 0      |
| http     | light | 26             | 832                     | 52                                   | 0      |
| package  | light | 26             | 832                     | 52                                   | 0      |
| local    | dark  | 26             | 832                     | 52                                   | 0      |
| http     | dark  | 26             | 832                     | 52                                   | 0      |
| package  | dark  | 26             | 832                     | 52                                   | 0      |

[Resumo estruturado](../.cache/typography/validation-summary.json) e
[manifesto das capturas inspecionadas](../.cache/typography/inspected.json).
As capturas indicadas no manifesto foram abertas para inspeção; a matriz
automatizada é mais ampla que o conjunto inspecionado individualmente.

O Claro inicial, a troca de tema, persistência após reload/reaberturas e o ciclo
de restauração A/B também foram verificados nos três modos de execução. A primeira
abertura automática recuperou A; B permaneceu na proteção. Os arquivos Excel/PDF
gerados no ciclo foram conferidos com leitores independentes. O pacote ASAR foi
verificado e executado offline emulado; não foi criado instalador.

### Arquivos deste complemento

- `src/app/core/shell/shell.scss`
- `src/app/features/dashboard/chart.scss`
- `src/app/features/dashboard/dashboard.scss`
- `src/app/features/financeiro/financeiro.scss`
- `src/app/features/financeiro/lista.html`
- `src/app/features/perfumes/planilhas.ts`
- `src/app/features/pessoas/editor.scss`
- `src/app/features/relatorios/relatorios.scss`
- `src/app/features/settings/settings.scss`
- `src/app/shared/ui/badge.ts`
- `src/app/shared/ui/button.scss`
- `src/app/shared/ui/content-state.ts`
- `src/app/shared/ui/date-field.ts`
- `src/app/shared/ui/field.scss`
- `src/app/shared/ui/metric-card.scss`
- `src/app/shared/ui/panel.scss`
- `src/app/shared/ui/reference-picker.ts`
- `src/styles/_cadastro-editor.scss`
- `src/styles/_catalog.scss`
- `src/styles/_layout.scss`
- `src/styles/_primitives.scss`
- `src/styles/_tokens.scss`
- `src/styles/_typography.scss`
- `src/styles.scss`

Além dos arquivos de apresentação acima:

- `README.md`, `docs/redesign-completo-interface.md` e este complemento.
- `scripts/typography-audit.mjs`, `scripts/typography-visual-index.mjs` e `scripts/visual-scenario.mjs`.

As alterações anteriores foram preservadas. Os artefatos de comparação ficam
em `.cache/typography`, ignorados pelo Git; não são distribuídos no ASAR.
Não houve commit nem push. A aprovação estética e de conforto de leitura
permanece pendente da validação manual do proprietário.
