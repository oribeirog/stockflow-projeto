# Checkpoint — revisão visual e temas

## Atualização após a retomada

Retomada em 27/11/2026 e concluída tecnicamente após os sete comandos pendentes,
todos com código 0, no ledger
`.cache/backup-auto-checks-2026-11-27T17-44-51-796Z/results.json`.
Não foi necessário modificar produção durante a retomada. O estado pausado
abaixo fica preservado como histórico; não representa pendências atuais.

O [relatório final](polimento-visual-temas.md) contém a implementação, os dois
ledgers, resultados, capturas, limitações e checklist. Os 260 testes gerais
anteriores permanecem válidos para a mesma implementação; a suíte UI interrompida
foi repetida integralmente. Os dois temas passaram em local, HTTP e ASAR, com
2448 combinações de páginas e 24 verificações de diálogo. A validação manual do
proprietário continua pendente. Sem commit/push e sem avanço de etapa.

## Registro da pausa original

**Pausado por solicitação do proprietário em 27/11/2026, às 12h15 (UTC−3).**
Retomar somente após nova solicitação. Não houve commit, push, reset, descarte
de alterações ou uso de banco habitual. A etapa não está declarada concluída.

## Estado do repositório

- Workspace: `C:\Users\guilh\OneDrive\Documentos\Workspace\stockflow-projeto`.
- HEAD preservado: `3799365 feat: implementa planilhas de catalogo com listas dinamicas`.
- No início desta solicitação já havia 47 arquivos modificados e seis novos da
  revisão Pré-5.2 C anterior. Esse trabalho foi preservado e complementado.
- Sem diferenças em `electron`, `shared` e `package-lock.json` no momento da pausa.
  Schema, migrações, regras comerciais, custo médio, IPC e backup não foram alterados.

## Implementado nesta solicitação

1. Paleta **Claro padrão** em `:root` e Escuro opcional em
   `:root[data-theme='dark']`, com tokens semânticos compartilhados.
2. Inicialização da aparência antes do bootstrap Angular em `src/main.ts`.
3. Preferência `light`/`dark` em `localStorage`, chave `mnr-gestao.theme.v1`.
   Ausência/valor inválido/armazenamento inacessível resultam em Claro. Não se usa
   preferência do Windows para trocar esse padrão. Erro de armazenamento não
   impede abertura; falha ao salvar é informada em Configurações.
4. Serviço Angular `ThemeService` e controle Claro/Escuro em Configurações,
   com radios nativos, aplicação imediata e indicação de Claro como padrão.
5. Navegação segmentada no Financeiro, mantendo destinos/aria-current e a
   semântica de links de navegação. Atalhos contextuais em todas as páginas
   receberam superfície, borda e aparência de ação secundária sem sublinhado.
6. Painéis de filtros nomeados em Vendas, Compras e Financeiro; borda dos filtros
   do catálogo; sombras discretas de cards; cabeçalho com superfície por tema.
7. Backdrops por token, inclusive confirmação, navegação e fotografia.
   Controles nativos herdam color-scheme. Fotografias não foram reprocessadas.
8. Rótulo financeiro simplificado para “Venda (somente o número)”. Contrato e
   valor do filtro permanecem iguais.
9. Testes de contraste para os dois temas e testes puros de preferência/falhas.
10. `test:temas`, cenário real de temas e gerador de comparação Claro/Escuro.
    Harness usa somente perfis e dados fictícios isolados.
11. README atualizado e relatório em elaboração em `docs/polimento-visual-temas.md`.

## Arquivos desta solicitação

Novos:

- `src/app/core/theme-preference.ts`
- `src/app/core/theme.service.ts`
- `scripts/theme-scenario.mjs`
- `scripts/theme-index.mjs`
- `tests/theme-preference.test.cjs`
- `docs/polimento-visual-temas.md`
- Este checkpoint.

Refinados sobre os arquivos anteriores preservados:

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
- `package.json` (somente script adicional `test:temas`)
- `README.md`

## Testes executados e evidências

### Recorte exploratório aprovado

Ledger: `.cache/backup-auto-checks-2026-11-27T15-07-34-480Z/results.json`.

