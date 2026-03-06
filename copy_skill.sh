#!/bin/bash

# 复制SKILL.md和scripts文件夹到.codebuddy/skills/cnb-skill目录

# 设置源和目标路径
SOURCE_DIR="."
TARGET_DIR=".codebuddy/skills/cnb-skill"

# 创建目标目录（如果不存在）
echo "创建目标目录: $TARGET_DIR"
mkdir -p "$TARGET_DIR"

# 复制SKILL.md文件
echo "复制SKILL.md文件..."
cp "$SOURCE_DIR/SKILL.md" "$TARGET_DIR/"

# 递归复制scripts文件夹及其所有内容
echo "复制scripts文件夹及其所有内容..."
cp -r "$SOURCE_DIR/scripts" "$TARGET_DIR/"

# 检查复制结果
echo "复制完成！检查结果："
echo "目标目录内容："
ls -la "$TARGET_DIR/"

echo "SKILL.md文件："
ls -la "$TARGET_DIR/SKILL.md"

echo "scripts文件夹："
ls -la "$TARGET_DIR/scripts/"