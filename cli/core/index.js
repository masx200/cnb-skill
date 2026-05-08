#!/usr/bin/env node
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
Object.defineProperty(exports, "parseArguments", {
  enumerable: true,
  get: function () {
    return _parsers.parseUnknownOptions;
  }
});
var _commander = require("commander");
var _extraHelp = require("./lib/extra-help");
var _registerModules = require("./lib/register-modules");
var _registerFallback = require("./lib/register-fallback");
var _login = require("./lib/login");
var _logout = require("./lib/logout");
var _status = require("./lib/status");
var _parsers = require("./lib/parsers");
// ============================================================
// Commander 程序定义
// ============================================================

const program = new _commander.Command();
program.name("cnb" || 'cnb').description('CNB OpenAPI 命令行工具').allowUnknownOption().allowExcessArguments().helpOption('-h, --help', '显示帮助文档').option('-s, --short', '显示当前仓库的快捷命令').addHelpText('after', (0, _extraHelp.getExtraHelpText)());

// ============================================================
// 注册命令
// ============================================================

(0, _login.registerLoginCommand)(program);
(0, _logout.registerLogoutCommand)(program);
(0, _status.registerStatusCommand)(program);
(0, _registerModules.registerModuleCommands)(program);
(0, _registerFallback.registerFallbackAction)(program);

// ============================================================
// 导出（保持兼容性）
// ============================================================

// ============================================================
// 启动
// ============================================================

program.parseAsync(process.argv);