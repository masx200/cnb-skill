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
 * @Source /{repo}/-/pulls/{number}/reviewers
 */

/**
 * @description deletePullReviewers request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description DeletePullReviewersRes Success Response Type
 */

/**
 * @description DeletePullReviewersError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-pr:rw
* @tags Pulls
* @name deletePullReviewers
* @summary 删除合并请求中的评审人。Removes one or more reviewers from a pull request.
* @request delete:/{repo}/-/pulls/{number}/reviewers

----------------------------------
* @param {DeletePullReviewersParams} arg0 - deletePullReviewers request params
* @param {ApiDeletePullReviewersForm} arg1
* @param {RequestConfig} arg2 - Other reuqest params
*/
async function _default({
  repo,
  number
}, delete_pull_reviewers_form, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${repo}/-/pulls/${number}/reviewers`,
    _apiTag: "/{repo}/-/pulls/{number}/reviewers",
    method: "delete",
    data: delete_pull_reviewers_form,
    _originParams: {
      method: "delete",
      _apiTag: "/{repo}/-/pulls/{number}/reviewers",
      path: {
        repo,
        number
      },
      body: delete_pull_reviewers_form
    }
  });
}