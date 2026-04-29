"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getToken = getToken;
var _loadToken = require("./load-token");
/**
 * 同步获取 token（兼容旧调用，不做过期检查）。
 * @deprecated 请使用 resolveToken()
 */
function getToken() {
  if (process.env.CNB_TOKEN) {
    return process.env.CNB_TOKEN;
  }
  const store = (0, _loadToken.loadToken)();
  return store?.access_token || '';
}