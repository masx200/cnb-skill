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
 * @Version 2.2.1
 * @Source /{repo}/-/build/runner/download/log/{pipelineId}
 */

/**
 * @description buildRunnerDownloadLog request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description BuildRunnerDownloadLogRes Success Response Type
 */

/**
 * @description BuildRunnerDownloadLogError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-cnb-trigger:r
* @tags Build
* @name buildRunnerDownloadLog
* @summary 流水线runner日志下载。Pipeline runner log download.
* @request get:/{repo}/-/build/runner/download/log/{pipelineId}

----------------------------------
* @param {BuildRunnerDownloadLogParams} arg0 - buildRunnerDownloadLog request params
* @param {RequestConfig} arg1 - Other reuqest params
*/
async function _default({
  repo,
  pipelineId
}, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${repo}/-/build/runner/download/log/${pipelineId}`,
    _apiTag: "/{repo}/-/build/runner/download/log/{pipelineId}",
    method: "get",
    _originParams: {
      method: "get",
      _apiTag: "/{repo}/-/build/runner/download/log/{pipelineId}",
      path: {
        repo,
        pipelineId
      }
    }
  });
}