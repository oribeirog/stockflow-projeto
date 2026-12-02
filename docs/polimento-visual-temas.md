# MNR Gestão — Polimento visual e tema claro padrão

Complemento da revisão Pré-5.2 C: o Claro passa a ser o padrão nesta solicitação.
O relatório anterior permanece como registro da interface antes deste complemento.

## Contexto e diagnóstico

Em 27/11/2026, HEAD `3799365`, a revisão Pré-5.2 C estava presente no diretório
de trabalho, ainda sem commit: 47 arquivos modificados e seis novos. O trabalho
anterior foi preservado. AGENTS, README, tokens, componentes, shell, rotas,
Configurações, Financeiro e harnesses existentes foram examinados.

| Área                 | Diagnóstico                                  | Refinamento                                           |
| -------------------- | -------------------------------------------- | ----------------------------------------------------- |
| Tema                 | Escuro fixado nos tokens e no color-scheme   | Claro padrão e paleta escura opcional                 |
| Navegação contextual | Links ainda herdavam sublinhado do navegador | Ações secundárias visuais, mantendo links semânticos  |
| Financeiro           | Duas seções apresentadas como hyperlinks     | Navegação segmentada com aria-current                 |
| Configurações        | Sem escolha de aparência                     | Cartões de opção com radios nativos Claro/Escuro      |
| Filtros              | Vendas/Compras/Financeiro pouco agrupados    | Painéis nomeados, superfície e borda                  |
| Cards e shell        | Separação visual dependia do fundo escuro    | Superfícies semânticas, cabeçalho e sombras discretas |
| Diálogos             | Backdrops fixados fora dos tokens            | Backdrop compartilhado por tema, inclusive fotografia |

## Implementação

`src/styles/_tokens.scss` mantém dimensões e espaçamentos comuns em `:root`, junto
da paleta clara padrão. Somente cores/sombras mudam em `:root[data-theme='dark']`.
Controles nativos herdam color-scheme; shell, sidebar, cabeçalho, formulários,
cards, tabelas, paginação, badges, estados e diálogos usam os mesmos tokens.
Nenhuma biblioteca, fonte remota ou dependência foi adicionada.

`theme-preference.ts` valida a preferência e trata armazenamento ausente ou
inacessível. `main.ts` aplica o atributo antes do bootstrap Angular. O serviço
Angular de aparência mantém o estado visual e atualiza a raiz imediatamente;
Configurações usa radios nativos, agrupados por fieldset/legend. O padrão Claro
é explícito. Caso não seja possível salvar, o tema funciona na sessão e a tela
informa que a escolha não pôde ser guardada; isso não impede a abertura.

## Persistência

A chave `mnr-gestao.theme.v1` do **localStorage do renderer** contém somente
`light` ou `dark`. Valor ausente, inválido ou inacessível implica Claro.
Não se usa a preferência de cor do Windows como substituto do padrão solicitado.
O valor é persistido no perfil Chromium já administrado pelo Electron, cuja
raiz e sessionData continuam definidos pelos paths oficiais existentes.

Não há tabela, migração, IPC, acesso Node/filesystem pelo Angular ou mudança
do banco comercial. A preferência é local ao perfil e à origem: o HTTP de
desenvolvimento e `mnr://app` têm escolhas independentes. Ela não faz parte do
backup comercial `.mnrbackup`; restaurar dados não redefine o tema do dispositivo.
Um perfil novo inicia Claro. Limpar os dados do navegador pode apagar a escolha.

## Navegação e clareza

Contas a receber e Obrigações de reembolso continuam links de navegação com os
mesmos destinos, agora em um conjunto segmentado com estado ativo. Não se atribui
papel ARIA de tab a páginas que continuam sendo rotas independentes.

Atalhos de consulta, voltar, histórico, documentos e cards do Dashboard têm
superfície, borda, foco e hover de ação secundária. Os primários existentes
continuam destacados. A sidebar mantém seu próprio estilo e seus nomes acessíveis.
O rótulo do filtro de venda foi simplificado para “Venda (somente o número)”;
o valor continua usando o mesmo identificador numérico, sem alteração da busca.

