[CmdletBinding()]
param(
  [ValidateSet('Verificar','Preparar','Iniciar')][string]$Modo = 'Verificar',
  [string]$ApelidoEquipamento = '',
  [string]$ResolucaoNativa = '',
  [int]$EscalaWindows = 0,
  [ValidateRange(25,500)][int]$ZoomInformado = 100
)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$ExpectedAsar = 'ee2af9841fd85e7e5489f70e261a992d8a5f1d61b2b1e27a173cc29739e048d3'
$ExpectedManifest = '9e678f6083e4df943aadb09e0d39bd3562de0d6c8d1e0935a9efa1f3eccf62a3'

function Get-FullPathHF([string]$Value) {
  if ([string]::IsNullOrWhiteSpace($Value)) { throw 'Caminho vazio: isolamento bloqueado.' }
  $fullHF = [IO.Path]::GetFullPath($Value)
  if ($fullHF.StartsWith('\\')) { throw 'Usar pasta local; caminho de rede nao permitido neste ensaio offline.' }
  if ($fullHF.Length -gt [IO.Path]::GetPathRoot($fullHF).Length) { $fullHF = $fullHF.TrimEnd([char[]]'\/') }
  return $fullHF
}
function Test-OverlapHF([string]$One, [string]$Two) {
  $a = Get-FullPathHF $One; $b = Get-FullPathHF $Two
  return $a.Equals($b, [StringComparison]::OrdinalIgnoreCase) -or
    $a.StartsWith($b.TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase) -or
    $b.StartsWith($a.TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase)
}
function Assert-NoReparseHF([string]$Value) {
  $cursorHF = Get-FullPathHF $Value
  while ($cursorHF) {
    if (Test-Path -LiteralPath $cursorHF) {
      $itemHF = Get-Item -LiteralPath $cursorHF -Force
      if (($itemHF.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
        throw 'Link/junction/reparse point no caminho: nao iniciar; escolher pasta local comum.'
      }
    }
    $parentHF = [IO.Path]::GetDirectoryName($cursorHF)
    if (!$parentHF -or $parentHF -eq $cursorHF) { break }
    $cursorHF = $parentHF
  }
}
function Assert-PathsHF([string]$Kit, [string]$Session, [string]$UsualLocal, [string]$AmbientLocal) {
  $kitHF = Get-FullPathHF $Kit; $sessionHF = Get-FullPathHF $Session
  if (!$sessionHF.Equals((Join-Path $kitHF 'Sessao-F01-F16'), [StringComparison]::OrdinalIgnoreCase)) {
    throw 'Sessao deve ser a pasta fixa Sessao-F01-F16 deste kit.'
  }
  foreach ($normalHF in @($UsualLocal, $AmbientLocal)) {
    $commercialHF = Join-Path (Get-FullPathHF $normalHF) 'MNR Software\MNR Perfumes'
    if ((Test-OverlapHF $kitHF $commercialHF) -or (Test-OverlapHF $sessionHF $commercialHF)) {
      throw 'Kit/sessao sobrepoe raiz comercial. Nenhuma operacao foi iniciada.'
    }
  }
  Assert-NoReparseHF $kitHF; Assert-NoReparseHF $sessionHF
}
function Get-FilesHF([string]$Directory) {
  $directoryInfoHF = Get-Item -LiteralPath $Directory -Force
  if (($directoryInfoHF.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { throw 'Diretorio raiz e um link: bloqueado.' }
  $itemsHF = @(Get-ChildItem -LiteralPath $Directory -Force)
  foreach ($itemHF in $itemsHF) {
    if (($itemHF.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { throw 'Link no pacote/perfil: bloqueado.' }
    if ($itemHF.PSIsContainer) { Get-FilesHF $itemHF.FullName } else { $itemHF }
  }
}
function Write-JsonHF([string]$File, $Value) {
  if (Test-Path -LiteralPath $File) { Assert-NoReparseHF $File }
  [IO.File]::WriteAllText($File, ($Value | ConvertTo-Json -Depth 10), (New-Object Text.UTF8Encoding($true)))
}
function New-LaunchInfoHF([string]$Exe, [string]$Working, [string]$Local, [string]$Temp) {
  $infoHF = New-Object Diagnostics.ProcessStartInfo
  $infoHF.FileName = $Exe; $infoHF.WorkingDirectory = $Working
  $infoHF.UseShellExecute = $false; $infoHF.CreateNoWindow = $true
  foreach ($keyHF in @($infoHF.EnvironmentVariables.Keys)) {
    if ($keyHF -like 'MNR_*' -or $keyHF -in @('ELECTRON_RUN_AS_NODE','NODE_OPTIONS')) {
      $infoHF.EnvironmentVariables.Remove($keyHF)
    }
  }
  $infoHF.EnvironmentVariables['LOCALAPPDATA'] = $Local
  $infoHF.EnvironmentVariables['MNR_DEV'] = '0'
  $infoHF.EnvironmentVariables['MNR_SMOKE'] = '0'
  $infoHF.EnvironmentVariables['TEMP'] = $Temp
  $infoHF.EnvironmentVariables['TMP'] = $Temp
  return $infoHF
}

$kitHF = Get-FullPathHF $PSScriptRoot
$appHF = Join-Path $kitHF 'win-unpacked'
$sessionHF = Join-Path $kitHF 'Sessao-F01-F16'
$localHF = Join-Path $sessionHF 'LocalAppData'
$rootHF = Join-Path $localHF 'MNR Software\MNR Perfumes'
$manifestHF = Join-Path $kitHF 'manifesto-aplicativo.json'
$sessionFileHF = Join-Path $sessionHF 'sessao.json'
$usualHF = [Environment]::GetFolderPath([Environment+SpecialFolder]::LocalApplicationData)
Assert-PathsHF $kitHF $sessionHF $usualHF $env:LOCALAPPDATA
Assert-NoReparseHF $manifestHF
if (!(Test-Path -LiteralPath $manifestHF -PathType Leaf)) { throw 'Manifesto do kit ausente.' }
if ((Get-FileHash -LiteralPath $manifestHF -Algorithm SHA256).Hash.ToLowerInvariant() -ne $ExpectedManifest) {
  throw 'Manifesto diferente do kit aprovado. Nao iniciar.'
}
$manifestDataHF = Get-Content -LiteralPath $manifestHF -Raw -Encoding UTF8 | ConvertFrom-Json
if ($manifestDataHF.format -ne 'MENARSS-HF-KIT-1' -or $manifestDataHF.profile -ne 'development/preparation') {
  throw 'Perfil de artefato incorreto para este kit.'
}
$actualHF = @(Get-FilesHF $appHF)
if ($actualHF.Count -ne @($manifestDataHF.files).Count) { throw 'Conteudo do aplicativo difere do manifesto.' }
foreach ($entryHF in $manifestDataHF.files) {
  $relativeHF = [string]$entryHF.path
  if ([IO.Path]::IsPathRooted($relativeHF) -or $relativeHF.Split('/') -contains '..' -or !$relativeHF.StartsWith('win-unpacked/')) {
    throw 'Entrada de manifesto invalida.'
  }
  $fileHF = Get-FullPathHF (Join-Path $kitHF $relativeHF.Replace('/', '\'))
  if (!$fileHF.StartsWith($appHF + '\', [StringComparison]::OrdinalIgnoreCase)) { throw 'Arquivo fora do aplicativo.' }
  Assert-NoReparseHF $fileHF
  if ((Get-FileHash -LiteralPath $fileHF -Algorithm SHA256).Hash.ToLowerInvariant() -ne $entryHF.sha256) {
    throw ('Arquivo do aplicativo divergente: ' + $relativeHF)
  }
}
$asarHF = Join-Path $appHF 'resources\app.asar'
if ((Get-FileHash -LiteralPath $asarHF -Algorithm SHA256).Hash.ToLowerInvariant() -ne $ExpectedAsar) { throw 'ASAR incorreto.' }
if ($Modo -eq 'Verificar') {
  [pscustomobject]@{ Estado='KIT_CONFERIDO_SEM_INICIAR'; Perfil='development/preparation'; Asar=$ExpectedAsar; RaizPrevista=$rootHF; F02='BLOQUEADO'; TesteFisicoAprovado=$false }
  return
}

if ($Modo -eq 'Preparar') {
  if ([string]::IsNullOrWhiteSpace($ApelidoEquipamento) -or $ApelidoEquipamento.Length -gt 100 -or
      $ResolucaoNativa -notmatch '^\d{3,5}[xX]\d{3,5}$' -or $EscalaWindows -lt 100 -or $EscalaWindows -gt 500) {
    throw 'Informar apelido, resolucao nativa (ex.: LARGURAxALTURA) e escala lida no Windows. Nao inventar valores.'
  }
  $osHF = Get-CimInstance Win32_OperatingSystem
  $computerHF = Get-CimInstance Win32_ComputerSystem
  if (![Environment]::Is64BitOperatingSystem -or [version]$osHF.Version -lt [version]'10.0' -or $osHF.ProductType -ne 1) {
    throw 'Este kit exige Windows 10/11 x64 de estacao de trabalho.'
  }
  if (Test-Path -LiteralPath $sessionHF) {
    if (!(Test-Path -LiteralPath $sessionFileHF -PathType Leaf)) { throw 'Pasta existente sem registro de sessao: nao reutilizar.' }
    Assert-NoReparseHF $sessionFileHF
    $stateHF = Get-Content -LiteralPath $sessionFileHF -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($stateHF.format -ne 'MENARSS-HF-SESSION-1' -or $stateHF.kitId -ne $manifestDataHF.kitId -or
        $stateHF.computer -ne [Environment]::MachineName -or $stateHF.root -ne $rootHF -or $stateHF.session -ne $sessionHF) { throw 'Sessao movida/desconhecida. Preservar e solicitar diagnostico.' }
  } else {
    [IO.Directory]::CreateDirectory($sessionHF) | Out-Null
    $stateHF = [pscustomobject]@{format='MENARSS-HF-SESSION-1';kitId=$manifestDataHF.kitId;id=[guid]::NewGuid().ToString();created=[DateTime]::UtcNow.ToString('o');computer=[Environment]::MachineName;root=$rootHF;session=$sessionHF;equipment=$null}
  }
  foreach ($partHF in @('LocalAppData\MNR Software\MNR Perfumes\data','LocalAppData\MNR Software\MNR Perfumes\images','LocalAppData\MNR Software\MNR Perfumes\logs','LocalAppData\MNR Software\MNR Perfumes\chromium','Backups','Exportacoes','Planilhas','Evidencias','Temp')) {
    $directoryHF = Join-Path $sessionHF $partHF; Assert-NoReparseHF $directoryHF
    [IO.Directory]::CreateDirectory($directoryHF) | Out-Null
  }
  $stateHF.equipment = [pscustomobject]@{alias=$ApelidoEquipamento;windows=$osHF.Caption;version=$osHF.Version;build=$osHF.BuildNumber;architecture=$osHF.OSArchitecture;manufacturer=$computerHF.Manufacturer;model=$computerHF.Model;ramGiB=[math]::Round($computerHF.TotalPhysicalMemory/1GB,2);nativeResolutionReported=$ResolucaoNativa;windowsScaleReported=$EscalaWindows;menarssZoomReported=$ZoomInformado;peripherals='PENDENTE: informar leitor, impressora, driver, porta, bobina';physicalObservation='PENDENTE'}
  Write-JsonHF $sessionFileHF $stateHF
  [pscustomobject]@{Estado='PERFIL_PREPARADO_SEM_ABRIR_APLICATIVO';Sessao=$stateHF.id;Raiz=$rootHF;Backups=(Join-Path $sessionHF 'Backups');Fisico='PENDENTE';Proximo='Conferir caminhos e executar -Modo Iniciar, somente no notebook identificado.'}
  return
}

if (!(Test-Path -LiteralPath $sessionFileHF -PathType Leaf)) { throw 'Preparar primeiro. Iniciar nunca cria uma sessao nova automaticamente.' }
Assert-NoReparseHF $sessionFileHF
$stateHF = Get-Content -LiteralPath $sessionFileHF -Raw -Encoding UTF8 | ConvertFrom-Json
if ($stateHF.format -ne 'MENARSS-HF-SESSION-1' -or $stateHF.kitId -ne $manifestDataHF.kitId -or
    $stateHF.computer -ne [Environment]::MachineName -or $stateHF.root -ne $rootHF -or $stateHF.session -ne $sessionHF -or !$stateHF.equipment) {
  throw 'Sessao nao corresponde a esta pasta. Nao iniciar.'
}
# Revalidate the whole owned profile to reject links before any application access.
$null = @(Get-FilesHF $sessionHF)
$runningHF = @(Get-CimInstance Win32_Process -Filter "Name = 'MENARSS.exe'")
if ($runningHF.Count -ne 0) { throw 'Ha MENARSS aberto. Fechar normalmente antes; nenhum processo foi encerrado.' }
$infoHF = New-LaunchInfoHF (Join-Path $appHF 'MENARSS.exe') $appHF $localHF (Join-Path $sessionHF 'Temp')
$evidenceHF = [pscustomobject]@{time=[DateTime]::UtcNow.ToString('o');session=$stateHF.id;asar=$ExpectedAsar;expectedRoot=$rootHF;localAppDataPassed=$localHF;cwd=$appHF;dev='0';smoke='0';uiTestFlagRemoved=$true;debugPortsOpened=$false;physicalApproval=$false;phase='BEFORE_START';pid=$null;processCreation=$null}
$logHF = Join-Path $sessionHF ('Evidencias\inicio-' + [guid]::NewGuid().ToString() + '.json')
Write-JsonHF $logHF $evidenceHF
$processHF = [Diagnostics.Process]::Start($infoHF)
$evidenceHF.phase = 'PROCESS_STARTED'; $evidenceHF.pid = $processHF.Id
try { $evidenceHF.processCreation = $processHF.StartTime.ToUniversalTime().ToString('o') } catch { $evidenceHF.processCreation = 'NAO OBSERVADA: conferir encerramento/erro' }
Write-JsonHF $logHF $evidenceHF
[pscustomobject]@{Estado='APLICATIVO_INICIADO_POR_ACAO_EXPLICITA';PID=$processHF.Id;RaizEsperada=$rootHF;Evidencia=$logHF;F01='PENDENTE: conferir tela vazia/sintetica, SQLite e arquivos antes de qualquer cadastro';F02='BLOQUEADO: development/preparation'}
