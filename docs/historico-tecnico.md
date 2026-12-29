# MENARSS · Histórico técnico

[Voltar à apresentação do MENARSS](../README.md)

Este documento reúne os registros de desenvolvimento e validação publicados no README anterior. Cada seção descreve o sistema na época da respectiva entrega. Os comandos, limites e resultados históricos podem diferir da versão atual.

## 5.2 — Instalador comercial Windows

O instalador NSIS x64 definitivo está em `release/5.2-commercial-final`, perfil
**commercial/enforced**, somente a pública autorizada **menarss-2026-a**.
Reprodução autorizada: `npm.cmd run installer:release -- --public CAMINHO_PUBLICO`.
Esse comando exige o registro dos aceites condicionados. Os comandos de validação
continuam identificados como tal. AppId, atalhos, ícone e raiz de dados legada em
`%LOCALAPPDATA%` permanecem; Node/npm/Angular não são exigidos no cliente.

Em **16/12/2026**, o proprietário aceitou **SEC-PROD, SEC-BUILD e FS-01 COM
RESTRIÇÕES**, sem declarar vulnerabilidades corrigidas. Somente planilhas de
origem confiável; preservar limites, ZIP/XML e recuperação segura. O EXE
permanece **sem assinatura Authenticode**. Entrega final condicionada à ativação
no notebook, ausência de bloqueios novos e decisão informada sobre essa assinatura.
O ciclo NSIS (5/5) e a ativação no Sandbox foram aprovados por relato do proprietário;
a ativação definitiva no notebook permanece pendente. Consulte o
[relatório 5.2, hash, aceites e instruções de entrega](5.2-instalador-windows.md).

**Gestão Comercial.** Novo nome comercial do aplicativo anteriormente chamado
MNR Gestão/MNR Perfumes. A identidade técnica e a raiz de dados legada permanecem
iguais. O schema atual é 7; backups oficiais dos schemas 5 e 6 são restaurados
e migrados pelo mecanismo oficial.

Consulte [Produtos e identidade MENARSS](menarss-produtos-identidade.md) para
centralização, ativos de marca, ícones, testes e checklist de validação.

## Pré-5.2 E.4 — Impressão térmica não fiscal

Configurações → Impressão permite selecionar uma impressora instalada pelo
identificador do Windows, configurar bobina de 58 ou 80 mm e testar texto sintético.
A área útil, margem e deslocamento são calibráveis; os padrões conservadores
são 42 mm e 68 mm, sujeitos à conferência física. A logo monocromática MENARSS
deriva da marca oficial e pode ser desativada. Comprovantes enxutos usam os
valores históricos da venda e o financeiro oficial, identificando atualizações
posteriores quando relevantes. Prévia e impressão
usam o mesmo HTML, em preto e branco. É possível escolher papel padrão do driver
ou tamanho personalizado. Perfis novos oferecem papel do driver e diálogo;
preferências antigas são preservadas com aviso para revisão explícita.

Após confirmar uma venda, o padrão é oferecer impressão sem enviar papel.
Impressão automática exige preferência explícita. Reimpressão nos detalhes
identifica a segunda via e não repete venda, estoque, recebimento ou auditoria.
Falha de impressão mantém a venda confirmada. Preferências ficam no perfil local,
separadas do banco comercial e da licença.

O retorno da API significa trabalho aceito pelo subsistema, sem comprovar saída
física. Em **10/12/2026**, o proprietário confirmou na **POS-58** o fluxo comercial:
venda à vista e a prazo, logo, valores completos, corte lateral corrigido, diálogo,
envio direto e segunda via, com avanço final aproximado de 2 cm. Essa homologação
não comprova compatibilidade universal; bobina de 80 mm, outros equipamentos e
cenários adicionais continuam sujeitos a validação física própria. Os testes
automatizados usam renderização real e fila simulada. A correção de opções
mutuamente exclusivas permanece: papel personalizado omite totalmente
`usePrinterDefaultPageSize`. Não há fallback RAW
ESC/POS automático, integração fiscal, guilhotina presumida ou instalador.
Consulte o [relatório E.4 e checklist físico](pre-5.2-e4-impressao-termica.md).
Recorte isolado: `npm.cmd run test:impressao`.

## Pré-5.2 E.3 — Código de barras e leitor

Produtos e Estoque pesquisam códigos completos e trechos numéricos a partir de
quatro dígitos, além de nome e SKU. A prioridade é código exato, final do código,
outros trechos e nome/SKU; filtros, ordenação por coluna e paginação continuam
combinados. Enter no campo de busca executa somente a consulta.

Na Nova Venda e na Nova Compra, o campo **Ler código de barras ou pesquisar produto** recebe
teclado, colagem ou leitor HID com sufixo Enter. Um código exato, inequívoco e
com mais de quatro caracteres inclui uma unidade ou incrementa o item existente,
respeitando as regras oficiais de cada operação. Trechos curtos e ambiguidades exigem
seleção manual. Leituras são processadas em sequência, sem deduplicar códigos
iguais. O total usa uma prévia oficial somente leitura; salvar, revisar e
confirmar continuam ações explícitas e protegidas pelo licenciamento.

Compras usa custo inicial R$ 0,00, como a inclusão manual, sem importar preço de
venda. Repetir a leitura altera somente a quantidade; custos, descontos, frete,
despesas, fornecedor e pagamento são preservados. Produto ativo com saldo zero
pode ser adquirido. Recebimento, CMPM e financeiro ocorrem apenas na confirmação
oficial. As quatro telas apresentam ajuda inline no rótulo, separada por `|`.

O schema permanece 7. Não há driver USB, captura global de teclas ou integração
externa. No contexto da E.4, o proprietário informou a homologação física das
quatro telas: Produtos, Estoque, Nova Venda e Nova Compra.
Consulte o [relatório E.3](pre-5.2-e3-codigo-barras-leitor.md) e seu checklist.
Recorte isolado: `npm.cmd run test:codigo-barras`.

## Pré-5.2 E.2 — Data de nascimento

Clientes e Fornecedores aceitam **Data de nascimento**, sem preenchimento
obrigatório, no cadastro e na consulta/edição. O campo pode ser alterado ou
apagado, aparece em DD/MM/AAAA e aceita somente datas reais até hoje.
Somente o nome continua obrigatório nos dados cadastrais; alterações mantêm a
justificativa existente. Não há cálculo de idade ou nova coluna nas listagens.

A migração oficial 0007 acrescenta duas colunas anuláveis, preserva os registros
anteriores com NULL e mantém IDs, associações e regras comerciais. Backups
`.mnrbackup` continuam no formato 1, aceitando schemas 5, 6 e 7; a licença
offline permanece separada. Um banco schema 7 exige executável que conheça 0007.

Consulte o [relatório E.2](pre-5.2-e2-data-nascimento.md) para compatibilidade,
evidências e checklist. Recorte isolado: `npm.cmd run test:data-nascimento`.

## Pré-5.2 E.1 — Tabelas comerciais

Vendas, Compras, Produtos, Estoque e Financeiro possuem controles de ordenação e
filtro nos cabeçalhos das listagens abrangidas. Os filtros de coluna combinam-se
com os filtros gerais e são aplicados no SQLite antes da paginação. Listagens
cronológicas abrem com datas mais recentes primeiro. A limpeza das colunas não
remove os filtros gerais; a ordem padrão pode ser restaurada separadamente.

Consulte o [relatório E.1](pre-5.2-e1-ordenacao-filtros-tabelas.md) para as oito
tabelas nominais, regras, testes e checklist. Recorte: `npm.cmd run test:tabelas`.
Evidências locais: `.cache/table-query/index.html`.

Os ensaios E.1 utilizam development e isolated-test. O cofre definitivo homologado
pelo proprietário não é acessado nem provisionado automaticamente. Recompilar
restaura development; a distribuição comercial deve ser provisionada e auditada
novamente pelo proprietário no momento apropriado.

## Licenciamento offline — D.1, D.2 e D.3

O núcleo interno verifica licenças Ed25519 permanentes e identifica o computador
por um código público derivado do UUID SMBIOS. A licença fica separada do SQLite,
das fotografias e dos backups comerciais. **Configurações → Licença** apresenta
o código do computador, cópia e importação pelo seletor nativo. A D.3 integra a
política aos 119 canais: as 31 escritas comerciais exigem licença no perfil
obrigatório; consultas, exportações e recuperação autorizada permanecem disponíveis.
O build padrão é explicitamente **desenvolvimento — não comercial**.
O licenciamento não altera schema, caminhos ou formato de backup. A evolução
atual para schema 7 é descrita na E.2 acima.

