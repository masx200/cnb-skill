#!/usr/bin/env node

/**
 * 查询流水线所有 Stage 的耗时数据并分析瓶颈
 *
 * 用法: node scripts/get-pipeline-timing.js <sn>
 *
 * 环境变量:
 *   CNB_API_ENDPOINT - API 地址，默认 https://api.cnb.cool
 *   CNB_REPO_SLUG    - 仓库标识，如 owner/repo（必填）
 *   PLUGIN_CNB_ACCESS_TOKEN - 访问令牌（必填）
 */

const sn = process.argv[2];
if (!sn) {
  console.error('用法: node scripts/get-pipeline-timing.js <sn>');
  process.exit(1);
}

const API_ENDPOINT = process.env.CNB_API_ENDPOINT;
const REPO_SLUG = process.env.CNB_REPO_SLUG;
const TOKEN = process.env.PLUGIN_CNB_ACCESS_TOKEN;

if (!REPO_SLUG) {
  console.error('缺少环境变量 CNB_REPO_SLUG');
  process.exit(1);
}
if (!TOKEN) {
  console.error('缺少环境变量 PLUGIN_CNB_ACCESS_TOKEN');
  process.exit(1);
}

const HEADERS = {
  Accept: 'application/vnd.cnb.api+json',
  Authorization: TOKEN,
};

async function request(path) {
  const url = `${API_ENDPOINT}/${REPO_SLUG}${path}`;
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    throw new Error(`请求失败: ${res.status} ${res.statusText} — ${url}`);
  }
  return res.json();
}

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

async function getBuildStatus(sn) {
  return request(`/-/build/status/${sn}`);
}

async function getStageDetail(sn, pipelineId, stageId) {
  return request(`/-/build/logs/stage/${sn}/${pipelineId}/${stageId}`);
}

