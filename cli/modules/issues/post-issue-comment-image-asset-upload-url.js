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
 * @Source /{repo}/-/issues/{number}/comment-image-asset-upload-url
 */

/**
 * @description postIssueCommentImageAssetUploadURL request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description PostIssueCommentImageAssetUploadURLRes Success Response Type
 */

/**
 * @description PostIssueCommentImageAssetUploadURLError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-notes:rw
* @tags Issues
* @name postIssueCommentImageAssetUploadURL
* @summary 创建一个 Issue 评论的图片上传 url。请使用 put 发起流式上传到 upload_url 地址。上传完成后将 asset_link 添加到创建评论请求的 body 中。Create an image upload URL for an Issue comment. Please use put to initiate a stream upload to the upload_url address. After uploading, add the asset_link to the body of the create comment request.
* @request post:/{repo}/-/issues/{number}/comment-image-asset-upload-url

----------------------------------
* @param {PostIssueCommentImageAssetUploadURLParams} arg0 - postIssueCommentImageAssetUploadURL request params
* @param {ApiPostIssueAssetUploadURLForm} arg1
* @param {RequestConfig} arg2 - Other reuqest params
*/
async function _default({
  repo,
  number
}, post_issue_upload_url_form, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${repo}/-/issues/${number}/comment-image-asset-upload-url`,
    _apiTag: "/{repo}/-/issues/{number}/comment-image-asset-upload-url",
    method: "post",
    data: post_issue_upload_url_form,
    _originParams: {
      method: "post",
      _apiTag: "/{repo}/-/issues/{number}/comment-image-asset-upload-url",
      path: {
        repo,
        number
      },
      body: post_issue_upload_url_form
    }
  });
}