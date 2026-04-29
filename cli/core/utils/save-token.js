"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.saveToken = saveToken;
var _fs = _interopRequireDefault(require("fs"));
var _path = _interopRequireDefault(require("path"));
var _tokenPath = require("./token-path");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
/** 持久化 token 到 ~/.cnb/token */
function saveToken(store) {
  const tokenPath = (0, _tokenPath.getTokenPath)();
  const dir = _path.default.dirname(tokenPath);
  if (!_fs.default.existsSync(dir)) {
    _fs.default.mkdirSync(dir, {
      recursive: true
    });
  }
  _fs.default.writeFileSync(tokenPath, JSON.stringify(store, null, 2), {
    mode: 0o600
  });
}