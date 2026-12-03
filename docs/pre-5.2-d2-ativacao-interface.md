# Pré-5.2 D.2 — Interface e Integração do Licenciamento Offline

## Diagnóstico e escopo

AGENTS.md, README e relatório D.1 lidos antes da implementação. HEAD inicial
`95b3ee4` (`feat: implementa nucleo de licenciamento offline MENARSS`), status e
diff limpos. A navegação real está em `core/navigation.ts`; Settings já reúne
aparência, diagnóstico e atalhos de backup. Preload e `DesktopService` oferecem
somente APIs tipadas; IPC valida WebContents, frame principal, URL e argumentos.
O main só registra serviços após recuperação/abertura dos dados. Reaproveitados
Panel, Button, Badge, ContentState e tokens/temas existentes, sem dependência nova.

Esta D.2 adiciona interface, importação e política preparada, **sem bloqueio
comercial e sem emissor de produção**. Não implementa D.3 nem instalador.
O contrato MENARSS-LICENSE V1, algoritmo, limites, identificação MEN1, armazenamento
atômico e lista pública autorizada da D.1 permanecem consolidados e inalterados.

## Interface e fluxo

Configurações oferece o botão de navegação “Licença e identificação do computador”,
para `#/configuracoes/licenca`. A página apresenta identificação, situação,
importação e aviso contextual de preparação. Nenhum banner global recorrente ou
guard comercial foi introduzido. O aviso de preparação aparece só nessa página.

O código público completo de 85 caracteres usa bloco selecionável com quebra
visual CSS, sem inserir espaços/quebras no texto copiado. O botão Copiar solicita
ao main uma leitura da identidade e copia somente esse código. Nenhum UUID bruto,
chave pública/privada, assinatura ou caminho pessoal é oferecido ao renderer.
O texto orienta enviar o código ao fornecedor sem compartilhar dados comerciais.

Uma licença válida apresenta tipo Permanente, cliente, ID e emissão em português
brasileiro (data UTC). Situação e texto auxiliar não dependem só de cor. Botões
desabilitam durante operações; resultado de importação é anunciado por status/alerta,
e navegação por rota é preservada contra saída durante uma importação pendente.
Falha de comunicação não declara sucesso: solicita atualizar a situação antes de
repetir. A página usa os dois temas existentes e grid de uma coluna em janelas
menores. Não houve redesign de outros módulos.

## Contratos e IPC

Três canais literais, **todos com zero argumentos**:

| Canal                   | Retorno autorizado                                                                             |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| `licenca:consultar`     | Estado decidido pelo main, código público, configuração do emissor e metadados válidos mínimos |
| `licenca:copiar-codigo` | Copia no clipboard nativo somente o MEN1 calculado pelo main; devolve o código público copiado |
| `licenca:importar`      | Abre seletor nativo e devolve resultado da operação e estado atualizado                        |

`shared/licensing-ipc.ts` integra `DesktopApi`; preload usa métodos literais sem
dispatcher público genérico. Não há payload com caminho, bytes de licença, texto
arbitrário para clipboard, chave de confiança ou declaração de licença válida.
O registro rejeita remetente/frame/URL/arity indevidos **antes** de qualquer
consulta, diálogo, cópia ou filesystem. Erros retornam mensagens constantes e
sanitizadas. Consultar/copiar não acessam SQLite. Importar participa de `DataGate`
para não concorrer com restauração/recuperação exclusiva. O controller também
impede duas importações simultâneas; o botão desabilitado não é a única proteção.

## Importação e proteção da licença anterior

O main abre `dialog.showOpenDialog` com filtro `.menarss-license`, um arquivo e
sem adicionar à lista de recentes. O caminho autorizado pelo diálogo fica no main.
`readSelectedLicense` exige caminho absoluto interno, extensão insensível a caixa,
arquivo regular sem link/hardlink e tamanho de até 8192 bytes. Abre sem seguir
link quando suportado, confere identidade do handle e faz leitura limitada; a
assinatura/estrutura/UTF-8/canonicalidade/dispositivo continuam sendo decididos
exclusivamente pelo núcleo D.1.

