# diagnose-pr-pipeline

用于获取合并请求（Pull Request）报错的详细信息。当合并请求触发的 CI 流水线出现失败、报错、构建异常等情况时，可使用本 Skill 逐步定位具体报错原因。执行流程包括：查询 PR 状态检查获取构建编号、查询流水线构建状态获取失败 Stage ID、查询 Stage 详情获取具体报错信息。
