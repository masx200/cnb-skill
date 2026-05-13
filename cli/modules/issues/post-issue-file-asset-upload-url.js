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
 * @Source /{repo}/-/issues/asset-groups/{asset_group_id}/file-asset-upload-url
 */

/**
 * @description postIssueFileAssetUploadURL request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description PostIssueFileAssetUploadURLRes Success Response Type
 */

/**
 * @description PostIssueFileAssetUploadURLError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-issue:rw
* @tags Issues
* @name postIssueFileAssetUploadURL
* @summary 新增一个 Issue 文件附件的上传 url 用于上传新建 Issue 的文件附件。
* @request post:/{repo}/-/issues/asset-groups/{asset_group_id}/file-asset-upload-url

----------------------------------
* @param {PostIssueFileAssetUploadURLParams} arg0 - postIssueFileAssetUploadURL request params
* @param {ApiPostIssueAssetUploadURLForm} arg1
* @param {RequestConfig} arg2 - Other reuqest params
*/
async function _default({
  repo,
  asset_group_id
}, post_issue_upload_url_form, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${repo}/-/issues/asset-groups/${asset_group_id}/file-asset-upload-url`,
    _apiTag: "/{repo}/-/issues/asset-groups/{asset_group_id}/file-asset-upload-url",
    method: "post",
    data: post_issue_upload_url_form,
    _originParams: {
      method: "post",
      _apiTag: "/{repo}/-/issues/asset-groups/{asset_group_id}/file-asset-upload-url",
      path: {
        repo,
        asset_group_id
      },
      body: post_issue_upload_url_form
    }
  });
}