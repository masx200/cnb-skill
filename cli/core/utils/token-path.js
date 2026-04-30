"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getTokenPath = getTokenPath;
var _path = _interopRequireDefault(require("path"));
var _os = _interopRequireDefault(require("os"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
/** CNB token 存储路径 */
function getTokenPath() {
  return _path.default.join(_os.default.homedir(), '.cnb', 'token');
}