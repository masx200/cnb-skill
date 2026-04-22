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
 * @Source /{repo}/-/property
 */

/**
 * @description Other reuqest params
 */

/**
 * @description ListRepoVisiblePropertiesRes Success Response Type
 */

/**
 * @description ListRepoVisiblePropertiesError Error Response Type
 */

/**
* @description 返回该仓库中已设置为可见的自定义属性定义信息（key、显示名称、类型等）。
* 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-issue:r
* @tags Issues
* @name listRepoVisibleProperties
* @summary 查询仓库可见的自定义属性列表。List repository visible custom properties.
* @request get:/{repo}/-/property

----------------------------------
* @param {string} arg0
* @param {RequestConfig} arg1 - Other reuqest params
*/
async function _default(repo, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${repo}/-/property`,
    _apiTag: "/{repo}/-/property",
    method: "get",
    _originParams: {
      method: "get",
      _apiTag: "/{repo}/-/property",
      path: {
        repo
      }
    }
  });
}