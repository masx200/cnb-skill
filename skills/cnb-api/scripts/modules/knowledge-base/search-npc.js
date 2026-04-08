"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = _default;
var _core = _interopRequireDefault(require("../../core/core.js"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
// @ts-nocheck
/* tslint:disable */
/* eslint-disable */
/*
 * -------------------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA CNB-API-GENERATE                        ##
 * ##                                                                     ##
 * ## AUTHOR: bapelin                                                     ##
 * ## SOURCE: https://cnb.cool/cnb/frontend-science/cnb-api-generate   ##
 * -------------------------------------------------------------------------
 * @Version 1.2.1
 * @Source /npc/search
 */

/**
 * @description searchNpc request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description SearchNpcRes Success Response Type
 */

/**
 * @description SearchNpcError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-basic-info:r,repo-code:r
* @tags KnowledgeBase
* @name searchNpc
* @summary 全局语义搜索 NPC 角色
* @request get:/npc/search

----------------------------------
* @param {SearchNpcParams} arg0 - searchNpc request params
* @param {RequestConfig} arg1 - Other reuqest params
*/
async function _default({
  ...query
}, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: "/npc/search",
    _apiTag: "/npc/search",
    method: "get",
    params: query,
    _originParams: {
      method: "get",
      _apiTag: "/npc/search",
      query: query
    }
  });
}