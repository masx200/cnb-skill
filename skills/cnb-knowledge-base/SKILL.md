---
name: cnb-knowledge-base
description: 查询 CNB 云原生构建平台相关文档。当用户询问 CNB 平台的使用方法、功能介绍、操作指南、配置说明、最佳实践时使用。支持查询代码托管、制品库、AI 助手、云原生开发、云原生构建（CI/CD）、开发者工具等所有 CNB 官方文档。关键词：CNB文档、CNB帮助、CNB知识库、CNB使用方法、CNB教程、CNB指南、云原生构建文档、CNB配置、CNB操作指南。
allowed-tools: WebFetch
---

# CNB 知识库

自动查询 CNB 云原生构建平台官方文档，为用户提供准确的使用指引和操作说明。

## 文档来源

> 下方 URL 中的 `${CNB_WEB_PROTOCOL}` 和 `${CNB_WEB_HOST}` 为环境变量，使用前先 `echo` 获取实际值再拼接。

CNB 官方文档站点：`${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}`

提供两种文档索引：

| 索引 | URL | 说明 |
|------|-----|------|
| 增量索引 | `${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/llms.txt` | 文档目录索引，包含所有文档的标题和路径链接 |
| 全量文档 | `${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/llms-full.txt` | 包含所有文档的完整内容（体积较大） |

## 文档覆盖范围

CNB 文档涵盖以下主要领域：

- **指南**：创建仓库、Git 认证、迁移工具、角色权限、访问令牌、部署令牌
- **代码托管**：密钥仓库、元数据、ISSUE 模板、分类标签、UI 定制
- **制品库**：Docker、Helm、Maven、npm、PyPI、Cargo、Nuget、Composer、ohpm 等 12 种制品库
- **AI 助手**：AI 助手简介、知识库、MCP Server、Code Wiki
- **云原生开发**：开发环境、端口预览、IDE 客户端（VSCode/Cursor/JetBrains）、容器模式
- **云原生构建**：流水线配置、触发规则、语法手册、构建环境、环境变量、插件、缓存、定时任务、部署流程
- **开发者**：徽章、Open API
- **OAuth 授权**：用户授权、OAuth 应用创建
- **其他**：FAQ、定价、SLA、任务集等

## 使用流程

### 第一步：分析用户问题

仔细分析用户提出的问题，提取关键词，判断用户想了解哪个领域的文档。

### 第二步：获取文档索引

使用 WebFetch 获取文档目录索引：

```
WebFetch url: ${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/llms.txt
prompt: 列出所有文档的标题和路径链接，帮我找到与「{用户问题的关键词}」相关的文档路径
```

### 第三步：获取具体文档内容

根据索引中匹配到的文档路径，拼接完整 URL 并获取文档内容：

```
WebFetch url: ${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}{文档路径}
prompt: 提取这篇文档的完整内容，保留代码示例和配置说明
```

**注意**：索引中的路径格式为 `/zh/category/topic.md`，拼接后完整 URL 为 `${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/category/topic.md`。

### 第四步：整理并回答

将获取到的文档内容进行整理，根据用户的具体问题：
1. 提取与用户问题最相关的内容
2. 保留重要的代码示例和配置片段
3. 用清晰易懂的方式呈现给用户
4. 如果内容较长，进行适当的精简和总结，同时提供原文档链接供用户深入阅读

## 注意事项

- 如果增量索引中没有找到相关文档，可以尝试使用全量文档 `${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/llms-full.txt` 进行搜索
- 如果一个文档无法完全回答用户问题，可以获取多个相关文档进行综合回答
- 始终优先使用官方文档内容回答，不要臆造信息
- 回答时附带文档来源链接，方便用户查阅原文
