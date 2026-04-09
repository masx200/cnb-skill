---
name: upload-attachment-of-issue
description: 附件上传。当需要上传附件并评论 issue 时，使用此技能。关键词: 上传附件, 上传文件, cnb issue 上传附件，issue 评论附件
allowed-tools: Bash,Read,Glob,Grep
---

# 上传文件，回复评论并附加文件链接

上传文件，并在 cnb issue 中回复并附加文件展示的链接

## 处理步骤

### 1. 判断上下文为 issue 场景

**上下文场景限制**：
- 分析当前上下文是否为 cnb issue 的使用场景。如果是则继续处理；如果不是则不处理，并检索其他 skill

### 2. 上传文件到 cnb issue 中

**文件限制**：
- 办公类型文件：word，ppt，excel，pdf 等

**上传使用的命令**：
- 使用命令 `cnb issues post-issue-file-asset-upload-url --repo $CNB_REPO_SLUG --number $CNB_ISSUE_IID --data '{"name":"<string>","size":<number>}' `
- 使用 `cnb issues post-issue-file-asset-upload-url --help` 查看命令文档并填写好请求参数
- 使用方式为：
  1. 先发起一个上传文件的请求，并携带文件元数据（名称、大小）, 接口返回上传文件的 upload_url
  2. 提取返回结果中的 upload_url, 使用 put 发起流式上传
  3. 上传完成后将 asset_link 添加到创建后续回复请求的 body 中


### 3. 回复 issue

* 使用命令 `cnb issues comment --data '{"body":"内容"}' ` 回复 Issue
* body 中内容需要包含上传图片结果链接的 asset_link，用于在浏览器页面直接预览
