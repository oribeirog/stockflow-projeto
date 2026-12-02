# Pré-5.2 C — Revisão Visual e Usabilidade do MNR Gestão

## Diagnóstico inicial, antes das alterações de componentes

Em 27/11/2026: Git limpo, HEAD `3799365 feat: implementa planilhas de catalogo com listas dinamicas`.
AGENTS e README lidos; commit de planilhas confirmado. Schema 6 e serviços de
negócio permanecem fora desta revisão. Nenhum commit/push será executado.

Angular standalone, rotas lazy e guards canDeactivate já protegem intenções
comerciais. A interface usa componentes MNR, SCSS e tokens locais, sem framework
visual externo. Gráficos são SVG próprios com tabela alternativa e geometria
separada dos 13 métodos gerenciais; nenhuma biblioteca gráfica será adicionada.
Os testes usam IDs, labels, texto e seletores semânticos; estes serão preservados.

| Tela / função                    | Componentes atuais                       | Problema observado no código                                                                                 | Prioridade | Correção proposta                                           | Risco                                 |
| -------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------- | ----------------------------------------------------------- | ------------------------------------- |
| Shell e sidebar                  | Shell, Icon, RouterLink                  | Cabeçalho alto, duplicação de títulos, pouco espaço em zoom; menu rola inteiro                               | Alto       | Cabeçalho compacto, hierarquia, área de conteúdo preservada | Médio: foco e navegação               |
| Design System                    | Button, Field, Card, Badge, ContentState | Só duas variantes; estilos de controles duplicados; ausência de perigo; tokens inexistentes usados no backup | Alto       | Tokens coerentes, variantes e primitives compartilhadas     | Médio: todas as páginas               |
| Produtos, clientes, fornecedores | catalog.scss, Photo                      | Tabelas viram blocos em 850px; linhas largas; ações pouco distintas                                          | Alto       | Tabela semântica com scroll local, densidade e ações claras | Médio: seletores e leitura            |
| Editores / categorias / marcas   | Field, ReferencePicker, PhotoEditor      | Agrupamento existe; bordas/padding e mensagens variam                                                        | Médio      | Formulários e selects consistentes, foto e feedback         | Baixo: apresentação                   |
| Compras e vendas                 | Button, Field, tabelas, Confirm          | SCSS duplicado, links de ação com aparência de texto, vários primários                                       | Alto       | Estilos operacionais comuns e hierarquia por contexto       | Médio: confirmação e foco             |
| Financeiro e correções           | estilos de vendas, Confirm               | Ações de estorno/cancelamento sem diferenciação; números à esquerda                                          | Alto       | Perigo explícito, numéricos alinhados, tabelas preservadas  | Alto: interpretação; domínio intocado |
| Estoque / contagem / estorno     | catálogo, fieldsets, Confirm             | Histórico colapsado como cartões; muitas ações equivalentes                                                  | Alto       | Scroll local, revisão e ações sensíveis claras              | Médio                                 |
| Dashboard                        | Card, SVG e tabelas próprias             | Densidade desigual, quatro KPIs estreitos e tipografia variável                                              | Médio      | Grid com largura mínima, hierarquia e números tabulares     | Baixo: cálculos intocados             |
| Relatórios                       | Card, selects, notices                   | Filtros e mensagens usam padrões distintos                                                                   | Médio      | Mesmos controles e feedback; modelos intocados              | Baixo                                 |
| Planilhas                        | Card, Button, tabela                     | Importar compete com cadastrar; resumo textual e diferenças pouco separadas                                  | Alto       | Ações secundárias e resumo/diferenças legíveis              | Médio: IDs e intenção preservados     |
| Backup / configurações           | BackupNotice, Card, Confirm              | Banner ocupa altura essencial; --danger/--text-muted não definidos                                           | Alto       | Aviso contido, estados e restauração diferenciados          | Alto: recuperação não será alterada   |
| Modais                           | dialog nativo, Confirm                   | Estilos repetidos; foco/restauração precisa conferência em janela curta                                      | Alto       | Limites, rolagem, foco e tom coerentes                      | Médio: guards mantidos                |

Não foi identificado pelo código um erro comercial que justifique alterar
serviços ou contratos. Capturas e auditoria real vão complementar esse inventário.

## Estado de execução

