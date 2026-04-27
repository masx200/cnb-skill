import { describe, test, expect } from 'bun:test';
import { unescapeString } from './parsers';

describe('unescapeString - 对齐 echo -e 行为', () => {

  describe('支持的转义序列', () => {
    test('\\n → 换行', () => {
      expect(unescapeString('hello\\nworld')).toBe('hello\nworld');
    });

    test('\\t → tab', () => {
      expect(unescapeString('hello\\tworld')).toBe('hello\tworld');
    });

    test('\\r → 回车', () => {
      expect(unescapeString('hello\\rworld')).toBe('hello\rworld');
    });

    test('\\\\ → 反斜杠', () => {
      expect(unescapeString('hello\\\\world')).toBe('hello\\world');
    });

    test('\\a → alert (BEL)', () => {
      expect(unescapeString('hello\\aworld')).toBe('hello\x07world');
    });

    test('\\b 原样保留（正则 word boundary 常用）', () => {
      expect(unescapeString('\\b')).toBe('\\b');
    });

    test('\\f → form feed', () => {
      expect(unescapeString('hello\\fworld')).toBe('hello\fworld');
    });

    test('\\v → vertical tab', () => {
      expect(unescapeString('hello\\vworld')).toBe('hello\vworld');
    });

    test('\\e → ESC', () => {
      expect(unescapeString('hello\\eworld')).toBe('hello\x1Bworld');
    });
  });

  describe('\\\\n → 字面 \\n（转义反斜杠后跟 n）', () => {
    test('\\\\n 应显示为字面 \\n', () => {
      expect(unescapeString('hello\\\\nworld')).toBe('hello\\nworld');
    });

    test('多个 \\\\n', () => {
      expect(unescapeString('a\\\\nb\\\\nc')).toBe('a\\nb\\nc');
    });
  });

  describe('不处理 \\xHH \\uHHHH \\0NNN（代码中常见，应原样保留）', () => {
    test('\\x41 原样保留', () => {
      expect(unescapeString('\\x41')).toBe('\\x41');
    });

    test('\\x23 原样保留', () => {
      expect(unescapeString('\\x23')).toBe('\\x23');
    });

    test('\\u4e00 原样保留', () => {
      expect(unescapeString('\\u4e00')).toBe('\\u4e00');
    });

    test('\\u9fa5 原样保留', () => {
      expect(unescapeString('\\u9fa5')).toBe('\\u9fa5');
    });

    test('\\0101 原样保留', () => {
      expect(unescapeString('\\0101')).toBe('\\0101');
    });
  });

  describe('不认识的转义序列应原样保留（正则元字符等）', () => {
    test('\\s 原样保留', () => {
      expect(unescapeString('\\s+')).toBe('\\s+');
    });

    test('\\d 原样保留', () => {
      expect(unescapeString('\\d+')).toBe('\\d+');
    });

    test('\\w 原样保留', () => {
      expect(unescapeString('\\w')).toBe('\\w');
    });

    test('\\S 原样保留', () => {
      expect(unescapeString('\\S')).toBe('\\S');
    });

    test('\\. 原样保留', () => {
      expect(unescapeString('\\.')).toBe('\\.');
    });

    test('\\( 原样保留', () => {
      expect(unescapeString('\\(')).toBe('\\(');
    });

    test('\\c 原样保留', () => {
      expect(unescapeString('\\c')).toBe('\\c');
    });
  });

  describe('混合场景（AI 生成评论的真实用例）', () => {
    test('换行 + 代码中的正则', () => {
      const input = '修复内容\\n\\n```ts\\nexport const re = /\\s+|[\\u4e00-\\u9fa5]/;\\n```';
      const expected = '修复内容\n\n```ts\nexport const re = /\\s+|[\\u4e00-\\u9fa5]/;\n```';
      expect(unescapeString(input)).toBe(expected);
    });

    test('换行 + 反斜杠 + 字面 \\n', () => {
      const input = '第一行\\n在 Python 中用 \\\\n 表示换行\\n第三行';
      const expected = '第一行\n在 Python 中用 \\n 表示换行\n第三行';
      expect(unescapeString(input)).toBe(expected);
    });

    test('代码中 \\x 和 \\u 不被破坏', () => {
      const input = '代码：\\n```\\nconst hex = "\\x41";\\nconst uni = "\\u4e00";\\n```';
      const expected = '代码：\n```\nconst hex = "\\x41";\nconst uni = "\\u4e00";\n```';
      expect(unescapeString(input)).toBe(expected);
    });

    test('纯文本无转义', () => {
      expect(unescapeString('hello world 你好')).toBe('hello world 你好');
    });

    test('空字符串', () => {
      expect(unescapeString('')).toBe('');
    });

    test('非字符串输入', () => {
      expect(unescapeString(123)).toBe(123);
      expect(unescapeString(null)).toBe(null);
      expect(unescapeString(undefined)).toBe(undefined);
    });
  });

  describe('连续转义和边界情况', () => {
    test('连续多个换行', () => {
      expect(unescapeString('a\\n\\n\\nb')).toBe('a\n\n\nb');
    });

    test('混合 \\n 和 \\t', () => {
      expect(unescapeString('col1\\tcol2\\ncol3\\tcol4')).toBe('col1\tcol2\ncol3\tcol4');
    });

    test('结尾 \\n', () => {
      expect(unescapeString('hello\\n')).toBe('hello\n');
    });

    test('开头 \\n', () => {
      expect(unescapeString('\\nhello')).toBe('\nhello');
    });

    test('\\t\\n 连续', () => {
      expect(unescapeString('a\\t\\nb')).toBe('a\t\nb');
    });

    test('单独的反斜杠在末尾', () => {
      expect(unescapeString('hello\\')).toBe('hello\\');
    });
  });
});
