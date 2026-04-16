"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getExtraHelpText = getExtraHelpText;
/**
 * 生成额外的帮助提示字符串
 * 包含模块列表和用法示例，供 commander .addHelpText() 使用
 */
function getExtraHelpText() {
  const cliCmd = "cnb" || 'cnb';
  return `

用法: ${cliCmd} issues list-issues --repo my-org/my-repo --page 1 --pageSize 10
      ${cliCmd} issues create-issue --repo my-org/my-repo --title Bug
帮助: ${cliCmd} <module> --help
      ${cliCmd} <module> <tool> --help
快捷: ${cliCmd} --short`;
}