# MENARSS — Manual operacional do emissor offline

Documento da Pré-5.2 D.3. Os comandos abaixo são procedimentos **manuais do proprietário**, posteriores à revisão da ferramenta. Nenhuma chave definitiva foi gerada nesta implementação. Não envie senha, cofre ou chave privada ao ChatGPT, ao cliente ou ao repositório.

## 1. Preparação e guarda dos segredos

Use um computador confiável e um terminal PowerShell interativo. A ferramenta exige Node.js compatível com o projeto e utiliza a implementação V1 compilada do repositório. Ela não pertence ao aplicativo dos clientes.

Escolha uma pasta local fora deste workspace, do OneDrive, de outros sincronizadores e de pastas temporárias. O comando recusa os locais conhecidos, links e junctions; não consegue descobrir todos os programas de sincronização instalados. Confira o local e suas permissões pessoalmente. Restrinja a ACL do Windows ao proprietário e proteja o dispositivo e as mídias de cópia.

Use uma senha exclusiva e longa, preferencialmente gerada por gerenciador de senhas. O mínimo implementado é 16 caracteres, com máximo de 256 bytes UTF-8. A entrada não aparece no terminal. Não há senha padrão, recuperação por senha mestre, argumento `--password`, variável de ambiente nem leitura de senha por pipe. Não registre a sessão com ferramentas que capturem teclas.

Os exemplos usam uma pasta no perfil local que deve estar fora dos sincronizadores. Os nomes de cliente e chave são exemplos públicos; substitua-os por seus identificadores. Execute os comandos no repositório:

```powershell
npm.cmd run build:electron
npm.cmd run issuer -- help
$cofreMenarss = Join-Path $env:USERPROFILE 'MENARSS-Emissor'
```

## 2. Gerar a chave real — somente após revisar a ferramenta

**Não execute este passo durante os testes comuns.** Ele cria material definitivo e solicita confirmação digitada e senha repetida:

```powershell
npm.cmd run issuer -- init --vault "$cofreMenarss" --key-id menarss-2026-a
npm.cmd run issuer -- public-info --vault "$cofreMenarss"
npm.cmd run issuer -- export-public --vault "$cofreMenarss" --output "$cofreMenarss\emissor-publico.json"
```

Anote o `keyId` e o fingerprint SHA-256 público em um registro separado. Confira-os antes de provisionar a distribuição. A chave Ed25519 em PKCS#8 e o histórico ficam dentro de `issuer-vault.json`, integralmente cifrado com AES-256-GCM e senha derivada por scrypt. Não há exportação da chave privada em claro. `emissor-publico.json` é público e contém prova de posse assinada, nunca a chave privada.

O cofre não é um arquivo PKCS#8 cifrado interoperável com OpenSSL: é um envelope autenticado versionado que contém PKCS#8 e o registro de emissões. Sua recuperação é feita pela própria ferramenta.

## 3. Fazer e recuperar cópias do cofre

Crie previamente uma pasta segura em mídia independente. Use um nome novo para cada cópia; a ferramenta não sobrescreve arquivos:

```powershell
npm.cmd run issuer -- backup --vault "$cofreMenarss" --output 'E:\MENARSS-Seguro\cofre-2026-12-03.json'
```

Guarde cópias cifradas em locais físicos separados e a senha em guarda independente. Atualize a cópia após emissões, reenvios e transferências. O aplicativo não copia o cofre para nuvem. A cópia contém chave e histórico, portanto continua sendo material secreto mesmo cifrada.

Para recuperar, feche todas as sessões do emissor, crie outra pasta segura e copie o backup cifrado para ela com o nome `issuer-vault.json`. Abra `public-info` e `history` com a senha e confira fingerprint e registros. `recover` reexporta licenças que ficaram pendentes. Não substitua um cofre ativo por uma cópia antiga: isso pode perder registros recentes. Preserve o original para investigação.

Sem senha ou sem cópia do cofre não existe recuperação criptográfica. Licenças já emitidas continuam verificáveis com a chave pública, mas novas emissões com a mesma chave exigem o cofre recuperado. Em caso de exposição, interrompa emissões, gere outra chave manualmente e publique uma versão com a política de confiança revisada.

## 4. Provisionar a distribuição comercial

Primeiro compile, depois provisione o manifesto público revisado e só então empacote:

```powershell
npm.cmd run build
npm.cmd run provision:license -- --public "$cofreMenarss\emissor-publico.json"
npm.cmd run pack:commercial
node scripts/verify-package.mjs --commercial
```

`pack:commercial` gera somente o diretório Windows x64, não um instalador. Ele deliberadamente não recompila: uma recompilação posterior ao provisionamento restaura o perfil de desenvolvimento e exige repetir o provisionamento. `npm.cmd run pack` é desenvolvimento, com aviso de versão não comercial, e não deve ser entregue como versão comercial.

Para rotação, use novos `keyId` e cofre. Provisione todos os emissores que devem continuar autorizados, repetindo `--public CAMINHO` no mesmo comando. Preserve as chaves públicas antigas enquanto as licenças correspondentes devam continuar aceitas. Removê-las de uma atualização invalida essas licenças nessa versão; instalações antigas offline não recebem a alteração.

