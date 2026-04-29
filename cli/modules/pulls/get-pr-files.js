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
 * @Source /{repo}/-/files/pulls/{file_path}
 */

/**
 * @description getPrFiles request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description GetPrFilesRes Success Response Type
 */

/**
 * @description GetPrFilesError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-pr:r
* @tags Pulls
* @name getPrFiles
* @summary 获取合并请求文件，返回文件二进制内容。Request to retrieve file of pull requests, returns binary content.
* @request get:/{repo}/-/files/pulls/{file_path}

----------------------------------
* @param {GetPrFilesParams} arg0 - getPrFiles request params
* @param {RequestConfig} arg1 - Other reuqest params
*/
async function _default({
  repo,
  file_path
}, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${repo}/-/files/pulls/${file_path}`,
    _apiTag: "/{repo}/-/files/pulls/{file_path}",
    method: "get",
    _originParams: {
      method: "get",
      _apiTag: "/{repo}/-/files/pulls/{file_path}",
      path: {
        repo,
        file_path
      }
    }
  });
}