Os controles de foto, planilhas, backup e operações sensíveis continuam usando
os mesmos comandos, proteções, validações e estados. A revisão abrange Dashboard,
Produtos, Estoque, Vendas, Financeiro, Compras, Clientes, Fornecedores, Relatórios,
Configurações e componentes compartilhados. Fotos não foram reprocessadas.

## Estratégia de validação

- Contraste dos dois temas contra as quatro superfícies: texto/estados ≥4,5:1,
  foco e borda de controle ≥3:1, texto branco dos botões ≥4,5:1.
- Preferência ausente/inválida, acesso bloqueado e erro de gravação em testes puros.
- Electron real: Claro em perfil vazio, troca pelos radios, recarga do renderer,
  17 contextos × seis resoluções × quatro zooms por tema e ambiente.
- Seções financeiras: destino correto, aria-current e ausência de sublinhado.
- Restauração A/B e reinicialização real: primeira abertura e segunda abertura
  mantêm Escuro; após escolher Claro, a terceira abertura mantém Claro.
- Diálogo de restauração nos dois temas em quatro combinações por ambiente.
  Durante essa captura o harness alterna apenas o atributo de apresentação;
  a escolha persistida permanece Escuro e os comandos do diálogo não são alterados.

Implementação e validação técnica concluídas; aguardando validação manual do proprietário. Resultados reais abaixo, sem commit/push.

## Checklist manual

1. No PowerShell do VS Code, crie um perfil exclusivo:

   ```powershell
   $env:MNR_UI_TEST_RUN = 'ui-temas-manual-' + (Get-Date -Format yyyyMMddHHmmss)
   npm.cmd run dev
   ```

2. Sem preferência anterior, confira o tema Claro, inclusive selects e campos.
3. Em Configurações → Aparência, escolha Escuro. Confira aplicação imediata.
4. Feche e abra novamente usando o mesmo terminal/perfil. Confira Escuro.
5. Escolha Claro, feche e reabra; a escolha deve permanecer Claro.
6. Percorra Dashboard, Produtos, Estoque, Vendas, Financeiro, Compras, Clientes,
   Fornecedores e Relatórios. Confira foco visível e leitura das tabelas.
7. No Financeiro, alterne as duas seções; confira destaque ativo e preservação
   dos comandos. Os atalhos contextuais devem parecer ações, sem sublinhado HTML.
8. Teste filtros, paginação, formulário inválido e cancelamento de confirmação.
9. Teste Tab/Shift+Tab e a seleção do tema pelas setas do teclado nos radios.
10. Reduza a janela a 640×480 e teste zoom 125/150/200%, com rolagem local das tabelas.
11. No perfil exclusivo, faça backup A, altere dados B e restaure A. Confira
    primeira abertura, dados/fotos restaurados e permanência do tema escolhido.
12. Feche e remova somente a variável do terminal: `Remove-Item Env:MNR_UI_TEST_RUN`.
    O recorte automatizado é `npm.cmd run test:temas`. Não faça ensaios destrutivos
    na base habitual. Preserve backup externo antes de atualizar os dados usuais.

## Limitações

O tema não altera a aparência dos diálogos nativos do Windows, que seguem o sistema
operacional. Não há sincronização entre perfis/origens ou inclusão dessa preferência
nos backups comerciais. Não se declara auditoria WCAG completa nem homologação
de Windows 11 sem execução nesse sistema. Nenhum commit/push será realizado.

## Resultados reais

Em 27/11/2026, Windows 10 Pro x64 build 19045, Electron 43.8.6, Node 26.13.0 e Angular 22.2.4. Os **260 testes gerais** passaram, além dos smokes de cadastro e inicialização incluídos em npm test. Os três testes focados de contraste/preferência fazem parte desse total. A suíte UI completa existente e o recorte test:temas também passaram. Nenhuma asserção existente foi removida.

