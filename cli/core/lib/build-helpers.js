"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SN_PATTERN = void 0;
exports.apiRequest = apiRequest;
exports.apiRequestText = apiRequestText;
exports.extractSnFromStatuses = extractSnFromStatuses;
exports.extractSnFromUrl = extractSnFromUrl;
exports.invalidSnMessage = invalidSnMessage;
exports.resolveBuildContext = resolveBuildContext;
var _resolveToken = require("../utils/resolve-token");
var _resolveApiDomain = require("../utils/resolve-api-domain");
/**
 * 构建诊断 / 性能分析的共用 helper
 *
 * 两个对外自定义命令共享：
 *   - cnb pulls get-ci-logs   → build-diagnostics.ts:diagnoseBuild
 *   - cnb pulls get-ci-timing → build-timing.ts:analyzeBuildTiming
 */

/** CNB 构建号格式：cnb-xxx-xxxxxxxxx（字母/数字组成的两段） */
const SN_PATTERN = exports.SN_PATTERN = /^cnb-[a-z0-9]+-[a-z0-9]+$/i;
function invalidSnMessage(sn) {
  return [`参数 --sn 的值不是合法的构建号: "${sn}"`, '', '构建号（sn）格式应为 cnb-xxx-xxxxxxxxx，例如 cnb-9p9-1jnfh8rv5。', '常见错误：把 `cnb pulls check-status` 返回的 context 字段（形如', '"cnb/pull_request/common-lint"）当成 sn 传入，这是 CI 状态的检查项名，', '不是构建号。', '', '请去掉 --sn 参数重试，工具会自动从当前 PR 的 CI 状态中解析失败构建的 sn。'].join('\n');
}
async function apiRequest(url, headers) {
  const res = await fetch(url, {
    headers
  });
  if (!res.ok) {
    // 注意：错误消息中暴露 URL 是有意的，便于调试。
    // 本项目所有 API 凭证通过 Authorization header 传递，不走 query string，
    // 因此 URL 中不含敏感信息。未来如需在 URL 拼接 query 参数，请同步审视这里。
    throw new Error(`请求失败: ${res.status} ${res.statusText} — ${url}`);
  }
  return res.json();
}
async function apiRequestText(url, headers) {
  const res = await fetch(url, {
    headers
  });
  if (!res.ok) {
    // 见 apiRequest 注释
    throw new Error(`请求失败: ${res.status} ${res.statusText} — ${url}`);
  }
  return res.text();
}

/**
 * 从 PR 的 commit statuses 中提取失败构建的 sn
 * 仅选 state=error/failure 的检查项，从 target_url 中解析构建 sn
 * target_url 通常形如 https://cnb.cool/{repo}/-/build/logs/{sn}
 */
function extractSnFromStatuses(statusData) {
  const statuses = statusData?.statuses || statusData;
  if (!Array.isArray(statuses) || statuses.length === 0) return null;
  const failed = statuses.find(s => s.state === 'error' || s.state === 'failure');
  if (!failed) return null;
  return extractSnFromUrl(failed.target_url || '');
}

/**
 * 从构建链接 URL 中提取 sn
 * 支持两种格式：
 *   .../-/build/logs/{sn}  ← check-status 的 target_url
 *   .../-/build/{sn}       ← 兼容老路径
 */
function extractSnFromUrl(url) {
  if (!url) return null;
  // 优先匹配 /-/build/logs/{sn}
  const logsMatch = url.match(/\/-\/build\/logs\/([^/?#]+)/);
  if (logsMatch && SN_PATTERN.test(logsMatch[1])) {
    return logsMatch[1];
  }
  // 回退匹配 /-/build/{sn}
  const buildMatch = url.match(/\/-\/build\/([^/?#]+)/);
  if (buildMatch && SN_PATTERN.test(buildMatch[1])) {
    return buildMatch[1];
  }
  return null;
}
/**
 * 统一解析 sn + token + baseUrl
 *
 * 返回格式：
 *   - { ok: true, ctx }   成功解析
 *   - { ok: false, message } 解析失败，调用方应直接把 message 返回给用户
 */
async function resolveBuildContext(options) {
  const domain = (0, _resolveApiDomain.resolveApiDomain)();
  const {
    repo
  } = options;
  let sn = options.sn;

  // 策略 1: 显式传入的 sn — 需先校验格式，尽早失败
  if (sn && !SN_PATTERN.test(sn)) {
    return {
      ok: false,
      message: invalidSnMessage(sn)
    };
  }
  const token = await (0, _resolveToken.resolveToken)();
  const headers = {
    Accept: 'application/vnd.cnb.api+json',
    Authorization: `Bearer ${token}`
  };

  // 策略 2: 有 PR 上下文时，从 PR commit statuses 中取失败（或最近）构建 sn。
  if (!sn && options.prNumber) {
    try {
      // 对应 swagger: GET /{repo}/-/pulls/{number}/commit-statuses
      const statusesUrl = `${domain}/${repo}/-/pulls/${options.prNumber}/commit-statuses`;
      const statusData = await apiRequest(statusesUrl, headers);
      sn = extractSnFromStatuses(statusData) ?? undefined;
      if (!sn && options.fallbackToLatestStatus) {
        // timing 场景：没失败也允许分析，回退到第一个能解析出合法 sn 的 status
        const statuses = statusData?.statuses || statusData;
        if (Array.isArray(statuses)) {
          for (const s of statuses) {
            const parsed = extractSnFromUrl(s?.target_url || '');
            if (parsed) {
              sn = parsed;
              break;
            }
          }
        }
      }
    } catch (e) {
      return {
        ok: false,
        message: `获取 PR CI 状态失败: ${e.message}`
      };
    }
  }
  if (!sn) {
    if (options.prNumber) {
      return {
        ok: false,
        message: options.fallbackToLatestStatus ? '未从 PR CI 状态中找到任何可分析的构建。' : '未从 PR CI 状态中找到失败的构建，所有构建均为成功状态。'
      };
    }
    return {
      ok: false,
      message: '缺少构建号(sn)：未传入 --sn 且未检测到 PR 上下文（CNB_PULL_REQUEST_IID）。'
    };
  }
  return {
    ok: true,
    ctx: {
      sn,
      domain,
      baseUrl: `${domain}/${repo}`,
      headers
    }
  };
}