- `npm.cmd run lint`: código 0.
- `npm.cmd run test:temas`: código 0.
- Três testes focados de contraste/preferência aprovados.
- Electron local: Claro sem preferência, troca Claro/Escuro pelos radios,
  recarga do renderer mantendo escolha, 408 combinações de página por tema,
  restauração A/B, primeira e segunda aberturas reais em Escuro e terceira em
  Claro depois de nova escolha. Fotos/dados/proteção anterior conferidos.
- Prova: `.cache/themes/local-result.json`. Capturas e auditorias em
  `.cache/themes/{light,dark}/after/local`.
- Foram vistas as capturas de Dashboard e Configurações em Claro/1366×768.
  São ainda do recorte exploratório, antes dos últimos ajustes de filtros e
  backdrop de fotografia; não substituem a inspeção da versão final.

### Bateria final — concluída parcialmente

Ledger: `.cache/backup-auto-checks-2026-11-27T15-10-24-847Z/results.json`.
Produção congelada antes dessa bateria; não houve mudança posterior em produção.

| Etapa                           | Resultado                                                                  |
| ------------------------------- | -------------------------------------------------------------------------- |
| 01 — `npm.cmd run typecheck`    | código 0                                                                   |
| 02 — `npm.cmd run lint`         | código 0                                                                   |
| 03 — `npm.cmd run format:check` | código 0                                                                   |
| 04 — `npm.cmd run build`        | código 0                                                                   |
| 05 — `npm.cmd test`             | código 0; **260 testes, 260 aprovados, zero falhas**, mais cadastros/smoke |
| 06 — `npm.cmd run test:ui`      | **INTERROMPIDO por solicitação de pausa; não aprovado**                    |
| 07–12                           | Não iniciados                                                              |

O passo 06 estava nos smokes de Pessoas, ainda dentro de `test:ui`. O runner e
somente sua árvore de processos foram encerrados para impedir a abertura dos
passos seguintes. PID do runner confirmado antes do encerramento: 19160.
Os logs `01.log` a `06.log` e todos os arquivos isolados foram preservados.
O results.json mantém somente os cinco resultados efetivamente concluídos;
o passo interrompido não recebeu um código 0 artificial.

As mensagens “Test-only lost reply” no 06.log são injeções esperadas dos testes
existentes, não evidência isolada de defeito de produto. O comando inteiro ficou
incompleto e precisa ser repetido.

## Pendências e problemas conhecidos

- Não há defeito de produto confirmado pendente nem funcionalidade de tema
  conhecida por implementar. Falta terminar a validação da versão final.
- Repetir `test:ui` do início: o comando atual foi interrompido.
- Repetir `test:temas` após os últimos ajustes de filtros/backdrops, e executar
  HTTP e ASAR com a mesma implementação final.
- Gerar/verificar pacote e comparação de temas; inspecionar capturas finais das
  telas principais nos dois temas, incluindo Financeiro e diálogos pequenos.
- Criar `.cache/themes/inspected.json` com as capturas realmente vistas,
  preferencialmente cópias e SHA-256 como na revisão anterior.
- Completar o relatório com resultados reais, logs, arquivos e limitações.
- A preferência é por perfil/origem: HTTP e mnr://app são independentes. Não
  integra o backup comercial. Diálogos nativos Windows continuam seguindo o SO.
- Windows 11 e auditoria WCAG completa não foram homologados.

## Próximos passos exatos ao retomar

1. Ler este checkpoint, AGENTS e o relatório em elaboração. Conferir `git status`,
   `git diff` e HEAD. Preservar o trabalho, inclusive os arquivos da Pré-5.2 C.
   Não reimplementar temas e não executar novamente etapas já comprovadas sem motivo.
2. Confirmar que não há runner antigo ativo. A sessão 99027 foi interrompida;
   não tratá-la como teste aprovado. Não há retomada automática agendada.
3. Continuar a partir do primeiro comando incompleto, em sequência, sem ensaios
   concorrentes nas portas CDP dos harnesses:

   ```powershell
   node .cache/backup-auto/run-checks.mjs 'npm.cmd run test:ui' 'npm.cmd run test:temas' 'node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --development' 'npm.cmd run pack' 'node scripts/verify-package.mjs' 'node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --package' 'node scripts/theme-index.mjs'
   ```

   O helper grava novo ledger, apontado por `.cache/backup-auto/current.json`, e
   para no primeiro erro. Não sobrescrever o ledger interrompido.

