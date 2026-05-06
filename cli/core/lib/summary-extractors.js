"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.summarizeResponse = summarizeResponse;
/**
 * 摘要输出
 * 对返回数据量大的快捷命令，默认只输出核心字段，减少 token 消耗
 */

/**
 * 摘要提取器配置
 * key: "module/tool"，value: 摘要提取函数
 * - 对象响应：直接对 data 应用提取函数
 * - 数组响应：对 data 中每个元素应用提取函数
 */
const SUMMARY_EXTRACTORS = {
  // Issue 详情摘要：保留标题、状态、标签和正文
  // 过滤: number, state_reason, assignees, author, created_at, updated_at 等
  'issues/get-issue': item => ({
    title: item.title,
    state: item.state,
    labels: item.labels?.map?.(l => l.name).filter(Boolean) || [],
    body: item.body
  }),
  // Issue 更新摘要：只保留状态变更结果
  // 过滤: title, body, labels, assignees, author, created_at, updated_at 等
  'issues/update-issue': item => ({
    number: item.number,
    state: item.state,
    state_reason: item.state_reason
  }),
  // Issue 评论列表摘要：只保留作者用户名、内容和创建时间
  // 过滤: author 完整对象(avatar/email/freeze/is_npc/nickname), reactions, updated_at
  'issues/list-issue-comments': item => ({
    id: item.id,
    author: item.author?.username,
    body: item.body,
    created_at: item.created_at
  }),
  // Issue 发表评论摘要：只保留评论 ID 和创建时间（body 已在请求中传入，无需重复）
  // 过滤: body(请求已传入), author 完整对象(avatar/email/freeze/is_npc/nickname/username), reactions, updated_at
  'issues/post-issue-comment': item => ({
    id: item.id,
    created_at: item.created_at
  }),
  // Issue 标签列表摘要：保留名称、颜色和描述
  // 过滤: id
  'issues/list-issue-labels': item => ({
    name: item.name,
    color: item.color,
    description: item.description
  }),
  // Issue 添加标签摘要：只保留 ID 和颜色（name 已在请求中传入，无需重复）
  // 过滤: name(请求已传入), description
  'issues/post-issue-labels': item => ({
    id: item.id,
    color: item.color
  }),
  // Issue 处理人列表摘要：保留用户名和昵称
  // 过滤: avatar, email, freeze, is_npc
  'issues/list-issue-assignees': item => ({
    username: item.username,
    nickname: item.nickname
  }),
  // Issue 添加处理人摘要：保留处理人用户名和昵称列表
  // 过滤: assignees 中每个用户的 avatar/email/freeze/is_npc，以及 issue 其他字段
  'issues/post-issue-assignees': item => ({
    number: item.number,
    assignees: item.assignees?.map?.(a => ({
      username: a.username,
      nickname: a.nickname
    })).filter(a => a.username) || []
  }),
  // PR 详情摘要：保留标题、状态、标签、正文和分支信息
  // 过滤: number, author, assignees, reviewers, created_at, updated_at, base/head 完整对象等
  'pulls/get-pull': item => ({
    title: item.title,
    state: item.state,
    labels: item.labels?.map?.(l => l.name).filter(Boolean) || [],
    base: item.base?.ref,
    head: item.head?.ref,
    body: item.body
  }),
  // PR 文件列表摘要：保留文件名、sha、变更状态和增删行数
  // 过滤: patch, blob_url, raw_url, contents_url, previous_filename
  'pulls/list-pull-files': item => ({
    filename: item.filename,
    sha: item.sha,
    status: item.status,
    additions: item.additions,
    deletions: item.deletions
  }),
  // PR 提交列表摘要：只保留 sha 前 8 位和 commit message
  // 过滤: sha 完整值, commit 完整对象(author/committer/tree/verification), parents, url 等
  'pulls/list-pull-commits': item => ({
    sha: typeof item.sha === 'string' ? item.sha.substring(0, 8) : item.sha,
    message: item.commit?.message
  }),
  // PR 评论列表摘要：保留作者用户名和昵称、内容和创建时间
  // 过滤: author 完整对象(avatar/email/freeze/is_npc), reactions, updated_at
  'pulls/list-pull-comments': item => ({
    id: item.id,
    author: item.author?.username,
    nickname: item.author?.nickname,
    body: item.body,
    created_at: item.created_at
  }),
  // PR 发表评论摘要：只保留评论 ID 和创建时间（body 已在请求中传入，无需重复）
  // 过滤: body(请求已传入), author 完整对象(avatar/email/freeze/is_npc/nickname/username), reactions, updated_at
  'pulls/post-pull-comment': item => ({
    id: item.id,
    created_at: item.created_at
  }),
  // PR 标签列表摘要：保留 ID、名称、颜色和描述
  // 过滤: 无
  'pulls/list-pull-labels': item => ({
    id: item.id,
    name: item.name,
    color: item.color,
    description: item.description
  }),
  // PR 添加标签摘要：只保留 ID 和颜色（name 已在请求中传入，无需重复）
  // 过滤: name(请求已传入), description
  'pulls/post-pull-labels': item => ({
    id: item.id,
    color: item.color
  }),
  // PR CI 状态摘要：保留整体状态和各检查项的核心信息（sha 截断为前 8 位）
  // 保留 target_url（用于从中提取构建 sn）；过滤 created_at/updated_at
  'pulls/list-pull-commit-statuses': item => ({
    sha: typeof item.sha === 'string' ? item.sha.substring(0, 8) : item.sha,
    state: item.state,
    statuses: item.statuses?.map?.(s => ({
      context: s.context,
      state: s.state,
      description: s.description,
      target_url: s.target_url
    })) || []
  }),
  // PR 评审列表摘要：保留作者用户名和昵称、状态和内容
  // 过滤: author 完整对象(avatar/email/freeze/is_npc), created_at, updated_at
  'pulls/list-pull-reviews': item => ({
    id: item.id,
    author: item.author?.username,
    nickname: item.author?.nickname,
    state: item.state,
    body: item.body
  }),
  // PR 处理人列表摘要：保留用户名和昵称
  // 过滤: avatar, email, freeze, is_npc
  'pulls/list-pull-assignees': item => ({
    username: item.username,
    nickname: item.nickname
  }),
  // PR 添加处理人摘要：保留处理人用户名和昵称列表
  // 过滤: assignees 中每个用户的 avatar/email/freeze/is_npc，以及 PR 其他字段
  'pulls/post-pull-assignees': item => ({
    number: item.number,
    assignees: item.assignees?.map?.(a => ({
      username: a.username,
      nickname: a.nickname
    })).filter(a => a.username) || []
  })
};

/**
 * 对响应数据应用摘要提取（如果当前 tool 配置了摘要提取器）
 * @param data 原始 data（对象或数组）
 * @param toolKey 当前 tool 标识，格式为 "module/tool"
 * @returns 摘要后的 data，如果无匹配提取器则返回 null
 */
function summarizeResponse(data, toolKey) {
  const extractor = SUMMARY_EXTRACTORS[toolKey];
  if (!extractor) return null;
  if (data == null) return data;
  if (Array.isArray(data)) {
    return data.map(extractor);
  }
  return extractor(data);
}