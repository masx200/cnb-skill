---
name: code-commit
description: 编写代码并提交推送。支持在当前分支或 PR 源分支上修改代码、实现功能、修复 Bug、重构优化，提交并推送变更，必要时创建新 PR。
allowed-tools: Bash,Read,Write,Edit,Glob,Grep
---

# 自动编码并提交推送

根据用户需求自动编写代码，提交变更并推送到远程分支。若需要可创建新 PR。

## 步骤

### 1. 理解需求

分析用户输入，明确要修改的文件、功能/Bug 描述、目标分支（默认当前分支）。
如需了解项目结构，直接在当前工作区读取代码。如需了解 PR 变更，可使用 pr-diff Skill

### 2. 判断场景并准备分支

根据触发场景决定工作分支：

- PR 评论触发（`CNB_PULL_REQUEST_IID` 存在）：切换到 PR 源分支 `CNB_PULL_REQUEST_BRANCH`，在此分支上继续修改
- 用户指定了分支或 PR：切换到对应分支继续开发
- 需要新建分支时：基于当前分支创建新分支 `auto/{类型}-{短描述}-{随机后缀}`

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

### 6. 创建 PR（可选，仅新建分支时需要）

如果是新建的分支，可创建 PR：

```bash
# 创建 PR（CNB_API_ENDPOINT、CNB_REPO_SLUG、CNB_TOKEN 为平台预置环境变量）
curl -s -X POST "${CNB_API_ENDPOINT}/${CNB_REPO_SLUG}/-/pulls" \
  -H "Accept: application/vnd.cnb.api+json" \
  -H "Authorization: Bearer $CNB_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"base\":\"$target_branch\",\"head\":\"$branch_name\",\"title\":\"{类型}: {简短描述}\",\"body\":\"{变更目的与主要改动点}\"}"
```

pr 页面地址："${CNB_WEB_ENDPOINT}/${CNB_REPO_SLUG}/-/pulls/${iid}"

## 注意事项

- 编码前先理解项目结构和代码风格
- 需求不明确或范围过大时，先在评论中确认再执行
- 不修改无关文件，推送前确认变更正确，避免提交无关文件

## 禁止的操作

- ❌ `git push origin main`（不要直接推送到主分支，除非用户主动要求）
- ❌ `git push --force`（不要强制推送，除非用户明确要求；如需覆盖可用 `--force-with-lease`）
