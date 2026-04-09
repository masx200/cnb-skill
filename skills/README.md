# CNB Skills

CNB 平台的 CodeBuddy 技能集合，每个子目录为一个独立技能。

## 技能列表

### API 与知识库

| 技能 | 说明 |
|:------|:------|
| [cnb-api](cnb-api/) | CNB OpenAPI 交互，支持仓库、Issue、PR、流水线、制品库等全量 API 操作 |
| [cnb-knowledge-base](cnb-knowledge-base/) | 查询 CNB 平台官方文档，覆盖代码托管、制品库、AI 助手、CI/CD 等使用指南 |

### 代码与提交

| 技能 | 说明 |
|:------|:------|
| [code-commit](code-commit/) | 编写代码并提交推送，支持在当前分支或 PR 源分支上修改、提交，必要时创建新 PR |
| [code-review](code-review/) | PR 代码评审，自动检测安全漏洞、Bug、代码质量问题，发送行级评论 |

### PR 相关

| 技能 | 说明 |
|:------|:------|
| [pr-diff](pr-diff/) | 获取 PR 代码变更差异，支持文件列表、统计和完整 diff |
| [pr-summary](pr-summary/) | 生成 PR 变更摘要，按模块和变更类型结构化输出 |

### CI/CD

| 技能 | 说明 |
|:------|:------|
| [cnb-pipeline](cnb-pipeline/) | 编写 CNB 云原生构建流水线配置（.cnb.yml），覆盖触发规则、构建环境、阶段任务、插件配置 |
| [diagnose-ci-pipeline](diagnose-ci-pipeline/) | CI 流水线失败诊断，支持多入口触发，深度分析根因，给出修复建议 |

### 工具

| 技能 | 说明 |
|:------|:------|
| [upload-attachment](upload-attachment/) | 上传附件到 Issue 或 PR，支持图片和普通文件，返回 Markdown 附件链接 |
| [text-path-converter](text-path-converter/) | 将 Issue/PR 内容中的相对路径转换为绝对 URL |
| [npc-delegate](npc-delegate/) | 指挥 NPC 干活，提供工作模式开启指南，确保 NPC 具备代码变更权限 |
| [tapd-resource-fetcher](tapd-resource-fetcher/) | 获取 TAPD SaaS 资源（需求、缺陷、任务、迭代） |
