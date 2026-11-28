"use strict";
const Ledger = (() => {
  const key = "heye.household.v1";
  const categories = {
    home: ["居家住房", "house", "#7972bb"], food: ["餐饮买菜", "bowl", "#e99768"],
    travel: ["交通出行", "train", "#69a397"], family: ["亲子教育", "book", "#bc89aa"],
    fun: ["休闲人情", "sun", "#6896b5"], health: ["医疗日用", "bag", "#b79e5f"],
    salary: ["工资薪酬", "work", "#579483"], extra: ["其他收入", "coin", "#81984f"]
  };
  const expenses = Object.keys(categories).slice(0, 6);
  const incomes = ["salary", "extra"];
  const defaultPlan = {total: 1100000, home: 490000, food: 220000, travel: 65000, family: 135000, fun: 70000, health: 120000};
  const seedMonth = "2026-11";
  const seedRows = [
    [1,"home",4200,"十一月房租"],[2,"food",286.4,"一周生鲜与肉蛋"],[3,"salary",12500,"林岚 · 月工资"],
    [4,"travel",200,"两张公交卡充值"],[5,"family",680,"小禾游泳课"],[6,"food",168,"回家吃饭带的熟食"],
    [7,"health",269,"家用药箱与洗护"],[7,"fun",240,"周末全家看展"],[8,"food",316.8,"超市补货"],
    [9,"home",226.5,"水电燃气合账"],[10,"food",129.5,"工作日午餐"],[11,"travel",318,"汽车加油"],
    [12,"salary",9400,"陈舟 · 月工资"],[13,"family",156,"绘本与手工材料"],[14,"food",248,"周末家庭聚餐"],
    [15,"home",99,"宽带月费"],[15,"food",218.6,"菜市场与早餐铺"],[16,"health",186,"换季常备药"],
    [17,"travel",66.8,"晚归打车"],[18,"fun",360,"朋友新家贺礼"],[19,"food",328.5,"米面油与冷冻食材"],
    [20,"extra",680,"闲置书架转卖"],[21,"fun",160,"一家三口看电影"],[22,"food",209.8,"周日菜篮子"],
    [23,"family",298,"学校秋游与午餐"],[24,"health",245,"家庭日用品"],[25,"food",135.5,"家附近的面馆"],
    [26,"home",280,"物业管理费"],[27,"food",183.6,"周五蔬果补货"],[28,"travel",40,"周末停车"]
  ];
  function initial() {
    return {version: 1, month: seedMonth, plans: {}, rows: seedRows.map(([day, cat, yuan, note], i) => ({
      id: "lin-" + String(i + 1).padStart(2, "0"), date: seedMonth + "-" + String(day).padStart(2, "0"),
      cat, cents: Math.round(yuan * 100), note
    }))};
  }
  const validMonth = m => typeof m === "string" && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(m);
  function validDate(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s) || !validMonth(s.slice(0,7))) return false;
    const d = Number(s.slice(8));
    return d > 0 && d <= daysIn(s.slice(0,7));
  }
  const daysIn = month => new Date(Number(month.slice(0,4)), Number(month.slice(5,7)), 0).getDate();
  const amountOK = n => Number.isSafeInteger(n) && n > 0 && n <= 99999999999;
  function validState(s) {
    return s && s.version === 1 && validMonth(s.month) && Array.isArray(s.rows)
      && s.rows.every(r => typeof r.id === "string" && validDate(r.date) && Object.hasOwn(categories, r.cat) && amountOK(r.cents) && typeof r.note === "string")
      && s.plans && typeof s.plans === "object" && Object.entries(s.plans).every(([m,p]) => validMonth(m) && p && Object.keys(defaultPlan).every(k => amountOK(p[k])));
  }
  let state = initial(), storageIssue = "";
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) localStorage.setItem(key, JSON.stringify(state));
    else {
      const parsed = JSON.parse(saved);
      if (!validState(parsed)) throw Error("format");
      state = parsed;
    }
  } catch { storageIssue = "本地存储不可用或数据无法读取"; }
  function update(change) {
    if (storageIssue) return false;
    try {
      const latest = JSON.parse(localStorage.getItem(key));
      if (!validState(latest)) throw Error("format");
      change(latest);
      if (!validState(latest)) throw Error("format");
      localStorage.setItem(key, JSON.stringify(latest)); state = latest; return true;
    } catch { return false; }
  }
  function refresh() {
    try { const latest = JSON.parse(localStorage.getItem(key)); if (validState(latest)) { state = latest; storageIssue = ""; } } catch {}
  }
  function monthRows(m = state.month) {
    return state.rows.filter(r => r.date.startsWith(m)).sort((a,b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  }
  const isIncome = cat => incomes.includes(cat);
  function summary() {
    const rows = monthRows(), totals = Object.fromEntries(Object.keys(categories).map(c => [c,0]));
    let income = 0, spent = 0;
    rows.forEach(r => { totals[r.cat] += r.cents; if (isIncome(r.cat)) income += r.cents; else spent += r.cents; });
    return {rows, totals, income, spent, balance: income - spent, plan: {...(state.plans[state.month] || defaultPlan)}};
  }
  return {categories, expenses, incomes, isIncome, update, refresh, summary, validMonth, validDate, daysIn, amountOK,
    get state(){ return state; }, get storageIssue(){ return storageIssue; }};
})();
