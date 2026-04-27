"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.parseUnknownOptions = parseUnknownOptions;
exports.tryParseJSON = tryParseJSON;
exports.tryReadFileRef = tryReadFileRef;
exports.unescapeString = unescapeString;
var _fs = _interopRequireDefault(require("fs"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
/**
 * 尝试解析JSON字符串
 * 先将真实控制字符转义为 JSON 合法形式，处理 shell/AI 传入的原始换行等情况
 * @param str 要解析的字符串
 * @returns 解析后的对象或原始字符串
 */
function tryParseJSON(str) {
  if (typeof str !== 'string') return str;
  const escaped = str.replace(/[\x00-\x1F\x7F]/g, ch => {
    const map = {
      '\n': '\\n',
      '\r': '\\r',
      '\t': '\\t',
      '\b': '\\b',
      '\f': '\\f'
    };
    return map[ch] || '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0');
  });
  try {
    return JSON.parse(escaped);
  } catch (error) {
    return str;
  }
}

/**
 * 尝试从文件引用或 stdin 读取内容（类似 curl 的 @file / @- 语法）
 */
function tryReadFileRef(str) {
  if (typeof str !== 'string' || !str.startsWith('@')) return str;
  const ref = str.slice(1);

  // @- 表示从 stdin 读取
  if (ref === '-') {
    try {
      return _fs.default.readFileSync(0, 'utf8').trim();
    } catch (e) {
      console.error('从 stdin 读取失败:', e.message);
      return str;
    }
  }

  // @/path/to/file 表示从文件读取
  if (_fs.default.existsSync(ref)) {
    return _fs.default.readFileSync(ref, 'utf8').trim();
  }
  return str;
}

/**
 * 解析字符串中的转义序列
 * 支持：\n \t \r \\ \a \f \v \e
 * 不支持（避免破坏代码片段）：\xHH \uHHHH \UHHHHHHHH \0NNN \c
 * 不认识的转义序列原样保留（如 \s \d \w 等正则元字符）
 * @param str 要解析的字符串
 * @returns 解析后的字符串
 */
function unescapeString(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/\\(n|t|r|\\|a|f|v|e)/g, (_, seq) => {
    const map = { n: '\n', t: '\t', r: '\r', '\\': '\\', a: '\x07', f: '\f', v: '\v', e: '\x1B' };
    return map[seq];
  });
}

/**
 * 解析 commander 未识别的未知选项
 * commander 开启 allowUnknownOption 后，未知选项会残留在 process.argv 中，
 * 这里手动解析它们，行为与原 parseArguments 对未知 --key value 的处理一致。
 */
function parseUnknownOptions(params) {
  const knownLongOptions = new Set(['help', 'short', 'verbose', 'path', 'query', 'data']);

  // 获取 commander 解析后的剩余参数（未被识别的选项）
  const rawArgs = process.argv.slice(2);
  // 跳过已被 commander 消费的位置参数和已知选项，手动扫描未知选项
  let i = 0;
  while (i < rawArgs.length) {
    const arg = rawArgs[i];
    if (arg.startsWith('--')) {
      const fullKey = arg.slice(2);

      // 处理 --key=value 格式
      if (fullKey.includes('=')) {
        const [key, ...valueParts] = fullKey.split('=');
        if (!knownLongOptions.has(key) && key !== 'module' && key !== 'tool') {
          params[key] = valueParts.join('=');
        }
        i++;
        continue;
      }
      const key = fullKey;

      // 已知选项跳过（commander 已处理）
      if (knownLongOptions.has(key)) {
        // 如果是带值的已知选项（path/query/data），跳过值
        if (['path', 'query', 'data'].includes(key) && i + 1 < rawArgs.length && !rawArgs[i + 1].startsWith('-')) {
          i += 2;
        } else {
          i++;
        }
        continue;
      }

      // 未知选项：检查下一个参数是否是值
      const nextArg = rawArgs[i + 1];
      const isNextArgValue = i + 1 < rawArgs.length && !nextArg.startsWith('--') && !nextArg.startsWith('-');
      if (isNextArgValue) {
        params[key] = nextArg;
        i += 2;
      } else {
        params[key] = true;
        i++;
      }
    } else if (arg.startsWith('-') && arg.length > 1 && !/^-?\d+$/.test(arg)) {
      // 短参数
      const key = arg.slice(1);
      const nextArg = rawArgs[i + 1];
      const isNextArgValue = i + 1 < rawArgs.length && !nextArg.startsWith('--') && !nextArg.startsWith('-');
      if (isNextArgValue && key.length === 1) {
        params[key] = nextArg;
        i += 2;
      } else {
        params[key] = true;
        i++;
      }
    } else {
      // 位置参数，跳过（已被 commander 消费）
      i++;
    }
  }
}