4. O harness gera 408 combinações por tema por ambiente: **2448 no total** e
   quatro verificações de diálogo por tema/ambiente (**24**), quando todos
   concluírem. Conferir index.json, dialog.json e os três `*-result.json`.
   Não declarar esses totais aprovados antes da conclusão.
5. Inspecionar imagens finais, gerar o índice `.cache/themes/index.html` e
   registrar o que foi efetivamente visto. Consertar somente defeitos comprovados;
   se alterar produção, repetir os recortes afetados.
6. Existe um helper ainda não executado `.cache/finish-theme-report.mjs` que
   verifica provas e completa `docs/polimento-visual-temas.md`. **Adaptar antes
   de usar**: ele atualmente exige 12 comandos concluídos no ledger original,
   mas a pausa preservou apenas cinco. Deve verificar os cinco resultados
   originais e os sete do novo ledger, sem inventar resultado para o 06.log
   interrompido. Não o executar sem essa adaptação; ele deve falhar fechado.
7. Depois de completar resultados e checklist no relatório/README, formatar os
   documentos e executar `format:check` e `git diff --check`. Conferir ausência
   de alterações em Electron/shared/migrações/lockfile e HEAD intacto.
8. Entregar relatório, índice de capturas, resultados e limitações. Aguardar
   validação manual. **Não fazer commit/push nem avançar de etapa.**

## Inventário Git completo no momento da pausa

Inclui o trabalho anterior preservado; não significa que todos estes arquivos
foram alterados novamente por esta solicitação. A listagem é registrada abaixo.

```text
 M README.md
 M package.json
 M scripts/backup-restauracao-smoke.mjs
 M src/app/core/navigation.ts
 M src/app/core/shell/shell.html
 M src/app/core/shell/shell.scss
 M src/app/features/compras/compras.scss
 M src/app/features/compras/correcao.html
 M src/app/features/compras/correcoes.html
 M src/app/features/compras/editor.html
 M src/app/features/compras/lista.html
 M src/app/features/dashboard/chart.scss
 M src/app/features/dashboard/chart.ts
 M src/app/features/dashboard/dashboard.html
 M src/app/features/dashboard/dashboard.scss
 M src/app/features/estoque/detalhe.html
 M src/app/features/estoque/estoque.html
 M src/app/features/estoque/estorno.html
 M src/app/features/financeiro/detalhe.html
 M src/app/features/financeiro/lista.html
 M src/app/features/financeiro/operacao.html
 M src/app/features/financeiro/receber.html
 M src/app/features/perfumes/editor.html
 M src/app/features/perfumes/perfumes.html
 M src/app/features/perfumes/photo-editor.ts
 M src/app/features/perfumes/photo.ts
 M src/app/features/perfumes/planilhas.ts
 M src/app/features/pessoas/pessoas.html
 M src/app/features/relatorios/relatorios.scss
 M src/app/features/settings/backup.html
 M src/app/features/settings/recurring-backup.ts
 M src/app/features/settings/settings.html
 M src/app/features/settings/settings.scss
 M src/app/features/settings/settings.ts
 M src/app/features/vendas/correcao.html
 M src/app/features/vendas/editor.html
 M src/app/features/vendas/lista.html
 M src/app/features/vendas/vendas.scss
 M src/app/shared/ui/backup-notice.ts
 M src/app/shared/ui/button.scss
 M src/app/shared/ui/button.ts
 M src/app/shared/ui/card.ts
 M src/app/shared/ui/confirm.ts
 M src/app/shared/ui/content-state.ts
 M src/app/shared/ui/field.scss
 M src/app/shared/ui/icon.ts
 M src/app/shared/ui/reference-picker.ts
 M src/main.ts
 M src/styles.scss
 M src/styles/_catalog.scss
 M src/styles/_tokens.scss
?? docs/checkpoint-revisao-visual-temas.md
?? docs/polimento-visual-temas.md
?? docs/pre-5.2-c-revisao-visual.md
?? scripts/theme-index.mjs
?? scripts/theme-scenario.mjs
?? scripts/visual-index.mjs
?? scripts/visual-scenario.mjs
?? src/app/core/theme-preference.ts
?? src/app/core/theme.service.ts
?? src/styles/_inline-controls.scss
?? src/styles/_primitives.scss
?? tests/design-system.test.cjs
?? tests/theme-preference.test.cjs
```
