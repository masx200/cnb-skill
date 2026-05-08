"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.resolveApiDomain = resolveApiDomain;
var _loadToken = require("./load-token");
/**
 * 获取 API 域名。
 *
 * 优先级：
 * 1. 如果设置了环境变量 CNB_TOKEN（即非 OAuth 登录），使用 CNB_API_ENDPOINT 或默认值
 * 2. 如果是 OAuth 登录（token 文件中有 login_host），使用登录时记录的域名
 * 3. 兜底使用 CNB_API_ENDPOINT 或默认值 https://api.cnb.cool
 */
function resolveApiDomain() {
  const defaultDomain = process.env.CNB_API_ENDPOINT || 'https://api.cnb.cool';

  // 如果使用环境变量 token，直接走 CNB_API_ENDPOINT
  if (process.env.CNB_TOKEN_FOR_CODEBUDDY || process.env.CNB_TOKEN) {
    return defaultDomain;
  }

  // OAuth 登录场景：优先使用登录时记录的域名
  const store = (0, _loadToken.loadToken)();
  if (store?.login_host) {
    return store.login_host;
  }
  return defaultDomain;
}