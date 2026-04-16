"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.keyMappingData = void 0;
var _fs = _interopRequireDefault(require("fs"));
var _path = _interopRequireDefault(require("path"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const keyMappingFilePath = _path.default.join(__dirname, '../key-mapping.json');
let data = {};
if (_fs.default.existsSync(keyMappingFilePath)) {
  const content = _fs.default.readFileSync(keyMappingFilePath, 'utf8');
  data = JSON.parse(content);
}
const keyMappingData = exports.keyMappingData = data;