Teste específico: `npm.cmd run test:licenciamento`. Consulte o
[relatório D.1 e contrato criptográfico](pre-5.2-d1-licenciamento-offline.md).
Consulte também o [relatório da interface D.2](pre-5.2-d2-ativacao-interface.md),
o [relatório D.3](pre-5.2-d3-licenciamento-comercial.md) e o
[manual operacional do emissor](manual-emissor-offline-menarss.md).
O emissor offline é exclusivo do proprietário e fica fora do cliente.
**Nenhuma chave privada foi gerada ou acessada pelo Codex.** O proprietário
confirmou seu emissor original e autorizou a pública menarss-2026-a, incorporada
no build commercial/enforced. A ativação legítima foi relatada no Sandbox;
a ativação no notebook definitivo permanece pendente. `pack:commercial` recusa falta de provisionamento; `pack` continua
sendo desenvolvimento. Não entregar um pacote de desenvolvimento como comercial.
Ativação efêmera de teste não equivale a produção. O instalador de validação da
5.2 está documentado acima e não substitui essa aprovação comercial.

## Identidade comercial — Pré-5.2 C

A interface usa sidebar azul-marinho nos dois temas, cabeçalhos com ícones,
painéis titulados de filtros e resultados, indicadores oficiais em cartões e
situações com badges legíveis. O tema Claro continua padrão; a preferência
salva permanece a mesma. Datas das listas comerciais são exibidas em DD/MM/AAAA;
os filtros e contratos internos preservam seus formatos existentes.

Os tokens atuais usam corpo de 15px, seções de 19px, títulos de 28px,
controles de 44px e raios de 8/12px. A seção da Etapa 2 ao final é um registro
histórico da fundação inicial; a referência vigente está neste refinamento.

Consulte o [relatório do refinamento comercial](refinamento-visual-comercial.md).
As comparações antes/depois ficam em `.cache/commercial/index.html` após executar
os smokes e `node scripts/commercial-visual-index.mjs`.

### Redesign completo com referência visual

A composição foi reconstruída com painéis compartilhados de filtros/resultados,
paginação integrada, ações principais no cabeçalho, formulários em grupos e
indicadores oficiais com ícones e valores destacados. Financeiro, Produtos,
Estoque e os demais módulos compartilham essa estrutura nos dois temas.
Os filtros de vencimento do Financeiro aceitam DD/MM/AAAA e possuem calendário;
a adaptação é somente de apresentação e preserva a validação oficial.

Consulte o [relatório do redesign completo](redesign-completo-interface.md).
`node scripts/redesign-visual-index.mjs` gera `.cache/redesign/index.html`, com
a referência fornecida e comparações antes/depois. Os smokes de temas incluem
auditoria geométrica dos painéis, controles e ações em oito resoluções e quatro
níveis de zoom. A avaliação estética final continua sendo do proprietário.

## Aparência — Claro e Escuro

A hierarquia tipográfica usa Segoe UI local, pesos regulares para leitura comum,
semibold para nomes/valores e cabeçalhos de tabela de 14px. As decisões ficam nos
tokens e mixins do Design System, sem fontes remotas ou efeitos de falso negrito.
Consulte o [complemento de tipografia e legibilidade](complemento-tipografia-legibilidade.md).

O MENARSS inicia em **tema Claro** quando não há preferência salva.
Em **Configurações → Aparência**, escolha Claro ou Escuro: a troca é imediata
e fica salva no perfil local do aplicativo para as próximas aberturas.
As seções do Financeiro usam navegação segmentada e os atalhos contextuais
têm aparência de ações secundárias, preservando os fluxos existentes.

Consulte o [relatório de temas e checklist](polimento-visual-temas.md).
Teste em perfil isolado: `npm.cmd run test:temas`.

## Interface e usabilidade — Pré-5.2 C

A interface usa o Design System MNR centralizado: controles e tabelas consistentes,
ações secundárias/discretas/de perigo, foco visível e navegação por teclado.
Tabelas largas possuem rolagem própria; em janelas curtas o aviso de backup tem
altura limitada e continua acessível sem ocupar toda a área de trabalho.
As regras comerciais, os arquivos de planilhas e os mecanismos de backup não mudam.

Consulte o [relatório e checklist visual](pre-5.2-c-revisao-visual.md).
`npm.cmd run test:visual` executa o recorte visual real em perfil isolado.
As evidências ficam em `.cache/visual`; `node scripts/visual-index.mjs` gera o
índice HTML de comparação quando as capturas antes/depois estiverem disponíveis.

## Correções finais de tabelas e fluxos

Marca e Categoria aparecem em colunas separadas. Tabelas compartilham alinhamento
de cabeçalhos/células, valores à direita e controles centralizados. No Financeiro,
Situação e Recebimento são informações separadas; abatimentos não são confundidos
com dinheiro recebido. A modalidade vem antes dos pagamentos na venda, a entrada
é condicional e descartar pagamentos preparados exige confirmação. Os itens usam
a fotografia oficial ou o placeholder; a justificativa abaixo do custo permanece
exigida pela regra comercial existente.

Consulte o [relatório das 12 correções e checklist](pre-5.2-c-correcoes-finais-tabelas-fluxos.md).
Execute `npm.cmd run test:correcoes-operacionais` para o recorte isolado e
`node scripts/operational-visual-index.mjs` para gerar
`.cache/correcoes-operacionais/index.html`. O índice compara as capturas marcadas
com os dois temas e reúne as medições por coluna. Nenhum teste deve usar os dados
habituais para simular devolução, inativação ou restauração.

Os ajustes finais de 02/12/2026 definem colunas proporcionais em Produtos,
Compras e Vendas. O card do produto na venda apresenta somente os quatro
controles comerciais, foto/placeholder e remoção. A justificativa abaixo do
custo sai do card e é solicitada em diálogo somente quando a revisão oficial
exigir, sem dispensar a regra de auditoria.
Consulte o [relatório curto desta rodada](pre-5.2-c-ajustes-finais-2026-12-02.md).

O [cartão definitivo do produto na venda](pre-5.2-c-cartao-produto-venda.md)
segue a referência 13: foto à esquerda, nome e disponibilidade acima, quatro
campos e remoção na linha inferior. A adaptação para janelas menores preserva
todos os controles; a justificativa abaixo do custo continua somente na revisão.

A tabela de Estoque tem [centralização específica de custos e saldos](pre-5.2-c-estoque-centralizado.md),
conforme a referência 14. Produto permanece à esquerda; quantidade, custo médio,
saldo e ação ficam centralizados, sem mudar o alinhamento das demais tabelas.

## Catálogo por Excel/CSV

Em **Produtos**, use **Baixar modelo XLSX**, **Importar planilha** ou **Exportar
catálogo completo**. O modelo possui Produtos, Instruções e Valores permitidos;
preencha somente Produtos a partir da linha 3. Exemplos não são linhas importáveis.
O contrato é `MNR-CATALOGO-V1`, com limites de 5000 produtos e 8 MiB por arquivo.
No modelo e na exportação XLSX, Categoria e Marca possuem listas dos cadastros
ativos no momento da geração, até a linha 5002. Você também pode digitar nomes
novos: a criação será apresentada para confirmação na importação. Sem opções
cadastradas, as células ficam livres. As listas não alteram classificações
inativas já vinculadas e não existem no CSV.

A importação sempre mostra uma prévia com novos, atualizações, inalterados e erros.
Confirme explicitamente as categorias/marcas novas e o lote revisado. Um erro
bloqueia todo o lote. Nada é criado durante a leitura. SKU e unidade existentes
são imutáveis; preserve Origem/ID ao editar a exportação. Campos opcionais vazios
removem descrição/código de barras ao atualizar. Estoque, custo médio, documentos
e fotografias não são editados pela planilha.

A exportação inclui inativos e todos os produtos dentro do limite, em formato
reimportável. Reimportar sem mudanças não grava novamente produtos ou preços.
CSV aceita UTF-8/BOM, ponto e vírgula ou vírgula com cabeçalhos inequívocos. O CSV
exportado possui marcador textual e apóstrofo protetor reversível para preservar
zeros e impedir fórmulas; alguns editores exibem esse apóstrofo. Prefira XLSX para
edição. Não insira fórmulas, macros ou links no arquivo.

Consulte o [contrato e checklist manual](pre-instalador-planilhas-catalogo.md).
Teste isolado: `npm.cmd run test:planilhas-catalogo`. Backup e restauração continuam
usando o formato anterior; não há migração nova por causa das planilhas.

## Backup recorrente por dias de uso

Em **Configurações → Backup e Restauração**, selecione uma pasta para as cópias
recorrentes. A automação vem habilitada; ao completar **três dias distintos de
utilização**, o aplicativo solicita e, com destino disponível, executa o backup
oficial. Reabrir várias vezes no mesmo dia conta uma vez. Dias sem uso não contam;
se ficar aberto à meia-noite, a próxima interação registra o novo dia.

