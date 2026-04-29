"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.doTokenRequest = doTokenRequest;
const GRANT_TYPE_DEVICE_CODE = 'urn:ietf:params:oauth:grant-type:device_code';

/**
 * 发起一次 token 轮询请求。
 */
async function doTokenRequest(cfg, tokenURL, deviceCode, signal) {
  const form = new URLSearchParams();
  form.set('grant_type', GRANT_TYPE_DEVICE_CODE);
  form.set('device_code', deviceCode);
  form.set('client_id', cfg.clientID);
  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded'
  };
  if (cfg.debug) {
    console.log(`[DEBUG] POST ${tokenURL} body=${form.toString()}`);
  }
  const resp = await fetch(tokenURL, {
    method: 'POST',
    headers,
    body: form.toString(),
    signal
  });
  const body = await resp.text();
  if (cfg.debug) {
    console.log(`[DEBUG] status=${resp.status} body=${body}`);
  }
  if (resp.status === 200) {
    const token = JSON.parse(body);
    return {
      token
    };
  }
  try {
    const errResp = JSON.parse(body);
    if (errResp.error) {
      return {
        tokenError: errResp
      };
    }
  } catch {}
  throw new Error(`unexpected status=${resp.status} body=${body}`);
}