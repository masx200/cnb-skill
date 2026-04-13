---
name: cnb-pipeline
description: 编写 CNB 云原生构建流水线配置文件。根据用户需求生成或修改 .cnb.yml 配置文件，覆盖触发规则、构建环境、阶段任务、插件配置等完整语法。触发关键词：写流水线、配置流水线、生成 .cnb.yml、cnb 配置、云原生构建配置、添加 CI/CD。
supports: cnb
---

# CNB 流水线配置助手

根据用户需求，生成或修改符合 CNB 云原生构建平台规范的 `.cnb.yml` 配置文件。

> 本文档 URL 中的 `${CNB_WEB_PROTOCOL:-https}` 和 `${CNB_WEB_HOST:-cnb.cool}` 为环境变量，使用前先 `echo` 获取实际值再拼接。

## 工作流程

1. **了解需求** -- 明确触发分支、事件、构建语言/环境、构建步骤、特殊需求。信息充足可直接生成。
2. **查看现有配置** -- 修改场景下先读取 `.cnb.yml` 和 `.ci/` 目录。
3. **按需加载文档** -- 遇到不确定的语法细节时，先执行上述命令获取文档基础 URL，再用 WebFetch 加载「深入文档」链接。
4. **生成配置** -- 按下方语法参考生成完整可运行的配置。
5. **校验（必须）** -- 每次生成/修改后必须校验通过才能展示给用户。
6. **解释配置** -- 简要说明关键部分。

### 校验命令

```bash
[ -d validator/node_modules ] || npm install --prefix validator
node validator/validate.js .cnb.yml
```

两项均通过（`YAML 语法` + `Schema`）才算有效。`--refresh` 可强制更新 Schema 缓存。

---

## 语法参考

### 层级结构

```
分支 (main / "feature/*" / "$")
  └── 事件 (push / pull_request / tag_push ...)
      └── Pipeline（多条并发）
          └── Stage（顺序执行）
              └── Job（数组串行 / 对象并行）
```

### 触发分支

支持 glob 匹配，按优先级：glob 规则 > `$` 兜底。多 glob 同时匹配时并行执行。

```yaml
main:                         # 精确匹配
"feature/*":                  # 通配符
"(main|develop)":             # 或匹配
"**/!(main|develop)":         # 排除
"**":                         # 所有分支
"$":                          # 兜底（未被 glob 匹配的分支 + tag_push/issue 等）
```

### 触发事件

#### Git 事件

| 事件 | 时机 | 代码版本 |
|------|------|----------|
| `push` | 推送代码 | 当前分支最新 |
| `commit.add` | 推送含新提交时（提供 `CNB_NEW_COMMITS_COUNT`） | 当前分支最新 |
| `branch.create` / `branch.delete` | 分支创建/删除 | 最新/默认分支 |
| `pull_request` | PR 创建/重新打开/源分支 push | 预合并后 |
| `pull_request.update` | 同上 + title/description 修改 | 预合并后 |
| `pull_request.target` | 同 PR，但用目标分支代码执行 | 目标分支最新 |
| `pull_request.merged` | PR 合并后 | 合并后 |
| `pull_request.mergeable` | 保护分支 + 无冲突 + 评审通过（配置取自目标分支） | 目标分支最新 |
| `pull_request.approved` / `.changes_requested` | 评审操作 | 预合并后 |
| `pull_request.comment` | PR 评论 | 预合并后 |
| `tag_push` | 推送 Tag | 当前 Tag |
| `auto_tag` | 页面点击「自动生成 Tag」 | 默认分支 |

#### 页面/API/定时/Issue/NPC 事件

| 事件 | 时机 | 说明 |
|------|------|------|
| `web_trigger` / `web_trigger_*` | 页面手动触发 | 支持自定义按钮（`.cnb/web_trigger.yml`） |
| `api_trigger` / `api_trigger_*` | API / `cnb:apply` / `cnb:trigger` | 可指定版本 |
| `tag_deploy.*` | Tag/Release 页面「部署」按钮 | 需配 `.cnb/tag_deploy.yml` |
| `"crontab: 30 5 * * *"` | 定时任务（cron 表达式） | 指定分支最新 |
| `issue.open/close/reopen/update/comment` | Issue 事件（挂在 `$` 下） | 默认分支 |
| `issue.comment@npc` / `pull_request.comment@npc` | @NPC 触发 | 评论者为触发者 |
| `vscode` | 云原生开发 | 当前分支 |

