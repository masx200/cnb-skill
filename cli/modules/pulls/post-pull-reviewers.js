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
 * @description postPullReviewers request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description PostPullReviewersRes Success Response Type
 */

/**
 * @description PostPullReviewersError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-pr:rw
* @tags Pulls
* @name postPullReviewers
* @summary 添加评审人到指定的合并请求。Adds up to reviewers to a pull request. Users already added as reviewers are not replaced.
* @request post:/{repo}/-/pulls/{number}/reviewers

----------------------------------
* @param {PostPullReviewersParams} arg0 - postPullReviewers request params
* @param {ApiPostPullReviewersForm} arg1
* @param {RequestConfig} arg2 - Other reuqest params
*/
async function _default({
  repo,
  number
}, post_pull_reviewers_form, {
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
    method: "post",
    data: post_pull_reviewers_form,
    _originParams: {
      method: "post",
      _apiTag: "/{repo}/-/pulls/{number}/reviewers",
      path: {
        repo,
        number
      },
      body: post_pull_reviewers_form
    }
  });
}