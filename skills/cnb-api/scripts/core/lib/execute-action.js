"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.executeAction = executeAction;
var _fs = _interopRequireDefault(require("fs"));
var _path = _interopRequireDefault(require("path"));
var _shortcuts = require("../shortcuts");
var _upload = require("../utils/upload");
var _formatParams = require("./format-params");
var _formatOutput = require("./format-output");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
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
  const formattedParams = (0, _formatParams.formatParams)(params);
  const toolPath = _path.default.join(__dirname, '../../modules', `${formattedParams.module}/${formattedParams.tool}.js`);
  if (!_fs.default.existsSync(toolPath)) {
    console.error(`工具文件不存在: ${toolPath}`);
    process.exit(1);
  }
  const toolModule = require(toolPath);
  const toolFunction = toolModule.default;
  if (!toolFunction) {
    console.error(`工具函数不存在`);
    process.exit(1);
  }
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
  let data;
  if (shortcut?.upload) {
    data = await (0, _upload.handleUpload)(shortcut, formattedParams.data?.file, toolFunction, pathAndQueryParams);
  } else {
    if (formattedParams.data) {
      toolsParam.push(formattedParams.data);
    }
    data = await toolFunction(...toolsParam);
  }
  const toolKey = `${formattedParams.module}/${formattedParams.tool}`;
  const isVerbose = !!formattedParams.verbose;
  const isSummary = shortcut ? !isVerbose : false;
  console.log((0, _formatOutput.formatOutput)(data, isVerbose, isSummary, toolKey));
}