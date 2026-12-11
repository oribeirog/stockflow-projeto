# Pré-5.2 E.4 — Impressão térmica não fiscal

## Encerramento — homologação física informada em 10/12/2026

**O proprietário confirmou a aprovação física do fluxo principal da E.4 na POS-58.**
Este registro substitui o estado de pendência das entregas técnicas anteriores,
preservadas abaixo como histórico. A fonte desta aprovação é o relato do proprietário
em **10/12/2026**; não é uma inferência do callback, uma simulação ou nova impressão
realizada pelo agente. Não foram alteradas funcionalidades neste encerramento.

### Resultados fisicamente aprovados

| Cenário / aspecto  | Resultado confirmado pelo proprietário                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| VENDA-20 à vista   | Comprovante comercial impresso corretamente                                                     |
| VENDA-19 a prazo   | Produtos, total de R$ 200,00, recebido de R$ 50,00, saldo de R$ 150,00 e parcelas corretos      |
| Identidade         | Logo MENARSS monocromática impressa                                                             |
| Área de impressão  | Corte lateral corrigido; valores monetários completos e legíveis                                |
| Avanço final       | Aproximadamente **2 cm**, conforme observação física; não é medida da altura total do documento |
| Diálogo do Windows | Impressão comercial funcionando com diálogo                                                     |
| Envio direto       | Impressão comercial funcionando sem diálogo                                                     |
| Segunda via        | Impressa e identificada corretamente                                                            |

Equipamento homologado: **POS-58**, bobina de 58 mm. O histórico técnico registra
driver `POS-58 11.3.0.1`, porta `USB001` e papel virtual aproximado de 58 × 3276 mm.
Não foi fornecida nova exportação de preferências ou de PrintTicket neste
encerramento; não se presume que medidas de calibração não relatadas tenham sido
confirmadas individualmente. O avanço observado no papel é evidência distinta
das medidas virtuais do driver e das estimativas do DOM.

**A aprovação se aplica ao equipamento e aos fluxos efetivamente testados. Não é
declaração de compatibilidade universal com impressoras térmicas, drivers ou bobinas.**
Não abrange transporte RAW ESC/POS, guilhotina, emissão fiscal, instalador ou E.5.

### Cobertura automatizada e limites da aprovação física

A última revisão automatizada aprovada permanece: **375 testes gerais, 22 específicos
de impressão e 47 de licenciamento**, além de typecheck, lint, formatação, build,
suíte UI, pack Windows x64, auditoria ASAR, Electron local/HTTP/ASAR e verificações
de backup/restauração. Esses resultados não foram reexecutados ou ampliados neste
encerramento documental; os registros detalhados continuam na seção técnica abaixo.

Continuam cobertos por testes automatizados, **sem nova aprovação física informada**:

- Bobinas de 80 mm, demais impressoras/drivers e combinações de área útil/deslocamento.
- Papel personalizado e modo D; sua antiga exceção era da API, não falha comprovada
  do hardware. A correção permanece, sem alegar homologação física desse modo.
- Impressão automática após confirmação e todas as variações de oferta/preferências.
- Múltiplas formas, descontos, recebimentos posteriores, cancelamentos, estornos,
  reembolsos, nomes muito longos, muitos itens e valores extremos além dos casos relatados.
- Logo desativada, asset ausente, calibração nos limites e todas as combinações de
  temas/resoluções/zoom. A logo **ativada** foi confirmada no papel.
- Impressora ausente, cancelamento, callback de erro, timeout, concorrência,
  deduplicação, recuperação e ausência de alteração comercial pela impressão.
- Segurança IPC/licenciamento e preservação de banco, estoque, financeiro, licença
  e backups, verificados pelos testes e auditorias; a impressão física não substitui
  essas verificações.

A VENDA-19 comprova o pagamento parcial, saldo e parcelas **desse documento**;
não comprova todas as combinações possíveis do Financeiro. Diálogo e envio direto
foram aprovados, sem inferir ativação/homologação da preferência automática.
Para outros equipamentos ou os cenários adicionais acima, usar o roteiro de
ensaio controlado preservado abaixo, com dados sintéticos e sem repetição automática.

As capturas e manifests anteriores continuam identificados como renderização real
com spool simulado e `physicalHomologation:false`/equivalentes: são artefatos
históricos de testes automatizados e não fotografias dos comprovantes impressos.
Não foram reclassificados como evidência física. O relato atual está separado no
[registro de encerramento e inventário](evidencias-pre-5.2-e4/encerramento-2026-12-10.json).

### Git, escopo da E.4 e conferência para commit

HEAD conferido: `37223b7b1df3579d97b3f06067d043d6143cae1e`. **Índice vazio: nenhum
arquivo staged.** Nenhum `git add`, commit ou push foi executado neste encerramento.
O conjunto final identificado contém **120 arquivos da E.4: 16 modificados e 104
não rastreados**, incluindo o registro de encerramento. O inventário completo de
caminhos e grupos está no JSON acima; arquivos não rastreados também precisam
ser incluídos pelo proprietário ao preparar o commit, após sua revisão.

- **37 arquivos de código/assets/testes:** integração main/preload/IPC/D.3,
  contratos, backend de impressão, preferências, template e logo, Configurações,
  prévia/integração de vendas, harness, auditoria ASAR e testes.
- **2 documentos:** `README.md` e este relatório.
- **81 evidências:** 70 PNGs e 11 JSONs, incluindo o registro de encerramento.
  As 70 capturas anteriores conferem com os SHA-256 de seus manifests e provêm
  dos ensaios sintéticos documentados. O JSON de consulta Windows contém somente
  metadados da impressora; não contém dump comercial ou licença.

A inspeção dos caminhos, tipos e textos candidatos não encontrou banco SQLite,
backup comercial, perfil operacional, arquivo temporário, log, pacote executável,
ativação de licença ou material de chave privada indevidamente incluído. Os JSONs
de evidência referenciam caminhos de **perfis sintéticos** e resultados de ensaio;
não contêm os perfis, bancos ou arquivos de ativação propriamente ditos.
`_MENARSS_TEST_DRIVER_58_` aparece apenas como fixture/registro de teste, não como
impressora real ou fallback do produto.

`.cache/`, `.local-data/`, `dist/`, `release/` e `node_modules/` permanecem ignorados
e fora do índice. As regras existentes também excluem bancos, WAL/SHM, logs,
variáveis de ambiente e cofre/chaves privadas. Não foi feita limpeza destrutiva,
inclusão forçada de arquivos ignorados ou acesso ao banco habitual/cofre definitivo.
O índice vazio comprova ausência de conteúdo staged; a conferência do conjunto
candidato permite ao proprietário revisar a inclusão manual sem usar `git add .`
indiscriminadamente. O histórico E.4 anterior foi preservado.

Esta execução altera somente README, relatório e registro documental de encerramento.
Os arquivos funcionais e as capturas mantêm seus conteúdos anteriores. Por isso,
não foi necessário recompilar, empacotar ou repetir as suítes funcionais. Neste
encerramento passaram `npm.cmd run format:check`, `git diff --check`, conferência
do inventário/links e SHA-256 das capturas e dos arquivos funcionais anteriores.

### Resumo final e mensagem sugerida de commit

A E.4 entrega configuração genérica de impressoras térmicas, comprovante não fiscal
compacto com marca oficial opcional, prévia/segunda via, integração após confirmação,
papel padrão/personalizado, calibração e diagnóstico protegido. O fluxo principal
foi homologado fisicamente na POS-58, preservando regras comerciais e o licenciamento.
Não há pendência física do fluxo principal relatado; a ampliação de compatibilidade
e os cenários adicionais continuam sujeitos aos limites descritos acima.

Mensagem proposta para **um futuro commit de toda a E.4**, não apenas deste relatório:

```text
feat: adiciona impressao termica de comprovantes nao fiscais

Integra configuração local, prévia, impressão e segunda via aos fluxos oficiais
de venda, com logo MENARSS, layout compacto e área útil calibrável para 58/80 mm.
Preserva IPC protegido, licenciamento e opções de papel mutuamente exclusivas,
sem alterar dados comerciais por imprimir ou repetir uma confirmação.

Validações: 375 testes gerais, 22 de impressão, 47 de licenciamento, suíte UI,
typecheck, lint, formatação, build, pack/auditoria e ensaios local, HTTP e ASAR.
Homologação física informada em 10/12/2026: fluxo principal na POS-58, incluindo
vista/prazo, logo, valores completos, diálogo/direto e segunda via.
Compatibilidade com outros equipamentos e bobina de 80 mm requer teste físico.
```

**Pré-5.2 E.4 encerrada no escopo homologado pelo proprietário, sem commit, push,
instalador ou início da E.5.**

---

## Refinamento do comprovante — 10/12/2026 — registro técnico anterior ao encerramento

**Registro da entrega anterior à confirmação física acima: naquele momento a
homologação final permanecia pendente.** O proprietário havia informado que a VENDA-20 produziu texto
comercial e segunda via na POS-58, mas houve corte à direita, valores incompletos,
deslocamento e comprimento excessivo. Isso comprova o transporte de conteúdo
comercial; não comprova adequação de largura ou avanço. Os êxitos mínimos A/B/C
informados em 09/12/2026 (6/2/1 tentativas) e a exceção de API do D permanecem
registrados no histórico. O D não foi classificado como falha de hardware.

### Diagnóstico e preservação

HEAD: `37223b7b1df3579d97b3f06067d043d6143cae1e`, sem commit/push nesta execução.
AGENTS, README, relatório, status/diff e arquivos não rastreados foram examinados
antes de editar. Foram inspecionados preferências, IPC, controller, construção
de opções, BrowserWindow/CSP, renderização, prévia, template comercial, fluxo de
confirmação/reimpressão, assets e harness. Baseline próprio desta revisão:
`.cache/thermal-design/baseline.json`. As alterações E.4 anteriores foram mantidas.

A implementação continua no processo principal, com Electron **43.8.6**,
`getPrintersAsync()` e `webContents.print()`. Não há novo canal IPC ou transporte:
119 canais classificados, 31 escritas comerciais. A prévia e o envio usam o
mesmo HTML gerado de dados oficiais. Falha/cancelamento não altera venda;
timeout não repete o trabalho. O callback positivo continua significando apenas
aceitação pelo subsistema, sem comprovar papel físico.

### Marca oficial monocromática

