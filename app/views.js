"use strict";
const Views = (() => {
  const paths = {
    grid:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    list:"M6 4h12v16l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6", wallet:"M3 7l13-4 2 4 M4 7h16v13H4z M15 12h5v4h-5z",
    left:"m14 7-5 5 5 5",right:"m10 7 5 5-5 5",plus:"M12 5v14 M5 12h14",close:"m6 6 12 12 M18 6 6 18",
    house:"m3 10 9-7 9 7 M5 9v11h14V9 M10 20v-6h4v6",bowl:"M3 12h18a9 9 0 0 1-18 0z M8 21h8 M10 8l5-5 M15 9l5-5",
    train:"M6 5q0-2 3-2h6q3 0 3 2v10q0 2-3 2H9q-3 0-3-2z M6 10h12 M8 20l2-3 M16 20l-2-3 M9 14h1 M14 14h1",
    book:"M3 5q5-2 9 2 4-4 9-2v13q-5-1-9 2-5-3-9-2z M12 7v13",sun:"M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2",
    bag:"M5 8h14l1 13H4z M9 9V6a3 3 0 0 1 6 0v3",work:"M3 7h18v13H3z M9 7V4h6v3 M3 12q9 4 18 0 M12 12v3",
    coin:"M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0 M9 8l3 4 3-4 M9 13h6 M12 12v5",
    edit:"m4 16 11-11 4 4L8 20l-5 1z M13 7l4 4",search:"M4 10a6 6 0 1 0 12 0 6 6 0 1 0-12 0 M15 15l6 6",
    alert:"M12 3 2 20h20z M12 9v4 M12 16v.5",check:"m4 12 5 5L20 6",up:"M6 16l10-10 M7 6h9v9",
    down:"M17 7 7 17 M7 8v9h9",cal:"M4 6h16v15H4z M8 3v6 M16 3v6 M4 11h16",layers:"m3 8 9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5",
    empty:"M4 5h16v14H4z M8 9h8 M8 13h4"
  };
  function icon(key) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
  }
  const esc = text => String(text).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const fmt = c => (c / 100).toLocaleString("zh-CN", {minimumFractionDigits: Number(c % 100 !== 0) * 2, maximumFractionDigits: 2});
  const money = c => "¥" + fmt(c);
  const pct = (c, total) => total > 0 ? Math.round(100 * c / total) : 0;
  const periodName = m => Number(m.slice(0,4)) + " 年 " + Number(m.slice(5)) + " 月";
  const opts = list => list.map(c => '<option value="'+c+'">'+Ledger.categories[c][0]+'</option>').join("");
  function catIcon(cat) { const [,shape,color] = Ledger.categories[cat]; return '<span class="cat-icon" style="--cat:'+color+'">'+icon(shape)+'</span>'; }
  function flowChart(s) {
    const month = Ledger.state.month, count = Ledger.daysIn(month), deltas = Array(count).fill(0);
    for (const row of s.rows) deltas[Number(row.date.slice(8))-1] += (Ledger.isIncome(row.cat) ? 1 : -1) * row.cents;
    let running = 0;
    const values = deltas.map(delta => running += delta);
    const low = Math.min(0,...values), high = Math.max(0,...values), span = Math.max(100,high-low);
    const pts = values.map((v,i) => [4+i*400/(count-1), 96-(v-low)*82/span]);
    const points = pts.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ");
    const [x,y] = pts.at(-1);
    const ticks = [1,Math.ceil(count/3),Math.ceil(2*count/3),count];
    return '<figure class="flow"><figcaption><span><i></i> 每日累计结余</span><small>月内走势</small></figcaption><svg viewBox="0 0 408 110" preserveAspectRatio="none" role="img" aria-label="每日累计结余，最低'+money(low)+'，最高'+money(high)+'，月底'+money(running)+'"><defs><linearGradient id="wash" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#f3b482" stop-opacity=".35"/><stop offset="1" stop-color="#f3b482" stop-opacity="0"/></linearGradient></defs><path d="M4 15H404 M4 53H404 M4 96H404" fill="none" stroke="#ffffff" stroke-opacity=".17" stroke-dasharray="3 5"/><polygon points="4,106 '+points+' 404,106" fill="url(#wash)"/><polyline points="'+points+'" fill="none" stroke="#ffc391" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="#fff1dc"/></svg><div class="ticks">'+ticks.map(t=>'<span>'+String(t).padStart(2,"0")+' 日</span>').join("")+'</div></figure>';
  }
  function hero(s) {
    return '<section class="hero"><div class="hero-main"><div class="hero-kicker"><span class="ring-glyph">◒</span> 本月结余</div><div class="balance"><small>¥</small>'+fmt(s.balance)+'</div><div class="hero-pair"><div><label>'+icon("down")+' 本月收入</label><strong>'+money(s.income)+'</strong></div><div><label>'+icon("up")+' 本月支出</label><strong>'+money(s.spent)+'</strong></div></div></div>'+flowChart(s)+'</section>';
  }
  function spending(s) {
    const sorted = [...Ledger.expenses].sort((a,b)=>s.totals[b]-s.totals[a]);
    let cursor=0;
    const stops=sorted.filter(c=>s.totals[c]).map(c=>{ const start=cursor; cursor+=s.totals[c]/s.spent*100;return Ledger.categories[c][2]+' '+start+'% '+cursor+'%'; });
    const chart = stops.length ? 'conic-gradient('+stops.join(",")+')' : '#e8e6ed';
    return '<section class="panel breakdown"><div class="panel-head"><h2>支出结构</h2><span class="subtle">按金额占比</span></div><div class="mix"><div class="donut" role="img" aria-label="各分类支出占比，详见右侧分类列表" style="background:'+chart+'"><div><strong>'+sorted.filter(c=>s.totals[c]>0).length+'</strong><small>支出类别</small></div></div><div class="legend">'+sorted.map(c=>'<div><i style="background:'+Ledger.categories[c][2]+'"></i><span>'+Ledger.categories[c][0]+'</span><b>'+pct(s.totals[c],s.spent)+'%</b></div>').join("")+'</div></div></section>';
  }
  function meter(value,limit) {
    return '<div class="meter" aria-hidden="true"><i style="width:'+Math.min(100,100*value/limit)+'%"></i></div>';
  }
  function budgetStatus(s) {
    const excess = Ledger.expenses.filter(c => s.totals[c] > s.plan[c]), over = s.spent > s.plan.total;
    const link = '<a class="text-link" href="#budget">管理预算 '+icon("right")+'</a>';
    const overspend = excess.reduce((sum,c)=>sum+s.totals[c]-s.plan[c],0);
    const names = excess.length>2 ? excess.length+' 个分类' : excess.map(c=>Ledger.categories[c][0]).join('、');
    const detail = excess.length ? names+'已超 '+money(overspend) : '各分类支出均在预算内';
    return '<section class="panel budget-state"><div class="panel-head"><h2>预算进度</h2>'+link+'</div><div class="usage '+(over?'over':'')+'"><span><b>'+pct(s.spent,s.plan.total)+'</b>%</span><small>已使用</small></div>'+meter(s.spent,s.plan.total)+'<div class="spread"><span>月度上限</span><b>'+money(s.plan.total)+'</b></div><div class="signal '+(over||excess.length?'warn':'ok')+'">'+icon(over||excess.length?'alert':'check')+'<span>'+(over?'总预算已超 '+money(s.spent-s.plan.total)+' · ':'')+detail+'</span></div></section>';
  }
  function rowList(rows, compact) {
    if (!rows.length) return '<div class="empty">'+icon("empty")+'<strong>没有符合条件的流水</strong><span>可以记一笔，或查看其他月份和筛选条件。</span></div>';
    return '<div class="transactions">'+rows.map(r => '<button class="transaction" data-action="edit" data-id="'+esc(r.id)+'" aria-label="编辑 '+esc(r.note||Ledger.categories[r.cat][0])+'">'+catIcon(r.cat)+'<span class="tx-title"><b>'+esc(r.note||Ledger.categories[r.cat][0])+'</b><small>'+Ledger.categories[r.cat][0]+'</small></span><time datetime="'+r.date+'">'+r.date.slice(5).replace("-"," / ")+'</time><strong class="'+(Ledger.isIncome(r.cat)?'positive':'')+'">'+(Ledger.isIncome(r.cat)?'+':'−')+money(r.cents)+'</strong>'+(compact?'':'<span class="row-edit">'+icon("edit")+'</span>')+'</button>').join("")+'</div>';
  }
  function overview(s) {
    return hero(s)+'<div class="overview-grid">'+spending(s)+budgetStatus(s)+'</div><section class="panel"><div class="panel-head"><h2>近期流水</h2><a class="text-link" href="#ledger">全部 '+s.rows.length+' 笔 '+icon("right")+'</a></div>'+rowList(s.rows.slice(0,4),true)+'</section>';
  }
  function metrics(cards) {
    return '<div class="metrics">'+cards.map(([label,value,kind])=>'<div><span>'+label+'</span><strong class="'+(kind||'')+'">'+value+'</strong></div>').join("")+'</div>';
  }
  function ledger(s, filter) {
    return metrics([["本月收入",money(s.income),"positive"],["本月支出",money(s.spent)],["账本结余",money(s.balance)]])+
    '<section class="panel ledger-panel"><div class="panel-head"><h2>全部流水</h2><span id="result-count" class="subtle"></span></div><div class="filters"><label class="search">'+icon("search")+'<input id="search" type="search" placeholder="搜索备注或分类" aria-label="搜索备注或分类" value="'+esc(filter.query)+'"></label><select id="type-filter" aria-label="收支类型"><option value="all">全部收支</option><option value="out">仅看支出</option><option value="in">仅看收入</option></select><select id="category-filter" aria-label="筛选分类"></select></div><div id="ledger-rows"></div></section>';
  }
  function budget(s) {
    const left = s.plan.total-s.spent;
    return '<section class="budget-summary"><div class="cap-head"><span>'+icon("wallet")+' 月度总预算</span><button class="quiet" data-action="limit" data-cat="total">'+icon("edit")+' 调整上限</button></div><div class="cap-figures"><strong>'+money(s.plan.total)+'</strong><span>已支出 <b>'+money(s.spent)+'</b></span></div>'+meter(s.spent,s.plan.total)+'<p class="'+(left<0?'negative':'')+'">'+(left<0?'总预算已超支 ':'本月还可支出 ')+'<b>'+money(Math.abs(left))+'</b></p></section><div class="section-head"><h2>分类预算</h2><span class="subtle">按月单独设置</span></div><div class="envelopes">'+Ledger.expenses.map(c=>{
      const used=s.totals[c], cap=s.plan[c], over=used>cap;
      return '<article class="panel envelope '+(over?'exceeded':'')+'" style="--cat:'+Ledger.categories[c][2]+'"><div class="panel-head"><span class="category-name">'+catIcon(c)+'<b>'+Ledger.categories[c][0]+'</b></span><button class="edit-icon" data-action="limit" data-cat="'+c+'" aria-label="调整'+Ledger.categories[c][0]+'预算">'+icon("edit")+'</button></div><div class="env-fig"><strong>'+money(used)+'</strong><span> / '+money(cap)+'</span></div>'+meter(used,cap)+'<div class="spread"><span>'+(over?'超出 ':'可用 ')+money(Math.abs(cap-used))+'</span><b>'+pct(used,cap)+'%</b></div></article>';
    }).join("")+'</div>';
  }
  return {icon, esc, fmt, money, opts, periodName, rowList, overview, ledger, budget};
})();
