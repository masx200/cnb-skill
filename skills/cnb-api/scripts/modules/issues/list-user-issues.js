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
 * @Source /user/issues
 */

/**
 * @description listUserIssues request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description ListUserIssuesRes Success Response Type
 */

/**
 * @description ListUserIssuesError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-issue:r
* @tags Issues
* @name listUserIssues
* @summary 查询当前用户相关的 Issues。List issues for the authenticated user across all repositories.
* @request get:/user/issues

----------------------------------
* @param {ListUserIssuesParams} arg0 - listUserIssues request params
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
    url: "/user/issues",
    _apiTag: "/user/issues",
    method: "get",
    params: query,
    _originParams: {
      method: "get",
      _apiTag: "/user/issues",
      query: query
    }
  });
}