Somente `storeVerified` pode publicar a nova licença, reutilizando staging,
verificação e rename atômico da D.1. Cancelamento não grava nada. Arquivo inválido,
adulterado, outro dispositivo, emissor desconhecido, leitura/gravação negada ou
excesso de tamanho preservam o arquivo anterior. Estado válido anterior pode
continuar Ativado junto ao alerta da importação recusada: não se confunde uma
tentativa malsucedida com perda da ativação existente.

## Estados e mensagens

| Estado main      | Apresentação                                                           |
| ---------------- | ---------------------------------------------------------------------- |
| absent           | Não ativado                                                            |
| active           | Ativado; licença permanente e dados mínimos                            |
| invalid          | Licença inválida; solicitar arquivo original                           |
| different-device | Licença de outro computador; orientar reativação                       |
| device-error     | Erro de identificação; atualizar ou contatar suporte, sem perder dados |
| storage-error    | Erro de armazenamento; verificar permissões/suporte                    |
| issuer-unknown   | Emissor ainda não autorizado                                           |

Importação diferencia arquivo inválido, modificado, assinatura não confirmada,
formato/versão/tipo incompatível, outro computador, arquivo acima de 8 KB, erro
de leitura, erro de gravação e seleção cancelada. Nenhuma mensagem inclui stack,
comando ou caminho do sistema. Um erro temporário do identificador é recuperável
por Atualizar situação e não torna os arquivos comerciais inutilizáveis.

## Política preparada, ainda não obrigatória

`access-policy.ts` mantém inventário explícito de **112 canais**: 31 operações
comerciais de escrita, 59 consultas/revisões, 12 operações de recuperação/backup,
4 exportações de recuperação, 3 de ativação e 3 de suporte. O teste compara esse
inventário a todos os canais compartilhados, para detectar adições sem classificação.
Não há heurística de nome de canal na decisão em produção.

`licenseAccessDecision` possui modo explícito de ensaio `enforced`: impede escritas
sem licença, mantém consultas/ativação/suporte/backup/restauração/exportação e nega
canais desconhecidos, inclusive para uma licença válida. **Produção D.2 usa
`LICENSE_ACCESS_MODE = 'preparation'` e a política não está acoplada aos handlers
comerciais.** Todas as operações continuam disponíveis. Não existe flag de
ambiente secreta para habilitar confiança ou burlar uma restrição.

### Bloqueadores de liberação comercial para D.3

Não basta trocar uma string e gerar instalador. Antes de qualquer distribuição
comercial licenciada, a etapa autorizada D.3 deverá:

1. Provisionar chave pública de produção revisada, mantendo a privada fora do
   cliente/repositório; definir emissão, transferência, suporte e rotação.
2. Integrar a decisão central no **main**, depois da autenticação IPC e antes dos
   handlers sensíveis em **todos os registradores** (há registradores separados
   de cadastros/compras/vendas, fotos, planilhas, backup e licença). Não usar
   apenas guards Angular ou esconder botões. Tratar concorrência/revalidação do
   estado sem executar CIM repetidamente em cada linha comercial.
3. Ativar modo obrigatório somente após testes de negativa, concorrência e
   preservação de recuperação; manter consultas, exportações e restauração seguras.
4. Atualizar contratos/avisos de preparação e **inverter as asserções de release**:
   o pacote comercial deverá exigir emissor público configurado e modo obrigatório.
   O auditor atual exige lista vazia e preparação exatamente porque esta é a D.2.
5. Testar ativação real ponta a ponta com o emissor D.3 e perfil isolado, incluindo
   recuperação, troca de computador e tentativa de chamada IPC direta.

Esses itens estão planejados, não implementados. Nenhum instalador foi criado.

## Confiança nos testes e preservação

Produção mantém `AUTHORIZED_LICENSE_ISSUERS = Object.freeze([])`. Arquivo de
produção recebido agora não poderá ser ativado sem o provisionamento D.3. Isso
é comunicado na seção de licença e não impede uso comercial durante esta etapa.

Os testes geram Ed25519 efêmero somente em memória no processo externo. No ensaio
Electron, o harness com inspector substitui apenas os três handlers no processo
isolado, registrando o mesmo controller e os mesmos validadores de IPC com um
serviço de confiança efêmera. Não altera a lista compilada de produção nem grava
uma chave privada. Depois de reiniciar, o main original volta a recusar esse
emissor; o harness verifica isso antes de reinstalar sua confiança de teste.
**Ativado no ensaio não equivale a uma ativação de produção.** Não há código de
ativação secreto, chave de teste ou hook de confiança no ASAR final.

