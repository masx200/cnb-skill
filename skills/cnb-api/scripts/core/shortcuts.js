"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.detectEventContext = detectEventContext;
exports.resolveShortcut = resolveShortcut;
exports.showShort = showShort;
exports.summarizeResponse = summarizeResponse;
/**
 * 快捷命令模块
 *
 * 根据 CNB 环境变量自动检测当前事件类型（Issue / PR），
 * 提供场景化的快捷命令，自动从环境变量注入 path 参数。
 */

// ============================================================
// 类型定义
// ============================================================

// ============================================================
// 环境变量检测
// ============================================================

function detectEventContext() {
  if (process.env.CNB_ISSUE_IID) return 'issue';
  if (process.env.CNB_PULL_REQUEST_IID) return 'pull_request';
  return 'unknown';
}
function getRepo() {
  return process.env.CNB_REPO_SLUG || '<CNB_REPO_SLUG>';
}
function getIssueNumber() {
  return process.env.CNB_ISSUE_IID || '<CNB_ISSUE_IID>';
}
function getPRNumber() {
  return process.env.CNB_PULL_REQUEST_IID || '<CNB_PULL_REQUEST_IID>';
}

// ============================================================
// 快捷命令定义
// ============================================================

const ISSUE_SHORTCUTS = [{
  shortName: 'get',
  realTool: 'get-issue',
  description: '获取详情'
}, {
  shortName: 'list-comments',
  realTool: 'list-issue-comments',
  description: '获取评论列表'
}, {
  shortName: 'comment',
  realTool: 'post-issue-comment',
  description: '评论',
  dataTip: "--data '{\"body\":\"内容\"}'"
}, {
  shortName: 'close',
  realTool: 'update-issue',
  description: '关闭',
  autoData: {
    state: 'closed',
    state_reason: 'completed'
  }
}, {
  shortName: 'open',
  realTool: 'update-issue',
  description: '打开',
  autoData: {
    state: 'open',
    state_reason: 'reopened'
  }
}, {
  shortName: 'list-labels',
  realTool: 'list-issue-labels',
  description: '查看标签'
}, {
  shortName: 'add-labels',
  realTool: 'post-issue-labels',
  description: '添加标签',
  dataTip: "--data '{\"labels\":[\"bug\",\"feature\"]}'"
}, {
  shortName: 'list-assignees',
  realTool: 'list-issue-assignees',
  description: '查看处理人'
}, {
  shortName: 'add-assignees',
  realTool: 'post-issue-assignees',
  description: '添加处理人',
  dataTip: "--data '{\"assignees\":[\"username\"]}'"
}, {
  shortName: 'upload-file',
  realTool: 'post-issue-file-asset-upload-url',
  description: '上传文件',
  upload: true,
  dataTip: "--data '{\"file\":\"文件路径\"}'"
}, {
  shortName: 'upload-image',
  realTool: 'post-issue-image-asset-upload-url',
  description: '上传图片',
  upload: true,
  dataTip: "--data '{\"file\":\"图片路径\"}'"
}];
const PR_SHORTCUTS = [{
  shortName: 'get',
  realTool: 'get-pull',
  description: '获取详情'
}, {
  shortName: 'list-files',
  realTool: 'list-pull-files',
  description: '获取文件变更'
}, {
  shortName: 'list-commits',
  realTool: 'list-pull-commits',
  description: '获取提交记录'
}, {
  shortName: 'list-comments',
  realTool: 'list-pull-comments',
  description: '获取评论列表'
}, {
  shortName: 'comment',
  realTool: 'post-pull-comment',
  description: '评论',
  dataTip: "--data '{\"body\":\"内容\"}'"
}, {
  shortName: 'list-labels',
  realTool: 'list-pull-labels',
  description: '查看标签'
}, {
  shortName: 'add-labels',
  realTool: 'post-pull-labels',
  description: '添加标签',
  dataTip: "--data '{\"labels\":[\"ready\",\"approved\"]}'"
}, {
  shortName: 'check-status',
  realTool: 'list-pull-commit-statuses',
  description: '查看 CI 状态'
}, {
  shortName: 'list-reviews',
  realTool: 'list-pull-reviews',
  description: '查看评审列表'
}, {
  shortName: 'list-assignees',
  realTool: 'list-pull-assignees',
  description: '查看处理人'
}, {
  shortName: 'upload-file',
  realTool: 'upload-files',
  description: '上传文件',
  repoOnly: true,
  upload: true,
  dataTip: "--data '{\"file\":\"文件路径\"}'"
}, {
  shortName: 'upload-image',
  realTool: 'upload-imgs',
  description: '上传图片',
  repoOnly: true,
  upload: true,
  dataTip: "--data '{\"file\":\"图片路径\"}'"
}];

// ============================================================
// --short 帮助输出
// ============================================================

/** 计算字符串的显示宽度（中文/全角占2，英文/半角占1） */
function displayWidth(str) {
  let width = 0;
  for (const ch of str) {
    const code = ch.codePointAt(0) || 0;
    // CJK、全角字符占2宽度
    width += code >= 0x1100 && (code <= 0x115f || code === 0x2329 || code === 0x232a || code >= 0x2e80 && code <= 0x3247 || code >= 0x3250 && code <= 0x4dbf || code >= 0x4e00 && code <= 0xa4c6 || code >= 0xa960 && code <= 0xa97c || code >= 0xac00 && code <= 0xd7a3 || code >= 0xf900 && code <= 0xfaff || code >= 0xfe10 && code <= 0xfe19 || code >= 0xfe30 && code <= 0xfe6b || code >= 0xff01 && code <= 0xff60 || code >= 0xffe0 && code <= 0xffe6 || code >= 0x1f000 && code <= 0x1fbff || code >= 0x20000 && code <= 0x2fffd || code >= 0x30000 && code <= 0x3fffd) ? 2 : 1;
  }
  return width;
}

