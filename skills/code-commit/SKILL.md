---
name: code-commit
description: 编写代码并提交推送。通过新建分支并创建 PR 的方式提交变更，支持实现功能、修复 Bug、重构优化等。
allowed-tools: Bash,Read,Write,Edit,Glob,Grep
---

# 自动编码并提交推送

根据用户需求自动编写代码，**始终通过新建分支 + 创建 PR 的方式**提交变更，禁止在当前分支直接 push。

## 步骤

### 1. 理解需求

分析用户输入，明确要修改的文件、功能/Bug 描述、目标分支（PR 的 base，默认当前分支）。
如需了解项目结构，直接在当前工作区读取代码。如需了解 PR 变更，可使用 pr-diff Skill

### 2. 准备分支

> ⚠️ **强制规则**：无论当前分支是什么、是否受保护，都必须通过"新建分支 + 创建 PR"的方式提交，**严禁在当前分支直接 commit/push**。

根据触发场景决定工作分支：

- **PR 评论触发**（`CNB_PULL_REQUEST_IID` 存在）：切换到 PR 源分支 `CNB_PULL_REQUEST_BRANCH`，在此分支上继续修改（此场景 PR 已存在，跳过第 6 步）
- **其它所有情况**（包括用户指定基于某分支开发）：基于目标分支创建新分支 `auto/{类型}-{短描述}-{随机后缀}`，**后续必须走第 6 步创建 PR**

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

pr 页面地址："${CNB_WEB_ENDPOINT}/${CNB_REPO_SLUG}/-/pulls/${iid}"

## 注意事项

- 编码前先理解项目结构和代码风格
- 需求不明确或范围过大时，先在评论中确认再执行
- 不修改无关文件，推送前确认变更正确，避免提交无关文件

## 禁止的操作

- ❌ 在当前分支直接 `commit` / `push`（除"PR 评论触发"场景外，必须新建分支并创建 PR）
- ❌ `git push --force`（不要强制推送，除非用户明确要求；如需覆盖可用 `--force-with-lease`）
- ❌ 新建分支场景下省略第 6 步创建 PR