Implementação e validação técnica concluídas; aguardando a validação manual do proprietário. As evidências abaixo não constituem homologação final ou auditoria WCAG completa. HEAD preservado, sem commit/push.

## Implementação: direção visual e fundação

A identidade MNR Gestão e o tema escuro foram mantidos. A revisão usa superfícies
azul-grafite, azul para ação principal, bordas discretas e números tabulares.
Não há framework novo, CDN, fonte remota, biblioteca de gráficos ou dependência nova.
O símbolo de Produtos passou de frasco a etiqueta, mantendo o nome técnico do ícone.

| Fundação    | Resultado                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------ |
| Tokens      | background #0D1420, surface #162032, raised #1E2B40, navegação #111927                     |
| Texto       | principal #F2F5FB, secundário #BAC6D9; Segoe UI local e fallback do sistema                |
| Tipografia  | 13px auxiliar, 14px corpo, 18px seção, 26px página; números tabulares                      |
| Ações       | primário #175FCE, perigo #B42336; hover sem simular botão habilitado quando disabled       |
| Controles   | 40px, borda #71829C, raio 6px; foco #8FC1FF com outline visível                            |
| Superfícies | raio 10px, espaçamentos de 4/8/12/16/20/24/32px; sombra somente no diálogo                 |
| Estados     | texto e semântica continuam distinguindo erro, sucesso, aviso, selecionado e processamento |

`_primitives.scss` centraliza controles, tabelas, feedback e estrutura operacional
por mixins **aplicados explicitamente** aos componentes. Compras e Vendas deixaram
de manter duas cópias do mesmo SCSS. Catálogo, editores, relatórios e Dashboard
reutilizam a fundação; `_inline-controls.scss` atende componentes com templates
inline. A encapsulação Angular permanece ativa. Não foi criado reset indiscriminado
de formulários externos nem alterada a arquitetura de componentes lazy.

Button agora reconhece primary, secondary, tertiary e danger. A ação principal
do catálogo continua Cadastrar produto; importar, modelo e exportação são apoio.
Links que navegam continuam links semânticos, com aparência de ação onde cabível;
os comandos continuam botões nativos. Navegação para cancelamento/estorno e
confirmações sensíveis possuem diferenciação visual, sem executar ações novas.

## Estrutura, navegação e telas operacionais

O shell passou a cabeçalho compacto com título e descrição da seção. O foco
programático no título e a seleção `aria-current=page` foram preservados. Em
janelas curtas a descrição não essencial é recolhida; sidebar continua rotulável,
com títulos/aria-label nos ícones, menu expansível e rolagem própria. Em zoom alto
a barra compacta evita rolagem horizontal da navegação. Um erro tipográfico no
título documental de Vendas foi corrigido, sem mudar rotas ou guards.

Produtos, Pessoas e Estoque mantêm tabelas semânticas em janelas menores, em vez
de converter todas as células em blocos. Contêineres de tabela têm rolagem local,
região nomeada e acesso por teclado. Nenhum campo financeiro foi ocultado ou
abreviado silenciosamente. Cabeçalhos receberam scope quando ausente; classes
numéricas alinham preços, custos, quantidades e saldos à direita, sem modificar
os valores produzidos pelos formatadores existentes.

Os formulários conservam labels, obrigatoriedade, mensagens associadas, IDs,
valores e validações. Inputs/selects/textarea usam a mesma fundação, inclusive
nos seletores de Categoria/Marca, fotografia, planilhas e backup recorrente.
Field mantém `aria-invalid` e `aria-describedby`; campos desabilitados permanecem
nativos. O pipeline de imagens não foi alterado: somente controles e composição
visual do editor foram revisados.

Compras, Vendas, Financeiro, recebimentos, correções e ajustes usam os mesmos
comandos e estados de intenção. Não foram modificados cálculos, contratos,
serviços, SQL, datas comerciais ou validações de elegibilidade. Revisões,
desabilitação durante gravação, resposta incerta e replay continuam existentes.

## Dashboard e gráficos

A grade de KPIs usa largura mínima adaptável; a hierarquia de valores e números
tabulares foi consolidada. Filtros e referência temporal ocupam menos espaço
em desktop largo, preservando todos os textos de coorte, fluxo e posição atual.
O atalho de relatórios é uma ação secundária de navegação.

