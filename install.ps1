# CNB CLI Install Script (Windows PowerShell)
# Usage: irm https://cnb.cool/cnb/skills/cnb-skill/-/git/raw/main/install.ps1 | iex
# Specify version: $v="1.5.3"; irm https://cnb.cool/cnb/skills/cnb-skill/-/git/raw/main/install.ps1 | iex

$ErrorActionPreference = "Stop"
$RepoBase = "https://cnb.cool/cnb/skills/cnb-skill/-/releases"
$Name = "cnb"

function Write-Info($msg) { Write-Host "[INFO] $msg" -ForegroundColor Green }
function Write-Warn($msg) { Write-Host "[WARN] $msg" -ForegroundColor Yellow }
function Write-Err($msg)  { Write-Host "[ERROR] $msg" -ForegroundColor Red; exit 1 }

function Get-Arch {
    $arch = [System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString()
    switch ($arch) {
        "X64"   { return "x64" }
        "Arm64" { return "arm64" }
        default  { Write-Err "Unsupported CPU arch: $arch" }
    }
}

function Get-LatestVersion {
    if ($v -and $v -ne "") { return $v }
    try {
        $html = Invoke-RestMethod -Uri "https://cnb.cool/cnb/skills/cnb-skill/-/releases" -UseBasicParsing
        if ($html -match '/releases/download/(\d+\.\d+\.\d+)/') { return $Matches[1] }
    } catch {}
    return "latest"
}

function Get-InstallDir { return "$env:USERPROFILE\.cnb\bin" }

function Main {
    Write-Info "Detecting system environment..."
    $arch = Get-Arch
    if ($arch -ne "x64") { Write-Err "Windows only supports x64 architecture" }

    $dir = Get-InstallDir
    Write-Info "System: windows | Arch: $arch"

    $ver = Get-LatestVersion
    Write-Info "Installing version: $ver"

    $filename = "$Name-windows-$arch.exe"
    # Build download URL:
    # - No version specified -> latest/download/<filename>
    # - Version specified    -> download/<version>/<filename>
    if ($v -and $v -ne "") {
        $url = "$RepoBase/download/$v/$filename"
    } else {
        $url = "$RepoBase/latest/download/$filename"
    }
    $target = Join-Path $dir "$Name.exe"

    Write-Info "Downloading $url ..."

    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }

    try {
        $wc = New-Object System.Net.WebClient
        $wc.DownloadFile($url, $target)
    } catch {
        Write-Err "Download failed: $_"
    }

    Write-Info "Installed to: $target"

    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($userPath -notlike "*$dir*") {
        [Environment]::SetEnvironmentVariable("Path", "$userPath;$dir", "User")
        $env:Path = "$env:Path;$dir"
        Write-Info "Added $dir to PATH"
    }

    try { $versionOutput = & $target --version 2>&1; Write-Info "Version: $versionOutput" } catch { Write-Info "Version: $ver" }

    Write-Host ""
    Write-Info "Run 'cnb --help' to get started"
    Write-Warn "If command not found, please reopen your terminal"
}

Main