Não foi encontrado original vetorial. A fonte é
`src/assets/brand/menarss-logo.png`, SHA-256
`57d4214f3a0d7fcf3975228257e4034b060dc3043339abc58493684c602714f3`.
O script reproduzível `node scripts/thermal-brand.mjs` usa Sharp já instalado:
separa os pixels azuis dos dois arcos e os pixels brancos dos sete caracteres,
elimina pequenos componentes isolados de borda e representa os pixels restantes
como percursos SVG. Não usa fonte substituta nem redesenha a curvatura.
Escalas uniformes preservam cada conjunto; a composição horizontal coloca os
arcos à esquerda e os contornos originais de MENARSS à direita.

Arquivos: `menarss-thermal.svg` e `menarss-thermal-source.json` em
`src/assets/brand/`. O manifesto documenta limiares, caixas e componentes.
A logo colorida original não foi alterada. A versão térmica é preta, sem imagem
remota, gradiente ou fonte externa, até 38 mm de largura, proporcional e centralizada
na área útil. O nome da loja usa destaque próprio de 12 pt; a marca do software
não substitui a identificação comercial. O rodapé contém somente referência
discreta ao MENARSS.

O main lê apenas o caminho fixo do asset empacotado, valida tamanho e conteúdo
inerte e o inclui como SVG inline. Não houve relaxamento de CSP, sandbox,
contextIsolation ou Node no renderer. Fontes e dois ciclos de renderização são
aguardados antes de imprimir. Asset ausente/inválido omite apenas a marca, sem
reserva de espaço e sem perder texto comercial. O checkbox **Exibir logo MENARSS
no cabeçalho** inicia ativado em novas configurações e pode ser desativado.

### Comprovante enxuto e consistência financeira

Somente a apresentação foi simplificada. Serviços, consultas, somas/conferências,
registros de venda/financeiro e assinatura de consistência não foram substituídos.

- Cabeçalho: marca opcional, loja, título e um único aviso não fiscal.
- Segunda via: aviso destacado e horário conciso; não confirma novamente a venda.
- Identificação: número, cliente quando existente e data oficial. Se a data comercial
  difere do dia local de confirmação, ambas permanecem com rótulos distintos;
  caso coincidam, uma linha mostra data/hora de confirmação. Horários exibem minutos.
- Item: descrição e quantidade/unidade × preço unitário, com total líquido oficial.
  Descontos não nulos continuam identificados. Nomes longos quebram sem empurrar valores.
- Totais: um TOTAL original; subtotal apenas quando explica desconto/frete/despesa;
  linhas de desconto zero são omitidas.
- Pagamentos: formas históricas e valores oficiais válidos, sem dados de cartão.
  Venda quitada não imprime saldo zero ou outro total equivalente.
- A prazo: modalidade, recebimentos, SALDO PENDENTE e parcelas ainda abertas, com
  número/quantidade, vencimento e saldo oficial. Não são criadas parcelas ou fórmulas.
- Recebimentos posteriores/correções: contexto temporal curto, vinculado ao horário
  da via ou à consulta, distinguindo recebimentos na venda e posteriores. Não é
  apresentado como comprovante independente de recebimento.
- Estornos são excluídos das formas válidas; reembolsos pagos/pendentes e abatimentos
  permanecem quando existentes. Total após correções aparece apenas quando difere
  do original. Venda cancelada/estornada recebe aviso explícito de inatividade.

Foram removidos os parágrafos financeiros repetitivos e o segundo aviso fiscal.
Os dados completos continuam disponíveis nos módulos oficiais, sem alteração do banco.

### Área útil, margens e calibração

Bobina nominal, área HTML, posição horizontal, tamanho virtual e avanço físico
são tratados separadamente. O novo padrão conservador para 58 mm é **42 mm úteis,
1 mm à esquerda, deslocamento zero**; para 80 mm, **68 mm úteis e 2 mm à esquerda**.
Esses valores são pontos iniciais de calibração, não certificação de qualquer driver.
A área antiga terminava em 53 mm da coordenada nominal; a nova proposta de 58 mm
termina em 43 mm, afastando os valores da borda direita observada no ensaio.

A área útil admite 34 mm até a largura nominal menos 4 mm; margem esquerda de
0,5 a 15 mm; deslocamento de −3 a +3 mm, em décimos de milímetro. A soma precisa
manter início ≥0,5 mm e fim ≤bobina−1 mm. O formulário mostra início efetivo e
espaço restante à direita. Deslocamento positivo move para a direita.

O `article` tem exatamente a área útil, sem padding horizontal adicional; sua
margem é margem esquerda + deslocamento. `box-sizing:border-box` inclui bordas.
Valores numéricos monetários ficam inteiros; o símbolo R$ ou o par rótulo/valor
pode passar à linha seguinte. Datas de parcelas também não são partidas em dígitos.
Não há overflow oculto para esconder informação ou redução global de fonte.
O backend mede limites de elementos; o harness mede ainda os retângulos de cada
trecho de texto e compara o texto completo, inclusive centavos e caracteres especiais.

**Testar alinhamento** usa somente conteúdo sintético: esquerda/centro/direita,
divisórias, medidas e valores até o limite monetário do domínio. Usa o rascunho
validado das preferências, sem salvá-lo e sem consultar SQLite. Alterar um número
não imprime; cada teste exige clique explícito e mantém a proteção de intenção única.
Salvar continua sendo ação explícita separada.

O tamanho padrão mantém `usePrinterDefaultPageSize:true` e ausência efetiva de
`pageSize`, sem CSS `@page size`. O personalizado mantém `pageSize` e ausência
efetiva de `usePrinterDefaultPageSize`, inclusive sem `false`. Isso vale também
para D, agora 58/80 × 100 mm conforme bobina. A verificação somente leitura do
PrintTicket aceita perfil compatível com a bobina selecionada; A4/desconhecido
não é enviado silenciosamente como alternativa comercial.

**Limitação física:** a largura do DOM não demonstra área imprimível real. O driver
pode aplicar margens/escala; o comprimento virtual de aproximadamente 3276 mm da
POS-58 pode provocar avanço excessivo. A altura renderizada é uma estimativa de
conteúdo, não de bobina consumida. A proposta exigia teste físico controlado;
o resultado aprovado para a POS-58 está registrado no encerramento acima.
Não foram adicionados corte automático, RAW, driver ou biblioteca nativa.
Se houver avanço até o fim da página virtual, as alternativas controladas são
conferir um formato mais curto nas preferências do próprio driver (e atualizar a
prévia) ou ensaiar papel personalizado/altura fixa, após diagnóstico D e validação
física. Nenhuma dessas alternativas é ativada automaticamente ou declarada
homologada para esta impressora.

### Configurações genéricas e preferências antigas

Grupos: Impressora; Papel/calibração; Personalização; Estratégia; Comportamento;
Diagnóstico técnico avançado. Há bobinas de 58/80 mm, diálogo/direto, oferecer/
automática/não oferecer, loja, mensagem e logo. Automática continua exigindo
habilitação explícita, dispositivo e envio direto; não é ativada por esta revisão.
O nome POS-58 não está fixado nos textos da interface; o nome real retornado pelo
Windows permanece intacto, incluindo `PrinterInfo.name`.

Preferências continuam locais, fora de SQLite, backup comercial e licença. Leitura
legada preserva impressora, estratégia, altura, diálogo e comportamento; campos
novos recebem valores conservadores e aviso visível para revisão. A leitura não
reescreve o arquivo. Salvar é explícito e validado. Preferências corrompidas/ausentes
e dispositivo indisponível mantêm tratamento anterior, sem troca automática.

A impressora `_MENARSS_TEST_DRIVER_58_` (fixture com underscores de isolamento)
existe somente nos testes externos; não é enumerada ou usada como fallback em produção.
Após verificar preservação durante restauração, o harness limpa **somente seu próprio
identificador sintético** do perfil que acabou de criar, deixando seleção vazia,
diálogo e oferta para configuração manual. Um dispositivo real nunca é limpo.
O perfil antigo `ui-backup-s1EvIC` já contém POS-58 real; seu arquivo foi preservado.
A auditoria ASAR verifica ausência do identificador sintético no código distribuído.

### Validação desta revisão

| Verificação                            | Resultado                                                                                                                  | Evidência local                                                                   |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `npm.cmd run typecheck`                | Passou                                                                                                                     | `.cache/thermal-design/typecheck.log`                                             |
| `npm.cmd run lint`                     | Passou                                                                                                                     | `.cache/thermal-design/lint.log`                                                  |
| `npm.cmd run format:check`             | Passou                                                                                                                     | `.cache/thermal-design/format.log`                                                |
| Build de produção                      | Passou, inclusive no `pack`                                                                                                | `.cache/thermal-design/pack.log`                                                  |
| `npm.cmd test`                         | **375/375**, mais Angular nas duas origens e desktop offline                                                               | `.cache/thermal-design/test-general.log`                                          |
| `node --test tests/impressao.test.cjs` | **22/22**, antes 17                                                                                                        | `.cache/thermal-design/printing.log`                                              |
| `npm.cmd run test:licenciamento`       | **47/47**                                                                                                                  | `.cache/thermal-design/licensing.log`                                             |
| `npm.cmd run test:ui`                  | Suíte completa aprovada: cadastros, compras, vendas, financeiro, recebimentos, correções, reembolsos, dashboard e estoque  | `.cache/thermal-design/ui.log`                                                    |
| Electron local                         | Passou, renderização real e spool simulado                                                                                 | `.cache/thermal-design/local.log`                                                 |
| Electron HTTP                          | Passou, renderização real e spool simulado                                                                                 | `.cache/thermal-design/http.log`                                                  |
| `npm.cmd run pack`                     | Windows x64, somente diretório; não gera instalador                                                                        | `.cache/thermal-design/pack.log`                                                  |
| Auditoria ASAR                         | 11.706 arquivos, 119 canais, 61 bundles; assets idênticos; sem chaves privadas, fixtures ou impressora sintética no código | `.cache/thermal-design/asar-audit.log`                                            |
| Windows ASAR                           | Passou em perfil obrigatório de licenciamento de ensaio                                                                    | `.cache/thermal-design/package.log`                                               |
| Backup/restauração                     | Schemas 5/6/7 nos testes gerais; restauração/reabertura real e licença/prefs preservadas nos três ambientes                | Logs gerais e dos três ambientes                                                  |
| Preservação                            | 718 arquivos do baseline: 702 idênticos, 16 alterações de escopo; nenhum removido; **58 fontes protegidas idênticas**      | [Registro SHA-256](evidencias-pre-5.2-e4/refinamento-2026-12-10/preservacao.json) |

