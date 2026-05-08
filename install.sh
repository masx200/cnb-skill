#!/bin/bash
set -e

# CNB CLI 安装脚本
# 用法: curl -fsSL https://cnb.cool/cnb/skills/cnb-skill/-/raw/main/install.sh | sh
# 指定版本: curl -fsSL https://cnb.cool/cnb/skills/cnb-skill/-/raw/main/install.sh | sh -s 1.5.3

REPO_BASE="https://cnb.cool/cnb/skills/cnb-skill/-/releases"
NAME="cnb"
INSTALL_DIR=""
VERSION=""

# 自动选择最佳安装目录
detect_install_dir() {
  # 如果用户通过 -d 指定了目录，直接使用
  if [ -n "$INSTALL_DIR" ]; then
    return
  fi

  # 按优先级检查 PATH 中可写的目录
  local candidates=(
    "$HOME/.local/bin"
    "$HOME/bin"
    "/usr/local/bin"
  )

  for dir in "${candidates[@]}"; do
    if echo "$PATH" | tr ':' '\n' | grep -qx "$dir"; then
      if [ -w "$dir" ]; then
        INSTALL_DIR="$dir"
        return
      fi
    fi
  done

  # PATH 中没有可写目录，尝试 ~/.local/bin（推荐的用户级目录）
  INSTALL_DIR="$HOME/.local/bin"
}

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
    MINGW*|MSYS*|CYGWIN*)
      error "Windows 请直接下载 exe 文件: ${REPO_BASE}/latest/download/cnb-windows-x64.exe"
      ;;
    *) error "不支持的操作系统: $os" ;;
  esac
}

# 检测 CPU 架构
detect_arch() {
  local arch
  arch="$(uname -m)"

  # macOS 下通过 Rosetta 运行时 uname -m 可能返回 x86_64，
  # 用 sysctl 检测真实硬件架构
  if [ "$(uname -s)" = "Darwin" ] && [ "$arch" = "x86_64" ]; then
    if sysctl -n hw.optional.arm64 2>/dev/null | grep -q "1"; then
      arch="arm64"
    fi
  fi

  case "$arch" in
    x86_64|amd64)  echo "x64" ;;
    aarch64|arm64)  echo "arm64" ;;
    *) error "不支持的 CPU 架构: $arch" ;;
  esac
}

# 获取最新版本号（仅用于日志显示，下载时使用 latest 路径）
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
    latest="latest"
  fi

  echo "$latest"
}

# 解析命令行参数
parse_args() {
  while [ $# -gt 0 ]; do
    case "$1" in
      -d|--dir)
        INSTALL_DIR="$2"
        shift 2
        ;;
      -h|--help)
        usage
        exit 0
        ;;
      *)
        # 位置参数作为版本号: curl ... | sh -s 1.5.3
        VERSION="$1"
        shift
        ;;
    esac
  done
}

usage() {
  cat <<EOF
CNB CLI 安装脚本

用法:
  install.sh [版本号] [选项]

选项:
  -d, --dir <目录>          指定安装目录
  -h, --help                显示帮助信息

示例:
  # 安装最新版本
  curl -fsSL https://cnb.cool/cnb/skills/cnb-skill/-/raw/main/install.sh | sh

  # 安装指定版本
  curl -fsSL https://cnb.cool/cnb/skills/cnb-skill/-/raw/main/install.sh | sh -s 1.5.3
EOF
}

main() {
  parse_args "$@"

  info "正在检测系统环境..."

  local os arch version filename url
  os=$(detect_os)
  arch=$(detect_arch)

  # 选择安装目录
  detect_install_dir

  info "系统: $os | 架构: $arch"

  version=$(get_latest_version)
  info "安装版本: $version"

  # 构造文件名
  filename="${NAME}-${os}-${arch}"

  # 构造下载 URL：
  # - 未指定版本 -> latest/download/<filename>
  # - 指定版本   -> download/<version>/<filename>
  if [ -z "$VERSION" ]; then
    url="${REPO_BASE}/latest/download/${filename}"
  else
    url="${REPO_BASE}/download/${VERSION}/${filename}"
  fi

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

  # 检查是否在 PATH 中，不在则自动配置
  if ! echo "$PATH" | tr ':' '\n' | grep -qx "$INSTALL_DIR"; then
    local shell_profile=""
    if [ -n "$ZSH_VERSION" ] || [ "$(basename "$SHELL")" = "zsh" ]; then
      shell_profile="$HOME/.zshrc"
    elif [ -n "$BASH_VERSION" ] || [ "$(basename "$SHELL")" = "bash" ]; then
      if [ -f "$HOME/.bashrc" ]; then
        shell_profile="$HOME/.bashrc"
      else
        shell_profile="$HOME/.profile"
      fi
    else
      shell_profile="$HOME/.profile"
    fi

    local path_line="export PATH=\"$INSTALL_DIR:\$PATH\""

    # 避免重复添加
    if ! grep -qF "$INSTALL_DIR" "$shell_profile" 2>/dev/null; then
      echo "" >> "$shell_profile"
      echo "# CNB CLI" >> "$shell_profile"
      echo "$path_line" >> "$shell_profile"
      info "已将 $INSTALL_DIR 添加到 $shell_profile"
    fi

    warn "请运行以下命令使配置生效（或重新打开终端）:"
    warn "  source $shell_profile"
  fi

  echo ""
  info "运行 'cnb --help' 开始使用"
}

main "$@"
