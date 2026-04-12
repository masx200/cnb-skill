---
name: diagnose-ci-pipeline
description: CI 流水线诊断大师。支持失败诊断（分析构建失败原因并给出修复建议）和性能优化（分析流水线耗时瓶颈并给出加速方案）。支持通过 PR 编号、构建编号 sn、构建链接或描述触发。触发关键词：流水线失败、CI 报错、构建失败、诊断流水线、pipeline failed、流水线慢、构建耗时长、流水线优化、CI 太慢、优化构建时间。
supports: cnb
---

# CI 流水线诊断大师

支持两种模式：**🔧 失败诊断**（构建失败时分析根因并修复）和 **⚡ 性能优化**（构建慢时分析瓶颈并加速）。

## 依赖

- [cnb-api]: 查询构建状态、下载日志（通过 `cnb --help` 逐级探索可用命令）
- [cnb-pipeline]: 分析或优化 `.cnb.yml` 配置时调用

## 模式判定

- 用户提到"失败/报错/挂了/error/failed" 或构建状态为 `error` → **失败诊断**
- 用户提到"慢/耗时长/优化/加速/太久" 或构建成功但关注耗时 → **性能优化**
- 构建既失败用户又关注耗时 → 先诊断失败，再附耗时分析

---

## Step 1：确定构建 sn

从用户输入中获取 sn（构建编号）：

| 用户输入 | 获取方式 |
|---------|---------|
| 构建链接 | 从 URL 解析 `sn` 和 `CNB_REPO_SLUG`。格式: `{CNB_WEB_ENDPOINT}/{CNB_REPO_SLUG}/-/build/logs/{sn}` |
| sn | 直接使用 |
| PR 编号 | 通过 `cnb-api` 查询 PR 的 commit 状态，从详情链接提取 sn |
| "流水线失败了" | 通过 `cnb-api` 查询最近状态为 error 的构建列表，取最近的 sn |
| "流水线好慢" | 通过 `cnb-api` 查询最近的构建列表，取最近成功的 sn |

`CNB_WEB_ENDPOINT` 默认 `https://cnb.cool`。

---

## 🔧 失败诊断

### Step 2F：获取失败日志

```bash
node ~/.codebuddy/skills/diagnose-ci-pipeline/scripts/get-failed-stage-logs.js {sn}
```

脚本自动完成：查询构建状态 → 定位失败 Stage → 获取详细日志 → 输出耗时概览。

### Step 3F：判定失败类型并分析

| 类型 | 特征关键词 | 处理 |
|------|-----------|------|
| 🔴 代码问题 | `error:` `FAILED` `test failed` `eslint` `TypeError` `SyntaxError` `npm ERR!` `ERESOLVE` | 定位错误文件和行号，分析是否与最近提交相关 |
| 🟡 配置问题 | `image not found` `pull image failed` `invalid configuration` `env not set` `permission denied` `OOM` | 读取 `.cnb.yml` 和 `.ci/` 目录，调用 `cnb-pipeline` 分析配置 |
| 🔵 外部服务 | `ETIMEDOUT` `ECONNREFUSED` `ENOTFOUND` `502/503/504` `rate limit` `SSL` | 指出故障服务和现象，建议重试 |

### Step 4F：输出诊断报告

包含：构建编号、失败类型标签、Pipeline/Stage 状态表、根因分析（含关键日志摘录）、修复建议。

---

## ⚡ 性能优化

### Step 2P：获取耗时数据

```bash
node ~/.codebuddy/skills/diagnose-ci-pipeline/scripts/get-pipeline-timing.js {sn}
```

脚本自动完成：查询构建状态 → 计算各 Stage 耗时排行 → 获取 Top 3 慢 Stage 的日志 → 检测潜在优化点。

### Step 3P：分析耗时瓶颈

基于脚本输出，结合以下常见优化点分析：

| 优化点 | 日志特征 |
|--------|---------|
| 依赖安装慢 | `added X packages in Ys`（>60s）、无 `cache hit` |
| 缺少缓存 | 每次重新下载依赖、无缓存相关日志 |
| 镜像拉取慢 | `Pulling from`、`Status: Downloaded` |
| 测试执行慢 | `Test Suites:`、`Duration` |
| 串行可并行化 | 多个无依赖 Stage 串行执行 |
| 重复工作 | 多处相同 install/build 命令 |

配置分析：读取 `.cnb.yml` 和 `.ci/` 目录，调用 `cnb-pipeline` 分析并行优化空间、缓存配置、镜像选择。

### Step 4P：输出优化报告

包含：构建编号、总耗时、Stage 耗时排行表、瓶颈分析、按优先级排列的优化建议（含预估节省时间）、具体的 `.cnb.yml` 配置修改片段。

---

## 注意事项

- 多 Stage 失败时，优先分析最先失败的（根因）
- 多类型问题并存时优先级：代码 > 配置 > 外部服务
- 日志过长时关注末尾错误信息
- 不暴露 Token、密码等敏感信息
- 优化建议要具体可操作，优先给收益最大的方案
- 同时存在失败和慢的问题时，先修失败再优化耗时
