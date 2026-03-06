---
name: cnb-skill
description: 提供与CNB（Cloud Native Build）OpenAPI的完整交互能力，支持项目、组织、代码仓库、Issue、PR、合并请求、流水线，制品库等核心功能的增删改查操作。适用于开发协作、代码管理和CI/CD流程管理场景。关键词：CNB、云原生构建、组织、代码仓库、Issue、PR、合并请求、流水线、制品库，查询、新增、修改、删除、评论、合并、审批。
---

# cnb-skill

## 概括

本Skill提供完整的CNB的Openapi完整交互能力，用户可以使用此skills对CNB上的资源进行操作。

## 适用场景

当用户描述对CNB上的资源进行操作时，应该使用此skills进行操作。例如：
- 查询cnb上某个仓库的Issue列表
- 对cnb上的某个仓库的Issue或者pr进行评论。
- ...

## 核心原则

### 准确性原则
- **CRITICAL**: 严格基于scripts中的脚本进行回答，禁止推测或臆断内容。
- **CRITICAL**: 不要询问用户"是否需要我执行"，直接执行scripts中的脚本，并返回结果。
- **CRITICAL**: 任何的操作都必须使用scripts中的core/index.js执行。

## 脚本使用指南

### 调用核心脚本
在执行任务前，请先读取并执行位于 `scripts/core/index.js` 的脚本。

**执行方式：**
如果你处于可以执行 shell 命令的环境中，请使用以下命令运行：

```bash
node scripts/core/index.js -h
```
### 处理响应

每一个工具调用都会返回一个标准的JSON结构:
- status: 一个http状态码
- trace: 本次调用的traceID
- header: 本次调用的header
- data: 本次调用的openapi返回的实体内容

#### header说明
当请求列表时，会在header中包含以下字段说明列表的情况。
- 'x-cnb-page': 当前页数
- 'x-cnb-page-size': 每页条数
- 'x-cnb-total': 总条数

从中可以获取到列表的总条数，以及当前页数和每页条数。避免循环请求。

#### status说明
API 返回标准的 JSON 格式响应。请根据 HTTP 状态码判断请求是否成功：

- 200: 请求成功
- 400: 请求参数错误
- 401: 未授权
- 403: 禁止访问
- 404: 资源不存在
- 500: 服务器内部错误

当本地调用返回的status在200 ~ 299之间，只需要返回data内容给用户。只有当status >= 300时，才将status和trace返回给用户。 -->
