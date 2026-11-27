# Pré-Instalador — Importação e Exportação do Catálogo por Planilhas

## Diagnóstico antes da implementação

HEAD `35aced6 feat: implementa backup automatico por dias de uso`, confirmado no Git.
Status/diff iniciais vazios. AGENTS, README, contratos, serviço cadastral, validações,
IPC/preload, exportadores ExcelJS, publicação, DataGate, metadados/migrações, fotografias,
backup/restauração e testes foram examinados. A biblioteca ExcelJS 4.4.0 e o leitor ZIP
yauzl 3.4.0 já estão instalados. Não é necessária dependência ou migração nova.

| Banco                         | Domínio                | Coluna V1     | Regra                                                           |
| ----------------------------- | ---------------------- | ------------- | --------------------------------------------------------------- |
| metadados_banco.identificador | identidade do conjunto | Origem        | exportada, não editar; vínculo do ID                            |
| produtos.id                   | id                     | ID            | exportado, não editar; vazio para cadastro por SKU              |
| produtos.sku                  | sku                    | SKU           | obrigatório, texto 64, normalização oficial maiúscula, imutável |
| produtos.codigo_barras        | codigoBarras           | CodigoBarras  | opcional, texto 128, único inclusive inativos                   |
| produtos.nome                 | nome                   | Nome          | obrigatório, 200                                                |
| produtos.descricao            | descricao              | Descricao     | opcional, 4000                                                  |
| produtos.categoria_id         | categoriaId            | Categoria     | nome obrigatório 120, unicidade por nome_chave                  |
| produtos.marca_id             | marcaId                | Marca         | nome obrigatório 120, unicidade por nome_chave                  |
| produtos.unidade_comercial    | unidadeComercial       | Unidade       | UN/CX/PCT/KIT/PAR/FR; imutável                                  |
| produtos.preco_venda_centavos | precoVendaCentavos     | PrecoVenda    | decimal sem milhares; conversão exata em centavos               |
| produtos.estoque_minimo       | estoqueMinimo          | EstoqueMinimo | inteiro 0 a 1.000.000.000                                       |
| produtos.ativo                | ativo                  | Status        | ATIVO/INATIVO                                                   |

Fotografias, legado volume/concentração, estoque atual, custo e documentos não são
colunas editáveis. O serviço oficial atualiza somente dados cadastrais, registra
auditoria e histórico de preços. Transações aninhadas usam savepoints; um lote
externo IMMEDIATE pode reutilizá-las com rollback integral. Operações idempotentes
já admitem novos tipos sem mudança de schema. Metadados identificam o conjunto de
dados, inclusive depois de restauração legítima do mesmo conjunto.

## Decisões para implementação

- Contrato `MNR-CATALOGO-V1`, independente do schema. Produtos na primeira aba,
  marcador na primeira linha, cabeçalhos exatos na segunda. Exemplos somente em
  Instruções, nunca entre as linhas importáveis. Terceira aba Valores permitidos.
- SKU é a chave comercial; Origem/ID exportados impedem correspondência acidental
  quando SKU é alterado. Origem de outro conjunto ou ID/SKU divergentes bloqueiam.
- Prévia somente leitura, dados selecionados congelados em memória no main, token
  aleatório com validade e revisão do catálogo. Nenhuma entidade é criada na leitura.
- Confirmação explícita de auxiliares novos, revalidação e transação IMMEDIATE,
  reutilizando saveReference/saveProduct e a infraestrutura de operacoes/auditoria.
  Linhas inalteradas não são salvas novamente. Erros bloqueiam o lote completo.
- Parsing/geração XLSX em worker limitado; preflight ZIP/XML antes do ExcelJS.
  Fórmulas, links externos, macros, entradas suspeitas e dimensões abusivas recusados.
- CSV UTF-8/BOM, delimitador reconhecido pelos cabeçalhos, parser com aspas e novas
  linhas. Exportação com serialização textual reversível para fórmulas e zeros.
- Seletores nativos, canais fechados, gate da 5.1 e publicação exclusiva existentes.
  Nenhum path arbitrário do renderer, alteração de estoque ou novo formato de backup.

## Contrato do arquivo

O schema permanece **6**. `MNR-CATALOGO-V1` é versão de arquivo, independente das
migrações. XLSX: aba **Produtos**, A1 com o marcador e linha 2 com os 12 cabeçalhos
exatos da matriz acima, nessa ordem. Dados começam na linha 3. Colunas ausentes ou
adicionais são recusadas; não há mapeamento heurístico. Abas **Instruções** e
**Valores permitidos** trazem orientações, exemplos fora da área importável e listas.
Unidade/status possuem validação no modelo até a linha 5002. Cabeçalhos amarelos
são obrigatórios. Identificadores são texto; preço e mínimo são células numéricas
formatadas. Cabeçalhos congelados, larguras e filtros foram configurados.

`Origem` e `ID` são opcionais somente em conjunto. A exportação preenche ambos.
Preserve-os ao editar: a identidade do banco e a combinação ID/SKU precisam
corresponder ao conjunto ativo. Outra loja é recusada. Uma restauração legítima
mantém a identidade do conjunto; IDs inexistentes ou reutilizados com outro SKU
também são recusados. Para cadastrar por SKU usando um modelo externo, deixe ambos
vazios. SKU é normalizado como no cadastro oficial (maiúsculas, trim e NFC), nunca
regenerado; alterar SKU num arquivo exportado produz conflito em vez de duplicata.
Unidade existente não pode mudar. Produtos inativos participam da correspondência.

Todos os campos cadastrais da linha são completos, não um patch parcial. Deixar
`CodigoBarras` ou `Descricao` vazio remove o valor opcional na atualização. Campos
obrigatórios vazios bloqueiam. Preço zero é válido; máximo oficial: 9.000.000.000.000
centavos. Texto monetário aceita `189,90`, `189.90`, `189,9`, `189.9` ou inteiros,
sem separador de milhares, símbolo monetário, negativos ou expoente. A conversão
usa BigInt para montar os centavos, sem multiplicar ponto flutuante. No XLSX a
serialização numérica é apenas representação; o limite oficial cabe na precisão
do Excel e a leitura reconstrói os centavos a partir da representação decimal.

Nome: 200; SKU: 64; código de barras: 128; descrição: 4000; categoria/marca: 120.
Unidades UN/CX/PCT/KIT/PAR/FR, sem frações ou conversões. Status ATIVO/INATIVO.
Estoque mínimo inteiro de zero a 1.000.000.000. Categoria e marca são obrigatórias
conforme o domínio existente. Unicidade de nomes segue `nome_chave`, insensível a
acentos, caixa e espaços repetidos. Auxiliares novos aparecem agrupados na prévia
e exigem autorização explícita. Uma classificação inativa pode ser mantida somente
pelo produto que já a referencia. Ela não é reativada ou renomeada pela planilha.

