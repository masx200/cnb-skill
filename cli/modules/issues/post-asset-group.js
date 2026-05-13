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
 * @Source /{repo}/-/issues/asset-groups
 */

/**
 * @description Other reuqest params
 */

/**
 * @description PostAssetGroupRes Success Response Type
 */

/**
 * @description PostAssetGroupError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-issue:rw
* @tags Issues
* @name postAssetGroup
* @summary 创建一个 Issue 附件组用于上传新建 Issue 的附件。一次可以获取 16 个附件上传 url。需要上传更多附件可以使用 /{repo}/-/issues/asset-groups/{asset_group_id}/image-asset-upload-url 和 /{repo}/-/issues/asset-groups/{asset_group_id}/file-asset-upload-url 接口获取更多的上传 url。
* @request post:/{repo}/-/issues/asset-groups

----------------------------------
* @param {string} arg0
* @param {ApiPostAssetGroupForm} arg1
* @param {RequestConfig} arg2 - Other reuqest params
*/
async function _default(repo, post_issue_asset_group_form, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${repo}/-/issues/asset-groups`,
    _apiTag: "/{repo}/-/issues/asset-groups",
    method: "post",
    data: post_issue_asset_group_form,
    _originParams: {
      method: "post",
      _apiTag: "/{repo}/-/issues/asset-groups",
      path: {
        repo
      },
      body: post_issue_asset_group_form
    }
  });
}