"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.trimSummary = trimSummary;
/**
 * 去除 summary 中的英文部分（保留中文句号前的内容）
 */
function trimSummary(summary) {
  if (!summary) return '';
  // 匹配中文句号"。"后面跟英文的模式，只保留中文部分
  const match = summary.match(/^(.*?[\u4e00-\u9fff].*?)[。.]\s*[A-Z]/);
  if (match) return match[1];
  // 没有匹配到则返回原文
  return summary;
}