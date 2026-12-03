# Pré-5.2 D.3 — Licenciamento Comercial Offline do MENARSS

Data: 03/12/2026. Implementação técnica com emissores efêmeros, sem geração da chave definitiva. **A distribuição comercial permanece bloqueada até o provisionamento e a homologação pelo proprietário.** Não houve commit, push, reset, descarte ou criação de instalador.

## 1. Diagnóstico e estado inicial

HEAD inicial `8f4cb8d` — `feat: implementa interface de ativacao offline MENARSS`, confirmando a D.2 commitada. A árvore estava limpa. Foram examinados AGENTS.md, README, relatórios D.1/D.2, contrato V1, verificador, armazenamento, identificação Windows, controller, preload, registradores, recuperação, backup recorrente, testes e empacotamento.

A D.2 tinha três canais de ativação e inventário explícito de 112 canais, mas a política era somente preparação e não interceptava os registradores. A confiança de produção estava vazia. A licença já estava fora do banco e dos arquivos `.mnrbackup`; não era necessário alterar schema, migrações ou formatos.

## 2. Arquitetura implementada

| Parte                     | Implementação                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------ |
| Emissor externo           | `owner-tools/licensing/{cli,vault,public}.cjs`, somente no ambiente do proprietário                    |
| Contrato assinado         | Reutiliza `canonicalEnvelope`, `licenseSigningBytes` e `LicenseVerifier` da D.1 compilada              |
| Segredos e histórico      | Cofre autenticado/cifrado, separado do cliente e do SQLite                                             |
| Confiança de distribuição | Constantes compiladas em `build-profile.js`, provisionadas somente no build                            |
| Autorização               | `LicenseAuthority` + `licensedRegistrar` no processo principal                                         |
| Identificação             | Leitor SMBIOS da D.1, cache controlado somente da identidade                                           |
| Interface                 | Aviso de versão não comercial ou ativação necessária, link para Licença, estados decididos no main     |
| Auditoria                 | Perfil, provas públicas, canais, material privado, emissor ausente e igualdade dos módulos empacotados |

Não foi adicionada dependência. Angular não recebeu criptografia, filesystem, SQLite ou APIs genéricas de leitura. Permanecem sandbox, contextIsolation, CSP, validações de remetente e APIs tipadas do preload.

## 3. Formato oficial e criptografia

O `MENARSS-LICENSE V1` não mudou. Envelope com `payload` e `signature`; payload em ordem normativa: `format`, `version`, `algorithm`, `keyId`, `licenseId`, `customerId`, `deviceId`, `type`, `issuedAt`, `expiresAt`. Tipo `permanent`, vencimento `null`, Ed25519, assinatura Base64url canônica, UUID v4 e data UTC estritos. Limite de 8.192 bytes, JSON e UTF-8 estritos, serialização canônica sem campos extras ou representações alternativas.

Os bytes assinados continuam sendo `MENARSS\0OFFLINE-LICENSE\0V1\0` seguidos do payload canônico. O emissor importa a implementação oficial, não mantém outro serializador parecido. Antes de assinar, submete os parâmetros ao mesmo verificador estrutural. MEN1 continua validado com versão e checksum, sem exposição de UUID SMBIOS bruto.