## CSV e proteção de fórmulas

UTF-8 com ou sem BOM. Primeira linha: um único campo `MNR-CATALOGO-V1`. Segunda:
mesmos cabeçalhos do XLSX. O separador é `;` ou `,`, determinado pela correspondência
exata dos cabeçalhos, sem adivinhar valores. Aspas duplas escapam aspas como `""`;
delimitadores e quebras de linha dentro de aspas são preservados. Vírgula decimal
com separador vírgula exige aspas. Preços com milhares ou três casas decimais são
recusados, sem interpretação silenciosa. Linhas da prévia são registros lógicos
do CSV, equivalentes às linhas da planilha, mesmo com quebras internas em descrição.

Exemplo de CSV externo simples:

```csv
MNR-CATALOGO-V1
Origem;ID;SKU;CodigoBarras;Nome;Descricao;Categoria;Marca;Unidade;PrecoVenda;EstoqueMinimo;Status
;;000-ACESS-1;0001234567890;Carteira azul;Descrição livre;Acessórios;Marca da loja;UN;89,90;2;ATIVO
```

O **CSV exportado** usa o marcador `MNR-CATALOGO-V1/CSV-TEXTO-V1`. Todos os campos
de dados recebem um apóstrofo inicial de proteção, são delimitados por aspas e
separados por ponto e vírgula. Assim códigos com zeros, `=`, `+`, `-`, `@`, espaços
ou tabulações iniciais são texto ao abrir. O importador remove exatamente um
apóstrofo dessa variante; um apóstrofo cadastral original é exportado duplicado e
restaurado. Na variante simples sem o sufixo, apóstrofos são dados literais e não
são removidos. Não altere o marcador do CSV exportado. Alguns editores mostram o
apóstrofo protetor; prefira XLSX para edição interativa. Não insira fórmulas no
editor externo. O aplicativo não controla alterações ou recálculos que outro
programa fizer antes de salvar o arquivo.

No XLSX textos são valores string, não fórmulas, links ou macros. Fórmulas reais,
mesmo com resultado em cache, são recusadas antes da leitura do workbook. Texto
literal como `=Nome literal` é preservado como texto no cadastro e na exportação.
Não há fórmulas financeiras reconstruídas ou avaliação de fórmulas importadas.

## Arquitetura, revisão e aplicação

O renderer usa cinco métodos tipados: `modelo`, `exportar`, `selecionar`,
`confirmar` e `descartar`, com canais literais no preload. A seleção e o salvamento
usam diálogos nativos no main; nenhum método recebe path ou SQL do Angular.
Todos os handlers passam pelo registro protegido e `DataGate` da 5.1, com
WebContents, frame, URL, aridade e objetos fechados. Não houve mudança em CSP,
sandbox, contextIsolation ou nodeIntegration. Erros não expõem SQL, stack ou paths.

O arquivo selecionado é lido por handle com tamanho limitado e verificação de
identidade/tamanho/data durante a leitura. Seus bytes ficam congelados para a
prévia; mudar o arquivo original depois não muda o lote revisado. Parsing e geração
usam worker com heap limitado a 256 MiB e prazo de 30 segundos, sem depender de
Excel, Python ou outro programa no computador do cliente. ExcelJS/yauzl existentes
foram reutilizados. Python e Artifact Tool são somente leitores de verificação
no ambiente de desenvolvimento, não dependências da aplicação.

O preflight verifica assinatura ZIP, entradas duplicadas e conflitantes por caixa,
caminhos relativos seguros, criptografia, tipos/métodos, links simbólicos, CRC,
tamanhos reais expandidos, XML UTF-8 sem DTD/entidades, fórmulas e relações externas.
Componentes binários, macros, conexões, objetos embutidos e conteúdo ativo são
recusados. Coordenadas, linhas, colunas e ranges também são limitados para impedir
dimensões esparsas abusivas. Nenhum conteúdo do arquivo é executado ou aberto como URL.

A prévia usa consulta DEFERRED e os normalizadores oficiais extraídos do cadastro,
sem gravar produtos, referências, histórico ou auditoria. Não usa escrita seguida
de rollback para simular validação. Mantém linhas físicas do XLSX e registros CSV,
erros por linha, campos antigos/novos, contagens e classificação novo/atualizar/
inalterado/erro. A tela pagina 50 linhas e permite filtrar erros. Mostra todos os
campos validados dos novos produtos. Um erro bloqueia o lote inteiro.

O main mantém token aleatório, plano, dados e impressão SHA-256 do catálogo. A
prévia não confirmada vale 15 minutos; nova seleção substitui a prévia anterior.
A impressão inclui a identidade, os produtos e as classificações com timestamps.
Qualquer alteração cadastral concorrente, mesmo fora do arquivo, invalida a
confirmação conservadoramente. Selecionar novamente reanalisa o estado atual.

Na confirmação, a transação IMMEDIATE revalida tudo e chama `saveReference` e
`saveProduct` oficiais dentro da mesma transação. Savepoints internos não quebram
a atomicidade externa. O lote utiliza o repositório `operacoes` existente e
operações filhas identificadas por UUID do lote e linha/classificação, com auditoria
e histórico oficiais. Falha em referência, produto, preço, auditoria ou conclusão
idempotente desfaz o conjunto inteiro. Identidade já persistida com o mesmo conteúdo
retorna o resultado original; conteúdo diferente conflita. Após resposta IPC
incerta, a UI conserva o token e oferece repetir a mesma confirmação, bloqueando
outra intenção/navegação. Nova confirmação de arquivo igual, sem alterações,
não grava operações, auditoria ou preços. Produtos novos ganham somente o saldo
zerado que o trigger oficial já cria, sem movimento artificial de estoque.

## Exportação, estoque e backup

Catálogo completo inclui ativos e inativos, percorre páginas oficiais de 200 em
uma transação de leitura e não usa a página de 25 produtos da interface. Tabelas
de referência são indexadas em memória para evitar buscas quadráticas por linha,
sem índice ou alteração de SQL financeiro. O arquivo inclui a identidade de
origem, IDs e SKU para correspondência segura. Fotografias não são incorporadas,
movidas ou alteradas; as associações existentes permanecem.

