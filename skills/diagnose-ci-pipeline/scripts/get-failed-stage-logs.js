#!/usr/bin/env node

/**
 * 查询流水线失败 Stage 日志
 *
 * 用法: node scripts/get-failed-stage-logs.js <sn>
 *
 * 自动获取所有失败 Stage 的详细日志和错误信息，同时输出耗时数据辅助分析。
 * 内置降级逻辑：Stage 详情失败时自动尝试全量日志下载（含 base64 解码）。
 *
 * 环境变量:
 *   CNB_API_ENDPOINT - API 地址（必填）
 *   CNB_REPO_SLUG    - 仓库标识，如 owner/repo（必填）
 *   PLUGIN_CNB_ACCESS_TOKEN - 访问令牌（必填）
 */

const sn = process.argv[2];
if (!sn) {
  console.error('用法: node scripts/get-failed-stage-logs.js <sn>');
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

async function requestText(path) {
  const url = `${API_ENDPOINT}/${REPO_SLUG}${path}`;
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    throw new Error(`请求失败: ${res.status} ${res.statusText} — ${url}`);
  }
  return res.text();
}

async function getBuildStatus(sn) {
  return request(`/-/build/status/${sn}`);
}

async function getStageDetail(sn, pipelineId, stageId) {
  return request(`/-/build/logs/stage/${sn}/${pipelineId}/${stageId}`);
}

/**
 * 降级方案：下载全量日志
 * API 返回可能是 JSON（含 base64 编码的 data.data 字段）或纯文本
 */
async function downloadFullLog(pipelineId) {
  const url = `${API_ENDPOINT}/${REPO_SLUG}/-/build/logs/${pipelineId}`;
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    throw new Error(`全量日志下载失败: ${res.status} ${res.statusText}`);
  }

  const body = await res.text();

  // 尝试 JSON 解析（可能含 base64 编码）
  try {
    const json = JSON.parse(body);
    if (json.data && typeof json.data === 'string') {
      // base64 编码的日志
      return Buffer.from(json.data, 'base64').toString('utf-8');
    }
    if (json.data && json.data.data && typeof json.data.data === 'string') {
      return Buffer.from(json.data.data, 'base64').toString('utf-8');
    }
    // JSON 但不是预期格式，返回原始内容
    return JSON.stringify(json, null, 2);
  } catch {
    // 纯文本格式，直接返回
    return body;
  }
}

async function main() {
  console.log(`查询构建 sn=${sn} 的流水线状态...\n`);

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

  let hasFailure = false;

  for (const [pipelineName, pipeline] of pipelines) {
    const { id: pipelineId, status, stages } = pipeline;

    if (!Array.isArray(stages)) continue;

    const failedStages = stages.filter((s) => s.status === 'error');
    if (failedStages.length === 0) continue;

    hasFailure = true;
    console.log(`━━━ 流水线: ${pipelineName} (status: ${status}) ━━━\n`);

    for (const stage of failedStages) {
      console.log(`▸ 失败 Stage: ${stage.name || stage.id} (status: ${stage.status})`);

      try {
        const detail = await getStageDetail(sn, pipelineId, stage.id);

        if (detail.error) {
          console.log(`  错误信息: ${detail.error}`);
        }
        if (detail.duration != null) {
          console.log(`  耗时: ${detail.duration}ms`);
        }

        if (Array.isArray(detail.content) && detail.content.length > 0) {
          console.log('  ─── 日志 ───');
          for (const line of detail.content) {
            console.log(`  ${line}`);
          }
          console.log('  ─── 日志结束 ───');
        } else {
          console.log('  （无日志内容，尝试降级获取全量日志...）');
          throw new Error('Stage 详情无日志内容，降级到全量日志');
        }
      } catch (e) {
        // 降级：尝试下载全量日志
        console.log(`  Stage 详情获取失败或无日志（${e.message}），尝试全量日志下载...`);
        try {
          const fullLog = await downloadFullLog(pipelineId);
          if (fullLog && fullLog.trim()) {
            console.log('  ─── 全量日志（末尾 100 行）───');
            const lines = fullLog.split('\n');
            const tail = lines.slice(Math.max(0, lines.length - 100));
            for (const line of tail) {
              console.log(`  ${line}`);
            }
            if (lines.length > 100) {
              console.log(`  ... (省略了前 ${lines.length - 100} 行，共 ${lines.length} 行)`);
            }
            console.log('  ─── 全量日志结束 ───');
          } else {
            console.log('  全量日志也为空');
          }
        } catch (e2) {
          console.error(`  全量日志下载也失败: ${e2.message}`);
          console.log('  请使用 cnb-api 手动获取各 Stage 详情');
        }
      }

      console.log();
    }
  }

  if (!hasFailure) {
    console.log('所有流水线均无失败的 Stage');
    console.log(`整体构建状态: ${buildStatus.status}`);
  }

  // 附加：输出所有 Stage 的耗时概览（辅助性能分析）
  console.log('\n━━━ 耗时概览（所有 Stage）━━━\n');
  for (const [pipelineName, pipeline] of pipelines) {
    const { stages } = pipeline;
    if (!Array.isArray(stages)) continue;
    for (const stage of stages) {
      const name = stage.name || stage.id;
      const duration = stage.duration != null ? `${stage.duration}ms` : 'N/A';
      const statusIcon = stage.status === 'success' ? '✅' : stage.status === 'error' ? '❌' : '⏳';
      console.log(`  ${statusIcon} ${pipelineName} → ${name}: ${duration} (${stage.status})`);
    }
  }
}

main().catch((e) => {
  console.error(`执行失败: ${e.message}`);
  process.exit(1);
});
