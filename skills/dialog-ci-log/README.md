# dialog-ci-log

一个 Skill，用于查询 CNB CI 流水线的失败日志，快速定位构建失败原因。

## 能力说明

当你提供以下任一信息时，Skill 会自动查询并分析流水线的报错日志：

- **构建编号（sn）**，如 `cnb-lf3-1jk2v2sl2`
- **构建日志链接**，如 `https://cnb.woa.com/{repo}/-/build/logs/{sn}`

Skill 会自动完成以下工作：

1. 从输入中解析仓库标识和构建编号
2. 查询流水线中所有失败 Stage 的详细日志
3. 汇总失败原因，并给出修复建议
