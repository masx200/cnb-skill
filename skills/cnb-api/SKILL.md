---
name: cnb-api
description: CNB OpenAPI 交互能力，支持仓库、Issue、PR、流水线、制品库等操作。
---

# cnb-api

操作 CNB 平台资源的 CLI 工具。

## 快捷命令（优先使用）

快捷命令是对常用 issues/pulls 操作的简写形式，与普通 API 命令有三个区别：
1. **路径参数自动注入**，无需额外传入
2. **命令名更短** — 如 `issues get` 替代 `issues get-issue`，`pulls comment` 替代 `pulls post-pull-comment`
3. **默认只输出摘要** — 自动精简响应，只返回核心字段（如标题、正文）；加 `--verbose` 输出完整数据

可用的快捷命令：
- issues: get, list-comments, comment, close, open, list-labels, add-labels, list-assignees, add-assignees
- pulls: get, list-files, list-commits, list-comments, comment, list-labels, add-labels, check-status, list-reviews, list-assignees

用法示例：
- ✅ `cnb issues get`
- ✅ `cnb pulls list-comments`
- ✅ `cnb issues get --verbose` （需要完整数据时）

需要 --data 的命令（其余快捷命令无需任何参数）：
- comment: --data '{"body":"内容"}'
- add-labels: --data '{"labels":["标签"]}
- add-assignees（仅 Issue）: --data '{"assignees":["用户名"]}'

## 其他 API（快捷命令不满足时使用）

1. `cnb --help` 查看所有模块
2. `cnb <module> --help` 查看模块下的工具列表
3. `cnb <module> <tool> --help` 查看工具参数
4. 按参数说明执行

## 规则

- 优先使用快捷命令，不满足时再通过 --help 逐步查找
- 必须先 --help 获取参数，禁止猜测参数名
- 直接执行命令，不要询问用户确认
- 向用户展示结果时：成功响应（status 200-299）只展示 data 部分；失败响应（status ≥300）需附带 status 和 trace
