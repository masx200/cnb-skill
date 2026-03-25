#!/bin/bash
# CNB Code Import - Migration Script
# Usage: ./migrate.sh --source-platform <platform> --source-token <token> --cnb-org <org> --cnb-token <token> [options]

set -e

# 默认工作目录
DEFAULT_WORKSPACE="$HOME/code-import-workspace"

# Default values
SOURCE_PLATFORM="coding"
SOURCE_URL=""
SOURCE_TOKEN=""
SOURCE_REPO=""
SOURCE_PROJECT=""
CNB_URL="https://cnb.cool"
CNB_ROOT_ORGANIZATION=""
CNB_TOKEN=""
MIGRATE_TYPE="team"
MIGRATE_CONCURRENCY=5
MIGRATE_FORCE_PUSH="false"
MIGRATE_REBASE="false"
MIGRATE_SKIP_EXISTS_REPO="false"
MIGRATE_USE_LFS_MIGRATE="true"
MIGRATE_ALLOW_INCOMPLETE_PUSH="false"
MIGRATE_LOG_LEVEL="info"
MIGRATE_ALLOW_SELECT_REPOS="false"
MIGRATE_DOWNLOAD_ONLY="false"
SOURCE_AK=""
SOURCE_SK=""
SOURCE_REGION="cn-north-4"
SOURCE_ORGANIZATIONID=""
SOURCE_USERNAME=""
SOURCE_PASSWORD=""
SOURCE_GROUP=""
WORKSPACE=""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --source-platform)
            SOURCE_PLATFORM="$2"
            shift 2
            ;;
        --source-url)
            SOURCE_URL="$2"
            shift 2
            ;;
        --source-token)
            SOURCE_TOKEN="$2"
            shift 2
            ;;
        --source-repo)
            SOURCE_REPO="$2"
            shift 2
            ;;
        --source-project)
            SOURCE_PROJECT="$2"
            shift 2
            ;;
        --source-ak)
            SOURCE_AK="$2"
            shift 2
            ;;
        --source-sk)
            SOURCE_SK="$2"
            shift 2
            ;;
        --source-region)
            SOURCE_REGION="$2"
            shift 2
            ;;
        --source-organizationid)
            SOURCE_ORGANIZATIONID="$2"
            shift 2
            ;;
        --source-username)
            SOURCE_USERNAME="$2"
            shift 2
            ;;
        --source-password)
            SOURCE_PASSWORD="$2"
            shift 2
            ;;
        --source-group)
            SOURCE_GROUP="$2"
            shift 2
            ;;
        --cnb-url)
            CNB_URL="$2"
            shift 2
            ;;
        --cnb-org)
            CNB_ROOT_ORGANIZATION="$2"
            shift 2
            ;;
        --cnb-token)
            CNB_TOKEN="$2"
            shift 2
            ;;
        --migrate-type)
            MIGRATE_TYPE="$2"
            shift 2
            ;;
        --concurrency)
            MIGRATE_CONCURRENCY="$2"
            shift 2
            ;;
        --force-push)
            MIGRATE_FORCE_PUSH="$2"
            shift 2
            ;;
        --rebase)
            MIGRATE_REBASE="$2"
            shift 2
            ;;
        --allow-incomplete-push)
            MIGRATE_ALLOW_INCOMPLETE_PUSH="$2"
            shift 2
            ;;
        --skip-exists)
            MIGRATE_SKIP_EXISTS_REPO="$2"
            shift 2
            ;;
        --lfs-migrate)
            MIGRATE_USE_LFS_MIGRATE="$2"
            shift 2
            ;;
        --log-level)
            MIGRATE_LOG_LEVEL="$2"
            shift 2
            ;;
        --allow-select-repos)
            MIGRATE_ALLOW_SELECT_REPOS="$2"
            shift 2
            ;;
        --download-only)
            MIGRATE_DOWNLOAD_ONLY="$2"
            shift 2
            ;;
        --workspace)
            WORKSPACE="$2"
            shift 2
            ;;
        -h|--help)
            echo "CNB Code Import - Migrate code repositories to CNB"
            echo ""
            echo "Usage: $0 --source-platform <platform> --source-token <token> --cnb-org <org> --cnb-token <token> [options]"
            echo ""
            echo "Required:"
            echo "  --source-platform    Source platform: coding/github/gitlab/gitee/aliyun/cnb/gongfeng/huaweicloud/common"
            echo "  --source-token       Source platform access token"
            echo "  --cnb-org            CNB root organization name"
            echo "  --cnb-token          CNB access token"
            echo ""
            echo "Optional:"
            echo "  --source-url         Source platform URL (default: auto-detect)"
            echo "  --source-repo        Specific repos to migrate (comma-separated)"
            echo "  --source-project     CODING project names (comma-separated, when migrate-type=project)"
            echo "  --source-ak          HuaweiCloud AK (when source-platform=huaweicloud)"
            echo "  --source-sk          HuaweiCloud SK (when source-platform=huaweicloud)"
            echo "  --source-region      HuaweiCloud region (default: cn-north-4)"
            echo "  --source-organizationid  Aliyun organization ID"
            echo "  --source-username    Common platform username"
            echo "  --source-password    Common platform password"
            echo "  --source-group       CNB source group (when migrating from CNB to CNB)"
            echo "  --cnb-url            CNB URL (default: https://cnb.cool)"
            echo "  --migrate-type       Migration type: team/project/repo (default: team)"
            echo "  --concurrency        Concurrent migration count (default: 5, max: 10)"
            echo "  --force-push         Force push to CNB (true/false, default: false) ⚠️ DANGEROUS"
            echo "  --skip-exists        Skip existing repos on CNB (true/false, default: false)"
            echo "  --lfs-migrate        Use LFS migrate for large files (true/false, default: true)"
            echo "  --rebase             Use git rebase for sync (true/false, default: false) ⚠️ DANGEROUS"
            echo "  --allow-incomplete-push  Allow incomplete LFS push (true/false, default: false) ⚠️ DANGEROUS"
            echo "  --log-level          Log level: debug/info/warn/error (default: info)"
            echo "  --allow-select-repos Allow selecting specific repos (true/false, default: false)"
            echo "  --download-only      Only download repos, don't push to CNB (true/false, default: false)"
            echo "  --workspace          Custom workspace directory (default: \$HOME/code-import-workspace)"
            echo ""
            echo "Examples:"
            echo "  # Migrate all repos from CODING"
            echo "  $0 --source-platform coding --source-token xxx --cnb-org myorg --cnb-token xxx"
            echo ""
            echo "  # Migrate specific GitHub repos"
            echo "  $0 --source-platform github --source-token xxx --cnb-org myorg --cnb-token xxx --source-repo 'user/repo1,user/repo2'"
            echo ""
            echo "  # Migrate from HuaweiCloud"
            echo "  $0 --source-platform huaweicloud --source-token xxx --source-ak xxx --source-sk xxx --source-region cn-north-4 --cnb-org myorg --cnb-token xxx"
            exit 0
            ;;
        *)
            log_error "Unknown option: $1"
            exit 1
            ;;
    esac
