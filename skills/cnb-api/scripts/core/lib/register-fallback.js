"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.registerFallbackAction = registerFallbackAction;
var _executeAction = require("./execute-action");
/**
 * 顶层 fallback action：处理快捷命令等未被子命令匹配的情况
 */
function registerFallbackAction(program) {
  program.argument('[module]', '模块名称').argument('[tool]', '工具名称').action(async (moduleArg, toolArg, opts) => {
    await (0, _executeAction.executeAction)(moduleArg, toolArg, opts, program);
  });
}