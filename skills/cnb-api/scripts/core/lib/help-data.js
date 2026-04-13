"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.helpData = void 0;
var _fs = _interopRequireDefault(require("fs"));
var _path = _interopRequireDefault(require("path"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const helpFileContent = _fs.default.readFileSync(_path.default.join(__dirname, '../help.json'), 'utf8');
if (!helpFileContent) {
  console.error('help.json not found');
  process.exit(1);
}
const helpData = exports.helpData = JSON.parse(helpFileContent);