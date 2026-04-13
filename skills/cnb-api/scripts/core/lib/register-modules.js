"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.registerModuleCommands = registerModuleCommands;
var _commander = require("commander");
var _trimSummary = require("./trim-summary");
var _helpData = require("./help-data");
var _flatOptionsData = require("./flat-options-data");
var _executeAction = require("./execute-action");
var _shortcuts = require("../shortcuts");
/**
 * 为单个 tool 子命令注册 Commander options
 * 直接读取预生成的 flat-options.json 中已扁平化的参数定义，无需运行时计算
 */
function registerToolOptions(toolCmd, moduleName, toolName) {
  const moduleOptions = _flatOptionsData.flatOptionsData[moduleName];
  if (!moduleOptions) return;
  const toolOptions = moduleOptions[toolName];
  if (!toolOptions) return;
  for (const [, opt] of Object.entries(toolOptions)) {
    const option = new _commander.Option(`--${opt.optKey} ${opt.valuePlaceholder}`.trim(), opt.description);
    if (opt.required && opt.source === 'path') {
      option.makeOptionMandatory();
    }
    if (opt.choices) {
      option.choices(opt.choices);
    }
    if (opt.defaultValue !== undefined) {
      option.default(opt.defaultValue);
    }
    if (opt.required && opt.source === 'body' && !opt.isArrayObject && !opt.isNestedField) {
      option.makeOptionMandatory();
    }
    if (opt.isArray || opt.isArrayObject) {
      option.argParser((val, prev) => {
        return (prev || []).concat(val);
      });
      option.default(undefined);
    }
    toolCmd.addOption(option);
  }
}

/**
 * 为每个模块注册子命令，使 cnb <module> -h 显示模块帮助
 * 每个 tool 的参数通过 Commander 的 option 系统注册，--help 自动展示参数说明
 */
function registerModuleCommands(program) {
  const modulesHelp = _helpData.helpData.modulesHelp || {};
  for (const [moduleName, tools] of Object.entries(modulesHelp)) {
    const toolEntries = Object.values(tools);
    const sub = program.command(moduleName).description(`${moduleName} 模块 (${toolEntries.length} tools)`).helpOption('-h, --help', '显示帮助文档');

    // 为每个 tool 注册子命令
    for (const [toolName, toolInfo] of Object.entries(tools)) {
      const summary = (0, _trimSummary.trimSummary)(toolInfo.summary || '');
      const toolCmd = sub.command(toolName).description(summary).option('-v, --verbose', '输出完整原始响应').helpOption('-h, --help', '显示帮助文档').showHelpAfterError(true).action(async opts => {
        await (0, _executeAction.executeAction)(moduleName, toolName, opts, sub);
      });

      // 添加权限信息到帮助文本
      if (toolInfo.permission) {
        toolCmd.addHelpText('before', `权限: ${toolInfo.permission}\n`);
      }

      // 根据 flat-options.json 注册参数选项
      registerToolOptions(toolCmd, moduleName, toolName);
    }

    // 允许未匹配到子命令时也能正常执行（不报错）
    sub.allowUnknownOption();
    sub.allowExcessArguments();

    // 模块级 action：处理未匹配到子命令的情况
    // 如果输入了快捷命令名（如 cnb issues get），Commander 匹配不到真实 tool 子命令，
    // 会走到这里，此时尝试 resolveShortcut 将其转换为真实 tool
    sub.argument('[tool]', '工具名称（支持快捷命令）').action(async (toolArg, opts) => {
      if (toolArg) {
        const shortcut = (0, _shortcuts.resolveShortcut)(moduleName, toolArg);
        if (shortcut) {
          // 快捷命令匹配成功，走 executeAction 流程
          await (0, _executeAction.executeAction)(moduleName, toolArg, opts, sub);
          return;
        }
      }
      sub.help();
    });
  }
}