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
# 一键安装最新版（macOS / Linux）
curl -fsSL https://cnb.cool/cnb/skills/cnb-skill/-/git/raw/main/install.sh | sh

# 一键安装指定版本（macOS / Linux）
curl -fsSL https://cnb.cool/cnb/skills/cnb-skill/-/git/raw/main/install.sh | sh -s 1.5.3
```

```powershell
# 一键安装最新版（Windows PowerShell）
irm https://cnb.cool/cnb/skills/cnb-skill/-/git/raw/main/install.ps1 | iex

# 一键安装指定版本（Windows PowerShell）
$v="1.5.3"; irm https://cnb.cool/cnb/skills/cnb-skill/-/git/raw/main/install.ps1 | iex
```

```bash
# npm 安装
npm install @cnbcool/cnb-cli -g
```

也可前往 [Releases](https://cnb.cool/cnb/skills/cnb-skill/-/releases) 手动下载（最新版直链：`https://cnb.cool/cnb/skills/cnb-skill/-/releases/latest/download/<filename>`）。

## AI 安装提示词

将以下内容发送给 CodeBuddy 等智能体即可自动安装：

```
npm install @cnbcool/cnb-cli -g
npm install skills -g
npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --agent codebuddy -y --copy
```

## 环境变量

- `CNB_TOKEN`：访问凭证（必须）
- `CNB_API_ENDPOINT`：API 端点，如 `https://api.cnb.cool`（必须）
- `CNB_BRANCH`：默认分支（选填）