Os gráficos continuam SVG próprios. Em áreas estreitas, a figura pode rolar
horizontalmente por teclado, preservando eixos/rótulos em vez de comprimir
indefinidamente o desenho. A tabela alternativa com todos os pontos permanece.
Nenhuma geometria monetária, agregação, consulta gerencial ou indicador mudou.

## Planilhas, backup e feedback

As ações de planilhas foram subordinadas à ação principal de cadastro. A prévia
tem resumo destacado e diferenças anteriores/novas distinguíveis; textos, IDs,
checkboxes, paginação e comandos permanecem os mesmos. Contrato MNR-CATALOGO-V1,
listas de Excel, parser, identidade Origem/ID e transação não foram alterados.

O aviso de backup tem altura limitada com rolagem própria em janelas curtas,
mantendo mensagem, ação de proteção e adiamento com motivo. A área principal
não precisa competir com um banner de altura ilimitada. Erro/processamento têm
bordas de estado, além do texto. Os aliases de cor usados pelo backup passaram
a existir no conjunto de tokens. O botão de restaurar e a confirmação explícita
são visualmente de perigo; a inspeção continua separada da ativação.

Card e ContentState passaram a composição/espaçamento coerentes. Erros têm
diferenciação visual e textual; estados vazios e carregando mantêm as orientações
e os papéis alert/status. Nenhum sucesso é emitido por CSS ou por uma nova
notificação: as mensagens continuam vinculadas aos resultados reais existentes.

Confirm permanece baseado em dialog nativo, agora com descrição associada e
variante de perigo opcional. O retorno de foco só ocorre se o foco foi perdido
e o elemento de origem ainda existir e estiver habilitado; não disputa foco
com o destino explícito do componente pai. O modal mantém limites/rolagem e os
guards anteriores. Não foi criada uma forma de fechar operações incertas.

## Acessibilidade, responsividade e limites

`tests/design-system.test.cjs` calcula contraste a partir dos tokens reais:
texto normal e estados contra as quatro superfícies ≥4,5:1; texto branco das
ações ≥4,5:1; foco e bordas de controle ≥3:1. Não se usa somente cor para estado.
Preferência de movimento reduzido continua atendida; não há animação nova custosa.

O harness visual percorre 17 contextos com seis áreas de conteúdo físicas
(1920×1080, 1366×768, 1280×720, 1000×700, 800×600, 640×480) e zoom equivalente
100/125/150/200%, totalizando 408 combinações por ambiente. Usa tamanho nativo
e emulação CDP do viewport; a moldura Windows fica fora da captura de conteúdo.
Verifica overflow global/da área principal, altura útil, seleção única da
navegação e presença de labels/nome acessível nos controles. Tabelas e gráficos
podem rolar em seus próprios contêineres sem reprovação indevida.

O diálogo real de restauração também é conferido em quatro combinações, incluindo
640×480 a 200%: limites, foco dentro do modal e botão de confirmação alcançável.
Os smokes comerciais existentes continuam cobrindo Tab, Shift+Tab, Enter, Escape,
cancelamento, retorno de foco, duplo acionamento e resposta perdida após commit.

Isso não é uma auditoria WCAG completa. Leitor de tela, todas as combinações de
alto contraste do Windows, outras fontes, escala física de monitores diferentes
e Windows 11 precisam de homologação humana específica. Os valores de zoom
documentados são os efetivamente exercitados pelo harness, não um layout mobile.

## Evidências antes/depois e dificuldades do harness

As primeiras capturas foram feitas antes de alterar componentes. Uma referência
adicional foi compilada do arquivo Git do HEAD 3799365 em
`.cache/visual/baseline-app`, com dependências locais compartilhadas e perfis
exclusivos; somente o harness externo de captura foi acrescentado. Não houve
checkout destrutivo nem substituição dos arquivos em trabalho.

O arquivo Git não inclui `.git`. A ausência desse diretório na referência extraída
causou erro de destino nos helpers de publicação que verificam os diretórios
protegidos. Foi criado somente o diretório vazio de fixture nessa cópia isolada,
representando o caminho existente no repositório real. Nenhuma verificação do
aplicativo foi desativada. As tentativas falhas e a repetição aprovada ficaram
nos ledgers da própria baseline. Não foram classificadas como defeito financeiro.