Foi utilizado somente `node:crypto`, conforme a [documentação oficial](https://nodejs.org/api/crypto.html): Ed25519 para licenças e prova de posse pública; AES-256-GCM para cofre, com scrypt N=32768, r=8, p=1, sal de 16 bytes, chave de 32 bytes, IV novo de 12 bytes e tag de 16 bytes. Metadados criptográficos são autenticados como AAD. O limite do cofre é 64 MiB, verificado antes de publicar.

## 4. Emissor e proteção da chave privada

Comandos: `init`, `public-info`, `export-public`, `issue`, `inspect`, `verify`, `history`, `resend`, `transfer`, `recover`, `unlock`, `backup`. A lógica do cofre não depende da CLI, permitindo uma interface administrativa futura sem duplicar emissão.

`init` é um procedimento manual interativo: exige local absoluto seguro, confirmação digitada e senha repetida. Recusa workspace, temporários, diretórios conhecidos de sincronização e ancestrais com links/junctions. Não aceita senha em argumento, ambiente ou pipe. A chave Ed25519 é PKCS#8 dentro do envelope cifrado, junto com revisão e histórico. Não há exportação privada em claro. O mínimo da senha é 16 caracteres; não existe senha mestre ou padrão.

Arquivos usam criação exclusiva, validações de arquivo regular/link e gravação temporária sincronizada seguida de publicação. O cofre usa revisão e lock exclusivo para impedir sobrescrita por sessões obsoletas. `unlock` só remove lock cujo processo esteja comprovadamente encerrado. Falha ou PID incerto exige intervenção, nunca remoção automática arriscada. As permissões POSIX solicitadas não substituem ACL do Windows: o proprietário deve proteger pasta e mídia.

Buffers sensíveis são zerados quando possível, mas não se promete eliminação absoluta de cópias no heap JavaScript, objetos nativos, swap, dumps ou memória de um computador comprometido. O diretório seguro é uma defesa operacional; não detecta todo sincronizador ou malware.

**Nenhuma chave privada definitiva foi gerada ou solicitada nesta execução.** Os testes geraram somente chaves efêmeras com propósito `isolated-test`, em perfis ignorados pelo Git; cofres de teste cifrados nunca entram no pacote. `.gitignore` também protege os nomes oficiais de cofre e lock. Isso é proteção adicional, não autorização para guardar segredos no repositório.

## 5. Registro administrativo e consistência

O histórico cifrado registra cliente, MEN1, licença, emissão UTC, tipo, emissor, hash/bytes da licença, estado de exportação, reenvios, vínculo de transferência e observações de suporte. Nenhuma dessas observações entra no payload do cliente. IDs e notas são validados e saídas não são sobrescritas.

Protocolo: registrar `pending-export` no cofre → publicar arquivo exclusivo no outbox → registrar `exported`. Uma interrupção pode deixar pendência honesta, recuperável com o mesmo ID e bytes, nunca uma emissão falsamente concluída. Falha antes do primeiro commit não publica a licença. `recover` confere o hash de saída existente; divergência não é sobrescrita. Cópia cifrada inclui chave e histórico para recuperação consistente.

Mesmo cliente/dispositivo duplicado é recusado; `resend` reexporta os bytes originais, sem nova licença. Transferência exige licença anterior do mesmo cliente e dispositivo diferente. Ela emite nova licença e registra o vínculo no histórico do proprietário. **A licença antiga continua criptograficamente válida offline.** Revogação imediata, controle universal de simultaneidade e resistência a executável adulterado não são prometidos.

## 6. Provisionamento e separação dos builds

| Perfil compilado | Confiança                                         | Política      | Uso                                             |
| ---------------- | ------------------------------------------------- | ------------- | ----------------------------------------------- |
| `development`    | Vazia                                             | `preparation` | Desenvolvimento identificado como não comercial |
| `isolated-test`  | Provas efêmeras de teste                          | `enforced`    | Ensaios isolados, nunca distribuição comercial  |
| `commercial`     | Manifestos públicos revisados, propósito produção | `enforced`    | Somente após ação manual do proprietário        |

Não há seleção desses modos por variável de ambiente, argumento do cliente, renderer ou configuração local. O tipo compilado determina a obrigatoriedade no main. O CLI de build recebe manifestos públicos, valida chave Ed25519, ID único, propósito e prova de posse; grava somente constantes congeladas no módulo compilado. O cliente não lê esse manifesto externo em runtime e não aceita confiança da licença importada.

A prova de posse é `MENARSS-ISSUER-PUBLIC-1`, com domínio próprio, chave pública SPKI e assinatura. Ela evita corrupção e inconsistência; não prova sozinha que uma chave aleatória é do proprietário. Conferência independente do fingerprint e revisão da procedência pelo operador do build são indispensáveis. Propósito e nomes conhecidos de teste são recusados no comercial, mas não há detecção matemática universal de que uma chave foi criada para teste.

`npm.cmd run build` gera desenvolvimento. Após esse build, `npm.cmd run provision:license -- --public ARQUIVO` prepara confiança comercial. `npm.cmd run pack:commercial` não recompila, exige perfil comercial válido e gera apenas diretório Windows x64. Recompilar depois do provisionamento restaura desenvolvimento; a tentativa comercial passa a falhar até novo provisionamento. Rotação usa novos IDs e mantém as públicas anteriores explicitamente autorizadas.

**Produção segue sem emissor legítimo provisionado.** Empacotamento comercial sem essa ação deve falhar. O ASAR de desenvolvimento não é um pacote comercial liberável. A ferramenta de emissão e o histórico não são incluídos em nenhum ASAR do cliente.

## 7. Interceptação real e cobertura

O registrador seguro autentica janela, frame e URL antes da política, que precede o handler e seu efeito comercial. Handlers preservam aridade, validação, serviços e transações. Foram integrados o registrador principal, o de backup, o de licenciamento e o de backup recorrente; o principal encaminha os registradores cadastrais/comerciais/fotografias/planilhas/exportações pelo mesmo caminho. Nenhuma escrita comercial depende apenas de botão oculto.

| Classe           | Canais | Sem licença no perfil obrigatório |
| ---------------- | -----: | --------------------------------- |
| commercial-write |     31 | Negado                            |
| query            |     59 | Permitido                         |
| recovery         |     12 | Permitido                         |
| export-recovery  |      4 | Permitido                         |
| activation       |      3 | Permitido                         |
| support          |      3 | Permitido                         |
| Não classificado |      — | Negado                            |

Cadastros, rascunhos/confirmações/descarte, entradas/saídas/ajustes, recebimentos/pagamentos, correções/estornos, seleção/importação de fotografia e confirmação de planilha estão entre as escritas protegidas. Revisões somente leitura continuam disponíveis, mas confirmar seus resultados exige nova autorização. Foto existente e recuperação continuam acessíveis. O inventário oficial completo permanece em `access-policy.ts`.

A auditoria compara o inventário com os contratos compilados dos 112 canais e verifica os contratos efetivamente empacotados. Recusa registradores que voltem a usar `ipcMain.handle` diretamente. Essa análise estática é acompanhada de testes de handlers reais e chamadas via preload, não é uma prova formal contra uma alteração maliciosa futura do código.

Rotinas de inicialização, migração oficial, reconciliação de integridade, limpeza coordenada de fotografias e backup automático/recuperação não constituem novas operações comerciais e permanecem disponíveis. Não foi encontrado outro produtor automático de vendas/compras/recebimentos fora dos handlers. O DataGate e os locks oficiais são reutilizados; nenhum snapshot paralelo foi criado.

## 8. Cache, concorrência e falhas

Somente a identidade SMBIOS é cacheada: sucesso por 60 segundos, falha por 1 segundo, relógio monotônico. Leituras simultâneas são agrupadas. Focus, resume e importação invalidam o cache; uma consulta antiga em andamento não repopula uma geração invalidada.

Não há cache de licença autorizadora: cada escrita protegida relê o arquivo limitado e verifica sua assinatura antes do dispatch. Escritas e importações serializam na autoridade. A importação aguarda a escrita iniciada e invalida identidade antes/depois; escrita posterior revalida o estado. Uma transação já autorizada termina normalmente, sem cancelamento arbitrário no meio de alterações comerciais. Backup/restauração continuam coordenados pelo mecanismo oficial.

Uma alteração externa após a autorização é uma limitação de confiança local: não se promete proteção contra administrador que manipule processo, executável ou filesystem. As garantias testadas são de autorização no ponto de entrada, revalidação entre operações e coordenação de mudanças feitas pelo próprio aplicativo.

Falha de identificação, leitura, assinatura, emissor ou ausência de licença resulta em `LICENSE_REQUIRED`, com mensagem “É necessário ativar o MENARSS para utilizar esta funcionalidade.” O shell oferece acesso à Licença, sem stack trace ou informação privada. A importação inválida não substitui licença válida. Dados continuam preservados e recuperáveis.

## 9. Interface e dados preservados

O aviso distingue desenvolvimento, ensaio e ativação necessária. Configurações → Licença apresenta a política efetiva decidida pelo main; importar uma válida atualiza o aviso. O evento main→preload é somente notificação sem argumento privilegiado ou novo comando. Os três canais da D.2 continuam sendo a única API de ativação.

Identidade MENARSS, ícones, temas e preferência `mnr-gestao.theme.v1` preservados. SQLite/schema 6, migrações, SQL comercial, serviços financeiros, custos, estoque, fotos, contratos de catálogo e `.mnrbackup` não foram alterados. A licença fica no local legado independente do banco e fora de snapshots comerciais. Restaurar não redefine confiança nem transfere ativação a outro computador.

## 10. Testes e evidências

Resultados e comandos executados estão no índice local `.cache/licensing-d3/index.html` e em `validation-summary.json`. Logs da bateria principal: `.cache/licensing-checks-2026-12-03T12-53-56-451Z/results.json`. Repetições finais têm registro próprio no índice.

| Verificação                                    | Resultado                                                                        |
| ---------------------------------------------- | -------------------------------------------------------------------------------- |
| `npm.cmd test`                                 | 312 testes Node aprovados, cadastro Angular HTTP/local e smoke desktop aprovados |
| `npm.cmd run test:licenciamento`               | 46 testes aprovados, incluindo 10 grupos D.3                                     |
| `typecheck`, `lint`, `format:check`, `build`   | Aprovados; ver registros finais para última execução                             |
| `npm.cmd run pack`                             | Diretório Windows x64 de desenvolvimento gerado                                  |
| `verify-package` desenvolvimento/isolated-test | Perfis, 112 canais, contratos e ausência de material privado/emissor auditados   |
| Pacote comercial sem chave pública real        | Rejeição esperada; não é liberação comercial                                     |
| Electron local, HTTP e Windows ASAR            | Emissor externo efêmero, política obrigatória real, sem substituir handlers IPC  |

Os grupos D.3 cobrem cifragem/senha errada/acesso à chave, assinatura e V1, cliente/dispositivo/emissor incorretos, adulteração, duplicação/reenvio/transferência, histórico e backup do cofre, falhas de gravação/pendência, sessões obsoletas, perfis inseguros, CLI recusando senha em argv, cache e invalidação, 112 decisões, handlers reais sem efeito no SQLite e fila concorrente/importação. A regressão geral também aprovou o backup schema-5, o staging oficial para schema 6 e os casos de falha/idempotência da migração 0006. A D.1/D.2 mantém seus casos de UTF-8, tamanho, campos, assinatura, seleção/cancelamento, identificação, armazenamento e importação inválida.

O ensaio D.3 tenta todas as 31 escritas comerciais pelo preload sem licença, compara snapshot comercial, consulta dados, cria e lê backup sem ativação, copia MEN1 real, emite fora do cliente, importa pelo seletor nativo controlado pelo harness, rejeita outra máquina/adulteração, detecta adulteração no disco após estado válido, recupera a licença válida e confirma venda real após ativação. Reabertura e primeira reinicialização automática após restauração preservam o hash da licença. Backup comercial não contém licença.

O harness oficial também verifica o ciclo de backup/restauração, reaberturas, 13 métodos gerenciais e 16 arquivos Excel/PDF por ambiente. As fixtures e bancos são isolados. Não houve corrupção experimental do banco habitual. O sistema real foi aberto em Windows x64 disponível neste computador; não se declara teste físico em outro computador ou homologação separada de Windows 11.

Capturas reais em `.cache/licensing-d3/{local,http,package}/`: `sem-licenca-bloqueio.png`, `ativado-light.png`, `ativado-dark.png` e `venda-confirmada-autorizada.png`. Os screenshots documentam a interface com confiança efêmera claramente identificada, não ativação comercial. A inspeção visual nesta etapa é localizada em licença/aviso/temas; não houve novo redesign global.

## 11. Auditoria de pacote

São recusados perfil incompatível, comercial sem emissor, política desabilitada, manifesto com propósito de teste, módulos divergentes, arquivo pré-ativado, ferramenta do proprietário e material privado PEM/PKCS#8 DER/JWK nos formatos inspecionados. O auditor interpreta o perfil como dados/estrutura conhecida; não executa JavaScript extraído do ASAR nem mesmo em VM. A cobertura de canais e o inventário do preload são verificados separadamente.

O objetivo não é declarar um scanner universal de segredos codificados/ofuscados: a defesa inclui origem controlada, allowlist de empacotamento, código do cliente sem emissão e testes. Não há toggle de ambiente/argv/configuração no módulo de perfil. O build comercial efetivo e sua auditoria positiva aguardam a pública legítima do proprietário; somente o perfil isolado obrigatório foi executado nesta etapa.

## 12. Arquivos criados e modificados

Criados: `owner-tools/licensing/cli.cjs`, `vault.cjs`, `public.cjs`; `electron/services/licensing/authority.ts`, `build-profile.ts`; `electron/ipc/licensed-registrar.ts`; `scripts/license-build-profile.mjs`, `licensing-commercial-scenario.mjs`; `src/app/shared/ui/license-notice.ts`; `tests/licensing-commercial.test.cjs`; este relatório e `manual-emissor-offline-menarss.md`.

Modificados: `.gitignore`, `README.md`, `package.json`; `electron/main/index.ts`, `preload/index.ts`, `ipc/index.ts`, `ipc/backup.ts`; `electron/services/licensing/access-policy.ts`, `controller.ts`, `issuers.ts`; `shared/contracts.ts`, `licensing-ipc.ts`; shell HTML/TS e página Licença HTML/TS; `scripts/package.mjs`, `verify-package.mjs`, `license-package-audit.mjs`, `backup-restauracao-smoke.mjs`. Nenhum lockfile ou dependência alterado. Evidências ignoradas em `.cache`, perfis isolados em `.local-data/test`, pacotes em `release`.

## 13. Limitações e ações manuais restantes

Fechamento das evidências: `validation-summary.json` confirmou 96 arquivos preservados byte a byte contra o HEAD inicial, incluindo núcleo V1, infraestrutura/migrações, serviços comerciais, armazenamento/backup e ativos selecionados. As três execuções finais têm 31 negações comerciais sem mutação, backup válido sem licença e venda confirmada após ativação. As quatro rejeições esperadas foram: empacotar comercial sem provisionamento, provisionar sem manifesto público, auditar ASAR de desenvolvimento como comercial e auditar ASAR de ensaio como comercial. Todas retornaram erro conforme esperado.

Repetição final de testes/código/pack e ASAR: `.cache/licensing-checks-2026-12-03T13-11-29-818Z/results.json`. Repetição local/HTTP/ASAR ampliada: `.cache/licensing-checks-2026-12-03T13-07-05-083Z/results.json`. A CLI `help` também foi executada com sucesso, sem gerar chave. A entrada interativa da senha real, ACL e guarda física continuam sujeitas à verificação manual do proprietário.

1. Revisar ferramenta e procedimento; gerar chave real manualmente fora de locais sincronizados.
2. Guardar senha e cópias cifradas independentes; registrar fingerprint.
3. Provisionar somente a pública legítima e manter chaves antigas durante rotação quando necessário.
4. Emitir/importar primeira licença real; testar operações, reabertura e recuperação no executável comercial isolado.
5. Auditar `commercial enforced`, ícones/nome e ausência de segredo; obter aprovação explícita antes de liberar.

Identidade SMBIOS pode mudar após alterações de firmware/placa/reinstalação e pode ser clonada em certas máquinas/VMs. RAM/IP/MAC não são usados como raiz. Transferência exige suporte e não revoga máquinas permanentemente offline. Relógio local não é fonte anticópia; licença permanente não expira. Cofre cifrado não protege contra captura de senha ou processo comprometido. Nenhum servidor ou proteção absoluta foi prometido.

## 14. Novos canais e auditoria futura

Para qualquer funcionalidade posterior: definir contrato tipado, classificar explicitamente o canal em `LICENSE_OPERATION_CLASSES`, registrar pelo caminho seguro, testar remetente e payload, testar sem/com licença e preservar invariantes comerciais. Canal novo não classificado é negado no obrigatório e faz a auditoria de cobertura falhar. Não deduzir permissão somente pelo nome. Revisão/consulta não pode executar escrita oculta; impressão futura não pode criar/liquidar/corrigir venda por caminho alternativo.

Filtros/ordenação, nascimento, scanner/código de barras e comprovantes térmicos não foram implementados. Nova auditoria antes do instalador continua necessária.

## 15. Checklist de validação do proprietário

1. Conferir Git e ler o [manual do emissor](manual-emissor-offline-menarss.md); não gerar segredo dentro do projeto.
2. Executar `npm.cmd run test:licenciamento`, `npm.cmd test`, `typecheck`, `lint`, `format:check`, `build`.
3. Ensaiar perfil isolado: `node scripts/backup-restauracao-smoke.mjs --licenciamento-comercial --menarss`; repetir com `--development` e `--package`. Os testes compilam confiança temporária apenas no artefato isolado e restauram o perfil anterior no finally.
4. Abrir o índice de capturas, conferir temas, aviso não comercial, MEN1 copiado e importação. Não utilizar banco habitual.
5. Conferir bloqueio das escritas, consultas/backup liberados, venda após ativação, reabertura e primeira reinicialização da restauração.
6. Conferir `npm.cmd run pack` e `node scripts/verify-package.mjs`; isso valida desenvolvimento, não libera comercial.
7. Confirmar que `npm.cmd run pack:commercial` falha sem provisionamento legítimo.
8. Após revisão, executar pessoalmente geração/provisionamento/homologação descritos no manual. Não compartilhar cofre/senha com o cliente.
9. Aprovar explicitamente a distribuição somente depois do teste com emissor real. Não houve commit/push e não se iniciou instalador.
