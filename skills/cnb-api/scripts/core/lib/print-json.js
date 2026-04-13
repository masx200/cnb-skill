"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.printJSON = printJSON;
var _toon = require("@toon-format/toon");
/**
 * 将数据转换为格式化的 JSON 字符串
 * @param data 要序列化的数据（可以是任意类型）缩进）
 * @param verbose 是否 verbose 模式
 * @returns 格式化的 JSON 字符串，如果序列化失败则返回错误信息的 JSON
 */
function printJSON(data, verbose = false) {
  if (verbose) {
    return JSON.stringify(data, null, 2);
  } else {
    try {
      return (0, _toon.encode)(data);
    } catch (e) {
      return JSON.stringify(data);
    }
  }
}