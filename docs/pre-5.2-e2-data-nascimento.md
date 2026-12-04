# MENARSS — Pré-5.2 E.2: Data de nascimento

04/12/2026. Implementação e validação automatizada concluídas; checklist manual
do proprietário ao final. Sem commit, push ou instalador.

## Diagnóstico

HEAD inicial: `5068e83a9c6d1d45a77c190eabbf0c714b9c6983`. Árvore limpa,
sem alterações anteriores. Lidos AGENTS.md, README e os relatórios de migrações
3A, integração 4A, backup/restauração 5.1 e licenciamento comercial D.3;
inspecionados os serviços, contratos, formulários, registradores e fixtures oficiais.
O Git no sandbox exigiu `-c safe.directory=...` apenas por comando de leitura;
nenhuma configuração global foi alterada.

Clientes e Fornecedores usam tabelas STRICT separadas, DTO e editor compartilhados,
com `obter`, `listar` e `salvar` nos canais cadastrais existentes. A consulta dos
dados completos ocorre no editor; não havia tela separada de detalhes. A E.2
mantém esse fluxo. SQL/filesystem ficam no main; Angular usa a API do preload.

O executor verifica application_id, identidade, histórico/checksums, integridade,
FKs e reconciliação; cria proteção antes de migrar bancos existentes. Backup
valida SQL exato do schema oficial, manifesto, hashes, fotos e reconciliações.
A restauração prepara uma geração privada antes da troca durável de ponteiro.
A D.3 protege os dois canais de escrita cadastral pelo registrador licenciado.

## Migração 0007

`0007-data-nascimento` acrescenta `data_nascimento TEXT` anulável a `clientes`
e `fornecedores` por dois ALTER TABLE. Registros anteriores recebem NULL, sem
reescrever IDs, sequências, associações ou tabelas comerciais. O conjunto pendente
e os marcadores são aplicados na transação imediata oficial. Migrações 0001–0006
permanecem intactas. O preflight reconhece as novas colunas em schema 7.

O CHECK SQLite aceita NULL ou data ISO canônica real (inclusive bissextos), sem
horário. A fronteira cadastral também rejeita datas futuras usando o calendário
local. Não há parse por UTC nem conversão de fuso. Ano aceito: 0001 a 9999,
limitado pela data atual; nenhum nascimento fictício é gerado.

## Contratos e interface

`EntradaPessoa.dataNascimento?: string | null` distingue ausência/undefined
(preservar valor em atualização; NULL na criação), texto ISO preenchido e
null/string vazia (limpar). O formulário sempre envia texto válido ou null.
`Pessoa.dataNascimento` é anulável e pode faltar somente em respostas idempotentes
históricas armazenadas antes da 0007. Leituras atuais sempre retornam a propriedade.
O normalizador omite a propriedade ausente do hash, preservando comandos antigos.
Repetir uma operação retorna a resposta original, conforme a regra existente.

O campo usa `mnr-date-field`, na seção Identificação dos dois editores. Rótulo
exato: **Data de nascimento**, sem a palavra Opcional e sem asterisco. Entrada
e consulta usam DD/MM/AAAA, com calendário; armazenamento usa YYYY-MM-DD.
O componente recebeu suporte a erro/aria-invalid/descrição para orientar foco
e correção, sem alterar a semântica dos filtros existentes. Não há idade, nova
coluna em listagens ou reorganização das páginas. Nome continua o único dado
cadastral obrigatório; a justificativa existente de edição continua exigida.

Nenhum canal novo, dependência ou integração. Validação de remetente/frame/URL,
aridade, payload e autorização comercial permanecem nos caminhos oficiais.
O nascimento não foi acrescentado a relatórios, comprovantes, exportações,
logs técnicos ou suporte. Como os demais dados cadastrais, integra o resultado
idempotente e a auditoria local já existentes no banco comercial.

## Backups e recuperação

Formato `.mnrbackup` permanece 1, com os mesmos paths e identidade técnica.
Validadores aceitam somente schemas oficiais 5, 6 e 7 e continuam comparando o
SQL exato de cada versão. Schemas futuros são recusados. Os schemas 5/6 são
validados antes da escrita e migrados somente em staging privado até 7.
`schemaOrigem` informa a versão anterior quando houver migração.

