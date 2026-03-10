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
 * @Source /{repo}/-/build/logs/{sn}
 */

/**
 * @description buildLogsDelete request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description BuildLogsDeleteRes Success Response Type
 */

/**
 * @description BuildLogsDeleteError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-cnb-trigger:rw
* @tags Build
* @name buildLogsDelete
* @summary 删除流水线日志内容。Delete pipeline logs content.
* @request delete:/{repo}/-/build/logs/{sn}

----------------------------------
* @param {BuildLogsDeleteParams} arg0 - buildLogsDelete request params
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
    url: `/${repo}/-/build/logs/${sn}`,
    _apiTag: "/{repo}/-/build/logs/{sn}",
    method: "delete",
    _originParams: {
      method: "delete",
      _apiTag: "/{repo}/-/build/logs/{sn}",
      path: {
        repo,
        sn
      }
    }
  });
}