A publicação reutiliza `salvarArquivo` dos relatórios: staging exclusivo no
destino, sincronização e hard link para criação final sem substituir arquivo
existente. Apenas temporários próprios são removidos. CSV foi acrescentado à lista
de formatos desse helper. Destinos dentro dos dados ou instalação são recusados.
Como nos relatórios atuais, mídia sem suporte à publicação por hard link pode
ser recusada com mensagem explícita; essa etapa não modifica a publicação de
backups, que possui seu próprio mecanismo compatível com outras mídias.

Nenhuma atualização inclui saldo, custo médio, movimento, compra/venda histórica,
recebimento, parcela, reembolso ou fotografia. A rotina recorrente e o formato
`.mnrbackup` não foram alterados. O teste integrado faz o ciclo de três dias,
importa, cria backup, altera dados, restaura e verifica A na primeira abertura
automática e na segunda abertura, B na proteção pré-restauração, fotos, financeiro,
indicadores e relatórios. O estado local de política permanece fora da geração.

## Limites e compatibilidade

Até 5000 linhas de dados e 8 MiB por arquivo, 4000 caracteres por célula e
8 milhões de caracteres no conjunto de dados; ZIP até 256 entradas e 64 MiB
expandidos. O catálogo/referências consultados para uma operação de arquivo são
limitados a 5000 por tipo. Catálogos maiores são recusados explicitamente, nunca
truncados. Esse limite não restringe a operação cadastral comum do banco.
Arquivos fora do contrato, XLS/XLSM, criptografados, fórmulas, links de célula,
rich text misto e datas/booleanos em campos de texto não são suportados nesta
versão. SKU ou código de barras numéricos são recusados mesmo com máscara visual,
pois não é seguro reconstruir zeros perdidos. Use texto no modelo.

Não há importação de fotografias, estoque inicial, conversões de unidade, planilha
com colunas customizadas ou atualização parcial silenciosa. Catálogos de outro
conjunto exigem preparação consciente com Origem/ID vazios e conferência por SKU.
O aplicativo não executa arquivos de teste nem injeta relógio artificial em produção.

## Verificações e evidências

Verificação executada em **17/11/2026, Windows 10 x64 build 19045**, Electron
43.8.6 e Node 26.13.0. Todos os bancos, fotos, perfis e destinos usados são
isolados em `.local-data/test`. Não houve ensaio destrutivo na base habitual.

A repetição final de `npm.cmd test` aprovou **254 testes**, além dos smokes de
cadastros e desktop incluídos no comando. O recorte `test:planilhas-catalogo`
aprovou **22 testes: 14 grupos próprios e oito de IPC**, seguido do ciclo real
de interface, backup recorrente, restauração e reaberturas. Esses números não
devem ser somados: o recorte está incluído na suíte geral.

Foram executados typecheck, lint, format:check, build, testes gerais, test:ui,
backup/restauração (incluindo desenvolvimento supervisionado e primeira abertura),
catálogo generalista, fotografias da internet, financeiro, consolidação de estoque,
consolidação gerencial, relatórios, exportações, pack e verify-package. Vendas,
recebimentos, correções de vendas/compras, reembolsos e estornos de estoque também
foram exercitados pelos comandos compostos gerais/UI/financeiro; não se reivindica
uma execução separada de cada alias que chama os mesmos testes.

Os registros de comandos, início/fim em UTC, códigos de saída e logs individuais
estão nos seguintes ledgers, preservados sem apagar tentativas anteriores:

| Bateria                                     | Caminho sob `.cache`                                       | Resultado                       |
| ------------------------------------------- | ---------------------------------------------------------- | ------------------------------- |
| Ampla, 20 comandos                          | `backup-auto-checks-2026-11-17T11-33-59-892Z/results.json` | todos com código 0              |
| Repetição intermediária, oito comandos      | `backup-auto-checks-2026-11-17T12-03-38-619Z/results.json` | todos com código 0              |
| Entrega após a última alteração de produção | `backup-auto-checks-2026-11-17T12-09-18-065Z/results.json` | 12 comandos, todos com código 0 |

Na última repetição houve nova compilação, 254 testes gerais, 22 do recorte,
fluxos local/HTTP, novo empacotamento e verificação de igualdade dos módulos
compilados com o ASAR. As alterações finais foram a padronização da grafia de
auxiliares novos e as mensagens de erro específicas de planilhas; os testes
afetados foram repetidos. A bateria ampla anterior permanece evidência dos
módulos comerciais preservados, não substitui essas repetições finais.

### Cobertura específica

- Modelo vazio: três abas, exemplos somente em Instruções, filtros e listas
  até a última linha permitida. CSV vazio também faz ida e volta.
- Validação exata de centavos, zeros iniciais, acentos, descrição com aspas,
  delimitadores e quebra de linha, nomes literais iniciados por `=`, textos com
  apóstrofos, campos obrigatórios e códigos numéricos indevidamente tipados.
- Prévia com `query_only=ON` e comparação integral de tabelas, sem gravações.
  Novos auxiliares exigem consentimento; erros bloqueiam o lote inteiro.
- Exportar/reimportar sem mudanças em XLSX e CSV conserva integralmente as
  tabelas, sem novas operações, auditorias ou históricos de preço.
- Lote de 100 produtos: dez preços e cinco nomes alterados, exatamente 15
  atualizações. Atualização adicional de produto com venda e foto reais da
  fixture preservou documentos, custos, estoque e associações fotográficas.
- Catálogo de 500 produtos: paginação completa, inativos, descrições longas,
  centavos próximos do limite oficial e reimportação sem mudança.
- SKU/código duplicado, unidade imutável, referência inativa, identidade de
  outra base e conflitos ID/SKU recusados. Categorias/marcas equivalentes por
  acento/caixa reutilizam uma entidade e a mesma grafia prevista.
- Duas conexões independentes: cadastro alterado entre prévia e confirmação
  invalida a revisão. Replay persistido foi verificado depois de reabrir o
  banco oficial; mesmo UUID com conteúdo diferente conflita.
- Falhas controladas em marca, categoria, produto, preço, auditoria e conclusão
  idempotente: snapshots integrais iguais antes/depois, integrity_check e
  foreign_key_check aprovados. Gatilhos de falha existem somente na fixture.
- Arquivos vazios/excessivos, ZIP duplicado, symlink, DTD, dimensões esparsas,
  fórmulas com resultado em cache, hyperlinks, formato falso e truncamento
  recusados. Erros SQLite/filesystem desconhecidos não vazam SQL ou paths.
- Cancelamento de seletor, tentativa de sobrescrever destino existente e
  alteração do arquivo original após a seleção não gravam dados indevidos.

