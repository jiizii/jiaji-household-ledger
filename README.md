# Hearth · Family Ledger

[![Best Household Budget Site](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![Leaderboard](https://make.fun/badge/best-household-budget-site-20261126-1457/jiizii/jiaji-household-ledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![Bounty reward](https://make.fun/badge/best-household-budget-site-20261126-1457/jiizii/jiaji-household-ledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth is an offline household budget planner. Open `app/index.html` in your browser to see what came in, where it went, and how much is left for the month. The site and its charts work offline. Hearth saves your entries and budgets in your browser’s local storage, so you can close the tab and pick up where you left off in the same browser.

## Inside the ledger

- **Monthly Overview** shows income, expenses, and the running balance. The spending chart ranks categories by amount and highlights any that have gone over budget.
- **Transactions** lets you add, edit, and delete entries. Filter by income or expense, choose a category, or search for a note.
- **Budgets** lets you set a monthly spending limit and a separate limit for each of six categories. Over-budget categories appear first and show how much you have gone over.

The Miller Family Ledger opens to November 2026 with 30 sample entries in US dollars. Income totals $22,580 and expenses total $10,249, leaving $12,331. The six category limits add up to $11,000, with $751 left in the monthly budget.

![Monthly overview of the Miller Family Ledger showing its November balance and spending by category](screenshots/01-overview.jpg)

## Build the competition entry

From the repository root, run the following in PowerShell with Node.js 22.18 or later.

```powershell
$env:MAKEFUN_OUTPUT_DIR = 'out'
node main.ts
```

The build writes the static site, four browser screenshots, and the competition dossier to `out/`. Hearth was built for the [Best Household Budget Site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).
