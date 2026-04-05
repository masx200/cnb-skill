---
name: issue-attachment
description: 在 CNB 平台的 Issue 或 PR 评论区上传附件（文件/图片）。适用于需要在评论中附带文件或图片的场景。关键词：上传附件、上传文件、上传图片、评论附件、issue附件、pr附件、attachment。
allowed-tools: Bash
---

# issue-attachment

## 概括

本 Skill 提供在 CNB 平台 Issue/PR 评论区上传附件的完整操作指引，确保 AI 能准确完成附件上传并在评论中正确引用。

## 适用场景

当需要在 Issue 或 PR 评论中上传文件或图片时，使用此 Skill。

## 核心流程

附件上传分为 **两步**：先通过 API 获取上传 URL，再用 PUT 方法上传文件内容。最后将返回的文件链接嵌入评论中。

**重要前提**：上传附件的 API 位于 `pulls` 模块下，但上传的附件可在 Issue 和 PR 评论中通用。

## 上传文件（非图片）

适用于 `.txt`、`.zip`、`.pdf`、`.csv` 等非图片文件。

### 第一步：获取上传 URL

```bash
cnb --module pulls --tool upload-files --path '{"repo":"仓库路径"}' --data '{"name":"文件名.扩展名","size":文件字节数}'
```

**参数说明：**
- `repo`：仓库路径，格式为 `组织/仓库名`（不带 `.git` 后缀）。若环境变量中有 `CNB_REPO_SLUG`，可直接使用
- `name`：上传文件的文件名（含扩展名）
- `size`：文件的字节数，可通过 `wc -c <文件路径>` 获取

### 第二步：上传文件内容

从第一步返回结果的 `data.upload_url` 字段获取上传 URL，使用 `curl` 的 PUT 方法上传文件：

```bash
curl -X PUT -T /本地/文件/路径 "上传URL"
```

**注意：**
- 使用 `-T` 参数直接上传本地文件，无需手动指定 Content-Type
- 上传 URL 有时效性，获取后需尽快完成上传
- 上传成功时 `curl` 返回退出码 0，且无错误输出

### 第三步：在评论中引用

从第一步返回结果的 `data.assets.path` 字段获取文件相对路径，拼接完整 URL：

```
https://cnb.cool{data.assets.path}
```

**评论中的引用格式（Markdown 超链接）：**

```markdown
[文件名](https://cnb.cool/cnb/skills/cnb-skill/-/files/xxx/uuid/文件名.txt)
```

**完整示例：**

```bash
# 1. 获取文件大小
FILE_SIZE=$(wc -c < /path/to/report.pdf | tr -d ' ')

# 2. 获取上传 URL
UPLOAD_RESULT=$(cnb --module pulls --tool upload-files --path '{"repo":"cnb/skills/cnb-skill"}' --data "{\"name\":\"report.pdf\",\"size\":$FILE_SIZE}")

# 3. 提取上传 URL 和文件路径（使用 jq 或手动提取）
UPLOAD_URL=$(echo "$UPLOAD_RESULT" | jq -r '.data.upload_url')
FILE_PATH=$(echo "$UPLOAD_RESULT" | jq -r '.data.assets.path')

# 4. 上传文件内容
curl -X PUT -T /path/to/report.pdf "$UPLOAD_URL"

# 5. 在评论中引用
# 评论内容：[report.pdf](https://cnb.cool${FILE_PATH})
```

## 上传图片

适用于 `.png`、`.jpg`、`.gif`、`.svg`、`.webp` 等图片文件。

### 第一步：获取上传 URL

```bash
cnb --module pulls --tool upload-imgs --path '{"repo":"仓库路径"}' --data '{"name":"文件名.扩展名","size":文件字节数}'
```

**参数说明：**
- 与文件上传相同

### 第二步：上传图片内容

```bash
curl -X PUT -T /本地/图片/路径 "上传URL"
```

### 第三步：在评论中引用

从返回结果的 `data.assets.path` 获取图片相对路径，拼接完整 URL。

**评论中的引用格式（Markdown 图片）：**

```markdown
![图片描述](https://cnb.cool/cnb/skills/cnb-skill/-/imgs/xxx/uuid.png)
```

**完整示例：**

```bash
# 1. 获取图片大小
IMG_SIZE=$(wc -c < /path/to/screenshot.png | tr -d ' ')

# 2. 获取上传 URL
UPLOAD_RESULT=$(cnb --module pulls --tool upload-imgs --path '{"repo":"cnb/skills/cnb-skill"}' --data "{\"name\":\"screenshot.png\",\"size\":$IMG_SIZE}")

# 3. 提取上传 URL 和图片路径
UPLOAD_URL=$(echo "$UPLOAD_RESULT" | jq -r '.data.upload_url')
IMG_PATH=$(echo "$UPLOAD_RESULT" | jq -r '.data.assets.path')

# 4. 上传图片内容
curl -X PUT -T /path/to/screenshot.png "$UPLOAD_URL"

# 5. 在评论中引用
# 评论内容：![截图](https://cnb.cool${IMG_PATH})
```

## 注意事项

1. **仓库路径**：`repo` 参数格式为 `组织/仓库名`（如 `cnb/skills/cnb-skill`），不要带 `.git` 后缀
2. **文件大小**：`size` 必须是文件的实际字节数，可通过 `wc -c < 文件路径` 获取
3. **上传 URL 时效**：获取的上传 URL 有时效限制，需在获取后尽快完成 PUT 上传
4. **文件与图片区分**：
   - 文件使用 `upload-files`，上传后路径包含 `/files/`
   - 图片使用 `upload-imgs`，上传后路径包含 `/imgs/`
5. **文件名可能变化**：图片上传后，服务端可能将文件名重命名为 UUID 格式，以 `data.assets.path` 返回的路径为准
6. **评论引用格式**：
   - 非图片文件推荐使用 Markdown 超链接 `[文件名](URL)` 格式
   - 图片使用 Markdown 图片 `![描述](URL)` 格式，评论中可直接预览
7. **权限要求**：上传附件需要 `repo-contents:rw` 权限
8. **返回数据结构**：API 返回 `status`、`trace`、`header`、`data` 四个字段，上传 URL 和文件路径在 `data` 中
