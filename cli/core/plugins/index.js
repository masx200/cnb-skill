"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.loadPlugin = loadPlugin;
var _constants = require("./constants");
var _convertLink = _interopRequireDefault(require("./convert-link"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const plugins = {
  [_constants.CONVER_LINK]: _convertLink.default
};
function loadPlugin(pluginName) {
  return plugins[pluginName];
}