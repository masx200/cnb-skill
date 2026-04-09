---
name: diagnose-ci-pipeline
description: CI 流水线失败诊断专家。通过下载全量日志并深度分析，自动判断失败原因类型（代码问题、流水线配置问题、外部服务问题），给出精准诊断和修复建议。触发关键词：流水线失败、CI 报错、构建失败、诊断流水线、分析构建日志、pipeline 失败、build failed。
supports: cnb
---

# CI 流水线失败诊断专家

## 描述

当 CNB 平台 CI 流水线构建失败时，本 Skill 通过 `cnb-api` CLI 下载全量构建日志进行深度分析，自动识别失败根因并归类为以下三类之一，给出针对性的诊断报告和修复建议。

### 失败类型分类

| 类型 | 说明 | 处理方式 |
|------|------|----------|
| 🔴 代码问题 | 编译错误、测试失败、lint 不通过等 | 指出具体错误位置，分析是否与最近提交相关 |
| 🟡 流水线配置问题 | `.cnb.yml` 配置错误、镜像拉取失败、环境变量缺失等 | 调用 `cnb-pipeline` skill 深入分析配置 |
| 🔵 外部服务问题 | 网络超时、第三方服务不可用、制品库异常等 | 给出原因说明和重试建议 |

## 依赖

- [cnb-api]: 提供 CNB OpenAPI 交互能力，用于查询构建状态、下载全量日志
- [cnb-pipeline]: 流水线配置助手，当判定为配置问题时调用其分析 `.cnb.yml`

---

## 使用场景

用户提供以下任一信息时触发：
- 流水线构建编号（sn），如 `cnb-lf3-1jk2v2sl2`
- 构建日志链接，如 `https://cnb.cool/{repo}/-/build/logs/{sn}`
- PR 编号（需先获取关联的构建 sn）
- 仅描述"流水线失败了"（使用最近一次构建）

---

## 执行步骤

> ⚠️ **注意：以下步骤必须严格按顺序执行，每一步的输出结果是下一步的输入依据。**

### Step 1：获取构建信息

根据用户提供的信息，确定构建编号 `sn`：

**情况 A — 用户提供了构建链接：**
从 URL 中解析 `sn`：
```
URL 格式: ${CNB_WEB_ENDPOINT}/{CNB_REPO_SLUG}/-/build/logs/{sn}
```

**情况 B — 用户提供了 sn：**
直接使用。

**情况 C — 用户提供了 PR 编号：**
查询 PR 的状态检查，从中提取构建 sn：
```bash
cnb pulls list-pull-commit-statuses --repo {CNB_REPO_SLUG} --number {pr_number}
```
从返回结果的详情链接中提取 `sn`（链接格式：`{CNB_WEB_ENDPOINT}/{CNB_REPO_SLUG}/-/build/logs/{sn}`）。

**情况 D — 用户只说流水线失败了：**
查询最近构建列表，找到最近失败的构建：
```bash
cnb build get-build-logs --repo {CNB_REPO_SLUG} --status error --page 1 --page_size 5
```
从返回结果中取最近一条失败构建的 sn。

---

### Step 2：查询构建状态，获取失败概览

使用 sn 查询流水线构建状态：

```bash
cnb build get-build-status --repo {CNB_REPO_SLUG} --sn {sn}
```

从返回结果中提取：
- 所有 Pipeline 的名称和状态
- 失败的 Stage 列表（名称、ID、状态）
- Pipeline ID（用于后续下载全量日志）

---

### Step 3：下载全量日志

对每个失败的 Pipeline，下载全量 Runner 日志：

```bash
cnb build build-runner-download-log --repo {CNB_REPO_SLUG} --pipelineId {pipelineId}
```

#### 日志返回格式兼容处理

API 返回的日志格式可能不同，需按以下逻辑处理：

**格式 A — Base64 编码（常见）：**
返回 JSON 中包含 `data.data` 字段，值为 base64 编码的日志文本。需解码后使用：
```json
{ "status": 200, "data": { "data": "<base64 编码的日志内容>" } }
```
解码命令：
```bash
cnb build build-runner-download-log --repo {CNB_REPO_SLUG} --pipelineId {pipelineId} \
  | node -e "const d=[];process.stdin.on('data',c=>d.push(c));process.stdin.on('end',()=>{try{const j=JSON.parse(d.join(''));if(j.data&&j.data.data){console.log(Buffer.from(j.data.data,'base64').toString('utf8'))}else{console.log(JSON.stringify(j,null,2))}}catch(e){console.log(d.join(''))}})"
```

**格式 B — 纯文本日志：**
返回 JSON 中 `data` 直接为日志文本字符串，无需解码。

**格式 C — 下载失败（500 等错误）：**
返回类似 `{ "status": 500, "data": "download log fail：..." }`，说明日志可能已过期或被清理。此时**必须降级**到逐个获取失败 Stage 详情来获取报错信息。

#### 处理流程

1. 先尝试下载全量日志
2. 判断返回结果的格式：
   - 若 `status` 为 200 且 `data.data` 存在 → 按格式 A 解码
   - 若 `status` 为 200 且 `data` 为字符串 → 按格式 B 直接使用
   - 若 `status` 非 200（如 500）→ 降级到 Stage 详情（见下方）
3. 若全量日志获取失败或信息不够充分，**必须**降级获取失败 Stage 的详情日志

#### 降级方案：获取失败 Stage 详情日志

逐个获取 Step 2 中识别的每个失败 Stage 的详情：

