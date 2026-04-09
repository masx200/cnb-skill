---
name: diagnose-pr-pipeline
description: 用于获取 CNB 平台合并请求（Pull Request）报错的详细信息。当合并请求触发的 CI 流水线出现失败、报错、构建异常等情况时，可使用本 Skill 逐步定位具体报错原因。执行流程包括：查询 PR 状态检查获取构建编号、查询流水线构建状态获取失败 Stage ID、查询 Stage 详情获取具体报错信息。
---

# 获取合并请求报错详情

## 描述

当 CNB 平台合并请求（Pull Request）触发的 CI 流水线出现报错时，通过本 Skill 可以逐步定位并获取具体的报错详情信息。

> ⚠️ **注意：以下步骤必须严格按顺序执行，每一步的输出结果是下一步的输入依据。**

---

## 使用步骤

### Step 1：查询 Pull Request 的状态检查

从用户输入中获取 PR 编号 `{number}`，然后执行：

```bash
cnb pulls list-pull-commit-statuses --repo {CNB_REPO_SLUG} --number {number}
```

| 参数 | 说明 | 来源 |
|------|------|------|
| `--repo` | 仓库路径，格式：`组织名称/仓库名称` | 环境变量 `CNB_REPO_SLUG`，或从用户输入中提取 |
| `--number` | PR 唯一标识编号 | 用户提供 |

从返回结果中找到**状态检查的详细信息链接地址**，格式如下：

```
{CNB_WEB_ENDPOINT}/{CNB_REPO_SLUG}/-/build/logs/{sn}
```

**目标：** 从链接地址中提取 `{sn}`（流水线构建编号），供下一步使用。

---

### Step 2：查询流水线构建状态

使用上一步获取到的 `{sn}`，执行：

```bash
cnb build get-build-status --repo {CNB_REPO_SLUG} --sn {sn}
```

| 参数 | 说明 |
|------|------|
| `--repo` | 仓库路径，同 Step 1 |
| `--sn` | Step 1 提取到的流水线构建编号 |

从返回结果中提取：
- 所有 Pipeline 的名称和状态
- 失败的 **Stage ID** 和对应的 **Pipeline ID**

**目标：** 获取失败 Stage 的 `stageId` 和 `pipelineId`，供下一步使用。

---

### Step 3：查询流水线 Stage 详情

使用上一步获取到的 `{stageId}` 和 `{pipelineId}`，执行：

```bash
cnb build get-build-stage --repo {CNB_REPO_SLUG} --sn {sn} --pipelineId {pipelineId} --stageId {stageId}
```

| 参数 | 说明 |
|------|------|
| `--repo` | 仓库路径，同 Step 1 |
| `--sn` | Step 1 提取到的流水线构建编号 |
| `--pipelineId` | Step 2 获取到的 Pipeline ID |
| `--stageId` | Step 2 获取到的失败 Stage ID |

从返回结果中找到**具体的报错信息**。

**目标：** 获取完整的报错详情，定位问题根因。

---

### Step 4：分析并汇报结果

根据 Step 3 获取到的报错信息：

1. 列出所有失败的 Stage 名称
2. 提取关键报错信息，给出简明的失败原因总结
3. 如有可能，给出修复建议

---

## 执行流程图

```
用户提供 PR 编号
      │
      ▼
Step 1: cnb pulls list-pull-commit-statuses → 提取构建编号 {sn}
      │
      ▼
Step 2: cnb build get-build-status → 提取失败的 {pipelineId} + {stageId}
      │
      ▼
Step 3: cnb build get-build-stage → 获取具体报错信息
      │
      ▼
Step 4: 分析报错 → 给出失败原因和修复建议 ✅
```

---

## 注意事项

- 每一步必须在上一步**成功获取到所需参数**后再执行，不可跳步。
- 若 Step 2 返回的构建中存在多个失败 Stage，需逐一查询每个失败 Stage 的详情，以获取完整的报错信息。
- `CNB_REPO_SLUG` 优先从环境变量获取，若不存在则从用户输入中解析。
- `CNB_TOKEN` 从环境变量获取，若不存在则向用户询问。
