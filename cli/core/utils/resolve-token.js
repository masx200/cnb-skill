"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.resolveToken = resolveToken;
var _loadToken = require("./load-token");
var _refreshToken = require("./refresh-token");
/**
 * 获取有效的 access_token。
 *
 * 优先使用环境变量 CNB_TOKEN（不检查过期）。
 * 否则从 ~/.cnb/token 读取，若已过期则尝试用 refresh_token 刷新；
 * 刷新失败或无 refresh_token 时终止进程并提示用户重新登录。
 */
async function resolveToken() {
  // 环境变量优先 CodeBuddy
  if (process.env.CNB_TOKEN_FOR_CODEBUDDY) {
    if (!process.env.CNB_NPC_SLUG && process.env.CNB_NPC_NAME === 'CodeBuddy') {
      return process.env.CNB_TOKEN_FOR_CODEBUDDY;
    }
  }

  // 环境变量优先，不做过期判断
  if (process.env.CNB_TOKEN) {
    return process.env.CNB_TOKEN;
  }
  const store = (0, _loadToken.loadToken)();
  if (!store || !store.access_token) {
    console.error('未找到有效的登录凭证，请先执行 `cnb login` 进行授权。');
    process.exit(1);
  }
  const nowSec = Math.floor(Date.now() / 1000);

  // 未过期，直接返回
  if (nowSec < store.expires_at) {
    return store.access_token;
  }

  // 已过期，尝试 refresh
  if (store.refresh_token) {
    try {
      return await (0, _refreshToken.refreshAccessToken)(store);
    } catch (err) {
      console.error(`Token 已过期，刷新失败: ${err.message}`);
      console.error('请重新执行 `cnb login` 进行授权。');
      process.exit(1);
    }
  }
  console.error('Token 已过期且无 refresh_token，请重新执行 `cnb login` 进行授权。');
  process.exit(1);
}