Journals legados mantêm payload/proteção imutáveis. Uma ligação de upgrade
específica da versão permite concluir uma preparação anterior para schema 6
usando nova geração 7, sem reescrever a ligação histórica. Permanecem o DataGate,
locks, proteção pré-restauração, ativação coordenada, recuperação e retenção.

Backups atuais preservam o nascimento, fotografias, tabelas financeiras e
associações. A licença fica fora do SQLite e do arquivo comercial. Compatibilidade
é de leitura/migração por esta versão: **executáveis antigos que desconhecem a
0007 não suportam bancos schema 7**. Guardar a proteção anterior à atualização.

## Validação e evidências

| Verificação                        | Resultado observado                                                        |
| ---------------------------------- | -------------------------------------------------------------------------- |
| `npm.cmd run typecheck`            | Aprovado                                                                   |
| `npm.cmd run lint`                 | Aprovado                                                                   |
| `npm.cmd run format:check`         | Aprovado                                                                   |
| `npm.cmd test`                     | 340 testes Node, integração cadastral HTTP/local e smoke desktop aprovados |
| `npm.cmd run test:ui`              | Suíte completa aprovada                                                    |
| `npm.cmd run test:licenciamento`   | 47 testes aprovados                                                        |
| `npm.cmd run pack`                 | Build Angular/Electron e diretório Windows x64 aprovados; sem instalador   |
| `node scripts/verify-package.mjs`  | ASAR development, 112 canais e módulos 0007/backup auditados               |
| `npm.cmd run test:data-nascimento` | Nove testes E.2 e ensaio Electron local com licença efêmera aprovados      |

| Ambiente E.2                   | Resultado                                                                 |
| ------------------------------ | ------------------------------------------------------------------------- |
| Electron local, `mnr://app`    | Cadastro/edição/limpeza, dois temas, backup 7 e reaberturas aprovados     |
| Electron HTTP, `--development` | Mesmo fluxo aprovado, com Angular servido em 127.0.0.1                    |
| Windows ASAR, `--package`      | Mesmo fluxo aprovado no executável real; auditoria isolated-test aprovada |

Os três ambientes usam o perfil `isolated-test/enforced`: sem licença, as 31
escritas comerciais são negadas, incluindo comandos válidos com nascimento para
Clientes e Fornecedores. Após importação da licença de ensaio assinada, os
cadastros são autorizados. O hash da licença é conferido nas reaberturas e na
restauração, e o backup não contém ativação. Nenhum handler de autorização é
substituído no ensaio E.2. A confiança temporária do build é restaurada ao final.
O teste unitário adicional usa os handlers reais com assinatura offline, testando
os dois cadastros sem/com licença. Não se declara provisionamento comercial de
produção ou validação do cofre definitivo.

Cada ambiente também verifica 13 consultas gerenciais e 16 arquivos Excel/PDF
por leitores independentes após restauração, usando a infraestrutura existente.
Resultados e capturas completas: `.cache/data-nascimento/{local,http,package}`;
licenciamento: `.cache/licensing-d3/{local,http,package}`.

As restaurações legadas também foram repetidas no aplicativo real com
`--legacy-schema5` e `--legacy-schema6`, ambas aprovadas. As fixtures são arquivos
legítimos produzidos pelos runtimes aprovados `026daa0` (schema 5) e `d359480`
(schema 6), sem simular versão por troca de PRAGMA. O teste Node E.2 compara
todas as linhas antigas e sequências, verifica NULL nos novos campos e mantém
os bytes do arquivo de licença. O arquivo de backup original mantém seu hash.
Há teste de rollback após o primeiro ALTER e de retomada de journal 5 já
preparado como 6 pelo executável anterior, preservando a ligação histórica e
concluindo nova geração 7. A suíte geral mantém os testes de interrupção,
retenção, proteção, backup recorrente e recuperação existentes.

Registros com horários, saídas e logs: `.cache/e2-final-checks.json` e
`.cache/e2-runtime-checks.json`. A verificação de preservação por Git confirmou
56 arquivos selecionados inalterados em `.cache/e2-preserved.json`, incluindo
as migrações anteriores, IPC/preload, política de licença e código da E.1.
As capturas usam dados sintéticos, obtidos por `webContents.capturePage` no
Electron real, sem montagem ou imagem gerada.

