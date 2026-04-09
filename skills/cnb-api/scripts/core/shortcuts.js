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
}];

// ============================================================
// --short 帮助输出
// ============================================================

function formatShortcutList(shortcuts, cliCmd, moduleName) {
  const maxDescLen = Math.max(...shortcuts.map(s => s.description.length));
  return shortcuts.map(s => {
    const desc = s.description.padEnd(maxDescLen + 2, '　'); // 全角空格对齐
    const cmd = `${cliCmd} ${moduleName} ${s.shortName}`;
    const dataPart = s.dataTip ? ` ${s.dataTip}` : '';
    return `  ${desc} ${cmd}${dataPart}`;
  }).join('\n');
}
function showShort() {
  const ctx = detectEventContext();
  const cliCmd = "cnb" || 'cnb';
  const repo = getRepo();
  if (ctx === 'issue') {
    const number = getIssueNumber();
    const list = formatShortcutList(ISSUE_SHORTCUTS, cliCmd, 'issues');
    console.log(`
📋 当前场景: Issue 事件 (Issue #${number})
   仓库: ${repo}

常用快捷命令（path 参数已从环境变量自动获取）：
${list}

提示: 以上命令自动使用环境变量 CNB_REPO_SLUG 和 CNB_ISSUE_IID，无需手动传 --path
      默认只输出摘要信息，添加 --verbose 可输出全部信息
`);
  } else if (ctx === 'pull_request') {
    const number = getPRNumber();
    const list = formatShortcutList(PR_SHORTCUTS, cliCmd, 'pulls');
    console.log(`
🔀 当前场景: Pull Request 事件 (PR #${number})
   仓库: ${repo}

常用快捷命令（path 参数已从环境变量自动获取）：
${list}

提示: 以上命令自动使用环境变量 CNB_REPO_SLUG 和 CNB_PULL_REQUEST_IID，无需手动传 --path
      默认只输出摘要信息，添加 --verbose 可输出全部信息
`);
  } else {
    // 未知上下文，两组都显示
    const issueList = formatShortcutList(ISSUE_SHORTCUTS, cliCmd, 'issues');
    const prList = formatShortcutList(PR_SHORTCUTS, cliCmd, 'pulls');
    console.log(`
⚠️  未检测到 Issue/PR 事件上下文
   (CNB_ISSUE_IID 和 CNB_PULL_REQUEST_IID 均未设置)

📋 Issue 场景常用命令（需要设置 CNB_ISSUE_IID 环境变量）：
${issueList}

🔀 PR 场景常用命令（需要设置 CNB_PULL_REQUEST_IID 环境变量）：
${prList}

提示: 快捷命令需要以下环境变量:
  CNB_REPO_SLUG          - 仓库路径
  CNB_ISSUE_IID          - Issue 编号 (Issue 事件)
  CNB_PULL_REQUEST_IID   - PR 编号 (PR 事件)

  默认只输出摘要信息，添加 --verbose 可输出全部信息
`);
  }
}

// ============================================================
// 快捷命令解析
// ============================================================

/**
 * 尝试将用户输入的 module + tool 解析为快捷命令
 *
 * 即使环境变量未设置，也会完成 shortName → realTool 的映射，
 * 只是 autoPath 为 null，调用方需要用户手动传 --path。
 *
 * @returns 解析结果，如果不是快捷命令则返回 null
 */
function resolveShortcut(moduleName, toolName) {
  if (!moduleName || !toolName) return null;

  // 根据 module 名确定对应的快捷命令表
  let shortcuts = null;
  let autoPath = null;
  if (moduleName === 'issues') {
    shortcuts = ISSUE_SHORTCUTS;
    const repo = process.env.CNB_REPO_SLUG;
    const number = process.env.CNB_ISSUE_IID;
    if (repo && number) {
      autoPath = {
        repo,
        number
      };
    }
  } else if (moduleName === 'pulls') {
    shortcuts = PR_SHORTCUTS;
    const repo = process.env.CNB_REPO_SLUG;
    const number = process.env.CNB_PULL_REQUEST_IID;
    if (repo && number) {
      autoPath = {
        repo,
        number
      };
    }
  }
  if (!shortcuts) return null;

  // 在快捷命令表中查找匹配的 shortName
  const matched = shortcuts.find(s => s.shortName === toolName);
  if (!matched) return null;
  return {
    tool: matched.realTool,
    autoPath: autoPath || {},
    autoData: matched.autoData || null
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
  // Issue 详情摘要：只保留标题和正文
  'issues/get-issue': item => ({
    title: item.title,
    body: item.body
  }),
  // Issue 更新摘要：只保留状态变更结果
  'issues/update-issue': item => ({
    number: item.number,
    state: item.state,
    state_reason: item.state_reason
  }),
  // Issue 添加处理人摘要：只保留处理人列表
  'issues/post-issue-assignees': item => ({
    number: item.number,
    assignees: item.assignees?.map?.(a => a.username).filter(Boolean) || []
  }),
  // PR 详情摘要：只保留标题、状态、正文和分支信息
  'pulls/get-pull': item => ({
    title: item.title,
    state: item.state,
    base: item.base?.ref,
    head: item.head?.ref,
    body: item.body
  }),
  // PR 文件列表摘要：只保留文件名、变更状态和增删行数
  'pulls/list-pull-files': item => ({
    filename: item.filename,
    status: item.status,
    additions: item.additions,
    deletions: item.deletions
  }),
  // PR 提交列表摘要：只保留 sha 前 8 位和 commit message
  'pulls/list-pull-commits': item => ({
    sha: typeof item.sha === 'string' ? item.sha.substring(0, 8) : item.sha,
    message: item.commit?.message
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