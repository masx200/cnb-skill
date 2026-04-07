---
name: cnb-skills
description: CNB 平台的 CodeBuddy 技能集合索引，包含 API 交互、知识库查询、代码评审、PR 管理、CI/CD 诊断、TAPD 资源获取等全量技能。
---

# CNB Skills 索引

本目录包含 CNB 平台的 CodeBuddy 技能集合，每个子目录为一个独立技能。

## 技能列表

| 技能 | name | 说明 |
|:------|:------|:------|
| [cnb-api](cnb-api/) | cnb-api | 提供与 CNB OpenAPI 的完整交互能力，支持项目、组织、代码仓库、Issue、PR、合并请求、流水线、制品库等核心功能的增删改查操作。适用于开发协作、代码管理和 CI/CD 流程管理场景 |
| [cnb-knowledge-base](cnb-knowledge-base/) | cnb-knowledge-base | 查询 CNB 云原生构建平台相关文档。当用户询问 CNB 平台的使用方法、功能介绍、操作指南、配置说明、最佳实践时使用。支持查询代码托管、制品库、AI 助手、云原生开发、云原生构建（CI/CD）、开发者工具等所有 CNB 官方文档 |
| [code-review](code-review/) | code-review | PR 代码评审。当用户请求 review、评审、审查代码或 PR 时使用。此技能提供标准化评审流程：获取 diff、按优先级检查安全漏洞/Bug/代码质量、输出结构化 JSON 结果、通过 API 发送行级评论 |
| [code-to-pr](code-to-pr/) | code-to-pr | 编写代码并提交，更新或创建 PR（即合并请求）。当用户请求实现功能、修复 Bug、修改代码、重构、优化时使用 |
| [diagnose-pr-pipeline](diagnose-pr-pipeline/) | diagnose-pr-pipeline | 用于获取 CNB 平台合并请求（PR）报错的详细信息。当 PR 触发的 CI 流水线出现失败、报错、构建异常等情况时，可逐步定位具体报错原因 |
| [dialog-ci-log](dialog-ci-log/) | dialog-ci-log | 传入流水线的 sn，查询 CI 流水线的错误日志。当用户提供 CI 构建链接或 sn 编号，想查看流水线报错、构建失败原因时使用 |
| [pr-diff](pr-diff/) | pr-diff | 获取 PR 的 diff 变更信息。当需要查看 PR 代码变更、获取文件差异时使用此技能 |
| [pr-summary](pr-summary/) | pr-summary | PR 变更总结工具。仅用于合并请求（PR）场景。当用户请求总结 PR 变更、概述改动内容、生成变更说明时使用 |
| [tapd-resource-fetcher](tapd-resource-fetcher/) | tapd-resource-fetcher | 获取 TAPD SaaS 环境资源。当用户提供 TAPD 链接或提及 TAPD 需求/缺陷/任务/迭代时使用。支持获取需求、缺陷、任务、迭代类型资源 |
| [npc-delegate](npc-delegate/) | npc-delegate | 指挥 NPC 干活。当用户在 Issue 或 PR 中 @npc 让其完成开发任务（写代码、修 Bug、提 PR 等）时使用。此技能提供 NPC 工作模式指南，确保 NPC 具备执行代码变更的权限 |
| [text-path-converter](text-path-converter/) | text-path-converter | 读取 CNB ISSUE 或合并请求的内容时使用。将描述、评论、Review 中包含的相对路径转换为绝对路径，避免因路径歧义导致误读，支持纯文本与 Markdown 格式 |
