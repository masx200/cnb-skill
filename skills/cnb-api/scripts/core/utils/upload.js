"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.handleUpload = handleUpload;
var _fs = _interopRequireDefault(require("fs"));
var _path = _interopRequireDefault(require("path"));
var _mimeTypes = require("mime-types");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
/**
 * 完整上传流程
 * 1. 读取本地文件 → 获取 name/size
 * 2. 调用上传 API → 获取 upload_url
 * 3. PUT 文件内容到 upload_url（流式上传）
 * 4. 返回最终结果
 */

// 上传文件大小上限：100MB
const MAX_FILE_SIZE = 100 * 1024 * 1024;

/** 上传 API 的 path 参数 */

/** Issue 上传请求体 */

/** Pull 上传请求体 */

/** 上传 API 函数签名 */

/** 上传 API 响应 */

/** 上传失败时的 data */

/** Issue 上传成功时的 data */

/** Pull 上传成功时的 data */

/** handleUpload 的返回值 */

/**
 * 处理完整上传流程
 * @param shortcut 解析后的快捷命令
 * @param filePath 本地文件路径
 * @param toolFunction 原始上传 API 函数（获取 upload_url）
 * @param pathParams API 调用的 path 参数（repo 或 {repo, number}）
 */
async function handleUpload(shortcut, filePath, toolFunction, pathParams) {
  // 校验 file 参数
  if (!filePath) {
    return {
      status: 400,
      data: {
        error: `上传命令需要指定文件路径，如: --data '{"file":"./path/to/file"}'`
      }
    };
  }

  // 1. 读取本地文件信息
  if (!_fs.default.existsSync(filePath)) {
    return {
      status: 400,
      data: {
        error: `文件不存在: ${filePath}`
      }
    };
  }
  const stat = _fs.default.statSync(filePath);
  if (!stat.isFile()) {
    return {
      status: 400,
      data: {
        error: `不是文件: ${filePath}`
      }
    };
  }
  const fileName = _path.default.basename(filePath);
  const fileSize = stat.size;
  if (fileSize === 0) {
    return {
      status: 400,
      data: {
        error: '文件为空'
      }
    };
  }
  if (fileSize > MAX_FILE_SIZE) {
    return {
      status: 400,
      data: {
        error: `文件过大 (${(fileSize / 1024 / 1024).toFixed(1)}MB)，上限 ${MAX_FILE_SIZE / 1024 / 1024}MB`
      }
    };
  }
  const mimeResult = (0, _mimeTypes.lookup)(filePath);
  const contentType = typeof mimeResult === 'string' ? mimeResult : 'application/octet-stream';

  // 2. 调用上传 API 获取 upload_url
  const isIssueUpload = shortcut.module === 'issues';
  const requestBody = isIssueUpload ? {
    name: fileName,
    size: fileSize,
    content_type: contentType
  } : {
    name: fileName,
    size: fileSize
  };
  const uploadResponse = await toolFunction(pathParams, requestBody);

  // 提取 upload_url
  const responseData = uploadResponse?.data;
  const uploadUrl = responseData?.upload_url;
  if (!uploadUrl) {
    return uploadResponse; // 获取 URL 失败，直接返回原始错误
  }

  // 3. PUT 文件内容到 upload_url（流式读取，避免大文件撑爆内存）
  const fileStream = _fs.default.createReadStream(filePath);
  const putHeaders = {
    'Content-Type': contentType,
    'Content-Length': String(fileSize)
  };
  let putResponse;
  try {
    putResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: putHeaders,
      body: fileStream,
      // @ts-ignore duplex required for streaming body in Node.js fetch
      duplex: 'half'
    });
  } catch (e) {
    fileStream.destroy();
    throw e;
  }
  if (!putResponse.ok) {
    fileStream.destroy();
    const errText = await putResponse.text().catch(() => '');
    return {
      status: putResponse.status,
      data: {
        error: `文件上传失败: ${putResponse.statusText}`,
        detail: errText
      }
    };
  }

  // 4. 返回最终结果
  if (isIssueUpload) {
    return {
      status: 200,
      data: {
        asset_link: responseData.asset_link,
        name: fileName,
        size: fileSize
      }
    };
  }
  return {
    status: 200,
    data: {
      name: responseData.assets?.name || fileName,
      path: responseData.assets?.path,
      size: fileSize,
      token: responseData.token
    }
  };
}