/** 用全角空格将字符串补齐到指定显示宽度 */
function padToWidth(str, targetWidth) {
  const diff = targetWidth - displayWidth(str);
  if (diff <= 0) return str;
  // 每个全角空格占2宽度
  const fullSpaces = Math.floor(diff / 2);
  const halfSpace = diff % 2 === 1 ? ' ' : '';
  return str + '　'.repeat(fullSpaces) + halfSpace;
}
function formatShortcutList(shortcuts, cliCmd, moduleName) {
  const maxWidth = Math.max(...shortcuts.map(s => displayWidth(s.description)));
  return shortcuts.map(s => {
    const desc = padToWidth(s.description, maxWidth + 2);
    const cmd = `${cliCmd} ${moduleName} ${s.shortName}`;
    const dataPart = s.dataTip ? ` ${s.dataTip}` : '';
    return `  ${desc} ${cmd}${dataPart}`;
  }).join('\n');
}
function showShort() {
  const ctx = detectEventContext();
  const cliCmd = "cnb" || 'cnb';
  const repo = getRepo();
  if (ctx === 'issue' || ctx === 'pull_request') {
    const isIssue = ctx === 'issue';
    const number = isIssue ? getIssueNumber() : getPRNumber();
    const emoji = isIssue ? '📋' : '🔀';
    const label = isIssue ? 'Issue' : 'Pull Request';
    const tag = isIssue ? 'Issue' : 'PR';
    const moduleName = isIssue ? 'issues' : 'pulls';
    const shortcuts = isIssue ? ISSUE_SHORTCUTS : PR_SHORTCUTS;
    const envVars = isIssue ? 'CNB_REPO_SLUG 和 CNB_ISSUE_IID' : 'CNB_REPO_SLUG 和 CNB_PULL_REQUEST_IID';
    const list = formatShortcutList(shortcuts, cliCmd, moduleName);
    console.log(`
${emoji} 当前场景: ${label} 事件 (${tag} #${number})
   仓库: ${repo}

常用快捷命令（path 参数已从环境变量自动获取）：
${list}

提示: ${tag} 相关命令会自动使用 ${envVars}
      默认只输出摘要信息，添加 --verbose 可输出全部信息
`);
  } else {
    const issueList = formatShortcutList(ISSUE_SHORTCUTS, cliCmd, 'issues');
    const prList = formatShortcutList(PR_SHORTCUTS, cliCmd, 'pulls');
    console.log(`
⚠️  未检测到 Issue/PR 事件上下文
   (CNB_ISSUE_IID 和 CNB_PULL_REQUEST_IID 均未设置)

📋 Issue 场景常用命令：
${issueList}

🔀 PR 场景常用命令：
${prList}

提示: 快捷命令可使用以下环境变量:
  CNB_REPO_SLUG          - 仓库路径
  CNB_ISSUE_IID          - Issue 编号（Issue 相关快捷命令）
  CNB_PULL_REQUEST_IID   - PR 编号（PR 相关快捷命令）

  默认只输出摘要信息，添加 --verbose 可输出全部信息
`);
  }
}

// ============================================================
// 快捷命令解析
// ============================================================

function buildAutoPath(moduleName, repoOnly) {
  const repo = process.env.CNB_REPO_SLUG || '';
  if (repoOnly) return {
    repo
  };
  const number = moduleName === 'issues' ? process.env.CNB_ISSUE_IID || '' : process.env.CNB_PULL_REQUEST_IID || '';
  return {
    repo,
    number
  };
}

/**
 * 尝试将用户输入的 module + tool 解析为快捷命令
 *
 * @returns 解析结果，如果不是快捷命令则返回 null
 */
function resolveShortcut(moduleName, toolName) {
  if (!moduleName || !toolName) return null;
  const shortcuts = moduleName === 'issues' ? ISSUE_SHORTCUTS : moduleName === 'pulls' ? PR_SHORTCUTS : null;
  if (!shortcuts) return null;
  const matched = shortcuts.find(s => s.shortName === toolName);
  if (!matched) return null;
  return {
    module: moduleName,
    tool: matched.realTool,
    autoPath: buildAutoPath(moduleName, !!matched.repoOnly),
    autoData: matched.autoData || null,
    upload: !!matched.upload
  };
}

// ============================================================
// 摘要输出
// 对返回数据量大的快捷命令，默认只输出核心字段，减少 token 消耗
// ============================================================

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
  // 过滤: sha 完整值, statuses 中每项的 target_url/created_at/updated_at
  'pulls/list-pull-commit-statuses': item => ({
    sha: typeof item.sha === 'string' ? item.sha.substring(0, 8) : item.sha,
    state: item.state,
    statuses: item.statuses?.map?.(s => ({
      context: s.context,
      state: s.state,
      description: s.description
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
  if (Array.isArray(data)) {
    return data.map(extractor);
  }
  return extractor(data);
}