done

# Validate required parameters
if [[ -z "$SOURCE_PLATFORM" ]]; then
    log_error "Missing required parameter: --source-platform"
    exit 1
fi

if [[ -z "$CNB_ROOT_ORGANIZATION" ]]; then
    log_error "Missing required parameter: --cnb-org"
    exit 1
fi

if [[ -z "$CNB_TOKEN" ]]; then
    log_error "Missing required parameter: --cnb-token"
    exit 1
fi

# 危险选项二次确认
DANGER_OPTIONS=()
[[ "$MIGRATE_FORCE_PUSH" == "true" ]] && DANGER_OPTIONS+=("强制推送 (force-push): 将强制覆盖 CNB 侧仓库历史")
[[ "$MIGRATE_REBASE" == "true" ]] && DANGER_OPTIONS+=("Rebase 模式 (rebase): 将使用 git rebase 同步，如遇冲突需人工解决")
[[ "$MIGRATE_ALLOW_INCOMPLETE_PUSH" == "true" ]] && DANGER_OPTIONS+=("不完整推送 (allow-incomplete-push): 可能忽略损坏的 LFS 文件，导致数据不完整")

if [[ ${#DANGER_OPTIONS[@]} -gt 0 ]]; then
    log_warn "⚠️  检测到以下危险选项："
    for opt in "${DANGER_OPTIONS[@]}"; do
        echo -e "${YELLOW}    - $opt${NC}"
    done
    echo ""
    log_warn "⚠️  这些操作可能导致数据丢失或损坏！"
    echo ""
    read -p "是否确认继续执行？(输入 yes 确认): " CONFIRM
    if [[ "$CONFIRM" != "yes" ]]; then
        log_error "用户取消执行"
        exit 1
    fi
    log_info "用户已确认危险操作，继续执行..."
    echo ""
fi

# Set default SOURCE_URL based on platform
if [[ -z "$SOURCE_URL" ]]; then
    case $SOURCE_PLATFORM in
        coding)
            SOURCE_URL="https://e.coding.net"
            ;;
        github)
            SOURCE_URL="https://github.com"
            ;;
        gitlab)
            SOURCE_URL="https://gitlab.com"
            ;;
        gitee)
            SOURCE_URL="https://gitee.com"
            ;;
        aliyun)
            SOURCE_URL="https://codeup.aliyun.com"
            ;;
        cnb)
            SOURCE_URL="https://cnb.cool"
            ;;
        gongfeng)
            SOURCE_URL="https://git.woa.com"
            ;;
        gitea)
            # Gitea 通常是自建实例，需用户通过 --source-url 指定
            log_error "Gitea requires --source-url to specify the instance URL"
            exit 1
            ;;
        huaweicloud)
            SOURCE_URL="https://codearts.devcloud.${SOURCE_REGION}.huaweicloud.com"
            ;;
        common)
            SOURCE_URL="https://common.com"
            ;;
        *)
            log_error "Unknown source platform: $SOURCE_PLATFORM"
            exit 1
            ;;
    esac
