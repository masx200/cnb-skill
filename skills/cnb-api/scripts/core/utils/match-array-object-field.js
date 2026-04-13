"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.matchArrayObjectField = matchArrayObjectField;
/**
 * 检测是否为 array<object> 展开字段（格式：bodyArrayKey@subPropName）
 * Commander 不会对 '@' 做 camelCase，所以直接匹配原始 key
 */
function matchArrayObjectField(camelKey, bodyProps) {
  for (const [rootKey, rootProp] of Object.entries(bodyProps)) {
    if (rootProp.type !== 'array' || !rootProp.items?.properties) continue;
    for (const subKey of Object.keys(rootProp.items.properties)) {
      const flatKey = `${rootKey}@${subKey}`;
      if (flatKey === camelKey) {
        return {
          arrayKey: rootKey,
          subKey
        };
      }
    }
  }
  return null;
}