Os cinco testes adicionais cobrem marca/fallback, geometria/persistência/legado,
calibração sem SQLite, apresentação compacta e bobina de 80 mm. Permanecem os
testes de pagamentos, descontos, histórico, estornos, cancelamento, timeouts,
deduplicação, segurança IPC e ausência de escrita comercial. As asserções de textos
redundantes foram substituídas por verificações dos valores oficiais e condições
de apresentação, sem remover as verificações de integridade.

Nos três ambientes, o harness renderizou texto e logo reais para áreas úteis de
**34, 42, 46, 68 e 72 mm**, com logo ligada/desligada e asset indisponível. Foram
conferidos limites de elementos e de trechos de texto, valores até R$ 90 bilhões,
quantidade grande, nome longo, acentos, caracteres especiais e datas inteiras.
O texto original completo é comparado ao DOM, normalizando apenas o espaço
separável entre R$ e o valor. Foram exercitados seis planos comerciais com
diálogo/direto e ambas as estratégias, A/B/C/D, calibração sem salvar, alteração
58→80 na UI sem imprimir, erro/cancelamento e recuperação explícita.

Configurações e prévia foram capturadas em Claro/Escuro, 1366×768 a 100%/125%,
900×700 a 125% e 640×600 a 100%, com verificação de largura da página e diálogo,
navegação por teclado e recursos liberados. Cada ambiente validou também 16
exportações oficiais por leitores independentes depois de restaurar e reabrir.
Avisos de GPU/otimização de imagem e falhas de resposta injetadas pelo harness não
representaram falha das suítes; seus logs completos foram mantidos.

**Nenhum teste automatizado enviou trabalho à impressora real.** Enumeração,
PrintTicket e callback foram simulados externamente, sem hook de teste no código
distribuído. O ASAR comercial de ensaio usa somente chave efêmera de teste; o
cofre definitivo não foi acessado. O pacote de desenvolvimento atualizado está em
`release/win-unpacked/MENARSS.exe`; o pacote de ensaio obrigatório separado não
é um instalador ou uma distribuição comercial definitiva.

### Capturas e arquivos desta revisão

As 22 imagens selecionadas não foram editadas; origem, dimensões e SHA-256 constam
no [manifesto](evidencias-pre-5.2-e4/refinamento-2026-12-10/manifest.json). Os
[ensaios simulados](evidencias-pre-5.2-e4/refinamento-2026-12-10/ensaios-simulados.json)
registram argumentos, medidas e resultados dos três ambientes.

- Área útil/calibração: [Claro](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-calibration-light-1366-1.png),
  [Escuro](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-calibration-dark-1366-1.png),
  [125%](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-calibration-light-1366-1.25.png).
- Personalização: [Claro](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-branding-light-1366-1.png),
  [Escuro](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-branding-dark-1366-1.png).
- Prévia: [Claro](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-preview-light-1366-1.png),
  [Escuro](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-preview-dark-1366-1.png),
  [900 px/125%](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-preview-dark-900-1.25.png),
  [640 px](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-preview-dark-640-1.png).
- Documento: [VENDA-20](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-receipt-cash.png),
  [muitos itens — início](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-receipt-0.png),
  [continuação/totais](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-receipt-1.png).
- Limites: [34 mm/valor grande](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-layout-58-34-true-false.png),
  [logo desativada](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-layout-58-46-false-false.png),
  [fallback sem asset](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-layout-58-42-true-true.png),
  [bobina de 80 mm](evidencias-pre-5.2-e4/refinamento-2026-12-10/local-layout-80-68-true-false.png).
- ASAR: [configuração](evidencias-pre-5.2-e4/refinamento-2026-12-10/package-calibration-light-1366-1.png),
  [prévia](evidencias-pre-5.2-e4/refinamento-2026-12-10/package-preview-dark-1366-1.png),
  [80 mm](evidencias-pre-5.2-e4/refinamento-2026-12-10/package-layout-80-68-true-false.png).

Arquivos preexistentes alterados nesta revisão, relativamente ao baseline E.4:

- `shared/impressao.ts`: preferências de logo/calibração/80 mm, prévia e diagnóstico.
- `electron/services/impressao/{preferences,document,controller,electron,diagnostic,windows-paper}.ts`:
  leitura compatível, apresentação, calibração, geometria, captura e papel.
- `src/app/features/settings/{printing.ts,printing.html}`: grupos genéricos e controles locais.
- `src/app/shared/ui/{thermal-receipt.ts,thermal-receipt.html}`: largura dinâmica e mensagens genéricas.
- `tests/impressao.test.cjs`, `scripts/thermal-scenario.mjs`, `scripts/verify-package.mjs`:
  cobertura de regressão, renderização real e auditoria do asset/isolamento.
- `README.md` e este relatório.

Arquivos novos: `electron/services/impressao/brand.ts`, `scripts/thermal-brand.mjs`,
`src/assets/brand/menarss-thermal.svg`, `src/assets/brand/menarss-thermal-source.json`
e a pasta de evidências desta revisão. Nenhum arquivo anterior foi removido;
nenhuma fonte de banco/migração/domínio, serviço comercial, backup, licenciamento,
emissor, dependência ou marca colorida mudou nesta revisão. Os demais arquivos
E.4 já modificados antes do início continuam preservados e sem commit.

### Checklist físico — roteiro da homologação e de cenários adicionais

O fluxo principal foi aprovado conforme o encerramento acima. Este roteiro fica
preservado para regressão e validação de outros cenários/equipamentos; sua presença
não significa que todas as etapas adicionais foram homologadas fisicamente.

Usar somente perfil de ensaio e documentos sintéticos. O perfil anterior
`.local-data/test/ui-backup-s1EvIC` mantém VENDA-20 à vista (R$ 100,00) e VENDA-19
a prazo (R$ 200,00; recebido R$ 50,00; pendente R$ 150,00), bem como a seleção
real feita pelo proprietário. Não substituímos essas preferências. Reiniciar o
processo Electron após atualizar código; instruções de abertura isolada permanecem
no registro histórico abaixo. Não abrir o banco habitual para estes testes.

1. Em Configurações → Impressão, atualizar lista e conferir o identificador real.
2. Selecionar 58 mm, papel padrão do driver e **Abrir diálogo do Windows**. Desativar
   impressão automática. Conferir aviso de layout novo, área útil/margem/deslocamento,
   nome da loja e logo. Salvar explicitamente.
3. Reabrir VENDA-20 e conferir prévia. Enviar **uma tentativa** pelo diálogo nativo.
   Verificar marca/arcos/letras, loja, venda/data, item, 1 × R$ 100,00, TOTAL R$ 100,00,
   Pix, mensagem, aviso não fiscal e segunda via quando aplicável.
4. Conferir bordas esquerda/direita, centavos completos, largura, comprimento e avanço.
   Registrar driver, papel, medidas e resultado no papel; aceitação da API não basta.
5. Se necessário, executar **um** teste de alinhamento, ajustar medidas sem envio
   automático e salvar somente após conferir. Não tentar compensar corte com fonte ilegível.
6. Se houver corte, branco ou avanço excessivo, registrar diagnóstico e **interromper**
   ensaios até investigar. Não executar laços nem consumir bobina repetidamente.
7. Só após o primeiro cenário funcionar, testar envio direto por ação explícita,
   verificando uma única cópia equivalente.
8. Testar VENDA-19/recebimentos parciais: total, recebido, saldo pendente e parcelas
   reais; reimprimir após recebimento sintético e conferir referência temporal.
9. Testar nome longo, valores grandes, caracteres especiais, logo ativada/desativada.
10. Testar ausência controlada da impressora, mensagem e tentativa explícita posterior;
    nenhuma alteração/duplicação comercial pode ocorrer.
11. Para 80 mm ou outra impressora, repetir calibração e homologação do driver. Não
    há afirmação de compatibilidade universal.

Na entrega técnica anterior, a correção do corte e o avanço aguardavam validação.
O proprietário confirmou posteriormente esses aspectos no equipamento testado,
conforme o encerramento acima. Permanecem as restrições de commit, push,
instalador e E.5 desta execução.

---

## Registros históricos preservados

## Revisão comercial — 09/12/2026 — estado atual

Esta seção substitui as hipóteses dos registros históricos abaixo. HEAD inicial
e final de referência: `37223b7b1df3579d97b3f06067d043d6143cae1e`. A E.4 segue
sem commit. Todas as alterações anteriores, incluindo arquivos não rastreados,
foram preservadas; baseline desta revisão em `.cache/thermal-commercial/baseline.json`.
AGENTS, README, relatório, contratos/preload/IPC, backend, preferências, template,
prévia, confirmação/reimpressão e testes foram examinados antes das modificações.

### Homologação física informada pelo proprietário

Em **09/12/2026**, o proprietário confirmou impressão real das quatro linhas
do diagnóstico na **POS-58**, driver `POS-58 11.3.0.1`, porta `USB001`:

| Modo | Tentativas físicas aprovadas | Opções de papel/dispositivo                                                      |
| ---- | ---------------------------: | -------------------------------------------------------------------------------- |
| A    |                            6 | Diálogo, sem `deviceName`, `usePrinterDefaultPageSize: true`, sem `pageSize`     |
| B    |                            2 | Diálogo, `deviceName: POS-58`, `usePrinterDefaultPageSize: true`, sem `pageSize` |
| C    |                            1 | Direto, `deviceName: POS-58`, `usePrinterDefaultPageSize: true`, sem `pageSize`  |

Todos usaram `color:false`, `printBackground:false`, `copies:1`, callback
`success:true`/`WINDOWS_ACCEPTED`, sem exceção ou timeout, **com texto confirmado
no papel pelo proprietário**. O êxito anterior do Windows/Bloco de Notas também
permanece registrado. Essa homologação abrange apenas o documento mínimo;
**comprovantes comerciais, avanço da bobina e segunda via comercial ainda não
estão homologados fisicamente**.

### Causa real do D e correção comum

O D lançou antes de alcançar o driver:

```text
usePrinterDefaultPageSize cannot be combined with pageSize
```

