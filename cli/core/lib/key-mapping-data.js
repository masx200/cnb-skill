"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.keyMappingData = void 0;
let data = {};
try {
  data = require('../key-mapping.json');
} catch {}
const keyMappingData = exports.keyMappingData = data;