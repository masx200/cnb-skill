"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.compactResponse = compactResponse;
exports.formatOutput = formatOutput;
exports.isStandardResponse = isStandardResponse;
var _printJson = require("./print-json");
var _summaryExtractors = require("./summary-extractors");
/**
 * 精简响应对象（非 verbose 模式使用）
 * - 去掉 trace（仅错误时保留）
 * - 去掉 header（原始 x-cnb-* 头）
 * - 仅列表 API 时保留分页信息
 */
function compactResponse(response) {
  if (!response || typeof response !== 'object') return response;
  const compact = {
    status: response.status
  };

  // 仅错误时保留 trace
  if (response.status >= 300 && response.trace) {
    compact.trace = response.trace;
  }

  // 仅列表 API 时保留分页信息
  if (response.total != null) {
    compact.page = response.page;
    compact.pageSize = response.pageSize;
    compact.total = response.total;
    compact.totalPages = response.totalPages;
  }
  compact.data = response.data;
  return compact;
}

/**
 * 判断是否是标准响应结构（有 status + data 字段）
 * cag.config.js 中的 responseConverter 可能返回裸 data（不含 status），需要区分处理
 */
function isStandardResponse(response) {
  return response && typeof response === 'object' && typeof response.status === 'number' && 'data' in response;
}

/**
 * 格式化 CLI 输出
 * - verbose 模式：完整 JSON（含 trace、header 等全部字段）
 * - 快捷命令默认：只输出核心摘要字段
 * - 非快捷命令默认：精简 JSON（去掉 trace、header，保留完整 data）
 * @param response 原始响应
 * @param verbose 是否 verbose 模式
 * @param summary 是否 summary 模式
 * @param toolKey 当前 tool 标识，格式为 "module/tool"，用于匹配摘要配置
 */
function formatOutput(response, verbose, summary, toolKey) {
  // --verbose 模式：输出完整原始信息
  if (verbose) {
    return (0, _printJson.printJSON)(response, verbose);
  }

  // converter 可能返回裸 data（没有标准 {status, data} 结构），直接输出
  if (!isStandardResponse(response)) {
    if (summary) {
      const summarized = (0, _summaryExtractors.summarizeResponse)(response, toolKey);
      if (summarized !== null) {
        return (0, _printJson.printJSON)(summarized);
      }
    }
    return (0, _printJson.printJSON)(response);
  }

  // 精简响应
  const compact = compactResponse(response);

  // summary 模式：对特定 tool 应用摘要提取（仅成功响应）
  if (summary && compact.status >= 200 && compact.status < 300) {
    const summarized = (0, _summaryExtractors.summarizeResponse)(compact.data, toolKey);
    if (summarized !== null) {
      compact.data = summarized;
    }
  }
  return (0, _printJson.printJSON)(compact);
}