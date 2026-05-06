"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.analyzeBuildTiming = analyzeBuildTiming;
var _buildHelpers = require("./build-helpers");
/**
 * 构建耗时分析模块
 *
 * 查询流水线所有 Stage 的耗时数据，分析瓶颈并给出优化提示。
 *
 * sn 获取策略（按优先级）：
 *   1. 用户通过 --sn 显式传入
 *   2. 有 PR 上下文时，从 PR commit statuses 中提取失败构建的 sn；
 *      若无失败则回退到最近一条可解析的构建
 */

function formatDuration(ms) {
  if (ms == null) return 'N/A';
  if (ms < 1000) return `${ms}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const minutes = Math.floor(seconds / 60);
  const remainSec = (seconds % 60).toFixed(0);
  return `${minutes}m${remainSec}s`;
}
function progressBar(ratio, width = 20) {
  const filled = Math.round(ratio * width);
  const empty = width - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}
/**
 * 分析构建耗时瓶颈
 */
async function analyzeBuildTiming(options) {
  const resolved = await (0, _buildHelpers.resolveBuildContext)({
    ...options,
    // 耗时分析场景下，即使没有失败构建也允许分析成功的构建
    fallbackToLatestStatus: true
  });
  if (!resolved.ok) return resolved.message;
  const {
    sn,
    baseUrl,
    headers
  } = resolved.ctx;
  const lines = [];
  lines.push(`查询构建 sn=${sn} 的流水线耗时数据...\n`);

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
  const allStages = [];
  let totalBuildDuration = 0;
  lines.push('═══════════════════════════════════════════════════════');
  lines.push('  CI 流水线耗时分析');
  lines.push('═══════════════════════════════════════════════════════\n');
  for (const [pipelineName, pipeline] of pipelines) {
    const {
      id: pipelineId,
      status,
      stages
    } = pipeline;
    if (!Array.isArray(stages) || stages.length === 0) continue;
    let pipelineDuration = 0;
    const stageTimings = [];
    for (const stage of stages) {
      const duration = stage.duration || 0;
      pipelineDuration += duration;
      stageTimings.push({
        pipelineName,
        pipelineId,
        stageId: stage.id,
        stageName: stage.name || stage.id,
        status: stage.status,
        duration,
        needs: stage.needs || []
      });
    }
    totalBuildDuration += pipelineDuration;
    lines.push(`━━━ Pipeline: ${pipelineName} (status: ${status}, 总耗时: ${formatDuration(pipelineDuration)}) ━━━\n`);

    // 按耗时从大到小排序
    const sorted = [...stageTimings].sort((a, b) => b.duration - a.duration);
    for (const s of sorted) {
      const ratio = pipelineDuration > 0 ? s.duration / pipelineDuration : 0;
      const pct = (ratio * 100).toFixed(1);
      const bar = progressBar(ratio);
      const statusIcon = s.status === 'success' ? '✅' : s.status === 'error' ? '❌' : '⏳';
      lines.push(`  ${statusIcon} ${s.stageName}`);
      lines.push(`     耗时: ${formatDuration(s.duration)}  (${pct}%)  ${bar}`);
    }
    lines.push('');
    allStages.push(...stageTimings);
  }

  // 全局 Stage 耗时排行
  lines.push('═══════════════════════════════════════════════════════');
  lines.push('  全局 Stage 耗时排行 (Top 10)');
  lines.push('═══════════════════════════════════════════════════════\n');
  const globalSorted = [...allStages].sort((a, b) => b.duration - a.duration);
  const top10 = globalSorted.slice(0, 10);
  for (let i = 0; i < top10.length; i++) {
    const s = top10[i];
    const ratio = totalBuildDuration > 0 ? s.duration / totalBuildDuration : 0;
    const pct = (ratio * 100).toFixed(1);
    lines.push(`  #${i + 1}  ${s.pipelineName} → ${s.stageName}`);
    lines.push(`      耗时: ${formatDuration(s.duration)}  (占总耗时 ${pct}%)`);
  }
  lines.push(`\n  总耗时: ${formatDuration(totalBuildDuration)} (所有 Stage 耗时之和)`);

  // 获取耗时最长 Stage 的详情日志用于分析
  lines.push('\n═══════════════════════════════════════════════════════');
  lines.push('  耗时最长 Stage 的详情日志（用于分析优化点）');
  lines.push('═══════════════════════════════════════════════════════\n');
  const topStages = globalSorted.slice(0, 3);
  for (const s of topStages) {
    lines.push(`▸ ${s.pipelineName} → ${s.stageName} (${formatDuration(s.duration)})`);
    try {
      const detail = await (0, _buildHelpers.apiRequest)(`${baseUrl}/-/build/logs/stage/${sn}/${s.pipelineId}/${s.stageId}`, headers);
      if (detail.duration != null) {
        lines.push(`  Stage 实际耗时: ${formatDuration(detail.duration)}`);
      }
      if (Array.isArray(detail.content) && detail.content.length > 0) {
        lines.push('  ─── 日志（末尾 50 行）───');
        const logLines = detail.content;
        const tail = logLines.slice(Math.max(0, logLines.length - 50));
        for (const line of tail) {
          lines.push(`  ${line}`);
        }
        if (logLines.length > 50) {
          lines.push(`  ... (省略了前 ${logLines.length - 50} 行，共 ${logLines.length} 行)`);
        }
        lines.push('  ─── 日志结束 ───');
      } else {
        lines.push('  （无日志内容）');
      }
    } catch (e) {
      lines.push(`  查询 Stage 详情失败: ${e.message}`);
    }
    lines.push('');
  }

  // 统计摘要
  lines.push('═══════════════════════════════════════════════════════');
  lines.push('  统计摘要');
  lines.push('═══════════════════════════════════════════════════════\n');
  lines.push(`  Pipeline 数量: ${pipelines.length}`);
  lines.push(`  Stage 总数: ${allStages.length}`);
  lines.push(`  成功 Stage: ${allStages.filter(s => s.status === 'success').length}`);
  lines.push(`  失败 Stage: ${allStages.filter(s => s.status === 'error').length}`);
  lines.push(`  总耗时: ${formatDuration(totalBuildDuration)}`);
  if (globalSorted.length > 0) {
    const longest = globalSorted[0];
    lines.push(`  最慢 Stage: ${longest.pipelineName} → ${longest.stageName} (${formatDuration(longest.duration)})`);
  }

  // 检测潜在优化点
  lines.push('\n═══════════════════════════════════════════════════════');
  lines.push('  潜在优化点提示');
  lines.push('═══════════════════════════════════════════════════════\n');
  const hints = [];

  // 检测: 耗时超过 5 分钟的 Stage
  const slowStages = allStages.filter(s => s.duration > 300000);
  if (slowStages.length > 0) {
    hints.push(`⚠️  有 ${slowStages.length} 个 Stage 耗时超过 5 分钟，建议重点优化`);
    for (const s of slowStages) {
      hints.push(`   - ${s.pipelineName} → ${s.stageName}: ${formatDuration(s.duration)}`);
    }
  }

  // 检测: 耗时占比超过 50% 的单个 Stage
  const dominantStages = allStages.filter(s => totalBuildDuration > 0 && s.duration / totalBuildDuration > 0.5);
  if (dominantStages.length > 0) {
    for (const s of dominantStages) {
      const pct = (s.duration / totalBuildDuration * 100).toFixed(1);
      hints.push(`⚠️  Stage "${s.stageName}" 占总耗时 ${pct}%，是主要瓶颈`);
    }
  }

  // 检测: 单个 Pipeline 内 Stage 数很多但都串行
  for (const [pipelineName, pipeline] of pipelines) {
    if (Array.isArray(pipeline.stages) && pipeline.stages.length > 5) {
      const noDeps = pipeline.stages.filter(s => !s.needs || s.needs.length === 0);
      if (noDeps.length > 3) {
        hints.push(`💡 Pipeline "${pipelineName}" 有 ${noDeps.length} 个无依赖的 Stage，可考虑并行执行`);
      }
    }
  }
  if (hints.length === 0) {
    lines.push('  ✅ 未检测到明显的耗时异常');
  } else {
    for (const hint of hints) {
      lines.push(`  ${hint}`);
    }
  }
  return lines.join('\n');
}