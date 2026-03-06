# cnb-skill

通过openapi swagger自动生成的skill

## 运行条件

运行机器中必须安装nodejs20.x及以上版本。

## 安装方式

### 使用skills工具进行安装

先安装skills工具。
```
npm install skills -g
```

通过skills工具安装cnb-skill到工作目录。

```
npx skills add https://cnb.cool/cnb/skills/cnb-skill.git --agent codebuddy -y --copy  
```

