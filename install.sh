#!/bin/bash
set -e

# CNB CLI 安装脚本
# 用法: curl -fsSL https://cnb.cool/cnb/skills/cnb-skill/-/raw/main/install.sh | bash

REPO_BASE="https://cnb.cool/cnb/skills/cnb-skill/-/releases/download"
NAME="cnb"
INSTALL_DIR="/usr/local/bin"
VERSION=""

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
NC='\033[0m' # No Color

info()  { echo -e "${GREEN}[INFO]${NC} $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# 检测操作系统
detect_os() {
  local os
  os="$(uname -s)"
  case "$os" in
    Linux*)  echo "linux" ;;
    Darwin*) echo "darwin" ;;
    MINGW*|MSYS*|CYGWIN*) echo "windows" ;;
    *) error "不支持的操作系统: $os" ;;
  esac
}

# 检测 CPU 架构
detect_arch() {
  local arch
  arch="$(uname -m)"
  case "$arch" in
    x86_64|amd64)  echo "x64" ;;
    aarch64|arm64)  echo "arm64" ;;
    *) error "不支持的 CPU 架构: $arch" ;;
  esac
}

# 获取最新版本号（从 releases 页面解析）
get_latest_version() {
  if [ -n "$VERSION" ]; then
    echo "$VERSION"
    return
  fi

  # 尝试从 releases 页面获取最新版本
  local latest
  latest=$(curl -fsSL "https://cnb.cool/cnb/skills/cnb-skill/-/releases" 2>/dev/null \
    | grep -oE '/releases/download/[0-9]+\.[0-9]+\.[0-9]+/' \
    | head -1 \
    | grep -oE '[0-9]+\.[0-9]+\.[0-9]+') || true

  if [ -z "$latest" ]; then
    # 回退到默认版本
    latest="1.4.1"
    warn "无法获取最新版本，使用默认版本: $latest"
  fi

  echo "$latest"
}

# 解析命令行参数
parse_args() {
  while [ $# -gt 0 ]; do
    case "$1" in
      -v|--version)
        VERSION="$2"
        shift 2
        ;;
      -d|--dir)
        INSTALL_DIR="$2"
        shift 2
        ;;
      -h|--help)
        usage
        exit 0
        ;;
      *)
        error "未知参数: $1\n使用 --help 查看帮助"
        ;;
    esac
  done
}

usage() {
  cat <<EOF
CNB CLI 安装脚本

用法:
  install.sh [选项]

选项:
  -v, --version <版本号>    指定安装版本（默认: 最新版本）
  -d, --dir <目录>          指定安装目录（默认: /usr/local/bin）
  -h, --help                显示帮助信息

示例:
  # 安装最新版本
  curl -fsSL https://cnb.cool/cnb/skills/cnb-skill/-/raw/main/install.sh | bash

  # 安装指定版本
  curl -fsSL https://cnb.cool/cnb/skills/cnb-skill/-/raw/main/install.sh | bash -s -- -v 1.4.1

  # 安装到自定义目录
  curl -fsSL https://cnb.cool/cnb/skills/cnb-skill/-/raw/main/install.sh | bash -s -- -d ~/.local/bin
EOF
}

main() {
  parse_args "$@"

  info "正在检测系统环境..."

  local os arch version filename url
  os=$(detect_os)
  arch=$(detect_arch)

  # Windows + ARM64 不支持
  if [ "$os" = "windows" ] && [ "$arch" = "arm64" ]; then
    error "暂不支持 Windows ARM64 架构"
  fi

  # Linux/Darwin + x64/arm64 都支持，Windows 仅支持 x64
  if [ "$os" = "windows" ] && [ "$arch" != "x64" ]; then
    error "Windows 仅支持 x64 架构"
  fi

  info "系统: $os | 架构: $arch"

  version=$(get_latest_version)
  info "安装版本: $version"

  # 构造文件名
  if [ "$os" = "windows" ]; then
    filename="${NAME}-${os}-${arch}.exe"
  else
    filename="${NAME}-${os}-${arch}"
  fi

  # 构造下载 URL
  url="${REPO_BASE}/${version}/${filename}"

  info "正在下载 $url ..."

  local tmp_file
  tmp_file=$(mktemp)

  if ! curl -fsSL "$url" -o "$tmp_file"; then
    rm -f "$tmp_file"
    error "下载失败，请检查版本号是否正确: $version"
  fi

  # 安装
  chmod +x "$tmp_file"

  # 确保安装目录存在
  if [ ! -d "$INSTALL_DIR" ]; then
    info "创建安装目录: $INSTALL_DIR"
    mkdir -p "$INSTALL_DIR" 2>/dev/null || sudo mkdir -p "$INSTALL_DIR"
  fi

  local target="${INSTALL_DIR}/${NAME}"
  if [ "$os" = "windows" ]; then
    target="${target}.exe"
  fi

  # 尝试直接移动，失败则用 sudo
  if mv "$tmp_file" "$target" 2>/dev/null; then
    chmod +x "$target"
  else
    info "需要管理员权限来安装到 $INSTALL_DIR"
    sudo mv "$tmp_file" "$target"
    sudo chmod +x "$target"
  fi

  info "安装成功！已安装到: $target"
  info "版本: $("$target" --version 2>/dev/null || echo "$version")"

  # 检查是否在 PATH 中
  if ! command -v "$NAME" &>/dev/null; then
    warn "$INSTALL_DIR 不在 PATH 中，请手动添加:"
    warn "  export PATH=\"$INSTALL_DIR:\$PATH\""
    warn "或将上述命令添加到 ~/.bashrc 或 ~/.zshrc 中"
  fi

  echo ""
  info "运行 'cnb --help' 开始使用"
}

main "$@"
