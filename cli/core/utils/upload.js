"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.handleUpload = handleUpload;
var _fs = _interopRequireDefault(require("fs"));
var _path = _interopRequireDefault(require("path"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
/**
 * 完整上传流程
 * 1. 读取本地文件 → 获取 name/size
 * 2. 调用上传 API → 获取 upload_url
 * 3. PUT 文件内容到 upload_url（流式上传）
 * 4. 返回最终结果
 */

/** 常见文件扩展名 → MIME 类型映射（仅用于上传场景，不引入外部依赖） */
const MIME_MAP = {
  '.txt': 'text/plain',
  '.html': 'text/html',
  '.htm': 'text/html',
  '.css': 'text/css',
  '.csv': 'text/csv',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip',
  '.gz': 'application/gzip',
  '.gzip': 'application/gzip',
  '.tar': 'application/x-tar',
  '.7z': 'application/x-7z-compressed',
  '.rar': 'application/vnd.rar',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.bmp': 'image/bmp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.avi': 'video/x-msvideo',
  '.mov': 'video/quicktime',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.md': 'text/markdown',
  '.yaml': 'text/yaml',
  '.yml': 'text/yaml',
  '.sh': 'application/x-sh',
  '.py': 'text/x-python',
  '.rb': 'text/x-ruby',
  '.go': 'text/x-go',
  '.rs': 'text/x-rust',
  '.ts': 'text/typescript',
  '.tsx': 'text/typescript',
  '.jsx': 'text/jsx',
  '.java': 'text/x-java-source',
  '.c': 'text/x-c',
  '.h': 'text/x-c',
  '.cpp': 'text/x-c++src',
  '.hpp': 'text/x-c++hdr',
  '.log': 'text/plain',
  '.patch': 'text/x-diff',
  '.diff': 'text/x-diff'
};
function mimeLookup(filePath) {
  const ext = _path.default.extname(filePath).toLowerCase();
  return MIME_MAP[ext] || 'application/octet-stream';
}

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
  const contentType = mimeLookup(filePath);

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

  // Issue API 签名: fn({ repo, number }, body)
  // PR API 签名:    fn(repo, body)
  const apiFirstArg = isIssueUpload ? pathParams : pathParams.repo;
  const uploadResponse = await toolFunction(apiFirstArg, requestBody);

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