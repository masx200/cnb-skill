---
name: cnb-api
description: CNB OpenAPI 交互能力，支持仓库、Issue、PR、流水线、制品库等操作。
---

# cnb-api

操作 CNB 平台资源的 CLI 工具。

## 使用

1. `cnb --help` 查看所有模块
2. `cnb <module> --help` 查看模块下的工具列表
3. `cnb <module> <tool> --help` 查看工具参数
4. 按参数说明执行

## 规则

- 必须先 --help 获取参数，禁止猜测
- 直接执行，不要询问用户确认
- status 200-299 只返回 data 给用户，>=300 时附带 status 和 trace
