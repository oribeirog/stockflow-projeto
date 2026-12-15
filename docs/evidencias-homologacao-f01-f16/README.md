# Kit de homologação humana F01–F16

Destino informado: **outro notebook do cliente**. Nenhum teste físico foi
executado nesta preparação. O kit é **development/preparation**, sem instalação,
sem confiança comercial legítima provisionada e sem autorização de distribuição.
F02 está BLOQUEADO; os outros 15 casos continuam PENDENTES.

## Copiar sem levar dados

Copiar a pasta inteira `release/homologacao-f01-f16-20261215` para uma pasta local
estável do notebook, fora da pasta comercial e sem links/junctions. O kit tem
aproximadamente 460 MiB. Deve conter:

- `win-unpacked/` completo, com o aplicativo aprovado e suas bibliotecas.
- `manifesto-aplicativo.json` e `Iniciar-Homologacao.ps1`.
- `ROTEIRO-F01-F16.md` e `LEIA-ME.md`.
- `amostras/foto-sintetica.png`, quadrado azul sem dados pessoais/EXIF.

**Sessao-F01-F16 deve estar ausente antes da primeira preparação no destino.**
Não copiar o repositório, cofre/emissor, .cache, arquivos de licença, bancos,
backups reais ou perfis já preenchidos. Não copiar só o EXE. Não usar o atalho
habitual nem iniciar pelo duplo clique no MENARSS.exe.

O ASAR esperado é:
`ee2af9841fd85e7e5489f70e261a992d8a5f1d61b2b1e27a173cc29739e048d3`.
O iniciador verifica também o manifesto fixado e os 190 arquivos do aplicativo,
inclusive EXE/bibliotecas nativas. Se qualquer verificação falhar, preservar a
cópia e informar o erro; não editar hashes ou apagar arquivos para forçar aprovação.

## Antes do aplicativo — comandos do proprietário

Abrir PowerShell normal **na pasta do kit copiado**, sem administrador. Não
alterar ExecutionPolicy global, antivírus, sincronização ou segurança do Electron.
Se o Windows bloquear o script, registrar o bloqueio; não usar Bypass nesta preparação.

Primeiro, somente verificar (não abre aplicativo ou cria perfil):

```powershell
.\Iniciar-Homologacao.ps1 -Modo Verificar
```

Ler no notebook a resolução nativa e a escala em Configurações de Exibição.
Registrar leitor/impressora/driver/porta/bobina que estiverem realmente disponíveis.
Em seguida preencher valores reais, sem assumir o perfil deste computador:

```powershell
$apelidoHF = Read-Host 'Apelido do notebook, sem numero de serie'
$resolucaoHF = Read-Host 'Resolucao nativa lida no Windows, formato LARGURAxALTURA'
$escalaHF = [int](Read-Host 'Escala Windows real, somente o numero percentual')
.\Iniciar-Homologacao.ps1 -Modo Preparar -ApelidoEquipamento $apelidoHF -ResolucaoNativa $resolucaoHF -EscalaWindows $escalaHF -ZoomInformado 100
```

Preparar cria somente diretórios vazios e registro local de ambiente; não abre
MENARSS, não cria cadastros, não gera licença, backup ou impressão. Registra
Windows/build/modelo/RAM; resolução/escala/zoom são valores **informados pelo
proprietário**, não comprovação automática do DPI/zoom observado. O nome local do
computador fica só na sessão para impedir sua reutilização em outro notebook;
não é o identificador criptográfico da licença nem altera o coletor comercial.

Anotar a raiz mostrada e conferir a pasta. Somente então iniciar por ação explícita:

```powershell
.\Iniciar-Homologacao.ps1 -Modo Iniciar
```

A janela gráfica do aplicativo será aberta; nenhuma tecla/leitura/impressão é
enviada pelo script. Não adicionar flags de debug, licenciamento ou smoke. O
iniciador não encerra processos: se detectar MENARSS aberto, fechar normalmente.

## Isolamento e primeira conferência F01

A raiz esperada é sempre:

```text
KIT\Sessao-F01-F16\LocalAppData\MNR Software\MNR Perfumes
```

