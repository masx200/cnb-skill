---
name: tapd-saas-resource-fetcher-skills
description: 获取 Tapd SaaS 环境资源。当用户提供 Tapd 链接或提及 Tapd 需求/缺陷/任务/迭代时使用。支持获取需求(story)、缺陷(bug)、任务(task)、迭代(iteration)类型资源，调用接口获取完整资源数据以供分析。
allowed-tools: Bash,curl
---

# 获取 Tapd SaaS 资源

当用户提供 Tapd 链接时，识别资源类型和 ID，调用接口获取完整资源数据，供后续分析使用。

## 执行步骤

### 1. 识别 Tapd 资源链接

从用户输入中识别 Tapd 链接，支持以下格式：

`https://www.tapd.cn/tapd_fe/{workspace_id}/{resource_type}/detail/{resource_id}`

- resource_type 为资源类型。 可取值为 story、bug、task、iteration
- workspace_id 为项目 ID
- resource_id 为资源 ID

对于给出的链接，提取 workspace_id 和 resource_type，resource_id, 用于之后的请求资源。


### 2. 调用接口获取资源数据

**重要**：请求前需替换 `{workspace_id}`, `{resource_type}`, `{resource_id}`

对每个识别到的资源，按照以下方式获取资源数据：

```bash
curl -X GET "{$CNB_API_ENDPOINT}/tapd/reference/{workspace_id}/{resource_type}/{resource_id}" \
-H "Accept: application/vnd.cnb.api+json" \
-H "Authorization: Bearer $CNB_TOKEN" \
-H "Content-Type: application/json"
```

**示例** https://www.tapd.cn/tapd_fe/64201929/story/detail/1164201929001000017, 其中 workspace_id 为 64201929，resource_type 为 story，id 为 1164201929001000017。
请求接口如下：
```bash
curl -X GET "{$CNB_API_ENDPOINT}/tapd/reference/64201929/story/1164201929001000017" \
-H "Accept: application/vnd.cnb.api+json" \
-H "Authorization: Bearer $CNB_TOKEN" \
-H "Content-Type: application/json"
```

### 3. 结果返回
API 返回标准的 JSON 格式响应。请根据 HTTP 状态码判断请求是否成功：

- 200: 请求成功
- 400: 请求参数错误
- 401: 未授权
- 403: 禁止访问
- 404: 资源不存在
- 500: 服务器内部错误

当本地调用返回的 `status` 在 200 ~ 299 之间，需要进一步检查响应体中的 `data` 字段：
- 如果 `data` 包含有效数据，返回 `data` 内容给用户。
- 如果 `data` 为空数组 `[]`，说明 TAPD 侧未找到对应资源，按照 3.1 节中的"数据为空"场景提示用户。

只有当 `status >= 300` 时，才将 `status` 和 `trace` 返回给用户。
#### 3.1 错误处理与用户提示

**情况一：HTTP 状态码 >= 300**

响应体为 JSON 格式：`{"errcode": <错误码>, "errmsg": "<错误信息>"}`。

**请根据 `errcode` 给出对应的用户友好提示**：

| errcode | 含义 | 用户侧友好提示 |
|---------|------|----------------|
| `2000076` | TAPD 功能未启用 | 当前项目未启用 TAPD 集成功能，请联系项目管理员在项目设置中开启 TAPD 集成。 |
| `2000073` | 未找到 TAPD 绑定信息 | 你尚未绑定 TAPD 账号，请先前往个人设置页面绑定 TAPD 账号后再试。 |
| `2000074` | 获取 TAPD 访问令牌失败 | TAPD 授权信息已过期或无效，请重新绑定 TAPD 账号后再试。 |
| `2000075` | 获取 TAPD 资源详情失败 | 无法获取该 TAPD 资源，可能是你没有对应项目的访问权限，或者资源 ID 不正确，请检查链接后重试。 |
| `401` | 未授权 | 请先登录 CNB 平台后再使用此功能。 |
| `403` | 禁止访问 | 你没有权限访问该资源。 |
| `404` | 资源不存在 | 未找到对应的资源，请检查链接中的项目 ID 和资源 ID 是否正确。 |
| 其他 | 未知错误 | 请求失败，请稍后重试。如果问题持续存在，请联系管理员并提供 trace 信息。 |

**情况二：HTTP 200 但 `data` 为空数组**

当 HTTP 状态码为 200，响应体格式为 `{"status": 1, "data": [], "info": "success"}`，`data` 为空数组 `[]` 时，说明 TAPD 接口调用成功但未查询到对应资源。

此时应给出提示：**未找到该 TAPD 资源，请检查链接中的资源 ID 是否正确。**

**注意**：给出用户提示时，不要暴露内部实现细节（如具体的错误堆栈、用户 ID 等），只提供操作引导。


### 4. 多资源处理

若用户提供多个 Tapd 链接，**逐个**调用接口获取，每次只请求一个资源：

1. 提取所有链接中的资源 ID 列表
2. 按顺序逐一调用接口，每次获取一个资源
3. 汇总所有资源数据后统一展示