Antes, a medição de 640×480 a 200% deixava somente 40px CSS para a área principal;
na primeira auditoria depois, o mínimo passou a 123px CSS. A primeira rodada
percorreu 264 combinações em 11 contextos, antes de ampliar para os 17 finais.
Esses resultados intermediários não substituem a bateria final.

Arquivos: `.cache/visual/before/local`, `.cache/visual/after/{local,http,package}`.
Os nomes dos PNG informam tela, resolução e zoom; index.json contém as medições
de cada combinação, e dialog.json as do modal. `node scripts/visual-index.mjs`
gera `.cache/visual/index.html`, comparação offline lado a lado e links para
as imagens completas. São dados fictícios; fotografias reais do proprietário
não foram incorporadas.

## Performance e invariantes

Nenhuma biblioteca visual ou de ícones foi acrescentada. Rotas lazy, signals,
estratégias de carregamento e serviços existentes foram preservados. A revisão
não acrescenta polling, requisições de rede ou consultas para decorar telas.
Os smokes usam os serviços oficiais e comparam dados, fotografias, custos,
documentos e indicadores depois das operações e reabertura.

O Git deve continuar sem diferenças em `electron`, `shared`, migrações e lockfile.
A única mudança de package.json é o script test:visual. A validação de pacote
existente é mantida; scripts, fixtures e caches não entram no ASAR. Desempenho
de navegação é observado no harness, sem prometer capacidade não medida nem
atribuir tempo de geração/exportação ao renderer.

## Checklist manual pelo VS Code

1. Preserve um backup externo válido antes de atualizar/abrir a base habitual.
   Faça este roteiro em perfil isolado. No terminal PowerShell do repositório:

   ```powershell
   $env:MNR_UI_TEST_RUN = 'ui-visual-manual-' + (Get-Date -Format yyyyMMddHHmmss)
   npm.cmd run dev
   ```

2. Confira MNR Gestão, título da página e navegação ativa. Use Tab/Shift+Tab,
   Enter e Escape. Reduza a janela; abra/recolha a sidebar e confira o foco.
3. No Dashboard, confira período/cliente, indicadores, coorte/fluxo/posição,
   gráficos e tabelas de dados. Teste filtro sem movimentos e atualização.
4. Em Produtos, confira a prioridade de Cadastrar produto e os apoios de
   planilhas. Pesquise, altere situação e navegue pela paginação.
5. Cadastre produto fictício, categorias/marcas e informações comerciais;
   provoque um campo inválido e confira mensagem e preservação do preenchimento.
6. Selecione uma foto JPG/PNG/WebP de teste, confira prévia, salve, substitua,
   desfaça e remova ao salvar. Não use fotografias privadas como fixtures.
7. Confira Clientes e Fornecedores: cadastro, edição, ativo/inativo e filtros.
8. Baixe modelo XLSX; confira as listas de Unidade, Status, Categoria e Marca.
   Preencha cinco produtos de teste e importe sem confirmar imediatamente.
9. Confira novos/atualizações/inalterados/erros e valores anteriores/novos.
   Teste consentimento de classificações novas e cancelamento da prévia.
10. Confirme um lote válido. Exporte e reimporte sem alterações; não devem surgir
    duplicatas. Uma alteração de preço não deve alterar estoque ou vendas antigas.
11. Em Compras, use forma ativa e fornecedor fictício, revise e confirme entrada.
    Confira totais, pagamento e consulta do documento.
12. Em Estoque, confira saldo e custo oficial, histórico com rolagem local e
    contagem/ajuste de um produto de teste. Estorne somente uma operação elegível.
13. Crie venda com mercadoria disponível, confira quantidades, descontos e revisão.
    O botão não deve permitir duplo acionamento durante a gravação.
14. Registre recebimento parcial no perfil de teste; confira saldo, documentos e
    navegação entre Vendas e Financeiro.
15. Abra correções/reembolsos/estornos elegíveis. Confira motivo, revisão e tom
    de perigo. Cancele um diálogo e confira retorno de foco e ausência de gravação.
16. Gere relatórios Excel/PDF e confira nomes, totais e arquivo salvo. Teste erro
    recuperável de seleção/destino sem gravar sobre arquivos importantes.
17. Configure backup recorrente numa pasta de testes autorizada. Confira dias,
    última cópia, estado, retenção e aviso. Use o harness para simular dias;
    não altere o relógio global nem os arquivos da política habitual.