O registro real tinha `usePrinterDefaultPageSize:false` **presente**, junto de
`pageSize:{width:58000,height:100000}`, sem callback e sem timeout. A mesma
combinação existia na impressão comercial original. Não foi falha de hardware.

O construtor único `printPlan` agora produz objetos mutuamente exclusivos:

- Padrão do driver: `usePrinterDefaultPageSize:true`, chave `pageSize` ausente.
- Personalizado: `pageSize` presente, chave `usePrinterDefaultPageSize` ausente,
  inclusive sem `false` ou `undefined` explícito.

Isso vale para A/B/C/D, teste padrão, comprovante com diálogo/direto, automática
explícita e reimpressão. O tipo compartilhado é uma união exclusiva; há validação
de presença com `Object.hasOwn` imediatamente antes da API. O D permanece como
ensaio controlado 58 × 100 mm e não precisa de repetição física agora.

**Lacuna anterior corrigida:** o mock de impressão aceitava ambas as chaves e os
testes verificavam o valor `false`, em vez de verificar a ausência da propriedade.
O harness agora reproduz a exceção de combinação proibida. Evidências anteriores
continuam históricas; não demonstravam compatibilidade física do D.

### Estratégias e preferências

Configurações → Impressão expõe `estrategiaPapel`:

- **Usar tamanho padrão do driver — recomendado para POS-58**:
  `PAPEL_PADRAO_DRIVER`; usa o dispositivo explicitamente configurado, uma cópia,
  cor/fundo desligados e `silent` conforme a escolha do diálogo. Não envia
  `pageSize` nem injeta `@page size` no HTML comercial.
- **Usar tamanho personalizado**: `PAPEL_PERSONALIZADO`; preserva altura por
  conteúdo ou fixa, validações e paginação, sem a propriedade incompatível.

Perfis novos começam com papel do driver, diálogo **ligado**, oferta de impressão
após confirmação e automática desligada. Preferências salvas sem a nova chave
mantêm a estratégia anterior **personalizada**, demais valores e bytes do arquivo;
não há regravação automática. Um aviso orienta revisar estratégia e diálogo e
salvar explicitamente. Preferências já salvas com estratégia são recuperadas
literalmente. O identificador continua `PrinterInfo.name`, sem normalização do
nome do dispositivo ou seleção silenciosa de outra fila.

O modo com diálogo usa o caminho B; o direto usa C. Envio direto requer a escolha
explícita no formulário. Automática exige também a preferência explícita após a
venda e dispositivo válido, sem diálogo. Não há tentativa automática alternativa
após erro ou timeout, nem segunda cópia para compensar retorno indeterminado.

### Template único, largura e comprimento

Dados e linhas comerciais continuam no mesmo modelo oficial: identificação da
loja/venda/data/cliente, itens históricos, quantidades/unitários/descontos/totais,
modalidade, pagamentos válidos, saldo, parcelas, cancelamentos/estornos e segunda
via. Não foram introduzidos cálculos financeiros alternativos. A única adaptação
do template é a regra de papel condicionada à estratégia. Prévia e impressão
usam esse mesmo HTML, com fonte/cores/margens de conteúdo preservadas.

Os cinco conceitos permanecem separados:

1. Bobina física: 58 mm, sujeita à conferência do equipamento.
2. Texto: 48 mm úteis, no corpo de 58 mm com margens laterais de 5 mm, preto/branco.
3. Página virtual do driver: leitura observada **58,057 × 3.275,974 mm**.
4. Altura do conteúdo: medida pelo DOM após fontes e renderização, sem converter
   esse número em promessa de avanço físico.
5. Avanço real da bobina: só é confirmado pelo proprietário no papel.

A prévia informa estratégia, perfil Windows quando disponível, altura do conteúdo
e páginas estimadas. Não confunde altura renderizada com comprimento alimentado.
Os ensaios medem os 58/48 mm reais do DOM, inclusive nomes longos/muitos itens e
ambos os temas. Não há ajuste para A4, redução automática de fonte, `pageRanges`
para cortar páginas, guilhotina ou comandos ESC/POS.

### Verificação do perfil Windows e limite da API

O processo principal consulta o PrintTicket da fila selecionada, somente leitura,
por um comando PowerShell fixo via `execFile`, sem shell intermediário. O nome
vai em variável de ambiente, nunca interpolado como código. Janela oculta,
`-NoProfile`, limite de saída e prazo de oito segundos; nenhum driver ou biblioteca
é instalado e nenhuma preferência/tarefa Windows é alterada.

Em papel padrão, só é permitido enviar se o Windows expuser largura entre 57 e
59 mm e altura entre 30 e 5.000 mm. Perfil ausente, inesperado ou A4 gera
`DRIVER_PAPER_UNKNOWN`, antes de `print`; timeout da consulta gera
`DRIVER_PAPER_TIMEOUT`, com indicação de que nenhum trabalho foi enviado.
A prévia continua disponível sem perfil confirmado, mas o envio fica bloqueado.
Alteração do perfil depois da prévia exige atualizá-la (`PREVIEW_STALE`).

