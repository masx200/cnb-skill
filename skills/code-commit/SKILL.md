---
name: code-commit
description: 编写代码、提交推送并创建 PR，适用于功能开发、Bug 修复、重构优化等场景。
image: cnbcool/default-npc
---

# 自动编码并提交推送

根据用户需求选择：
1. 新建分支 -> 编写代码 -> 推送代码 -> 并创建 PR
2. 切换到 PR 源分支 -> 编写代码 -> 推送代码更新 PR

## 场景判断

通过以下环境变量判断当前触发场景：

| 场景 | 判断条件 | 关键变量 |
|------|---------|---------|
| PR 触发 | `CNB_PULL_REQUEST_IID` 存在 | `CNB_PULL_REQUEST_IID`、`CNB_PULL_REQUEST_BRANCH` |
| Issue 触发 | `CNB_ISSUE_IID` 存在且 `CNB_PULL_REQUEST_IID` 不存在 | `CNB_ISSUE_IID` |
| 其他 | 以上均不存在 | `CNB_EVENT`、`CNB_BRANCH` |

> ⚠️ **禁止直接 push 当前分支**：无论哪种场景，都不得在未新建分支的情况下直接 push 代码。必须新建分支或切换到已有 PR 的源分支。

## 步骤

### 1. 理解需求

分析用户输入，明确要修改的文件、功能/Bug 描述、目标分支（PR 的 base，默认当前分支）。
如需了解项目结构，直接在当前工作区读取代码。如需了解 PR 变更，可使用 pr-diff Skill

### 2. 判断场景并准备分支

根据触发场景决定工作分支（参考上方「场景判断」）：

- **PR 触发**（`CNB_PULL_REQUEST_IID` 存在）：切换到 PR 源分支 `CNB_PULL_REQUEST_BRANCH`，在此分支上继续修改（此场景 PR 已存在，跳过第 6 步）
- **Issue 触发 + PR 已存在**：通过 Issue 关联信息找到 PR，切换到 PR 源分支继续开发
- **Issue 触发 + PR 不存在**：基于目标分支创建新分支 `auto/{类型}-{短描述}-{随机后缀}`，**后续必须走第 6 步创建 PR**
- **其他场景**：同「Issue 触发 + PR 不存在」逻辑，必须新建分支

### 3. 编写代码

直接在工作区中读取和修改文件，实现代码变更。遵循项目已有的代码风格，确保 import/依赖完整。

### 4. 验证与提交

```bash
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
# 推送分支
git push origin "$branch_name"
```

### 6. 创建 PR（新建分支场景必须执行）

```bash
# 创建 PR（返回体中的 number 即 PR 的 iid）
cnb pulls post-pull --repo "$CNB_REPO_SLUG" \
  --base "$target_branch" \
  --head "$branch_name" \
  --title "{类型}: {简短描述}" \
  --body "{变更目的与主要改动点}"
```

## 注意事项

- 编码前先理解项目结构和代码风格
- 需求不明确或范围过大时，先在评论中确认再执行
- 不修改无关文件，推送前确认变更正确，避免提交无关文件

## 禁止的操作

- ❌ **禁止直接 push 当前分支**：无论任何场景，都不得在当前分支（如 `main`）上直接 push 代码，必须新建分支或切换到已有 PR 的源分支
- ❌ `git push --force`（不要强制推送，除非用户明确要求；如需覆盖可用 `--force-with-lease`）