18. Faça backup A, altere para B, restaure A no perfil isolado. Leia o aviso,
    confirme e observe a primeira reinicialização automática, dados e fotos.
    Confira segunda abertura e a proteção do estado anterior.
19. Redimensione nas seis resoluções e amplie 125/150/200%. Confira acesso às
    tabelas por teclado, rolagem dos modais e botões essenciais. Amplie as
    capturas pelo índice HTML para comparação com a referência.
20. Feche o aplicativo e limpe somente a variável do terminal de teste:
    `Remove-Item Env:MNR_UI_TEST_RUN`. Para repetir a automação:
    `npm.cmd run test:visual`; HTTP:
    `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --visual=after --development`.
    ASAR: `npm.cmd run pack`, `node scripts/verify-package.mjs` e
    `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --visual=after --package`.
    Os scripts criam seus próprios perfis; não alteram LOCALAPPDATA globalmente.

## Pendências e validação humana

Revisão visual, teclado e conteúdo nas rotinas reais da loja ainda dependem do
proprietário. Windows 11, instalador, licenciamento, sincronização, mobile e
homologação final não são entregues por esta etapa. Não há alegação de WCAG completa
nem de teste físico sem rede; offline no ASAR é emulado no Chromium.

## Resultados finais reais

Em 27/11/2026, Windows 10 x64 build 19045, Electron 43.8.6, Node 26.13.0 e Angular 22.2.4. O build e a suíte geral aprovaram **258 testes** (257 anteriores e um grupo de contraste), além dos smokes Angular/desktop incluídos. A suíte UI existente passou integralmente. O recorte de planilhas continua coberto pelos testes gerais e pelos três ciclos visuais reais; não se somam recortes sobrepostos para inflar o total.

Foram concluídos com código 0 todos os 14 comandos da repetição final: typecheck, lint, formatação, build, testes gerais, UI, visual local/HTTP, pack, verify-package, visual ASAR, backups legítimos antigos dos schemas 5/6 no ASAR e geração do índice. Essa repetição ocorreu depois da última alteração isolada no CSS da tabela alternativa dos gráficos. A primeira bateria também aprovou os recortes específicos de catálogo, fotografias JPEG/PNG/WebP/JFIF, financeiro, consolidações de estoque/gerencial, relatórios/exportações e backup/restauração. Essas áreas não receberam alterações depois dos respectivos testes; os recortes de interface afetados pelo CSS do gráfico foram repetidos integralmente. Os dois ledgers abaixo distinguem esses resultados, incluindo a tentativa ASAR inicialmente falha.

### Auditoria de páginas e diálogos

| Ambiente | Página × resolução × zoom | Modal | Menor altura útil CSS | Mediana até host DOM (ms) | Máximo até host DOM (ms) |
| -------- | ------------------------- | ----- | --------------------- | ------------------------- | ------------------------ |
| local    | 408                       | 4     | 123                   | 39.98                     | 74.29                    |
| http     | 408                       | 4     | 123                   | 33.49                     | 49.67                    |
| package  | 408                       | 4     | 123                   | 35.70                     | 43.66                    |

São **1224 combinações de páginas** e **12 combinações do diálogo** nos três ambientes. Todos passaram por overflow, altura, labels, seleção ativa e ausência de quebra de moeda nas células verificadas. As tabelas alternativas dos gráficos foram abertas explicitamente. A medição de abertura inclui RPC CDP até a detecção do componente; não mede usuário até todas as consultas assíncronas terminarem, não é benchmark de banco e não permite afirmar desempenho para milhões de registros. Pausas de captura não entram nessa medição.

Os três ciclos confirmaram produtos importados, reimportação sem alterações, bloqueio de duplicidade/resposta perdida, backup recorrente, restauração A/B, primeira abertura automática correta, segunda abertura A, ausência de B no estado ativo e proteção exatamente B. Cada ciclo reabriu 16 relatórios por leitores independentes e quatro XLSX/um CSV de catálogo. Os demais recortes gerenciais validaram seus arquivos pelos leitores próprios. A primeira reinicialização em desenvolvimento supervisionado também foi executada pelo script de backup.

### Falhas identificadas e correções

