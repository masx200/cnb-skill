# diagnose-ci-pipeline

CI 流水线失败诊断专家 — 通过 `cnb-api` CLI 下载全量构建日志进行深度分析，自动判断失败原因类型并给出修复建议。

## 功能

- 通过 `cnb build build-runner-download-log` 下载全量 Runner 日志
- 通过 `cnb build get-build-stage` 获取失败 Stage 详情日志
- 自动分类失败原因：代码问题 / 流水线配置问题 / 外部服务问题
- 代码问题：精确定位错误位置，分析是否与最近提交相关
- 配置问题：联动 cnb-pipeline skill 分析 `.cnb.yml` 配置
- 外部服务问题：给出原因说明和重试建议

## 依赖

- `cnb-api` — 查询构建状态、下载全量日志（通过 CLI 命令）
- `cnb-pipeline` — 分析流水线配置问题
