# Pré-5.2 C — Centralização da tabela de Estoque

Referência inspecionada antes da alteração:
`referencias-visuais/14-estoque-centralizado.png`.

## Alteração localizada

- Produto permanece à esquerda, com o mesmo nome, SKU, unidade e situação.
- Quantidade/mínimo e badge ficam agrupados e centralizados.
- Custo médio, travessão e Valor do saldo passaram a usar colunas centrais,
  sem `numeric`/`col-money`. A alteração é exclusiva de `.stock-balances`.
- Cabeçalho e botão de Ação centralizados, inclusive verticalmente na linha.
- `colgroup` define as cinco proporções; padding simétrico nas colunas centrais.
  O cabeçalho pode quebrar em janelas estreitas; valores monetários ficam em uma
  linha. A grade se adapta a 1366 px e mantém rolagem local quando necessário.

Nenhuma consulta, quantidade, cálculo, custo médio, valor oficial, contrato,
IPC, migração ou regra comercial mudou. A política monetária das demais tabelas
não foi alterada. Paleta, filtros, resumo e temas foram preservados.

## Arquivos desta rodada

- `src/app/features/estoque/estoque.html` e `estoque.scss`.
- `scripts/redesign-geometry.mjs`: centros reais de títulos, texto, badge visível
  e botão, com tolerância de 2 px, além das verificações anteriores.
- `scripts/theme-scenario.mjs` e `visual-scenario.mjs`: recorte específico e
  evidências separadas, sem reutilizar resultados de outros módulos como novos.
- `README.md` e este relatório.

## Validação

Passaram typecheck, lint, format:check, build e o smoke real da interface de
Estoque nos dois temas: **64 configurações** (8 resoluções × 4 zooms × 2 temas),
sem ocorrências geométricas. Capturas de 1920×1080 e 1366×768 foram inspecionadas
visualmente e comparadas com a referência. Custos disponíveis/indisponíveis,
travessões, saldos positivos/zerados, quantidade, badges e ação foram conferidos.
A maior diferença medida entre o centro do texto monetário e o centro da célula
nessas duas resoluções foi **0.008 px**, dentro da tolerância de 2 px.
O ciclo integrado também aprovou a restauração e a primeira reinicialização.

[Capturas e referência](../.cache/estoque-centralizado/index.html) ·
[Medições e resultados](../.cache/estoque-centralizado/validation.json).

| Comando                                                                                                                                 | Resultado | Log                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------- |
| npm.cmd run build                                                                                                                       | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T15-15-24-819Z/01.log) |
| Smoke integrado --planilhas-catalogo --backup-automatico --themes --correcoes-operacionais --estoque-centralizado --visual-page=estoque | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T15-15-24-819Z/02.log) |
| npm.cmd run typecheck                                                                                                                   | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T15-15-24-819Z/03.log) |
| npm.cmd run lint                                                                                                                        | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T15-15-24-819Z/04.log) |
| npm.cmd run format:check                                                                                                                | Aprovado  | [log](../.cache/backup-auto-checks-2026-12-02T15-15-24-819Z/05.log) |

Ensaios em Electron local, com perfil isolado e dados sintéticos; nenhum dado habitual foi usado.

Capturas em `.cache/estoque-centralizado/evidence/{light,dark}/after/local/`:
`estoque-resultados-1920x1080-z1.png` e `estoque-resultados-1366x768-z1.png`.

A primeira execução identificou uma quebra indevida de `@else if` pelo
formatador; a estrutura do bloco foi expandida sem mudar as condições.
A medição também identificou o título do custo sem espaço em zoom 150%; a
quebra foi permitida no cabeçalho, preservando os valores em uma linha.
Essas tentativas e seus logs foram preservados; não contam como aprovação.

Validação manual do proprietário pendente. HTTP/ASAR não foram reexecutados
nesta rodada. Sem commit, push, reset ou descarte de alterações locais.