Resumo portátil dos comandos, ambientes, arquivos e preservação:
[validacoes.json](evidencias-pre-5.2-e2/validacoes.json). A última repetição de
`npm.cmd test` aprovou novamente os 340 testes Node, Angular HTTP/local e smoke;
a auditoria ASAR final confirmou development/preparation, 112 canais e ausência
do emissor/material privado. Typecheck e lint foram repetidos com sucesso após
o fechamento do código. Os pacotes são artefatos de desenvolvimento e ensaio;
não representam liberação comercial nem instalador.

| Cadastro   | Claro                                                        | Escuro                                                        |
| ---------- | ------------------------------------------------------------ | ------------------------------------------------------------- |
| Cliente    | [Captura real](evidencias-pre-5.2-e2/clientes-claro.png)     | [Captura real](evidencias-pre-5.2-e2/clientes-escuro.png)     |
| Fornecedor | [Captura real](evidencias-pre-5.2-e2/fornecedores-claro.png) | [Captura real](evidencias-pre-5.2-e2/fornecedores-escuro.png) |

Responsividade em 640 px: [Cliente Claro](evidencias-pre-5.2-e2/clientes-responsivo-claro.png)
e [Fornecedor Escuro](evidencias-pre-5.2-e2/fornecedores-responsivo-escuro.png).
Capturas complementares inspecionadas: [Cliente Escuro no ASAR](evidencias-pre-5.2-e2/asar-clientes-escuro.png)
e [Fornecedor Claro responsivo em HTTP](evidencias-pre-5.2-e2/http-fornecedores-responsivo-claro.png).
Cada ambiente testa os dois formulários em Claro/Escuro, larguras 1366/900/640,
zoom 100% e 125%, ausência de overflow e campo acessível. O ensaio cobre criação
com/sem data, erro e foco, edição, limpeza e preenchimento pelo calendário,
sem acrescentar coluna às listagens.

As primeiras execuções revelaram asserções antigas de schema/versão de fixtures
futuras e uma expectativa do formulário Angular que não incluía o novo campo.
Foram atualizadas mantendo as asserções de preservação e rollback. Os logs dessas
tentativas permanecem em `.cache/e2-general.log` e
`.cache/e2-general-angular-oldcontract.log`; não são usados como aprovação.
O primeiro esbuild também foi bloqueado por acesso a diretórios ancestrais no
sandbox e foi reexecutado com a autorização disponível, sem afrouxar o Electron.

Os testes usam exclusivamente fixtures e perfis em raízes exclusivas sob
`.local-data` (principalmente `.local-data/test`), com
LOCALAPPDATA isolado para os executáveis Windows. O cofre definitivo, emissor,
chaves de produção e banco habitual não são usados. A confiança do ensaio D.3
é efêmera e não representa ativação comercial de produção.

## Arquivos

- Migração/abertura: `electron/infrastructure/database/migrate.ts` e
  `migrations/0007-data-nascimento.ts`.
- Contrato/regra: `shared/catalogos.ts`, `shared/pessoa-values.ts` e
  `electron/services/catalogos.ts`.
- Backups: `electron/services/backup/{format,control,io}.ts`.
- Interface: `src/app/features/pessoas/{formulario.ts,editor.ts,editor.html}` e
  `src/app/shared/ui/date-field.ts`.
- Testes E.2: `tests/data-nascimento.test.cjs`,
  `scripts/data-nascimento-scenario.mjs`, integração no harness oficial de backup.
- Harnesses: `scripts/backup-restauracao-smoke.mjs`, `cadastros-desktop.cjs`,
  `database-runtime.cjs`, `licensing-commercial-scenario.mjs`,
  `licensing-scenario.mjs`, `licensing-ui-scenario.mjs` e `verify-package.mjs`.
- Testes atualizados: `tests/angular/main.ts`, `backup-automatico.test.cjs`,
  `backup-restauracao.test.cjs`, `cadastros-ipc.test.cjs`,
  `catalogo-generalista.test.cjs`, `compras-ipc.test.cjs`, `database.test.cjs`,
  `estoque-ipc.test.cjs`, `financeiro-migrations.test.cjs`, `fotos.test.cjs`,
  `licensing-commercial.test.cjs`, `licensing.test.cjs` e `migrations.test.cjs`.
  As alterações nas suítes antigas ajustam a versão atual e mantêm a cobertura
  de rollback, schema futuro, histórico e contratos completos.
