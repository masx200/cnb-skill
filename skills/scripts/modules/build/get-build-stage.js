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
 * @Version 2.1.2
 * @Source /{repo}/-/build/logs/stage/{sn}/{pipelineId}/{stageId}
 */

/**
 * @description getBuildStage request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description GetBuildStageRes Success Response Type
 */

/**
 * @description GetBuildStageError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-cnb-trigger:r
* @tags Build
* @name getBuildStage
* @summary 查询流水线Stage详情。Get pipeline build stage detail.
* @request get:/{repo}/-/build/logs/stage/{sn}/{pipelineId}/{stageId}

----------------------------------
* @param {GetBuildStageParams} arg0 - getBuildStage request params
* @param {RequestConfig} arg1 - Other reuqest params
*/
async function _default({
  repo,
  sn,
  pipelineId,
  stageId
}, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${repo}/-/build/logs/stage/${sn}/${pipelineId}/${stageId}`,
    _apiTag: "/{repo}/-/build/logs/stage/{sn}/{pipelineId}/{stageId}",
    method: "get",
    _originParams: {
      method: "get",
      _apiTag: "/{repo}/-/build/logs/stage/{sn}/{pipelineId}/{stageId}",
      path: {
        repo,
        sn,
        pipelineId,
        stageId
      }
    }
  });
}