O arquivo permanece em `root/licensing/license.menarss-license`, fora de `data`,
`images` e gerações de recovery. Backup `.mnrbackup`, schema 6, migrações, estoque,
custo médio, financeiro, fotos e identidade técnica permanecem inalterados. O
ensaio integral compara estados comerciais A/B, primeiro reinício automático,
segunda abertura, proteção anterior e hash da licença. Os limites offline da D.1
(clonagem de UUID/VM, relógio, executável adulterado, perda do arquivo em formatação)
continuam aplicáveis; não foram prometidas garantias novas.

## Testes e evidências

Resultados efetivos em 02/12/2026:

| Comando/ensaio                                                            | Resultado                                                                                                                                 |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `npm.cmd run test:licenciamento`                                          | 36 aprovados: 29 D.1 + 7 grupos D.2; repetido após integração                                                                             |
| `npm.cmd test`                                                            | 302 aprovados, 0 falhas/cancelados/ignorados; inclui o recorte de licença, cadastros nas duas origens e smoke desktop                     |
| `npm.cmd run build`                                                       | Aprovado; repetido pela suíte geral e pack                                                                                                |
| Electron local, `--licenciamento-interface --menarss --backup-automatico` | Aprovado                                                                                                                                  |
| HTTP, mesmas opções e `--development`                                     | Aprovado                                                                                                                                  |
| Windows x64 ASAR, mesmas opções e `--package`                             | Aprovado                                                                                                                                  |
| `npm.cmd run pack`                                                        | Aprovado; somente diretório/executável ASAR, sem instalador                                                                               |
| `node scripts/verify-package.mjs`                                         | Aprovado: 11.681 entradas, 57 bundles renderer; nenhum material privado identificado; emissores vazios e política preparation confirmados |

Typecheck, lint e format:check finais também foram aprovados com código zero,
conforme os logs consolidados.
Não foram removidas asserções comerciais. Os 36 testes específicos estão incluídos
nos 302 gerais, não representam uma soma adicional.

Cada um dos três ensaios reais cobriu 21 cenários, incluindo Tab/Shift+Tab,
estados armazenados inválido/outro computador/emissor desconhecido, falha de leitura
armazenada, recuperação por importação e erros de dispositivo/gravação. O clipboard
nativo foi comparado ao MEN1 exibido. As **60 capturas** abrangem dois estados
(não ativado e ativação de teste), dois temas e cinco combinações de resolução/zoom
por ambiente. Foram inspecionadas visualmente capturas representativas de local
e ASAR em 1920/1366 e uma janela de 640×480. As medições automatizadas cobrem todas
as combinações; não se declara auditoria WCAG completa nem seleção manual de cada
arquivo no diálogo Windows (as respostas nativas são controladas pelo harness).

Os ciclos também aprovaram 13 consultas gerenciais e 16 arquivos XLSX/PDF por
ambiente, comparações integrais de dados A/B, proteção pré-restauração, primeira
reinicialização automática e segunda abertura, além de nova operação oficial de
estoque depois de restaurar. A licença manteve seu hash e ficou fora do manifesto.
As fixtures de compatibilidade schema 5/6 continuam cobertas pelos testes gerais;
os ensaios novos de interface usaram schema 6. Não houve nova migração.

Problemas de teste encontrados: o harness tentou persistir Claro clicando no rádio
que já era o padrão, sem transição/change; foi corrigida a sequência para transitar
pelos temas reais. A lista exata de namespaces do preload ainda não incluía a nova
API autorizada; foi expandida apenas com `licenca`, junto de verificações dos três
métodos, canais literais e impossibilidade de encaminhar payload/caminho. As primeiras
tentativas ficaram registradas como falhas e foram repetidas, não contabilizadas
como aprovação. Nenhuma regra comercial foi alterada para obter resultados positivos.

