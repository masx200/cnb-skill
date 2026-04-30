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
 * @Source /{repo}/-/files/issues/{file_path}
 */

/**
 * @description getIssueFiles request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description GetIssueFilesRes Success Response Type
 */

/**
 * @description GetIssueFilesError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-issue:r
* @tags Issues
* @name getIssueFiles
* @summary 获取 Issue 文件，返回文件二进制内容。Request to retrieve file of issues, returns binary content.
* @request get:/{repo}/-/files/issues/{file_path}

----------------------------------
* @param {GetIssueFilesParams} arg0 - getIssueFiles request params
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
    url: `/${repo}/-/files/issues/${file_path}`,
    _apiTag: "/{repo}/-/files/issues/{file_path}",
    method: "get",
    _originParams: {
      method: "get",
      _apiTag: "/{repo}/-/files/issues/{file_path}",
      path: {
        repo,
        file_path
      }
    }
  });
}