Uma cópia concluída e verificada reinicia a contagem e satisfaz o dia atual.
**Criar backup** e **Realizar backup agora** são cópias manuais: também satisfazem
a obrigação e nunca são apagadas pela retenção automática. Desabilitar a automação
não desabilita a contagem nem a obrigação. A tela mostra destino, dias, última
conclusão, estado e histórico resumido.

Se a mídia estiver ausente ou ocorrer erro, o aviso permanece. Reconecte a mídia,
selecione outra pasta ou tente novamente. É possível continuar temporariamente
uma operação urgente; o adiamento fica registrado e não equivale a backup. Não
há bloqueio permanente de vendas por ausência de pendrive nem tentativas infinitas.

A retenção conserva sete cópias automáticas verificadas por padrão, com opções
3/7/14/30. Somente arquivos próprios identificados e conferidos entram na limpeza,
depois de validar uma nova cópia. Manuais, desconhecidos e proteções de restauração
são preservados. Falha de limpeza gera aviso e pode conservar cópias adicionais.

Prefira mídia/unidade independente e protegida: outra pasta no mesmo disco não
protege contra falha física desse disco. O backup não é criptografado. A configuração
local permanece fora das gerações restauradas; depois de restaurar, uma nova cópia
é solicitada. Não apague `backup-policy`, journals ou proteções para ocultar avisos.
Se a configuração não puder ser verificada, preserve os arquivos, use o botão
original **Criar backup** e solicite suporte.

Teste isolado com dias simulados, sem alterar o relógio do Windows:
`npm.cmd run test:backup-automatico`. Consulte o
[relatório e checklist manual](pre-instalador-backup-automatico.md).
Não há serviço Windows, Agendador de Tarefas, sincronização ou nuvem.

## Pré-5.2 B — Fotografias e nome comercial

MENARSS é o novo nome comercial do aplicativo anteriormente denominado MNR
Perfumes. AppId, protocolo, banco, formato de backup e caminhos anteriores foram
mantidos para preservar seus dados. A pasta de dados continua sendo
`%LOCALAPPDATA%/MNR Software/MNR Perfumes`: não mova nem renomeie essa pasta.

Em **Produtos**, selecione uma fotografia JPG, JPEG, JFIF, PNG ou WebP estática pelo botão **Selecionar
fotografia**. A prévia já utiliza a orientação que será salva. Confirme em **Salvar
produto**; selecionar não confirma o vínculo. Para substituir, selecione outra
imagem e salve. Para remover, use **Remover fotografia ao salvar** e salve.

Fotos novas recebem orientação EXIF corrigida, cores sRGB, remoção de metadados
EXIF/GPS e miniatura. Transparência PNG é preservada. Fotografias anteriores não
são convertidas nem movidas; para corrigir uma foto antiga girada, reimporte o original.

