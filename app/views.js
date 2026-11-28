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
  const fmt = c => (c / 100).toLocaleString("en-US", {minimumFractionDigits: Number(c % 100 !== 0) * 2, maximumFractionDigits: 2});
  const money = c => "¥" + fmt(c);
  const pct = (c, total) => total > 0 ? Math.round(100 * c / total) : 0;
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const monthName = date => months[Number(date.slice(5,7))-1];
  const periodName = month => monthName(month) + " " + month.slice(0,4);
  const periodRange = month => monthName(month) + " 1–" + Ledger.daysIn(month) + ", " + month.slice(0,4);
  const shortDate = date => monthName(date) + " " + Number(date.slice(8));
  const opts = list => list.map(c => '<option value="'+c+'">'+Ledger.categories[c][0]+'</option>').join("");
  function catIcon(cat, over) {
    const shape = Ledger.categories[cat][1];
    return '<span class="cat-icon'+(over?' is-over':'')+'">'+icon(shape)+'</span>';
  }
  function flowChart(s) {
    const month = Ledger.state.month, count = Ledger.daysIn(month);
    const deltas = Array(count).fill(0);
    let largest = null;
    for (const row of s.rows) {
      const income = Ledger.isIncome(row.cat);
      deltas[Number(row.date.slice(8))-1] += income ? row.cents : -row.cents;
      if (income && (!largest || row.cents > largest.cents ||
          (row.cents === largest.cents && row.date < largest.date))) largest = row;
    }
    let balance = 0;
    const values = deltas.map(delta => balance += delta);
    const low = Math.min(0,...values), high = Math.max(0,...values);
    const heightAt = value => 73 - 52*(value-low)/Math.max(high-low,1);
    const points = values.map((v,i) => ({x:1+98*i/(count-1), y:heightAt(v)}));
    const coords = points.map(p => p.x.toFixed(3)+','+p.y.toFixed(3)).join(' ');
    const last = points.at(-1);
    let eventLine = '', eventMarkup = '', eventDescription = '';
    if (largest) {
      const point = points[Number(largest.date.slice(8))-1];
      const date = shortDate(largest.date);
      eventDescription = date+' · Largest Income · '+money(largest.cents);
      eventLine = '<line class="flow-stem" x1="'+point.x+'" x2="'+point.x+'" y1="'+point.y+'" y2="79"/>';
      eventMarkup = '<i class="flow-dot" style="left:'+point.x+'%;top:'+point.y+'%"></i>'+
        '<span class="flow-event" style="left:'+point.x+'%;transform:translateX(-'+point.x+'%)">'+eventDescription+'</span>';
    }
    const ticks = [1,Math.ceil(count/3),Math.ceil(2*count/3),count];
    return '<figure class="flow" aria-label="Daily running balance. Month-end balance '+money(balance)+(largest?'. '+eventDescription:'')+'">'+
      '<figcaption><i></i>Daily Running Balance</figcaption><div class="flow-plot">'+
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
      '<defs><linearGradient id="wash" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="21" y2="77">'+
      '<stop class="wash-start"/><stop class="wash-end" offset="1"/></linearGradient></defs>'+
      '<line class="flow-grid" x1="1" x2="99" y1="'+heightAt(0)+'" y2="'+heightAt(0)+'"/>'+
      '<polygon points="1,77 '+coords+' 99,77" fill="url(#wash)"/>'+
      '<polyline class="flow-line" points="'+coords+'"/>'+eventLine+'</svg>'+eventMarkup+
      '<i class="flow-dot end-dot" style="left:'+last.x+'%;top:'+last.y+'%"></i>'+
      '<strong class="flow-end" style="top:'+last.y+'%">'+money(balance)+'</strong></div>'+
      '<div class="ticks">'+ticks.map(t=>'<span>'+monthName(month)+' '+t+'</span>').join('')+'</div></figure>';
  }
  function hero(s) {
    return '<section class="hero"><div class="hero-main"><div class="hero-kicker"><span class="ring-glyph">◒</span> Month-End Balance</div><div class="balance"><small>¥</small>'+fmt(s.balance)+'</div><div class="hero-pair"><div><label>'+icon("down")+' Income</label><strong>'+money(s.income)+'</strong></div><div><label>'+icon("up")+' Expenses</label><strong>'+money(s.spent)+'</strong></div></div></div>'+flowChart(s)+'</section>';
  }
  function spending(s) {
    const sorted = [...Ledger.expenses].sort((a,b) => s.totals[b]-s.totals[a]);
    const largest = s.totals[sorted[0]];
    const rows = sorted.map(c => {
      const amount = s.totals[c], over = amount > s.plan[c];
      const width = largest ? 100 * amount / largest : 0;
      const share = s.spent ? 100 * amount / s.spent : 0;
      return '<li class="'+(over?'is-over':'')+'"><span class="spending-name">'+Ledger.categories[c][0]+
        (over?'<span class="sr"> (over budget)</span>':'')+'</span>'+
        '<span class="spending-track" aria-hidden="true"><i style="width:'+width.toFixed(3)+'%"></i></span>'+
        '<strong class="spending-amount">'+money(amount)+'</strong><span class="spending-share">'+share.toFixed(1)+'%</span></li>';
    }).join('');
    const key = sorted.some(c=>s.totals[c]>s.plan[c]) ? '<span class="spending-key"><i></i>Over Budget</span>' : '';
    return '<section class="panel breakdown"><div class="panel-head"><h2>Spending by Category</h2>'+key+
      '</div><ol class="spending-list" aria-label="Spending by category, ranked by amount, with each category’s share of total spending">'+rows+'</ol></section>';
  }
  function meter(value,limit) {
    return '<div class="meter" aria-hidden="true"><i style="width:'+Math.min(100,100*value/limit)+'%"></i></div>';
  }
  function budgetStatus(s) {
    const excess = Ledger.expenses.filter(c => s.totals[c] > s.plan[c]), over = s.spent > s.plan.total;
    const overspend = excess.reduce((sum,c)=>sum+s.totals[c]-s.plan[c],0);
    const names = excess.length>2 ? excess.length+' categories' : excess.map(c=>Ledger.categories[c][0]).join(' and ');
    const detail = excess.length ? names+(excess.length===1?' is ':' are ')+money(overspend)+' over budget'+(excess.length>1?' in total.':'.') : 'All categories are within budget.';
    const room = Math.abs(s.plan.total-s.spent);
    return '<section class="panel budget-state'+(over?' total-over':'')+'"><div class="panel-head"><h2>Budget Progress</h2>'+
      '<a class="text-link" href="#budget">Manage budgets '+icon("right")+'</a></div>'+
      '<div class="usage"><span><b>'+pct(s.spent,s.plan.total)+'</b>%</span><small>Used</small></div>'+meter(s.spent,s.plan.total)+
      '<div class="budget-figures"><div><small>Monthly limit</small><b>'+money(s.plan.total)+'</b></div><div><small>'+
      (over?'Over Budget':'Remaining')+'</small><b>'+money(room)+'</b></div></div>'+
      '<div class="signal '+(over||excess.length?'warn':'ok')+'">'+icon(over||excess.length?'alert':'check')+
      '<span>'+(over?'Monthly budget exceeded by '+money(room)+'. ':'')+detail+'</span></div></section>';
  }
  function rowList(rows, compact, summary) {
    if (!rows.length) return '<div class="empty">'+icon("empty")+'<strong>No matching transactions</strong><span>Add an entry, try another month, or adjust your filters.</span></div>';
    return '<div class="transactions">'+rows.map(r => '<button class="transaction" data-action="edit" data-id="'+esc(r.id)+'" aria-label="Edit '+esc(r.note||Ledger.categories[r.cat][0])+'">'+catIcon(r.cat,summary.totals[r.cat] > summary.plan[r.cat])+'<span class="tx-title"><b>'+esc(r.note||Ledger.categories[r.cat][0])+'</b><small>'+Ledger.categories[r.cat][0]+'</small></span><time datetime="'+r.date+'">'+shortDate(r.date)+'</time><strong class="'+(Ledger.isIncome(r.cat)?'positive':'')+'">'+(Ledger.isIncome(r.cat)?'+':'−')+money(r.cents)+'</strong>'+(compact?'':'<span class="row-edit">'+icon("edit")+'</span>')+'</button>').join("")+'</div>';
  }
  function overview(s) {
    return hero(s)+'<div class="overview-grid">'+spending(s)+budgetStatus(s)+'</div><section class="panel"><div class="panel-head"><h2>Recent Transactions</h2><a class="text-link" href="#ledger">View all '+s.rows.length+' '+icon("right")+'</a></div>'+rowList(s.rows.slice(0,4),true,s)+'</section>';
  }
  function metrics(cards) {
    return '<div class="metrics">'+cards.map(([label,value,kind])=>'<div><span>'+label+'</span><strong class="'+(kind||'')+'">'+value+'</strong></div>').join("")+'</div>';
  }
  function ledger(s, filter) {
    return metrics([["Income",money(s.income),"positive"],["Expenses",money(s.spent)],["Month-End Balance",money(s.balance)]])+
    '<section class="panel ledger-panel"><div class="panel-head"><h2>All Transactions</h2><span id="result-count" class="subtle"></span></div><div class="filters"><label class="search">'+icon("search")+'<input id="search" type="search" placeholder="Search notes or categories" aria-label="Search notes or categories" value="'+esc(filter.query)+'"></label><select id="type-filter" aria-label="Transaction type"><option value="all">All types</option><option value="out">Expenses</option><option value="in">Income</option></select><select id="category-filter" aria-label="Filter by category"></select></div><div id="ledger-rows"></div></section>';
  }
  function budget(s) {
    const left = s.plan.total-s.spent;
    const excess = c => Math.max(0,s.totals[c]-s.plan[c]);
    const categories = [...Ledger.expenses].sort((a,b)=>excess(b)-excess(a));
    const cards = categories.map(c=>{
      const used=s.totals[c], cap=s.plan[c], over=used>cap;
      return '<article class="panel envelope '+(over?'exceeded':'')+'"><div class="panel-head">'+
        '<span class="category-name">'+catIcon(c,over)+'<b>'+Ledger.categories[c][0]+'</b></span>'+
        '<button class="edit-icon" data-action="limit" data-cat="'+c+'" aria-label="Edit budget for '+Ledger.categories[c][0]+'">'+icon("edit")+'</button></div>'+
        '<div class="env-fig"><strong>'+money(used)+'</strong><span> / '+money(cap)+'</span></div>'+meter(used,cap)+
        '<div class="spread"><span>'+money(Math.abs(cap-used))+(over?' over':' left')+'</span><b>'+pct(used,cap)+'%</b></div></article>';
    }).join('');
    return '<section class="budget-summary'+(left<0?' total-over':'')+'"><div class="cap-head"><span>'+icon("wallet")+
      ' Monthly Budget</span><button class="quiet" data-action="limit" data-cat="total">'+icon("edit")+' Edit limit</button></div>'+
      '<div class="cap-figures"><strong>'+money(s.plan.total)+'</strong><span>Spent <b>'+money(s.spent)+'</b></span></div>'+
      meter(s.spent,s.plan.total)+'<p class="'+(left<0?'negative':'')+'">'+(left<0?'Over Budget ':'Left to spend ')+
      '<b>'+money(Math.abs(left))+'</b></p></section><div class="section-head"><h2>Category Budgets</h2>'+
      '<span class="subtle">Limits apply to this month</span></div><div class="envelopes">'+cards+'</div>';
  }
  return {icon, esc, fmt, money, opts, periodName, periodRange, shortDate, rowList, overview, ledger, budget};
})();
