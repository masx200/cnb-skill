"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.registerLogoutCommand = registerLogoutCommand;
var _fs = _interopRequireDefault(require("fs"));
var _tokenPath = require("../utils/token-path");
var _loadToken = require("../utils/load-token");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function registerLogoutCommand(program) {
  program.command('logout').description('退出登录，删除本地保存的 access_token').option('--debug', '打印调试信息', false).helpOption('-h, --help', '显示帮助文档').action(async opts => {
    const tokenPath = (0, _tokenPath.getTokenPath)();
    const token = (0, _loadToken.loadToken)();
    if (!token) {
      console.log('当前未登录，无需退出。');
      return;
    }
    if (opts.debug) {
      console.log(`Token 文件路径: ${tokenPath}`);
      console.log(`Platform URL : ${token.platform_url}`);
      console.log(`Client ID    : ${token.client_id}`);
    }
    try {
      _fs.default.unlinkSync(tokenPath);
      console.log('已成功退出登录。');
    } catch (err) {
      console.error(`退出登录失败: ${err.message}`);
      process.exit(1);
    }
  });
}