### Interface real e restauração nos três ambientes

Os três relatórios `.cache/planilhas-catalogo-{local,http,package}-smoke.json`
registram a mesma sequência, com dados criados pelos serviços oficiais:

1. Gerar modelo, preencher cinco produtos e conferir a prévia sem escrita.
2. Confirmar auxiliares/lote pela UI; exportar os oito produtos completos da
   fixture, incluindo inativos; reimportar XLSX e CSV sem alterações.
3. Alterar dois preços e um nome, conferir exatamente três atualizações,
   confirmar e comparar estoque/documentos protegidos.
4. Bloquear duplicata e prévia desatualizada, cancelar e recuperar de arquivo
   inválido. Simular resposta perdida **depois do commit**, bloquear navegação
   durante a incerteza e repetir a mesma confirmação sem segundo efeito.
5. Criar backup A, modificar para B, restaurar A e observar **a primeira abertura
   automática**. Primeira e segunda aberturas são A; produto exclusivo de B
   ausente; proteção pré-restauração corresponde exatamente a B; sem pending
   residual ou erro de abertura. Fotos e tabelas completas são comparadas.
6. Conferir política recorrente local, nova operação, Dashboard, 13 indicadores,
   rankings e exportações posteriores à restauração.

Todos executaram nove combinações de 1366×768, 1000×700 e 640×480 com zoom
100%, 125% e 150%, sem overflow horizontal da página. Houve ações por teclado,
Enter, confirmação explícita, duplo acionamento e restauração de foco após
seleção/cancelamento. As verificações abrangem os controles exercitados; não
substituem uma auditoria completa com leitor de tela.

Evidências visuais: `.cache/ui/planilhas-{local,http,package}-*.png`, incluindo
prévia e janela pequena com zoom 150%. Não foi feito redesign global. A faixa
de backup existente continua usando seus controles anteriores; as novas ações
de planilhas são botões do Design System.

O Windows ASAR foi aberto com rede emulada offline. Os workers e módulos de
planilhas estão presentes, e os módulos conferidos correspondem byte a byte
ao build atual. Scripts, fixtures e caches permanecem fora do pacote. Backups
legítimos antigos dos schemas 5 e 6 foram novamente restaurados no ASAR pelos
fluxos oficiais, incluindo migração em staging quando aplicável. Nenhuma
migração, assinatura ou formato de backup foi alterado.

### Leitores independentes e apresentação da planilha

`scripts/verify-planilhas-catalogo.py` reabre quatro XLSX por ambiente e o CSV
com openpyxl, zipfile/XML e csv da biblioteca padrão. Confere dados, tipos,
centavos por Decimal, zeros, inativos, listas, abas, filtros e ausência de
fórmulas/componentes ativos. São **12 XLSX e três CSV** do fluxo de planilhas.
O validador gerencial existente reabriu mais **48 arquivos XLSX/PDF** dos três
ciclos finais, incluindo exportação após a terceira abertura.

Artifact Tool foi usado somente para inspeção/renderização independente de
cópias, sem salvar ou reexportar o arquivo produzido pelo aplicativo. Cabeçalhos,
instruções e organização foram inspecionados. Seu leitor apresentou índices de
shared strings em algumas células de string vazia nas imagens; a leitura direta
por openpyxl/XML e a ida e volta ExcelJS confirmaram os valores originais vazios
e os códigos textuais corretos. Isso foi identificado como limitação desse
leitor de QA, não corrigido alterando dados válidos. Evidências em
`.cache/planilhas/*-inspect.jsonl`, `*-Produtos.png`, `model-Instruções.png`,
`model-Valores-permitidos.png` e `check-reader.py`. Não foi executada edição
manual em Microsoft Excel/LibreOffice nesta automação; consta no checklist.

### Medições e limites da evidência

No recorte final, o cenário de 500 produtos levou **209,34 ms** para o trecho
medido de geração/leitura/revisão sem mudanças, produziu XLSX de **34.432 bytes**
e observou RSS de **268.439.552 bytes** no processo Node de testes. Esse RSS
inclui o harness e bibliotecas já carregadas; não é pico isolado de worker ou
renderer e não representa medição de milhões de registros. O código medido e
o resultado bruto `CATALOGO_500_ROUNDTRIP` estão no teste e em `05.log` da bateria
final. O cenário usa a estrutura cadastral oficial, não movimentos artificiais.

Os relatórios dos smokes registram separadamente tempo de backup e reabertura.
Essas medições incluem a integração existente; não foram atribuídas ao parser
ou à gravação de planilhas. Não há benchmark de disco externo ou rede nesta
etapa. Os limites são explícitos e arquivos que os excedem falham sem truncar.

Falhas encontradas e resolvidas durante a implementação:

- Preflight precisava aceitar a entrada OOXML padrão `_rels/.rels`, mantendo os
  bloqueios de travessia, macros e links; provado com o próprio modelo gerado.
- Um comando de teste CDP com duas instruções precisava de IIFE; a falha era
  sintática do harness, depois de cadastro/atualização reais já terem passado.
- O harness de cadastros abria duas janelas e precisava remover os cinco novos
  handlers antes da segunda. A suíte geral tinha 253 testes aprovados, mas o comando
  completo falhou; foi repetido integralmente após corrigir a limpeza.
- Modelo foi revisado para estender filtros/listas às 5000 linhas aceitas; os
  testes conferem a última célula validada e o intervalo do filtro.
- Uma reprodução mostrou diferença de grafia entre prévia e criação quando
  duas linhas usavam nomes auxiliares equivalentes por acento/caixa. Agora a
  primeira grafia válida é canônica no plano inteiro e na entidade criada.
- Erros de leitura/importação passaram a mensagens próprias de catálogo,
  preservando sanitização SQLite e sem tratar arquivo inacessível como falha
  de gravação de relatório. O recorte testa os códigos e a ausência de detalhes.
- Capturas CDP que rolavam o documento externo podiam mostrar uma faixa preta;
  o harness passou a rolar o contêiner real, sem mudar CSS ou regra comercial.

## Arquivos criados e modificados

Novos arquivos de produção:

- `shared/planilhas-catalogo.ts`: contrato V1, DTOs e API tipada.
- `electron/services/planilhas-catalogo/{formato,dominio,controller,jobs,worker}.ts`:
  formato, preflight, revisão/aplicação, seleção/publicação e worker.
- `electron/ipc/planilhas-catalogo.ts`: cinco handlers protegidos e erros seguros.
- `src/app/features/perfumes/planilhas.ts`: ações e revisão em Produtos.

Integrações modificadas:

