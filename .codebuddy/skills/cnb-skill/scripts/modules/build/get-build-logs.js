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
 * ## SOURCE: https://cnb.woa.com/cnb/frontend-science/cnb-api-generate   ##
 * -------------------------------------------------------------------------
 * @Version 2.3.0
 * @Source /{repo}/-/build/logs
 */

/**
 * @description getBuildLogs request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description GetBuildLogsRes Success Response Type
 */

/**
 * @description GetBuildLogsError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-cnb-trigger:r
* @tags Build
* @name getBuildLogs
* @summary 查询流水线构建列表。List pipeline builds.
* @request get:/{repo}/-/build/logs

----------------------------------
* @param {GetBuildLogsParams} arg0 - getBuildLogs request params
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
    url: `/${repo}/-/build/logs`,
    _apiTag: "/{repo}/-/build/logs",
    method: "get",
    params: query,
    _originParams: {
      method: "get",
      _apiTag: "/{repo}/-/build/logs",
      path: {
        repo
      },
      query: query
    }
  });
}