async function main() {
  console.log(`查询构建 sn=${sn} 的流水线耗时数据...\n`);

  const buildStatus = await getBuildStatus(sn);

  if (!buildStatus.pipelinesStatus || typeof buildStatus.pipelinesStatus !== 'object') {
    console.log('未找到流水线状态信息');
    console.log('返回数据:', JSON.stringify(buildStatus, null, 2));
    return;
  }

  const pipelines = Object.entries(buildStatus.pipelinesStatus);
  if (pipelines.length === 0) {
    console.log('该构建没有流水线');
    return;
  }

  // 收集所有 Stage 的耗时数据
  const allStages = [];
  let totalBuildDuration = 0;

  console.log('═══════════════════════════════════════════════════════');
  console.log('  CI 流水线耗时分析');
  console.log('═══════════════════════════════════════════════════════\n');

  for (const [pipelineName, pipeline] of pipelines) {
    const { id: pipelineId, status, stages } = pipeline;

    if (!Array.isArray(stages) || stages.length === 0) continue;

    // 计算 Pipeline 总耗时（取所有 stage 中的最大结束时间 - 最小开始时间，或求和）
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
        needs: stage.needs || [],
      });
    }

    totalBuildDuration += pipelineDuration;

    console.log(`━━━ Pipeline: ${pipelineName} (status: ${status}, 总耗时: ${formatDuration(pipelineDuration)}) ━━━\n`);

    // 按耗时从大到小排序
    const sorted = [...stageTimings].sort((a, b) => b.duration - a.duration);

    for (const s of sorted) {
      const ratio = pipelineDuration > 0 ? s.duration / pipelineDuration : 0;
      const pct = (ratio * 100).toFixed(1);
      const bar = progressBar(ratio);
      const statusIcon = s.status === 'success' ? '✅' : s.status === 'error' ? '❌' : '⏳';
      console.log(`  ${statusIcon} ${s.stageName}`);
      console.log(`     耗时: ${formatDuration(s.duration)}  (${pct}%)  ${bar}`);
    }

    console.log();
    allStages.push(...stageTimings);
  }

  // 全局 Stage 耗时排行
  console.log('═══════════════════════════════════════════════════════');
  console.log('  全局 Stage 耗时排行 (Top 10)');
  console.log('═══════════════════════════════════════════════════════\n');

  const globalSorted = [...allStages].sort((a, b) => b.duration - a.duration);
  const top10 = globalSorted.slice(0, 10);

  for (let i = 0; i < top10.length; i++) {
    const s = top10[i];
    const ratio = totalBuildDuration > 0 ? s.duration / totalBuildDuration : 0;
    const pct = (ratio * 100).toFixed(1);
    console.log(`  #${i + 1}  ${s.pipelineName} → ${s.stageName}`);
    console.log(`      耗时: ${formatDuration(s.duration)}  (占总耗时 ${pct}%)`);
  }

  console.log(`\n  总耗时: ${formatDuration(totalBuildDuration)} (所有 Stage 耗时之和)`);

  // 获取耗时最长 Stage 的详情日志用于分析
  console.log('\n═══════════════════════════════════════════════════════');
  console.log('  耗时最长 Stage 的详情日志（用于分析优化点）');
  console.log('═══════════════════════════════════════════════════════\n');

  const topStages = globalSorted.slice(0, 3);
  for (const s of topStages) {
    console.log(`▸ ${s.pipelineName} → ${s.stageName} (${formatDuration(s.duration)})`);
    try {
      const detail = await getStageDetail(sn, s.pipelineId, s.stageId);

      if (detail.duration != null) {
        console.log(`  Stage 实际耗时: ${formatDuration(detail.duration)}`);
      }

      if (Array.isArray(detail.content) && detail.content.length > 0) {
        console.log('  ─── 日志（末尾 50 行）───');
        const lines = detail.content;
        const tail = lines.slice(Math.max(0, lines.length - 50));
        for (const line of tail) {
          console.log(`  ${line}`);
        }
        if (lines.length > 50) {
          console.log(`  ... (省略了前 ${lines.length - 50} 行，共 ${lines.length} 行)`);
        }
        console.log('  ─── 日志结束 ───');
      } else {
        console.log('  （无日志内容）');
      }
    } catch (e) {
      console.error(`  查询 Stage 详情失败: ${e.message}`);
    }
    console.log();
  }

  // 输出统计摘要
  console.log('═══════════════════════════════════════════════════════');
  console.log('  统计摘要');
  console.log('═══════════════════════════════════════════════════════\n');

  console.log(`  Pipeline 数量: ${pipelines.length}`);
  console.log(`  Stage 总数: ${allStages.length}`);
  console.log(`  成功 Stage: ${allStages.filter((s) => s.status === 'success').length}`);
  console.log(`  失败 Stage: ${allStages.filter((s) => s.status === 'error').length}`);
  console.log(`  总耗时: ${formatDuration(totalBuildDuration)}`);

  if (globalSorted.length > 0) {
    const longest = globalSorted[0];
    console.log(`  最慢 Stage: ${longest.pipelineName} → ${longest.stageName} (${formatDuration(longest.duration)})`);
  }

  // 检测潜在优化点
  console.log('\n═══════════════════════════════════════════════════════');
  console.log('  潜在优化点提示');
  console.log('═══════════════════════════════════════════════════════\n');

  const hints = [];

  // 检测: 耗时超过 5 分钟的 Stage
  const slowStages = allStages.filter((s) => s.duration > 300000);
  if (slowStages.length > 0) {
    hints.push(`⚠️  有 ${slowStages.length} 个 Stage 耗时超过 5 分钟，建议重点优化`);
    for (const s of slowStages) {
      hints.push(`   - ${s.pipelineName} → ${s.stageName}: ${formatDuration(s.duration)}`);
    }
  }

  // 检测: 耗时占比超过 50% 的单个 Stage
  const dominantStages = allStages.filter(
    (s) => totalBuildDuration > 0 && s.duration / totalBuildDuration > 0.5
  );
  if (dominantStages.length > 0) {
    for (const s of dominantStages) {
      const pct = ((s.duration / totalBuildDuration) * 100).toFixed(1);
      hints.push(
        `⚠️  Stage "${s.stageName}" 占总耗时 ${pct}%，是主要瓶颈`
      );
    }
  }

  // 检测: 单个 Pipeline 内 Stage 数很多但都串行
  for (const [pipelineName, pipeline] of pipelines) {
    if (Array.isArray(pipeline.stages) && pipeline.stages.length > 5) {
      const noDeps = pipeline.stages.filter(
        (s) => !s.needs || s.needs.length === 0
      );
      if (noDeps.length > 3) {
        hints.push(
          `💡 Pipeline "${pipelineName}" 有 ${noDeps.length} 个无依赖的 Stage，可考虑并行执行`
        );
      }
    }
  }

  if (hints.length === 0) {
    console.log('  ✅ 未检测到明显的耗时异常');
  } else {
    for (const hint of hints) {
      console.log(`  ${hint}`);
    }
  }

  console.log();
}

main().catch((e) => {
  console.error(`执行失败: ${e.message}`);
  process.exit(1);
});
