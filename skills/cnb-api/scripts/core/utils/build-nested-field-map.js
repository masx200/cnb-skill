"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.buildNestedFieldMap = buildNestedFieldMap;
/**
 * 递归遍历嵌套对象的 schema，生成所有叶子节点的 flat key 映射
 * @param props  当前层级的 properties
 * @param prefix 当前层级的 CLI flat key 前缀（用 @ 连接），如 "testBody"
 * @param pathKeys 当前层级的 schema 路径数组，如 ["testBody"]
 * @returns Map<flatKey, NestedFieldMapping>
 */
function buildNestedFieldMap(props, prefix, pathKeys) {
  const map = new Map();
  for (const [subKey, subProp] of Object.entries(props)) {
    const flatKey = `${prefix}@${subKey}`;
    const currentPath = [...pathKeys, subKey];
    if (subProp.type === 'object' && subProp.properties && Object.keys(subProp.properties).length > 0) {
      // 嵌套对象：继续递归
      const subMap = buildNestedFieldMap(subProp.properties, flatKey, currentPath);
      for (const [k, v] of subMap) {
        map.set(k, v);
      }
    } else {
      // 叶子节点：注册 flat key
      const camelKey = flatKey;
      map.set(camelKey, {
        pathKeys: currentPath,
        leafSchema: subProp
      });
    }
  }
  return map;
}