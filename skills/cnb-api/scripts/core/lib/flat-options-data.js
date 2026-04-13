"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.flatOptionsData = void 0;
var _fs = _interopRequireDefault(require("fs"));
var _path = _interopRequireDefault(require("path"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const flatOptionsFilePath = _path.default.join(__dirname, '../flat-options.json');
let data = {};
if (_fs.default.existsSync(flatOptionsFilePath)) {
  const content = _fs.default.readFileSync(flatOptionsFilePath, 'utf8');
  data = JSON.parse(content);
}
const flatOptionsData = exports.flatOptionsData = data;