param([ValidateSet(10,25,50,100,250,500)][int]$Volume=10,[ValidateRange(1,240)][int]$TimeoutSeconds=60,[ValidateRange(32,512)][int]$MaxWorkingSetMB=512,[ValidateRange(64,768)][int]$MaxPrivateMB=768,[ValidateSet('reference','plain','injected','cooperative','segmented','reopen','locked','recover-interrupted')][string]$Variant='cooperative',[ValidateSet('perf','fs','watchdog-test')][string]$Worker='perf',[ValidateSet('repository','external')][string]$Location='repository',[ValidateRange(0,512)][int]$MaxOldSpaceMB=0,[string]$PreviousRunId='',[ValidateSet(1,5)][int]$BatchSize=1,[switch]$PermitLarge,[switch]$ProfileSql)
$ErrorActionPreference='Stop'
$repo=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
if($Worker -eq 'perf' -and $Variant -notin @('reference','cooperative','segmented','reopen','recover-interrupted')){throw 'Invalid financial diagnostic variant.'}
if($Worker -eq 'fs' -and $Variant -notin @('plain','injected','locked')){throw 'Invalid filesystem diagnostic variant.'}
if($Worker -eq 'perf' -and $Variant -eq 'reference' -and $Volume -gt 50){throw 'Synchronous reference is capped at 50 sales; excess already reproduced.'}
$runId=[guid]::NewGuid().ToString()
$output=Join-Path $repo ('.cache/e5-1/'+$Worker+'-'+$Volume+'-'+$Variant+'-'+$runId)
New-Item -ItemType Directory -Path $output | Out-Null
$free=[long](Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory*1024
$minimumFree=[Math]::Max(768MB,($MaxPrivateMB+512)*1MB)
if($free -lt $minimumFree){@{runId=$runId;reason='INSUFFICIENT_FREE_MEMORY';freeBytes=$free;minimumFreeBytes=$minimumFree;childStarted=$false;at=(Get-Date).ToUniversalTime().ToString('o')}|ConvertTo-Json|Set-Content -LiteralPath (Join-Path $output 'guard.json') -Encoding UTF8;throw 'Insufficient free physical memory for a bounded diagnostic run; no child started.'}
if($Variant -in @('reopen','recover-interrupted') -and $PreviousRunId -notmatch '^[0-9a-f-]{36}$'){throw 'A valid synthetic runId is required for reopen verification.'}
$config=@{runId=$runId;volume=$Volume;output=$output;variant=$Variant;location=$Location;previousRunId=$PreviousRunId;batchSize=$BatchSize;profileSql=[bool]$ProfileSql}|ConvertTo-Json -Compress
$encoded=[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($config)).TrimEnd('=').Replace('+','-').Replace('/','_')
$node=(Get-Command node -CommandType Application).Source
if($Worker -eq 'perf' -and $Volume -ge 250 -and $Variant -notin @('reopen','recover-interrupted')){
 if(-not $PermitLarge){throw 'Large diagnostic volume requires an explicit permit and verified smaller volumes.'}
 & $node (Join-Path $repo 'scripts/benchmark-financeiro.cjs') ('--check-prerequisites='+$Volume)
 if($LASTEXITCODE -ne 0){throw 'Small-volume lifecycle prerequisites failed; no workload started.'}
}
$clock=[Diagnostics.Stopwatch]::StartNew()
$script=switch($Worker){'perf'{'scripts/diagnostics/financeiro-worker.cjs'} 'fs'{'scripts/diagnostics/filesystem-worker.cjs'} 'watchdog-test'{'tests/helpers/diagnostic-wait.cjs'}}
$workerHash=(Get-FileHash -LiteralPath (Join-Path $repo $script) -Algorithm SHA256).Hash.ToLowerInvariant()
$childArgs=@();if($MaxOldSpaceMB -gt 0){$childArgs+=('--max-old-space-size='+$MaxOldSpaceMB)};$childArgs+=@($script,('--config='+$encoded),('--run-id='+$runId))
$child=Start-Process -FilePath $node -ArgumentList $childArgs -WorkingDirectory $repo -WindowStyle Hidden -RedirectStandardOutput (Join-Path $output 'stdout.log') -RedirectStandardError (Join-Path $output 'stderr.log') -PassThru
$null=$child.Handle
$identity=Get-CimInstance Win32_Process -Filter ('ProcessId='+$child.Id)
$verified=$identity -and $identity.CommandLine.Contains($runId) -and $identity.CommandLine.Contains($script)
if(-not $verified){throw 'Unable to verify diagnostic child identity; no unrelated process will be stopped.'}
$created=$identity.CreationDate.ToUniversalTime().ToString('o')
$reason='NATURAL_EXIT';$peakWorking=0L;$peakPrivate=0L;$samples=0
$memoryFile=Join-Path $output 'windows-memory.jsonl'
function Stop-OwnedDiagnostic {
 $current=Get-CimInstance Win32_Process -Filter ('ProcessId='+$child.Id)
 if(-not $current){return}
 if($current.CommandLine.Contains($runId) -and $current.CommandLine.Contains($script) -and $current.CreationDate.ToUniversalTime().ToString('o') -eq $created){Stop-Process -Id $child.Id}
 else{throw 'Identity changed; refused to stop process.'}
}
$monitorError=$null
try{
while(-not $child.WaitForExit(100)){
 $child.Refresh();if($child.HasExited){break}
 $working=[long]$child.WorkingSet64;$private=[long]$child.PrivateMemorySize64
 $peakWorking=[Math]::Max($peakWorking,$working);$peakPrivate=[Math]::Max($peakPrivate,$private);$samples++
 $freeNow=[long](Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory*1024
 @{at=(Get-Date).ToUniversalTime().ToString('o');pid=$child.Id;workingSetBytes=$working;privateBytes=$private;systemFreeBytes=$freeNow;elapsedMs=$clock.ElapsedMilliseconds}|ConvertTo-Json -Compress|Add-Content -LiteralPath $memoryFile -Encoding UTF8
 if($working -gt $MaxWorkingSetMB*1MB -or $private -gt $MaxPrivateMB*1MB){$reason='MEMORY_LIMIT'}
 elseif($clock.Elapsed.TotalSeconds -gt $TimeoutSeconds){$reason='TIME_LIMIT'}
 elseif($freeNow -lt 512MB){$reason='SYSTEM_MEMORY_PRESSURE'}
 if($reason -ne 'NATURAL_EXIT'){
  Stop-OwnedDiagnostic
  $child.WaitForExit();break
 }
}
}catch{
 $reason='MONITOR_ERROR';$monitorError=$_.Exception.GetType().Name
 Stop-OwnedDiagnostic
}finally{
 if(-not $child.HasExited){Stop-OwnedDiagnostic}
}
$child.WaitForExit();$clock.Stop()
$record=[ordered]@{runId=$runId;worker=$Worker;batchSize=$BatchSize;profileSql=[bool]$ProfileSql;volume=$Volume;variant=$Variant;pid=$child.Id;command=$identity.CommandLine;creationDate=$created;reason=$reason;monitorError=$monitorError;exitCode=$child.ExitCode;durationMs=$clock.ElapsedMilliseconds;peakWorkingSetBytes=$(if($samples){$peakWorking}else{$null});peakPrivateBytes=$(if($samples){$peakPrivate}else{$null});memorySamples=$samples;workerSha256=$workerHash;limits=@{timeoutSeconds=$TimeoutSeconds;workingSetMB=$MaxWorkingSetMB;privateMB=$MaxPrivateMB;oldSpaceMB=$MaxOldSpaceMB};output=$output}
$record|ConvertTo-Json -Depth 5|Set-Content -LiteralPath (Join-Path $output 'guard.json') -Encoding UTF8
[pscustomobject]$record|Select-Object runId,worker,volume,variant,pid,creationDate,reason,exitCode,durationMs,peakWorkingSetBytes,peakPrivateBytes,memorySamples,limits|ConvertTo-Json -Depth 5
if($reason -ne 'NATURAL_EXIT' -or $child.ExitCode -ne 0){exit 1}



