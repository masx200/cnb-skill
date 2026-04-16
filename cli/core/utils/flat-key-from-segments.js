"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.flatKeyFromSegments = flatKeyFromSegments;
/**
 * 生成 CLI flat key：按 '@' 连接层级
 * 例如 "testBody@critical_count@id"
 * Commander 不会对 '@' 做 camelCase 转换，所以 key 保持原样
 */
function flatKeyFromSegments(str) {
  return str;
}