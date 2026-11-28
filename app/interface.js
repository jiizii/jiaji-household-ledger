"use strict";
(() => {
  const $ = selector => document.querySelector(selector);
  const pageNames = {overview:"Monthly Overview", ledger:"Transactions", budget:"Budgets"};
  const filter = {query:"",type:"all",cat:"all"};
  let toastTimer, activePage, opener;
  const modal = $("#editor");
  const {icon,esc,money,opts} = Views;
  document.querySelectorAll("[data-icon]").forEach(el => {el.innerHTML = icon(el.dataset.icon);});
  function notify(text) {
    $("#toast").textContent = text; $("#toast").classList.add("show");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>$("#toast").classList.remove("show"),2600);
  }
  const selectedPage = () => Object.hasOwn(pageNames,location.hash.slice(1)) ? location.hash.slice(1) : "overview";
  function render() {
    const page=selectedPage(), month=Ledger.state.month, s=Ledger.summary();
    if (activePage !== page) window.scrollTo(0,0);
    activePage=page;
    $("#title").textContent=pageNames[page];
    $("#month-label").textContent=Views.periodRange(month);
    $("#month-label").setAttribute("aria-label","Choose month. Current period: "+$("#month-label").textContent);
    document.title=pageNames[page]+" · Hearth · Family Ledger";
    if (Ledger.storageIssue) $("#storage-status").textContent=Ledger.storageIssue;
    document.querySelectorAll("[data-page]").forEach(a=>{
      if(a.dataset.page===page) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current");
    });
    $("#screen").innerHTML=Views[page](s,filter);
    if(page==="ledger"){ $("#type-filter").value=filter.type; setFilterCategories(); showFiltered(); }
    $("[data-action=prev]").disabled=month==="1000-01";
    $("[data-action=next]").disabled=month==="9999-12";
  }
  function setFilterCategories() {
    const cats=filter.type==="out"?Ledger.expenses:filter.type==="in"?Ledger.incomes:[...Ledger.expenses,...Ledger.incomes];
    if(!cats.includes(filter.cat)) filter.cat="all";
    $("#category-filter").innerHTML='<option value="all">All categories</option>'+opts(cats);
    $("#category-filter").value=filter.cat;
  }
  function showFiltered() {
    const q=filter.query.trim().toLocaleLowerCase();
    const summary=Ledger.summary();
    const rows=summary.rows.filter(r=>
      (filter.type==="all" || (filter.type==="in")===Ledger.isIncome(r.cat)) &&
      (filter.cat==="all" || r.cat===filter.cat) &&
      (r.note+" "+Ledger.categories[r.cat][0]).toLocaleLowerCase().includes(q));
    $("#result-count").textContent=rows.length+(rows.length===1?" entry":" entries"); $("#ledger-rows").innerHTML=Views.rowList(rows,false,summary);
  }
  function changeMonth(month) {
    if(!Ledger.validMonth(month)) return false;
    if(!Ledger.update(state=>{state.month=month;})){ notify("Couldn’t switch months. Check storage."); return false; }
    filter.type="all"; filter.cat="all"; filter.query=""; render(); return true;
  }
  function stepMonth(step) {
    const [year,month]=Ledger.state.month.split("-").map(Number);
    const date=new Date(year,month-1+step,1);
    changeMonth(date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0"));
  }
  function dialog(title, html) {
    if(!modal.open) opener=document.activeElement;
    $("#dialog-body").innerHTML='<div class="dialog-head"><h2 id="dialog-title">'+title+'</h2><button class="edit-icon" data-action="close" aria-label="Close">'+icon("close")+'</button></div>'+html;
    modal.querySelectorAll("input[required]").forEach(setValidationMessage);
    if(!modal.open) modal.showModal();
  }
  modal.addEventListener("close",()=>{ if(opener?.isConnected) opener.focus(); });
  // Browser validation bubbles can use the OS language even on an English page.
  function setValidationMessage(field){
    if(!(field instanceof HTMLInputElement)) return;
    field.setCustomValidity("");
    const issue=field.validity;
    if(issue.valid) return;
    let message="";
    if(field.type==="number"){
      if(issue.badInput || issue.valueMissing) message="Enter an amount.";
      else if(issue.rangeUnderflow) message="Enter at least ¥0.01.";
      else if(issue.rangeOverflow) message="Enter no more than ¥999,999,999.99.";
      else if(issue.stepMismatch) message="Use no more than two decimal places.";
    } else if(field.type==="date" || field.type==="month"){
      const unit=field.type==="date"?"date":"month";
      if(issue.rangeUnderflow || issue.rangeOverflow) message="Choose a "+unit+" between the years 1000 and 9999.";
      else message="Choose a valid "+unit+".";
    }
    field.setCustomValidity(message);
  }
  modal.addEventListener("input",e=>setValidationMessage(e.target));
  modal.addEventListener("invalid",e=>setValidationMessage(e.target),true);
  modal.addEventListener("click",e=>{if(e.target===modal){ const r=modal.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close(); }});
  const fieldAmount = 'type="number" min="0.01" max="999999999.99" step="0.01" inputmode="decimal" required';
  const actionButton = (action,text) => '<button type="button" class="secondary" data-action="'+action+'">'+text+'</button>';
  function entryForm(row) {
    const month=Ledger.state.month, now=new Date();
    const day=Math.min(now.getDate(),Ledger.daysIn(month));
    const income=!!row && Ledger.isIncome(row.cat);
    dialog(row?"Edit Entry":"Add Entry",'<form id="entry-form" data-id="'+esc(row?.id||"")+'"><fieldset class="segmented"><legend class="sr">Transaction type</legend><label><input type="radio" name="kind" value="out" '+(!income?'checked':'')+'>Expense</label><label><input type="radio" name="kind" value="in" '+(income?'checked':'')+'>Income</label></fieldset><label class="field">Amount (¥)<input id="entry-amount" '+fieldAmount+' value="'+(row?(row.cents/100).toFixed(2):'')+'"></label><div class="field-pair"><label class="field">Category<select id="entry-cat">'+opts(income?Ledger.incomes:Ledger.expenses)+'</select></label><label class="field">Date<input id="entry-date" required type="date" min="1000-01-01" max="9999-12-31" value="'+(row?.date||month+'-'+String(day).padStart(2,"0"))+'"></label></div><label class="field">Note <small>(optional)</small><input id="entry-note" type="text" maxlength="80" value="'+esc(row?.note||'')+'"></label><div class="dialog-actions">'+(row?'<button type="button" class="danger-link" data-action="delete" data-id="'+esc(row.id)+'">Delete entry</button>':'')+actionButton("close","Cancel")+'<button class="primary" type="submit">Save entry</button></div></form>');
    if(row) $("#entry-cat").value=row.cat;
    $("#entry-amount").focus();
  }
  function limitForm(cat) {
    const s=Ledger.summary(), name=cat==="total"?"monthly budget":Ledger.categories[cat][0]+" budget";
    dialog("Edit "+name,'<form id="limit-form" data-cat="'+cat+'"><p class="dialog-help">'+Views.periodName(Ledger.state.month)+' · Spent '+money(cat==="total"?s.spent:s.totals[cat])+'</p><label class="field">Spending limit (¥)<input id="limit-amount" '+fieldAmount+' value="'+(s.plan[cat]/100)+'"></label><p class="note">The monthly limit and category limits can be set independently.</p><div class="dialog-actions">'+actionButton("close","Cancel")+'<button class="primary" type="submit">Save budget</button></div></form>');
    $("#limit-amount").select();
  }
  function monthForm() {
    dialog("Choose a Month",'<form id="month-form"><label class="field">Month<input id="new-month" required type="month" min="1000-01" max="9999-12" value="'+Ledger.state.month+'"></label><div class="dialog-actions">'+actionButton("close","Cancel")+'<button class="primary" type="submit">View month</button></div></form>');
  }
  function askDelete(row) {
    dialog("Delete this entry?",'<p class="dialog-help">'+esc(row.note||Ledger.categories[row.cat][0])+' · '+money(row.cents)+'<br>'+Views.shortDate(row.date)+', '+row.date.slice(0,4)+'. Deleting this entry will update your monthly totals.</p><div class="dialog-actions"><button type="button" class="secondary" data-action="edit" data-id="'+esc(row.id)+'">Back to editing</button><button type="button" class="danger" data-action="confirm-delete" data-id="'+esc(row.id)+'">Confirm deletion</button></div>');
  }
  function saved(ok,text) {
    if(!ok){notify("Couldn’t save. Check browser storage.");return;}
    modal.close(); render(); notify(text);
  }
  document.addEventListener("click",event=>{
    const btn=event.target.closest("[data-action]"); if(!btn) return;
    const {action,id,cat}=btn.dataset, existing=id&&Ledger.state.rows.find(r=>r.id===id);
    switch(action) {
      case "prev": stepMonth(-1); break;
      case "next": stepMonth(1); break;
      case "month": monthForm(); break;
      case "add": entryForm(); break;
      case "edit": if(existing) entryForm(existing); break;
      case "limit": limitForm(cat); break;
      case "close": modal.close(); break;
      case "delete": if(existing) askDelete(existing); break;
      case "confirm-delete": saved(Ledger.update(s=>{s.rows=s.rows.filter(r=>r.id!==id);}),"Entry deleted."); break;
    }
  });
  document.addEventListener("input",e=>{ if(e.target.id==="search"){filter.query=e.target.value;showFiltered();} });
  document.addEventListener("change",e=>{
    if(e.target.name==="kind") $("#entry-cat").innerHTML=opts(e.target.value==="in"?Ledger.incomes:Ledger.expenses);
    if(e.target.id==="type-filter"){filter.type=e.target.value;setFilterCategories();showFiltered();}
    if(e.target.id==="category-filter"){filter.cat=e.target.value;showFiltered();}
  });
  document.addEventListener("submit",e=>{
    e.preventDefault(); const form=e.target;
    if(!form.reportValidity()) return;
    if(form.id==="month-form"){ if(changeMonth($("#new-month").value)) modal.close(); return; }
    if(form.id==="limit-form"){
      const cat=form.dataset.cat, cents=Math.round(Number($("#limit-amount").value)*100), month=Ledger.state.month;
      if(!Ledger.amountOK(cents)) return;
      const defaults=Ledger.summary().plan;
      saved(Ledger.update(s=>{s.plans[month]={...(s.plans[month]||defaults),[cat]:cents};}),"Budget updated."); return;
    }
    if(form.id==="entry-form"){
      const id=form.dataset.id, date=$("#entry-date").value, cents=Math.round(Number($("#entry-amount").value)*100);
      if(!Ledger.validDate(date)||!Ledger.amountOK(cents)) return;
      const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)), byte=>byte.toString(16).padStart(2,"0")).join("");
      const row={id:id||newId(),date,cat:$("#entry-cat").value,cents,note:$("#entry-note").value.trim()};
      const ok=Ledger.update(s=>{
        if(id){ const i=s.rows.findIndex(r=>r.id===id); if(i<0) throw Error("removed"); s.rows[i]=row; }
        else s.rows.push(row);
        s.month=date.slice(0,7);
      });
      if(ok){filter.type="all";filter.cat="all";filter.query="";}
      saved(ok,"Entry saved.");
    }
  });
  window.addEventListener("hashchange",render);
  window.addEventListener("storage",()=>{Ledger.refresh();if(!modal.open) render();});
  render();
})();
