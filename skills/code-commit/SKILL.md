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
- 其它情况：基于当前分支创建新分支 `auto/{类型}-{短描述}-{随机后缀}`，**后续必须走第 6 步创建 PR**

> ⚠️ 若当前分支是受保护分支，禁止直接提交/推送，必须切出新分支并最终创建 PR。
> 判断方式（直接用 `get-branch` 返回的 `protected` 字段，平台已合并仓库级 + 组织级 + 根组织级所有规则）：
> ```bash
> current=$(git rev-parse --abbrev-ref HEAD)
> protected=$(cnb git get-branch --repo "$CNB_REPO_SLUG" --branch "$current" --verbose \
>   | jq -r '.data.protected // false')
> # protected=true → 当前分支受保护，必须切出新分支并最终建 PR
> ```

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

- ❌ 向受保护分支直接 `commit` / `push`（受保护分支通过 `cnb git get-branch` 的 `protected` 字段动态识别，不要假设只有 `main`/`master`）
- ❌ `git push --force`（不要强制推送，除非用户明确要求；如需覆盖可用 `--force-with-lease`）
- ❌ 新建分支场景下省略第 6 步创建 PR
