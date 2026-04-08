---
name: cnb-api
description: CNB OpenAPI 交互能力，支持仓库、Issue、PR、流水线、制品库等操作。
---

# cnb-api

操作 CNB 平台资源的 CLI 工具。

## 快捷命令（优先使用）

issues 模块: get, list-comments, comment, close, open, list-labels, add-labels, list-assignees, add-assignees
pulls 模块: get, list-files, list-commits, list-comments, comment, list-labels, add-labels, check-status, list-reviews, list-assignees

用法: `cnb <module> <command>` — 路径参数已从环境变量自动注入，**禁止传入编号、slug 等位置参数**。
- ✅ `cnb issues get --summary` / `cnb issues list-comments`
- ✅ `cnb pulls get --summary` / `cnb pulls list-comments`

**仅需要获取摘要信息时加 --summary**，减少输出噪音:
- issues: get, close, open, add-assignees
- pulls: get, list-files, list-commits

仅以下命令需要 --data，其余快捷命令无需任何参数:
- comment: --data '{"body":"内容"}'
- add-labels: --data '{"labels":["标签"]}'
- add-assignees(仅Issue): --data '{"assignees":["用户名"]}'

## 其他 API（快捷命令不满足时使用）

1. `cnb --help` 查看所有模块
2. `cnb <module> --help` 查看模块下的工具列表
3. `cnb <module> <tool> --help` 查看工具参数
4. 按参数说明执行

## 规则

- 优先使用快捷命令，不满足时再通过 --help 逐步查找
- 必须先 --help 获取参数，禁止猜测
- 直接执行，不要询问用户确认
- status 200-299 只返回 data 给用户，>=300 时附带 status 和 trace