- `shared/contracts.ts`, `electron/preload/index.ts`, `electron/ipc/index.ts` e
  `src/app/core/desktop.service.ts`: exposição tipada dos métodos literais.
- `electron/services/catalogos.ts`: extração dos normalizadores para reutilizar
  exatamente as validações oficiais, mantendo os comandos históricos.
- `electron/services/exportacoes/arquivos.ts`: CSV na união de formatos do
  publicador existente, sem mudança do protocolo de publicação.
- `src/app/core/navigation.ts` e `src/app/features/perfumes/perfumes.{ts,html}`:
  integração dos controles e proteção de navegação durante resultado incerto.

Testes, harness e documentação:

- `tests/planilhas-catalogo.test.cjs`, `scripts/planilhas-catalogo-scenario.mjs`,
  `scripts/verify-planilhas-catalogo.py`: testes próprios e leitor independente.
- `tests/cadastros-ipc.test.cjs`, `scripts/cadastros-desktop.cjs`: superfície
  literal expandida e limpeza dos novos handlers entre janelas de teste.
- `scripts/backup-restauracao-smoke.mjs`: cenário integrado e validações pós-restore.
- `scripts/verify-package.mjs`: presença/igualdade dos módulos de produção.
- `package.json`: script `test:planilhas-catalogo`; dependências e lockfile intactos.
- `README.md` e este relatório: contrato, uso e validação manual.

Arquivos de diagnóstico, capturas, planilhas geradas, logs e perfis de ensaio
ficam em `.cache`/`.local-data/test`, ignorados pelo Git. Nenhuma migração foi
modificada e nenhum hook de teste foi adicionado à aplicação de produção.

## Limitações que permanecem

Os limites de arquivo/catalogação e as restrições de formato estão documentados
acima. O V1 exige colunas oficiais, não importa tabelas arbitrárias por heurística.
Um código de barras já pertencente a outro produto bloqueia a linha; uma troca
de códigos entre dois produtos exige primeiro liberar o código pelo cadastro
oficial, não é reinterpretada silenciosamente dentro do lote. Revisões são
conservadoras e podem expirar por alterações fora dos produtos da planilha.

Após fechar o processo, a prévia em memória não é recuperada pela interface:
selecione novamente o arquivo; os produtos já confirmados serão reconhecidos
como inalterados. Replay persistido mantém a identidade no domínio e o replay
da mesma intenção fica disponível na sessão enquanto o token é conservado.

Windows 11, máquina limpa, pendrive FAT/exFAT e compartilhamento de rede não
foram homologados nesta etapa. A limitação de hard link dos exportadores foi
mantida e não altera o backup. Offline foi emulado no Chromium, sem declarar
ensaio físico desconectado. A validação manual em editor compatível e no perfil
do proprietário permanece pendente; use cópia externa válida antes de atualização.

## Checklist manual pelo VS Code

1. Preserve um backup externo válido antes de abrir a base habitual atualizada.
   Faça estes ensaios somente em perfil isolado:

   ```powershell
   $env:MNR_UI_TEST_RUN = 'ui-planilhas-manual-' + (Get-Date -Format yyyyMMddHHmmss)
   npm.cmd run dev
   ```

2. Acesse **Produtos → Baixar modelo XLSX** e escolha uma pasta fora dos dados e
   da instalação. Abra num editor compatível. Preencha cinco linhas em Produtos,
   sem alterar A1/cabeçalhos: SKU textual, nome, categoria, marca, unidade, preço,
   mínimo e status. Use código de barras `0001234567890` em uma linha e deixe
   outros vazios ou distintos. Exemplos ficam somente na aba Instruções.
3. Salve e use **Importar planilha**. Confira linhas, novos produtos, referências
   novas e valores de todos os campos. Confirme a criação de categorias/marcas e
   marque a revisão. Antes de confirmar não deve existir nenhum produto novo.
4. Confirme. Verifique os cinco produtos, incluindo inativo se escolhido. Ative
   o filtro Todos. Confira que estoque segue zero, sem compra/ajuste artificial.
5. **Exportar catálogo completo** em XLSX. Reimporte sem editar: a prévia deve
   indicar zero atualizações e zero novos. Confirme e confira ausência de duplicatas.
6. Altere dois preços no arquivo exportado, preservando Origem, ID, SKU e Unidade.
   Reimporte, confira somente as alterações esperadas, confirme e verifique os
   preços/histórico. Estoque, custo médio e documentos anteriores devem permanecer.
7. Exporte em CSV UTF-8 e reimporte: mesma correspondência, zeros e acentos. Preserve
   o marcador de proteção textual e use XLSX se o apóstrofo no editor causar dúvida.
8. Tente duplicar SKU/código, alterar unidade/SKU exportado, remover cabeçalho e
   importar arquivo inválido. Confira erros claros, filtro de erros e bloqueio do
   lote, sem importação parcial. Cancele e confira ausência de gravações.
9. Prepare uma prévia e altere um produto por outro fluxo oficial antes de confirmar.
   A confirmação deve solicitar nova análise, sem sobrescrever a alteração recente.
10. Crie backup, modifique um cadastro e restaure. Observe a **primeira reinicialização
    automática**, preços/categorias/fotos/financeiro, proteção anterior e segunda
    abertura. A política recorrente deve conservar configuração e solicitar a
    cópia do estado restaurado conforme sua regra, sem contar importações como dias.
11. Automação isolada completa: `npm.cmd run test:planilhas-catalogo`.
    HTTP: `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --development`.
    ASAR, após `npm.cmd run pack` e `node scripts/verify-package.mjs`:
    `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --package`.
    Os smokes criam seus próprios perfis e não usam a base habitual.

## Estado e pendências

Implementação e validação técnica concluídas conforme as evidências registradas,
aguardando a validação manual do proprietário. O schema continua **6** e o HEAD
original foi preservado, sem commit/push. Revisão visual, licenciamento,
instalador e homologação final não foram implementados nem autorizados nesta entrega.

## Complemento — Listas Dinâmicas de Categorias e Marcas

### Diagnóstico e implementação

Os números e comandos da entrega original foram mantidos nas seções anteriores; os resultados abaixo correspondem ao complemento.

O complemento iniciou com o mesmo HEAD `35aced6` e as alterações não commitadas
da etapa de planilhas preservadas. O gerador já recebia classificações oficiais
e as apresentava em Valores permitidos, mas G/H não possuíam validação de lista.
Não foi necessário alterar IPC, contrato V1, schema, CSV ou serviços de gravação.