O script configura LOCALAPPDATA apenas no ProcessStartInfo do filho; ambiente do
PowerShell/Windows e raiz comercial permanecem inalterados. Remove flags de
harness do filho, não usa shell, não abre portas de debug e não modifica o ASAR.
O código auditado preparePaths do pacote fixa userData/sessionData nessa raiz
antes de abrir SQLite, licença e fotos. Relaunch oficial herda o mesmo ambiente.
Isso é isolamento de perfil neste fluxo, **não um sandbox do sistema operacional**
nem proteção contra abrir outro atalho ou escolher arquivos reais nos diálogos.

Antes de F03–F12, o proprietário precisa confirmar F01 no notebook:

1. Ambiente identificado e inicialização realmente offline.
2. `Sessao-F01-F16/sessao.json` e `Evidencias/inicio-*.json` correspondem ao PID,
   horário e raiz mostrados. O log técnico não aprova o caso por si só.
3. Primeira abertura vazia: produtos, clientes, fornecedores, compras/vendas;
   Configurações informa SQLite pronto. Conferir no Explorer o banco criado
   dentro da raiz isolada. Não abrir o banco habitual para comparar.
4. Nenhum dado real; impressão automática desativada. Havendo dúvida, parar sem
   salvar/restaurar e registrar a divergência.

O perfil ainda não foi criado neste outro notebook; os testes com escrita ou
restauração permanecem bloqueados até essa comprovação. Os 21 testes de guardas
foram somente técnicos, neste workspace, **sem abrir o aplicativo**.

## Continuar, restaurar e reiniciar

Usar `ROTEIRO-F01-F16.md`, cópia do checklist oficial, na sequência e com os valores
P1/P2 preservados. A versão canônica do repositório é
[checklist-fisico.md](../evidencias-pre-5.2-e5-5-b/checklist-fisico.md).
Na cópia offline do kit, usar ROTEIRO e registrar as respostas para consolidar
posteriormente no checklist oficial; não manter resultados contraditórios.

- Backups/Exportacoes/Planilhas/Evidencias ficam em pastas irmãs da LocalAppData.
  Nunca apontar a restauração para perfil habitual nem selecionar backup real.
- F12 só após F01/F11, raiz reconferida e arquivo F11 identificado. A restauração
  oficial grava na raiz do processo; não trocar o executável/perfil no meio.
- F16 exige reinício **real do Windows pelo proprietário**, não pelo script.
  Depois abrir PowerShell na mesma pasta e repetir somente `-Modo Iniciar`.
  Não mover o kit, renomear sessão ou criar outra raiz entre os testes.
- Iniciar sem sessao.json falha de forma segura. Preparar uma sessão já conhecida
  não zera banco nem dados. Sessão movida/de outro computador é recusada.
- Nunca importar licença real neste pacote para tentar passar F02; exige outro
  artefato apropriado e execução especificamente autorizada. Licença de harness não vale.
- Arquivos XLSX só do MENARSS/perfil fictício. Excel instalado pode ser testado;
  LibreOffice indisponível/não suportado fica NÃO TESTADO, sem instalação automática.
- Uma tentativa física de impressão por cenário, sempre por ação humana, automática
  desativada. Preview/sucesso da API não é observação do papel.
- Erro ou resposta comercial incerta: consultar histórico, preservar evidências,
  não repetir confirmação/recebimento. EPERM: não apagar staging/DB/WAL/SHM,
  forçar migração ou desativar proteções.

## Registrar sem aprovar por inferência

Para cada F01–F16: data, equipamento, responsável, passos realmente feitos,
resultado observado, evidência mínima e status. Permitidos: APROVADO, FALHOU,
PENDENTE, BLOQUEADO, NÃO APLICÁVEL com justificativa. LibreOffice não executado
continua identificado como NÃO TESTADO. Não preencher aprovação por ausência de
mensagem de erro ou por testes automatizados anteriores.

Compartilhar somente resultados/evidências sintéticos, com caminhos de usuário e
informações pessoais redigidos. Não enviar banco, licença, chaves ou fotos reais.
Após F01, informar ambiente, raiz/ID da sessão, perfil vazio/SQLite, confirmação do
isolamento e evidência; os próximos casos serão acompanhados um a um, sem mudar
silenciosamente o produto.

SEC-PROD/SEC-BUILD pendentes, FS-01 pendente, PERF-01 mitigada com ressalvas.
Nenhum aceite de risco, benchmark pesado, commit, push, instalador, início da 5.2
ou liberação comercial é feito por este kit.
