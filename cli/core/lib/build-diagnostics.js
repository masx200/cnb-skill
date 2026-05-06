"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.diagnoseBuild = diagnoseBuild;
var _buildHelpers = require("./build-helpers");
/**
 * 构建失败诊断模块
 *
 * 查询流水线失败 Stage 的详细日志和错误信息，同时输出耗时数据辅助分析。
 * 内置降级逻辑：Stage 详情失败时自动尝试全量日志下载（含 base64 解码）。
 *
 * sn 获取策略（按优先级）：
 *   1. 用户通过 --sn 显式传入
 *   2. 有 PR 上下文时，从 PR commit statuses 中提取失败构建的 sn
 */

/**
 * 降级方案：下载全量日志
 * API 返回可能是 JSON（含 base64 编码的 data.data 字段）或纯文本
 */
async function downloadFullLog(baseUrl, pipelineId, headers) {
  const body = await (0, _buildHelpers.apiRequestText)(`${baseUrl}/-/build/logs/${pipelineId}`, headers);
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
  const resolved = await (0, _buildHelpers.resolveBuildContext)(options);
  if (!resolved.ok) return resolved.message;
  const {
    sn,
    baseUrl,
    headers
  } = resolved.ctx;
  const lines = [];
  lines.push(`查询构建 sn=${sn} 的流水线状态...\n`);

  // 获取构建状态
  let buildStatus;
  try {
    buildStatus = await (0, _buildHelpers.apiRequest)(`${baseUrl}/-/build/status/${sn}`, headers);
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
        const detail = await (0, _buildHelpers.apiRequest)(`${baseUrl}/-/build/logs/stage/${sn}/${pipelineId}/${stage.id}`, headers);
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