`exportRows` continua consultando `createCatalogService.listReferences` paginado
em lotes de 200, dentro da mesma transação de leitura dos produtos. Para sugestões,
filtra somente ativos, usa `nameKey` oficial para unicidade, preserva a grafia
cadastrada e ordena com comparação pt-BR. Os mapas usados nos produtos exportados
continuam contendo ativos e inativos: a classificação histórica vinculada não é
substituída, ativada ou descartada por não aparecer na lista.

A aba Valores permitidos mantém A = Unidade, B = Categorias ativas e C = Marcas
ativas; acrescenta D = Status. Quatro nomes definidos do workbook apontam para
intervalos locais absolutos, sem macros, links externos ou listas literais longas:

| Nome definido  | Origem                          | Aplicação em Produtos |
| -------------- | ------------------------------- | --------------------- |
| MNR_Unidades   | A2:A7                           | I3:I5002              |
| MNR_Categorias | B2 até a última categoria ativa | G3:G5002              |
| MNR_Marcas     | C2 até a última marca ativa     | H3:H5002              |
| MNR_Status     | D2:D3                           | L3:L5002              |

Cada coluna recebe uma única regra por intervalo. O caminho de validação por
intervalo existe no ExcelJS 4.4.0 instalado, embora seja omitido de seus tipos;
um adaptador local tipado registra apenas essa API. Isso evita os intervalos
sobrepostos que o otimizador por célula da biblioteca gerava em algumas linhas.
O leitor independente exige uma única regra aplicável nos arquivos gerados pelo aplicativo. Em cópias regravadas pelo editor ExcelJS do harness, confere todas as regras equivalentes, sem admitir regras contraditórias.

G/H usam lista com `showErrorMessage=false`, `errorStyle=warning` e mensagem de
entrada explicativa. Assim não existe bloqueio Stop para nomes novos. Célula
vazia também é permitida pelo editor; o domínio continua exigindo categoria e
marca no momento da importação. Sem opções, não é criado nome definido nem regra
na respectiva coluna. Uma única opção usa um intervalo de uma célula. Valores
novos digitados não são adicionados automaticamente à aba auxiliar e só entram
no aplicativo após prévia e confirmação explícita.

As listas abrangem as 5000 linhas no modelo e no catálogo exportado, inclusive
as linhas vazias posteriores ao último produto. As sugestões representam o
instante da geração, não uma conexão ao banco. Nomes oficiais longos ou com
acentos são strings de células, sem limite de 255 caracteres de listas literais.
O limite anterior de 5000 classificações por tipo permanece, sem truncamento.

### Verificações do complemento

Três novos grupos automatizados cobrem zero/uma/350 opções, modelos e exportações,
listas até 5002, cadastros ativos oficiais paginados, ordenação e grafia, inativos
preservados, ausência de escrita durante geração e importação de sugestões/nomes
novos com consentimento. Os testes anteriores de ida e volta, rollback, estoque,
fotos, revisões e segurança permanecem sem remoção de asserções.

`scripts/verify-planilhas-catalogo.py` foi ampliado para reabrir os arquivos por
openpyxl/XML e conferir nomes definidos, destinos locais, conteúdo e cobertura
de G/H/I/L, incluindo linhas 3, 2500 e 5002. O mesmo leitor roda nos smokes reais.
A opção `--listas .cache/planilhas/listas-fixtures.json` também valida seis
arquivos com zero, uma e 350 opções em cada lista, sem truncamento.

Microsoft Excel está disponível no computador de testes. O script de desenvolvimento
`scripts/verify-planilhas-excel.ps1` abre uma **instância própria oculta**, sem
anexar-se ao Excel do operador, e aceita somente fixtures isoladas em
`.local-data/test`. Macros, eventos e atualização de links são desabilitados.
Os arquivos são abertos somente leitura em modo normal, sem reparo; verifica-se
o dropdown e a aceitação de opções existentes nas linhas de fronteira. O script
digita nomes novos fora da lista e salva **cópias exclusivas**. Essas cópias são
reimportadas pelo preflight e domínio reais, com teste de consentimento e
ausência de escrita parcial. Não é dependência de produção e não vai no ASAR.

