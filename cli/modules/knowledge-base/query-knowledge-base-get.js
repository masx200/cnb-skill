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
 * ## SOURCE: https://cnb.cool/cnb/skills/cnb-api-generate   ##
 * -------------------------------------------------------------------------
 * @Source /{repo}/-/knowledge/base/query
 */

/**
 * @description queryKnowledgeBaseGet request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description QueryKnowledgeBaseGetRes Success Response Type
 */

/**
 * @description QueryKnowledgeBaseGetError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-code:r
* @tags KnowledgeBase
* @name queryKnowledgeBaseGet
* @summary 查询知识库，使用文档：https://docs.cnb.cool/zh/ai/knowledge-base.html
* @request get:/{repo}/-/knowledge/base/query

----------------------------------
* @param {QueryKnowledgeBaseGetParams} arg0 - queryKnowledgeBaseGet request params
* @param {RequestConfig} arg1 - Other reuqest params
*/
async function _default({
  repo,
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
    url: `/${repo}/-/knowledge/base/query`,
    _apiTag: "/{repo}/-/knowledge/base/query",
    method: "get",
    params: query,
    _originParams: {
      method: "get",
      _apiTag: "/{repo}/-/knowledge/base/query",
      path: {
        repo
      },
      query: query
    }
  });
}