Logs: `.cache/licensing-checks-2026-12-02T21-42-30-482Z/results.json`.
Índice das capturas: `.cache/licensing-d2/index.html`.
Consolidação: `.cache/licensing-d2/validation-summary.json`.
Hashes de preservação: `.cache/licensing-d2/preservation.json`.
Tentativas anteriores: `.cache/licensing-checks-2026-12-02T21-36-54-927Z` e
`.cache/licensing-checks-2026-12-02T21-37-57-226Z`.

Ambiente utilizado: Windows 10 x64 build 19045, Electron 43.8.6, Node CLI 26.13.0.
Não houve ensaio separado em Windows 11 ou outra máquina física. O proprietário
ainda precisa validar manualmente a tela e o seletor nativo em seu ambiente.
As limitações de identificação/clonagem/formatação da D.1 permanecem documentadas.
O recorte específico possui os 29 testes D.1 preservados e 7 grupos D.2 reais:
consulta/cópia/importação, arquivos hostis com licença anterior preservada,
dispositivo/armazenamento, estados armazenados, concorrência, segurança IPC e
inventário/política central. Somente a antiga asserção que proibia qualquer API
de licença foi adaptada para a nova interface autorizada; continuam proibidos
serviço completo, storeVerified, chave privada e identificação bruta no preload.

`--licenciamento-interface` exercita os botões reais em Angular, respostas do
seletor nativo controladas pelo harness, clipboard nativo, emissor de produção
vazio, ativação efêmera, erros, atualização, persistência e restauração. As capturas
reais ficam em `.cache/licensing-d2/{local,http,package}`. Medições de retângulos
verificam código de 85 caracteres contido no painel, ausência de overflow global
e botões rotulados em 1920×1080, 1366×768, 800×600, 640×480 e zoom 125% em 1366,
nos dois temas. Os arquivos `*-geometry.json` registram essas condições.

## Arquivos

Criados: `shared/licensing-ipc.ts`, `electron/ipc/licensing.ts`,
`electron/services/licensing/{controller,import-file,access-policy}.ts`,
`src/app/features/settings/license.{ts,html,scss}`,
`tests/licensing-integration.test.cjs`, `scripts/licensing-ui-scenario.mjs` e este
relatório. Alterados: `shared/contracts.ts`, `electron/preload/index.ts`,
`electron/main/index.ts`, `src/app/core/{desktop.service,navigation}.ts`,
`src/app/features/settings/settings.html`, `package.json`, `README.md`,
`scripts/{backup-restauracao-smoke,licensing-scenario,verify-package}.mjs` e a
asserções de superfície do preload em `tests/licensing.test.cjs` e
`tests/cadastros-ipc.test.cjs`. Sem dependência,
migração, segredo ou alteração de emissão V1.

## Checklist manual

1. Executar `git status --short`, preservar o trabalho e reiniciar o main com
   `npm.cmd run dev` (recarregar somente Angular não atualiza preload/IPC).
2. Abrir Configurações → Licença. Conferir código completo, cópia e orientação
   de privacidade. Em produção D.2, esperar Não ativado e aviso de preparação.
3. Cancelar o seletor; conferir que nada mudou. Selecionar arquivo inválido e
   confirmar mensagem amigável, sem caminho ou detalhes internos.
4. Não esperar ativar uma licença de teste na confiança de produção vazia.
   Para ensaio integral com chave efêmera e perfil isolado, executar:
   `node scripts/backup-restauracao-smoke.mjs --licenciamento-interface --menarss --backup-automatico`.
5. Acrescentar `--development` para HTTP; depois de `npm.cmd run pack`, acrescentar
   `--package` para Windows ASAR. O harness não usa o banco habitual.
6. Conferir as capturas e o painel nos temas Claro/Escuro, 1920 e 1366, janelas
   menores e teclado. O código deve quebrar visualmente, sem alterar a cópia.
7. Executar `npm.cmd run test:licenciamento`, `npm.cmd test`, `typecheck`, `lint`,
   `format:check`, `build`, `pack` e `node scripts/verify-package.mjs`.
8. Conferir resultados de restauração/reabertura e operações comerciais livres.
   Não testar corrupção ou restauração sobre dados habituais.
9. Validar a D.2 antes de autorizar D.3. Este trabalho não está pronto para
   comercialização licenciada. Não houve commit/push/reset ou descarte.
