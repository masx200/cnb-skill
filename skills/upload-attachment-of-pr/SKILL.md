---
name: upload-attachment-of-pr
description: 附件上传。当需要上传附件并评论 PR 时，使用此技能。关键词: 上传附件, 上传文件, cnb PR 上传附件，pull request 评论附件
allowed-tools: Bash,Read,Glob,Grep
---

# 上传文件，回复评论并附加文件链接

上传文件，并在 cnb pull request 中回复并附加文件展示的链接

## 处理步骤

### 1. 判断上下文为 pull request 场景

**上下文场景限制**：
- 分析当前上下文是否为 cnb pull request 的使用场景。如果是则继续处理；如果不是则不处理，并检索其他 skill

### 2. 上传文件到 cnb pull request 中

**上传使用的命令**：
- 使用命令 `cnb pulls upload-files --repo $CNB_REPO_SLUG --data '{"ext":"<object>","name":"<string>"}' `
- 使用 `cnb pulls upload-files --help` 查看命令文档并填写好请求参数
- 使用方式为：
  1. 先发起一个上传文件的请求，并携带文件元数据（名称、扩展名）, 接口返回上传文件的 upload_url
  2. 提取返回结果中的 upload_url, 使用 put 发起流式上传
  3. 上传完成后将 asset_link 添加到创建后续回复请求的 body 中


### 3. 回复 pull request

* 使用命令 `cnb pulls comment --data '{"body":"内容"}' ` 回复 pull request
* body 中内容需要包含上传图片结果链接的 asset_link，用于在浏览器页面直接预览
