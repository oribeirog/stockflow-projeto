param([string]$WindowHandle,[string]$Executable,[string]$Destination)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class MenarssNative {
 [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr hwnd,uint msg,IntPtr w,IntPtr l);
 [DllImport("user32.dll",EntryPoint="GetClassLongPtrW")] public static extern IntPtr GetClassLongPtr(IntPtr hwnd,int n);
}
'@
$target=[System.IO.Path]::GetFullPath($Destination)
$allowed=[System.IO.Path]::GetFullPath((Join-Path (Get-Location) '.cache/menarss'))+[System.IO.Path]::DirectorySeparatorChar
if(-not $target.StartsWith($allowed,[StringComparison]::OrdinalIgnoreCase)){throw 'Invalid evidence directory'}
New-Item -ItemType Directory -Force -Path $target | Out-Null
$window=[IntPtr]::new([long]::Parse($WindowHandle))
foreach($kind in @('small','large')){
 $which=if($kind -eq 'small'){0}else{1}
 $handle=[MenarssNative]::SendMessage($window,0x7F,[IntPtr]::new($which),[IntPtr]::Zero)
 if($handle -eq [IntPtr]::Zero){$handle=[MenarssNative]::GetClassLongPtr($window, $(if($kind -eq 'small'){-34}else{-14}))}
 if($handle -eq [IntPtr]::Zero){throw "Missing native window icon: $kind"}
 $icon=[System.Drawing.Icon]::FromHandle($handle).Clone()
 $bitmap=$icon.ToBitmap();$bitmap.Save((Join-Path $target "window-$kind.png"),[System.Drawing.Imaging.ImageFormat]::Png)
 $bitmap.Dispose();$icon.Dispose()
}
$fileIcon=[System.Drawing.Icon]::ExtractAssociatedIcon($Executable)
$fileBitmap=$fileIcon.ToBitmap();$fileBitmap.Save((Join-Path $target 'executable.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$fileBitmap.Dispose();$fileIcon.Dispose()
$info=(Get-Item -LiteralPath $Executable).VersionInfo
@{executable=$Executable;productName=$info.ProductName;description=$info.FileDescription} | ConvertTo-Json | Set-Content -Encoding utf8 -LiteralPath (Join-Path $target 'metadata.json')
