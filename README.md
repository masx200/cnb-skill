# CNB Skill

一个基于OpenAPI Swagger自动生成的Skill，提供与CNB（Cloud Native Build）平台的完整交互能力。

## 功能特性

- ✅ 支持CNB OpenAPI的完整交互
- ✅ 自动生成的项目管理功能
- ✅ 代码仓库、Issue、PR管理
- ✅ 流水线和制品库操作
- ✅ 开发协作和CI/CD流程管理

## 运行环境要求

- Node.js 20.x 及以上版本

该skills依赖cnb-cli工具库，在使用该skills前，请先在环境中安装cnb-cli

```bash
npm install cnb-cli --registry=https://npm.cnb.cool/cnb/skills/cnb-cli/-/packages/ -g
```

### 一键安装（推荐）

如果你正在使用 AI 智能体（如 CodeBuddy），可以直接复制以下提示词发给智能体，它会自动帮你完成全局安装：

```
请帮我全局安装 cnb-cli 工具，执行以下命令：

npm install cnb-cli --registry=https://npm.cnb.cool/cnb/skills/cnb-cli/-/packages/ -g

安装完成后，请运行 cnb --help 验证是否安装成功。
```

## 安装方式

### 使用Skills工具安装（推荐）

1. 首先安装Skills工具：
```bash
npm install skills -g
```

2. 通过Skills工具安装cnb-skill到工作目录：
```bash
npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --agent codebuddy -y --copy
```

## 使用说明

安装完成后，您可以通过CodeBuddy代理使用cnb-skill的所有功能，包括：

- 项目和组织管理
- 代码仓库操作
- Issue和PR管理
- 合并请求处理
- 流水线管理
- 制品库操作

## 关键词

CNB、云原生构建、组织、代码仓库、Issue、PR、合并请求、流水线、制品库

## 支持的操作

- 查询、新增、修改、删除
- 评论、合并、审批等协作功能

## 环境变量

| 变量名 | 描述 | 是否必需 | 示例值 |
|--------|------|----------|--------|
| CNB_TOKEN | 访问凭证 | 必须 | - |
| CNB_API_ENDPOINT | API端点地址 | 必须 | https://api.cnb.cool |
| CNB_BRANCH | 默认分支 | 选填 | main |


## 临时文件

本skill当遇到需要拉取图片进行分析时，可能会生成临时文件。临时文件通过`os.tmpdir()`获取。具体看运行系统的临时文件路径。