A abertura usa o padrão `CorruptLoad=0` (`xlNormalLoad`) do modelo de objetos, com macros e eventos
desabilitados e atualização de links desligada; não usa os modos de reparo ou
extração. Essa é a abertura normal do [modelo de objetos oficial do Excel](https://learn.microsoft.com/office/vba/api/Excel.workbooks.open).
O SHA-256 de cada arquivo original é comparado antes/depois; somente uma nova
cópia em diretório isolado é salva. A verificação de reimportação dessas cópias
também está disponível em `scripts/verify-planilhas-excel.cjs`.

Arquivos deste complemento: os dois módulos de produção `formato.ts` e
`dominio.ts` em `electron/services/planilhas-catalogo`; o teste
`tests/planilhas-catalogo.test.cjs`; os validadores
`scripts/verify-planilhas-catalogo.py`, `scripts/verify-planilhas-excel.ps1` e
`scripts/verify-planilhas-excel.cjs`; o cenário
`scripts/planilhas-catalogo-scenario.mjs`; README e este relatório. O Angular e
os cinco métodos IPC existentes não precisaram de alteração neste complemento.

Ocorrências de desenvolvimento preservadas nos logs: uso inicialmente incorreto
do helper de comando oficial nos novos testes; representação `false` omitida pelo
leitor ExcelJS; intervalo de uma célula normalizado sem `:`; conversão numérica
do adaptador COM e sobreposição de regras do otimizador ExcelJS. Os harnesses
foram corrigidos sem afrouxar regras cadastrais, e a geração passou a intervalos
únicos. Resultados finais do complemento: **257 testes gerais e 25 testes do recorte**
(17 grupos de planilhas e oito de IPC), todos aprovados. Build, UI, local/HTTP,
ASAR e os leitores independentes também concluíram com código 0. Não se somam
os números dos recortes à suíte geral. O smoke ASAR confirmou listas nos arquivos
gerados, prévia, criação explícita de auxiliares, reimportação sem mudanças,
backup recorrente e restauração A/B com primeira reinicialização automática
correta, segunda abertura A e proteção exatamente B.

Foram validados seis arquivos no Microsoft Excel 16.0, build
20326, usando abertura normal documentada, sem modificar os originais.
Primeira e última opção de cada lista e a cobertura até a linha 5002 foram
conferidas no modelo de objetos. As seis cópias editadas e salvas pelo Excel
passaram pelo preflight e domínio do aplicativo, com consentimento obrigatório
e verificações de integridade SQLite. O ensaio é automatizado por COM em uma
instância própria; a escolha visual pelo menu permanece no checklist manual.

A medição do cenário cadastral de 500 produtos nesta repetição foi
350.30 ms, XLSX de 83450 bytes e RSS observado de
368070656 bytes no processo Node de testes. Inclui geração/leitura/revisão,
não é uma medição isolada de renderer, disco externo ou pico de worker.
Os resultados anteriores de desempenho deste relatório correspondem à versão
anterior ao complemento e não foram reutilizados como medição da versão nova.

Logs: `.cache/backup-auto-checks-2026-11-17T19-08-33-775Z/results.json`, arquivos 01.log a 08.log; ensaio COM final e lint em `.cache/backup-auto-checks-2026-11-17T19-18-01-581Z/results.json`.
Dados e hashes de origem do Excel: `.cache/planilhas/listas-excel.json`.
Fixtures: `.cache/planilhas/listas-fixtures.json`. Smokes detalhados:
`.cache/planilhas-catalogo-{local,http,package}-smoke.json`. As ocorrências
iniciais dos novos testes foram preservadas nos ledgers das 18:56:49 e 19:00:02
UTC; leituras independentes e COM foram repetidos depois das correções.

### Checklist adicional do proprietário

1. Use o perfil isolado indicado no checklist principal. Cadastre categorias e
   marcas ativas com acentos e espaços; mantenha um produto associado a uma
   classificação que depois seja inativada.
2. Baixe o modelo e abra no Excel. Em G3/H3, confira as opções ativas. Confira
   também G5002/H5002. A aba Valores permitidos deve mostrar unidades, status,
   categorias e marcas correspondentes à geração.
3. Preencha dois produtos: um escolhendo classificações existentes, outro
   digitando nomes novos fora das listas. Não deve aparecer bloqueio Stop.
4. Salve como XLSX e importe. Confira os nomes novos na prévia e a necessidade
   de consentimento para criá-los. Cancele uma vez; nenhum cadastro deve surgir.
   Selecione novamente, revise e confirme.
5. Exporte o catálogo completo. O produto com classificação inativa deve manter
   seu valor original, mesmo sem essa opção no dropdown. Reimporte sem editar:
   zero atualizações e nenhuma duplicata.
6. Num perfil vazio, gere o modelo sem categorias/marcas: G/H devem permitir
   digitação livre. Preencha os demais campos obrigatórios e repita a prévia.
7. Repita geração/importação principal no executável ASAR. Não use a base habitual
   para ensaios de cancelamento, corrupção ou restauração.
8. Verificação opcional com o Microsoft Excel instalado: depois de
   `npm.cmd run test:planilhas-catalogo`, execute
   `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/verify-planilhas-excel.ps1`
   e `node scripts/verify-planilhas-excel.cjs`. O primeiro abre uma instância
   própria oculta do Excel e escreve somente cópias isoladas; o segundo importa
   as cópias nos bancos de teste e confere a confirmação das classificações novas.

Não há sincronização da lista depois de salvar o arquivo. Abertura visual e
seleção manual em outras versões de Excel/LibreOffice ainda dependem da validação
do proprietário; a versão Microsoft efetivamente executada é registrada nos logs.
Nenhuma mudança de migração, estoque, custos, fotos, backups ou política recorrente.
Sem commit/push; revisão visual permanece fora desta entrega.

## Anexo — comandos e horários reais

Horários em UTC no dia 17/11/2026; horário local corresponde a UTC−3. Cada
ledger contém o path absoluto do log individual. Todos os códigos abaixo são
de processos concluídos. Build é executado pelos scripts compostos indicados.

### Bateria ampla

Logs: `.cache/backup-auto-checks-2026-11-17T11-33-59-892Z`.

| Comando                                                                                            | Início UTC   | Fim UTC      | Código / log |
| -------------------------------------------------------------------------------------------------- | ------------ | ------------ | ------------ |
| `npm.cmd run typecheck`                                                                            | 11:33:59.894 | 11:34:05.969 | 0 / 01.log   |
| `npm.cmd run lint`                                                                                 | 11:34:05.969 | 11:34:12.922 | 0 / 02.log   |
| `npm.cmd run format:check`                                                                         | 11:34:12.922 | 11:34:24.169 | 0 / 03.log   |
| `npm.cmd test`                                                                                     | 11:34:24.169 | 11:37:04.600 | 0 / 04.log   |
| `npm.cmd run test:ui`                                                                              | 11:37:04.601 | 11:40:40.669 | 0 / 05.log   |
| `npm.cmd run test:planilhas-catalogo`                                                              | 11:40:40.669 | 11:41:58.454 | 0 / 06.log   |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --development` | 11:41:58.455 | 11:43:07.708 | 0 / 07.log   |
| `npm.cmd run test:backup-restauracao`                                                              | 11:43:07.709 | 11:46:54.930 | 0 / 08.log   |
| `npm.cmd run test:catalogo-generalista`                                                            | 11:46:54.931 | 11:49:17.345 | 0 / 09.log   |
| `npm.cmd run test:fotos-internet`                                                                  | 11:49:17.346 | 11:50:38.629 | 0 / 10.log   |
| `npm.cmd run test:financeiro`                                                                      | 11:50:38.630 | 11:51:58.326 | 0 / 11.log   |
| `npm.cmd run test:consolidacao-estoque`                                                            | 11:51:58.327 | 11:54:44.007 | 0 / 12.log   |
| `npm.cmd run test:consolidacao-gerencial`                                                          | 11:54:44.007 | 11:58:23.449 | 0 / 13.log   |
| `npm.cmd run test:relatorios`                                                                      | 11:58:23.450 | 11:58:40.950 | 0 / 14.log   |
| `npm.cmd run test:exportacoes`                                                                     | 11:58:40.950 | 12:00:02.689 | 0 / 15.log   |
| `npm.cmd run pack`                                                                                 | 12:00:02.689 | 12:01:09.870 | 0 / 16.log   |
| `node scripts/verify-package.mjs`                                                                  | 12:01:09.870 | 12:01:10.224 | 0 / 17.log   |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --package`     | 12:01:10.224 | 12:02:11.670 | 0 / 18.log   |
| `node scripts/backup-restauracao-smoke.mjs --legacy-schema5 --package`                             | 12:02:11.670 | 12:02:54.832 | 0 / 19.log   |
| `node scripts/backup-restauracao-smoke.mjs --legacy-schema6 --package`                             | 12:02:54.833 | 12:03:37.956 | 0 / 20.log   |

### Repetição de entrega

Logs: `.cache/backup-auto-checks-2026-11-17T12-09-18-065Z`.

| Comando                                                                                            | Início UTC   | Fim UTC      | Código / log |
| -------------------------------------------------------------------------------------------------- | ------------ | ------------ | ------------ |
| `npm.cmd run typecheck`                                                                            | 12:09:18.067 | 12:09:24.494 | 0 / 01.log   |
| `npm.cmd run lint`                                                                                 | 12:09:24.494 | 12:09:30.617 | 0 / 02.log   |
| `npm.cmd run format:check`                                                                         | 12:09:30.617 | 12:09:43.009 | 0 / 03.log   |
| `npm.cmd test`                                                                                     | 12:09:43.010 | 12:12:30.517 | 0 / 04.log   |
| `npm.cmd run test:planilhas-catalogo`                                                              | 12:12:30.518 | 12:13:48.940 | 0 / 05.log   |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --development` | 12:13:48.940 | 12:14:56.992 | 0 / 06.log   |
| `npm.cmd run pack`                                                                                 | 12:14:56.992 | 12:15:57.172 | 0 / 07.log   |
| `node scripts/verify-package.mjs`                                                                  | 12:15:57.173 | 12:15:57.483 | 0 / 08.log   |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --package`     | 12:15:57.483 | 12:16:59.830 | 0 / 09.log   |
| `node scripts/backup-restauracao-smoke.mjs --legacy-schema5 --package`                             | 12:16:59.831 | 12:17:43.266 | 0 / 10.log   |
| `node scripts/backup-restauracao-smoke.mjs --legacy-schema6 --package`                             | 12:17:43.267 | 12:18:26.893 | 0 / 11.log   |
| `node --localstorage-file=.cache/planilhas/artifact/storage .cache/planilhas/artifact/inspect.mjs` | 12:18:26.893 | 12:18:30.246 | 0 / 12.log   |

### Conferência final dos testes adicionais e documentação

Após acrescentar as asserções de CSV vazio e seleção de arquivo vazio/acima de
8 MiB, o recorte completo de 22 testes foi repetido sobre o mesmo build de
produção, sem nova alteração de produção. Logs em
`.cache/backup-auto-checks-2026-11-17T12-19-16-587Z`:

| Comando                                                                      | Início UTC   | Fim UTC      | Código / log |
| ---------------------------------------------------------------------------- | ------------ | ------------ | ------------ |
| `node --test tests/planilhas-catalogo.test.cjs tests/cadastros-ipc.test.cjs` | 12:19:16.589 | 12:19:22.582 | 0 / 01.log   |
| `npm.cmd run format:check`                                                   | 12:19:22.583 | 12:19:36.030 | 0 / 02.log   |
| `git -c core.safecrlf=false diff --check`                                    | 12:19:36.031 | 12:19:36.120 | 0 / 03.log   |

## Anexo — execução final do complemento de listas

17/11/2026, horários UTC (local UTC−3).

### Bateria inicial do complemento

Logs em `.cache/backup-auto-checks-2026-11-17T19-02-06-302Z`. O sexto comando encerrou com código 1 porque o leitor independente exigia unicidade também em arquivos regravados pelo editor ExcelJS do harness. O fluxo comercial e de restauração havia concluído. O validador foi corrigido para conferir equivalência de todas as regras nos arquivos editados e manter unicidade estrita nos arquivos gerados pelo aplicativo. A repetição completa do recorte está na tabela seguinte; a falha original não foi apagada nem contada como aprovação.

| Comando                               | Início UTC   | Fim UTC      | Código / log |
| ------------------------------------- | ------------ | ------------ | ------------ |
| `npm.cmd run typecheck`               | 19:02:06.304 | 19:02:13.084 | 0 / 01.log   |
| `npm.cmd run lint`                    | 19:02:13.085 | 19:02:23.243 | 0 / 02.log   |
| `npm.cmd run format:check`            | 19:02:23.244 | 19:02:40.184 | 0 / 03.log   |
| `npm.cmd run build`                   | 19:02:40.185 | 19:02:51.831 | 0 / 04.log   |
| `npm.cmd test`                        | 19:02:51.832 | 19:06:20.944 | 0 / 05.log   |
| `npm.cmd run test:planilhas-catalogo` | 19:06:20.944 | 19:07:44.360 | 1 / 06.log   |

### Repetição e conclusão do complemento

Logs em `.cache/backup-auto-checks-2026-11-17T19-08-33-775Z`.

| Comando                                                                                                                                                                         | Início UTC   | Fim UTC      | Código / log |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------ | ------------ |
| `npm.cmd run test:planilhas-catalogo`                                                                                                                                           | 19:08:33.777 | 19:09:57.165 | 0 / 01.log   |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --development`                                                                              | 19:09:57.165 | 19:11:07.794 | 0 / 02.log   |
| `npm.cmd run test:ui`                                                                                                                                                           | 19:11:07.795 | 19:14:46.845 | 0 / 03.log   |
| `npm.cmd run pack`                                                                                                                                                              | 19:14:46.845 | 19:15:54.394 | 0 / 04.log   |
| `node scripts/verify-package.mjs`                                                                                                                                               | 19:15:54.395 | 19:15:54.687 | 0 / 05.log   |
| `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --package`                                                                                  | 19:15:54.687 | 19:16:56.932 | 0 / 06.log   |
| `C:/Users/guilh/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe scripts/verify-planilhas-catalogo.py --listas .cache/planilhas/listas-fixtures.json` | 19:16:56.932 | 19:16:58.463 | 0 / 07.log   |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/verify-planilhas-excel.ps1`                                                                                    | 19:16:58.464 | 19:17:03.704 | 1 / 08.log   |

A última chamada COM acima falhou ao fornecer todos os parâmetros opcionais como Missing via PowerShell. O harness passou à chamada mínima documentada, que usa xlNormalLoad por padrão no modelo de objetos; não foi ativado reparo e não houve mudança de produção. A falha e o log foram preservados.

### Excel e lint após ajustar o adaptador COM

Logs em `.cache/backup-auto-checks-2026-11-17T19-18-01-581Z`.

| Comando                                                                                      | Início UTC   | Fim UTC      | Código / log |
| -------------------------------------------------------------------------------------------- | ------------ | ------------ | ------------ |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/verify-planilhas-excel.ps1` | 19:18:01.583 | 19:18:07.571 | 0 / 01.log   |
| `node scripts/verify-planilhas-excel.cjs`                                                    | 19:18:07.573 | 19:18:09.228 | 0 / 02.log   |
| `npm.cmd run lint`                                                                           | 19:18:09.229 | 19:18:16.565 | 0 / 03.log   |