- O smoke ASAR da primeira bateria parou na checagem adicional de moeda: a tabela alternativa dos gráficos tinha seu próprio CSS e ainda permitia quebrar R$ 300,00 e R$ 250,00 em 640×480/200%. A correção de uma linha (white-space: nowrap) ficou restrita ao td numérico de chart.scss. Não mudou DTO, indicador, geometria ou valor. O harness passou a abrir as tabelas explicitamente e registrar capturas dashboard-dados. A primeira bateria foi preservada com o erro e não foi contada como concluída.
- A inspeção visual mostrou valores monetários da coluna Original quebrados em linhas no Financeiro. A correção foi dar largura mínima às células e marcar valores formatados como numéricos sem quebra, mantendo o scroll no contêiner. Não mudou qualquer valor ou cálculo.
- A checagem de modais inicialmente mantinha o mesmo botão focado entre redimensionamentos. Nessa condição o navegador não refazia a rolagem; isso também ocorreu no HEAD anterior. O teste agora percorre novamente o foco dentro do modal e exige, sem remover asserções, que o botão esteja visível e o foco contido. A repetição passou em 200%.
- Os erros da baseline extraída sem .git foram de montagem da fixture; a configuração do aplicativo não foi enfraquecida.

Logs intermediários e falhos preservados: `.cache/backup-auto-checks-2026-11-27T12-45-35-988Z`, `.cache/backup-auto-checks-2026-11-27T12-55-30-825Z` e os ledgers em `.cache/visual/baseline-app/.cache/backup-auto-checks-*`. A baseline final dos 17 contextos passou em `.cache/visual/baseline-app/.cache/backup-auto-checks-2026-11-27T12-44-44-839Z`. Nenhum comando interrompido foi contado como aprovado.

### Inspeção visual e validação humana

Capturas representativas foram inspecionadas no estado anterior e posterior, incluindo Dashboard, Produtos, Financeiro, editor de compra, prévia de planilhas, backup e diálogo em 640×480/200%. A lista de capturas inspecionadas fica em `.cache/visual/inspected.json`. O índice offline está em `.cache/visual/index.html`, com resolução/zoom nos nomes dos arquivos. A inspeção automatizada/visual não substitui o checklist do proprietário, leitor de tela ou homologação de Windows 11.

### Arquivos criados e modificados

- `README.md`
- `package.json`
- `scripts/backup-restauracao-smoke.mjs`
- `src/app/core/navigation.ts`
- `src/app/core/shell/shell.html`
- `src/app/core/shell/shell.scss`
- `src/app/features/compras/compras.scss`
- `src/app/features/compras/correcao.html`
- `src/app/features/compras/correcoes.html`
- `src/app/features/compras/editor.html`
- `src/app/features/compras/lista.html`
- `src/app/features/dashboard/chart.scss`
- `src/app/features/dashboard/chart.ts`
- `src/app/features/dashboard/dashboard.html`
- `src/app/features/dashboard/dashboard.scss`
- `src/app/features/estoque/detalhe.html`
- `src/app/features/estoque/estoque.html`
- `src/app/features/estoque/estorno.html`
- `src/app/features/financeiro/detalhe.html`
- `src/app/features/financeiro/lista.html`
- `src/app/features/financeiro/operacao.html`
- `src/app/features/financeiro/receber.html`
- `src/app/features/perfumes/editor.html`
- `src/app/features/perfumes/perfumes.html`
- `src/app/features/perfumes/photo-editor.ts`
- `src/app/features/perfumes/planilhas.ts`
- `src/app/features/pessoas/pessoas.html`
- `src/app/features/relatorios/relatorios.scss`
- `src/app/features/settings/backup.html`
- `src/app/features/settings/recurring-backup.ts`
- `src/app/features/settings/settings.html`
- `src/app/features/vendas/correcao.html`
- `src/app/features/vendas/editor.html`
- `src/app/features/vendas/lista.html`
- `src/app/features/vendas/vendas.scss`
- `src/app/shared/ui/backup-notice.ts`
- `src/app/shared/ui/button.scss`
- `src/app/shared/ui/button.ts`
- `src/app/shared/ui/card.ts`
- `src/app/shared/ui/confirm.ts`
- `src/app/shared/ui/content-state.ts`
- `src/app/shared/ui/field.scss`
- `src/app/shared/ui/icon.ts`
- `src/app/shared/ui/reference-picker.ts`
- `src/styles.scss`
- `src/styles/_catalog.scss`
- `src/styles/_tokens.scss`
- `docs/pre-5.2-c-revisao-visual.md`
- `scripts/visual-index.mjs`
- `scripts/visual-scenario.mjs`
- `src/styles/_inline-controls.scss`
- `src/styles/_primitives.scss`
- `tests/design-system.test.cjs`

