# Pré-5.2 C — Ajustes finais de 02/12/2026

## Alterações

- Produtos: tabela semântica com `colgroup`, sete faixas proporcionais e o mesmo
  alinhamento em cabeçalhos/células. Produto, Marca e Categoria permanecem à
  esquerda; Unidade/Situação/Ações centrais e Preço à direita.
- Compras: primeira faixa de documento definida, Data e Fornecedor deslocados
  para o grupo central e centralizados. Estado e Total possuem espaço próprio;
  dinheiro continua à direita. A primeira tentativa ficou estreita para badges
  com zoom 150%; a largura mínima e a distribuição foram corrigidas.
- Vendas: Data e Cliente centralizados, com posição definida pela grade;
  Estado, Modalidade e Total distribuídos em faixas próprias.
- Nova venda: **o campo “Motivo do item / venda abaixo do custo” foi removido
  do card**. A regra que expandia o último campo pela linha inteira também saiu:
  Quantidade, Preço unitário, Tipo de desconto e Desconto ficam lado a lado em
  largura adequada, com adaptação para duas/uma coluna em janelas menores.
  Remoção e foto/placeholder ficam à direita.
- A exigência comercial abaixo do custo não foi dispensada. Somente se a revisão
  oficial responder `BELOW_COST`, abre um diálogo com justificativas dos itens.
  O operador informa os motivos reais; os demais podem ficar em branco. Cancelar
  não confirma a venda nem apaga preenchimento. Continuar salva/revisa pelos
  serviços oficiais. Nenhum motivo automático ou fictício foi criado.

## O que não precisou mudar

Paleta, temas, tipografia, rotas, imagens/placeholder, comandos de remoção,
paginação, cálculos, estoque, auditoria, contratos, IPC, SQLite/migrações e
backup/restauração foram preservados. Nenhuma dependência adicionada.
HEAD inicial `3799365`; alterações locais anteriores preservadas. Sem commit,
push, reset ou descarte. Ensaios exclusivamente em perfis isolados.

## Arquivos desta rodada

- `src/styles/_primitives.scss`
- `src/app/features/perfumes/perfumes.html` e `perfumes.scss`
- `src/app/features/compras/lista.html` e `compras.scss`
- `src/app/features/vendas/lista.html`, `vendas.scss`, `editor.html` e `editor.ts`
- `src/app/shared/ui/confirm.ts` (projeção do conteúdo do diálogo)
- `scripts/vendas-scenario.cjs`, `operational-visual-scenario.mjs`,
  `redesign-geometry.mjs`, `visual-scenario.mjs` e `theme-scenario.mjs`
- `README.md` e este relatório.

O baseline dos oito arquivos iniciais está em
`.cache/ajustes-finais-20261202/before`. Não se atribui a esta rodada todo o diff
visual anterior ainda não commitado.

## Validação

Aprovados: typecheck, lint, format:check, build, smokes reais de Vendas e
Compras e o ciclo integrado de planilhas/backup/temas em Electron local. O teste
de Vendas também confere que a justificativa digitada no diálogo permanece
no item confirmado, além de cancelamento, reabertura do diálogo e revisão.

Foram verificadas **1.728 condições de layout**: 27 páginas × 8 resoluções ×
4 zooms × 2 temas, sem ocorrências geométricas. Após o último ajuste de Compras,
foram repetidas suas 64 condições e os fluxos operacionais; as outras 1.664
condições não afetadas foram preservadas. O ciclo integrado também conferiu
restauração, primeira reinicialização automática, segunda abertura e os 13
métodos gerenciais. A preferência de tema continuou persistindo após recarregar.

Inspecionei visualmente as capturas preenchidas nos dois temas e Produtos em
1366×768/125%. A inspeção não equivale à validação manual do proprietário.

Comparação geométrica em 1920×1080, zoom 100% (borda esquerda da coluna):

| Coluna               | Antes    | Depois   | Conteúdo     |
| -------------------- | -------- | -------- | ------------ |
| compras / Data       | 885.8px  | 917.0px  | Centralizado |
| compras / Fornecedor | 1001.8px | 1145.2px | Centralizado |
| vendas / Data        | 629.5px  | 688.8px  | Centralizado |
| vendas / Cliente     | 745.5px  | 917.0px  | Centralizado |

[Comparação visual](../.cache/ajustes-finais-20261202/index.html) ·
[Coordenadas completas](../.cache/ajustes-finais-20261202/geometry-comparison.json).

| Execução                                                                                                                          | Resultado | Log                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------- |
| npm.cmd run build                                                                                                                 | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-25-52-770Z/01.log) |
| Smoke integrado --planilhas-catalogo --backup-automatico --themes --correcoes-operacionais --ajustes-finais                       | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-25-52-770Z/02.log) |
| node scripts/vendas-ui-smoke.mjs                                                                                                  | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-25-52-770Z/03.log) |
| node scripts/compras-ui-smoke.mjs                                                                                                 | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-25-52-770Z/04.log) |
| npm.cmd run typecheck                                                                                                             | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-25-52-770Z/05.log) |
| npm.cmd run lint                                                                                                                  | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-25-52-770Z/06.log) |
| npm.cmd run format:check                                                                                                          | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-25-52-770Z/07.log) |
| npm.cmd run build                                                                                                                 | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-30-22-785Z/01.log) |
| Smoke integrado --planilhas-catalogo --backup-automatico --themes --correcoes-operacionais --ajustes-finais --visual-page=compras | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-30-22-785Z/02.log) |
| node scripts/compras-ui-smoke.mjs                                                                                                 | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-30-22-785Z/03.log) |
| npm.cmd run typecheck                                                                                                             | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-30-22-785Z/04.log) |
| npm.cmd run lint                                                                                                                  | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-30-22-785Z/05.log) |
| npm.cmd run format:check                                                                                                          | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T13-30-22-785Z/06.log) |

As tentativas com falha permanecem nos logs; não contam como aprovação. Não
foram repetidos HTTP, ASAR ou a suíte geral nesta rodada; nenhuma aprovação
anterior foi contabilizada como nova execução.

Evidências desta rodada: `.cache/ajustes-finais-20261202/evidence`, separadas
das capturas anteriores. A auditoria mede cada par th/td, bordas monetárias,
centralização, invasão entre colunas, distribuição da Data e limites do card.

## Checklist manual

1. Conferir Produtos com/sem foto, nomes longos e preços distintos.
2. Conferir Data/Fornecedor em Compras e Data/Cliente em Vendas, inclusive
   cabeçalhos, badges, totais e paginação.
3. Adicionar produto na venda; conferir quatro campos, foto e remoção à direita.
   O campo abaixo do custo não deve aparecer no card.
4. Em perfil isolado, revisar venda abaixo do custo: cancelar o diálogo, revisar
   novamente, informar justificativa e conferir a revisão oficial antes de confirmar.
5. Repetir em Claro/Escuro e 1366×768 a 100%/125%; tabelas usam rolagem local
   quando não couberem na janela.

Validação do proprietário pendente. Esta rodada não implementa instalador ou
licenciamento e não declara nova homologação ASAR/Windows 11.