Arquivos baixados de sites podem ser importados do disco pelo mesmo seletor,
inclusive WebP lossy/lossless e com transparência. WebP é convertido automaticamente
para JPEG (sem alfa) ou PNG (com alfa), sem ferramentas externas no computador do
cliente. GIF, AVIF, WebP animado, SVG e importação por URL não são suportados.
Limites: 10 MiB, 8192 pixels por lado e 24 milhões de pixels na entrada; cópia local
até 2048 pixels por lado e miniatura até 160. Os objetos anteriores e backups dos
schemas 5/6 permanecem compatíveis. Detalhes e checklist de WebP/JFIF estão no
[complemento do relatório](pre-5-2-B-fotografias-identidade.md#complemento--compatibilidade-com-imagens-baixadas-da-internet).
Limites: 10 MiB por arquivo, 8192 pixels por lado e
24 milhões de pixels; cópia de até 2048 pixels e miniatura de até 160, sem ampliar
imagens pequenas. Se a cópia exceder 8 MiB, o sistema reduz proporcionalmente até
caber, mantendo o formato e a transparência. JPEG progressivo, CMYK e variantes PNG foram exercitados com
imagens sintéticas. Não há suporte a SVG, animações ou downloads de imagens.

Erros diferenciam formato, arquivo inválido, tamanho, dimensões, leitura,
processamento e gravação. Uma falha não confirma a fotografia nem substitui a
foto anterior. Diagnóstico técnico sem nome/path da imagem fica em
`logs/foto-importacao.jsonl`, limitado a aproximadamente 1 MiB; preserve-o ao
solicitar suporte. Não envie fotografias privadas sem necessidade.

Backups `.mnrbackup` dos schemas 5 e 6 continuam usando a identidade técnica
anterior. Guarde um backup externo válido antes de atualizar seus dados habituais.
Ensaios de restauração devem usar perfil isolado, conforme o
[relatório e checklist da Pré-5.2 B](pre-5-2-B-fotografias-identidade.md).
Teste específico: `npm.cmd run test:fotos-compatibilidade`.
Pré-5.2 C, instalador 5.2 e homologação 5.3 permanecem pendentes.

## Pré-5.2 A — Catálogo generalista

**Produtos** permite cadastrar mercadorias de categorias livres, com nome, SKU,
código de barras opcional, marca, categoria, descrição, preço e estoque mínimo.
Volume e concentração deixaram de aparecer nos formulários, consultas e seletores.
A busca aceita nome, SKU e código de barras exato, preservando zeros à esquerda.
O código de barras permanece único, inclusive em produtos inativos.

A unidade de comercialização é **UN, CX, PCT, KIT, PAR ou FR**. Quantidades continuam
inteiras, sem conversões: dez CX significam dez caixas. SKU e unidade são imutáveis
após o cadastro; use outro SKU para outra unidade. Marca e categoria continuam
obrigatórias conforme o contrato existente. Produtos anteriores recebem UN, sem
conversão de saldos, custos ou documentos. Dados antigos de volume/concentração
permanecem apenas como legado interno, sem preenchimentos fictícios.

A migração incremental **0006** preserva IDs, fotografias, preços, custos, auditoria,
operações e histórico. As migrações 0001–0005 não foram alteradas. Documentos novos
guardam a unidade histórica; renomeações e inativação não reescrevem seus itens.
O relatório de estoque XLSX/PDF identifica a unidade por produto.

Backups formato 1 dos schemas 5, 6 e 7 são suportados com validação exata do schema.
Backups antigos são migrados em staging antes da ativação, preservando o arquivo
original e a proteção pré-restauração. O journal também trata uma restauração 5.1
pendente durante a atualização. Um aplicativo que desconheça a 0007 não deve abrir o schema 7.
Não apague journals, gerações ou proteções para contornar incompatibilidades.

Consulte o [relatório técnico e checklist](pre-5-2-A-catalogo-generalista.md).
Teste específico: `npm.cmd run test:catalogo-generalista`.
Benchmark isolado: `npm.cmd run benchmark:catalogo-generalista`.
Na Pré-5.2 A, a identidade anterior foi preservada; a mudança pública para MNR
Gestão é tratada na seção acima. Pré-5.2 C (visual), 5.2 (instalador) e 5.3
(homologação final) continuam pendentes.

## Etapa 5.1 — Backup e restauração segura

Correção da validação manual: o reinício de desenvolvimento agora é coordenado
pelo supervisor, mantendo Angular disponível durante a restauração. Mantenha o
terminal de `npm.cmd run dev` aberto. Falhas de inicialização registram a fase e
a exceção em `logs/startup-error-*.json`; falha de interface é distinguida de falha
de recuperação. Consulte o [relatório complementar](complemento-5-1-reinicio-restauracao.md)
para causa, testes A/B e repetição manual em perfil isolado.

Em **Configurações → Backup e Restauração**, **Criar backup** abre o seletor
nativo do Windows. Escolha uma pasta segura e aguarde a confirmação com nome,
data/hora e tamanho. O arquivo `.mnrbackup` inclui o banco completo e as
fotografias vinculadas, com manifesto e hashes. A captura coordena operações
e imagens; arquivos existentes não são sobrescritos. Cancelar o seletor não
gera um backup.

**Guarde cópias fora do computador, em armazenamento protegido.** O formato não
é criptografado e contém informações pessoais/comerciais. Hashes verificam
integridade, não autenticidade. Backups locais não substituem uma política de
armazenamento seguro externo.

Para restaurar, use **Selecionar backup**, confira data, versão e contagens,
marque o aviso e confirme no diálogo. **A restauração substitui os dados atuais
pelo estado salvo; operações posteriores poderão deixar de aparecer.** Seleção
e inspeção não alteram os dados ativos. Esta versão aceita somente formato 1 /
schemas 5, 6 e 7. Os schemas 5 e 6 são validados integralmente e migrados até a
0007 somente em staging; o arquivo original permanece imutável. Novos backups
usam schema 7; arquivos corrompidos, incompletos ou incompatíveis são recusados.

Antes de ativar o conjunto restaurado, o aplicativo cria e valida uma proteção
independente dos dados atuais. Depois reinicia e verifica banco e fotografias
antes de mostrar sucesso. Se houver interrupção, a próxima abertura conclui a
ativação ou recupera o conjunto anterior; operações normais ficam bloqueadas
quando não houver um conjunto validado. **Não apague bancos, WAL, imagens ou
journals para tentar corrigir um erro de recuperação.** Preserve a raiz e procure
suporte se a abertura for recusada.

**Abrir pasta de proteção** abre a pasta administrada `recovery`, normalmente em
`%LOCALAPPDATA%/MNR Software/MNR Perfumes/recovery`. As cópias pré-restauração
ficam em `protection` e podem ser selecionadas pelo mesmo fluxo. São mantidas as
três proteções concluídas mais recentes e os conjuntos necessários; o legado
inicial e arquivos não reconhecidos são preservados. Aviso de retenção exige
inspeção antes de novas restaurações, sem excluir arquivos desconhecidos.

`npm.cmd run test:backup-restauracao` executa o recorte e o smoke local.
`node scripts/backup-restauracao-smoke.mjs --development` e `--package` usam
HTTP e executável isolado. `npm.cmd run benchmark:backup-restauracao` mede
50/200/500 vendas com fotografias de teste. Consulte o
[relatório técnico da 5.1](etapa-5-1-backup-restauracao.md) para protocolo,
limites, resultados reais e checklist manual. A 5.1 foi validada manualmente e
commitada antes destas ampliações. **5.2 (instalador) e 5.3 (homologação final) permanecem pendentes.**

As seções de etapas anteriores abaixo registram seus escopos e pendências na
data de cada entrega. Referências históricas à Etapa 5 inteira como futura não
substituem o estado da 5.1 descrito acima.

## Etapa 4G.3 — Consolidação integral de compras e estoque

Consolidação técnica concluída e validada manualmente pelo proprietário, conforme
informado na autorização da 5.1: cadeia integrada de compras a custos
diferentes, devoluções de compras, vendas, correções, reembolsos, ajustes e
estornos. As comparações usam serviços oficiais, ledger, versões, Dashboard e
os sete modelos Excel/PDF em estados controlados, incluindo concorrência entre
módulos, rollback integral, snapshot paginado e reabertura.

`npm.cmd run test:consolidacao-estoque` executa os testes cruzados e o smoke
Electron local. `node scripts/consolidacao-estoque-smoke.mjs --development`
e `--package` exercitam HTTP e executável isolado/offline emulado.
`npm.cmd run benchmark:consolidacao-estoque` mede bases isoladas de 50, 200 e
500 vendas com correções, reaproveitando a metodologia anterior sem `db.backup`.
Consulte o [relatório técnico da 4G.3](etapa-4G3-consolidacao-estoque.md)
para resultados, evidências e checklist manual.

Sem novas operações comerciais, migrações, dependências ou alterações do
custeio. As regras formais da 4G.1/4G.2 continuam em vigor. A consolidação
não significa preparação para distribuição. Backup/restauração da **5.1** está
descrito acima; instalador Windows, máquina limpa, homologação Windows 10/11 e
ensaios offline físicos continuam pendentes. Sem commit/push automático.

## Etapa 4G.2 — Estornos de ajustes manuais de estoque

Implementação técnica concluída e validada manualmente pelo proprietário, conforme
informado na autorização da 4G.3. Pelo histórico
de Estoque, **Consultar ajuste / estorno** apresenta o original, elegibilidade,
saldo atual, revisão oficial, confirmação e movimento inverso vinculado.
Abrange entradas/saídas manuais, perdas e diferenças de contagens físicas.

A reversão integral usa quantidade e valor históricos exatos, sem recalcular
compras/vendas ou criar dinheiro. **A regra da 3D e o trigger SQLite existente
bloqueiam movimentos posteriores do mesmo produto.** Não há estorno parcial,
estorno de estorno ou contorno dessa proteção. Contagens sem diferença não têm
movimento a estornar. O nome do produto é cadastral atual, explicitamente
distinguido dos valores históricos do ajuste.

`npm.cmd run test:estornos-estoque` executa o recorte de serviços/IPC e o fluxo
real local. `node scripts/estornos-estoque-smoke.mjs --development` e `--package`
usam HTTP e executável isolado/offline emulado, com reabertura e comparação de
Estoque, indicadores, Dashboard, XLSX e PDF por leitores independentes.
Consulte o [relatório técnico e checklist da 4G.2](etapa-4G2-estornos-estoque.md).

Sem novas migrações ou dependências naquela etapa. A consolidação 4G.3 e a
funcionalidade 5.1 estão descritas acima; 5.2/5.3 permanecem futuras.

## Etapa 4G.1 — Correções de compras

Implementação técnica concluída e validada manualmente pelo proprietário. Pelo detalhe da compra,
**Correções e movimentos vinculados** oferece devoluções parciais/sucessivas,
preenchimento de todas as quantidades disponíveis e cancelamento integral elegível.
O fluxo usa revisão oficial somente leitura, confirmação explícita, idempotência,
histórico e consulta dos movimentos de estoque/financeiros vinculados.

Devoluções retiram estoque pelo custo médio atual oficial e preservam valores
históricos da mercadoria. **O modelo da 3D exige reembolso integral já recebido do
fornecedor**, sem frete/despesas; não controla créditos ou valores pendentes.
Cancelamento reverte custo original e pagamentos conforme as regras existentes,
exigindo ausência de correção efetiva e de movimentos posteriores dos produtos.
As regras de compras não introduzem contas a pagar ou mudanças de migração/custeio.

`npm.cmd run test:correcoes-compras` executa serviços/IPC e o fluxo real local.
`node scripts/correcoes-compras-smoke.mjs --development` e `--package` exercitam
HTTP e executável isolado com rede offline emulada, incluindo reabertura.
Detalhes, limitações e checklist no [relatório da 4G.1](etapa-4G1-correcoes-compras.md).

Etapas anteriores até 4G.2 foram validadas manualmente e commitadas pelo
proprietário, conforme a autorização da 4G.3. Backup/restauração da **5.1** está
descrito acima. Instalador, distribuição, máquina limpa, homologação Windows
10/11 e ensaios offline físicos continuam pendentes da 5.2/5.3.

## Etapa 4F.4 — Consolidação gerencial

Consolidação técnica concluída e posteriormente validada pelo proprietário: compara as consultas oficiais, os 13
cartões e rankings do Dashboard e os sete modelos XLSX/PDF no mesmo estado
controlado do banco. Inclui o ciclo de venda/devolução/reembolso/estornos,
histórico, filtros, empates, snapshot concorrente e falhas de publicação.
Não adiciona funcionalidades comerciais ou gerenciais.

`npm.cmd run test:consolidacao-gerencial` executa o recorte integrado local.
`node scripts/exportacoes-smoke.mjs --consolidacao-gerencial --development`
e `--consolidacao-gerencial --package` usam os outros ambientes isolados.
`node scripts/benchmark-gerencial-ui.mjs` mede atualização do Dashboard em cópias
isoladas dos checkpoints de 50/200/500 vendas da 4F.1, sem `db.backup`.
Resultados e limitações no [relatório da 4F.4](etapa-4F4-consolidacao-gerencial.md).

As etapas 4F.1–4F.3 foram validadas manualmente e commitadas pelo proprietário,
conforme informado na autorização da 4F.4. As seções anteriores abaixo registram
o estado de cada entrega na sua data; suas pendências históricas não substituem
essa aprovação. A validação da 4F.4 foi informada na autorização da 4G.1.

Na data da consolidação permanecia futura a **4G**; 4G.1 e 4G.2 estão descritas acima.
O estado atual da consolidação 4G.3 está descrito acima. Continua pendente a
**5.2/5.3**, instalador, distribuição/máquina limpa, homologação Windows 10/11 e
ensaios offline físicos. Backup/restauração foi entregue depois, na 5.1 acima;
não fazia parte daquela consolidação.

## Etapa 4F.3 — Relatórios e exportações Excel/PDF

Relatórios oferece sete modelos fechados: Gerencial, Vendas, Recebimentos e
movimentos, Contas a receber, Reembolsos, Estoque e Desempenho de produtos/clientes.
O formulário permite filtros compatíveis, revisão dos critérios e escolha do
destino pelo diálogo Windows. Gera XLSX reais formatados e PDF A4 claro, com
totais oficiais, notas e páginas numeradas, totalmente offline.

Cada arquivo usa um único snapshot somente leitura para todas as páginas e
conjuntos. A coleta termina antes da geração/gravação. Não há recálculo financeiro
no Angular ou nos formatos. Limite de 5.000 registros; arquivos existentes são
preservados. A publicação segura exige destino com hard links, como NTFS.

`npm.cmd run test:exportacoes` valida serviços, IPC, interface e arquivos com
leitores independentes. Para o leitor Python, configure `MNR_TEST_PYTHON` com
pypdf/pdfplumber/openpyxl ou use o runtime local de desenvolvimento disponível.
`node scripts/exportacoes-smoke.mjs --development` testa HTTP;
`node scripts/exportacoes-smoke.mjs --package` testa o executável após pack.
`npm.cmd run benchmark:exportacoes` utiliza os checkpoints isolados da 4F.1
em 50/200/500 vendas. Esses leitores e fixtures não são dependências do aplicativo.

Arquitetura, filtros, segurança, limites, resultados, capturas e checklist estão
no [relatório da 4F.3](etapa-4F3-relatorios-exportacoes.md). A validação manual
do proprietário permanece pendente, incluindo a interação com o diálogo nativo:
a automação Windows não estava disponível nesta execução. O retorno do diálogo
e o salvamento foram testados automaticamente com destinos controlados.
As etapas até 4F.2 já foram aprovadas e commitadas pelo proprietário, conforme
informado. As seções abaixo são históricas. 4F.4, 4G e Etapa 5 não foram implementadas.

## Etapa 4F.2 — Dashboard visual gerencial

Dashboard Angular com 13 cartões oficiais, séries de vendas e recebimentos,
rankings de produtos/clientes e alertas de estoque. Usa os contratos somente de
leitura da 4F.1, sem recalcular indicadores financeiros no renderer. Períodos,
coortes e posições atuais são identificados separadamente. Inclui filtros de
calendário local e cliente, atualização, carregamento, erro, nova tentativa,
ausência de movimentos e tabelas acessíveis dos gráficos.

`npm.cmd run test:dashboard` executa os testes específicos e o cenário real no
Electron; também está incluído em `test:ui`. Smokes adicionais:
`node scripts/dashboard-smoke.mjs --development` e
`node scripts/dashboard-smoke.mjs --package` após o pack. Todos usam bancos e
perfis isolados, com conferência de ausência de escrita pelas consultas.

Recuperação da execução interrompida, critérios, evidências e roteiro de validação
manual estão no [relatório da 4F.2](etapa-4F2-dashboard-visual-gerencial.md).
A etapa aguarda validação manual do proprietário. Exportações 4F.3, 4F.4, 4G e
Etapa 5 permanecem futuras. As seções abaixo registram as entregas anteriores.

## Etapa 4F.1 — Indicadores e consultas para relatórios

Camada gerencial somente de leitura no processo principal, com contratos e
preload tipados e serviço Angular preparado para a próxima etapa. Fornece resumo,
séries diárias/mensais, vendas analíticas, rankings de produtos/clientes,
movimentos e totais por forma, parcelas, reembolsos, estoque atual e movimentação.
Fluxos por data efetiva são separados de posições atuais e da coorte de vendas.
CMV usa custo histórico; perdas impróprias são identificadas separadamente.
Resultado bruto comercial estimado não é lucro líquido.

Não há novas telas, gráficos ou exportações Excel/PDF. Dashboard visual permanece
para 4F.2; exportações para 4F.3; 4F.4, 4G e Etapa 5 não foram antecipadas.
As migrações 0001–0005 e as identidades idempotentes foram preservadas.

Execução específica: `npm.cmd run test:relatorios`,
`node scripts/relatorios-smoke.mjs --development` e
`node scripts/relatorios-smoke.mjs --package` após o pack.
`npm.cmd run benchmark:relatorios` mede consultas com 50, 200 e 500 vendas.
Dicionário, critérios temporais, contratos, resultados e limitações estão no
[relatório da 4F.1](etapa-4F1-indicadores-relatorios.md).
Verificações automatizadas concluídas; a etapa aguarda validação manual do proprietário.

## Etapa 4E.2-E — Consolidação do Financeiro

A–D foram implementadas, validadas manualmente e commitadas, conforme informado
pelo proprietário. A consolidação verifica a integração entre compras, estoque,
vendas, recebimentos, correções, reembolsos e estornos, sem novas regras comerciais.
O ciclo de referência de R$ 300 inclui pagamentos de R$ 100 e de R$ 90 + R$ 60,
estornos individuais, anulação da obrigação e restauração do saldo de R$ 50.

`npm.cmd run test:consolidacao` executa os novos testes e o ciclo em Angular/Electron
real. O mesmo fluxo pode ser executado com
`node scripts/reembolsos-ui-smoke.mjs --consolidacao --development` e
`node scripts/reembolsos-package-smoke.mjs --consolidacao` após o pack.
`test:ui` e `test:financeiro` incluem esse ciclo; `npm.cmd test` inclui os testes
de integração de serviços. `npm.cmd run benchmark:financeiro` mede consultas
em bancos isolados de 50, 200 e 500 vendas, gerados pelos serviços reais.
Depois, `node scripts/benchmark-financeiro-ui.mjs` mede a abertura, filtro,
paginação e detalhes no Angular/Electron sobre uma cópia isolada do volume final.

Resultados, matriz de cobertura, limitações e validação manual estão no
[relatório da 4E.2-E](etapa-4E2E-consolidacao-financeiro.md).
As seções anteriores abaixo são registros dos respectivos escopos de entrega;
o estado integrado atual é A–E disponíveis e validadas manualmente pelo proprietário,
conforme informado na autorização da 4F.1.

Permanecem futuras: **4F.2–4F.4 — Dashboard e Relatórios** (interface, relatórios
visuais e Excel/PDF); **4G — Correções de Compras e Ajustes de Estoque**
(devoluções a fornecedores, cancelamentos de compras e estorno de ajustes);
**Etapa 5 — Preparação para entrega** (backup/restauração pela interface,
instalador, distribuição/máquina limpa e validação final do proprietário).
Windows 11, instalação/atualização/desinstalação NSIS, máquina fisicamente offline,
leitor de tela e assinatura digital não foram validados nesta consolidação.

## Etapa 4E.2-D — Reembolsos e Estornos

Financeiro permite pagar parcialmente ou integralmente uma obrigação ativa, por
uma ou várias formas, e estornar individualmente recebimentos e pagamentos de
reembolso. Documentos de devolução de venda podem ser estornados quando a 3D
permitir, após resolver pagamentos dependentes e sem movimentações posteriores
incompatíveis de estoque. Dependências possuem orientação e links para o histórico.

Todas as operações exigem revisão somente de leitura e confirmação explícita,
com revalidação em IMMEDIATE e intenção imutável para respostas incertas. Formas
e dados históricos são preservados. Não há reversões em cascata, estorno de
cancelamento integral, correções de compras ou ajustes manuais nesta entrega.

A rota de pagamento é `/financeiro/reembolsos/:id/pagar?vendaId=…`; ações nos
detalhes abrem os estornos. Execução específica: `npm.cmd run test:reembolsos`,
`node scripts/reembolsos-ui-smoke.mjs --development` e
`node scripts/reembolsos-package-smoke.mjs` após o pack.
Detalhes e resultados no [relatório da 4E.2-D](etapa-4E2D-reembolsos-estornos.md).
A validação manual da 4E.2-D foi concluída pelo proprietário.

## Etapa 4E.2-C — Correções de Vendas

Vendas permite devoluções parciais, sucessivas e integrais dos itens restantes,
com indicação de unidades impróprias, e cancelamento integral quando elegível.
As rotas `/vendas/:id/devolver` e `/vendas/:id/cancelar` usam revisão oficial
somente de leitura, confirmação explícita, impressão do estado e intenção
idempotente. Custos históricos, retorno/perda vinculados, abatimentos e obrigações
de reembolso usam os serviços da 3D, preservando os documentos originais.

Obrigações geradas aparecem pendentes no Financeiro, sem ação para pagar ou
estornar nesta etapa. Migrações 0001–0005 e dependências permanecem preservadas.
Execução específica: `npm.cmd run test:correcoes`,
`node scripts/correcoes-ui-smoke.mjs --development` e
`node scripts/correcoes-package-smoke.mjs` (após `npm.cmd run pack`).
Detalhes, evidências e limitações no
[relatório da 4E.2-C](etapa-4E2C-correcoes-vendas.md).
A validação manual da 4E.2-C foi concluída pelo proprietário.

## Etapa 4E.2-B — Recebimentos

Financeiro permite registrar recebimentos parciais, integrais e antecipados de
uma venda confirmada, com múltiplas formas ativas e alocação automática ou manual.
A rota `/financeiro/vendas/:id/receber` usa revisão oficial sem gravação e
confirmação explícita. UUID e comando imutáveis protegem a repetição após resposta
perdida. Cliente inativo pode quitar a dívida existente.

O único novo canal de gravação é o registro de recebimentos; correções, reembolsos
e estornos continuam sem operações visuais. Execução isolada:
`npm.cmd run test:financeiro`, `node scripts/recebimentos-ui-smoke.mjs --development`
e `node scripts/recebimentos-package-smoke.mjs` (após `npm.cmd run pack`).
Detalhes e resultados no [relatório da 4E.2-B](etapa-4E2B-recebimentos.md).

## Etapa 4E.2-A — Consultas financeiras

Financeiro permite consultar parcelas com filtros e paginação, resumo oficial da
venda, movimentos/alocações, reembolsos e documentos corretivos históricos.
Os dez canais novos são somente de leitura; não há recebimentos, pagamentos,
correções ou estornos disponíveis nesta entrega. Valores vêm dos serviços da 3D,
sem cálculos de saldo no Angular. Veja o
[relatório técnico](etapa-4E2A-consultas-financeiras.md).

4E.2-E (consolidação) foi autorizada separadamente. **4F.2–4F.4** continuam reservadas para
Dashboard visual e Relatórios Excel/PDF. **4G** será a proposta de Correções de Compras
e Ajustes de Estoque. Nenhuma dessas etapas foi antecipada.

## Etapa 4E.1 — Vendas

Vendas oferece rascunhos, descontos, revisão oficial no backend e confirmação
atômica à vista, a prazo ou com entrada e múltiplas formas. O detalhe preserva
históricos e separa total vendido, recebido na confirmação e saldo exigível atual.
A parcela técnica de entrada não soma dinheiro novamente.

Sete canais tipados delegam aos serviços existentes. Revisar não grava operações;
confirmar revalida versão, referências, estoque e custo. Migrações 0001–0005,
serviços de negócio existentes e segurança Electron foram preservados.

Testes locais, HTTP e executável empacotado usam bancos isolados, incluindo offline,
rollback e repetição idempotente. Detalhes, evidências, limitações e arquivos no
[relatório técnico da 4E.1](etapa-4E1-vendas.md).

Correções do fluxo a prazo, transições de modalidade e reabertura de rascunhos
sem repetir justificativas comerciais estão no
[relatório da correção](correcao-4E1-fluxos-rascunhos.md).

A autorização atual da 4E.2 cobre A–D concluídas e a consolidação E. Interfaces de devolução e cancelamento de
compras e estorno de ajustes manuais ficam para a proposta 4G.

## Etapa 4D.2 — Compras de fornecedores

Compras e formas de pagamento estão disponíveis. Um teste isolado do Electron
exercita a primeira forma em banco vazio, rascunho com dois perfumes, descontos,
rateios oficiais, pagamentos múltiplos, conflito de versão, resposta perdida após
commit, descarte e confirmação com rede emulada offline. O teste está incluído em
`npm.cmd run test:ui` e não acessa o banco de desenvolvimento.

O fluxo foi executado também por HTTP de desenvolvimento e no executável Windows
empacotado. Veja [o relatório](etapa-4D2-compras-em-andamento.md) para os
cenários comprovados e os limites da validação.

## Etapa 4D.1 — Gestão de estoque

Estoque agora oferece saldos reais paginados, pesquisa por nome/SKU, filtro abaixo
do mínimo, valores e média unitária calculados no processo principal. O detalhe
permite consultar movimentos e registrar entradas, saídas, perdas e contagens
físicas com confirmação, justificativa, data e repetição idempotente.

Contagens sem diferença registram somente auditoria, sem movimento zero. A tela
informa que não existe consulta de auditoria nesta entrega. Custos oficiais e
gravações permanecem nos serviços existentes; o Angular não recalcula custos.
Sete canais específicos preservam isolamento, validações e erros sanitizados.
Migrações 0001–0005 e dependências permanecem intactas.

A 4D.2 não foi implementada. Antes dela será revisado o gerenciamento seguro de
formas de pagamento, sem sementes automáticas. Detalhes, testes, limites e arquivos
no [relatório da 4D.1](etapa-4D1-gestao-estoque.md).

## Etapa 4C — Gestão visual de clientes e fornecedores

Clientes e Fornecedores possuem listagens reais paginadas, pesquisa por nome,
filtro de situação, cadastro, edição completa e inativação/reativação com
justificativa. CPF/CNPJ são opcionais, incluindo o CNPJ alfanumérico já aceito
pelo backend. As telas compartilham componentes e estilos do Design System MNR.

Atualizações enviam todos os campos opcionais explicitamente. Intenções
idempotentes protegem duplo envio e respostas perdidas, sem repetição automática.
Compras, vendas, parcelas, recebimentos e históricos vinculados são preservados.
Não foram criadas migrações, dependências ou canais IPC.

O smoke agora usa diretório exclusivo por execução e verifica os fluxos reais
também no pacote Windows, com documentos comerciais confirmados. Para reiniciar
a entrada de desenvolvimento com fixtures e dados isolados:
`node scripts/smoke.mjs --development`.

Detalhes, arquivos, testes e limitações no
[relatório da Etapa 4C](etapa-4C-clientes-fornecedores.md).

## Etapa 4B — Cadastro e gestão de perfumes (registro histórico)

Esta seção registra a entrega original, superada pelo catálogo generalista acima.

Perfumes oferecia catálogo real paginado, busca por nome/SKU, filtro de
situação, cadastro, edição, referências rápidas, inativação/reativação e uma
fotografia local opcional. Preços são editados em reais e volumes em mL, com
conversões inteiras para os contratos existentes. Intenções idempotentes e
mensagens de sucesso parcial protegem as gravações de cadastro e fotografia.

Schema v5 acrescenta somente a infraestrutura aprovada de fotografias. Imagens
normalizadas e miniaturas ficam fora da instalação; o renderer recebe bytes por
API limitada, sem paths ou acesso genérico ao filesystem. Backup completo com
manifesto e restauração isolada foram preparados naquela etapa; a interface e
protocolo seguro completos estão na 5.1 acima. `test:ui` utiliza banco, imagens
e Chromium exclusivos por execução.

Fluxos, segurança, arquivos, testes e limitações no
[relatório da Etapa 4B](etapa-4B-cadastro-perfumes.md). As seções anteriores
abaixo são históricas; suas referências a schema v4 e Perfumes reservado foram
superadas por esta entrega.

## Etapa 4A — Integração segura dos cadastros

Implementada a comunicação Angular → preload → IPC → serviços cadastrais existentes
para produtos, marcas, categorias, clientes e fornecedores. A API
`window.mnrApi.cadastros` oferece `listar`, `obter` e `salvar` para cada cadastro,
com 15 canais fixos, validação de remetente/frame/URL/argumentos e erros públicos
sanitizados. Não há IPC genérico, SQL, fotos, novos canais financeiros/de estoque
ou telas completas de cadastro. Migrações 0001–0004, serviços comerciais e Design
System foram preservados.

Os cinco serviços Angular ficam em `src/app/core/cadastros`. Cada intenção criada
por `novaGravacao(dados, motivo)` conserva uma cópia do comando e sua chave UUID;
`executar()` repetido reutiliza ambos. `novaConsulta()` mantém estados independentes,
ignora respostas antigas e usa paginação/busca/filtro de ativo sem carregar o catálogo
inteiro. As páginas atuais continuam reservadas, sem consultas cadastrais automáticas.

Validação em Windows 10 build 19045 em 02/11/2026: typecheck, lint, format:check,
build, **84 testes aprovados**, integração Angular real em HTTP local e `mnr://app`,
teste de interface existente e smoke do executável empacotado. UUID verificado
também no desenvolvimento real e no pacote. Inspeção do ASAR confirmou a exclusão
dos recursos exclusivos de teste. Nenhuma dependência nova, commit ou push.

`npm.cmd test` inclui a nova integração; `npm.cmd run test:cadastros` a executa
separadamente, após build do Electron. O renderer exclusivo de teste é compilado
em `.cache/cadastros-renderer` e usa bancos novos sob `.local-data/test`.
Após `npm.cmd run pack`, `node scripts/verify-package.mjs` inspeciona o isolamento
do pacote. Detalhes, contratos, arquivos e limitações no
[relatório da Etapa 4A](etapa-4A-integracao-cadastros.md).

As seções anteriores abaixo registram o histórico das entregas; a API desktop já
não se limita ao diagnóstico descrito na fundação.

## Etapa 3 — Entregas 3A, 3B, 3C e 3D

O [modelo de dados e regras de negócio](etapa-3-modelagem-dados.md) reúne o
dicionário de dados, custeio, operações financeiras, correções, migrações futuras e
critérios de aceitação. O desenho foi aprovado conceitualmente e dividido em 3A–3D.
A [entrega 3A](etapa-3A-migracoes-cadastros.md) implementa migrações e cadastros
no processo principal, sem UI ou canais IPC novos. A [entrega 3B](etapa-3B-estoque-custeio.md)
acrescenta estoque, custo médio inteiro, contagem física e reconciliação com falha segura.
A [entrega 3C](etapa-3C-compras-vendas-parcelas.md) acrescenta rascunhos,
compras/vendas, pagamentos na confirmação, parcelas e integração atômica ao estoque,
sem UI ou novos canais IPC. A [entrega 3D](etapa-3D-financeiro-correcoes.md)
acrescenta recebimentos posteriores/parciais, entrada a prazo, abatimentos, devoluções,
cancelamentos, obrigações e pagamentos de reembolso, além de estornos vinculados.
Schema versão 4, sem alterar migrações anteriores, dependências ou segurança Electron.
Movimentos registram dinheiro uma única vez; alocações apenas o distribuem entre parcelas.
Produtos impróprios retornam pelo custo histórico e geram perda vinculada de igual valor,
preservando o estoque anterior mesmo quando a média atual for diferente.

A 0004 foi exercitada com bancos populados v1/v2/v3 e falhas de reconstrução em WAL.
A implementação precisou reconstruir também tabelas dependentes (auditoria, parcelas e
vínculos) para evitar pendências de FK no commit, mantendo `foreign_keys=ON`.
Detalhes de serviços, verificações, resultados e limitações estão no relatório 3D.
Validação 3D em Windows 10 build 19045: typecheck, lint, formatação, build e **76 testes
aprovados**, incluindo novos fluxos no Electron real; teste visual existente aprovado.
Pacote Windows gerado e executado com `SMOKE_OK`; desenvolvimento reiniciado em modo
smoke sobre a base de teste. Windows 11 e instalação NSIS permanecem pendentes externos.
As seções da fundação e da Etapa 2 abaixo registram o estado histórico dessas entregas;
as afirmações antigas de ausência de tabelas/migrações foram superadas pelas entregas atuais.

Fundação desktop local da MNR Software para Windows 10 (22H2) e Windows 11 x64. Sem módulos comerciais, servidor externo ou serviços de internet em produção.

## Requisitos

- Node.js 26 LTS x64 e npm. Angular 22 requer TypeScript 6.0; versões exatas no package.json e package-lock.json.
- Internet durante instalação de dependências e primeiro empacotamento. O cliente não precisa de Node ou internet para usar o executável.
- better-sqlite3 é nativo: a versão 13 inclui binários Node-API, sem reconstrução por ABI. O postinstall baixa explicitamente o Electron e verifica o SQLite no Node; npm test verifica também no Electron. Se não houver binário compatível, investigar a mensagem antes de instalar ferramentas C++/Python.

## Instalação e execução

No PowerShell, na raiz:

```powershell
npm.cmd ci
npm.cmd run dev
```

Use npm.cmd para evitar bloqueio de npm.ps1. Não é necessário mudar a política do PowerShell. Angular CLI é local. Angular usa recarregamento automático; após mudar Electron, preload ou contratos, encerre e reinicie dev.

## Comandos

| Comando                  | Finalidade                                                 |
| ------------------------ | ---------------------------------------------------------- |
| npm.cmd run dev          | Angular em 127.0.0.1:4200 e janela Electron                |
| npm.cmd run typecheck    | TypeScript do renderer, Electron e contratos               |
| npm.cmd run lint         | ESLint de TypeScript e templates                           |
| npm.cmd run format:check | Prettier sem escrita                                       |
| npm.cmd run format       | Aplicar formatação                                         |
| npm.cmd run build        | Compilar Angular e Electron/preload                        |
| npm.cmd test             | Build e teste desktop de Angular, IPC, SQLite e isolamento |
| npm.cmd run pack         | Aplicativo descompactado em release/win-unpacked           |
| npm.cmd run dist         | Instalador NSIS x64 em release, sem publicação             |

O teste abre uma janela e a fecha após o diagnóstico. Empacotamento não assina o executável nesta fundação; assinatura e ícone definitivo ficam para a distribuição profissional.

## Arquitetura

- src/app/core: adaptador IPC Angular; shared e features reservam a organização futura.
- electron/main: ciclo de vida, protocolo local e janela segura.
- electron/preload: API limitada via contextBridge, empacotada em CommonJS.
- electron/ipc: validação de remetente, frame, URL e argumentos.
- electron/infrastructure: paths e SQLite. migrations está reservada, sem executor ou tabelas comerciais.
- shared: contratos sem dependências de plataforma.
- scripts: desenvolvimento, build do preload, reconstrução nativa e teste desktop.

A API inicial é window.mnrApi.system.getStatus(). Ela não aceita argumentos e não expõe SQL, filesystem ou IPC genérico. O renderer não tem Node; contextIsolation e sandbox permanecem habilitados. Conteúdo local usa mnr://app em produção, com CSP e navegação restritas.

## Dados

Produção usa %LOCALAPPDATA%/MNR Software/MNR Perfumes. Desenvolvimento usa .local-data/development e teste desktop usa .local-data/test. Cada ambiente tem data, images e logs; Chromium usa pasta própria. Não há importação de imagens ou logging persistente nesta etapa.

SQLite abre apenas no processo principal, com WAL, foreign keys, synchronous FULL e timeout de 5 segundos. Não há tabelas comerciais. Dados não são gravados na instalação e não são apagados por desinstalação. Não copiar apenas o .db aberto com WAL para fazer backup; backup/restauração e migrações serão implementados em etapa futura.

Caches de npm, Electron, Builder e temporários dos scripts ficam no repositório. Para uma instalação estritamente local de caches, configure antes de npm ci:

```powershell
$env:ELECTRON_CACHE = "$PWD/.cache/electron"
$env:TEMP = "$PWD/.cache/tmp"
$env:TMP = $env:TEMP
New-Item -ItemType Directory -Force .cache/tmp | Out-Null
npm.cmd ci
```

## Verificação manual de distribuição

Em Windows 10 e 11 x64: executar o aplicativo empacotado, confirmar mensagem de conexão, fechar e reabrir; repetir offline. Validar instalação NSIS por usuário e preservação dos dados. Não declarar Windows 11 validado sem executá-lo nesse sistema.

## Referências de compatibilidade

- https://angular.dev/reference/versions
- https://github.com/electron/electron#platform-support
- https://www.electronjs.org/docs/latest/tutorial/using-native-node-modules
- https://github.com/WiseLibs/better-sqlite3
- https://www.electron.build/v26/

## Validação desta fundação

Validado em Windows 10 build 19045 x64, Node 26.13.0 e npm 12.2.1:

- TypeScript, ESLint, Prettier e build de produção aprovados.
- Dois testes automatizados aprovados: rejeição de chamadas IPC inválidas e criação/reabertura do SQLite com pragmas de integridade, sem tabelas comerciais.
- Janela Electron abriu e carregou Angular, preload e SQLite, confirmando ausência de Node no renderer.
- Comando dev iniciou Angular/Electron e encerrou após diagnóstico.
- Pacote Windows descompactado gerado e executado com diagnóstico aprovado.
- Auditoria de produção: zero vulnerabilidades reportadas. Auditoria completa: 31 avisos moderados transitivos nas ferramentas. Não foi aplicado audit fix --force; as sugestões incluíam regressões incompatíveis de versão.
- Corrigida a falha alta do Vite por atualização do Angular Build para 22.2.5. ESLint atualizado para a linha 10, aceita pelos plugins.

O Builder inicialmente tentou reconstruir better-sqlite3 via C++, mas a versão 13 inclui prebuilds Node-API. npmRebuild fica desativado para essa combinação validada; reavaliar ao trocar versões nativas. Electron 43 exige download explícito do binário, tratado pelo postinstall. Nenhuma ferramenta C++ foi instalada.

npm 12 pode avisar sobre scripts transitivos bloqueados. Não aprovar scripts indiscriminadamente: a configuração foi validada com o download explícito do Electron e os binários presentes nos pacotes. Neste ambiente de automação, o esbuild precisou executar fora da sandbox por restrições de leitura dos diretórios ancestrais; não foi alterada configuração de segurança do Windows.

Pendente: teste visual pelo usuário, Windows 11, instalação/desinstalação pelo NSIS e ensaio offline em máquina limpa. O instalador está configurado, mas não foi instalado neste computador. Sem commits ou push.

### Versões fixadas

- @angular/common: 22.2.4
- @angular/compiler: 22.2.4
- @angular/core: 22.2.4
- @angular/platform-browser: 22.2.4
- better-sqlite3: 13.0.3
- rxjs: 7.8.2
- tslib: 2.8.1
- @angular/build: 22.2.5
- @angular/cli: 22.2.4
- @angular/compiler-cli: 22.2.4
- @types/better-sqlite3: 7.6.13
- @types/node: 24.10.0
- angular-eslint: 22.6.0
- electron: 43.8.6
- electron-builder: 26.18.1
- esbuild: 0.25.12
- eslint: 10.14.0
- prettier: 3.6.2
- typescript: 6.0.2
- typescript-eslint: 8.62.0

### Arquivos criados ou modificados

README.md foi modificado; os demais arquivos abaixo foram criados. Dependências, caches, bancos de teste e artefatos gerados estão ignorados pelo Git.

```text
.editorconfig
.gitignore
.npmrc
.prettierignore
.prettierrc.json
AGENTS.md
README.md
angular.json
build\.gitkeep
electron-builder.yml
electron\infrastructure\database\index.ts
electron\infrastructure\database\migrations\.gitkeep
electron\infrastructure\paths\index.ts
electron\ipc\index.ts
electron\ipc\trust.ts
electron\main\index.ts
electron\preload\index.ts
eslint.config.mjs
package-lock.json
package.json
scripts\dev.mjs
scripts\env.mjs
scripts\native.mjs
scripts\package.mjs
scripts\preload.mjs
scripts\smoke.mjs
shared\contracts.ts
src\app\app.ts
src\app\core\desktop.service.ts
src\app\features\.gitkeep
src\app\shared\.gitkeep
src\index.html
src\main.ts
src\styles.scss
src\styles\_theme.scss
tests\database.test.cjs
tests\ipc.test.cjs
tsconfig.app.json
tsconfig.electron.json
tsconfig.json
```

## Etapa 2 — Design system e estrutura visual

Registro histórico da Etapa 2. Os temas, componentes e módulos atuais evoluíram;
consulte a identidade comercial e os relatórios da Pré-5.2 C no início deste README.

Tema escuro único, sem fontes externas. Nove destinos com hash: Dashboard, Perfumes, Estoque, Vendas, Compras, Clientes, Fornecedores, Relatórios e Configurações. Os sete módulos comerciais apresentam “Disponível em uma próxima etapa”. Não há indicadores fictícios, operações comerciais, persistência nova ou migrações.

O Dashboard contém atalhos e demonstrações identificadas; seus campos e ações existem apenas em memória. Configurações consulta o diagnóstico real via DesktopService, com carregamento, falha, nova tentativa e atualização. Electron, preload, contratos IPC e bancos existentes foram preservados.

### Organização e componentes

- `src/app/core/navigation.ts`: metadados compartilhados, títulos e rotas sob demanda; caminhos vazios ou desconhecidos redirecionam ao Dashboard.
- `src/app/core/shell`: sidebar de 224px, cabeçalho, rolagem própria do conteúdo, link de salto e foco no título após renderizar a navegação. Abaixo de 900px, sidebar de 72px com nomes acessíveis; a expansão sobrepõe o conteúdo, com fechamento por botão, Escape, clique externo ou saída do foco.
- `src/app/features`: Dashboard, página compartilhada dos módulos com metadados próprios e Configurações; templates e SCSS separados.
- `src/app/shared/ui`: componentes standalone sem IPC ou regras comerciais.

| Componente          | Entradas e eventos principais                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `mnr-button`        | `variant`: primary/secondary; `type`; `disabled`; evento `pressed`. Botão nativo.                                                         |
| `mnr-icon`          | `name` tipado; SVG local decorativo. O controle que o contém fornece o nome acessível.                                                    |
| `mnr-card`          | Projeção de conteúdo; superfície e espaçamento consistentes.                                                                              |
| `mnr-badge`         | `tone`: neutral/success/warning/error; texto projetado.                                                                                   |
| `mnr-field`         | `controlId` único, `label`, `value`, `placeholder`, `hint`, `disabled`; evento `valueChanged`. Rótulo e ajuda associados ao input nativo. |
| `mnr-content-state` | `kind`: loading/empty/error/upcoming; `title`, `description`; ação opcional projetada. Status anunciado; erros usam alert.                |

### Tokens e contraste

`src/styles/_theme.scss` compõe `_tokens.scss`, que publica propriedades CSS semânticas. Segoe UI com fallback de sistema; corpo de 14px, subtítulos de 18px e títulos de 28px. Espaços em múltiplos de 4px, raios de 6/10px e controles de 40px. Hover, pressionado, desabilitado e foco visível compõem os estados; transições de 120ms são removidas com `prefers-reduced-motion`.

| Uso                                    | Tokens/cores                                                      | Contraste calculado                                                                |
| -------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Fundo e superfícies                    | background `#090B10`, surface `#171D2A`, surface-raised `#20293A` | Bordas decorativas discretas.                                                      |
| Texto principal sobre superfície       | text `#F7F9FC` / surface                                          | 15,98:1                                                                            |
| Texto secundário na superfície elevada | text-secondary `#C4CBD7` / surface-raised                         | 8,94:1                                                                             |
| Destaque institucional                 | accent `#1677FF`                                                  | Marca, seleção e detalhes.                                                         |
| Ação com texto branco                  | action `#0961DC` / `#FFFFFF`                                      | 5,59:1; o azul institucional daria 4,10:1, por isso o botão usa a variação escura. |
| Hover e pressionado                    | action-hover `#0754BF`, action-pressed `#06469F`                  | Mais escuros que a ação padrão.                                                    |
| Foco e links na seleção                | focus `#8FC1FF` / selection `#17365F`                             | 6,50:1                                                                             |
| Borda de campo sobre superfície        | control-border `#68788F` / surface                                | 3,75:1                                                                             |
| Erro no fundo                          | error `#FFB4B4` / background                                      | 11,66:1                                                                            |
| Sucesso na superfície elevada          | success `#8AE0B3` / surface-raised                                | 9,30:1                                                                             |
| Aviso na superfície elevada            | warning `#F5D28C` / surface-raised                                | 10,06:1                                                                            |

Contrastes calculados pela luminância relativa sRGB/WCAG: texto normal ≥ 4,5:1 e limites de controles/foco ≥ 3:1. Mensagens e seleção também têm texto/ícone, além da cor. Bordas decorativas usam `--border`; campos e botões secundários usam `--control-border`. Controles indisponíveis têm desabilitação nativa e explicação visível.

### Navegação e build

Única dependência acrescentada: `@angular/router` **22.2.4**, oficial e fixada no lockfile, para navegação declarativa, histórico e carregamento sob demanda. A base HTML vazia preserva `mnr://app/index.html` ao mudar o hash e funciona também na raiz do servidor de desenvolvimento. Não trocar por `./`: isso pode remover `index.html` da URL e fazer o IPC rejeitar o remetente.

O build de produção desativa somente `optimization.styles.inlineCritical`: a otimização padrão injeta um script inline para ativar a folha de estilos, bloqueado pela CSP existente. O CSS é carregado diretamente, sem afrouxar a CSP. A moldura nativa e as dimensões originais da janela foram preservadas.

### Verificação da etapa

Validado em **Windows 10 build 19045 x64**, em 31/10/2026. Windows 11 não foi executado nesta etapa.

- `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run build` e `npm.cmd test`: verificações de código, build, testes existentes de IPC/SQLite e smoke desktop.
- `npm.cmd run test:ui`: recompila e abre Electron com a entrada real do aplicativo e o renderer de produção. Verifica nove destinos, título do documento, seleção única, foco, histórico, rota desconhecida, recarga de Configurações e diagnóstico real.
- Falha e resposta atrasada do diagnóstico são simuladas **somente no processo de teste**, cobrindo erro, carregamento e nova tentativa. O teste exercita ações demonstrativas, rótulos nativos, desabilitação, Tab/Enter/Escape e redução de movimento.
- Tamanhos externos 1366×768, 1000×700 e 640×480 em zoom real de 100%, 125% e 150%, incluindo sidebar expandida: sem transbordamento horizontal da página ou conteúdo. A área útil é menor que a dimensão externa devido à moldura nativa.
- Recarga e abertura de módulo sob demanda no protocolo local com rede emulada offline. Isso não substitui o ensaio de instalação offline em máquina limpa.
- Capturas em `.cache/ui/`: Dashboard por tamanho/zoom, sidebar expandida, diagnóstico e componentes. Capturas inspecionadas visualmente; teste confirma CSS global sob CSP de produção e ausência de Node no renderer.

`test:ui` usa `.local-data/development`, sem apagar/recriar banco ou alterar schema. Feche outras instâncias antes de executá-lo. O smoke original continua usando `.local-data/test`. Capturas e artefatos ficam ignorados pelo Git. Neste ambiente, build/desktop podem exigir execução fora da sandbox por restrições de leitura e abertura de processos.

Pendentes: Windows 11, instalação NSIS e ensaio offline em máquina limpa. Nenhum commit ou push foi feito.
