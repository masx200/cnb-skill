"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.pollToken = pollToken;
var _doTokenRequest = require("./do-token-request");
const ERR_AUTHORIZATION_PENDING = 'authorization_pending';
const ERR_SLOW_DOWN = 'slow_down';
const ERR_ACCESS_DENIED = 'access_denied';
const ERR_EXPIRED_TOKEN = 'expired_token';

/**
 * 根据 RFC 8628 Section 3.4/3.5 轮询 /oauth2/token 端点。
 */
async function pollToken(cfg, dev, signal) {
  const POLL_TIMEOUT = 3 * 60 * 1000; // 3 分钟
  let interval = 1000; // 1 秒轮询一次
  const now = Date.now();
  let deadline = now + POLL_TIMEOUT;
  const devExpire = now + dev.expires_in * 1000;
  if (devExpire < deadline) {
    deadline = devExpire;
  }
  const tokenURL = `${cfg.platformURL.replace(/\/+$/, '')}/oauth2/token`;
  for (let attempt = 1;; attempt++) {
    if (Date.now() > deadline) {
      throw new Error('device code 已过期 / 轮询超时');
    }
    await new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, interval);
      if (signal) {
        signal.addEventListener('abort', () => {
          clearTimeout(timer);
          reject(new Error('用户取消'));
        }, {
          once: true
        });
      }
    });
    if (signal?.aborted) {
      throw new Error('用户取消');
    }
    const result = await (0, _doTokenRequest.doTokenRequest)(cfg, tokenURL, dev.device_code, signal);
    if (result.token) {
      return result.token;
    }
    if (result.tokenError) {
      const errCode = result.tokenError;
      const timeStr = new Date().toLocaleTimeString('zh-CN', {
        hour12: false
      });
      switch (errCode.error) {
        case ERR_AUTHORIZATION_PENDING:
          if (cfg.debug) {
            console.log(`  ⏳ [${timeStr}] 第 ${attempt} 次轮询: ${errCode.error}（继续等待用户授权）`);
          }
          break;
        case ERR_SLOW_DOWN:
          interval += 5000;
          if (cfg.debug) {
            console.log(`  🐢 [${timeStr}] 第 ${attempt} 次轮询: ${errCode.error}（轮询间隔增加到 ${interval / 1000}s）`);
          }
          break;
        case ERR_ACCESS_DENIED:
          throw new Error(`用户拒绝了授权: ${errCode.error_description || ''}`);
        case ERR_EXPIRED_TOKEN:
          throw new Error(`device_code 已过期: ${errCode.error_description || ''}`);
        default:
          throw new Error(`token 请求失败: ${errCode.error} - ${errCode.error_description || ''}`);
      }
    }
  }
}