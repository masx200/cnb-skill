"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.restoreOriginalKeys = restoreOriginalKeys;
var _keyMappingData = require("../lib/key-mapping-data");
/**
 * 将 CLI 传入的带 '-' 的参数名还原为原始的 '_' 或 '@' 参数名
 * 通过 key-mapping.json 中的映射表进行查找还原
 */
function restoreOriginalKeys(params) {
  const moduleName = params.module;
  const toolName = params.tool;
  if (!moduleName || !toolName) return params;
  const toolMapping = _keyMappingData.keyMappingData[moduleName]?.[toolName];
  if (!toolMapping) return params;
  const restored = {};
  for (const [key, value] of Object.entries(params)) {
    const originalKey = toolMapping[key];
    restored[originalKey || key] = value;
  }
  return restored;
}