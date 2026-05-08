"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.registerStatusCommand = registerStatusCommand;
var _tokenPath = require("../utils/token-path");
var _loadToken = require("../utils/load-token");
var _refreshToken = require("../utils/refresh-token");
function registerStatusCommand(program) {
  program.command('status').description('检查当前登录状态（token 是否存在、是否过期）').option('--debug', '打印调试信息', false).helpOption('-h, --help', '显示帮助文档').action(async opts => {
    const tokenPath = (0, _tokenPath.getTokenPath)();
    const token = (0, _loadToken.loadToken)();
    if (!token) {
      console.log('⚠️  未登录，请执行 `cnb login` 进行授权。');
      return;
    }
    if (opts.debug) {
      console.log(`Token 文件路径 : ${tokenPath}`);
      console.log(`Platform URL  : ${token.platform_url || '未知'}`);
      console.log(`Client ID     : ${token.client_id || '未知'}`);
      console.log(`Expires At    : ${new Date(token.expires_at * 1000).toLocaleString()}`);
    }
    const nowSec = Math.floor(Date.now() / 1000);
    const isExpired = nowSec >= token.expires_at;
    if (isExpired) {
      // 尝试使用 refresh_token 刷新
      if (token.refresh_token) {
        if (opts.debug) {
          console.log('Token 已过期，尝试使用 refresh_token 刷新...');
        }
        try {
          await (0, _refreshToken.refreshAccessToken)(token);
          const refreshedToken = (0, _loadToken.loadToken)();
          if (refreshedToken) {
            console.log('✅ 已登录。');
            if (opts.debug) {
              console.log('   （Token 已自动刷新）');
            }
          }
        } catch (err) {
          if (opts.debug) {
            console.log(`刷新失败: ${err.message}`);
          }
          console.log('⚠️  未登录，请执行 `cnb login` 重新授权。');
        }
      } else {
        console.log('⚠️  未登录，请执行 `cnb login` 重新授权。');
      }
    } else {
      console.log('✅ 已登录。');
    }
  });
}