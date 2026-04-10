---
name: cnb-skill
description: CNB 平台技能索引。根据用户意图自动匹配并调用合适的子技能，覆盖 API 操作、知识库查询、代码提交、代码评审、PR 差异与摘要、流水线配置与诊断、附件上传、路径转换、NPC 指挥、TAPD 资源获取等场景。
---

# CNB 技能索引

根据用户的需求，匹配并调用最合适的 CNB 子技能。

## 技能列表

### API 与知识库

| 技能 | 说明 | 适用场景 |
|:------|:------|:------|
| cnb-api | CNB OpenAPI 交互，支持仓库、Issue、PR、流水线、制品库等全量 API 操作 | 需要调用 CNB 平台 API、查询或操作平台资源时 |
| cnb-knowledge-base | 查询 CNB 平台官方文档，覆盖代码托管、制品库、AI 助手、CI/CD 等使用指南 | 用户询问 CNB 平台使用方法、功能介绍、操作指南时 |

### 代码与提交

| 技能 | 说明 | 适用场景 |
|:------|:------|:------|
| code-commit | 编写代码并提交推送，支持在当前分支或 PR 源分支上修改、提交，必要时创建新 PR | 需要修改代码、实现功能、修复 Bug 并提交推送时 |
| code-review | PR 代码评审，自动检测安全漏洞、Bug、代码质量问题，发送行级评论 | 用户请求 review、评审、审查代码或 PR 时 |

### PR 相关

| 技能 | 说明 | 适用场景 |
|:------|:------|:------|
| pr-diff | 获取 PR 代码变更差异，支持文件列表、统计和完整 diff | 需要查看 PR 代码变更、获取文件差异时 |
| pr-summary | 生成 PR 变更摘要，按模块和变更类型结构化输出 | 用户请求总结 PR 变更、概述改动内容时 |

### CI/CD

| 技能 | 说明 | 适用场景 |
|:------|:------|:------|
| cnb-pipeline | 编写 CNB 云原生构建流水线配置（.cnb.yml），覆盖触发规则、构建环境、阶段任务、插件配置 | 需要生成或修改 .cnb.yml 流水线配置时 |
| diagnose-ci-pipeline | CI 流水线失败诊断，支持多入口触发，深度分析根因，给出修复建议 | 流水线失败、CI 报错、构建失败需要诊断时 |

### 工具

| 技能 | 说明 | 适用场景 |
|:------|:------|:------|
| upload-attachment | 上传附件到 Issue 或 PR，支持图片和普通文件，返回 Markdown 附件链接 | 需要在 Issue 或 PR 中上传文件或图片时 |
| text-path-converter | 将 Issue/PR 内容中的相对路径转换为绝对 URL | 读取 Issue 或 PR 内容时需要解析相对路径 |
| npc-delegate | 指挥 NPC 干活，提供工作模式开启指南，确保 NPC 具备代码变更权限 | 用户在 Issue 或 PR 中 @npc 让其完成开发任务时 |
| tapd-resource-fetcher | 获取 TAPD SaaS 资源（需求、缺陷、任务、迭代） | 用户提供 TAPD 链接或提及 TAPD 资源时 |

## 路由规则

根据用户意图匹配技能：

1. **API 操作**（查询仓库、操作 Issue/PR、管理流水线等）→ 使用 `cnb-api`
2. **平台文档查询**（CNB 怎么用、功能说明、操作指南）→ 使用 `cnb-knowledge-base`
3. **写代码并提交**（实现功能、修 Bug、提交推送）→ 使用 `code-commit`
4. **代码评审**（review、审查 PR）→ 使用 `code-review`
5. **查看 PR 变更**（diff、文件变更列表）→ 使用 `pr-diff`
6. **总结 PR 变更**（摘要、变更说明）→ 使用 `pr-summary`
7. **编写流水线配置**（.cnb.yml、CI/CD 配置）→ 使用 `cnb-pipeline`
8. **诊断流水线失败**（构建报错、CI 失败）→ 使用 `diagnose-ci-pipeline`
9. **上传附件**（图片、文件上传到 Issue/PR）→ 使用 `upload-attachment`
10. **路径转换**（Issue/PR 中的相对路径解析）→ 使用 `text-path-converter`
11. **指挥 NPC**（@npc 完成任务）→ 使用 `npc-delegate`
12. **TAPD 资源**（获取需求、缺陷、任务）→ 使用 `tapd-resource-fetcher`

## 使用方式

分析用户的需求，根据上述路由规则选择合适的子技能并调用。如果需求涉及多个技能，按依赖顺序依次调用。
