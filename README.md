# CNB Skills

CNB 平台技能集合，在一个仓库中维护多个 CodeBuddy Skill，可通过 `npx skills` 便捷安装。

## 包含的 Skills

| Skill | 描述 |
|-------|------|
| **cnb-skill** | 提供与 CNB OpenAPI 的完整交互能力，支持项目、组织、代码仓库、Issue、PR、流水线、制品库等操作 |
| **cnb-code-import** | 批量迁移代码仓库到 CNB 平台，支持 GitHub、GitLab、CODING、Gitee 等主流平台 |
| **artifact-migrate** | CNB 制品批量迁移工具，支持 Maven、NPM、Docker 等多种制品类型迁移 |
| **code-review** | PR 代码评审，提供标准化评审流程和行级评论 |
| **pr-diff** | 获取 PR 的 diff 变更信息 |
| **pr-summary** | PR 变更总结，生成结构化的变更说明 |
| **auto-code** | 自动编码并创建/更新 PR |
| **dialog-ci-log** | 查询 CI 流水线的错误日志 |
| **diagnose-pr-pipeline** | 获取 PR 触发的 CI 报错详细信息 |
| **tapd-saas-resource-fetcher-skills** | 获取 Tapd SaaS 资源（需求、缺陷、任务、迭代） |
| **CNB-Text-Relative-Path-Converter** | 将 ISSUE/PR 内容中的相对路径转换为绝对路径 |

## 运行环境要求

- Node.js 20.x 及以上版本

## 安装方式

### 一键安装所有 Skill

```bash
npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --skill '*' --agent codebuddy -y
```

### 只安装指定的 Skill

```bash
# 列出所有可用的 Skill
npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --list

# 安装单个 Skill
npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --skill cnb-skill --agent codebuddy -y

# 安装多个指定 Skill
npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --skill cnb-skill --skill code-review --skill pr-diff --agent codebuddy -y
```

### 使用 cnb-skill 还需安装 cnb-cli

```bash
npm install cnb-cli --registry=https://npm.cnb.cool/cnb/skills/cnb-cli/-/packages/ -g
```

安装完成后运行 `cnb --help` 验证是否安装成功。

## AI 安装提示词

将以下提示词复制后发送给 AI 智能体（如 CodeBuddy），即可自动完成所有安装：

```
请帮我安装 CNB Skills 的运行环境，依次执行以下步骤：

1. 全局安装 cnb-cli：
   npm install cnb-cli --registry=https://npm.cnb.cool/cnb/skills/cnb-cli/-/packages/ -g
   安装完成后运行 cnb --help 验证是否安装成功。

2. 全局安装 skills 工具：
   npm install skills -g

3. 通过 skills 工具安装所有 skill 到当前工作目录：
   npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --skill '*' --agent codebuddy -y --copy

每一步执行完后告诉我结果，如果有报错请帮我解决。
```

## 本地开发

```bash
# 安装依赖
npm install

# 本地链接所有 Skill（开发调试用）
npm run link:all

# 重新生成 cnb-skill（基于 OpenAPI Swagger）
npm run gen:skill
```

## 目录结构

```
.
├── skills/
│   ├── cnb-skill/              # CNB OpenAPI 交互
│   ├── cnb-code-import/        # 代码仓库批量迁移
│   ├── artifact-migrate/       # 制品批量迁移
│   ├── code-review/            # PR 代码评审
│   ├── pr-diff/                # PR diff 获取
│   ├── pr-summary/             # PR 变更总结
│   ├── auto-code/              # 自动编码
│   ├── dialog-ci-log/          # CI 日志查询
│   ├── diagnose-pr-pipeline/   # PR 流水线诊断
│   ├── tapd-resource-fetcher/  # Tapd 资源获取
│   └── text-path-converter/    # 路径转换器
├── bin/
│   └── cnb.js                  # cnb-cli 入口
├── package.json
└── cag.config.js               # OpenAPI 生成配置
```

## 环境变量

| 变量名 | 描述 | 是否必需 | 示例值 |
|--------|------|----------|--------|
| CNB_TOKEN | 访问凭证 | 必须 | - |
| CNB_API_ENDPOINT | API端点地址 | 必须 | https://api.cnb.cool |
| CNB_BRANCH | 默认分支 | 选填 | main |

## 关键词

CNB、云原生构建、组织、代码仓库、Issue、PR、合并请求、流水线、制品库、代码迁移、制品迁移、代码评审、CI/CD
