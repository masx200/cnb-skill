"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _fs = _interopRequireDefault(require("fs"));
var _path = _interopRequireDefault(require("path"));
var _os = _interopRequireDefault(require("os"));
var _fetchResponseHandler = require("./fetch-response-handler");
var _generateUniqueId = require("./utils/generate-unique-id");
var _resolveToken = require("./utils/resolve-token");
var _resolveApiDomain = require("./utils/resolve-api-domain");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
/**
 * 格式化 API 响应
 * 构建包含以下字段的响应对象：
 * - status: HTTP 状态码
 * - trace: traceparent（用于调试追踪）
 * - header: 原始分页 header（x-cnb-page 等）
 * - page/pageSize/total/totalPages: 从 header 计算的分页信息（仅列表 API）
 * - data: 响应体（JSON/文本/图片路径/base64）
 * 
 * 注意：所有字段始终保留，由 index.ts 的输出层决定展示哪些
 */
async function formatResponse(data, response) {
  const status = response.status;
  const trace = response.headers.get('traceparent');
  const page = response.headers.get('x-cnb-page');
  const pageSize = response.headers.get('x-cnb-page-size');
  const total = response.headers.get('x-cnb-total');
  const responseData = {
    status,
    trace,
    header: {
      'x-cnb-page': page,
      'x-cnb-page-size': pageSize,
      'x-cnb-total': total
    },
    data: null
  };

  // 分页信息（始终计算，输出层决定是否展示）
  if (total != null) {
    const pageNum = parseInt(page, 10) || 1;
    const pageSizeNum = parseInt(pageSize, 10) || 10;
    const totalNum = parseInt(total, 10) || 0;
    responseData.page = pageNum;
    responseData.pageSize = pageSizeNum;
    responseData.total = totalNum;
    responseData.totalPages = Math.ceil(totalNum / pageSizeNum);
  }
  const contentType = response.headers.get('content-type') || '';
  const isJson = ['application/vnd.cnb.api+json', 'application/json', 'text/json'].some(t => contentType.includes(t));
  const isText = contentType.startsWith('text/') || contentType.includes('xml');
  const isImage = contentType.startsWith('image/');
  try {
    if (isJson) {
      responseData.data = await response.json();
    } else if (isText) {
      responseData.data = await response.text();
    } else if (isImage) {
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // 确定文件扩展名
      let extension = '.bin';
      if (contentType.includes('png')) extension = '.png';else if (contentType.includes('jpeg') || contentType.includes('jpg')) extension = '.jpg';else if (contentType.includes('gif')) extension = '.gif';else if (contentType.includes('webp')) extension = '.webp';else if (contentType.includes('svg')) extension = '.svg';
      // 可以根据需要添加更多类型

      // 构建本地保存路径
      // 注意：请确保 './downloads' 目录存在，或者使用 fs.mkdirSync 创建它
      const tempDir = _os.default.tmpdir();
      const uploadDir = _path.default.join(tempDir, 'cnb-api');
      if (!_fs.default.existsSync(uploadDir)) {
        _fs.default.mkdirSync(uploadDir, {
          recursive: true
        });
      }
      const fileName = `${(0, _generateUniqueId.generateUniqueId)()}${extension}`;
      const filePath = _path.default.join(uploadDir, fileName);
      _fs.default.writeFileSync(filePath, buffer);
      responseData.data = filePath;
    } else {
      // 其他二进制数据保持原有的 Base64 逻辑，或者也可以按需保存
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64String = buffer.toString('base64');
      responseData.data = {
        type: 'base64',
        data: base64String,
        mimeType: contentType || 'application/octet-stream'
      };
    }
  } catch (err) {
    responseData.data = err?.message || 'Unknown Error';
  }
  if (responseData.status >= 200 && responseData.status < 300) {
    return await (0, _fetchResponseHandler.fetchResponseHandler)(data._originParams, responseData);
  }
  return responseData;
}
async function clientFetch(data) {
  const token = await (0, _resolveToken.resolveToken)();
  const domain = (0, _resolveApiDomain.resolveApiDomain)();
  const url = `${domain}${data.url}`;
  const urlParse = new URL(url);
  if (data.params) {
    // eslint-disable-next-line no-restricted-syntax
    for (const key in data.params) {
      urlParse.searchParams.append(key, data.params[key]);
    }
  }
  const response = await fetch(urlParse.href, {
    method: data.method.toUpperCase(),
    body: data.data ? JSON.stringify(data.data) : undefined,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.cnb.api+json',
      ...(data?.header || {})
    }
  });
  return await formatResponse(data, response);
}
var _default = exports.default = {
  request: clientFetch
};