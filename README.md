# CNB Skills

CNB 平台技能集合，支持 CodeBuddy，通过 `npx skills` 安装。

## 安装方式

### 安装 skills

```bash
npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --agent codebuddy -y
```

### 只安装指定的 Skill

```bash
npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --list
npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --skill cnb-api --agent codebuddy -y
```

### 安装 cnb-cli

使用 skills 需先安装 cnb-cli，支持以下方式：

```bash
# 一键安装（推荐）
curl -fsSL https://cnb.cool/cnb/skills/cnb-skill/-/git/raw/main/install.sh | sh

# npm 安装
npm install @cnbcool/cnb-cli -g
```

也可前往 [Releases](https://cnb.cool/cnb/skills/cnb-skill/-/releases) 手动下载。

## AI 安装提示词

将以下内容发送给 CodeBuddy 等智能体即可自动安装：

```
npm install @cnbcool/cnb-cli -g
npm install skills -g
npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --agent codebuddy -y --copy
```

## 环境变量

| 变量 | 说明 |
|------|------|
| `CNB_TOKEN` | 访问凭证（必须） |
| `CNB_API_ENDPOINT` | API 端点，如 `https://api.cnb.cool`（必须） |
| `CNB_BRANCH` | 默认分支（选填） |
