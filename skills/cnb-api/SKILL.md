---
name: cnb-api
description: CNB OpenAPI 交互能力，支持仓库、Issue、PR、流水线、制品库等操作。
---

# cnb-api

操作 CNB 平台资源的 CLI 工具。

## 快捷命令（优先使用）

可用快捷命令：
- `issues`: `get`, `list-comments`, `comment`, `close`, `open`, `list-labels`, `add-labels`, `list-assignees`, `add-assignees`, `upload-file`, `upload-image`
- `pulls`: `get`, `list-files`, `list-commits`, `list-comments`, `comment`, `list-labels`, `add-labels`, `check-status`, `list-reviews`, `list-assignees`, `upload-file`, `upload-image`

注意：
- **路径参数自动注入**：仓库 slug、Issue/PR 编号优先从环境变量自动获取，无需额外传入
- **默认只输出摘要**：会精简响应输出结果，只返回核心字段。加 `--verbose` 输出完整数据。
- 快捷命令只能操作当前仓库的当前Issue或PR。跨仓库或跨编号操作请使用其他 API 命令。

用法: `cnb <module> <command>`
- ✅ `cnb issues get`
- ✅ `cnb pulls comment --data '{"body":"内容"}'`

需要 `--data` 的快捷命令: 
- `comment`: `--data '{"body":"内容"}'`
- `add-labels`: `--data '{"labels":["标签"]}'`
- `add-assignees`: `--data '{"assignees":["用户名"]}'`
- `upload-file`: `--data '{"file":"本地文件路径"}'`（自动完成上传全流程）
- `upload-image`: `--data '{"file":"本地图片路径"}'`（自动完成上传全流程）

## 其他 API（快捷命令不满足时使用）

1. `cnb --help` 查看所有模块
2. `cnb <module> --help` 查看模块下的工具列表
3. `cnb <module> <tool> --help` 查看工具参数
4. 按参数说明执行

## 规则

- 优先使用快捷命令，不满足时再 `--help` 逐步查找
- 使用非快捷命令时，必须先 `--help` 获取帮助，禁止猜测
- 直接执行命令，不要询问用户确认
