"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.maskToken = maskToken;
/** 脱敏展示长 token */
function maskToken(tok) {
  if (tok.length <= 12) return tok;
  return `${tok.slice(0, 8)}...${tok.slice(-4)}`;
}