> **深入文档**：${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/build/trigger-rule.md

### Pipeline

```yaml
main:
  push:
    - name: ci                   # 名称（显示在构建界面）
      runner:
        cpus: 2                  # CPU 核数（内存 = CPU x 2G）
        tags: cnb:arch:amd64     # 节点标签（支持变量替换）
      docker:                    # 构建环境（三选一）
        image: node:20           # 方式 1：指定镜像
      # docker:
      #   build:                 # 方式 2：Dockerfile 构建（自动缓存）
      #     dockerfile: ./Dockerfile
      #     by: [package.json]
      #     versionBy: [package-lock.json]
      # docker:
      #   devcontainer: .devcontainer/devcontainer.json  # 方式 3
      services:
        - docker                 # Docker-in-Docker
      env:
        NODE_ENV: production
      imports:
        - ./secrets.yml          # 导入环境变量（密钥仓库文件）
      lock:
        key: deploy-lock         # 防并发锁
        wait: true
        cancel-in-progress: true
      retry: 2                   # 失败重试
      ifModify: ["src/**"]       # Pipeline 级文件变更条件
      stages: [...]              # 主阶段
      failStages: [...]          # 仅失败时执行
      endStages: [...]           # 始终执行
```

> 未指定 docker 时使用缺省镜像 `cnbcool/default-build-env`。
> **深入文档**：${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/build/build-env.md

### Stage

```yaml
stages:
  - name: install
    script: npm ci               # 单行/多行脚本
    timeout: 10m                 # 超时（ms/s/m/h）
    retry: 2
    allowFailure: true           # 支持变量替换
    ifModify: ["**/*.ts"]        # 文件变更条件（支持变量替换）
    ifNewBranch: true            # 仅新分支执行
    if: '[ "$RUN" = "true" ]'    # 自定义条件脚本
    image: node:18               # 覆盖 Pipeline 镜像（仅支持 image）
    env:
      KEY: value
    imports: ./stage-env.yml
    jobs: [...]                  # 多 job
```

### Job（三种类型）

```yaml
# 脚本任务
- name: build
  script: npm run build

# 插件任务
- name: docker-push
  image: plugins/docker
  settings:
    repo: myrepo/app
    tags: [$CNB_BRANCH]
  # settingsFrom: settings.yml  # 从文件加载 settings

# 内置任务
- name: trigger
  type: cnb:trigger
  options:
    slug: org/other-repo
    branch: main
    event: api_trigger
  # optionsFrom: options.yml    # 从文件加载 options
  exports:
    sn: BUILD_SN
```

#### Job 并发模式

```yaml
# 串行（数组）          # 并行（对象）
jobs:                   jobs:
  - name: test            test:
    script: npm test        script: npm test
  - name: lint            lint:
    script: npm run lint    script: npm run lint
```

### 环境变量

#### 声明和导入

```yaml
- env:                           # Pipeline/Job 级
    MY_VAR: value
  imports:                       # 导入密钥仓库文件
    - ./secrets.yml
    - $NEXT_FILE                 # 前面文件的变量对后面有效
```

`env` 与 `imports` key 冲突时，`env` 优先。

#### 导出和传递（跨 Stage）

```yaml
# 方式 1：从脚本输出解析
- name: set-version
  script: echo "##[set-output VERSION=1.0.0]"
  exports:
    VERSION: MY_VERSION          # from-key: to-key

# 方式 2：从执行结果导出
- name: run-script
  script: echo -n "hello"
  exports:
    info: SCRIPT_OUTPUT          # info/code/stdout/stderr/skip

# 方式 3：从内置任务导出
- name: release
  type: git:release
  options: { tag: v1.0.0 }
  exports:
    version: RELEASE_VERSION
```

`##[set-output key=value]` 支持 `base64,` 和 `escape` 编码（用于含换行的值）。变量值上限 100KiB。

#### 变量替换

以下字段支持 `$VAR` 替换：`env`、`imports`、`options`/`optionsFrom`、`settings`/`settingsFrom`、`docker`(image/build/volumes)、`stage.image`、`ifModify`、`name`、`lock.key`、`allowFailure`、`runner.tags`。用 `\$` 阻止替换。

> **深入文档**：${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/build/env.md

### 内置任务

| 类型 | 功能 | 关键参数 |
|------|------|----------|
| `cnb:resolve` / `cnb:await` | 多 Pipeline 协作（同事件内） | `key`, `data`(resolve) |
| `cnb:apply` | 触发同仓库子流水线 | `event`, `configFrom`, `sync` |
| `cnb:trigger` | 触发其他仓库流水线 | `slug`, `event`, `branch`, `env`, `sync` |
| `cnb:read-file` | 读取文件为环境变量 | `filePath` |
| `cnb:destroy-token` | 销毁 CNB_TOKEN | 无 |
| `docker:cache` | 构建 Docker 缓存镜像 | `dockerfile`, `by`, `versionBy` |
| `git:auto-merge` | 自动合并 PR | `mergeType`, `removeSourceBranch` |
| `git:reviewer` | 添加/删除评审人 | `type`, `reviewers`, `count`, `reviewersConfig` |
| `git:release` | 发布 Release | `tag`, `description`, `descriptionFromFile` |
| `git:issue-update` | 更新 Issue 状态/标签 | `state`, `label`, `when`, `fromFile` |
| `git:pr-update` | 更新 PR 标签/标题 | `label`, `title` |
| `git:pr-commit-message-preset` | 预设 PR 提交信息 | `message` |
| `testing:coverage` | 单测覆盖率上报 | `pattern`, `lang`, `lines`, `diffLines` |
| `artifact:remove-tag` | 删除制品标签 | `name`, `tags`, `type` |
| `tapd:status-update` | 更新 TAPD 状态 | `status`, `type`, `when` |
| `tapd:comment` | TAPD 评论 | `comment`, `type` |
| `vscode:go` | 控制云开发环境可用时机 | 无 |

> **深入文档**：${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/build/internal-steps.md

### Include 和 !reference

```yaml
# .cnb.yml
include:
  - .ci/build.yml                               # 本地
  - "${CNB_WEB_ENDPOINT:-https://cnb.cool}/org/tpl/-/blob/main/ci.yml"  # 远程
  - path: .ci/optional.yml
    ignoreError: true

# 合并规则：数组追加，对象同名键后者覆盖，本地优先
```

```yaml
# !reference 跨文件引用值（标量/数组/对象片段）
docker: !reference [.docker-config]              # 引用对象
volumes: !reference [.shared-volumes]            # 引用数组
robot: !reference [.wecom, robot-id]             # 引用标量（多级路径）
stages: !reference [.common-pipeline, stages]    # 支持最多 10 层嵌套
```

> `!reference` 只能引用值，不能做 `<<: *anchor` 的合并展开。合并展开只能用 YAML 锚点（同文件内）。
> **深入文档**：${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/build/simplify-configuration.md

### 数据卷缓存

```yaml
docker:
  volumes:
    - node_modules              # cow（默认，写时复制，支持并发）
    - cache:/root/.npm:rw       # 读写（串行场景）
    - shared:/data:data         # 临时数据卷（Pipeline 内共享）
    - readonly:/data:ro         # 只读
```

### 部署配置

通过 `.cnb/tag_deploy.yml` 定义部署环境、审批流程、部署按钮，触发 `tag_deploy.*` 事件。

```yaml
# .cnb/tag_deploy.yml
environments:
  - name: staging
    env: { tag_name: $CNB_BRANCH }
  - name: production
    require:
      - environmentName: staging       # 前置环境
        after: 1800                    # 等待秒数
      - approver:                      # 审批
          users: [deployer1]
          roles: [master]
        title: 生产部署审批

# .cnb.yml 中配置部署流水线
$:
  tag_deploy.staging:
    - stages:
        - name: deploy
          script: ./deploy.sh staging
  tag_deploy.production:
    - stages:
        - name: deploy
          script: ./deploy.sh production
```

> **深入文档**：${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/build/deploy.md

### 手动触发（Web Trigger）

通过 `.cnb/web_trigger.yml` 配置自定义按钮，支持输入参数（input/textarea/select/switch/radio）、权限控制、分组。

```yaml
# .cnb/web_trigger.yml
branch:
  - reg: ^release
    buttons:
      - name: 部署
        event: web_trigger_deploy
        permissions:
          roles: [master, developer]
        inputs:
          target_env:
            name: 目标环境
            type: select
            options:
              - { name: staging, value: staging }
              - { name: production, value: production }
```

> **深入文档**：${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/build/web-trigger.html

### 常用内置变量

| 变量 | 说明 |
|------|------|
| `CNB_BRANCH` | 分支/Tag 名 |
| `CNB_COMMIT` / `CNB_COMMIT_SHORT` | Commit SHA |
| `CNB_REPO` / `CNB_REPO_SLUG` | 仓库路径 |
| `CNB_BUILD_ID` / `CNB_BUILD_USER` | 构建 ID / 触发用户 |
| `CNB_TOKEN` / `CNB_TOKEN_USER_NAME` | 构建凭证（PR 事件权限受限） |
| `CNB_EVENT` / `CNB_EVENT_URL` | 事件名 / 事件链接 |
| `CNB_PULL_REQUEST_IID` / `CNB_PULL_REQUEST_PROPOSER` | PR 编号 / 提交者 |
| `CNB_PIPELINE_KEY` / `CNB_PIPELINE_NAME` | Pipeline key / name |
| `CNB_DEFAULT_BRANCH` | 默认分支名 |
| `CNB_BUILD_WORKSPACE` | 工作空间路径 |

> **完整列表**：${CNB_WEB_PROTOCOL:-https}://docs.${CNB_WEB_HOST:-cnb.cool}/zh/build/build-in-env.md

---

## 注意事项

1. **YAML 缩进**用空格，不用 Tab
2. **分支名含特殊字符**需引号包裹：`"feature/*"`
3. **并发模型**：同事件多 Pipeline 并发；Pipeline 内 Stage 顺序；Stage 内 jobs 数组串行、对象并行
4. **PR 安全限制**：PR 类事件为不可信事件，`CNB_TOKEN` 权限受限。敏感操作放 `push` / `pull_request.target` / `tag_push`
5. **YAML 锚点仅限单文件**：`&`/`*` 不支持跨文件。跨文件用 `!reference`（只能引用值，不能合并展开）
6. **`!reference` 引用键名必须全局唯一**：`!reference [.key]` 按键名在所有 include 文件中查找，若多个文件定义了同名顶级键（如 `.docker-config`），实际引用哪个取决于加载顺序，结果不可预期。跨文件共享配置时，**务必为每个文件的可复用片段加上文件/模块前缀**（如 `.e2e-docker-config`、`.build-docker-config`），避免命名冲突
7. **CNB include 自动合并**：多个文件可各自声明同名分支的不同事件/job，CNB 自动合并
8. **变量值上限 100KiB**，变量名只能含字母/数字/下划线且不能数字开头

---

## 最佳实践

### 1. 用 YAML 锚点复用同文件内的配置

以 `.` 开头的 key 不会被识别为分支名，适合定义可复用片段。

```yaml
.node-env: &node-env
  docker:
    image: node:20
    volumes: [node_modules]

.install: &install
  name: install
  script: npm ci

main:
  push:
    - <<: *node-env
      stages:
        - *install
        - name: build
          script: npm run build
  pull_request:
    - <<: *node-env
      stages:
        - *install
        - name: test
          script: npm test
```

### 2. 按功能拆分到 `.ci/` 目录

配置超约 150 行时，按「功能 + 触发事件」拆分。每个文件只做一件事，文件名即职责。

```
.cnb.yml                    # 仅 include 列表
.ci/
├── shared-config.yml       # 公共配置
├── docker-build.yml        # Docker 镜像构建
├── pr.yml                  # PR 检查
├── push-deploy.yml         # push 部署
├── tag-release.yml         # tag 发版
└── e2e-test.yml            # E2E 测试
```

每个文件末尾声明自己的分支触发，CNB include 自动合并。公共配置通过 `!reference` 跨文件引用。

### 3. 善用 `failStages` / `endStages` / `allowFailure`

```yaml
- name: build-and-deploy
  stages:
    - name: build
      script: npm run build
    - name: deploy
      script: ./deploy.sh
  failStages:                    # 仅失败时
    - name: notify-failure
      image: wecom-notify
      settings: { content: "失败: $CNB_BUILD_ID" }
  endStages:                     # 始终执行
    - name: cleanup
      script: rm -rf dist
```

### 4. 用 `cnb:await` / `cnb:resolve` 编排多 Pipeline

```yaml
main:
  push:
    build-frontend:
      stages:
        - name: build
          script: npm run build
        - name: resolve
          type: cnb:resolve
          options: { key: frontend-ready }

    deploy:
      stages:
        - name: await frontend
          type: cnb:await
          options: { key: frontend-ready }
        - name: deploy
          script: ./deploy.sh
```

### 5. 给 Pipeline 和 Stage 取有意义的名称

名称直接显示在构建界面。用「动词+名词」描述操作：`install-deps`、`run-unit-tests`、`deploy-to-staging`。