fi

# Validate HuaweiCloud parameters
if [[ "$SOURCE_PLATFORM" == "huaweicloud" ]]; then
    if [[ -z "$SOURCE_AK" || -z "$SOURCE_SK" ]]; then
        log_error "HuaweiCloud requires --source-ak and --source-sk"
        exit 1
    fi
fi

# Validate Aliyun parameters
if [[ "$SOURCE_PLATFORM" == "aliyun" ]]; then
    if [[ -z "$SOURCE_ORGANIZATIONID" ]]; then
        log_error "Aliyun requires --source-organizationid"
        exit 1
    fi
fi

# Build docker run command
DOCKER_CMD="docker run --rm"

# Add environment variables
DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_PLATFORM=\"$SOURCE_PLATFORM\""
DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_URL=\"$SOURCE_URL\""
DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_TOKEN=\"$SOURCE_TOKEN\""
DOCKER_CMD="$DOCKER_CMD -e PLUGIN_CNB_ROOT_ORGANIZATION=\"$CNB_ROOT_ORGANIZATION\""
DOCKER_CMD="$DOCKER_CMD -e PLUGIN_CNB_TOKEN=\"$CNB_TOKEN\""

# Optional parameters
[[ -n "$SOURCE_REPO" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_REPO=\"$SOURCE_REPO\""
[[ -n "$SOURCE_PROJECT" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_PROJECT=\"$SOURCE_PROJECT\""
[[ -n "$SOURCE_AK" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_AK=\"$SOURCE_AK\""
[[ -n "$SOURCE_SK" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_SK=\"$SOURCE_SK\""
[[ -n "$SOURCE_REGION" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_REGION=\"$SOURCE_REGION\""
[[ -n "$SOURCE_ORGANIZATIONID" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_ORGANIZATIONID=\"$SOURCE_ORGANIZATIONID\""
[[ -n "$SOURCE_USERNAME" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_USERNAME=\"$SOURCE_USERNAME\""
[[ -n "$SOURCE_PASSWORD" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_PASSWORD=\"$SOURCE_PASSWORD\""
[[ -n "$SOURCE_GROUP" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_SOURCE_GROUP=\"$SOURCE_GROUP\""
[[ -n "$CNB_URL" && "$CNB_URL" != "https://cnb.cool" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_CNB_URL=\"$CNB_URL\""
[[ -n "$MIGRATE_TYPE" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_MIGRATE_TYPE=\"$MIGRATE_TYPE\""
[[ -n "$MIGRATE_CONCURRENCY" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_MIGRATE_CONCURRENCY=\"$MIGRATE_CONCURRENCY\""
[[ "$MIGRATE_FORCE_PUSH" == "true" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_MIGRATE_FORCE_PUSH=\"true\""
[[ "$MIGRATE_REBASE" == "true" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_MIGRATE_REBASE=\"true\""
[[ "$MIGRATE_ALLOW_INCOMPLETE_PUSH" == "true" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_MIGRATE_ALLOW_INCOMPLETE_PUSH=\"true\""
[[ "$MIGRATE_SKIP_EXISTS_REPO" == "true" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_MIGRATE_SKIP_EXISTS_REPO=\"true\""
[[ "$MIGRATE_USE_LFS_MIGRATE" == "false" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_MIGRATE_USE_LFS_MIGRATE=\"false\""
[[ -n "$MIGRATE_LOG_LEVEL" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_MIGRATE_LOG_LEVEL=\"$MIGRATE_LOG_LEVEL\""
[[ "$MIGRATE_ALLOW_SELECT_REPOS" == "true" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_MIGRATE_ALLOW_SELECT_REPOS=\"true\""
[[ "$MIGRATE_DOWNLOAD_ONLY" == "true" ]] && DOCKER_CMD="$DOCKER_CMD -e PLUGIN_MIGRATE_DOWNLOAD_ONLY=\"true\""

# Add volume mount
DOCKER_CMD="$DOCKER_CMD -v \$(pwd):\$(pwd) -w \$(pwd)"

# Add image (使用 CNB 镜像源，更稳定)
DOCKER_CMD="$DOCKER_CMD docker.cnb.cool/cnb/plugins/cnbcool/code-import:latest"

# 设置工作目录
if [[ -z "$WORKSPACE" ]]; then
    WORKSPACE="$DEFAULT_WORKSPACE"
fi

# 创建工作目录
mkdir -p "$WORKSPACE"
cd "$WORKSPACE"

log_info "Starting migration..."
log_info "Source Platform: $SOURCE_PLATFORM"
log_info "Source URL: $SOURCE_URL"
log_info "CNB Organization: $CNB_ROOT_ORGANIZATION"
log_info "Concurrency: $MIGRATE_CONCURRENCY"
log_info "Workspace: $WORKSPACE"
echo ""

# Execute docker command
eval $DOCKER_CMD

log_info "Migration completed!"
