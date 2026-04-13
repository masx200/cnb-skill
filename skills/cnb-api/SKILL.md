---
name: cnb-api
description: CNB OpenAPI 交互能力，支持仓库、Issue、PR、流水线、制品库等操作。
---

# cnb-api

操作 CNB 平台资源的 CLI 工具。

## 快捷命令（优先使用）

issues 快捷命令：
- `cnb issues get` — 获取 Issue 详情
- `cnb issues list-comments` — 列出 Issue 评论
- `cnb issues comment --data '{"body":"内容"}'` — 发表 Issue 评论
- `cnb issues close` — 关闭 Issue
- `cnb issues open` — 打开 Issue
- `cnb issues list-labels` — 列出 Issue 标签
- `cnb issues add-labels --data '{"labels":["标签"]}'` — 添加 Issue 标签
- `cnb issues list-assignees` — 查看 Issue 处理人
- `cnb issues add-assignees --data '{"assignees":["用户名"]}'` — 添加 Issue 处理人
- `cnb issues upload-file --data '{"file":"本地文件路径"}'` — 上传文件到 Issue
- `cnb issues upload-image --data '{"file":"本地图片路径"}'` — 上传图片到 Issue

pulls 快捷命令：
- `cnb pulls get` — 获取 PR 详情
- `cnb pulls list-files` — 列出 PR 变更文件
- `cnb pulls list-commits` — 列出 PR 提交记录
- `cnb pulls list-comments` — 列出 PR 评论
- `cnb pulls comment --data '{"body":"内容"}'` — 发表 PR 评论
- `cnb pulls list-labels` — 列出 PR 标签
- `cnb pulls add-labels --data '{"labels":["标签"]}'` — 添加 PR 标签
- `cnb pulls check-status` — 查看 CI 状态
- `cnb pulls list-reviews` — 查看评审列表
- `cnb pulls list-assignees` — 查看 PR 处理人
- `cnb pulls add-assignees --data '{"assignees":["用户名"]}'` — 添加 PR 处理人
- `cnb pulls upload-file --data '{"file":"本地文件路径"}'` — 上传文件到 PR
- `cnb pulls upload-image --data '{"file":"本地图片路径"}'` — 上传图片到 PR

注意：
- **路径参数自动注入**：仓库 slug、Issue/PR 编号优先从环境变量自动获取，无需额外传入任何其他参数
- **默认只输出摘要**：会精简响应输出结果，只返回核心字段。加 `--verbose` 输出完整数据。
- **请求体参数必须使用 `--data`**：如 `--data '{"body":"内容"}'`，不要使用 `--body` 等扁平参数。CLI 会自动将匹配 body schema 的扁平参数映射到 `--data`，但显式使用 `--data` 更可靠。
- 快捷命令只能操作当前仓库的当前Issue或PR。跨仓库或跨编号操作请使用其他 API 命令。

## 其他 API（快捷命令不满足时使用）

1. `cnb --help` 查看所有模块
2. `cnb <module> --help` 查看模块下的工具列表
3. `cnb <module> <tool> --help` 查看工具参数
4. 按参数说明执行

## 规则

- 优先使用快捷命令，不满足时再 `--help` 逐步查找
- 使用非快捷命令时，必须先 `--help` 获取帮助，禁止猜测
- 直接执行命令，不要询问用户确认
