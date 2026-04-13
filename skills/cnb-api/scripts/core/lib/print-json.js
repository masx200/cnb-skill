"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.printJSON = printJSON;
/**
 * 将数据转换为格式化的 JSON 字符串
 * @param data 要序列化的数据（可以是任意类型）缩进）
 * @param verbose 是否 verbose 模式
 * @returns 格式化的 JSON 字符串，如果序列化失败则返回错误信息的 JSON
 */
function printJSON(data, verbose = false) {
  return verbose ? JSON.stringify(data, null, 2) : JSON.stringify(data);
}