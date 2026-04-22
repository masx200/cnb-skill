# CNB CLI 安装脚本 (Windows PowerShell)
# 用法: irm https://cnb.cool/cnb/skills/cnb-skill/-/raw/main/install.ps1 | iex
# 指定版本: $v="1.4.1"; irm https://cnb.cool/cnb/skills/cnb-skill/-/raw/main/install.ps1 | iex

$ErrorActionPreference = "Stop"

$RepoBase = "https://cnb.cool/cnb/skills/cnb-skill/-/releases/download"
$Name = "cnb"

function Write-Info($msg)  { Write-Host "[INFO] $msg" -ForegroundColor Green }
function Write-Warn($msg)  { Write-Host "[WARN] $msg" -ForegroundColor Yellow }
function Write-Err($msg)   { Write-Host "[ERROR] $msg" -ForegroundColor Red; exit 1 }

# 检测 CPU 架构
function Get-Arch {
  $arch = [System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture
  switch ($arch) {
    "X64"   { return "x64" }
    "Arm64" { return "arm64" }
    default { Write-Err "不支持的 CPU 架构: $arch" }
  }
}

# 获取最新版本号
function Get-LatestVersion {
  # 支持通过 $v 变量指定版本: $v="1.4.1"; irm ... | iex
  if ($v -and $v -ne "") { return $v }

  try {
    $html = Invoke-RestMethod -Uri "https://cnb.cool/cnb/skills/cnb-skill/-/releases" -UseBasicParsing
    if ($html -match '/releases/download/(\d+\.\d+\.\d+)/') {
      return $Matches[1]
    }
  } catch {}

  $fallback = "1.4.1"
  Write-Warn "无法获取最新版本，使用默认版本: $fallback"
  return $fallback
}

# 选择安装目录
function Get-InstallDir {
  $defaultDir = "$env:USERPROFILE\.cnb\bin"
  return $defaultDir
}

function Main {
  Write-Info "正在检测系统环境..."

  $arch = Get-Arch

  # 仅支持 x64
  if ($arch -ne "x64") {
    Write-Err "Windows 当前仅支持 x64 架构"
  }

  $dir = Get-InstallDir
  Write-Info "系统: windows | 架构: $arch"

  $ver = Get-LatestVersion
  Write-Info "安装版本: $ver"

  $filename = "$Name-windows-$arch.exe"
  $url = "$RepoBase/$ver/$filename"
  $target = Join-Path $dir "$Name.exe"

  Write-Info "正在下载 $url ..."

  # 确保安装目录存在
  if (-not (Test-Path $dir)) {
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
  }

  # 下载
  try {
    Invoke-WebRequest -Uri $url -OutFile $target -UseBasicParsing
  } catch {
    Write-Err "下载失败，请检查版本号是否正确: $ver`n$_"
  }

  Write-Info "安装成功！已安装到: $target"

  # 检查并配置 PATH
  $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
  if ($userPath -notlike "*$dir*") {
    [Environment]::SetEnvironmentVariable("Path", "$userPath;$dir", "User")
    Write-Info "已将 $dir 添加到用户 PATH 环境变量"

    # 同时更新当前会话的 PATH
    $env:Path = "$env:Path;$dir"
  }

  # 验证
  try {
    $versionOutput = & $target --version 2>&1
    Write-Info "版本: $versionOutput"
  } catch {
    Write-Info "版本: $ver"
  }

  Write-Host ""
  Write-Info "运行 'cnb --help' 开始使用"
  Write-Warn "如果提示找不到命令，请重新打开终端"
}

Main
