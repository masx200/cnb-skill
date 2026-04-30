"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.diagnoseBuild = diagnoseBuild;
var _resolveToken = require("../utils/resolve-token");
/**
 * 构建诊断模块
 *
 * 查询流水线失败 Stage 的详细日志和错误信息，同时输出耗时数据辅助分析。
 * 内置降级逻辑：Stage 详情失败时自动尝试全量日志下载（含 base64 解码）。
 *
 * sn 获取策略（按优先级）：
 *   1. 用户通过 --sn 显式传入
 *   2. 环境变量 CNB_BUILD_ID（当前构建自身的 sn）
 *   3. 从 PR commit statuses 中提取失败构建的 sn
 */

async function apiRequest(url, headers) {
  const res = await fetch(url, {
    headers
  });
  if (!res.ok) {
    throw new Error(`请求失败: ${res.status} ${res.statusText} — ${url}`);
  }
  return res.json();
}
async function apiRequestText(url, headers) {
  const res = await fetch(url, {
    headers
  });
  if (!res.ok) {
    throw new Error(`请求失败: ${res.status} ${res.statusText} — ${url}`);
  }
  return res.text();
}

/**
 * 从 PR 的 commit statuses 中提取失败构建的 sn
 */
function extractSnFromStatuses(statusData) {
  const statuses = statusData?.statuses || statusData;
  if (!Array.isArray(statuses) || statuses.length === 0) return null;

  // 优先找 error/failure 状态的构建
  const failed = statuses.find(s => s.state === 'error' || s.state === 'failure');
  if (!failed) return null;

  // 从 target_url 中解析 sn
  // 格式通常为: https://cnb.cool/{repo}/-/build/{sn} 或含 /pipelines 路径
  const url = failed.target_url || '';
  const match = url.match(/\/-\/build\/([^/?#]+)/);
  return match ? match[1] : null;
}

/**
 * 降级方案：下载全量日志
 * API 返回可能是 JSON（含 base64 编码的 data.data 字段）或纯文本
 */
async function downloadFullLog(baseUrl, pipelineId, headers) {
  const body = await apiRequestText(`${baseUrl}/-/build/logs/${pipelineId}`, headers);
  try {
    const json = JSON.parse(body);
    if (json.data && typeof json.data === 'string') {
      return Buffer.from(json.data, 'base64').toString('utf-8');
    }
    if (json.data?.data && typeof json.data.data === 'string') {
      return Buffer.from(json.data.data, 'base64').toString('utf-8');
    }
    return JSON.stringify(json, null, 2);
  } catch {
    return body;
  }
}

/**
 * 获取失败构建的诊断信息
 */
async function diagnoseBuild(options) {
  const domain = process.env.CNB_API_ENDPOINT || 'https://api.cnb.cool';
  const {
    repo
  } = options;
  let sn = options.sn;

  // 一次性 resolve token，后续所有请求复用
  const token = await (0, _resolveToken.resolveToken)();
  const headers = {
    Accept: 'application/vnd.cnb.api+json',
    Authorization: `Bearer ${token}`
  };

  // 策略 1: 显式传入的 sn（最高优先级，已在外层赋值）
  // 策略 2: 环境变量 CNB_BUILD_ID
  if (!sn && process.env.CNB_BUILD_ID) {
    sn = process.env.CNB_BUILD_ID;
  }

  // 策略 3: 从 PR commit statuses 中获取失败构建的 sn
  if (!sn && options.prNumber) {
    try {
      const statusesUrl = `${domain}/${repo}/-/pulls/${options.prNumber}/statuses`;
      const statusData = await apiRequest(statusesUrl, headers);
      sn = extractSnFromStatuses(statusData);
      if (!sn) {
        return '未从 PR CI 状态中找到失败的构建，所有构建均为成功状态。';
      }
    } catch (e) {
      return `获取 PR CI 状态失败: ${e.message}`;
    }
  }
  if (!sn) {
    return '缺少构建号(sn)：未传入 --sn、未设置 CNB_BUILD_ID、且未检测到 PR 上下文。';
  }
  const baseUrl = `${domain}/${repo}`;
  const lines = [];
  lines.push(`查询构建 sn=${sn} 的流水线状态...\n`);

  // 获取构建状态
  let buildStatus;
  try {
    buildStatus = await apiRequest(`${baseUrl}/-/build/status/${sn}`, headers);
  } catch (e) {
    return `获取构建状态失败: ${e.message}`;
  }
  if (!buildStatus.pipelinesStatus || typeof buildStatus.pipelinesStatus !== 'object') {
    lines.push('未找到流水线状态信息');
    lines.push('返回数据:');
    lines.push(JSON.stringify(buildStatus, null, 2));
    return lines.join('\n');
  }
  const pipelines = Object.entries(buildStatus.pipelinesStatus);
  if (pipelines.length === 0) {
    return '该构建没有流水线';
  }
  let hasFailure = false;
  for (const [pipelineName, pipeline] of pipelines) {
    const {
      id: pipelineId,
      status,
      stages
    } = pipeline;
    if (!Array.isArray(stages)) continue;
    const failedStages = stages.filter(s => s.status === 'error');
    if (failedStages.length === 0) continue;
    hasFailure = true;
    lines.push(`━━━ 流水线: ${pipelineName} (status: ${status}) ━━━\n`);
    for (const stage of failedStages) {
      lines.push(`▸ 失败 Stage: ${stage.name || stage.id} (status: ${stage.status})`);
      try {
        const detail = await apiRequest(`${baseUrl}/-/build/logs/stage/${sn}/${pipelineId}/${stage.id}`, headers);
        if (detail.error) {
          lines.push(`  错误信息: ${detail.error}`);
        }
        if (detail.duration != null) {
          lines.push(`  耗时: ${detail.duration}ms`);
        }
        if (Array.isArray(detail.content) && detail.content.length > 0) {
          lines.push('  ─── 日志 ───');
          for (const line of detail.content) {
            lines.push(`  ${line}`);
          }
          lines.push('  ─── 日志结束 ───');
        } else {
          throw new Error('Stage 详情无日志内容，降级到全量日志');
        }
      } catch (e) {
        // 降级：尝试下载全量日志
        lines.push(`  Stage 详情获取失败（${e.message}），尝试全量日志下载...`);
        try {
          const fullLog = await downloadFullLog(baseUrl, pipelineId, headers);
          if (fullLog?.trim()) {
            lines.push('  ─── 全量日志（末尾 100 行）───');
            const logLines = fullLog.split('\n');
            const tail = logLines.slice(Math.max(0, logLines.length - 100));
            for (const l of tail) {
              lines.push(`  ${l}`);
            }
            if (logLines.length > 100) {
              lines.push(`  ... (省略了前 ${logLines.length - 100} 行，共 ${logLines.length} 行)`);
            }
            lines.push('  ─── 全量日志结束 ───');
          } else {
            lines.push('  全量日志也为空');
          }
        } catch (e2) {
          lines.push(`  全量日志下载也失败: ${e2.message}`);
        }
      }
      lines.push('');
    }
  }
  if (!hasFailure) {
    lines.push('所有流水线均无失败的 Stage');
    lines.push(`整体构建状态: ${buildStatus.status}`);
  }

  // 附加：输出所有 Stage 的耗时概览（辅助性能分析）
  lines.push('\n━━━ 耗时概览（所有 Stage）━━━\n');
  for (const [pipelineName, pipeline] of pipelines) {
    const {
      stages
    } = pipeline;
    if (!Array.isArray(stages)) continue;
    for (const stage of stages) {
      const name = stage.name || stage.id;
      const duration = stage.duration != null ? `${stage.duration}ms` : 'N/A';
      const statusIcon = stage.status === 'success' ? '✅' : stage.status === 'error' ? '❌' : '⏳';
      lines.push(`  ${statusIcon} ${pipelineName} → ${name}: ${duration} (${stage.status})`);
    }
  }
  return lines.join('\n');
}