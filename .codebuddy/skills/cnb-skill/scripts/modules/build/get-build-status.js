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
 * @Version 2.1.1
 * @Source /{repo}/-/build/status/{sn}
 */

/**
 * @description getBuildStatus request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description GetBuildStatusRes Success Response Type
 */

/**
 * @description GetBuildStatusError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限��Required permissions for access token. 
* repo-cnb-trigger:r
* @tags Build
* @name getBuildStatus
* @summary 查询流水线构建状态。Get pipeline build status.
* @request get:/{repo}/-/build/status/{sn}

----------------------------------
* @param {GetBuildStatusParams} arg0 - getBuildStatus request params
* @param {RequestConfig} arg1 - Other reuqest params
*/
async function _default({
  repo,
  sn
}, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${repo}/-/build/status/${sn}`,
    _apiTag: "/{repo}/-/build/status/{sn}",
    method: "get",
    _originParams: {
      method: "get",
      _apiTag: "/{repo}/-/build/status/{sn}",
      path: {
        repo,
        sn
      }
    }
  });
}