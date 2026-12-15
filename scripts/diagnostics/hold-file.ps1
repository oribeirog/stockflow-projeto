param([string]$Config)
$ErrorActionPreference='Stop'
$settings=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($Config))|ConvertFrom-Json
$owner=Get-Content -LiteralPath (Join-Path $settings.root 'e51-owner.json') -Raw -Encoding UTF8|ConvertFrom-Json
if($owner.runId -ne $settings.runId){throw 'Synthetic profile ownership mismatch'}
$full=[IO.Path]::GetFullPath($settings.file)
if(-not $full.StartsWith(([IO.Path]::GetFullPath($settings.root)+[IO.Path]::DirectorySeparatorChar),[StringComparison]::OrdinalIgnoreCase)){throw 'Lock target outside synthetic profile'}
$handle=$null
try{
 $handle=[IO.File]::Open($full,[IO.FileMode]::Open,[IO.FileAccess]::Read,[IO.FileShare]::ReadWrite)
 # Publish readiness only after the writer has closed. Existence of an in-progress
 # Set-Content file is not a valid handshake and can produce EBUSY in the reader.
 $readyText=@{pid=$PID;at=(Get-Date).ToUniversalTime().ToString('o');shareDelete=$false}|ConvertTo-Json
 $readyPartial=$settings.ready+'.partial'
 [IO.File]::WriteAllText($readyPartial,$readyText,(New-Object Text.UTF8Encoding($false)))
 [IO.File]::Move($readyPartial,$settings.ready)
 $deadline=[Diagnostics.Stopwatch]::StartNew()
 while(-not(Test-Path -LiteralPath $settings.release) -and $deadline.Elapsed.TotalSeconds -lt 8){Start-Sleep -Milliseconds 20}
}finally{
 if($handle){$handle.Dispose()}
 'closed'|Set-Content -LiteralPath $settings.closed -Encoding UTF8
}
