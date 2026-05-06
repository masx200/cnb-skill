"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.executeAction = executeAction;
var _shortcuts = require("../shortcuts");
var _upload = require("../utils/upload");
var _buildDiagnostics = require("./build-diagnostics");
var _buildTiming = require("./build-timing");
var _formatParams = require("./format-params");
var _formatOutput = require("./format-output");
var _loader = require("../../loader");
// @ts-ignore

/**
 * 加载 tool 模块并返回其 default 导出函数
 */
function loadToolFunction(moduleName, toolName) {
  const toolFunction = (0, _loader.getLoader)(moduleName, toolName);
  if (!toolFunction) {
    console.error(`工具函数不存在`);
    process.exit(1);
  }
  return toolFunction;
}

/**
 * 处理上传命令的独立分支
 * 上传命令只需要 --file 和自动注入的 path 参数，不经过 formatParams
 */
async function executeUpload(shortcut, opts) {
  const toolFunction = loadToolFunction(shortcut.module, shortcut.tool);
  return (0, _upload.handleUpload)(shortcut, opts.file, toolFunction, shortcut.autoPath);
}
async function executeAction(moduleArg, toolArg, opts, parentCmd) {
  // Commander 已解析好所有 option，直接构建 params
  const params = {};
  if (moduleArg) params.module = moduleArg;
  if (toolArg) params.tool = toolArg;

  // 从 Commander 解析好的 opts 中取出所有参数
  const reservedKeys = new Set(['help', 'h']);
  for (const [key, value] of Object.entries(opts)) {
    if (reservedKeys.has(key)) continue;
    if (value !== undefined) {
      params[key] = value;
    }
  }
  if (params.short) {
    (0, _shortcuts.showShort)();
    process.exit(0);
  }
  const shortcut = (0, _shortcuts.resolveShortcut)(params.module, params.tool);
  if (shortcut) {
    params.module = shortcut.module;
    params.tool = shortcut.tool;
    for (const [key, value] of Object.entries(shortcut.autoPath)) {
      if (!params[key]) {
        params[key] = value;
      }
    }
    if (shortcut.autoData) {
      for (const [key, value] of Object.entries(shortcut.autoData)) {
        if (params[key] === undefined) {
          params[key] = value;
        }
      }
    }
  }
  if (!params.tool) {
    parentCmd.help();
  }

  // 上传命令走独立分支：只需 --file + autoPath，跳过 formatParams 常规流程
  if (shortcut?.upload) {
    const data = await executeUpload(shortcut, opts);
    const toolKey = `${shortcut.module}/${shortcut.tool}`;
    const isVerbose = !!opts.verbose;
    console.log((0, _formatOutput.formatOutput)(data, isVerbose, !isVerbose, toolKey));
    return;
  }

  // 自定义命令走独立分支（不通过 swagger 生成的 tool 函数）
  if (shortcut?.tool === '__get-ci-logs__') {
    const result = await (0, _buildDiagnostics.diagnoseBuild)({
      repo: process.env.CNB_REPO_SLUG || '',
      sn: opts.sn || undefined,
      prNumber: process.env.CNB_PULL_REQUEST_IID || undefined
    });
    console.log(result);
    return;
  }
  if (shortcut?.tool === '__get-ci-timing__') {
    const result = await (0, _buildTiming.analyzeBuildTiming)({
      repo: process.env.CNB_REPO_SLUG || '',
      sn: opts.sn || undefined,
      prNumber: process.env.CNB_PULL_REQUEST_IID || undefined
    });
    console.log(result);
    return;
  }
  const formattedParams = (0, _formatParams.formatParams)(params);
  const toolFunction = loadToolFunction(formattedParams.module, formattedParams.tool);
  const toolsParam = [];
  let pathAndQueryParams = null;
  if (formattedParams.path && Object.keys(formattedParams.path).length === 1 && !formattedParams.query) {
    pathAndQueryParams = formattedParams.path[Object.keys(formattedParams.path)[0]];
  } else {
    if (formattedParams.path) {
      pathAndQueryParams = {
        ...formattedParams.path
      };
    }
    if (formattedParams.query) {
      pathAndQueryParams = {
        ...(pathAndQueryParams && typeof pathAndQueryParams === 'object' ? pathAndQueryParams : {}),
        ...formattedParams.query
      };
    }
  }
  if (pathAndQueryParams) {
    toolsParam.push(pathAndQueryParams);
  }
  if (formattedParams.data) {
    toolsParam.push(formattedParams.data);
  }
  const data = await toolFunction(...toolsParam);
  const toolKey = `${formattedParams.module}/${formattedParams.tool}`;
  const isVerbose = !!formattedParams.verbose;
  const isSummary = shortcut ? !isVerbose : false;
  console.log((0, _formatOutput.formatOutput)(data, isVerbose, isSummary, toolKey));
}