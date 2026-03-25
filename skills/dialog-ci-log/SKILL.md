---
name: dialog-ci-log
description: 传入流水线的 sn ，查询 CI 流水线的错误日志。当用户提供 CI 构建链接或 sn 编号，想查看流水线报错、构建失败原因时使用。
allowed-tools: Bash,Read,Write,Edit,Glob,Grep
---

# 查询 CI 流水线错误日志

## 使用场景

用户提供以下任一信息时触发：
- 流水线构建编号（sn），如 `cnb-lf3-1jk2v2sl2`
- 构建日志链接，如 `${CNB_WEB_ENDPOINT}/{repo}/-/build/logs/{sn}`

## 执行步骤

### Step 1：解析参数

从用户输入中提取必要信息：

- **如果用户给了链接**：从 URL 中解析出 `CNB_REPO_SLUG` 和 `sn`
  - URL 格式：`${CNB_WEB_ENDPOINT}/{CNB_REPO_SLUG}/-/build/logs/{sn}`
  - `CNB_WEB_ENDPOINT` 从环境变量获取，默认为 `https://cnb.cool`
  - 例：`https://cnb.cool/group/repo/-/build/logs/cnb-lf3-1jk2v2sl2` → `CNB_REPO_SLUG=group/repo`, `sn=cnb-lf3-1jk2v2sl2`

`CNB_TOKEN` 从环境变量获取，若不存在则向用户询问。

### Step 2：运行脚本获取日志

```bash
node ~/.codebuddy/skills/dialog-ci-log/scripts/get-failed-stage-logs.js {sn}
```

脚本路径：项目根目录下的 `scripts/get-failed-stage-logs.js`

### Step 3：分析并汇报结果

根据脚本输出：
1. 列出所有失败的 Stage 名称
2. 提取关键报错信息，给出简明的失败原因总结
3. 如有可能，给出修复建议
