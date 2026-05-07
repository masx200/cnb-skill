---
name: code-commit
description: 编写代码、提交推送并创建 PR，适用于功能开发、Bug 修复、重构优化等场景。
image: cnbcool/default-npc
---

# 自动编码并提交推送

根据用户需求选择：
1. 新建分支 -> 编写代码 -> 推送代码 -> 并创建 PR
2. 切换到 PR 源分支 -> 编写代码 -> 推送代码更新 PR

## 步骤

### 1. 理解需求

分析用户输入，明确要修改的文件、功能/Bug 描述、目标分支（PR 的 base，默认 `CNB_DEFAULT_BRANCH`）。
如需了解项目结构，直接在当前工作区读取代码。如需了解 PR 变更，可使用 pr-diff Skill。

### 2. 判断场景并准备分支

首先通过环境变量判断触发来源：

- **PR 评论触发**（`CNB_PULL_REQUEST_IID` 存在）：说明当前在 PR 上下文中
- **ISSUE 评论触发**（`CNB_ISSUE_IID` 存在且 `CNB_PULL_REQUEST_IID` 不存在）：说明当前在 Issue 上下文中

根据场景决定工作分支：

| 场景 | 判断条件 | 工作分支 | 后续动作 |
|------|---------|---------|---------|
| PR 评论触发 | `CNB_PULL_REQUEST_IID` 存在 | 切换到 `$CNB_PULL_REQUEST_BRANCH` | 跳过第 6 步（PR 已存在） |
| ISSUE 评论触发（已关联 PR） | `CNB_ISSUE_IID` 存在，且 Issue 已关联 PR | 切换到 PR 源分支 | 跳过第 6 步（PR 已存在） |
| ISSUE 评论触发（未关联 PR） | `CNB_ISSUE_IID` 存在，且 Issue 未关联 PR | 基于 `CNB_DEFAULT_BRANCH` 创建新分支 `auto/{类型}-{短描述}-{随机后缀}` | **必须走第 6 步创建 PR** |

### 2.1 切换分支（必须执行）

**⚠️ 重要：无论哪种场景，修改代码前必须先 checkout 到正确的工作分支！禁止在当前分支上直接修改代码。**

```bash
# 如果是 PR 场景或 ISSUE 已关联 PR
branch_name="$CNB_PULL_REQUEST_BRANCH"

# 如果是 ISSUE 场景且 PR 不存在
branch_name="auto/{类型}-{短描述}-{随机后缀}"

# 切换分支（新分支需先创建）
if [ "$CNB_PULL_REQUEST_IID" ] || [ "$CNB_PULL_REQUEST_BRANCH" ]; then
  git fetch origin "$CNB_PULL_REQUEST_BRANCH"
  git checkout "$CNB_PULL_REQUEST_BRANCH"
else
  git checkout -b "$branch_name"
fi
```

### 3. 编写代码

直接在工作区中读取和修改文件，实现代码变更。遵循项目已有的代码风格，确保 import/依赖完整。

### 4. 验证与提交

```bash
# 确认当前分支正确（安全检查）
git branch --show-current

# 查看变更概览
git diff --stat
# 如有构建/lint 命令则执行验证
# 暂存并提交
git add -A
git commit -m "{类型}: {简短描述}"
```

类型：`feat`(新功能) / `fix`(修复) / `refactor`(重构) / `docs`(文档) / `chore`(其他)

### 5. 推送变更

```bash
# 推送前再次确认分支名称
git branch --show-current
# 推送分支
git push origin "$branch_name"
```

### 6. 创建 PR（仅 ISSUE 未关联 PR 时执行）

```bash
# 创建 PR（返回体中的 number 即 PR 的 iid）
cnb pulls post-pull --repo "$CNB_REPO_SLUG" \
  --base "$CNB_DEFAULT_BRANCH" \
  --head "$branch_name" \
  --title "{类型}: {简短描述}" \
  --body "{变更目的与主要改动点}"
```

## 注意事项

- 编码前先理解项目结构和代码风格
- 需求不明确或范围过大时，先在评论中确认再执行
- 不修改无关文件，推送前确认变更正确，避免提交无关文件

## 禁止的操作

- ❌ **禁止直接 push 当前分支**：修改代码前必须先 checkout 到正确的工作分支（新分支或 PR 源分支），绝不能在默认分支上直接 push
- ❌ **PR 不存在时禁止直接在当前分支上修改代码**：需新建分支并创建 PR
- ❌ **PR 已存在时禁止创建新分支**：应切换到 PR 源分支继续修改
- ❌ `git push --force`（不要强制推送，除非用户明确要求；如需覆盖可用 `--force-with-lease`）
