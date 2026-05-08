"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.registerLoginCommand = registerLoginCommand;
var _deviceAuth = require("../utils/device-auth");
var _openBrowser = require("../utils/open-browser");
function registerLoginCommand(program) {
  program.command('login').description('通过 OAuth2 设备授权流登录 CNB，获取并保存 access_token').option('--client-id <string>', 'OAuth2 client_id', process.env.OAUTH2_CLIENT_ID || 'cnb_cli').option('--woa', '使用内网环境 (https://cnb.woa.com)', false).option('--host <string>', '指定自定义域名 (优先级高于 --woa)').option('--debug', '打印调试信息', false).helpOption('-h, --help', '显示帮助文档').action(async opts => {
    const cfg = {
      clientID: opts.clientId,
      platformURL: opts.host ? opts.host : opts.woa ? 'https://cnb.woa.com' : 'https://cnb.cool',
      debug: opts.debug
    };
    const ac = new AbortController();
    process.on('SIGINT', () => ac.abort());
    process.on('SIGTERM', () => ac.abort());
    if (cfg.debug) {
      console.log('========== OAuth2 Device Authorization Grant 登录 ==========');
      console.log(`Platform URL : ${cfg.platformURL}`);
      console.log(`Client ID    : ${cfg.clientID}`);
      console.log('-----------------------------------------------------------');
    }
    try {
      // 步骤 1：获取 device_code + user_code
      const devResp = await (0, _deviceAuth.requestDeviceCode)(cfg, ac.signal);
      const authURL = devResp.verification_uri_complete;
      console.log(`\n请打开以下链接完成授权：\n  ${authURL}\n`);

      // 尝试自动打开浏览器
      (0, _openBrowser.tryOpenBrowser)(authURL);
      console.log('(已尝试自动打开浏览器，若未打开请手动复制上方链接)');
      if (cfg.debug) {
        console.log('[Debug] 设备注册详情：');
        console.log(`  verification_uri          : ${devResp.verification_uri}`);
        console.log(`  verification_uri_complete : ${devResp.verification_uri_complete}`);
        console.log(`  user_code                 : ${devResp.user_code}`);
        console.log(`  device_code               : ${(0, _deviceAuth.maskToken)(devResp.device_code)}`);
        console.log(`  expires_in                : ${devResp.expires_in}s`);
        console.log(`  interval                  : ${devResp.interval}s`);
      }
      console.log('正在等待授权...');

      // 步骤 2：轮询 /oauth2/token
      const tok = await (0, _deviceAuth.pollToken)(cfg, devResp, ac.signal);
      console.log('\n登录成功 🎉');
      if (cfg.debug) {
        console.log(`  token_type    : ${tok.token_type}`);
        console.log(`  expires_in    : ${tok.expires_in}`);
        console.log(`  scope         : ${tok.scope || ''}`);
        console.log(`  access_token  : ${(0, _deviceAuth.maskToken)(tok.access_token)}`);
        if (tok.refresh_token) {
          console.log(`  refresh_token : ${(0, _deviceAuth.maskToken)(tok.refresh_token)}`);
        }
        if (tok.id_token) {
          console.log(`  id_token      : ${(0, _deviceAuth.maskToken)(tok.id_token)}`);
        }
      }
      // 持久化 token
      const nowSec = Math.floor(Date.now() / 1000);
      // 从 platformURL 推导 API 域名，例如 https://cnb.cool -> https://api.cnb.cool
      const platformHost = new URL(cfg.platformURL).hostname;
      const loginHost = `https://api.${platformHost}`;
      const store = {
        access_token: tok.access_token,
        expires_at: nowSec + tok.expires_in,
        platform_url: cfg.platformURL,
        client_id: cfg.clientID,
        login_host: loginHost
      };
      if (tok.refresh_token) {
        store.refresh_token = tok.refresh_token;
      }
      (0, _deviceAuth.saveToken)(store);
      if (cfg.debug) {
        console.log(`Token 已保存到 ${(0, _deviceAuth.getTokenPath)()}`);
      }
    } catch (err) {
      console.error(`\n登录失败: ${err.message}`);
      process.exit(1);
    }
  });
}