```bash
cnb build get-build-stage --repo {CNB_REPO_SLUG} --sn {sn} --pipelineId {pipelineId} --stageId {stageId}
```

返回结果中的 `content` 字段为日志行数组，`error` 字段为错误摘要。

---

### Step 4：深度分析日志，判定失败类型

仔细阅读全量日志输出，根据以下规则判定失败根因类型：

#### 🔴 判定为「代码问题」的特征

- 编译/构建错误：`error:`, `Error:`, `FAILED`, `BUILD FAILURE`, `compilation failed`
- 测试失败：`FAIL`, `test failed`, `assertion error`, `expected ... but got`
- Lint 错误：`eslint`, `prettier`, `warning/error`, `lint failed`
- 类型错误：`TypeError`, `type error`, `TS2xxx`
- 依赖安装问题（因代码层 package.json 变更导致）：`npm ERR!`, `ERESOLVE`, `peer dep`
- 语法错误：`SyntaxError`, `unexpected token`

**分析要点：**
1. 精确定位错误文件和行号
2. 提取具体错误信息
3. 如果能从日志中看到 git commit 信息或 diff，分析是否为最近某次提交导致
4. 检查日志中是否有 `CNB_COMMIT` 等环境变量输出，结合分析改动关联

#### 🟡 判定为「流水线配置问题」的特征

- 镜像相关：`image not found`, `pull image failed`, `manifest unknown`, `docker pull`
- 配置语法：`yaml`, `invalid configuration`, `parse error`, `.cnb.yml`
- 环境变量缺失：`required environment variable`, `undefined variable`, `env not set`
- 权限问题：`permission denied`, `access denied`, `403`, `401`（非外部服务）
- 资源限制：`out of memory`, `OOM`, `disk quota`, `timeout`（Pipeline 级别超时）
- 服务声明问题：`service not available`, `docker daemon not running`（未声明 docker service）
- 缓存/卷问题：`volume`, `cache`, `mount failed`

**处理方式：**
当判定为配置问题时，**必须**读取项目的 `.cnb.yml` 配置文件和 `.ci/` 目录，然后调用 `cnb-pipeline` skill 进行配置分析：
1. 读取 `.cnb.yml` 和 `.ci/` 目录下的所有 YAML 配置
2. 结合日志中的错误信息，定位配置问题
3. 给出修正建议和修正后的配置片段

#### 🔵 判定为「外部服务问题」的特征

- 网络超时：`timeout`, `ETIMEDOUT`, `ECONNREFUSED`, `ECONNRESET`, `connect timeout`
- DNS 解析：`ENOTFOUND`, `getaddrinfo`, `DNS resolution failed`
- 第三方服务不可用：`502 Bad Gateway`, `503 Service Unavailable`, `504 Gateway Timeout`
- 制品库/Registry 异常：`registry`, `npm registry`, `connection refused`（外部 registry）
- 证书问题：`certificate`, `SSL`, `CERT_`
- 外部 API 限流：`rate limit`, `429 Too Many Requests`

**处理方式：**
1. 明确指出哪个外部服务出了问题
2. 说明故障现象和可能原因
3. 建议重试或联系服务提供方

---

### Step 5：输出诊断报告

按以下格式输出诊断报告：

```markdown
## 🔍 CI 流水线诊断报告

**构建编号**: {sn}
**构建状态**: 失败
**失败类型**: 🔴 代码问题 / 🟡 流水线配置问题 / 🔵 外部服务问题

### 失败概览

| Pipeline | Stage | 状态 |
|----------|-------|------|
| ... | ... | ... |

### 根因分析

（详细的错误分析，包括关键日志摘录）

### 修复建议

（具体的修复步骤和代码/配置修改建议）
```

---

## 执行流程图

```
用户输入（链接/sn/PR编号/描述）
      │
      ▼
Step 1: 解析并获取构建 sn
      │
      ▼
Step 2: cnb build get-build-status → 获取失败概览
      │
      ▼
Step 3: cnb build build-runner-download-log → 下载全量日志
      │  判断返回格式（base64/纯文本/失败）
      │  若失败 → 降级: cnb build get-build-stage → 获取失败 Stage 详情
      │
      ▼
Step 4: 深度分析日志
      │
      ├── 🔴 代码问题 ──→ 指出错误 + 分析最近改动关联
      ├── 🟡 配置问题 ──→ 读取 .cnb.yml + 调用 cnb-pipeline 分析
      └── 🔵 外部服务 ──→ 给出原因和建议
      │
      ▼
Step 5: 输出诊断报告
```

---

## 注意事项

1. **全量日志优先**：始终先通过 `cnb build build-runner-download-log` 下载全量 Runner 日志；若下载失败（返回 500 等），自动降级到 `cnb build get-build-stage` 逐个获取失败 Stage 详情日志
2. **使用 cnb CLI**：所有 API 调用均通过 `cnb` CLI 完成，参数已在各 Step 中标注，禁止猜测参数
3. **不可跳步**：必须按顺序执行，每步依赖上一步的结果
4. **多 Pipeline 场景**：若构建包含多条 Pipeline，需逐一分析每条失败的 Pipeline
5. **多 Stage 失败**：若一条 Pipeline 中有多个 Stage 失败，优先分析最先失败的 Stage（通常是根因）
6. **混合类型**：如果同时存在多种类型的问题，按优先级报告：代码问题 > 配置问题 > 外部服务
7. **日志过长时**：关注日志末尾的错误信息，通常最关键的报错在最后
8. **敏感信息**：不要在诊断报告中暴露 Token、密码等敏感环境变量的值