O manifesto prova posse da chave, não a identidade comercial do dono. A revisão do fingerprint pelo operador do build é parte obrigatória da confiança. Não aceite manifestos enviados por clientes. O renderer e o arquivo de licença não cadastram emissores. Não use chaves de teste para provisionar produção.

## 5. Emitir a primeira licença

Peça ao cliente o código MEN1 completo em Configurações → Licença. Não peça dados comerciais, UUID SMBIOS bruto ou cópia do banco. Escolha um identificador comercial do cliente, com 1–64 caracteres ASCII: letras, números, ponto, hífen ou sublinhado; primeiro caractere alfanumérico.

```powershell
npm.cmd run issuer -- issue --vault "$cofreMenarss" --customer loja-001 --device 'MEN1-CODIGO-COMPLETO-DO-CLIENTE'
```

O código ilustrativo acima deve ser substituído pelo MEN1 verdadeiro, com checksum válido. A ferramenta valida os parâmetros antes de assinar, cria UUID v4 e data UTC automaticamente e pede confirmação. Opcionalmente há `--key-id`, `--license-id` UUID v4 e `--issued-at` UTC, validados pelo mesmo contrato. Evite datas manuais sem necessidade. `--notes` registra somente observações locais de suporte, até 500 caracteres; não entra na licença.

A saída informa o arquivo em `outbox\UUID.menarss-license`. Envie **somente esse arquivo** ao cliente por um canal escolhido pelo proprietário. O cliente usa Importar licença; não edita o JSON. Guarde o registro de emissão e faça nova cópia cifrada do cofre.

```powershell
npm.cmd run issuer -- history --vault "$cofreMenarss"
npm.cmd run issuer -- verify --file 'CAMINHO\UUID.menarss-license' --public "$cofreMenarss\emissor-publico.json" --device 'MEN1-COMPLETO'
```

`inspect` executa a mesma validação e mostra o resultado público. Não interpreta comandos nem carrega confiança da licença. Somente licenças permanentes são emitidas nesta versão.

## 6. Reenvio e transferência

Se o MEN1 continuar igual após reinstalação, reenvie a licença existente:

```powershell
npm.cmd run issuer -- resend --vault "$cofreMenarss" --license-id 'UUID-DA-LICENCA'
```

O reenvio utiliza exatamente os mesmos bytes e identificador, registrando o evento. Duplicação acidental para o mesmo cliente/dispositivo é recusada. Para computador novo ou MEN1 alterado, confira a solicitação e registre transferência explícita:

```powershell
npm.cmd run issuer -- transfer --vault "$cofreMenarss" --previous 'UUID-ANTERIOR' --customer loja-001 --device 'NOVO-MEN1-COMPLETO'
```

A nova licença referencia a anterior no histórico privado do proprietário, mantendo o formato V1 público. **Transferência offline não revoga imediatamente a licença antiga.** Estabeleça contratualmente a desativação da máquina anterior e registre o atendimento. Não prometa controle de simultaneidade sem servidor.

## 7. Falhas e suporte

| Situação                             | Procedimento                                                                                                                                                             |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Senha incorreta/integridade inválida | Verifique senha e cópia independente. Não recrie o cofre por cima.                                                                                                       |
| Exportação pendente após interrupção | `npm.cmd run issuer -- recover --vault "$cofreMenarss"`; retoma mesmos IDs/bytes.                                                                                        |
| Cofre modificado por outra sessão    | Feche a sessão e abra novamente; não force sobrescrita.                                                                                                                  |
| Lock abandonado                      | Feche outras sessões; `npm.cmd run issuer -- unlock --vault "$cofreMenarss"` só remove lock com processo comprovadamente encerrado. Lock inválido exige inspeção manual. |
| Arquivo de saída já existe           | Confira a assinatura/hash; não sobrescreva manualmente. Use reenvio/recuperação.                                                                                         |
| Dispositivo não identificado         | Oriente nova tentativa/suporte Windows. Banco e backups permanecem acessíveis.                                                                                           |
| Emissor desconhecido no cliente      | Confira versão, fingerprint e provisionamento da distribuição. Não adicione confiança pelo cliente.                                                                      |
| Chave perdida/exposta                | Preserve públicas para licenças legítimas, revise rotação e novas emissões; não há revogação universal offline.                                                          |

## 8. Homologação comercial obrigatória

Em perfil exclusivo, confira a versão comercial auditada: sem licença, tente cadastro/venda/compra/estoque/recebimento; devem retornar “É necessário ativar o MENARSS para utilizar esta funcionalidade.” Consultas e backup devem continuar funcionando. Copie MEN1, emita externamente e importe a primeira licença real. Confirme operação comercial, feche/reabra, crie/restaure backup e confira primeira reinicialização e licença preservada. Teste licença adulterada/de outro computador sem substituir a válida e os dois temas.

A auditoria deve indicar `commercial enforced`, emissores públicos legítimos e 112 canais classificados. Ela deve recusar perfil de desenvolvimento, teste ou ausência de provisionamento. Nenhum argumento, variável de ambiente ou configuração do cliente pode desligar a proteção comercial.

Somente após essas verificações, revisão da chave pública, executável isolado e aprovação explícita do proprietário poderá haver liberação comercial. Os ensaios automatizados desta D.3 usaram apenas confiança efêmera; não substituem essa homologação. Instalador e funcionalidades futuras permanecem fora do escopo.
