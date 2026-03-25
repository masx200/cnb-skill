#!/usr/bin/env node

/**
 * 查询流水线失败 Stage 日志
 *
 * 用法: node scripts/get-failed-stage-logs.js <sn>
 *
 * 环境变量:
 *   CNB_API_ENDPOINT - API 地址，默认 https://api.cnb.cool
 *   CNB_REPO_SLUG    - 仓库标识，如 owner/repo（必填）
 *   PLUGIN_CNB_ACCESS_TOKEN        - 访问令牌（必填）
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

async function getBuildStatus(sn) {
  return request(`/-/build/status/${sn}`);
}

async function getStageDetail(sn, pipelineId, stageId) {
  return request(`/-/build/logs/stage/${sn}/${pipelineId}/${stageId}`);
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
          console.log('  （无日志内容）');
        }
      } catch (e) {
        console.error(`  查询 Stage 详情失败: ${e.message}`);
      }

      console.log();
    }
  }

  if (!hasFailure) {
    console.log('所有流水线均无失败的 Stage');
    console.log(`整体构建状态: ${buildStatus.status}`);
  }
}

main().catch((e) => {
  console.error(`执行失败: ${e.message}`);
  process.exit(1);
});
