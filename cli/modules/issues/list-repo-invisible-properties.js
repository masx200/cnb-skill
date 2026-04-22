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
 * @Source /{repo}/-/property/invisible
 */

/**
 * @description listRepoInvisibleProperties request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description ListRepoInvisiblePropertiesRes Success Response Type
 */

/**
 * @description ListRepoInvisiblePropertiesError Error Response Type
 */

/**
* @description 分页获取该仓库中已设置为不可见的自定义属性定义信息（key、显示名称、类型），支持关键字搜索。
* 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-issue:r
* @tags Issues
* @name listRepoInvisibleProperties
* @summary 查询仓库不可见的自定义属性列表。List repository invisible custom properties.
* @request get:/{repo}/-/property/invisible

----------------------------------
* @param {ListRepoInvisiblePropertiesParams} arg0 - listRepoInvisibleProperties request params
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
    url: `/${repo}/-/property/invisible`,
    _apiTag: "/{repo}/-/property/invisible",
    method: "get",
    params: query,
    _originParams: {
      method: "get",
      _apiTag: "/{repo}/-/property/invisible",
      path: {
        repo
      },
      query: query
    }
  });
}