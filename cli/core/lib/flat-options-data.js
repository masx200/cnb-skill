"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.flatOptionsData = void 0;
let data = {};
try {
  data = require('../flat-options.json');
} catch {}
const flatOptionsData = exports.flatOptionsData = data;