| Ambiente | Tema  | Combinações de páginas | Diálogos |
| -------- | ----- | ---------------------- | -------- |
| local    | light | 408                    | 4        |
| local    | dark  | 408                    | 4        |
| http     | light | 408                    | 4        |
| http     | dark  | 408                    | 4        |
| package  | light | 408                    | 4        |
| package  | dark  | 408                    | 4        |

São **2448 combinações** (17 contextos × 6 resoluções × 4 zooms × 2 temas × 3 ambientes) e **24 verificações de diálogo**. As medidas verificam overflow, altura útil, labels, navegação ativa e ausência de quebra dos textos monetários. Não equivalem a uma auditoria completa de todos os pixels/estados.

Nos três ambientes foi observado Claro sem preferência, troca por controles reais de Configurações, recarga preservando Claro/Escuro e novas instâncias do Electron preservando a escolha: primeira abertura automática após restauração Escuro, segunda abertura Escuro e terceira abertura Claro depois da nova escolha. Os arquivos .cache/themes/{local,http,package}-result.json registram essa prova.

O ciclo de restauração comparou dados A, ausência do produto exclusivo B e proteção pré-restauração B; verificou fotos, financeiro, 13 indicadores e reabriu 16 relatórios por leitores independentes, mais quatro XLSX e um CSV do catálogo em cada ambiente. O perfil e a origem permaneceram os mesmos durante cada ciclo. Os testes gerais incluem migrações, segurança IPC, falhas/interrupção e regras comerciais já existentes.

Pack e verify-package passaram. Os recursos de produção permaneceram no ASAR, scripts/fixtures/caches ficaram fora e o smoke executou o Windows x64 empacotado com offline emulado. Isso não é teste físico sem rede nem homologação de Windows 11.

### Evidências e inspeção visual

Foram inspecionadas **22 capturas finais**, incluindo as telas principais em
Claro, Dashboard/Produtos/Financeiro/Configurações em Escuro, gráficos, janela
pequena e diálogos nos dois temas, além de Configurações/diálogo no ASAR.
O índice oferece **40 pares Claro/Escuro**. O manifesto guarda cópias das imagens
vistas e seus hashes SHA-256, distinguindo inspeção visual de geração automática.
Na retomada não foi encontrado defeito que exigisse alterar produção: somente
os testes incompletos, as evidências e a documentação foram finalizados.

O índice de comparação Claro/Escuro está em [.cache/themes/index.html](../.cache/themes/index.html). As imagens informam resolução e zoom no nome; JSONs por tema/ambiente contêm as medidas. A relação das capturas efetivamente inspecionadas e suas cópias/hash fica em `.cache/themes/inspected.json`. As demais capturas foram geradas/verificadas pelo harness e permanecem disponíveis ao proprietário. A validação final de conforto, redação e uso diário continua humana.

### Arquivos desta solicitação

Criados:

- `src/app/core/theme-preference.ts`
- `src/app/core/theme.service.ts`
- `scripts/theme-scenario.mjs`
- `scripts/theme-index.mjs`
- `tests/theme-preference.test.cjs`
- `docs/polimento-visual-temas.md`
- `docs/checkpoint-revisao-visual-temas.md`

Refinados sobre o trabalho anterior preservado:

- `src/main.ts`
- `src/styles/_tokens.scss`
- `src/styles.scss`
- `src/styles/_primitives.scss`
- `src/styles/_catalog.scss`
- `src/app/core/shell/shell.scss`
- `src/app/shared/ui/card.ts`
- `src/app/shared/ui/confirm.ts`
- `src/app/features/perfumes/photo.ts`
- `src/app/features/settings/settings.ts`
- `src/app/features/settings/settings.html`
- `src/app/features/settings/settings.scss`
- `src/app/features/financeiro/lista.html`
- `src/app/features/financeiro/detalhe.html`
- `src/app/features/compras/lista.html`
- `src/app/features/vendas/lista.html`
- `scripts/backup-restauracao-smoke.mjs`
- `scripts/visual-scenario.mjs`
- `tests/design-system.test.cjs`
- `package.json`
- `README.md`

