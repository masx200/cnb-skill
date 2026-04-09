"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.showModuleHelp = showModuleHelp;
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

/**
 * 显示模块帮助文档
 * @param helpData 帮助数据
 * @param moduleName 模块名称
 */
function showModuleHelp(helpData, moduleName) {
  const moduleHelpData = helpData.modulesHelp[moduleName];
  if (!moduleHelpData) {
    console.error(`模块 ${moduleName} 不存在`);
    process.exit(1);
  }
  const cliCmd = "cnb" || 'cnb';
  const entries = Object.values(moduleHelpData).map(info => ({
    name: info.filename,
    summary: trimSummary(info.summary || '')
  }));
  const maxNameLen = Math.max(...entries.map(e => e.name.length));
  const pad = maxNameLen + 2;
  let toolListMsg = '';
  for (const {
    name,
    summary
  } of entries) {
    toolListMsg += `  ${name.padEnd(pad)} ${summary}\n`;
  }
  const helpMsg = `
${moduleName} 模块

工具:
${toolListMsg}
用法: ${cliCmd} ${moduleName} <tool> --help
`;
  console.log(helpMsg);
}