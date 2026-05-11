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
function registerToolOptions(toolCmd, moduleName, toolName, skipPathMandatory) {
  const moduleOptions = _flatOptionsData.flatOptionsData[moduleName];
  if (!moduleOptions) return;
  const toolOptions = moduleOptions[toolName];
  if (!toolOptions) return;
  for (const [, opt] of Object.entries(toolOptions)) {
    // 快捷命令跳过 path 参数（由环境变量自动注入）
    if (skipPathMandatory && opt.source === 'path') continue;
    const option = new _commander.Option(`--${opt.optKey} ${opt.valuePlaceholder}`.trim(), opt.description);
    if (opt.required && opt.source === 'path' && !skipPathMandatory) {
      option.makeOptionMandatory();
    }
    if (opt.required && opt.source === 'query') {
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
 * 获取指定模块的快捷命令列表
 */
function getShortcutsForModule(moduleName) {
  if (moduleName === 'issues') return _shortcuts.ISSUE_SHORTCUTS;
  if (moduleName === 'pulls') return _shortcuts.PR_SHORTCUTS;
  return [];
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

    // 收集已注册的子命令名，避免快捷命令与真实 tool 名冲突
    const registeredNames = new Set();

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
      registeredNames.add(toolName);
    }

    // 为快捷命令注册 Commander 子命令（别名）
    // 复用对应真实 tool 的选项定义，但跳过 path 参数（由环境变量自动注入）
    const shortcuts = getShortcutsForModule(moduleName);
    for (const shortcut of shortcuts) {
      // 如果快捷命令名与真实 tool 名重复，跳过（真实 tool 优先）
      if (registeredNames.has(shortcut.shortName)) continue;
      const shortcutCmd = sub.command(shortcut.shortName).description(`[快捷] ${shortcut.description}`).option('-v, --verbose', '输出完整原始响应').helpOption('-h, --help', '显示帮助文档').showHelpAfterError(true).action(async opts => {
        // 传入快捷命令名，executeAction 内部会通过 resolveShortcut 转换
        await (0, _executeAction.executeAction)(moduleName, shortcut.shortName, opts, sub);
      });

      // 上传命令只需要 --file，不复用真实 tool 的 body 选项（name/size/content_type 由上传流程自动获取）
      if (shortcut.custom) {
        // 自定义命令注册自己的选项
        if (shortcut.realTool === '__get-ci-logs__' || shortcut.realTool === '__get-ci-timing__') {
          shortcutCmd.option('--sn <string>', '构建号（可选，默认自动从环境变量或 PR 状态获取）');
        }
      } else if (!shortcut.upload) {
        registerToolOptions(shortcutCmd, moduleName, shortcut.realTool, true);
      } else {
        shortcutCmd.requiredOption('--file <string>', '本地文件路径。必填。');
      }
      registeredNames.add(shortcut.shortName);
    }

    // 允许未匹配到子命令时也能正常执行（不报错）
    sub.allowUnknownOption();
    sub.allowExcessArguments();

    // 模块级 action：处理未匹配到子命令的情况
    sub.argument('[tool]', '工具名称（支持快捷命令）').action(async (toolArg, _opts) => {
      if (toolArg) {
        // 此处已不会再命中快捷命令（因为已注册为子命令），仅作兜底
        sub.help();
        return;
      }
      sub.help();
    });
  }
}