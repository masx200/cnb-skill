"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.formatParams = formatParams;
exports.getToolParamDefs = getToolParamDefs;
var _helpData = require("./help-data");
var _parsers = require("./parsers");
var _buildNestedFieldMap = require("../utils/build-nested-field-map");
var _restoreOriginalKeys = require("../utils/restore-original-keys");
var _matchArrayObjectField = require("../utils/match-array-object-field");
/**
 * 获取 tool 的参数定义（用于自动分发 --key value 到 path/query）
 */
function getToolParamDefs(moduleName, toolName) {
  const toolHelp = _helpData.helpData.modulesHelp?.[moduleName]?.[toolName];
  if (!toolHelp) return null;
  return toolHelp.help?.parameter || {};
}

/**
 * 格式化参数
 * 支持新的 --key value 扁平格式，同时向后兼容旧的 --path/--query JSON 格式。
 * 根据 help.json 中的参数定义，自动将扁平参数分发到 path 或 query。
 * @param params 原始参数对象
 * @returns 格式化后的参数对象，包含 module, tool, path, query, data 等
 */
function formatParams(params) {
  // 先将 CLI 带 '-' 的参数名还原为原始 '_'/'@' 参数名
  params = (0, _restoreOriginalKeys.restoreOriginalKeys)(params);
  const formatted = {
    module: params.module,
    tool: params.tool
  };

  // 保留控制标志
  if (params.help) formatted.help = true;
  if (params.short) formatted.short = true;
  if (params.verbose) formatted.verbose = true;

  // 新格式：将其他 --key value 根据 help.json 自动分发到 path/query
  const paramDefs = getToolParamDefs(params.module, params.tool);
  if (paramDefs) {
    const pathDef = paramDefs.path || {};
    const queryDef = paramDefs.query || {};
    const bodyProps = paramDefs.body?.schema?.properties || {};
    const reservedKeys = new Set(['module', 'tool', 'help', 'short', 'verbose', 'path', 'query', 'data', 'h', 'v']);

    // 收集 array<object> 展开字段的临时存储：{ arrayName: { propName: string[] } }
    const arrayObjectCollector = {};

    // 收集嵌套对象展开字段的临时存储（深层嵌套结构）：{ rootObjectKey: { nested: { path: value } } }
    const nestedObjectCollector = {};

    // 预建所有嵌套对象字段的 camelCased flat key → pathKeys 映射表
    const nestedFieldMap = new Map();
    for (const [rootKey, rootProp] of Object.entries(bodyProps)) {
      if (rootProp.type === 'object' && rootProp.properties && Object.keys(rootProp.properties).length > 0) {
        const subMap = (0, _buildNestedFieldMap.buildNestedFieldMap)(rootProp.properties, rootKey, [rootKey]);
        for (const [k, v] of subMap) {
          nestedFieldMap.set(k, v);
        }
      }
    }
    for (const [key, value] of Object.entries(params)) {
      // 保留字兜底：仅当 tool 的 body schema 未声明同名字段时才跳过。
      // 某些接口（如 knowledge-base/query-knowledge-base）的 body 字段恰好叫 query ，
      // 若一律跳过会把值吞掉导致 400。改为：schema 声明了就按 body 字段走，未声明保持原行为。
      if (reservedKeys.has(key) && !bodyProps[key]) continue;
      // boolean 值需要特殊处理：嵌套对象的 boolean 子字段不能跳过
      if (typeof value === 'boolean') {
        const nestedMapping = nestedFieldMap.get(key);
        if (nestedMapping && nestedMapping.leafSchema?.type === 'boolean') {
          const {
            pathKeys
          } = nestedMapping;
          const rootKey = pathKeys[0];
          if (!nestedObjectCollector[rootKey]) {
            nestedObjectCollector[rootKey] = {};
          }
          const subPathKeys = pathKeys.slice(1);
          let target = nestedObjectCollector[rootKey];
          for (let pi = 0; pi < subPathKeys.length - 1; pi++) {
            if (!target[subPathKeys[pi]] || typeof target[subPathKeys[pi]] !== 'object') {
              target[subPathKeys[pi]] = {};
            }
            target = target[subPathKeys[pi]];
          }
          target[subPathKeys[subPathKeys.length - 1]] = value;
        }
        continue;
      }
      if (pathDef[key]) {
        // 归入 path
        if (!formatted.path) formatted.path = {};
        formatted.path[key] = value;
      } else if (queryDef[key]) {
        // 归入 query
        if (!formatted.query) formatted.query = {};
        const paramType = queryDef[key].type;
        if (paramType === 'number' && typeof value === 'string' && !isNaN(Number(value))) {
          formatted.query[key] = Number(value);
        } else {
          formatted.query[key] = value;
        }
      } else if (bodyProps[key]) {
        // body 字段（无冲突，直接用原 key）
        if (!formatted.data) formatted.data = {};
        if (Array.isArray(value)) {
          formatted.data[key] = value;
        } else if (bodyProps[key].type === 'string') {
          // schema 定义为 string 类型时，保持原始字符串，不做 JSON 解析
          // 避免纯数字字符串（如 "123"）被转为 number
          formatted.data[key] = value;
        } else {
          formatted.data[key] = (0, _parsers.tryParseJSON)(value);
        }
      } else {
        // 处理 d- 前缀（冲突时 CLI 以 d- 前缀传入）
        const stripped = key.startsWith('d-') || key.startsWith('d_') ? key.replace(/^d[-_]/, '') : key;

        // 尝试匹配嵌套对象展开字段（通过预建映射表，兼容 Commander camelCase）
        const nestedMapping = nestedFieldMap.get(stripped);
        // 尝试匹配 array<object> 展开字段
        const arrayMatch = (0, _matchArrayObjectField.matchArrayObjectField)(stripped, bodyProps);
        if (nestedMapping) {
          // 匹配到嵌套对象叶子字段
          const {
            pathKeys,
            leafSchema
          } = nestedMapping;
          const rootKey = pathKeys[0];
          if (!nestedObjectCollector[rootKey]) {
            nestedObjectCollector[rootKey] = {};
          }
          // 类型转换
          let convertedValue = value;
          if (leafSchema?.type === 'number' && typeof value === 'string' && !isNaN(Number(value))) {
            convertedValue = Number(value);
          } else if (leafSchema?.type === 'boolean') {
            convertedValue = value === 'true' || value === true;
          } else if (typeof value === 'string') {
            convertedValue = (0, _parsers.tryParseJSON)(value);
          }
          // 用 pathKeys（去掉根 key）深度设置到 collector 中
          const subPathKeys = pathKeys.slice(1);
          let target = nestedObjectCollector[rootKey];
          for (let pi = 0; pi < subPathKeys.length - 1; pi++) {
            if (!target[subPathKeys[pi]] || typeof target[subPathKeys[pi]] !== 'object') {
              target[subPathKeys[pi]] = {};
            }
            target = target[subPathKeys[pi]];
          }
          target[subPathKeys[subPathKeys.length - 1]] = convertedValue;
        } else if (arrayMatch) {
          // 收集到 collector 中，后续统一 zip
          if (!arrayObjectCollector[arrayMatch.arrayKey]) {
            arrayObjectCollector[arrayMatch.arrayKey] = {};
          }
          const vals = Array.isArray(value) ? value : [value];
          arrayObjectCollector[arrayMatch.arrayKey][arrayMatch.subKey] = vals;
        } else if (key.startsWith('d-') || key.startsWith('d_')) {
          // body 字段（有冲突，CLI 中以 d- 或 d_ 前缀传入）
          const originalKey = key.replace(/^d[-_]/, '');
          if (bodyProps[originalKey]) {
            if (!formatted.data) formatted.data = {};
            formatted.data[originalKey] = Array.isArray(value) ? value : (0, _parsers.tryParseJSON)(value);
          } else {
            if (!formatted.query) formatted.query = {};
            formatted.query[key] = typeof value === 'string' && !isNaN(Number(value)) ? Number(value) : value;
          }
        } else {
          // 未知参数，尝试放入 query（兼容）
          if (!formatted.query) formatted.query = {};
          formatted.query[key] = typeof value === 'string' && !isNaN(Number(value)) ? Number(value) : value;
        }
      }
    }

    // 将 array<object> 展开字段按索引 zip 合并为对象数组
    for (const [arrayKey, subProps] of Object.entries(arrayObjectCollector)) {
      if (!formatted.data) formatted.data = {};
      const subKeys = Object.keys(subProps);
      const maxLen = Math.max(...subKeys.map(k => subProps[k].length));
      const result = [];
      for (let i = 0; i < maxLen; i++) {
        const obj = {};
        for (const subKey of subKeys) {
          const val = subProps[subKey][i];
          if (val !== undefined) {
            const itemProp = bodyProps[arrayKey]?.items?.properties?.[subKey];
            if (itemProp?.type === 'number' && !isNaN(Number(val))) {
              obj[subKey] = Number(val);
            } else {
              obj[subKey] = val;
            }
          }
        }
        result.push(obj);
      }
      formatted.data[arrayKey] = result;
    }

    // 将嵌套对象展开字段组装回嵌套结构
    for (const [objectKey, subProps] of Object.entries(nestedObjectCollector)) {
      if (!formatted.data) formatted.data = {};
      formatted.data[objectKey] = subProps;
    }
  }

  // 当没有传递 query 时，要判断当前 tool 是否支持 query
  if (formatted.query === undefined) {
    const paramDefs2 = getToolParamDefs(formatted.module, formatted.tool);
    if (paramDefs2?.query) {
      formatted.query = {};
    }
  }
  return formatted;
}