O Git confirma ausência de alterações em Electron, contratos compartilhados, migrações e lockfile. Nenhuma regra comercial/financeira, identidade, diretório persistente, arquivo de backup ou algoritmo de custeio foi modificado. As alterações de scripts são de testes e evidências, fora do ASAR.

## Anexo — comandos, horários e logs da bateria final

### Referência final com o mesmo harness

A captura da versão anterior foi repetida com as tabelas alternativas abertas e
o mesmo percurso de foco da versão final. O comando
`node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --visual=before`
concluiu com código 0 no ledger
`.cache/visual/baseline-app/.cache/backup-auto-checks-2026-11-27T13-44-01-650Z/results.json`.
Os arquivos foram copiados para a referência do índice, sem modificar o código
HEAD arquivado. São 34 observações antes (17 contextos × duas combinações) e
41 pares de PNG no [índice de comparação](../.cache/visual/index.html).

A referência apresentou quebra de moeda em sete observações de seis contextos,
incluindo Financeiro a 1366×768/100%. Na versão final são zero nas 1224 observações.
A menor área útil passou de 40 para 123px CSS. A referência já não apresentava
overflow horizontal global: a melhoria demonstrada é de espaço, legibilidade e
consistência, não uma alegação de eliminar overflow que não existia.

As 24 capturas efetivamente inspecionadas têm cópias preservadas e hashes SHA-256
em `.cache/visual/inspection`, indexadas por `.cache/visual/inspected.json`,
inclusive tabelas dos gráficos e diálogo ASAR. Isso permite distinguir inspeção
visual real das demais medições automatizadas.

### Repetição após a última alteração de produção

Horários UTC; local UTC−3. Logs completos em `.cache/backup-auto-checks-2026-11-27T13-29-15-356Z`, ledger results.json com início/fim e código.

| Comando                                                                                                           | Início UTC   | Fim UTC      | Código / log |
| ----------------------------------------------------------------------------------------------------------------- | ------------ | ------------ | ------------ |
| `npm.cmd run typecheck`                                                                                           | 13:29:15.358 | 13:29:23.138 | 0 / 01.log   |
| `npm.cmd run lint`                                                                                                | 13:29:23.139 | 13:29:30.832 | 0 / 02.log   |
| `npm.cmd run format:check`                                                                                        | 13:29:30.832 | 13:29:48.682 | 0 / 03.log   |
| `npm.cmd run build`                                                                                               | 13:29:48.682 | 13:30:01.158 | 0 / 04.log   |
| `npm.cmd test`                                                                                                    | 13:30:01.159 | 13:32:52.518 | 0 / 05.log   |
| `npm.cmd run test:ui`                                                                                             | 13:32:52.518 | 13:36:28.289 | 0 / 06.log   |
| `npm.cmd run test:visual`                                                                                         | 13:36:28.289 | 13:38:07.732 | 0 / 07.log   |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --visual=after --development` | 13:38:07.732 | 13:39:42.270 | 0 / 08.log   |
| `npm.cmd run pack`                                                                                                | 13:39:42.270 | 13:40:41.889 | 0 / 09.log   |
| `node scripts/verify-package.mjs`                                                                                 | 13:40:41.889 | 13:40:42.183 | 0 / 10.log   |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --visual=after --package`     | 13:40:42.183 | 13:42:15.801 | 0 / 11.log   |
| `node scripts/backup-restauracao-smoke.mjs --legacy-schema5 --package`                                            | 13:42:15.802 | 13:42:58.861 | 0 / 12.log   |
| `node scripts/backup-restauracao-smoke.mjs --legacy-schema6 --package`                                            | 13:42:58.861 | 13:43:41.945 | 0 / 13.log   |
| `node scripts/visual-index.mjs`                                                                                   | 13:43:41.945 | 13:43:42.023 | 0 / 14.log   |

A primeira detecção da quebra de moeda ocorreu no ASAR porque a nova asserção entrou no harness depois dos smokes local/HTTP iniciais. A regra de CSS era compartilhada; não há evidência de defeito exclusivo do empacotamento. Os três ambientes foram repetidos com a mesma asserção e as tabelas alternativas abertas.

