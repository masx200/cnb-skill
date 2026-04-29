"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.requestDeviceCode = requestDeviceCode;
/**
 * 调用 /oauth2/device/auth 端点获取 device_code / user_code 等。
 */
async function requestDeviceCode(cfg, signal) {
  const form = new URLSearchParams();
  form.set('client_id', cfg.clientID);
  const endpoint = `${cfg.platformURL.replace(/\/+$/, '')}/oauth2/device/auth`;
  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded'
  };
  if (cfg.debug) {
    console.log(`[DEBUG] POST ${endpoint} body=${form.toString()}`);
  }
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: form.toString(),
    signal
  });
  const body = await resp.text();
  if (cfg.debug) {
    console.log(`[DEBUG] status=${resp.status} body=${body}`);
  }
  if (resp.status !== 200) {
    throw new Error(`status=${resp.status} body=${body}`);
  }
  const out = JSON.parse(body);
  if (out.interval <= 0) {
    out.interval = 5; // RFC 8628 默认 5 秒
  }
  return out;
}