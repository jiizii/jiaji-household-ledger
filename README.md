# 合页 · 家庭账本

[![make.fun · 家庭预算网站](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![排名](https://make.fun/badge/best-household-budget-site-20261126-1457/jiizii/jiaji-household-ledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![奖励](https://make.fun/badge/best-household-budget-site-20261126-1457/jiizii/jiaji-household-ledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

合页是一份离线中文家庭账本。下载并解压仓库，用浏览器打开 `app/index.html` 即可使用。所有界面、图表和图标都在本地，账目保存在当前浏览器的 localStorage 中。用手机浏览时，也可以把 `app/` 整个目录放到静态网站服务器上。

- **月度总览**显示本月收支、结余走势、分类占比和预算提醒。点击月份切换账期。
- **收支流水**支持新增、编辑和删除。可按收支类型、分类、备注筛选。点一笔流水即可编辑金额、日期、分类和备注。
- **预算管理**允许逐月设定总额与六类开支上限，分别计算剩余额度和超支。

初次打开时有 30 笔虚构家庭示例账目，覆盖 2026 年 11 月。收入合计 22,580 元，支出 10,249 元，结余 12,331 元。

![电脑月度总览](screenshots/01-overview.jpg)

## 打包

在仓库根目录使用 Node.js 22.18 或更新版本。PowerShell 命令如下。

```powershell
$env:MAKEFUN_OUTPUT_DIR = 'out'
node main.ts
```

`out/` 内包含静态网站、四张浏览器实拍截图和由官方库生成的 `dossier.json`。[比赛说明](https://make.fun/bounty/best-household-budget-site-20261126-1457)