A mudança de package.json é somente o script test:temas adicional ao test:visual anterior. Não houve alteração de dependências/lockfile, Electron/preload, contratos compartilhados, schema 6, migrações, caminhos, custo médio, financeiro, política de backup, formato de arquivos ou mecanismo de restauração.

## Comandos e logs finais

Logs em `.cache/backup-auto-checks-2026-11-27T15-10-24-847Z`, horários UTC (local UTC−3). Bateria executada após o último ajuste de produção nos filtros/backdrops. O recorte exploratório anterior `.cache/backup-auto-checks-2026-11-27T15-07-34-480Z` também passou, mas não substitui esta versão final.

| Comando                                                                                                     | Início UTC               | Fim UTC                  | Código / log                                                  |
| ----------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------ | ------------------------------------------------------------- |
| `npm.cmd run typecheck`                                                                                     | 2026-11-27T15:10:24.849Z | 2026-11-27T15:10:32.642Z | 0 / .cache/backup-auto-checks-2026-11-27T15-10-24-847Z/01.log |
| `npm.cmd run lint`                                                                                          | 2026-11-27T15:10:32.643Z | 2026-11-27T15:10:39.562Z | 0 / .cache/backup-auto-checks-2026-11-27T15-10-24-847Z/02.log |
| `npm.cmd run format:check`                                                                                  | 2026-11-27T15:10:39.562Z | 2026-11-27T15:10:57.450Z | 0 / .cache/backup-auto-checks-2026-11-27T15-10-24-847Z/03.log |
| `npm.cmd run build`                                                                                         | 2026-11-27T15:10:57.451Z | 2026-11-27T15:11:09.476Z | 0 / .cache/backup-auto-checks-2026-11-27T15-10-24-847Z/04.log |
| `npm.cmd test`                                                                                              | 2026-11-27T15:11:09.477Z | 2026-11-27T15:14:31.236Z | 0 / .cache/backup-auto-checks-2026-11-27T15-10-24-847Z/05.log |
| `npm.cmd run test:ui`                                                                                       | 2026-11-27T17:44:51.798Z | 2026-11-27T17:48:49.622Z | 0 / .cache/backup-auto-checks-2026-11-27T17-44-51-796Z/01.log |
| `npm.cmd run test:temas`                                                                                    | 2026-11-27T17:48:49.623Z | 2026-11-27T17:51:00.442Z | 0 / .cache/backup-auto-checks-2026-11-27T17-44-51-796Z/02.log |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --development` | 2026-11-27T17:51:00.443Z | 2026-11-27T17:53:08.797Z | 0 / .cache/backup-auto-checks-2026-11-27T17-44-51-796Z/03.log |
| `npm.cmd run pack`                                                                                          | 2026-11-27T17:53:08.798Z | 2026-11-27T17:54:31.152Z | 0 / .cache/backup-auto-checks-2026-11-27T17-44-51-796Z/04.log |
| `node scripts/verify-package.mjs`                                                                           | 2026-11-27T17:54:31.153Z | 2026-11-27T17:54:31.658Z | 0 / .cache/backup-auto-checks-2026-11-27T17-44-51-796Z/05.log |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --package`     | 2026-11-27T17:54:31.659Z | 2026-11-27T17:56:27.315Z | 0 / .cache/backup-auto-checks-2026-11-27T17-44-51-796Z/06.log |
| `node scripts/theme-index.mjs`                                                                              | 2026-11-27T17:56:27.316Z | 2026-11-27T17:56:27.404Z | 0 / .cache/backup-auto-checks-2026-11-27T17-44-51-796Z/07.log |

A bateria foi pausada por solicitação do proprietário após os cinco primeiros comandos. O 06.log original é incompleto e não foi aprovado. A retomada repetiu test:ui desde o início e completou os sete passos restantes em `.cache/backup-auto-checks-2026-11-27T17-44-51-796Z`, mantendo o ledger anterior imutável. A coluna de log identifica a origem de cada resultado.
