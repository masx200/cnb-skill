"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PR_SHORTCUTS = exports.ISSUE_SHORTCUTS = void 0;
exports.detectEventContext = detectEventContext;
exports.resolveShortcut = resolveShortcut;
exports.showShort = showShort;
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

const ISSUE_SHORTCUTS = exports.ISSUE_SHORTCUTS = [{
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
  dataTip: "--body 内容"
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
  dataTip: "--labels bug --labels feature"
}, {
  shortName: 'list-assignees',
  realTool: 'list-issue-assignees',
  description: '查看处理人'
}, {
  shortName: 'add-assignees',
  realTool: 'post-issue-assignees',
  description: '添加处理人',
  dataTip: "--assignees username"
}, {
  shortName: 'upload-file',
  realTool: 'post-issue-file-asset-upload-url',
  description: '上传文件',
  upload: true,
  dataTip: "--file 文件路径"
}, {
  shortName: 'upload-image',
  realTool: 'post-issue-image-asset-upload-url',
  description: '上传图片',
  upload: true,
  dataTip: "--file 图片路径"
}];
const PR_SHORTCUTS = exports.PR_SHORTCUTS = [{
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
  dataTip: "--body 内容"
}, {
  shortName: 'list-labels',
  realTool: 'list-pull-labels',
  description: '查看标签'
}, {
  shortName: 'add-labels',
  realTool: 'post-pull-labels',
  description: '添加标签',
  dataTip: "--labels ready --labels approved"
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
  dataTip: "--file 文件路径"
}, {
  shortName: 'upload-image',
  realTool: 'upload-imgs',
  description: '上传图片',
  repoOnly: true,
  upload: true,
  dataTip: "--file 图片路径"
}, {
  shortName: 'get-ci-logs',
  realTool: '__get-ci-logs__',
  description: '获取 CI 失败日志',
  repoOnly: true,
  custom: true,
  dataTip: "--sn 构建号（可选）"
}, {
  shortName: 'get-ci-timing',
  realTool: '__get-ci-timing__',
  description: '分析 CI 耗时瓶颈',
  repoOnly: true,
  custom: true,
  dataTip: "--sn 构建号（可选）"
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

  默认只输出摘要信息，添加 --v 可输出全部信息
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