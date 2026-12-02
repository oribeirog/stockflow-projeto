# Pré-5.2 D.1 — Núcleo de Licenciamento Offline do MENARSS

## Diagnóstico anterior à implementação

Repositório limpo em `358e806` (`feat: finaliza redesign e identidade visual
MENARSS`), confirmado por status/diff/log. AGENTS.md e README lidos. Electron
inicializa caminhos oficiais antes da recuperação SQLite/fotografias e registra
IPC fechado, com preload tipado, sandbox e isolamento. O renderer não recebe
Node/filesystem. Os contratos compartilhados são independentes de Electron.

`preparePaths` fixa a raiz legada; `recovery/sets` alterna somente `data`/`images`.
O formato de backup lista explicitamente SQLite e objetos de fotografias, não
copia a raiz inteira. A política recorrente já possui persistência separada.
Portanto, a licença ficará em `root/licensing/license.menarss-license`, fora das
gerações e dos backups comerciais, sem migração/schema novo. Não reutilizar o
banco para ativação. ASAR inclui somente dist de produção/dependências e possui
auditoria própria; scripts/testes permanecem externos.

Decisão: núcleo puro de verificação Ed25519 nativo, adaptador Windows separado,
armazenamento de caminho fixo e serviço main sem IPC/UI nem bloqueio. Nenhuma
dependência nova. Emissores de produção ainda não provisionados: lista autorizada
vazia até D.3; não embutir chave de teste ou criar chave privada de produção.

Identificação: UUID SMBIOS por `Win32_ComputerSystemProduct.UUID`, obtido por
PowerShell/CIM local limitado e sem elevação solicitada. Não usar MAC/IP/nome/RAM.
MachineGuid identifica instalação do Windows, não hardware, e não foi escolhido
como fallback silencioso; arquivo aleatório copiável também não substitui uma
falha de leitura. Código público versionado por SHA-256 com domínio próprio e
checksum; nenhum UUID bruto em disco, renderer ou logs.

Fontes oficiais consultadas:

- [Node crypto](https://nodejs.org/api/crypto.html): Ed25519 usa algoritmo `null`.
- [Win32_ComputerSystemProduct](https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/win32-computersystemproduct): UUID do SMBIOS; zeros indicam ausência.
- [Get-CimInstance](https://learn.microsoft.com/en-us/powershell/module/cimcmdlets/get-ciminstance?view=powershell-5.1): consulta local do provedor Windows.

## Implementação e limites da D.1

- `shared/licensing.ts`: contratos internos tipados, sem alteração de DesktopApi.
- `core.ts`: parser, representação canônica e verificador Ed25519 nativo.
- `device-code.ts`: derivação/validação pura do código; sem filesystem/Electron.
- `device.ts`: adaptador Windows/CIM com comando fixo, sem shell interpolado,
  sem perfil PowerShell, janela oculta, limite de 4096 bytes e timeout de 6 s.
- `issuers.ts`: âncoras públicas autorizadas compiladas, inicialmente vazias.
- `storage.ts`: arquivo fixo, leitura limitada e publicação atômica.
- `index.ts`: serviço `OfflineLicensing` para o main, com identidade injetável
  nos testes e fábrica de produção fixa.

`electron/main/index.ts` constrói `offlineLicensing` depois dos caminhos oficiais.
A construção é inerte: não lê licença, não consulta WMI/CIM, não cria diretório e
não espera ativação. Nenhum canal IPC, método preload, rota ou componente Angular
foi criado. A verificação sensível existe no main para integração futura.
`status`, `inspect`, `installationCode` e `storeVerified` são infraestrutura
interna, não APIs privilegiadas oferecidas ao renderer. Não há função emissora.

## Contrato oficial — MENARSS-LICENSE V1

Extensão `.menarss-license`, arquivo UTF-8 sem BOM, até **8192 bytes**. Envelope
exatamente `{payload,signature}`, nessa ordem. O payload tem a seguinte ordem
normativa, sem campos adicionais ou ausentes:

| Campo                | Regra V1                                                                                       |
| -------------------- | ---------------------------------------------------------------------------------------------- |
| format               | literal `MENARSS-LICENSE`                                                                      |
| version              | inteiro literal `1`                                                                            |
| algorithm            | literal `Ed25519`                                                                              |
| keyId                | 1–64 caracteres ASCII: primeiro alfanumérico; demais alfanuméricos, ponto, hífen ou sublinhado |
| licenseId            | UUID v4 minúsculo, variante RFC                                                                |
| customerId           | identificador estável com a mesma regra ASCII de keyId; sem nome/documento pessoal             |
| deviceId             | código MEN1 de 85 caracteres, com checksum válido                                              |
| type                 | literal `permanent`                                                                            |
| issuedAt             | UTC `YYYY-MM-DDTHH:mm:ss.sssZ`, ano 2000–9999, data real e representação exata                 |
| expiresAt            | obrigatório e `null`                                                                           |
| signature (envelope) | 64 bytes Ed25519 em base64url, 86 caracteres, sem padding, representação exata                 |

`canonicalPayload` escreve os campos nessa ordem usando JSON compacto; o envelope
também tem ordem fixa e nenhuma quebra de linha final. O importador exige que a
recodificação do envelope inteiro seja **idêntica aos bytes recebidos**. Isso
rejeita chaves duplicadas, espaços extras, ordenação diferente, `1.0`/`1e0`, escapes
alternativos, BOM e outras representações equivalentes. Não usar pretty-print
nem editar o JSON manualmente. UTF-8 inválido é recusado antes da interpretação.

Bytes assinados:

```text
UTF8("MENARSS\0OFFLINE-LICENSE\0V1\0" + canonicalPayload(payload))
```

`\0` representa o byte NUL. É separação de domínio da aplicação, não Ed25519ph
nem contexto opcional Ed25519ctx. A verificação usa `crypto.verify(null, ...)`.
Todo o conteúdo decisório, inclusive algoritmo, versão, emissor, cliente, tipo e
dispositivo, está no payload assinado. A assinatura não pode ser transferida para
outro payload. Nenhum SQL, URL ou script contido no arquivo é executado.

V1 aceita **somente permanentes sem vencimento**. `issuedAt` é metadado validado,
não uma barreira de relógio/not-before; uma licença permanente não consulta a
data atual para expirar. Expiração/tipos futuros exigem contrato e testes novos;
nesta versão são recusados. Um relógio totalmente offline não comprova tempo real
nem impede retrocesso deliberado.

## Chaves e rotação

O verificador recebe um conjunto de chaves públicas SPKI DER base64 canônico.
Aceita apenas Ed25519 público de 44 bytes, recodificável exatamente, com `keyId`
único. Rejeita RSA, PEM privado, IDs repetidos e configurações inválidas. Copia
âncoras para um mapa privado; não utiliza chave recebida dentro da licença.

Produção usa exclusivamente `AUTHORIZED_LICENSE_ISSUERS`, compilado no main,
vazio na D.1. Não lê emissores do perfil, do ambiente ou do renderer. Isso permite
testar o mecanismo sem inventar uma chave de produção. Até a D.3 inserir uma
chave pública autorizada revisada, qualquer emissor retorna `UNKNOWN_ISSUER`.
Isso **não bloqueia o aplicativo** nesta etapa.

Rotação: adicionar novo `keyId`/SPKI em uma versão do app, manter as chaves
anteriores enquanto suas licenças devem continuar válidas e remover uma chave
somente sob política explícita. Uma instalação offline antiga não recebe revogação
remota. Testes geram pares temporários em memória; a chave privada não é escrita
em arquivo, log, ambiente, Angular, preload ou ASAR. Não foi criada ferramenta
de geração/emissão de produção. `.gitignore` inclui barreiras auxiliares para
nomes de segredos futuros, mas isso não substitui a guarda externa da D.3.

## Identificação, privacidade e reativação

Código público:

```text
digest = SHA256("MENARSS\0DEVICE-ID\0SMBIOS-UUID\0V1\0" + UUID normalizado)
base = "MEN1-" + digest hexadecimal maiúsculo em 8 grupos de 8
código = base + "-" + primeiros 8 hex de
         SHA256("MENARSS\0DEVICE-CODE-CHECK\0" + base)
```

O checksum detecta erros de cópia; não é assinatura nem segredo. O UUID bruto
nunca sai do adaptador para persistência, mensagens ou logs. Zeros, `FFFFFFFF`,
saída vazia, múltiplos UUIDs ou saída inválida são recusados; não há fallback
aleatório/MAC/IP que produza identidade diferente silenciosamente. Falha do CIM,
PowerShell bloqueado, timeout, sistema não Windows ou falta de permissão retorna
`DEVICE_UNAVAILABLE`, sem erro global de abertura segura.

| Mudança/cenário                         | Expectativa e limitação                                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Reiniciar/reabrir, atualizar aplicativo | Mesmo UUID produz exatamente o mesmo código; testado no runtime                                                          |
| Trocar RAM                              | Não faz parte do código; espera-se estabilidade do UUID, sem ensaio físico nesta etapa                                   |
| Trocar SSD/reinstalar Windows           | UUID do firmware normalmente permanece; arquivo de licença pode ser perdido e deve ser reenviado/importado na futura D.2 |
| Atualizar Windows                       | Não usa SID/MachineGuid; depende de o provedor/firmware manter o UUID                                                    |
| Trocar placa-mãe/firmware/VM            | UUID pode mudar; nova ativação pelo proprietário                                                                         |
| Clonar só o perfil para outro UUID      | Licença resulta em `DEVICE_MISMATCH`; testado                                                                            |
| Clonar VM/firmware com o mesmo UUID     | Pode reproduzir o código; não há prova perfeita de hardware físico                                                       |
| UUID genérico de fabricante             | Zeros/FF são recusados; outros UUIDs repetidos não podem ser comprovados únicos offline                                  |

Não armazenar UUID bruto nem acrescentar números de série/PII para tentar prometer
uma proteção impossível. O código é pseudônimo, não confidencial. Administrador,
usuário com controle total do perfil, firmware adulterado ou executável modificado
pode contornar uma política local. Não há atestação de hardware ou antitamper nesta
etapa. MachineGuid é vinculado à instalação do Windows e poderia mudar/repetir em
reinstalações/clones; foi avaliado e não escolhido como dependência adicional.

Após formatação: preservar a licença separadamente dos backups comerciais ou
solicitar reenvio ao proprietário; se o MEN1 permanecer igual, o mesmo arquivo
poderá ser validado pelo fluxo D.2. Se mudar, emitir nova licença na D.3. Não há
recuperação automática de arquivo perdido. Transferência offline não revoga
magicamente a cópia antiga; exige procedimento comercial e suporte futuro.

## Verificador e resultados

Retorno discriminado: `{ok:true, license}` com payload validado congelado, ou
`{ok:false, code}`. Códigos internos incluem `ABSENT`, `INVALID_FILE`, `TOO_LARGE`,
`NON_CANONICAL`, `UNSUPPORTED_FORMAT`, `UNSUPPORTED_VERSION`,
`UNSUPPORTED_ALGORITHM`, `UNKNOWN_ISSUER`, `INVALID_SIGNATURE`,
`INVALID_IDENTIFIER`, `INVALID_DATE`, `UNSUPPORTED_TYPE`, `DEVICE_MISMATCH`,
`DEVICE_UNAVAILABLE` e `STORAGE_ERROR`. Não há mensagens de interface nesta D.1.
Adulteração que preserve uma estrutura válida resulta em assinatura inválida;
estrutura/tipo indevido pode ser recusado antes da operação criptográfica.
Não se promete distinguir intenção maliciosa de corrupção acidental.

## Armazenamento e interrupções

Caminho fixo: `%LOCALAPPDATA%/MNR Software/MNR Perfumes/licensing/license.menarss-license`
em produção; a mesma subpasta da raiz isolada em testes. Não acompanha
`recovery/active.json` nem muda ao restaurar dados comerciais. O main é o único
responsável; não há parâmetro de caminho originado do renderer.

Leitura: verifica ancestrais/diretório/arquivo por `lstat`, rejeita links/junctions,
hardlinks, diretórios no lugar do arquivo e leituras acima de 8 KiB; compara
identidade de arquivo/handle e faz leitura limitada. Escrita: copia os bytes antes
do primeiro await, serializa operações na instância única do main, valida assinatura
e dispositivo antes de criar arquivos, usa staging exclusivo (`wx`), sincroniza o
arquivo, relê/confere os bytes e publica por rename atômico na mesma pasta. Uma
licença inválida nunca substitui a anterior. Arquivo regular corrompido pode ser
substituído por outra licença validada. Não remove dados comerciais.

Interrupção antes do rename deixa a licença anterior (ou ausência) ativa; staging
não é considerado licença. O teste encerra um processo precisamente antes dessa
publicação. Resíduos dessa interrupção ficam ignorados, sem limpeza indiscriminada;
uma gravação posterior funciona. Erros de publicação/permissão preservam o anterior
e retornam código sanitizado. Nenhum caminho/UUID bruto/stack é enviado ao renderer.

No Windows as permissões herdam a proteção do perfil; `mode` POSIX não é promessa
de ACL exclusiva. Não se promete resistência a corridas de filesystem provocadas
por um atacante com o mesmo usuário/controlador do processo. `fsync` do arquivo
precede rename; fsync de diretório não é universal no Windows, logo não se promete
durabilidade absoluta em perda de energia. Operações entre múltiplos executáveis
hostis não são suportadas; a aplicação já usa instância única.

## Segurança e dados comerciais

Sem migração, schema 6, backup format 1 e identidade técnica legada preservados.
Nenhum cálculo, estoque, venda, foto, parser de planilhas, auditoria ou política de
backup foi alterado. Arquivo assinado não equivale a criptografia de dados.
Licença ausente/adulterada não apaga nem limita operações nesta D.1. O serviço não
é acoplado a reconciliação, migração, recuperação ou filas comerciais.

`verify-package.mjs` exige os módulos compilados atualizados, ausência de scripts/
testes/cache no ASAR, nenhum arquivo de ativação embutido e lista de emissores
vazia. A auditoria adicional detecta material privado PEM, PKCS#8 DER e JWK em
arquivos reconhecidos do pacote e proíbe operações de emissão nos módulos cliente.
O próprio detector é testado com chaves efêmeras e não entra na distribuição.
É uma auditoria de artefatos conhecidos, não garantia contra segredo deliberadamente
ofuscado em um binário adulterado. Não existe chave privada de produção nesta etapa.

## Testes e evidências

O recorte `npm.cmd run test:licenciamento` possui 29 testes reais: pares Ed25519,
assinaturas válidas/adulteradas, alterações de cliente/dispositivo/tipo, truncamento,
campos ausentes/extras, versão/algoritmo/emissor indevidos, IDs/datas, bytes excessivos,
UTF-8, canonicalidade/duplicatas, outro emissor/computador, permanência, rotação,
falha de identificação, persistência/reabertura, concorrência, falha de publicação,
processo interrompido, links, recuperação de corrupção, permissão negada, exclusão
do backup e detecção de segredos no pacote. Usa apenas raízes `.local-data/test`
e chaves em memória. A suíte geral inclui esse recorte automaticamente.

O harness externo `--licenciamento` chama o núcleo **dentro do main Electron**,
usa o identificador Windows real, assina apenas no processo externo de teste e
cria um serviço isolado com chave pública efêmera. A âncora de produção permanece
vazia e recusa esse emissor. Verifica que o aplicativo continua operacional,
tema padrão permanece Claro, nenhum método de licença aparece no renderer,
licença não entra no backup, primeira reinicialização automática e segunda abertura
mantêm o arquivo/código. Também executa verificação nativa da identidade/ícones
MENARSS por `--menarss`. Não há flags de teste adicionadas ao cliente distribuído.

Resultados reais de 02/12/2026:

| Verificação                                                    | Resultado                                                                                                         |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `npm.cmd run test:licenciamento`                               | 29 aprovados, sem falhas/ignorados; repetido após ajuste do auditor                                               |
| `npm.cmd test`                                                 | 295 aprovados, 0 falhas/cancelados/ignorados; cadastros HTTP/mnr e smoke desktop aprovados                        |
| Build de produção                                              | Aprovado pela suíte geral e repetido no pack                                                                      |
| Electron local `--licenciamento --menarss --backup-automatico` | Aprovado: núcleo dentro do main, código real, backup/restauração/reaberturas                                      |
| HTTP, mesmas opções e `--development`                          | Aprovado                                                                                                          |
| Windows x64 ASAR, mesmas opções e `--package`                  | Aprovado                                                                                                          |
| `npm.cmd run pack`                                             | Aprovado; executável MENARSS e ASAR, sem instalador                                                               |
| `node scripts/verify-package.mjs`                              | Aprovado: 11.675 entradas auditadas, 56 bundles renderer, módulos atualizados e sem material privado identificado |

`npm.cmd run typecheck`, `npm.cmd run lint` e `npm.cmd run format:check`
também concluíram com código zero. Os resultados estão nos logs consolidados
abaixo. Nenhuma asserção comercial foi removida nem reduzida.

Ambiente real: Windows 10 x64 build 19045, Electron 43.8.6 e Node CLI 26.13.0.
O token corrente não estava elevado (`IsInRole(Administrator) = False`); a consulta
CIM funcionou nos três modos sem solicitar elevação. Não foi realizado ensaio
separado em Windows 11 nem troca física de RAM/SSD/placa-mãe/formatação.
O hash do código público foi idêntico nos três runtimes, sem guardar UUID bruto.
O campo `identityMs` dos registros mede a sonda composta (consultas e persistência
do ensaio), não é benchmark de uma consulta CIM isolada.

Cada ciclo real validou 13 consultas gerenciais e 16 arquivos XLSX/PDF com leitor
independente, além dos estados A/B, proteção pré-restauração, primeira abertura
automática, reabertura manual e nova operação após restauração. A licença local
foi conferida por hash antes/depois. Backups schema 6 foram usados nesses ciclos;
compatibilidade/recuperação de fixtures legítimas schema 5 também permanece coberta
pelos testes gerais existentes. Não se declara ensaio novo de schema 5 em cada
um dos três runtimes nesta D.1. A preferência de tema não foi alterada; a suíte
geral cobre os dois temas e o runtime confirmou o padrão Claro. O teste nativo
MENARSS conferiu nome/ícones e caminhos reais, inclusive no executável.

Problemas encontrados e corrigidos **no harness externo**, preservados nos logs:

1. A avaliação síncrona do inspector retornava Promise, não o resultado assíncrono;
   foi criada espera controlada por sonda externa, sem hook de produção.
2. A sonda final estava após o fechamento do processo; foi movida para antes do
   encerramento da terceira abertura. As verificações de reabertura foram mantidas.
3. O extrator ASAR no Windows exigia normalização nativa dos caminhos; o auditor
   passou a normalizar os nomes antes de extrair, sem ignorar arquivos ou chaves.

Essas tentativas falharam e **não foram contadas como aprovação**. As etapas
afetadas foram repetidas até conclusão com código zero. Nenhum defeito de regra
comercial foi corrigido ou introduzido para acomodar o licenciamento.

Evidências locais:

- `.cache/licensing/validation-summary.json`: comandos, códigos, runtimes e tentativas anteriores.
- `.cache/licensing/preservation.json`: hashes dos arquivos protegidos iguais ao HEAD.
- `.cache/licensing/runtime-{local,http,package}.json`: dispositivo público anonimizado por hash, licença preservada e exclusão do backup.
- `.cache/licensing-checks-2026-12-02T18-09-47-804Z`: testes específicos/gerais e primeira tentativa do harness.
- `.cache/licensing-checks-2026-12-02T18-41-54-272Z`: local, HTTP e pack aprovados; primeira tentativa do auditor.
- `.cache/licensing-checks-2026-12-02T18-45-24-075Z`: auditor, ASAR e verificações finais.

O Git continua no commit inicial `358e806`. Interface, preload, IPC, contratos
comerciais, infraestrutura, migrações e backup foram comparados com o HEAD sem
alterações. Não houve commit, push, reset, descarte ou acesso experimental ao banco
habitual. As evidências em `.cache` são locais e não entram no ASAR/Git.

## Arquivos e próximas etapas

Criados: `shared/licensing.ts`, os seis módulos em
`electron/services/licensing/`, `tests/licensing.test.cjs`,
`scripts/license-package-audit.mjs`, `scripts/licensing-scenario.mjs` e este relatório.
Alterados: `electron/main/index.ts` (fábrica inerte), `scripts/verify-package.mjs`,
`scripts/backup-restauracao-smoke.mjs` (harness externo), `package.json` (script),
`.gitignore` (proteção auxiliar), `README.md`. Nenhuma dependência adicionada.

D.2 ainda precisa definir UI de ativação, diálogo de importação com autorização de
caminho no main, IPC fechado, mensagens amigáveis e política de acesso/recuperação.
Deve preservar backup/recuperação disponíveis sem violar integridade. Nada disso
foi antecipado. D.3 ainda precisa guardar chave privada fora do cliente/repositório,
provisionar somente a pública, emitir bytes oficiais, registrar clientes/licenças
e definir suporte/transferência/reenvio. Não há emissor definitivo nem ativação
comercial ponta a ponta. Instalador não foi desenvolvido.

## Checklist do proprietário

1. Confirmar `git status --short`; não fazer commit antes de validar esta D.1.
2. Executar `npm.cmd run test:licenciamento`; não gerar chave real no repositório.
3. Executar `npm.cmd test` e `npm.cmd run typecheck`, `lint`, `format:check`.
4. Fechar/reiniciar `npm.cmd run dev` após alterações do main. A interface e o uso
   comercial devem permanecer iguais; não deve surgir tela/bloqueio de licença.
5. Para ensaio integral isolado:
   `node scripts/backup-restauracao-smoke.mjs --licenciamento --menarss --backup-automatico`.
   Acrescentar `--development` para HTTP ou `--package` após `npm.cmd run pack`.
   O harness cria e usa apenas seu próprio perfil de teste.
6. Conferir `.cache/licensing/runtime-{local,http,package}.json` e logs finais.
   Não publicar esses registros desnecessariamente, embora não contenham UUID bruto.
7. Executar `node scripts/verify-package.mjs`; conferir executável MENARSS e ícones.
8. Não testar corrupção, restauração ou cópia de licença sobre os dados habituais.
   Não confundir a chave efêmera de teste com uma licença de produção.
9. Validar a arquitetura/limitações antes de autorizar D.2. D.3 e instalador exigem
   autorização separada. Sem commit/push nesta execução.