Essa proteção é necessária porque o [Electron documenta um fallback interno para
A4 quando não consegue obter o formato padrão](https://www.electronjs.org/docs/latest/api/web-contents#contentsprintoptions-callback).
O MENARSS não solicita A4 nem faz essa troca; bloqueia perfil não verificado e
mantém o conteúdo fixo de 58 mm. **A API não retorna o tamanho final escolhido
internamente pelo Electron/driver**, portanto a leitura Windows não certifica o
resultado físico nem permite garantir que esse fallback interno nunca ocorra.
Essa limitação fica explícita em Configurações e nesta documentação.

Não se presume que o uso de papel padrão elimine avanço até o fim da página
virtual. Se houver avanço excessivo, registrar o comprimento e verificar no driver
um formulário de 58 mm mais curto suportado, repetindo uma única impressão
controlada. Outra alternativa é papel personalizado, após validar o D corrigido
e depois o comprovante completo. Não existe fallback automático entre estratégias.
Se o driver não permitir comprimento adequado, a homologação comercial permanece
pendente; não será contornada por corte de conteúdo ou RAW não verificado.

### Fluxos comerciais, privacidade e segurança

Não há gravação comercial ao imprimir. Oferta/automática continuam somente depois
da confirmação oficial persistida. Falha mantém venda/estoque/financeiro intactos;
reimpressão usa a venda por ID e não chama confirmar novamente. Segunda via e
horário, situação financeira datada e recebimentos posteriores continuam oficiais.

O diagnóstico inclui `PAPEL_PADRAO_DRIVER`/`PAPEL_PERSONALIZADO`, opções realmente
passadas, estados de carregamento/renderização, callback original seguro, exceção
e timeout. Não inclui dados pessoais, valores de venda, HTML, segredos ou cofre.
`WINDOWS_ACCEPTED` segue sendo aceite do subsistema, não confirmação física.
Permanecem 119 canais IPC e 31 escritas protegidas, sem novos canais ou bypass D.3.
Schema 7, migrações, backups 5/6/7, E.1–E.3 e serviços comerciais não foram alterados.

### Resultados automatizados desta revisão

| Verificação           | Resultado                                                           | Registro em `.cache/thermal-commercial` |
| --------------------- | ------------------------------------------------------------------- | --------------------------------------- |
| Typecheck / lint      | Passaram                                                            | `typecheck-final.log`, `lint-final.log` |
| Build                 | Passou                                                              | `build.log`                             |
| Específicos           | 17/17, incluindo timeout do perfil Windows                          | `specific-final.log`                    |
| Geral                 | 370/370 + Angular/desktop isolados                                  | `general.log`                           |
| Electron local        | Passou, seis combinações comerciais e A–D, recuperação e reabertura | `local.log`                             |
| Suíte UI              | Passou integralmente                                                | `ui.log`                                |
| Licenciamento         | 47/47                                                               | `licensing.log`                         |
| Electron HTTP         | Passou, seis combinações, A–D, recuperação e reabertura             | `http.log`                              |
| Pack / auditoria ASAR | Passou; 119 canais, 61 bundles, sem chaves privadas                 | `pack.log`, `asar-audit.log`            |
| Windows ASAR          | Passou em perfil obrigatório isolado, com spool simulado            | `package.log`                           |
| Format:check          | Passou                                                              | `format.log`                            |

O HTML, DOM, IPC e renderização dos comprovantes são reais; enumeração, perfil do
driver e callback de impressão são simulados externamente no harness. **Nenhuma
impressão física é enviada pelos testes automatizados.** Há validação das chaves
ausentes, medidas e CSS, venda à vista/a prazo/parcial, múltiplas formas,
descontos/acentos/nomes longos/muitos itens, segunda via, erros/cancelamento/timeout,
deduplicação, preservação das preferências e snapshots comerciais sem escrita.
O comando de leitura real do perfil Windows foi executado separadamente, sem
acessar vendas ou emitir papel: `driver-readonly.log`.

Arquivos desta revisão: contratos de impressão; preferências/controlador/backend;
`diagnostic.ts`, `windows-paper.ts` (novo), regra `@page` de `document.ts`;
Configurações e prévia; testes de impressão e harness/auditoria; README, relatório
e evidências. Não há alterações nos comandos oficiais de venda/compra/financeiro,
licenciamento, migrações ou formato de backup. Sem dependências novas, instalador,
commit, push, E.5, documento fiscal ou ESC/POS RAW.
O fechamento SHA-256 confirmou 681 de 698 arquivos do baseline idênticos e
nenhuma diferença nas 46 fontes protegidas de banco/migrações, domínio,
backup/restauração, licenciamento/emissor e lockfile. As 17 diferenças em arquivos
existentes são a integração de impressão, UI, testes e documentação listadas
acima, além do helper novo e das evidências adicionais. Registro detalhado em
`.cache/thermal-commercial/preservation.json`; nenhum arquivo anterior foi apagado.

Capturas reais novas, com dados sintéticos e spool simulado:

- Configurações: [Claro](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/strategy-light-1366-1.png),
  [Escuro](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/strategy-dark-1366-1.png),
  [125%](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/strategy-light-900-1.25.png).
- Prévia: [Claro](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/preview-light-1366-1.png),
  [Escuro](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/preview-dark-1366-1.png),
  [640×600](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/preview-dark-640-1.png).
- ASAR: [estratégia](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/asar-strategy-light-1366-1.png),
  [prévia](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/asar-preview-dark-1366-1.png).
- Documento longo: [primeiro segmento](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/receipt-0.png),
  [totais](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/receipt-2.png).

O [manifesto](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/manifest.json)
registra dimensões, origem e SHA-256 das 16 imagens sem edição. Os
[planos simulados](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/planos-simulados.json)
registram os seis casos comerciais, argumentos efetivos e medidas reais do DOM;
não representam saída física. Nenhum dado/arquivo de evidência anterior foi apagado.

### Checklist físico comercial final — pendente

Foi preservado um perfil de ensaio em
`.local-data/test/ui-backup-s1EvIC`, com documentos oficiais sintéticos já
confirmados: **VENDA-20** à vista (R$ 100,00) e **VENDA-19** a prazo (R$ 200,00,
R$ 50,00 recebidos, R$ 150,00 pendentes). O
[registro do perfil](evidencias-pre-5.2-e4/comercial-driver-2026-12-09/perfil-manual.json)
contém IDs e valores esperados. Não restaurar esse material na base habitual.

Para abrir esse perfil no desenvolvimento, fechar outras instâncias e executar
na raiz do repositório, em PowerShell:

```powershell
$e4RunAnterior = $env:MNR_UI_TEST_RUN
try {
  $env:MNR_UI_TEST_RUN = 'ui-backup-s1EvIC'
  npm.cmd run dev
} finally {
  if ($null -eq $e4RunAnterior) {
    Remove-Item -LiteralPath Env:\MNR_UI_TEST_RUN -ErrorAction SilentlyContinue
  } else {
    $env:MNR_UI_TEST_RUN = $e4RunAnterior
  }
}
```

Esse comando abre somente o perfil isolado, sem mocks de impressora: qualquer
impressão solicitada manualmente nele é real. A preferência de impressora ainda
é a sintética do harness; selecionar **POS-58** explicitamente antes de imprimir.
É desenvolvimento, não distribuição comercial ou ativação definitiva.
Pelo histórico, a impressão de uma venda já confirmada é identificada como 2ª via.

1. Fechar/reiniciar o Electron atualizado e usar somente o perfil de homologação.
2. Selecionar `POS-58`, conferir driver/porta, escolher **papel padrão do driver**,
   marcar **Abrir diálogo do Windows**, manter **Oferecer** e salvar explicitamente.
3. Abrir a venda sintética simples: quantidade 1, unitário/total **R$ 100,00**,
   recebido **R$ 100,00**, saldo **R$ 0,00**. Conferir a prévia; solicitar uma cópia.
4. No diálogo conferir POS-58/formato. No papel conferir texto, acentos, 58/48 mm,
   alinhamento, valores, aviso NÃO É DOCUMENTO FISCAL e conteúdo completo.
5. Medir aproximadamente o texto e o avanço total da bobina; anotar margens,
   espaços vazios, quebras ou cortes. Se houver avanço excessivo, parar e registrar.
6. **Somente após o primeiro teste funcionar**, desligar diálogo, salvar e pedir
   uma cópia explícita da mesma venda. Conferir equivalência e uma única cópia.
7. Abrir venda sintética a prazo: quantidade 2, unitário **R$ 100,00**, total
   **R$ 200,00**, recebido posterior **R$ 50,00**, saldo **R$ 150,00**; conferir
   modalidade, parcelas/vencimentos e situação financeira datada.
8. Reabrir venda confirmada, Reimprimir comprovante; conferir 2ª VIA e horário,
   sem nova confirmação, estoque ou recebimento.
9. Simular indisponibilidade controlada; fila instalada pode aceitar trabalho
   mesmo desconectada. Conferir erro/estado real, reconectar e pedir outra via
   explicitamente, conferindo a fila antes para evitar duplicação.
10. Registrar configuração, callback, papel legível, comprimento/avanço, largura,
    margens e aceite do proprietário. Automática só deve ser ativada por escolha
    explícita; D/custom não precisa ser repetido agora.

**A homologação física dos comprovantes comerciais permanece pendente.** Os nove
testes mínimos A/B/C aprovados não substituem essa conferência de conteúdo e papel.

## Histórico do diagnóstico POS-58 — antes da homologação mínima de 09/12/2026

O proprietário informou que a página de teste do Windows **e um texto do Bloco de
Notas** imprimiram palavras, números e valores corretos na POS-58, com margens e
quebras inadequadas. O MENARSS retornou `PRINT_FAILED`. Isso comprova um caminho
funcional Windows/driver/equipamento para esses programas; não identifica a causa
da incompatibilidade no Electron nem comprova compatibilidade do HTML comercial.

HEAD continua `37223b7b1df3579d97b3f06067d043d6143cae1e`. A implementação E.4
anterior continua sem commit, com as alterações já entregues preservadas. O novo
baseline, incluindo arquivos E.4 ainda não rastreados, está em
`.cache/thermal-pos58/baseline.json`. Não foram usados banco habitual, cofre,
operações comerciais ou impressão física automática neste diagnóstico.

### Evidência Windows somente leitura

`Get-Printer`, `Get-PrinterDriver`, `Get-PrintConfiguration` e `Get-PrintJob`
encontraram neste ambiente:

- Fila `POS-58`, porta `USB001`, nome do driver `POS-58 11.3.0.1`.
- Fabricante **informado pelo driver**: `POS`; ambiente Windows x64; `MajorVersion: 3`.
  A propriedade `DriverVersion` devolveu 0, não uma versão de binário confirmada.
- Status numérico 0 e nenhuma tarefa na fila naquele instante. Isso não comprova
  papel, conexão física ou o resultado de uma tentativa futura.
- `PaperSize` não foi informado pelo cmdlet. O `PrintTicketXML` forneceu a opção
  `ns0000:ZIJIPAPER3276`, largura 58.057 µm e altura 3.275.974 µm: aproximadamente
  **58,057 × 3.275,974 mm** (comprimento virtual próximo de 3,276 m).

As unidades são definidas pelo [Print Schema PageMediaSize da Microsoft](https://learn.microsoft.com/en-us/windows/win32/printdocs/pagemediasize).
Esse comprimento virtual não prova avanço físico de três metros nem é causa
comprovada do `PRINT_FAILED`. Antes dos modos com papel padrão, conferir no driver
o comprimento/avanço para evitar consumo excessivo. Nenhuma propriedade da fila,
driver, porta ou tarefa foi alterada ou cancelada pela inspeção.

### Problema localizado no diagnóstico anterior

O backend já aguardava `loadURL` e usava uma janela isolada. Entretanto, **sempre**
injetava `@page` e enviava `pageSize` personalizado, inclusive com diálogo nativo;
portanto, esse diálogo não isolava o tamanho padrão do driver. O callback era
reduzido a código/mensagem e seu `failureReason` técnico era perdido.
Não é possível recuperar retroativamente o motivo descartado; é necessária uma
nova tentativa controlada para obter o callback da POS-58.

Agora a renderização aguarda `document.fonts.ready`, dois frames, `readyState`
`complete` e ausência de carregamento do frame principal, com prazos limitados.
O estado é conferido novamente antes de chamar `print`. Sandbox, isolamento,
CSP, JavaScript da página desligado e limpeza de recursos continuam preservados.
O template comercial e suas opções de papel/margens **não foram trocados** por
uma estratégia considerada compatível apenas por simulação.

### Configurações → Impressão → Diagnóstico POS-58 — HTML mínimo

Documento constante, sem dados do renderer ou comerciais, imagens, tabelas,
template de venda ou recursos externos:

```text
MENARSS
TESTE ELECTRON
1234567890
VALOR R$ 15,50
```

| Modo | Dispositivo                                   | Envio          | Papel                                                                                                                                                          |
| ---- | --------------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A    | Sem `deviceName`; escolher POS-58 manualmente | Diálogo nativo | `usePrinterDefaultPageSize: true`, sem `pageSize`, `@page` ou margens personalizadas                                                                           |
| B    | Identificador exato selecionado na lista      | Diálogo nativo | Mesmo padrão de A                                                                                                                                              |
| C    | Identificador exato selecionado na lista      | Direto         | Mesmo padrão de A                                                                                                                                              |
| D    | Identificador exato selecionado na lista      | Direto         | Registro original continha ambas as chaves e lançou exceção. Na revisão atual: apenas `pageSize: {width:58000,height:100000}`, sem `usePrinterDefaultPageSize` |

Todos solicitam preto e branco, sem fundos e uma cópia. A pode ser executado sem
impressora previamente salva; nunca usa envio silencioso à impressora padrão.
B–D exigem correspondência literal na lista do Windows. D exige a marcação
explícita de que os modos anteriores foram comparados. Cada clique faz uma
tentativa individual, sem repetição ou fallback. Cliques duplicados e intenções
repetidas continuam bloqueados. Os ensaios não salvam preferências e não consultam
SQLite. Não é necessário preencher nome da loja ou configurar automática.

É reutilizado `impressao:testar`, com modo/dispositivo/comparação validados;
nenhum canal novo ou mudança de classe D.3. A chamada antiga de teste continua
disponível. Permanecem 119 canais e 31 escritas comerciais protegidas.

### Registro técnico por tentativa

São mantidas até 12 tentativas em memória nesta sessão, consultáveis em
Configurações, inclusive para impressão comercial. Copiar o campo de registro
com Ctrl+A/Ctrl+C **antes de encerrar o aplicativo**. Não há gravação automática
do recibo, histórico financeiro ou texto comercial em arquivos de diagnóstico.

Cada tentativa contém modo, identificador técnico aleatório, início/fim, etapa,
opções preparadas (as efetivamente passadas quando `printChamado` é verdadeiro),
HTML carregado, `readyState`, renderização concluída, carregamento antes do envio,
chamada de `print`, callback `success`/`failureReason`, código, exceção e timeout.
Os motivos técnicos originais seguros, como `Print job failed`, `Print job
canceled` e `Invalid printer settings`, são preservados literalmente. Textos
dinâmicos têm remoção de caminhos, e-mails, CPF, valores/identificadores longos,
tokens e controles, com limite e indicador `redigido`. Não são registrados HTML,
ID de venda, cliente, valores comerciais, stack ou segredos de licença.

O callback tem prazo de 45 segundos; ausência de resposta fica INDETERMINADO,
sem repetição. Exceções e falhas de carregamento são distinguidas do callback.
Ausência de status da impressora não é falha. `filaWindows: NAO_VERIFICADA` é
deliberado: a API não devolve ID do trabalho nem comprova entrada/saída da fila.
O proprietário deve observar a fila no Windows e registrar separadamente papel,
fila e retorno da API. ACEITO continua sem significar homologação física.
As opções registradas são o objeto passado ao Electron; escolhas finais feitas
no diálogo e ajustes efetivos do driver não são retornados por essa API.

### Homologação individual e interpretação

1. Reiniciar o Electron atualizado; alterações do main não usam hot reload.
2. Conferir nome/porta/driver e comprimento do papel padrão. Não alterar o banco.
3. Abrir o diagnóstico mínimo e executar **somente A**. Escolher POS-58 e anotar
   também as opções escolhidas no diálogo do Windows.
4. Copiar registro; conferir fila e quatro linhas no papel, margens e avanço.
5. Selecionar POS-58 na lista do MENARSS; executar **B**, registrar e conferir.
6. Executar **C**, registrar e conferir; antes de repetir após timeout, verificar
   se a fila ainda contém trabalho para evitar cópias involuntárias.
7. Após comparar A/B/C, marcar a confirmação e executar **D** uma única vez.
8. Para cada modo informar: callback, código/etapa, fila observada ou não,
   texto real/branco/sem papel, margens, comprimento e cancelamento se houver.

As hipóteses comparativas deste registro foram substituídas pelos testes físicos
informados acima. A/B/C imprimiram o documento mínimo; D foi interrompido pela
validação da API, sem avaliar o driver. Callback positivo com papel em branco
continuaria sendo falha física de homologação.

Na entrega deste diagnóstico ainda não havia modo homologado. Posteriormente o
proprietário confirmou A/B/C mínimos; a integração comercial e suas pendências
estão na seção atual. Se houver falhas físicas comerciais, coletar registros,
configuração do driver e fila antes de avaliar caminho Windows nativo gráfico
ou ESC/POS. O sucesso do Bloco de Notas não comprova transporte RAW; não foi
instalado driver/biblioteca ou criado fallback ESC/POS às cegas.

### Validação desta revisão

Os registros históricos de 05/12 permanecem nas seções seguintes, sem representar
homologação da POS-58. Nesta revisão:

| Verificação                            | Resultado                                                    | Registro em `.cache/thermal-pos58` |
| -------------------------------------- | ------------------------------------------------------------ | ---------------------------------- |
| `npm.cmd run typecheck`                | Passou                                                       | `typecheck-final.log`              |
| `npm.cmd run lint`                     | Passou                                                       | `lint-final.log`                   |
| `npm.cmd run build`                    | Passou                                                       | `build-final.log`                  |
| `node --test tests/impressao.test.cjs` | 13/13                                                        | `specific-final.log`               |
| `node --test tests/*.test.cjs`         | 366/366                                                      | `general.log`                      |
| `npm.cmd run test:cadastros`           | Passou em ambas as origens                                   | `angular.log`                      |
| `node scripts/smoke.mjs`               | Passou, perfil isolado                                       | `desktop.log`                      |
| `npm.cmd run test:licenciamento`       | 47/47                                                        | `licensing.log`                    |
| Electron local + UI POS-58             | Passou; modos A–D, recuperação e reaberturas; spool simulado | `local-final.log`                  |
| Electron HTTP                          | Passou; modos A–D, recuperação e reaberturas; spool simulado | `http.log`                         |
| Pack Windows x64 / auditoria           | Passou; 119 canais, 61 bundles, sem chaves privadas          | `pack-final.log`, `asar-audit.log` |
| Windows ASAR                           | Passou; modos A–D, recuperação e reaberturas; spool simulado | `package-final.log`                |
| `npm.cmd run format:check`             | Passou                                                       | `format-final.log`                 |

Os 13 testes específicos incluem três novos testes agrupados de modos,
validação, deduplicação, ausência de acesso ao banco e motivos técnicos seguros.
O harness verifica HTML carregado, renderização completa, `print` chamado,
callback original seguro e objeto de opções recebido, incluindo ausência das
chaves `deviceName`/`pageSize` conforme o modo. Exercita os quatro modos em Claro
e Escuro, teclado, resoluções reduzidas e zoom nativo 100%/125%, com proteção
contra clique duplicado, recuperação e preservação de preferências.

**O harness intercepta `print`: não abre diálogo nativo nem envia papel à fila
real.** HTML/DOM/IPC são reais; aceite/cancelamento/falha do driver são simulados.
Os `Print job failed` nesses resultados são injetados pelo teste, não um callback
capturado da POS-58 física. Os modos ainda precisam de comparação pelo proprietário.

O primeiro ensaio UI parou por lista desatualizada após a reconexão simulada.
O harness foi corrigido para solicitar Atualizar lista antes dos ensaios; o
produto preserva a seleção e exige atualização explícita após mudança da lista.

Arquivos desta revisão: `shared/impressao.ts`,
`electron/services/impressao/{diagnostic,backend,controller,electron}.ts`,
`src/app/features/settings/printing.{ts,html,scss}`, `tests/impressao.test.cjs`,
`scripts/thermal-scenario.mjs`, `scripts/verify-package.mjs`, este relatório e
novas evidências. O template `document.ts`, as vendas, financeiro, banco,
migrações, backup/restauração e licenciamento não foram modificados nesta revisão.
O comparativo com o baseline de 09/12 confirmou 673 de 684 arquivos idênticos;
as 11 diferenças são os arquivos existentes de diagnóstico listados acima,
além dos arquivos novos autorizados. O registro detalhado fica em
`.cache/thermal-pos58/preservation.json`; HEAD permanece inalterado.

Evidências novas: [diagnóstico Claro](evidencias-pre-5.2-e4/pos58-2026-12-09/pos58-light-1366-1.png),
[Escuro](evidencias-pre-5.2-e4/pos58-2026-12-09/pos58-dark-1366-1.png),
[125% em 900×700](evidencias-pre-5.2-e4/pos58-2026-12-09/pos58-light-900-1.25.png)
e [640×600](evidencias-pre-5.2-e4/pos58-2026-12-09/pos58-dark-640-1.png).
As dez capturas sem edição (oito locais e duas ASAR) constam do
[manifesto](evidencias-pre-5.2-e4/pos58-2026-12-09/manifest.json).
ASAR: [Escuro](evidencias-pre-5.2-e4/pos58-2026-12-09/asar-pos58-dark-1366-1.png)
e [Claro 125%](evidencias-pre-5.2-e4/pos58-2026-12-09/asar-pos58-light-900-1.25.png).
Os [registros simulados A–D](evidencias-pre-5.2-e4/pos58-2026-12-09/tentativas-simuladas.json)
mostram os parâmetros e estados do ensaio automatizado. A
[inspeção Windows real somente leitura](evidencias-pre-5.2-e4/pos58-2026-12-09/windows-printer.json)
é uma evidência distinta, sem envio de trabalho ou homologação de papel.

## Diagnóstico inicial — 05/12/2026

HEAD inicial: `37223b7b1df3579d97b3f06067d043d6143cae1e`. Git limpo, sem diff.
E.1–E.3 estavam commitadas pelo proprietário. Schema **7**, migrações 0001–0007,
Electron instalado **43.8.6**, Angular com API tipada do preload e D.3 com 114
canais/31 escritas comerciais. Baseline SHA-256 dos 644 arquivos rastreados:
`.cache/thermal/baseline.json`.

Foram lidos AGENTS, README, relatórios E.3/D.3/4E.1, serviços de Vendas, consultas
financeiras, recebimentos/estornos, contratos, registradores, gate de recuperação,
Configurações, preferências locais, componentes de diálogo e exportação PDF
isolada. O fluxo histórico já usa o editor/detalhe da venda por ID oficial.
Preferências de aparência usam o perfil do renderer; política de backup e
licença têm arquivos próprios na raiz local. Impressão recebeu pasta própria,
sem reutilizar SQLite, identidade criptográfica ou diretórios comerciais.

**Situação física informada pelo proprietário:** térmica USB de bobina 58 mm,
área útil aproximada 48 mm/384 pontos e ESC/POS segundo o manual fotografado.
Página de teste do Windows funciona; PDF/PNG externos saíram em branco. Marca,
modelo, driver e tamanho efetivamente configurado no driver não foram confirmados.
Isso não comprova uma causa para o branco nem compatibilidade física com este
novo fluxo. A homologação do leitor HID nas quatro telas foi informada como
concluída pelo proprietário; impressão térmica é uma homologação independente.

## Arquitetura e segurança

A camada nova fica em `electron/services/impressao`. Contratos puros em
`shared/impressao.ts`; Angular usa somente `PrintingService`/preload. O processo
principal busca a venda por ID no serviço oficial, obtém o financeiro oficial,
monta linhas de apresentação e escapa todos os textos antes de gerar HTML.
O renderer nunca fornece HTML, valores comerciais, caminhos, URLs, executáveis
ou comandos de impressora.

Uma sessão temporária por renderização serve somente
`mnr://thermal/receipt.html`. CSP bloqueia scripts da página, frames, formulários,
bases e recursos externos. Requisições fora dessa URL e novas janelas são
recusadas; permissões são negadas. A janela oculta não tem preload, mantém
`sandbox`/`contextIsolation` ligados, `nodeIntegration` desligado e JavaScript da
página desligado. Medição e rolagem são instruções fixas do main em um mundo
isolado separado (1004); não interpolam conteúdo comercial como código.

Existe **um template HTML**. A prévia mostra capturas PNG do próprio documento
renderizado, com alternativa textual acessível das mesmas linhas. A impressão
usa o HTML dessa renderização, **não envia esses PNGs ao driver**. Isso evita
dois templates comerciais com cálculos divergentes e mantém o comprovante branco
nos temas Claro/Escuro. As imagens são blobs temporários no renderer e são
revogadas ao fechar/atualizar. Não há cache comercial de comprovantes em disco.

Uma operação de impressão/preparação por controlador; quatro prévias em memória,
validade de dez minutos e 32 intenções recentes. A mesma intenção não envia duas
cópias. Uma via já solicitada exige nova prévia/reimpressão explícita. Antes do
envio, a assinatura dos dados persistidos e preferências é conferida novamente;
alterações financeiras exigem atualizar a prévia. Não há assinatura de valores
fornecida pelo renderer nem escrita comercial para registrar impressão.

Janelas/sessões são liberadas em `finally`, inclusive em falhas. A listagem do
Windows tem prazo de oito segundos; renderização e retorno da API também têm
prazos. Resposta incerta não dispara repetição automática.
O gate oficial continua protegendo os dados durante operações de recuperação.

## APIs Electron e papel no Windows

São usados `getPrintersAsync`, `webContents.print`, `BrowserWindow`, sessões
isoladas, captura de página e execução de medição em mundo isolado. O dispositivo
é identificado por **`PrinterInfo.name`**, preservado literalmente, inclusive
espaços e composição Unicode, não pelo nome amigável. Tamanho
personalizado é enviado em micrômetros; não é usado fallback para o papel padrão
do Windows/A4. Consulte a [API oficial de impressão do Electron](https://www.electronjs.org/docs/latest/api/web-contents#contentsprintoptions-callback)
e a [estrutura PrinterInfo](https://www.electronjs.org/docs/latest/api/structures/printer-info).

Configuração inicial: papel 58 mm, conteúdo 48 mm centralizado, margens laterais
5 mm, fonte preta, sem fundos, escala 100%, uma cópia, orientação retrato e sem
cabeçalho/rodapé automático do driver. Altura padrão acompanha o conteúdo,
acrescida de pequena folga; mínimo 30 mm e máximo 2.000 mm por página natural.
Modo avançado de altura fixa entre 30 e 500 mm permite paginação para diagnóstico
e documentos maiores. A prévia informa altura e páginas **estimadas**.

A prévia tem limite de renderização de 38.000 pixels de altura; trabalhos com
mais de 100 páginas estimadas ou altura natural acima do limite são recusados,
sem corte silencioso de conteúdo. O operador pode escolher altura fixa adequada
ou usar as exportações oficiais para documentos além desses limites. Um trabalho
tem sempre uma cópia; em altura fixa pode conter várias páginas, com avanço final
dependente do driver. O aplicativo não envia comandos de corte/guilhotina.

O driver pode recusar ou interpretar o tamanho solicitado de forma própria.
Não há garantia de que 58 × altura foi efetivamente usado até conferir o papel.
O identificador instalado não prova conexão USB ou estado online. Os tipos
instalados de `PrinterInfo` não garantem status; quando não é fornecido, aparece
como **não informado**. Se o Windows fornecer um código numérico compatível,
erros/offline/falta de papel são tratados; a ausência da fila é sempre recusada.
Uma fila instalada pode aceitar trabalho mesmo com o USB desconectado.

## Configurações → Impressão

A seção foi inserida em Configurações sem mudar navegação/tabelas. Permite:

- Atualizar lista e selecionar uma impressora pelo identificador do Windows.
- Ver dispositivo ausente, descrição e status fornecido pela API.
- Configurar nome do estabelecimento e mensagem final; o nome começa vazio.
- Usar “Obrigado pela preferência!” como mensagem final padrão.
- Escolher oferecer impressão (padrão), impressão automática explícita ou não oferecer.
- Ajustar altura e abrir diálogo do Windows para diagnóstico/cancelamento.
- Executar **Imprimir teste**, com texto sintético normal/negrito, acentos, valores,
  data/hora, divisor, centralização e linha de largura.

O teste salva explicitamente os campos da seção e imprime somente o documento
sintético. Não consulta vendas, clientes, estoque ou financeiro. Impressão
automática exige impressora selecionada e envio direto. O diálogo nativo pode
permitir escolhas explícitas do operador, sem alterar silenciosamente a preferência.

Preferências: `<raiz local>/impressao/preferencias.json`, com gravação temporária,
sincronização e substituição atômica. Não pertencem ao backup comercial, licença
ou instalação binária. Preferências ausentes usam padrões; falha de leitura fica
visível e não impede operações comerciais. Arquivos/objetos inseguros não são
substituídos silenciosamente. O serviço não aceita caminho vindo do renderer.

## Conteúdo do comprovante

Cabeçalho: nome configurado quando preenchido, COMPROVANTE DE VENDA, **NÃO É
DOCUMENTO FISCAL**, número oficial, data comercial e instante persistido da
confirmação, cliente histórico quando existe. Não inventa endereço/CNPJ/telefone
nem imprime CPF, nascimento, observações, justificativas, custos ou dados de cartão.

Itens usam nome/unidade históricos, quantidade, unitário, descontos de item/global
rateado e total líquido persistido. Nomes longos quebram linha; pares monetários
podem ocupar linha própria para manter valores completos. Subtotal, descontos,
eventuais acréscimos e total original vêm do serviço oficial. O template somente
formata; não recalcula preço, rateio, desconto ou arredondamento.

Não é NFC-e, NF-e, SAT, XML fiscal ou DANFE. Não há SEFAZ, cálculo tributário,
QR Code ou identificação fiscal. O documento não substitui obrigações fiscais.
A marca MENARSS identifica o software no rodapé; não é usada como nome fictício
da loja quando o estabelecimento não está preenchido.

## À vista, a prazo e situação financeira posterior

O total histórico da venda é preservado. A situação financeira é identificada
com **data/hora da consulta**, sem representar reimpressão como comprovante
independente de recebimento.

São usados `createSalesService.obter`, `createFinancialQueryService.obterVenda`
e a paginação oficial de movimentos. Recebimentos efetivamente estornados são
excluídos da discriminação; formas históricas ainda válidas são agrupadas entre
“Na confirmação” e “Posterior”. Reembolsos válidos ficam separados. Somatórios
de apresentação são conferidos contra os valores líquidos oficiais.

Mostra recebimentos válidos antes de reembolsos, estornos de recebimento quando
existem, abatimentos por correções, valor comercial líquido, reembolsos pagos ou
pendentes e saldo oficial a receber. Venda a prazo inclui parcelas, vencimentos
civis e respectivos saldos oficiais. Não apresenta prazo/parcial como quitado
apenas por ter sido confirmado um documento.

Venda ESTORNADO recebe aviso destacado “VENDA ESTORNADA / CANCELADA — NÃO
REPRESENTA VENDA ATIVA”. Abatimento integral por correções também é identificado;
não aparenta venda ativa normalmente quitada. Nome atual/inativação de cadastro
não substitui o histórico da venda ou forma de pagamento.

## Confirmação, histórico e falhas

Depois do retorno bem-sucedido da confirmação oficial, a preferência padrão
mostra uma oferta não modal com **Visualizar e imprimir comprovante** e
**Dispensar impressão**. Nenhum papel é enviado no padrão. A preferência automática
é explícita e executa uma tentativa após a venda persistida; não ocorre ao apenas
abrir venda histórica.

O botão **Reimprimir comprovante** fica nos detalhes de vendas confirmadas ou
estornadas, sem alterar colunas E.1. A segunda via contém **2ª VIA — REIMPRESSÃO**
e o instante da reimpressão. Rascunhos não geram comprovante.

Falha/cancelamento/timeout não desfazem nem repetem confirmação, estoque, CMPM,
pagamento ou auditoria comercial. O retry de impressão usa outra prévia explícita;
não chama salvar/confirmar. Perda da resposta comercial continua usando a
idempotência anterior; a oferta só ocorre ao esclarecer o sucesso dessa operação.

| Retorno       | Significado                                                      |
| ------------- | ---------------------------------------------------------------- |
| ACEITO        | API/subsistema aceitou o trabalho; confira fisicamente o papel   |
| CANCELADO     | API informou cancelamento; venda permanece como estava           |
| FALHA         | Lista, configuração, renderização ou API falharam; veja o código |
| INDETERMINADO | Não houve confirmação no prazo; confira a fila antes de repetir  |

Diagnóstico mostra fase, código, horário técnico, Electron/plataforma, largura,
área útil e dimensões/paginação estimadas. Não inclui nome do cliente, valores
financeiros, conteúdo do recibo, número da venda ou segredos de licença em logs.
Os erros brutos do driver não são devolvidos como texto livre ao renderer.

## IPC e licenciamento

Cinco canais novos, todos com contratos tipados, validação de remetente/frame/URL,
aridade e campos. Registro pelo caminho oficial protegido e pelo gate de dados:

| Canal                  | Classe D.3      |
| ---------------------- | --------------- |
| `impressao:estado`     | support         |
| `impressao:configurar` | support         |
| `impressao:prever`     | query           |
| `impressao:imprimir`   | export-recovery |
| `impressao:testar`     | support         |

Inventário passa a **119 canais; continuam 31 escritas comerciais protegidas**.
Imprimir/consultar documentos segue disponibilidade de leitura/exportação D.3,
sem abrir caminho de escrita sem licença. Não foi alterado o contrato Ed25519,
identificação do computador, emissor, chaves ou cofre definitivo.

O pack padrão continua identificado como desenvolvimento/preparação. Os ensaios
comerciais local, HTTP e ASAR usam perfil obrigatório e emissor efêmero exclusivo
do harness. O ASAR desse ensaio fica em `release/licensing-isolated`, separado
do pack padrão; não é um instalador ou pacote comercial para distribuição.

## Testes e evidências

Dez testes específicos cobrem preferências/persistência/corrupção, ausência de
impressora, identificação exata, teste sem acesso ao banco, dados oficiais à vista/
a prazo/parcial, múltiplas formas, descontos em valor/percentual, estornos,
cancelamentos, ausência de dados fictícios, HTML escapado, nomes longos, muitos
itens, igualdade das fontes, snapshots sem escrita, intenções duplicadas, falha,
cancelamento, resposta incerta, limpeza de recursos, prévia expirada/desatualizada
e segurança IPC sob licença ausente.

O harness usa **renderização Electron real** e **lista/retorno de impressora
simulados externamente**, sem alterar os serviços comerciais ou autorização.
Não envia papel a impressoras instaladas. Verifica opções de dispositivo/tamanho,
uma cópia, sandbox, contextIsolation, Node/JavaScript da página desligados,
ausência de preload, pixels não brancos em cada segmento e liberação das janelas.
Uma venda com 24 itens longos e duas formas renderizou em três segmentos.

UI: Configurações, teste, prévia, reimpressão, oferta padrão sem envio,
automática explícita com falha após venda persistida e retry sem duplicação.
Dois temas; 1366×768 a 100%/125%, 900×700 a 125% e 640×600; teclado, foco e
ausência de overflow. O mesmo harness continua com backup/restauração, proteção,
reaberturas e licença, conferindo persistência das preferências locais.
O zoom é aplicado por `webContents.setZoomFactor`, com conferência das dimensões
efetivas do viewport e dos limites horizontais do diálogo. A emulação fixa do
harness anterior é removida antes dessa verificação.

A regressão geral inclui os testes E.2 de restauração oficial dos schemas 5/6/7.
Os ensaios Electron continuam conferindo fotografias, integridade comercial,
proteção pré-restauração, reabertura, licença separada e 16 exportações verificadas
por leitores independentes em cada ambiente.

### Resultados

| Verificação                | Resultado                                                        |
| -------------------------- | ---------------------------------------------------------------- |
| Typecheck                  | Passou                                                           |
| Lint                       | Passou                                                           |
| Build                      | Passou                                                           |
| Testes específicos         | 10/10                                                            |
| Ensaio local + recuperação | Passou com spool simulado; preferências e licença preservadas    |
| Geral                      | 363/363 + ensaios Angular e desktop                              |
| Suíte UI                   | Passou: cadastros, compras, vendas, financeiro e correções       |
| Licenciamento              | 47/47                                                            |
| HTTP                       | Passou com spool simulado; recuperação e reaberturas preservadas |
| Pack / auditoria ASAR      | Passou: Windows x64; 119 canais; 61 bundles; sem chaves privadas |
| Ensaio Windows ASAR        | Passou em perfil comercial obrigatório isolado; spool simulado   |
| Format:check final         | Passou                                                           |

Logs em `.cache/thermal`; resultados/capturas em `.cache/thermal/{local,http,package}`.
O ensaio inicial encontrou a restrição de executar a medição no contexto da
página com JavaScript desligado; foi corrigida usando mundo isolado. Também foi
corrigida a seleção visual de dispositivo ausente, preservando seu identificador.
Esses casos foram repetidos; não foram mascarados como impressão bem-sucedida.
O primeiro teste geral também apontou a lista antiga de namespaces permitidos
no teste do preload; ela passou a incluir somente a API tipada de impressão e
suas cinco operações fixas. A regressão posterior passou integralmente.

Capturas reais locais com dados sintéticos (envio de papel simulado):

| Tela                      | Claro                                                      | Escuro                                                    |
| ------------------------- | ---------------------------------------------------------- | --------------------------------------------------------- |
| Configurações → Impressão | [Captura](evidencias-pre-5.2-e4/settings-light-1366-1.png) | [Captura](evidencias-pre-5.2-e4/settings-dark-1366-1.png) |
| Prévia térmica            | [Captura](evidencias-pre-5.2-e4/preview-light-1366-1.png)  | [Captura](evidencias-pre-5.2-e4/preview-dark-1366-1.png)  |

Responsividade: [Configurações 125%](evidencias-pre-5.2-e4/settings-light-900-1.25.png),
[prévia 640](evidencias-pre-5.2-e4/preview-dark-640-1.png).
Documento nativo longo: [início](evidencias-pre-5.2-e4/receipt-0.png),
[continuação](evidencias-pre-5.2-e4/receipt-1.png),
[totais](evidencias-pre-5.2-e4/receipt-2.png).

Windows ASAR: [Configurações](evidencias-pre-5.2-e4/asar-settings-light-1366-1.png),
[prévia escura](evidencias-pre-5.2-e4/asar-preview-dark-1366-1.png),
[prévia a 125%](evidencias-pre-5.2-e4/asar-preview-light-900-1.25.png).
O [manifesto das capturas](evidencias-pre-5.2-e4/manifest.json) registra origem,
dimensões e SHA-256 das 22 imagens sem edição. Oito imagens por tela nos dois
temas, três segmentos do documento longo e três capturas adicionais ASAR.

### Comandos e registros reproduzíveis

| Comando                                                                           | Registro em `.cache/thermal` |
| --------------------------------------------------------------------------------- | ---------------------------- |
| `npm.cmd run typecheck`                                                           | `typecheck-final.log`        |
| `npm.cmd run lint`                                                                | `lint-final.log`             |
| `npm.cmd test`                                                                    | `general-release.log`        |
| `npm.cmd run test:ui`                                                             | `ui.log`                     |
| `npm.cmd run test:licenciamento`                                                  | `licensing.log`              |
| `npm.cmd run test:impressao`                                                      | `local-release.log`          |
| `npm.cmd run pack`                                                                | `pack.log`                   |
| `node scripts/verify-package.mjs`                                                 | `asar-audit.log`             |
| `npm.cmd run format:check`                                                        | `format-final.log`           |
| `node scripts/backup-restauracao-smoke.mjs --impressao --licenciamento-comercial` | `local-native-zoom.log`      |
| Comando anterior com `--development`                                              | `http-native-zoom.log`       |
| Comando anterior com `--package` (sem `--development`)                            | `package-native-zoom.log`    |

Os resultados resumidos com 16 capturas de UI por ambiente, três segmentos e
persistência após restauração estão em `local/result.json`, `http/result.json`
e `package/result.json`. Todos registram `spoolSimulated: true` e
`physicalPrinterHomologated: false`.

## Arquivos modificados/criados

- `shared/impressao.ts`, `shared/contracts.ts`.
- `electron/services/impressao/{backend,preferences,document,controller,electron}.ts`.
- `electron/ipc/impressao.ts`, `electron/ipc/index.ts`, `electron/main/index.ts`, `electron/preload/index.ts`.
- `electron/services/licensing/access-policy.ts` (classificação apenas).
- `src/app/core/{desktop,printing}.service.ts`.
- `src/app/features/settings/{settings.ts,settings.html,printing.ts,printing.html,printing.scss}`.
- `src/app/shared/ui/thermal-receipt.{ts,html,scss}`.
- `src/app/features/vendas/editor.{ts,html}` (oferta/reimpressão; sem alterar comandos comerciais).
- `tests/impressao.test.cjs`, `tests/licensing-commercial.test.cjs` (inventário).
- `tests/cadastros-ipc.test.cjs` (namespace tipado e cinco operações fixas do preload).
- `scripts/thermal-scenario.mjs`, `scripts/backup-restauracao-smoke.mjs`, `scripts/verify-package.mjs`.
- `package.json` (comando específico), README, este relatório e evidências PNG.

Comparação SHA-256 com o HEAD inicial: **628 dos 644 arquivos rastreados ficaram
idênticos**; as 16 alterações rastreadas são as integrações/listas acima. O
resultado detalhado está em `.cache/thermal/preservation.json`. Permaneceram
idênticos todos os serviços comerciais, cálculos do domínio, migrações 0001–0007,
infraestrutura SQLite, backup/restauração, catálogo/estoque, código do emissor,
núcleo/armazenamento da licença e `package-lock.json`. Nenhuma dependência foi
instalada. Arquivos novos de impressão e evidências são adicionais ao baseline.

## Homologação física pendente — notebook do cliente

Usar perfil isolado e vendas sintéticas. Não utilizar a base comercial habitual
nem o cofre definitivo. Registrar configuração e resultado de cada tentativa.

1. Anotar marca/modelo, driver e versão, nome/identificador da fila, porta USB e Windows.
2. Conferir lado térmico/bobina e repetir página de teste do Windows como referência.
3. Abrir Configurações → Impressão e Atualizar lista.
4. Selecionar explicitamente a térmica de 58 mm e salvar as preferências.
5. Conferir no driver papel 58 mm, comprimento suportado, orientação, margens e escala.
6. Executar **Imprimir teste**; registrar se há texto real ou papel em branco.
7. Conferir negrito, normal, centralização, divisor, largura, á/é/ã/ç e valores com vírgula.
8. Se necessário, testar altura fixa compatível com o driver e diálogo do Windows; registrar cada ajuste.
9. Abrir venda sintética confirmada e conferir a prévia antes do envio.
10. Imprimir e conferir produtos, quantidade, unitários, descontos, totais e comprimento/avanço de papel.
11. Testar a prazo, recebimento parcial, múltiplas formas e saldo ainda pendente.
12. Reimprimir e conferir 2ª VIA, horário e situação financeira atualizada.
13. Testar estorno/cancelamento: aviso destacado e recebimentos estornados fora do recebido válido.
14. Desconectar USB e testar: fila pode continuar instalada/aceitar trabalho; conferir aviso/status e fila física, sem alterar venda.
15. Reconectar, verificar a fila e solicitar outra via explicitamente; comprovar ausência de nova venda/entrada financeira.
16. Testar falha/cancelamento e oferta padrão; ativar automática somente depois da homologação desejada.
17. Registrar saída, margens, comprimento, ausência de brancos excessivos e aceite físico pelo proprietário.

## Saída em branco e avaliação ESC/POS

O diagnóstico inicial PDF/PNG em branco permanece uma observação física, não uma
causa determinada. O teste interno usa HTML/texto pelo driver. Se sair em branco,
coletar modelo/driver, papel/altura solicitados, dimensões configuradas no Windows,
código/fase do MENARSS, fila do Windows e foto do papel, sem dados reais ou chaves.
Comparar teste Windows, teste interno, altura fixa e diálogo nativo. Não repetir
indefinidamente nem concluir que aceite do spooler é papel legível.

ESC/POS não foi ativado como fallback automático. Ainda faltam identificação do
equipamento e comprovação do transporte RAW/driver aceito, codepage para acentos
e limites físicos. Compatibilidade declarada no manual não autoriza mandar
comandos brutos a uma fila gráfica. A [documentação Microsoft de WritePrinter](https://learn.microsoft.com/en-us/windows/win32/printdocs/writeprinter)
distingue esse caminho e exige que dados RAW descrevam o trabalho na linguagem
entendida pelo hardware. Uma alternativa futura precisaria validar isso no
Windows, isolando chamadas bloqueantes e sem instalar driver/biblioteca nativa
arbitrária ou exigir administração indevida.

**Não há homologação física comercial completa nesta entrega.** Os documentos
mínimos A/B/C foram homologados pelo proprietário em 09/12/2026. Não se declara
compatibilidade universal, comprimento comercial correto ou envio ESC/POS
comprovado. Permanecem intactos schema 7, migrações, backups, E.1–E.3, regras
de vendas/compras, estoque/CMPM, financeiro/recebimentos e licenciamento. Sem
E.5, documento fiscal, instalador, commit ou push.