- README, package.json e este relatório. Sem alteração de lockfile/dependências.

## Limitações e checklist do proprietário

Ambiente disponível: Windows 10 Pro 10.0.19045 x64, Node 26.13.0 e Electron
43.8.6. O teste automatizado não substitui homologação em outra máquina, Windows 11
ou mídia removível física. O relógio local define hoje; não há fonte externa.
Backups continuam sem criptografia e exigem guarda protegida.

- [ ] Em perfil de ensaio, cadastrar Cliente e Fornecedor somente com nome.
- [ ] Informar nascimento, salvar, reabrir o cadastro e conferir DD/MM/AAAA.
- [ ] Alterar a data, justificar, salvar; depois limpar e salvar novamente.
- [ ] Conferir rejeição de 29/02 não bissexto, data impossível e data futura.
- [ ] Conferir teclado, calendário, Claro/Escuro e resolução/zoom habituais.
- [ ] Ensaiar restauração de cópias legítimas 5/6 em perfil exclusivo; conferir
      fotos, documentos, financeiro e associações, sem usar banco habitual.
- [ ] Criar/restaurar backup 7 e conferir nascimento e licença preservados.
- [ ] Guardar backup externo e proteção anterior antes de atualizar dados reais.
- [ ] Revisar as alterações antes de qualquer commit manual.

Sem commit/push, instalador, scanner, código de barras ou impressão térmica.

## Ajuste final — digitação da data de nascimento

O `mnr-date-field` recebeu a opção `mask`, desativada por padrão e habilitada
somente no nascimento de Clientes e Fornecedores. A digitação `01012000` aparece
como `01/01/2000`; digitação formatada e colagem com/sem barras também funcionam.
Não há barras duplicadas, preenchimento de dígitos ausentes ou correção automática
de datas impossíveis. A edição respeita seleção, Backspace/Delete junto às barras,
substituição parcial e navegação por setas, Home e End. O limite de oito dígitos
preserva os dígitos existentes ao tentar inserir além da capacidade.

A máscara formata o texto e posiciona o cursor na mesma edição, sem restauração
atrasada do cursor. Cada edição publica o texto mais recente; não compara com um
input Angular que ainda possa conter o valor da renderização anterior. Isso evita
perder a reinserção rápida de um dígito após Delete/Backspace. O contrato permanece
ISO quando completo; entradas incompletas chegam à validação existente e não são
salvas. Vazio, calendário, limpeza, bissextos e rejeição de datas futuras permanecem.

Consumidores inspecionados: editor compartilhado de pessoas e filtros de
vencimento inicial/final do Financeiro. Os filtros mantêm o modo anterior sem
máscara; suas entradas formatadas continuam convertidas para ISO. Vendas, Compras
e filtros de coluna não usam este componente e seus arquivos foram preservados.
Comparação com o estado inicial desta rodada confirmou 277 arquivos de produção
inalterados, incluindo schema 7/0007, contratos, validações, backups e licenciamento.
Nenhuma dependência foi instalada e não houve commit ou push.

Arquivos desta alteração: `src/app/shared/ui/date-mask.ts`, `date-field.ts`,
`src/app/features/pessoas/editor.html`, `tests/date-mask.test.cjs`,
`scripts/date-mask-scenario.mjs`, `scripts/data-nascimento-scenario.mjs` e este
complemento. Os demais arquivos já modificados pela E.2 foram preservados.

Validação: 33 testes Node aprovados (máscara, apresentação, nascimento e consultas
de tabelas); teclado e Ctrl+V reais no Electron, nos dois cadastros e temas;
consulta e calendário dos dois filtros financeiros; suíte desktop específica
do Financeiro. Os cenários cadastrais também verificam edição, limpeza, data
incompleta/impossível/futura, bissexto válido/inválido, calendário, persistência
e reabertura. Logs desta rodada ficam em `.cache/date-mask/`, separados das
evidências da implementação inicial da E.2.

Typecheck, lint, format:check e build aprovados nesta rodada. Os cenários de
teclado foram aprovados no Electron local e em HTTP (`--development`), incluindo
setas, Home/End e reinserção rápida após exclusão. A suíte do Financeiro confirmou
consultas somente leitura e a regressão dos consumidores sem máscara.
