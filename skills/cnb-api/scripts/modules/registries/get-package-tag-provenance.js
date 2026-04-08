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
 * ## SOURCE: https://cnb.cool/cnb/frontend-science/cnb-api-generate   ##
 * -------------------------------------------------------------------------
 * @Version 1.2.1
 * @Source /{slug}/-/packages/{type}/{name}/-/tag/{tag}/provenance
 */

/**
 * @description getPackageTagProvenance request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description GetPackageTagProvenanceRes Success Response Type
 */

/**
 * @description GetPackageTagProvenanceError Error Response Type
 */

/**
* @description 制品详情页-版本详情-出生证明
* 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* registry-package:r
* @tags Registries
* @name getPackageTagProvenance
* @summary 获取制品标签的出生证明。 Get the specific tag provenance under specific package.
* @request get:/{slug}/-/packages/{type}/{name}/-/tag/{tag}/provenance

----------------------------------
* @param {GetPackageTagProvenanceParams} arg0 - getPackageTagProvenance request params
* @param {RequestConfig} arg1 - Other reuqest params
*/
async function _default({
  slug,
  type,
  name,
  tag
}, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${slug}/-/packages/${type}/${name}/-/tag/${tag}/provenance`,
    _apiTag: "/{slug}/-/packages/{type}/{name}/-/tag/{tag}/provenance",
    method: "get",
    _originParams: {
      method: "get",
      _apiTag: "/{slug}/-/packages/{type}/{name}/-/tag/{tag}/provenance",
      path: {
        slug,
        type,
        name,
        tag
      }
    }
  });
}