### Volume do renderer

O build da referência HEAD registrou 269,57 kB iniciais (74,83 kB estimados para transferência); o build final registrou 272,12 kB (75,32 kB estimados), aumento bruto de 2,55 kB, aproximadamente 0,95%. O CSS global passou de 1,61 a 2,80 kB; os chunks de página continuam lazy. Fontes: baseline-app/.cache/backup-auto-checks-2026-11-27T12-36-40-207Z/01.log e bateria final/04.log. Esses números são do bundle inicial, não da memória residente nem da soma de todos os chunks; o aplicativo continua offline.

### Primeira bateria e falha preservada

Logs: .cache/backup-auto-checks-2026-11-27T12-58-21-876Z. Os passos 1–18 passaram antes da última correção isolada no CSS do gráfico; o passo 19 foi interrompido com erro de apresentação. Nenhum resultado interrompido foi aprovado.

| Comando                                                                                                         | Início UTC               | Fim UTC                  | Código / log |
| --------------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------ | ------------ |
| npm.cmd run typecheck                                                                                           | 2026-11-27T12:58:21.878Z | 2026-11-27T12:58:28.424Z | 0 / 01.log   |
| npm.cmd run lint                                                                                                | 2026-11-27T12:58:28.424Z | 2026-11-27T12:58:36.265Z | 0 / 02.log   |
| npm.cmd run format:check                                                                                        | 2026-11-27T12:58:36.266Z | 2026-11-27T12:58:49.109Z | 0 / 03.log   |
| npm.cmd run build                                                                                               | 2026-11-27T12:58:49.110Z | 2026-11-27T12:59:00.908Z | 0 / 04.log   |
| npm.cmd test                                                                                                    | 2026-11-27T12:59:00.908Z | 2026-11-27T13:01:47.330Z | 0 / 05.log   |
| npm.cmd run test:ui                                                                                             | 2026-11-27T13:01:47.330Z | 2026-11-27T13:05:24.936Z | 0 / 06.log   |
| npm.cmd run test:visual                                                                                         | 2026-11-27T13:05:24.937Z | 2026-11-27T13:07:03.649Z | 0 / 07.log   |
| node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --visual=after --development | 2026-11-27T13:07:03.649Z | 2026-11-27T13:08:37.626Z | 0 / 08.log   |
| npm.cmd run test:catalogo-generalista                                                                           | 2026-11-27T13:08:37.627Z | 2026-11-27T13:11:01.394Z | 0 / 09.log   |
| npm.cmd run test:fotos-internet                                                                                 | 2026-11-27T13:11:01.394Z | 2026-11-27T13:12:38.557Z | 0 / 10.log   |
| npm.cmd run test:financeiro                                                                                     | 2026-11-27T13:12:38.558Z | 2026-11-27T13:14:07.809Z | 0 / 11.log   |
| npm.cmd run test:consolidacao-estoque                                                                           | 2026-11-27T13:14:07.810Z | 2026-11-27T13:17:10.391Z | 0 / 12.log   |
| npm.cmd run test:consolidacao-gerencial                                                                         | 2026-11-27T13:17:10.391Z | 2026-11-27T13:20:42.468Z | 0 / 13.log   |
| npm.cmd run test:relatorios                                                                                     | 2026-11-27T13:20:42.468Z | 2026-11-27T13:21:01.564Z | 0 / 14.log   |
| npm.cmd run test:exportacoes                                                                                    | 2026-11-27T13:21:01.564Z | 2026-11-27T13:22:25.220Z | 0 / 15.log   |
| npm.cmd run test:backup-restauracao                                                                             | 2026-11-27T13:22:25.220Z | 2026-11-27T13:26:26.280Z | 0 / 16.log   |
| npm.cmd run pack                                                                                                | 2026-11-27T13:26:26.280Z | 2026-11-27T13:27:39.092Z | 0 / 17.log   |
| node scripts/verify-package.mjs                                                                                 | 2026-11-27T13:27:39.093Z | 2026-11-27T13:27:39.382Z | 0 / 18.log   |
| node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --visual=after --package     | 2026-11-27T13:27:39.383Z | 2026-11-27T13:28:02.306Z | 1 / 19.log   |
