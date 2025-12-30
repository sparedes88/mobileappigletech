param(
    [ValidateSet('debug','release')] [string]$Variant = 'debug',
    [string]$Dest = "C:\Users\spare\OneDrive - E2 Tech Support\Oficina - Administracion\Iglesia Tech\Apps",
    [string]$BaseName = 'BaseDeDatos'
)

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSCommandPath
Push-Location $root
try {
    $apkName = if ($Variant -eq 'release') { 'app-release.apk' } else { 'app-debug.apk' }
    $src = Join-Path $root "android/app/build/outputs/apk/$Variant/$apkName"
    if (-not (Test-Path $src)) {
        throw "APK not found at: $src. Build it first (assemble$($Variant.substring(0,1).ToUpper()+$Variant.substring(1)))."
    }

    if (-not (Test-Path $Dest)) {
        New-Item -ItemType Directory -Path $Dest -Force | Out-Null
    }

    $timestamp = Get-Date -Format 'yyyyMMdd-HHmm'
    $outName = "$BaseName-$Variant-$timestamp.apk"
    $destFile = Join-Path $Dest $outName

    Copy-Item -Path $src -Destination $destFile -Force

    $copied = Get-Item $destFile
    Write-Host "✅ Copied: $($copied.FullName) (Size: $([Math]::Round($copied.Length/1MB,2)) MB)" -ForegroundColor Green
}
catch {
    Write-Host "❌ Copy failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
finally {
    Pop-Location
}
