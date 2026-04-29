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
 * @Source /{repo}/-/imgs/pulls/{img_path}
 */

/**
 * @description getPrImgs request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description GetPrImgsRes Success Response Type
 */

/**
 * @description GetPrImgsError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-pr:r
* @tags Pulls
* @name getPrImgs
* @summary 获取合并请求图片，返回图片二进制内容。Request to retrieve image of pull requests, returns binary content.
* @request get:/{repo}/-/imgs/pulls/{img_path}

----------------------------------
* @param {GetPrImgsParams} arg0 - getPrImgs request params
* @param {RequestConfig} arg1 - Other reuqest params
*/
async function _default({
  repo,
  img_path
}, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${repo}/-/imgs/pulls/${img_path}`,
    _apiTag: "/{repo}/-/imgs/pulls/{img_path}",
    method: "get",
    _originParams: {
      method: "get",
      _apiTag: "/{repo}/-/imgs/pulls/{img_path}",
      path: {
        repo,
        img_path
      }
    }
  });
}