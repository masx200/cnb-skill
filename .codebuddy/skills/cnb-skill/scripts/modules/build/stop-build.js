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
 * @Version 2.1.3
 * @Source /{repo}/-/build/stop/{sn}
 */

/**
 * @description stopBuild request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description StopBuildRes Success Response Type
 */

/**
 * @description StopBuildError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-cnb-trigger:rw
* @tags Build
* @name stopBuild
* @summary 停止一个构建。 Stop a build.
* @request post:/{repo}/-/build/stop/{sn}

----------------------------------
* @param {StopBuildParams} arg0 - stopBuild request params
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
    url: `/${repo}/-/build/stop/${sn}`,
    _apiTag: "/{repo}/-/build/stop/{sn}",
    method: "post",
    _originParams: {
      method: "post",
      _apiTag: "/{repo}/-/build/stop/{sn}",
      path: {
        repo,
        sn
      }
    }
  });
}