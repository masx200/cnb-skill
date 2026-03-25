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
 * @Version 1.0.0
 * @Source /{repo}/-/build/crontab/sync/{branch}
 */

/**
 * @description buildCrontabSync request params
 */

/**
 * @description Other reuqest params
 */

/**
 * @description BuildCrontabSyncRes Success Response Type
 */

/**
 * @description BuildCrontabSyncError Error Response Type
 */

/**
* @description 访问令牌调用此接口需包含以下权限。Required permissions for access token. 
* repo-cnb-trigger:rw
* @tags Build
* @name buildCrontabSync
* @summary 同步仓库分支下的定时任务。 Synchronize the content under the repository branch.
* @request post:/{repo}/-/build/crontab/sync/{branch}

----------------------------------
* @param {BuildCrontabSyncParams} arg0 - buildCrontabSync request params
* @param {RequestConfig} arg1 - Other reuqest params
*/
async function _default({
  repo,
  branch
}, {
  req,
  options,
  ...axiosConfig
} = {}) {
  return await _core.default.request({
    ...axiosConfig,
    _next_req: req,
    options: options,
    url: `/${repo}/-/build/crontab/sync/${branch}`,
    _apiTag: "/{repo}/-/build/crontab/sync/{branch}",
    method: "post",
    _originParams: {
      method: "post",
      _apiTag: "/{repo}/-/build/crontab/sync/{branch}",
      path: {
        repo,
        branch
      }
    }
  });
}