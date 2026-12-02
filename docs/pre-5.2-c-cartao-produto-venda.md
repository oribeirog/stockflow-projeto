# Pré-5.2 C — Cartão de produto na venda

Referência inspecionada antes da implementação:
`referencias-visuais/13-card-produto-venda-aprovado.png`.
Correção localizada; a identidade visual e o restante do aplicativo foram preservados.

## Implementação

- Grid com duas colunas: fotografia oficial de 128 px à esquerda e conteúdo à
  direita. As áreas são `photo`, `heading` e `controls`; a foto atravessa as
  duas regiões do cartão em desktop.
- Nome/SKU em destaque suave, arredondado e dentro do cartão. A disponibilidade
  fica à direita, mantendo o aviso de revalidação. Não há mais fieldset/legend
  sobre a borda: o grupo é identificado pelo título acessível.
- Linha inferior: Quantidade, Preço unitário, Tipo de desconto, Desconto e
  Remover produto, nessa ordem, alinhados pela base dos controles. O botão
  preserva fundo vermelho, texto branco e o índice real do item.
- Consultas de contêiner reorganizam o conteúdo: duas colunas de campos abaixo
  de 900 px; foto/identificação/controles em regiões verticais abaixo de 500 px;
  campos em coluna única abaixo de 420 px. Sem offsets ou posicionamento absoluto.
- Foto/placeholder reutilizados sem alterar seu processamento. Nenhuma alteração
  de TypeScript comercial, banco, contratos, IPC ou cálculos. O diálogo condicionado
  a `BELOW_COST` permanece intacto; o motivo não voltou ao cartão.

## Arquivos alterados nesta rodada

- `src/app/features/vendas/editor.html`
- `src/app/features/vendas/vendas.scss`
- `scripts/operational-visual-scenario.mjs` (cenários e geometria do cartão)
- `scripts/theme-scenario.mjs` (pasta exclusiva para as evidências)
- `README.md` e este relatório.

## Validação e capturas

Passaram typecheck, lint, format:check, build e o smoke real de Vendas, incluindo
revisão, confirmação, descontos e justificativa condicionada a BELOW_COST.
O ensaio visual aprovou 1.728 condições gerais de layout (27 páginas × 8
resoluções × 4 zooms × 2 temas) e 14 casos específicos de cartão preenchido.
Conferidos: foto/placeholder, um/dois itens, nome longo, linha dos quatro campos
e remoção, alinhamento inferior, foto à esquerda e remoção do segundo item sem
alterar nome/quantidade do primeiro. O ciclo integrado também aprovou restauração
e primeira reinicialização automática.

A primeira tentativa do teste específico contou os dois botões internos da foto
junto dos cinco controles comerciais. A medição foi corrigida para selecionar
a linha de campos; a asserção de cinco controles e os alinhamentos permaneceram.
O log com falha foi preservado e não conta como aprovação.

[Comparar com a referência](../.cache/card-produto-venda/index.html) ·
[Geometria e resultados](../.cache/card-produto-venda/validation.json).

| Comando                                                                                                   | Resultado | Log                                                                 |
| --------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------- |
| npm.cmd run build                                                                                         | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T14-27-17-951Z/04.log) |
| Smoke integrado --planilhas-catalogo --backup-automatico --themes --correcoes-operacionais --card-produto | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T14-30-38-513Z/01.log) |
| node scripts/vendas-ui-smoke.mjs                                                                          | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T14-30-38-513Z/02.log) |
| npm.cmd run typecheck                                                                                     | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T14-30-38-513Z/03.log) |
| npm.cmd run lint                                                                                          | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T14-30-38-513Z/04.log) |
| npm.cmd run format:check                                                                                  | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T14-30-38-513Z/05.log) |

Capturas inspecionadas visualmente nos dois temas após a execução. As capturas são reais do
Electron local, com dados/fotografias sintéticos em perfil isolado. Não são
montagens da referência nem fotografias privadas do proprietário.

Evidências: `.cache/card-produto-venda/evidence/{light,dark}/after/local/`.
Captura principal: `13-card-produto-1920x1080-z1.png`.
Também são geradas `13-card-um-produto.png`, a versão 1366×768 e janelas menores.

Checklist: comparar nome/foto/disponibilidade com a referência; preencher os
quatro campos; remover o segundo produto e conferir o primeiro; repetir sem
foto, com nome longo, nos dois temas e em janela menor. Revisar venda abaixo
do custo e conferir que a justificativa continua apenas no diálogo oficial.

Validação manual do proprietário pendente. HTTP/ASAR não são novamente
homologados por esta correção localizada. Sem commit, push, reset ou descarte.
