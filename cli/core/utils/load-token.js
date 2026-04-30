"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.loadToken = loadToken;
var _fs = _interopRequireDefault(require("fs"));
var _tokenPath = require("./token-path");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
/** 读取已保存的 token */
function loadToken() {
  const tokenPath = (0, _tokenPath.getTokenPath)();
  if (!_fs.default.existsSync(tokenPath)) return null;
  try {
    return JSON.parse(_fs.default.readFileSync(tokenPath, 'utf-8'));
  } catch {
    return null;
  }
}