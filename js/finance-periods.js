'use strict';

const BUD_PERIOD_FREQUENCIES=[['weekly','Weekly'],['fortnightly','Fortnightly'],['monthly','Monthly'],['semimonthly','Twice monthly'],['custom','Custom dates']];
const DAILY_UPDATE_VERSION=3;
let budPeriodOffset=0, budPeriodSelected='', budLegacyOpen=false;
function budDateValid(value){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return false;
  const d=new Date(value+'T12:00:00Z');
  return !isNaN(d)&&d.toISOString().slice(0,10)===value;
}
function budDateAdd(value,n){
  const d=new Date(value+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);
}
function budDateDays(a,b){return Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/864e5);}
function budDateMonth(anchor,n){
  const d=new Date(anchor+'T12:00:00Z'),day=d.getUTCDate();
  d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);
  const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
  d.setUTCDate(Math.min(day,last));return d.toISOString().slice(0,10);
}
function budPeriodRange(config,today,offset){
  if(!config||!budDateValid(config.anchor)||!budDateValid(today))return null;
  const anchor=config.anchor,shift=Number(offset)||0;
  let start,end;
  if(config.frequency==='semimonthly'){
    const first=Number(anchor.slice(8)),second=Number(config.secondDay);
    if(!Number.isInteger(second)||second<1||second>31||second===first)return null;
    const base=today.slice(0,7)+'-01',dates=new Set();
    for(let n=-2-Math.abs(shift);n<=2+Math.abs(shift);n++){
      const month=budDateMonth(base,n),last=Number(budDateAdd(budDateMonth(month,1),-1).slice(8));
      [first,second].forEach(day=>dates.add(month.slice(0,8)+String(Math.min(day,last)).padStart(2,'0')));
    }
    const ordered=[...dates].sort(),i=ordered.findLastIndex(d=>d<=today)+shift;
    start=ordered[i];end=ordered[i+1]&&budDateAdd(ordered[i+1],-1);
    if(!start||!end)return null;
  }else if(config.frequency==='monthly'){
    const a=new Date(anchor+'T12:00:00Z'),d=new Date(today+'T12:00:00Z');
    let n=(d.getUTCFullYear()-a.getUTCFullYear())*12+d.getUTCMonth()-a.getUTCMonth();
    if(budDateMonth(anchor,n)>today)n--;
    n+=shift;start=budDateMonth(anchor,n);end=budDateAdd(budDateMonth(anchor,n+1),-1);
  }else{
    const days=config.frequency==='weekly'?7:config.frequency==='fortnightly'?14:
      config.frequency==='custom'&&budDateValid(config.end)?budDateDays(anchor,config.end)+1:0;
    if(days<1||days>366)return null;
    // Custom dates are an explicit range; navigation moves by its chosen length.
    const n=(config.frequency==='custom'?0:Math.floor(budDateDays(anchor,today)/days))+shift;
    start=budDateAdd(anchor,n*days);end=budDateAdd(start,days-1);
  }
  return {id:start+'_'+end,start,end,days:budDateDays(start,end)+1};
}
function budTransitionRange(start,end){
  return budDateValid(start)&&budDateValid(end)&&end>=start?{id:start+'_'+end,start,end,days:budDateDays(start,end)+1}:null;
}
function budPeriodConfigAt(store,date){
  const t=budPeriodSchedules(store).filter(t=>t.effectiveFrom<=date).at(-1);
  return t?.config||store?.config;
}
function budPeriodSchedules(store){
  return [...(Array.isArray(store?.history)?store.history:[]),store?.transition]
    .filter(t=>t&&budDateValid(t.effectiveFrom)&&t.config).sort((a,b)=>a.effectiveFrom.localeCompare(b.effectiveFrom));
}
function budPeriodCloseRange(store,range,date){
  if(!range)return null;
  const next=budPeriodSchedules(store).find(t=>t.effectiveFrom>date),savedEnd=store?.periods?.[range.id]?.closedEnd;
  let end=budDateValid(savedEnd)&&savedEnd>=range.start&&savedEnd<range.end?savedEnd:range.end;
  if(next&&range.start<next.effectiveFrom&&end>=next.effectiveFrom)end=budDateAdd(next.effectiveFrom,-1);
  // Retain the original plan/rollover key when its final days belong to a newer schedule.
  return end<range.end?{...range,end,days:budDateDays(range.start,end)+1}:range;
}
function budPeriodRangeAt(store,date){
  const t=budPeriodSchedules(store).filter(t=>t.effectiveFrom<=date).at(-1);
  const special=t?.special&&budTransitionRange(t.special.start,t.special.end);
  const range=special&&date>=special.start&&date<=special.end?special:budPeriodRange(t?.config||store?.config,date,0);
  return budPeriodCloseRange(store,range,date);
}
function budPeriodAdjacent(store,range,direction){
  const target=direction>0?budDateAdd(range.end,1):budDateAdd(range.start,-1);
  const next=budPeriodRangeAt(store,target),config=budPeriodConfigAt(store,target);
  if(config?.frequency==='custom'&&next&&(target<next.start||target>next.end)){
    const full=budPeriodRange(config,target,0);
    return budPeriodCloseRange(store,budPeriodRange(config,target,Math.floor(budDateDays(config.anchor,target)/full.days)),target);
  }
  return next;
}
function budPeriodRangeForStore(store,date,offset=0){
  let range=budPeriodRangeAt(store,date);if(!range)return null;
  const steps=Math.abs(Number(offset)||0),direction=Number(offset)<0?-1:1;
  for(let i=0;i<steps;i++){
    const next=budPeriodAdjacent(store,range,direction);
    if(!next||next.id===range.id)return null;range=next;
  }
  return range;
}
function budPeriodFirstOnOrAfter(config,date){
  let range=budPeriodRange(config,date,0),offset=0;
  while(range&&range.start<date&&offset<400)range=budPeriodRange(config,date,++offset);
  return range&&range.start>=date?range:null;
}
function budCyclesLoad(){
  const v=lsLoad('daily_budget_cycles',null);
  const store=v&&typeof v==='object'&&!Array.isArray(v)?{config:v.config||null,periods:v.periods||{},...(Array.isArray(v.history)?{history:v.history}:{}),...(v.transition&&typeof v.transition==='object'?{transition:v.transition}:{})}:{config:null,periods:{}};
  if(store.config?.sourceId&&!store.transition&&!store.history?.length){
    const source=activeCats(loadIncCats()).find(c=>c.id===store.config.sourceId),follow=source&&budIncomePeriodConfig(source);
    if(follow)store.config={...store.config,...follow};
  }
  return store;
}
function budCyclesSave(v){return lsSave('daily_budget_cycles',v,'budgetCycles');}
function budPeriodScheduleSignature(store){return JSON.stringify([store.config,store.transition||null,store.history||[]]);}
function budPeriodActive(){return !!budPeriodCurrent();}
function budPeriodCurrent(){return budPeriodRangeForStore(budCyclesLoad(),getLocalDate(),0);}
function budPeriodViewed(){
  const s=budCyclesLoad(),saved=s.periods[budPeriodSelected];
  const savedEnd=saved?.closedEnd||saved?.end;
  return saved&&budDateValid(saved.start)&&budDateValid(savedEnd)&&savedEnd>=saved.start
    ?{id:budPeriodSelected,start:saved.start,end:savedEnd,days:budDateDays(saved.start,savedEnd)+1}
    :budPeriodRangeForStore(s,getLocalDate(),budPeriodOffset);
}
function budPeriodLabel(p){
  if(!p)return '';
  const label=budRangeLabel(localMidnight(p.start),localMidnight(p.end));
  const a=p.start.slice(0,4),b=p.end.slice(0,4);
  return label+(a!==b?' · '+a+'–'+b:a!==getLocalDate().slice(0,4)?' · '+a:'');
}
function budMoneyRound(n){return Math.round((Number(n)||0)*100)/100;}
function budPeriodCompute(range,record,events,expenses,periods,legacy){
  const r=record||{},within=x=>x&&budDateValid(x.date)&&x.date>=range.start&&x.date<=range.end&&!x.deletedAt;
  const today=typeof getLocalDate==='function'?getLocalDate():range.end;
  const rows=(events||[]).filter(within),purchases=[];
  let carrySpent=0,partialCarry=false;
  for(const expense of expenses||[]){
    if(!expense||expense.deletedAt||!budDateValid(expense.date))continue;
    if(typeof txnIsCarryRecord==='function'&&txnIsCarryRecord(expense)){
      const start=budDateValid(expense.carryWeek)?expense.carryWeek:txnWeekOf(expense.date),end=budDateAdd(start,6);
      if(start>=range.start&&end<=range.end)carrySpent+=Number(expense.amount)||0;
      else if(start<=range.end&&end>=range.start&&Number(expense.amount))partialCarry=true;
    }else if(within(expense))purchases.push(expense);
  }
  const sum=items=>budMoneyRound(items.reduce((a,x)=>a+(Number(x.amount)||0),0));
  const income=sum(rows.filter(x=>x.kind==='income'&&x.date<=today))+(legacy?.income||0);
  const savingsRecorded=sum(rows.filter(x=>x.kind==='savings'));
  const payments=rows.filter(x=>x.kind==='bill_payment');
  const paidBy={};payments.forEach(x=>{paidBy[x.fixCatId]=(paidBy[x.fixCatId]||0)+(Number(x.amount)||0);});
  const reserved=Object.entries(r.reserves||{}).reduce((a,[id,n])=>a+Math.max(0,(Number(n)||0)-(paidBy[id]||0)),0);
  const incoming=Object.values(periods||{}).reduce((a,p)=>a+(p.rollover?.to===range.id&&p.rollover.destination==='budget'?(Number(p.rollover.amount)||0):0),0);
  const outgoing=Number(r.rollover?.amount)||0;
  const undatedSpent=budMoneyRound(carrySpent+(legacy?.spent||0));
  const spent=sum(purchases)+undatedSpent,billPaid=sum(payments),opening=Number(r.opening)||0,savings=Number(r.savings)||0;
  // A savings target reserves money before it is moved. A dated savings record confirms the
  // move. Use whichever is higher so recording progress towards a target never deducts it twice.
  const savingsCommitted=Math.max(savings,savingsRecorded),savingsRemaining=Math.max(0,budMoneyRound(savings-savingsRecorded));
  const funded=income+opening+incoming;
  const known=budMoneyRound(funded-spent-billPaid-reserved-savingsCommitted-outgoing);
  const incomplete=!!legacy?.incomplete||partialCarry,allocationReview=!!legacy?.allocationReview&&!r.fundingConfirmed&&!r.allocationsReviewed;
  return {range,record:r,rows,purchases,income:budMoneyRound(income),spent:budMoneyRound(spent),billPaid,
    reserved:budMoneyRound(reserved),opening,savings,savingsRecorded,savingsCommitted,savingsRemaining,incoming:budMoneyRound(incoming),outgoing,
    funded:budMoneyRound(funded),known,available:incomplete||allocationReview||(!funded&&!r.fundingConfirmed)?null:known,incomplete,allocationReview,
    legacyIncome:legacy?.income||0,legacySpent:undatedSpent};
}
function budPeriodLegacy(range,weeks,{spendingOnly=false}={}){
  let income=0,spent=0,incomplete=false,allocationReview=false;
  Object.entries(weeks||budgetData||{}).forEach(([start,w])=>{
    if(!budDateValid(start))return;
    const end=budDateAdd(start,6);if(end<range.start||start>range.end)return;
    if(Number(w.sav_amount)>0||Object.values(w.fixRates||{}).some(n=>Number(n)>0)||Object.keys(w).some(k=>k.startsWith('fix_')&&Number(w[k])>0))allocationReview=true;
    const datedIncome=ledgerOf('income').filter(x=>x.date>=start&&x.date<=end).reduce((s,x)=>s+(Number(x.amount)||0),0);
    const datedSpend=txnData.filter(x=>x.date>=start&&x.date<=end).reduce((s,x)=>s+(Number(x.amount)||0),0);
    const oldIncome=Math.max(0,weekIncome(w)-datedIncome),oldSpend=Math.max(0,weekVarTotal(w,start)-datedSpend);
    if(start>=range.start&&end<=range.end){income+=oldIncome;spent+=oldSpend;}
    else if(oldSpend>.005||(!spendingOnly&&oldIncome>.005))incomplete=true;
    // Fixed totals may be weekly accruals, not dated payments: retain them in weekly history.
  });
  return {income:budMoneyRound(income),spent:budMoneyRound(spent),incomplete,...(allocationReview?{allocationReview:true}:{})};
}
function budPeriodMoney(range,weekOverride){
  const p=range||budPeriodCurrent();if(!p)return null;
  const store=budCyclesLoad(),legacy=budPeriodLegacy(p,weekOverride?{...budgetData,[p.start]:weekOverride}:null),record=budPeriodInheritedPlan(p,store.periods[p.id],weekOverride);
  if(record.inheritedWeeklyPlan)legacy.allocationReview=false;
  return budPeriodCompute(p,record,ledgerData,txnData,store.periods,legacy);
}
// A new payday-aligned period must not make the existing fixed plan appear to vanish. Build a
// read-only suggestion from the canonical weekly accrual for every active fixed expense,
// prorated to this period's length. Due dates belong to Outlook's cash-flow schedule; using
// them here would turn ordinary recurring allowances into rows of zero between bill dates.
// Nothing is written until the user reviews or edits the suggestion.
function budPeriodSuggestedReserves(p){
  const reserves={};
  if(!p||!(p.days>0))return reserves;
  activeCats(loadFixCats()).forEach(c=>{
    const weekly=typeof budRecurringWeeklyAt==='function'?budRecurringWeeklyAt(c,p.end):
      typeof catChargeableBudget==='function'?catChargeableBudget(c):0;
    reserves[c.id]=budMoneyRound(weekly*p.days/7);
  });
  return reserves;
}
// v415 could save a reviewed-looking period whose every fixed allowance was zero because the
// suggestion followed due dates rather than accruals. Fixed allowances are now automatic, so an
// all-zero snapshot cannot override active recurring amounts; users who no longer owe a bill
// archive or change it in Recurring bills instead.
function budPeriodZeroPlan(p,saved){
  if(!saved)return false;
  if(!Object.prototype.hasOwnProperty.call(saved,'reserves'))return false;
  if(typeof activeCats!=='function'||typeof loadFixCats!=='function'||typeof catChargeableBudget!=='function')return false;
  const suggested=budPeriodSuggestedReserves(p),ids=Object.keys(suggested).filter(id=>Number(suggested[id])>0);
  return !!ids.length&&ids.every(id=>!(Number(saved.reserves?.[id])>0));
}
function budPeriodZeroConfirmed(p,reserves){
  const expected=budPeriodSuggestedReserves(p),ids=Object.keys(expected).filter(id=>Number(expected[id])>0);
  return !!ids.length&&ids.every(id=>!(Number(reserves?.[id])>0));
}
// An exact saved week already defines its allocations. Reading it must neither seed a
// second plan nor force the user to confirm the same numbers again.
function budPeriodInheritedPlan(p,saved,basis){
  if(saved&&(saved.fundingConfirmed||saved.allocationsReviewed||Object.prototype.hasOwnProperty.call(saved,'reserves'))){
    // Old transition records could contain an all-zero fixed plan. That was never a meaningful
    // user choice: fixed allowances are calculated from recurring expenses. Repair the read-only
    // snapshot immediately, without rewriting the saved history merely by opening the page.
    if(budPeriodZeroPlan(p,saved)){
      const reserves={...saved.reserves};
      for(const [id,amount] of Object.entries(budPeriodSuggestedReserves(p))){
        if(reserves[id]==null||Number(reserves[id])===0)reserves[id]=amount;
      }
      return {...saved,reserves,automaticFixedRepair:true};
    }
    if(!saved.reserves||typeof budRepricedReserve!=='function')return saved;
    // A period's end date stays fixed after rollover. An edit to the billed price can
    // refresh its old automatic allowance without affecting any earlier period.
    const inheritedWeek=saved.inheritedWeeklyPlan&&(basis||budgetData[p.start]);
    let reserves;
    for(const c of loadFixCats()){
      if(!Object.hasOwn(saved.reserves,c.id))continue;
      const original=saved.reserves[c.id],explicit=inheritedWeek?.['fix_'+c.id];
      if(original==null||original===''||!Number.isFinite(Number(original)))continue;
      if(explicit!=null&&explicit!==''&&Number(explicit)===Number(original))continue;
      const amount=budRepricedReserve(c,original,p.end,p.days);
      if(amount!==Number(original)){
        if(!reserves)reserves={...saved.reserves};
        reserves[c.id]=amount;
      }
    }
    return reserves?{...saved,reserves}:saved;
  }
  if(p.days!==7||localMidnight(p.start).getDay()!==1){
    return {...(saved||{}),reserves:budPeriodSuggestedReserves(p),provisionalFixedPlan:true};
  }
  if(typeof weekFixedTotal!=='function')return saved||{};
  const w=basis||budgetData[p.start]||{},reserves={};
  const ids=new Set(loadFixCats().map(c=>c.id));
  Object.keys(w.fixRates||{}).forEach(id=>ids.add(id));
  Object.keys(w).filter(k=>k.startsWith('fix_')).forEach(k=>ids.add(k.slice(4)));
  ids.forEach(id=>{reserves[id]=weekFixedContribution(w,id,p.start);});
  const remainder=budMoneyRound(weekFixedTotal(w,p.start)-Object.values(reserves).reduce((s,n)=>s+n,0));
  if(remainder>0)reserves.__unitemised=remainder;
  return {...(saved||{}),reserves,savings:weekSavedAmt(w),goal:getWeekVarGoal(w),inheritedWeeklyPlan:true};
}
function budPeriodNavigate(n){budPeriodSelected='';budPeriodOffset=n===0?0:budPeriodOffset+n;renderBudgetTab();}
function budPeriodRefresh(){
  if(typeof acctLinkRefresh==='function')acctLinkRefresh();
  if(S.view==='budget')renderBudgetTab();
  if(S.view==='home')renderHome();
  if(S.view==='stats')refreshStatsForData(['finance','overview','review']);
}
// Use the same header, scrollable fields and fixed actions for an explicit-save editor.
// Callers supply escaped field markup and own validation, saving and return focus.
function dailyFormDialogLayout(dialog,titleId,title,fields,submitLabel='Save'){
  dialog.classList.add('bp-dialog');
  dialog.setAttribute('aria-labelledby',titleId);
  dialog.innerHTML='<form><div class="bp-dialog-head"><h2 id="'+escAttr(titleId)+'">'+escText(title)+'</h2>'+
    '<button type="button" data-dialog-close aria-label="Close">×</button></div>'+
    '<div class="bp-dialog-content">'+fields+'</div><div class="bp-actions">'+
    '<button type="button" class="stg-btn" data-dialog-close>Cancel</button>'+
    '<button type="submit" class="stg-btn primary">'+escText(submitLabel)+'</button></div></form>';
  for(const button of dialog.querySelectorAll('[data-dialog-close]'))button.onclick=()=>dialog.close();
  return dialog.querySelector('form');
}
function budPeriodDialog(title,html){
  let d=document.getElementById('bud-period-dialog');
  if(!d){d=document.createElement('dialog');d.id='bud-period-dialog';document.body.appendChild(d);}
  dailyFormDialogLayout(d,'bp-dialog-title',title,html+'<p id="bp-error" role="alert"></p>').id='bp-form';
  if(!d.open)d.showModal();return d;
}
function budPeriodError(message){document.getElementById('bp-error').textContent=message;}
// A native calendar opens on its input value. Show an equivalent upcoming
// occurrence while retaining the saved anchor if its cadence is unchanged.
function budSchedulePickerDate(anchor,frequency,today){
  if(!budDateValid(anchor)||anchor>=today)return anchor;
  if(frequency==='weekly'||frequency==='fortnightly'){
    const period=budPeriodRange({anchor,frequency},today,0);
    return period.start===today?today:budDateAdd(period.end,1);
  }
  if(frequency==='monthly'||frequency==='semimonthly'){
    // Keep the designated day (including a 29th–31st), not a shorter month's
    // fallback or, for twice-monthly pay, the separately editable second day.
    for(let offset=0;offset<=2;offset++){
      const month=budDateMonth(today.slice(0,7)+'-01',offset);
      const candidate=month.slice(0,8)+anchor.slice(8);
      if(candidate>=today&&budDateValid(candidate))return candidate;
    }
  }
  return anchor;
}
function budScheduleDateCaption(value){
  if(!budDateValid(value))return '';
  return new Date(value+'T12:00:00Z').toLocaleDateString('en-AU',{
    weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'
  });
}
function budScheduleDateInput(input){
  const caption=document.getElementById(input.getAttribute('aria-describedby'));
  if(caption)caption.textContent=budScheduleDateCaption(input.value);
}
function budIncomeMode(c){return c.payMode||((Number(c.payAmount)>0&&!getHourlyRate(c.id))?'fixed':'variable');}
function budIncomePeriodConfig(c){
  const frequency=incomePayCycle(c);
  if(!budDateValid(c.payDate)||!['weekly','fortnightly','monthly','semimonthly'].includes(frequency))return null;
  const config={frequency,anchor:c.payDate,secondDay:c.paySecondDay||'',sourceId:c.id};
  return budPeriodRange(config,getLocalDate(),0)?config:null;
}
function budIncomeManage(){
  const cats=activeCats(loadIncCats());
  const d=budPeriodDialog('Income & paydays','<p class="bp-note">Set up your usual pay here. Record it in Budget when the money arrives.</p>'+
    cats.map(c=>{const next=incomeNextPay(c);return '<div class="bp-row"><span>'+escText(catLabel(c))+'<small>'+
      (budIncomeMode(c)==='fixed'&&Number(c.payAmount)>0?fmtMoneyExact(c.payAmount)+' · ':'Amount varies · ')+
      escText(INC_PAY_CYCLES.find(x=>x.id===incomePayCycle(c))?.label||'No schedule')+
      (next?' · Next '+escText(fmtDate(dateStr(next))):'')+'</small></span><button type="button" class="stg-btn" data-source="'+escAttr(c.id)+'" onclick="budIncomeEdit(this.dataset.source)">Edit</button></div>';}).join('')+
    (!cats.length?'<p>No income sources yet. Add your wage, salary or another source of income.</p>':'')+
    '<button type="button" class="add-cat-btn" onclick="budIncomeEdit()">+ Add income source</button>'+
    (loadIncCats().some(catIsArchived)?'<details><summary>Archived sources</summary>'+loadIncCats().filter(catIsArchived).map(c=>'<div class="bp-row"><span>'+escText(catLabel(c))+'</span><button class="stg-btn" type="button" data-source="'+escAttr(c.id)+'" onclick="budIncomeArchive(this.dataset.source,false)">Restore</button></div>').join('')+'</details>':''));
  d.querySelector('.bp-actions').innerHTML='<button type="button" class="stg-btn" onclick="document.getElementById(\'bud-period-dialog\').close()">Done</button>';
}
function budIncomeEdit(id){
  const cats=loadIncCats(),c=cats.find(x=>x.id===id)||{id:genCatId('inc'),name:'',payCycle:'fortnightly',payMode:'fixed'};
  const baseline=JSON.stringify(cats),owner=budPlanOwner(),today=getLocalDate(),store=budCyclesLoad(),intendedConfig=store.transition?.config||budPeriodConfigAt(store,today),cycleBaseline=budPeriodScheduleSignature(store),savedRate=getHourlyRate(c.id);
  const date=budSchedulePickerDate(c.payDate,incomePayCycle(c),getLocalDate())||(incomeNextPay(c)?dateStr(incomeNextPay(c)):'');
  const d=budPeriodDialog(id?'Edit income source':'Add income source',
    '<label>Source name<input name="name" maxlength="80" required placeholder="e.g. My salary" value="'+escAttr(c.name)+'"></label>'+
    '<label>Payment amount<select name="mode" onchange="budIncomeFields()"><option value="fixed"'+(budIncomeMode(c)==='fixed'?' selected':'')+'>Same amount each payday</option><option value="variable"'+(budIncomeMode(c)==='variable'?' selected':'')+'>Amount varies</option></select></label>'+
    '<label id="bi-fixed">Usual take-home pay<input name="amount" type="number" inputmode="decimal" min="0.01" step="0.01" value="'+(Number(c.payAmount)>0?Number(c.payAmount):'')+'" placeholder="0.00"><small>Prefilled when you record a payment. You can change it before saving.</small></label>'+
    '<label>How often are you paid?<select name="cycle" onchange="budIncomeFields()">'+INC_PAY_CYCLES.map(x=>'<option value="'+x.id+'"'+(x.id===incomePayCycle(c)?' selected':'')+'>'+x.label+'</option>').join('')+'</select></label>'+
    '<label id="bi-date">A payday in your schedule<input name="payDate" type="date" value="'+escAttr(date)+'" aria-describedby="bi-payday-caption" oninput="budScheduleDateInput(this)"><small id="bi-payday-caption">'+escText(budScheduleDateCaption(date))+'</small></label>'+
    '<label id="bi-second">Second payday of the month<input name="secondDay" type="number" min="1" max="31" value="'+(Number(c.paySecondDay)||'')+'"><small>For example, the 15th and the last day (31).</small></label>'+
    '<details id="bi-variable"><summary>Optional hourly estimate</summary><label>Hourly rate<input name="rate" type="number" inputmode="decimal" min="0" step="0.01" value="'+(getHourlyRate(c.id)||'')+'"><small>Hours × rate is only an estimate. Check the actual take-home amount when recording pay.</small></label></details>'+
    '<label class="bi-follow"><input name="follow" type="checkbox"'+(!intendedConfig||intendedConfig.sourceId===c.id?' checked':'')+'> <span>Follow this payday for my budget<small>A changed payday starts safely after the current budget ends. Other income can keep its own schedule.</small></span></label>');
  budIncomeFields();
  d.querySelector('.bp-actions button[type="submit"]').textContent='Save income source';
  if(id){
    const archive=document.createElement('button');archive.type='button';archive.className='bud-edit-btn';archive.textContent='Archive source';
    archive.onclick=()=>budIncomeArchive(id,true);d.querySelector('.bp-dialog-content').append(archive);
  }
  document.getElementById('bp-form').onsubmit=e=>{
    e.preventDefault();
    const latest=budCyclesLoad();
    if(budPlanOwner()!==owner||getLocalDate()!==today||JSON.stringify(loadIncCats())!==baseline||budPeriodScheduleSignature(latest)!==cycleBaseline||getHourlyRate(c.id)!==savedRate){budPeriodError('Income settings changed elsewhere. Close and reopen this form to use the latest settings.');return;}
    const f=new FormData(e.target),mode=f.get('mode'),cycle=f.get('cycle'),amount=Number(f.get('amount'));
    if(!String(f.get('name')).trim()||(mode==='fixed'&&!(Number.isFinite(amount)&&amount>0))){budPeriodError('Enter a name and a positive take-home amount for fixed pay.');return;}
    const payDate=c.payDate&&cycle===incomePayCycle(c)&&f.get('payDate')===date?c.payDate:f.get('payDate');
    const next={...c,name:String(f.get('name')).trim(),payMode:mode,payCycle:cycle,payDate,paySecondDay:f.get('secondDay')};
    next.payAmount=mode==='fixed'?budMoneyRound(amount):'';
    if(cycle!=='irregular'&&!budDateValid(next.payDate)){budPeriodError('Choose a payday to anchor this schedule.');return;}
    const config=budIncomePeriodConfig(next),follow=f.has('follow');
    if(cycle==='semimonthly'&&!config){budPeriodError('Choose two different calendar days for twice-monthly pay.');return;}
    if(follow&&!config){budPeriodError('A regular payday is needed to follow this income. Untick Follow this payday to keep your current budget dates.');return;}
    const previous=budPeriodRangeForStore(budPeriodSetupStore(latest),getLocalDate(),0);
    let nextStore=null;
    const alreadyLinked=intendedConfig?.sourceId===c.id;
    const paydayChanged=incomePayCycle(c)!==cycle||c.payDate!==payDate||
      (cycle==='semimonthly'&&Number(c.paySecondDay)!==Number(next.paySecondDay));
    if(follow?(!alreadyLinked||paydayChanged):alreadyLinked){
      nextStore={...latest,periods:{...latest.periods}};
      if(follow&&previous){
        const plan=budPeriodTransitionPlan(latest,config,getLocalDate(),'next');
        if(!plan){budPeriodError('This payday cannot form a safe next budget period. Check the date and try again.');return;}
        nextStore=budPeriodApplyTransition(nextStore,plan,'retarget');
      }else if(follow){nextStore.config=config;delete nextStore.transition;}
      else{
        const {sourceId,...manual}=intendedConfig;
        if(nextStore.transition)nextStore.transition={...nextStore.transition,config:manual};
        else{
          const active=budPeriodSchedules(nextStore).filter(t=>t.effectiveFrom<=today).at(-1);
          if(active)nextStore.history=nextStore.history.map(t=>t===active?{...t,config:manual}:t);
          else nextStore.config=manual;
        }
      }
    }
    const previousDefaults=mode==='variable'?budDefaults:null;
    try{
      dailyAtomicLocalChange(()=>{
        if(saveIncCats(id?cats.map(x=>x.id===id?next:x):[...cats,next])===false)throw Error('source');
        if(nextStore&&budCyclesSave(nextStore)===false)throw Error('schedule');
        if(mode==='variable'){
          budDefaults={...previousDefaults,hourlyRates:{...previousDefaults.hourlyRates}};
          setHourlyRate(c.id,f.get('rate'));localStorage.setItem('daily_budget_defaults',JSON.stringify(budDefaults));syncBudDefaultsToFirebase();
        }
      });
    }catch(error){
      if(previousDefaults)budDefaults=previousDefaults;
      budPeriodError('Could not save these income settings on this device. Your choices are still here.');return;
    }
    if(nextStore){budPeriodOffset=0;budPeriodSelected='';}
    renderBudgetConfig();budPeriodRefresh();budIncomeManage();showToast('Income source saved');
  };
}
function budIncomeArchive(id,on){
  const store=budCyclesLoad();
  if(on){let changed=false;if(store.config?.sourceId===id){delete store.config.sourceId;changed=true;}if(store.transition?.config?.sourceId===id){delete store.transition.config.sourceId;changed=true;}if(changed)budCyclesSave(store);}
  catArchive('inc',id,on);budPeriodRefresh();budIncomeManage();
}
function budIncomeFields(){
  const f=document.getElementById('bp-form'),fixed=f.elements.mode.value==='fixed',cycle=f.elements.cycle.value;
  document.getElementById('bi-fixed').hidden=!fixed;f.elements.amount.disabled=!fixed;f.elements.amount.required=fixed;
  document.getElementById('bi-variable').hidden=fixed;f.elements.rate.disabled=fixed;
  document.getElementById('bi-date').hidden=cycle==='irregular';f.elements.payDate.required=cycle!=='irregular';
  document.getElementById('bi-second').hidden=cycle!=='semimonthly';f.elements.secondDay.disabled=cycle!=='semimonthly';f.elements.secondDay.required=cycle==='semimonthly';
  f.elements.follow.disabled=cycle==='irregular';if(cycle==='irregular')f.elements.follow.checked=false;
}
function budIncomeSection(range,weekly){
  const events=ledgerOf('income').filter(x=>x.date>=range.start&&x.date<=range.end);
  const cats=loadIncCats().filter(c=>!catIsArchived(c)||Number(weekly?.['inc_'+c.id])||events.some(x=>x.streamId===c.id));
  return '<div class="bi-caption">Received '+(weekly?'this week':'in this period')+'</div>'+
    cats.map(c=>{
      const rows=events.filter(x=>x.streamId===c.id),received=weekly?Number(weekly['inc_'+c.id]||0):rows.reduce((s,x)=>s+Number(x.amount||0),0),next=catIsArchived(c)?null:incomeNextPay(c);
      return '<div class="bi-source"><div class="bp-row"><span>'+escText(catLabel(c))+'<small>'+
        (next?'Next expected '+escText(fmtDate(dateStr(next)))+(budIncomeMode(c)==='fixed'&&Number(c.payAmount)>0?' · '+fmtMoneyExact(c.payAmount):''):'No payday scheduled')+'</small></span><strong>'+fmtMoneyExact(received)+'</strong></div>'+
        rows.map(x=>'<button class="bud-edit-btn" data-entry-id="'+escAttr(x.id)+'" onclick="budPeriodEdit(this.dataset.entryId)">'+escText(fmtDate(x.date))+' · '+fmtMoneyExact(x.amount)+'</button>').join('')+'</div>';
    }).join('')+(!cats.length?'<p class="bp-note">Add your income source to set up paydays and quickly record your pay.</p>':'')+
    (weekly&&weekIncome(weekly)-events.reduce((s,x)=>s+Number(x.amount||0),0)>.005?'<button class="bud-edit-btn" onclick="budLegacyOpen=true;renderBudgetTab()">Review older weekly totals</button>':'')+
    '<div class="bi-actions">'+(cats.length?'<button class="stg-btn primary" onclick="budPeriodRecord(\'income\')">Record income</button>':'')+'<button class="bud-edit-btn" onclick="budIncomeManage()">'+(cats.length?'Income & paydays':'+ Set up income')+'</button></div>';
}
let budMoneyView='income';
function budSetMoneyView(view){
  if(!['income','savings'].includes(view))return;
  budMoneyView=view;budMoneyViewApply();
}
function budMoneyViewApply(){
  const period=document.getElementById('bud-plan-card')?.classList.contains('is-period-recording');
  ['income','savings'].forEach(view=>{
    const active=view===budMoneyView,tab=document.getElementById('bud-money-'+view+'-tab'),panel=document.getElementById('bud-money-'+view);
    if(tab){tab.classList.toggle('on',active);tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;}
    if(panel)panel.hidden=!active;
  });
  // Savings stays in the DOM even on Income: existing save readers need its current value.
  const target=document.getElementById('bud-plan-sav');if(target)target.hidden=period&&budMoneyView!=='savings';
}
function budMoneyViewKey(event){
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  const view=event.key==='Home'?'income':event.key==='End'?'savings':budMoneyView==='income'?'savings':'income';
  budSetMoneyView(view);document.getElementById('bud-money-'+view+'-tab')?.focus();
}
function budPeriodRecordActivity(m){
  const panels=['income','savings'].map(kind=>{
    const income=kind==='income',label=income?'Income received':'Savings recorded';
    const activity=m.rows.filter(x=>x.kind===kind).sort((a,b)=>String(b.date).localeCompare(String(a.date))||(Number(b.createdAt)||0)-(Number(a.createdAt)||0));
    const rows=activity.map(x=>'<button class="bud-record-row" data-entry-id="'+escAttr(x.id)+'" onclick="budPeriodEdit(this.dataset.entryId)"><span><strong>'+escText(x.note||(income?'Income':'Savings'))+'</strong><small>'+escText(fmtDate(x.date))+'</small></span><span>'+fmtMoneyExact(x.amount)+'</span></button>').join('');
    return '<div id="bud-money-'+kind+'" role="tabpanel" aria-labelledby="bud-money-'+kind+'-tab"'+(kind===budMoneyView?'':' hidden')+'>'+
      '<div class="bud-record-summary"><span>'+label+'</span><strong>'+fmtMoneyExact(income?m.income:m.savingsRecorded)+'</strong><button class="bud-record-action" onclick="budPeriodRecord(\''+kind+'\')">+ Record '+kind+'</button></div>'+
      (rows?'<div class="bud-record-list" aria-label="'+label+' this period">'+rows+'</div>':'<p class="bud-record-empty">No '+(income?'income':'savings')+' recorded this period.</p>')+
      (income&&m.legacyIncome?'<p class="bp-note">'+fmtMoneyExact(m.legacyIncome)+' is retained in older complete weekly totals.</p>':'')+
      (income&&m.legacyIncome&&m.record?.inheritedWeeklyPlan?'<button type="button" class="bud-record-setup" onclick="budSaveDraft();_budSecOpen.add(\'inc\');budLegacyOpen=true;renderBudgetTab()">Review weekly totals</button>':'')+
      (income?'<button class="bud-record-setup" onclick="budIncomeManage()">Income &amp; paydays</button>':'')+'</div>';
  }).join('');
  return '<div class="seg-tabs bud-seg bud-money-tabs" role="tablist" aria-label="Money records" onkeydown="budMoneyViewKey(event)">'+
    ['income','savings'].map(kind=>'<button type="button" id="bud-money-'+kind+'-tab" role="tab" aria-controls="bud-money-'+kind+'" aria-selected="'+(kind===budMoneyView)+'" tabindex="'+(kind===budMoneyView?'0':'-1')+'"'+(kind===budMoneyView?' class="on"':'')+' onclick="budSetMoneyView(\''+kind+'\')">'+(kind==='income'?'Income':'Savings')+'</button>').join('')+'</div>'+panels;
}
function budIncomeRecordFill(){
  const f=document.getElementById('bp-form'),c=activeCats(loadIncCats()).find(x=>x.id===f.elements.category.value);
  if(!c)return;
  f.elements.amount.value=budIncomeMode(c)==='fixed'&&Number(c.payAmount)>0?budMoneyRound(c.payAmount):'';
  const estimate=document.getElementById('bi-estimate');
  if(estimate){estimate.hidden=budIncomeMode(c)!=='variable';estimate.open=false;f.elements.hours.value='';}
  const hint=document.getElementById('bi-record-hint');
  if(hint)hint.textContent=budIncomeMode(c)==='fixed'?'Your usual take-home pay is filled in. Check the amount and date, then confirm it arrived.':'Enter the take-home amount you actually received.';
}
function budIncomeEstimate(){
  const f=document.getElementById('bp-form'),rate=getHourlyRate(f.elements.category.value),hours=Number(f.elements.hours.value);
  const out=document.getElementById('bi-estimate-result');
  if(!(rate>0&&hours>0)){out.textContent='Add an hourly rate in Income & paydays and enter your hours.';return;}
  f.elements.amount.value=budMoneyRound(rate*hours);out.textContent='Estimate applied. Check deductions and confirm your actual take-home pay.';
}
// Before explicit periods existed the Budget page used Monday-Sunday weeks. Retain
// that history on a first switch; a brand-new budget can start directly on payday.
function budPeriodSetupStore(store){
  if(store.config||typeof budgetData==='undefined')return store;
  const week=Object.keys(budgetData||{}).find(key=>budDateValid(key)&&localMidnight(key).getDay()===1);
  return week?{...store,config:{frequency:'weekly',anchor:week}}:store;
}
function budPeriodTransitionPlan(store,config,today,mode='next'){
  store=budPeriodBeforePending(budPeriodSetupStore(store),today);
  const old=budPeriodRangeForStore(store,today,0);if(!old)return null;
  let first,special,effectiveFrom,closedEnd='';
  if(mode==='now'){
    first=budPeriodRange(config,today,0);if(!first||first.end<today)return null;
    special=first.start===today?null:budTransitionRange(today,first.end);
    effectiveFrom=today;
    const yesterday=budDateAdd(today,-1);if(old.start<=yesterday)closedEnd=yesterday;
  }else{
    const boundary=budDateAdd(old.end,1);first=budPeriodFirstOnOrAfter(config,boundary);if(!first)return null;
    special=first.start>boundary?budTransitionRange(boundary,budDateAdd(first.start,-1)):null;
    effectiveFrom=special?special.start:first.start;
  }
  const destination=special||first;
  // Money rolled into a week stays there while that week is still part of the
  // schedule. Only redirect an incoming link if today replaces the entire week.
  const wholePeriodReplaced=mode==='now'&&!closedEnd;
  const rolloverIds=Object.entries(store.periods||{}).filter(([id,r])=>
    r?.rollover&&destination.id!==old.id&&r.rollover.to!==destination.id&&
    (id===old.id||(wholePeriodReplaced&&r.rollover.to===old.id))).map(([id])=>id);
  return {mode,config,old,first,special,effectiveFrom,destination,closedEnd,today,rolloverIds};
}
function budPeriodApplyTransition(store,plan,rolloverAction='retarget'){
  store=budPeriodBeforePending(budPeriodSetupStore(store),plan.today);
  const next={...store,periods:{...(store.periods||{})}},now=Date.now(),old=plan.old,sourceExisted=!!store.periods?.[old.id],rolloverBefore={};
  // A later edit adds a dated era; it cannot rewrite the schedules used by earlier days.
  // Keep the original config and archives untouched. Nothing is migrated merely on read.
  if(store.transition&&plan.today>=store.transition.effectiveFrom){
    next.history=[...(Array.isArray(store.history)?store.history:[]),store.transition];
  }
  const oldRecord={start:old.start,end:old.end,...next.periods[old.id]};
  if(plan.closedEnd)oldRecord.closedEnd=plan.closedEnd;
  oldRecord.transitionedAt=now;next.periods[old.id]=oldRecord;
  if(plan.special&&!next.periods[plan.special.id])next.periods[plan.special.id]={start:plan.special.start,end:plan.special.end,transitionPeriod:true,updatedAt:now};
  plan.rolloverIds.forEach(id=>{
    const record=next.periods[id];if(!record?.rollover)return;
    rolloverBefore[id]={...record.rollover};
    if(rolloverAction==='remove'){const {rollover,...rest}=record;next.periods[id]={...rest,updatedAt:now};}
    else next.periods[id]={...record,rollover:{...record.rollover,to:plan.destination.id},updatedAt:now};
  });
  next.transition={config:{...plan.config},effectiveFrom:plan.effectiveFrom,
    ...(plan.special?{special:{start:plan.special.start,end:plan.special.end}}:{}),
    sourcePeriodId:old.id,destinationId:plan.destination.id,mode:plan.mode,sourceExisted,rolloverAction,
    ...(Object.keys(rolloverBefore).length?{rolloverBefore}:{}),updatedAt:now};
  return next;
}
function budPeriodSetupCandidate(){
  const f=document.getElementById('bp-form'),source=activeCats(loadIncCats()).find(c=>c.id===f.elements.source.value);
  const field=f.elements.anchor,frequency=f.elements.frequency.value;
  const anchor=frequency===field.dataset.frequency&&field.value===field.defaultValue?field.dataset.anchor:field.value;
  return source?budIncomePeriodConfig(source):{frequency,anchor,
    end:f.elements.end.value,secondDay:f.elements.secondDay.value};
}
function budPeriodPreviewKey(plan,store){
  return JSON.stringify([plan.config,plan.old.id,plan.destination.id,plan.rolloverIds.map(id=>[id,store.periods[id]?.rollover])]);
}
function budPeriodSetupPreview(){
  const f=document.getElementById('bp-form'),box=document.getElementById('bp-transition-preview');if(!f||!box)return;
  const store=budCyclesLoad(),config=budPeriodSetupCandidate(),mode=f.elements.transitionMode?.value||'next',plan=budPeriodTransitionPlan(store,config,getLocalDate(),mode);
  box.dataset.change=plan?budPeriodPreviewKey(plan,store):'';
  if(!plan){box.innerHTML='<p class="bp-warning">Choose valid budget dates to preview this change.</p>';return;}
  const current=budPeriodLabel(plan.old),destination=budPeriodLabel(plan.destination);
  let copy='<h3 class="bp-preview-title">Change preview</h3><dl class="bp-preview-dates"><div><dt>Current budget</dt><dd>'+escText(current)+'</dd><small>'+(mode==='next'?'Kept unchanged':plan.closedEnd?'Ends '+escText(fmtDate(plan.closedEnd)):'New dates apply from today')+'</small></div><div><dt>'+(mode==='now'?'Starts today':'Next budget')+'</dt><dd>'+escText(destination)+'</dd><small>Starts '+escText(fmtDate(plan.effectiveFrom))+'</small></div></dl>';
  if(plan.special)copy+='<p class="bp-note">The first budget is '+plan.special.days+' days to line up the new dates.'+(config.frequency==='custom'?'':' Regular periods begin '+escText(fmtDate(mode==='now'?budDateAdd(plan.first.end,1):plan.first.start))+'.')+'</p>';
  copy+='<p class="bp-note">Past transactions keep their recorded dates. Previous plans and notes remain in Saved period plans or Weekly history.</p>';
  if(plan.rolloverIds.length)copy+='<label>Existing rollover'+(plan.rolloverIds.length>1?'s':'')+'<select name="rolloverAction"><option value="retarget">Carry into '+escText(destination)+'</option><option value="remove">Remove the saved rollover</option></select><small>This changes the budget allocation only; it does not move money between accounts.</small></label>';
  box.innerHTML=copy;
}
// Undo a pending change before replacing it, using the same rules as cancellation.
function budPeriodBeforePending(store,today){
  if(!store.transition||today>=store.transition.effectiveFrom)return store;
  const {transition:t,...base}=store,periods={...store.periods};
  Object.entries(t.rolloverBefore||{}).forEach(([id,before])=>{
    const record=periods[id];if(!record)return;
    const unchanged=t.rolloverAction==='remove'?!record.rollover:record.rollover?.to===t.destinationId;
    if(unchanged)periods[id]={...record,rollover:{...before,...record.rollover,to:before.to},updatedAt:Date.now()};
  });
  if(t.special){const id=t.special.start+'_'+t.special.end,r=periods[id],keys=Object.keys(r||{}).filter(k=>!['start','end','transitionPeriod','updatedAt'].includes(k));if(r?.transitionPeriod&&!keys.length)delete periods[id];}
  const source=periods[t.sourcePeriodId];
  if(source?.transitionedAt===t.updatedAt){const {transitionedAt,...rest}=source;if(!t.sourceExisted&&Object.keys(rest).every(k=>['start','end'].includes(k)))delete periods[t.sourcePeriodId];else periods[t.sourcePeriodId]=rest;}
  return {...base,periods};
}
function budPeriodCancelTransition(){
  const current=budCyclesLoad(),store=budPeriodBeforePending(current,getLocalDate());
  if(store===current)return;
  // Cancelling restores the old dates. A source edited while scheduling the switch
  // may now describe a different payday, so keep those dates as a manual schedule.
  if(store.config?.sourceId){
    const source=activeCats(loadIncCats()).find(c=>c.id===store.config.sourceId);
    const follow=source&&budIncomePeriodConfig(source);
    if(!follow||['frequency','anchor','secondDay'].some(key=>(follow[key]||'')!==(store.config[key]||''))){
      store.config={...store.config};delete store.config.sourceId;
    }
  }
  if(budCyclesSave(store)===false){budPeriodError('Could not cancel the scheduled change on this device. Try again.');return;}
  budPeriodOffset=0;budPeriodSelected='';
  document.getElementById('bud-period-dialog')?.close();budPeriodRefresh();showToast('Scheduled budget change cancelled');
}
function budPeriodSetup(){
  const store=budCyclesLoad(),today=getLocalDate(),owner=budPlanOwner(),current=budPeriodRangeForStore(budPeriodSetupStore(store),today,0);
  const config=(store.transition?.config||budPeriodConfigAt(store,today)||{}),baseline=budPeriodScheduleSignature(store);
  const sources=activeCats(loadIncCats()).filter(c=>budIncomePeriodConfig(c));
  const main=sources[0];
  const frequency=config.frequency||main?.payCycle||'weekly',anchor=config.anchor||main?.payDate||dateStr(getMondayOf(0));
  const pickerDate=budSchedulePickerDate(anchor,frequency,today);
  const frequencyLabels={weekly:'Weekly (7 days)',fortnightly:'Every 2 weeks (14 days)',monthly:'Monthly',semimonthly:'Twice a month',custom:'Custom date range'};
  const d=budPeriodDialog('Choose your budget period','<p class="bp-intro">Choose the dates your budget covers and when the change takes effect.</p>'+
    '<label>Budget dates<select name="source" aria-describedby="bp-source-help" onchange="budPeriodSetupFields()"><option value="">Set my own schedule</option>'+sources.map(c=>'<option value="'+escAttr(c.id)+'"'+((config.sourceId===c.id||!store.config&&main===c)?' selected':'')+'>Follow '+escText(catLabel(c))+' paydays</option>').join('')+'</select><small id="bp-source-help"></small></label><div id="bp-custom-dates">'+
    '<label>Budget frequency<select name="frequency" aria-describedby="bp-frequency-help" onchange="budPeriodSetupFields()">'+BUD_PERIOD_FREQUENCIES.map(([id])=>'<option value="'+id+'"'+(frequency===id?' selected':'')+'>'+frequencyLabels[id]+'</option>').join('')+'</select><small id="bp-frequency-help"></small></label>'+
    '<label>Schedule start date<input type="date" name="anchor" required value="'+escAttr(pickerDate)+'" data-anchor="'+escAttr(anchor)+'" data-frequency="'+escAttr(frequency)+'" aria-describedby="bp-anchor-caption" oninput="budScheduleDateInput(this)" onchange="budPeriodSetupPreview()"><small id="bp-anchor-caption">'+escText(budScheduleDateCaption(pickerDate))+'</small></label>'+
    '<label id="bp-second-day">Second day of the month<input type="number" name="secondDay" min="1" max="31" placeholder="e.g. 15" value="'+(Number(config.secondDay)||'')+'" onchange="budPeriodSetupPreview()"><small>Use a different day from the schedule start date.</small></label>'+
    '<label id="bp-end-date">Budget end date<input type="date" name="end" value="'+escAttr(config.end||'')+'" onchange="budPeriodSetupPreview()"><small>Both the start and end date count toward this budget.</small></label></div>'+
    (current?'<fieldset class="bp-transition-choices"><legend>When should the new dates start?</legend><label class="bp-choice"><input type="radio" name="transitionMode" value="next" checked onchange="budPeriodSetupPreview()"><span><strong>After this budget ends</strong><small class="bp-choice-badge">Recommended</small><small>Keep the current period unchanged, then switch to the new schedule.</small></span></label><label class="bp-choice"><input type="radio" name="transitionMode" value="now" onchange="budPeriodSetupPreview()"><span><strong>Start today</strong><small>Use the new dates now. Earlier transactions keep their recorded dates.</small></span></label></fieldset><div id="bp-transition-preview" aria-live="polite"></div>':'')+
    (store.transition&&today<store.transition.effectiveFrom?'<button type="button" class="bud-edit-btn" onclick="budPeriodCancelTransition()">Cancel scheduled change</button>':'')+
    '<p class="bp-note">Changing budget dates does not change your income sources or their paydays.</p>');
  d.querySelector('button[type="submit"]').textContent='Save budget dates';
  budPeriodSetupFields();
  document.getElementById('bp-form').onsubmit=e=>{
    e.preventDefault();const f=new FormData(e.target);
    let latest=budCyclesLoad();
    if(budPlanOwner()!==owner||getLocalDate()!==today||budPeriodScheduleSignature(latest)!==baseline){budPeriodError('Budget dates changed elsewhere. Close and reopen to use the latest schedule.');return;}
    const next=budPeriodSetupCandidate(),sourceId=f.get('source');
    if(sourceId&&(!next||next.sourceId!==sourceId||JSON.stringify(next)!==JSON.stringify(budIncomePeriodConfig(sources.find(c=>c.id===sourceId)||{})))){
      budPeriodError('That payday changed. Close and reopen to review its current dates.');return;
    }
    if(!budPeriodRange(next,today,0)){budPeriodError(next?.frequency==='semimonthly'?'Choose two different days of the month, from 1 to 31.':next?.frequency==='custom'?'Choose a valid start and end date covering 1–366 days.':'Choose a valid schedule start date.');return;}
    const previous=budPeriodRangeForStore(budPeriodSetupStore(latest),today,0);
    if(!previous){latest.config=next;delete latest.transition;}
    else{
      const mode=f.get('transitionMode')||'next',plan=budPeriodTransitionPlan(latest,next,today,mode);
      if(!plan){budPeriodError('These dates cannot form a safe transition. Check the starting date and try again.');return;}
      const preview=document.getElementById('bp-transition-preview');
      if(preview?.dataset.change!==budPeriodPreviewKey(plan,latest)){
        budPeriodSetupPreview();budPeriodError('The budget or rollover changed. Review the updated preview before saving.');return;
      }
      latest=budPeriodApplyTransition(latest,plan,f.get('rolloverAction')||'retarget');
    }
    if(budCyclesSave(latest)===false){budPeriodError('Could not save these budget dates on this device. Your choices are still here.');return;}
    budPeriodOffset=0;budPeriodSelected='';budLegacyOpen=false;
    document.getElementById('bud-period-dialog').close();setView('budget');setBudgetView('week');budPeriodRefresh();
  };
}
function budPeriodSetupFields(){
  const f=document.getElementById('bp-form'),follow=!!f.elements.source.value,wrap=document.getElementById('bp-custom-dates');
  wrap.hidden=follow;wrap.querySelectorAll('input,select').forEach(el=>el.disabled=follow);
  document.getElementById('bp-second-day').hidden=f.elements.frequency.value!=='semimonthly';
  document.getElementById('bp-end-date').hidden=f.elements.frequency.value!=='custom';
  const sourceHelp=document.getElementById('bp-source-help'),frequencyHelp=document.getElementById('bp-frequency-help');
  if(sourceHelp){const source=activeCats(loadIncCats()).find(c=>c.id===f.elements.source.value);sourceHelp.textContent=follow?'Budget dates will follow '+(source?catLabel(source):'the selected source')+' paydays. Edit that payday under Income & paydays.':'Choose your budget schedule below, separate from your paydays.';}
  if(frequencyHelp)frequencyHelp.textContent=({weekly:'A new budget starts every 7 days.',fortnightly:'A new budget starts every 14 days.',monthly:'Starts on the same calendar day each month; shorter months use their last day.',semimonthly:'Use two calendar start days, such as the 1st and 15th. Shorter months use their last day.',custom:'Set a start and end date. Check the change preview below before saving.'})[f.elements.frequency.value]||'';
  budPeriodSetupPreview();
}
function budPeriodEditBaseline(store,period){
  return JSON.stringify([budPlanOwner(),store.config,store.transition,store.history,store.periods[period.id],
    budPeriodViewed()?.id,budPeriodInheritedPlan(period,store.periods[period.id]),budPeriodSuggestedReserves(period)]);
}
function budPeriodSubmitEdit(store,id){
  budCyclesSave(store);
  if(JSON.stringify(budCyclesLoad().periods[id])!==JSON.stringify(store.periods[id])){
    budPeriodError('This budget could not be saved on this device. Your form is still open.');return;
  }
  document.getElementById('bud-period-dialog').close();budPeriodRefresh();
}
function budPeriodAdjust(){
  const p=budPeriodViewed();if(!p)return budPeriodSetup();
  const store=budCyclesLoad(),saved=store.periods[p.id]||{},r=budPeriodInheritedPlan(p,saved);
  const baseline=budPeriodEditBaseline(store,p);
  const reserves=r.reserves||budPeriodSuggestedReserves(p);
  budPeriodDialog('Budget settings','<p>'+escText(budPeriodLabel(p))+'</p>'+
    '<p class="bp-note">Fixed allowances are calculated automatically from Recurring bills for the length of this period. Change a recurring amount there, not in this snapshot.</p>'+
    '<label>Existing money allocated to this period<input name="opening" type="number" min="0" step="0.01" value="'+(r.opening||'')+'" placeholder="0"></label>'+
    '<p class="bp-note">Only money available from before this period. Income received during these dates belongs in Record income.</p>'+
    '<label>Savings target (optional)<input name="savings" type="number" min="0" step="0.01" value="'+(r.savings||'')+'" placeholder="0"><small>Reserve this much for savings. Use Record savings when you actually put money aside.</small></label>'+
    '<label>Spending goal<input name="goal" type="number" min="0" step="0.01" value="'+(r.goal??'')+'" placeholder="Optional"></label>'+
    '<button type="button" class="bud-edit-btn" onclick="document.getElementById(\'bud-period-dialog\').close();openBudgetEditor()">Manage recurring bills →</button>');
  document.getElementById('bp-form').onsubmit=e=>{
    e.preventDefault();const f=new FormData(e.target);
    const latest=budCyclesLoad();
    if(baseline!==budPeriodEditBaseline(latest,p)){budPeriodError('This budget changed. Close and reopen settings to review the latest figures.');return;}
    const {provisionalFixedPlan,zeroFixedPlan,zeroFixedConfirmed,automaticFixedRepair,...base}=r;
    latest.periods[p.id]={...base,start:p.start,end:p.end,opening:budMoneyRound(f.get('opening')),savings:budMoneyRound(f.get('savings')),
      goal:f.get('goal')===''?null:budMoneyRound(f.get('goal')),reserves,fundingConfirmed:true,allocationsReviewed:true,updatedAt:Date.now()};
    budPeriodSubmitEdit(latest,p.id);
  };
}
function budPeriodRecord(kind){
  const balanceSignature=typeof acctLinkSignature==='function'?acctLinkSignature():null;
  const income=kind==='income',savings=kind==='savings',cats=savings?[]:activeCats(income?loadIncCats():loadFixCats());
  if(!savings&&!cats.length){if(income)budIncomeManage();else{showToast('Add a bill in Budget setup first.');openBudgetEditor();}return;}
  const hasUndatedIncome=income&&Object.entries(budgetData).some(([week,w])=>budDateValid(week)&&
    weekIncome(w)-ledgerOf('income').filter(x=>x.date>=week&&x.date<=budDateAdd(week,6)).reduce((sum,x)=>sum+Number(x.amount||0),0)>.005);
  budPeriodDialog(income?'Record received income':savings?'Record savings':'Record a bill payment',
    (savings?'':'<label>'+(income?'Income source':'Bill')+'<select name="category">'+cats.map(c=>'<option value="'+escAttr(c.id)+'">'+escText(catLabel(c))+'</option>').join('')+'</select></label>')+
    '<label>'+(income?'Amount received':savings?'Amount saved':'Amount paid')+'<input name="amount" type="number" min="0.01" step="0.01" required inputmode="decimal"></label>'+
    '<label>Date<input name="date" type="date" required max="'+getLocalDate()+'" value="'+getLocalDate()+'"></label>'+
    (hasUndatedIncome?'<label id="bi-history" hidden>This week already includes income without dates<select name="weekMode"><option value="">Choose how to record this payment</option><option value="add">It is an additional payment</option><option value="record_only">It is already included — add its date only</option></select></label>':'')+
    (income?'<p id="bi-record-hint" class="bp-note"></p><details id="bi-estimate" hidden><summary>Estimate from hours</summary><label>Hours worked<input name="hours" type="number" min="0" step="0.01" inputmode="decimal"></label><button class="stg-btn" type="button" onclick="budIncomeEstimate()">Use hours × saved rate</button><p id="bi-estimate-result" class="bp-note">Check deductions before recording take-home pay.</p></details><label id="bi-duplicate" class="bi-follow" hidden><input name="duplicate" type="checkbox"><span>This is another payment on the same date<small>A payment from this source is already recorded for this day.</small></span></label>':'')+
    (!savings&&typeof acctIncomeFields==='function'?acctIncomeFields(kind):'')+
    '<label>Note<input name="note" maxlength="200"'+(savings?' placeholder="Optional, e.g. emergency fund"':'')+'></label><p class="bp-note">'+(savings?'This records money you actually put aside. It reduces available spending, but does not move money or change an account balance.':'Record actual '+(income?'money received':'payments')+'. Only tick balance updating for a posted payment that is not already included in your account balance.')+'</p>');
  let submitted=false;const form=document.getElementById('bp-form');
  if(income){
    budIncomeRecordFill();budIncomeRecordReview();
    form.elements.category.onchange=()=>{budIncomeRecordFill();budIncomeRecordReview();};
    form.elements.date.onchange=budIncomeRecordReview;
    form.querySelector('button[type="submit"]').textContent='Confirm received';
  }else if(savings){
    form.querySelector('button[type="submit"]').textContent='Record savings';
  }
  form.onsubmit=e=>{
    e.preventDefault();if(submitted)return;
    const f=new FormData(e.target),amount=budMoneyRound(f.get('amount')),date=f.get('date'),id=f.get('category');
    if(!(amount>0)||!Number.isFinite(amount)||!budDateValid(date)||date>getLocalDate()){budPeriodError('Enter a positive amount and a date on or before today.');return;}
    if(!savings&&!activeCats(income?loadIncCats():loadFixCats()).some(c=>c.id===id)){budPeriodError('This source is no longer active. Close and reopen to choose a current source.');return;}
    if(income&&ledgerOf('income').some(x=>x.streamId===id&&x.date===date)&&!f.has('duplicate')){budIncomeRecordReview();budPeriodError('A payment is already recorded for this date. Confirm this is another payment before saving.');return;}
    const wk=txnWeekOf(date),field='inc_'+id,w=budgetData[wk]||{},before=Number(w[field])||0;
    let mode=f.get('weekMode')||'add';
    const dated=ledgerOf('income').filter(x=>x.streamId===id&&txnWeekOf(x.date)===wk).reduce((sum,x)=>sum+Number(x.amount||0),0);
    if(income&&before-dated>.005&&!f.get('weekMode')){budPeriodError('This week has older income without payment dates. Choose whether this payment is additional or already included.');return;}
    if(income&&mode==='record_only'&&amount>before-dated+.005){budPeriodError('This is more than the undated income left in that week. Record additional income instead.');return;}
    const entry={id:genLedgerId(),kind,date,amount,note:f.get('note'),createdAt:Date.now(),manual:true};
    if(income){entry.streamId=id;entry.weekKey=wk;entry.weekMode=mode;entry.weekBefore=before;entry.weekAfter=mode==='add'?budMoneyRound(before+amount):before;}
    else if(!savings)entry.fixCatId=id;
    try{if(!savings&&typeof acctIncomePrepare==='function')acctIncomePrepare(entry,f,balanceSignature);}
    catch(err){budPeriodError(err.message);return;}
    submitted=true;ledgerData.push(entry);
    if(saveLedger()===false){ledgerData=loadLedger();submitted=false;budPeriodError('This record could not be saved on this device. Your balances have not changed. Please try again.');return;}
    if(income&&mode==='add'){
      const week={...w,wk,[field]:String(entry.weekAfter),draft:!w.saved,updatedAt:Date.now()};
      if(typeof acctIncomeFinishWeeks==='function'){if(!acctIncomeFinishWeeks({[wk]:week}))return;}
      else{budgetData[wk]=week;budSaveData(wk);}
    }
    document.getElementById('bud-period-dialog').close();budPeriodRefresh();
  };
}
function budIncomeRecordReview(){
  const f=document.getElementById('bp-form'),id=f.elements.category.value,date=f.elements.date.value;
  if(!budDateValid(date))return;
  const wk=txnWeekOf(date),received=Number(budgetData[wk]?.['inc_'+id]||0),events=ledgerOf('income');
  const undated=received-events.filter(x=>x.streamId===id&&txnWeekOf(x.date)===wk).reduce((s,x)=>s+Number(x.amount||0),0);
  const history=document.getElementById('bi-history');if(history){history.hidden=undated<=.005;f.elements.weekMode.value='';}
  const duplicate=document.getElementById('bi-duplicate');duplicate.hidden=!events.some(x=>x.streamId===id&&x.date===date);f.elements.duplicate.checked=false;
}
function budPeriodRollover(){
  const p=budPeriodViewed(),m=p&&budPeriodMoney(p);if(!m)return;
  if(p.end>=getLocalDate()){showToast('Rollover is available after this budget period ends.');return;}
  const store=budCyclesLoad(),r=store.periods[p.id]||{},next=budPeriodAdjacent(store,p,1);
  if(!next||next.start<=p.end){showToast('Choose the next budget dates before rolling over.');return;}
  const max=m.available===null?0:Math.max(0,m.available+m.outgoing);
  const baseline=budPeriodEditBaseline(store,p);
  budPeriodDialog('Choose what carries forward','<p>'+escText(budPeriodLabel(p))+' → '+escText(budPeriodLabel(next))+'</p>'+
    '<label>Amount<input type="number" name="amount" min="0" max="'+max+'" step="0.01" value="'+(r.rollover?.amount||max)+'"></label>'+
    '<label>Use this money<select name="destination">'+[['budget','Carry into the next budget'],['savings','Reserve as a savings allocation'],['unallocated','Leave unallocated']].map(([id,label])=>'<option value="'+id+'"'+(r.rollover?.destination===id?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
    '<p class="bp-note">This moves a budget allocation, not money in your accounts. No income or savings deposit is created.</p>');
  document.getElementById('bp-form').onsubmit=e=>{
    e.preventDefault();const f=new FormData(e.target),amount=budMoneyRound(f.get('amount'));
    const latest=budCyclesLoad(),current=budPeriodMoney(p),destination=budPeriodAdjacent(latest,p,1);
    if(baseline!==budPeriodEditBaseline(latest,p)||current.available!==m.available||destination?.id!==next.id){
      budPeriodError('The budget or available amount changed. Close and reopen rollover to review it.');return;
    }
    if(current.available===null||amount<0||amount>max){budPeriodError('Only a known remainder can be rolled over. Review the period first.');return;}
    latest.periods[p.id]={...r,start:p.start,end:p.end,rollover:{to:next.id,amount,destination:f.get('destination')},updatedAt:Date.now()};
    budPeriodSubmitEdit(latest,p.id);
  };
}
function budPeriodHero(m,compact){
  const p=m.range,remaining=m.available,label=budPeriodLabel(p);
  const days=Math.max(0,budDateDays(getLocalDate()>p.start?getLocalDate():p.start,p.end)+1);
  const pay=nextPayInfo();
  return '<div class="bp-hero'+(compact?' bp-hero-compact':'')+'"><div class="bp-eyebrow">Budget · '+escText(label)+'</div>'+
    '<div class="bp-amount">'+(remaining===null?'—':fmtMoneyExact(remaining))+'</div><div>Remaining spending budget</div>'+
    '<p>'+(days?days+' days left':'Period ended')+(pay?' · Next pay '+escText(fmtDate(dateStr(pay.date))):'')+'</p>'+
    (m.incomplete?'<p class="bp-warning">Some older weekly totals overlap these dates. Review Weekly history; Daily cannot assign them to individual days. Dated records and allocations below remain available.</p>':
      m.allocationReview?'<p class="bp-warning">This period overlaps older weekly bill or savings allocations. Use Adjust budget to confirm the allowances for these dates; the original plans remain in Weekly history.</p>':remaining===null?'<p>Record received income or allocate existing money to begin.</p>':'')+
    (compact?'':statsSplit([['Received',fmtMoneyExact(m.income)],['Spent',fmtMoneyExact(m.spent+m.billPaid)],['Reserved for bills',fmtMoneyExact(m.reserved)],['Savings recorded',fmtMoneyExact(m.savingsRecorded)]])+ '<p class="bp-note">Savings records reduce spendable money but do not move an account balance.</p>')+
    '<div class="bp-actions"><button class="stg-btn primary" onclick="openTxnModal({date:getLocalDate()})">＋ Add expense</button>'+
    '<button class="stg-btn" onclick="budPeriodRecord(\'income\')">Record income</button></div></div>';
}
function budPeriodScheduleHtml(p){
  const bills=billOccurrences(localMidnight(p.start),localMidnight(p.end));
  return bills.length?bills.map(b=>'<div class="bp-row"><span>'+escText(b.name)+'<small>'+escText(fmtDate(b.key||dateStr(b.date)))+' · Scheduled bill</small></span><strong>'+(b.amount===null?'Amount not set':fmtMoneyExact(b.amount))+'</strong></div>').join(''):'<p class="bp-note">No dated bills scheduled in these dates.</p>';
}
function budPeriodArchiveHtml(store=budCyclesLoad()){
  const rows=Object.entries(store.periods||{}).filter(([,r])=>budDateValid(r?.start)&&budDateValid(r?.closedEnd||r?.end)&&(r.closedEnd||r.end)>=r.start).sort((a,b)=>b[1].start.localeCompare(a[1].start));
  if(!rows.length)return '';
  return '<label class="bp-history">Saved period plans<select onchange="budPeriodSelected=this.value;budPeriodOffset=0;budLegacyOpen=false;renderBudgetTab()"><option value="">Current schedule</option>'+rows.map(([id,r])=>{const range={...r,end:r.closedEnd||r.end};return '<option value="'+escAttr(id)+'"'+(id===budPeriodSelected?' selected':'')+'>'+escText(budPeriodLabel(range))+(r.closedEnd?' · ended early':'')+'</option>';}).join('')+'</select></label>';
}
function budPeriodPage(){
  const p=budPeriodViewed(),store=budCyclesLoad();
  if(!p)return '<div class="card bp-start">'+cardHeader('wallet','A budget that fits your pay')+'<h2>Choose the dates your money needs to cover.</h2><p>Weekly, fortnightly, monthly or your own dates. Add income once, record spending as it happens, and keep your bills in view.</p><div class="bp-actions"><button class="stg-btn primary" onclick="budPeriodSetup()">Choose my budget period</button><button class="stg-btn" onclick="openBudgetEditor()">Income &amp; bills setup</button></div><p class="bp-note">Existing weekly records remain in Weekly history below.</p></div>';
  const m=budPeriodMoney(p),r=m.record;
  const entries=m.rows.filter(x=>x.kind==='income'||x.kind==='bill_payment'||x.kind==='savings').map(x=>({date:x.date,amount:x.amount,eventId:x.manual?x.id:null,name:x.kind==='income'?'Income · '+(loadIncCats().find(c=>c.id===x.streamId)?.name||'Income source'):x.kind==='savings'?'Savings'+(x.note?' · '+x.note:''):'Bill payment · '+(loadFixCats().find(c=>c.id===x.fixCatId)?.name||'Bill')}))
    .concat(m.purchases.map(x=>({date:x.date,amount:x.amount,name:x.merchant||loadVarCats().find(c=>c.id===x.catId)?.name||'Expense',expenseId:x.id}))).sort((a,b)=>b.date.localeCompare(a.date));
  const goal=Number(r.goal)||0,goalCopy=goal?fmtMoneyExact(m.spent)+' of '+fmtMoneyExact(goal):'No spending goal set';
  return '<div class="bp-navigation"><button class="stg-btn" aria-label="Previous budget period" onclick="budPeriodNavigate(-1)">←</button><button class="stg-btn" onclick="budPeriodNavigate(0)">Current budget</button><button class="stg-btn" aria-label="Next budget period" onclick="budPeriodNavigate(1)">→</button><button class="stg-btn" onclick="budPeriodSetup()">Period settings</button><button class="stg-btn" onclick="budPeriodCSV()">Export period</button></div>'+
    budPeriodHero(m,false)+'<div class="bp-grid"><section class="card">'+cardHeader('wallet','Your allocation')+
    '<div class="bp-row"><span>Existing money allocated</span><strong>'+fmtMoneyExact(m.opening)+'</strong></div><div class="bp-row"><span>Carried in</span><strong>'+fmtMoneyExact(m.incoming)+'</strong></div>'+
    '<div class="bp-row"><span>Spending goal</span><strong>'+goalCopy+'</strong></div>'+
    (goal?'<div class="card-bar"><div class="card-bar-fill" style="width:'+Math.min(100,m.spent/goal*100)+'%"></div></div>':'')+
    '<p class="bp-note">'+(goal?(m.spent>goal?'Above your spending goal.':fmtMoneyExact(goal-m.spent)+' to your spending goal.'):'Set a spending goal when allocating this period.')+'</p>'+
    (m.outgoing?'<p>'+fmtMoneyExact(m.outgoing)+' '+(r.rollover.destination==='budget'?'carried forward':r.rollover.destination==='savings'?'reserved as savings':'left unallocated')+'</p>':'')+
    '<div class="bp-actions"><button class="stg-btn" onclick="budPeriodAdjust()">Adjust budget</button><button class="stg-btn" onclick="budPeriodRollover()">Rollover</button></div></section>'+
    '<section class="card">'+cardHeader('calendar','Bills in this period')+budPeriodScheduleHtml(p)+'<div class="bp-actions"><button class="stg-btn" onclick="budPeriodRecord(\'bill_payment\')">Record bill payment</button><button class="stg-btn" onclick="openBudgetEditor()">Income &amp; bills setup</button></div></section>'+
    '<section class="card bp-span">'+cardHeader('list','Recorded activity')+(entries.length?entries.map(x=>'<div class="bp-row"><span>'+escText(x.name)+'<small>'+escText(fmtDate(x.date))+'</small></span><strong>'+fmtMoneyExact(x.amount)+'</strong>'+(x.expenseId?'<button class="stg-btn quiet" data-entry-id="'+escAttr(x.expenseId)+'" onclick="openTxnModal({id:this.dataset.entryId})">Edit</button>':x.eventId?'<button class="stg-btn quiet" data-entry-id="'+escAttr(x.eventId)+'" onclick="budPeriodEdit(this.dataset.entryId)">Edit</button>':'')+'</div>').join(''):'<p>No dated income or spending recorded for this period yet.</p>')+
    ((m.legacyIncome||m.legacySpent)?'<p class="bp-note">Includes '+fmtMoneyExact(m.legacyIncome)+' income and '+fmtMoneyExact(m.legacySpent)+' spending from complete legacy weeks. Those totals have no individual payment dates.</p>':'')+'</section></div>'+
    budPeriodArchiveHtml(store);
}
function budPeriodRender(){
  const host=document.getElementById('budget-period-view'),legacy=document.getElementById('budget-legacy-week');if(!host||!legacy)return;
  const p=budPeriodViewed(),store=budCyclesLoad(),scheduled=store.transition&&getLocalDate()<store.transition.effectiveFrom;
  host.innerHTML='<div class="bud-period-toolbar"><button class="bud-edit-btn" onclick="budPeriodSetup()">'+(p?'Budget period · '+escText(budPeriodLabel(p)):'Choose budget period')+'</button>'+
    (p?'<button class="bud-edit-btn" onclick="budLegacyOpen=!budLegacyOpen;renderBudgetTab()">'+(budLegacyOpen?'Return to budget period':'Weekly history')+'</button>':'')+
    (scheduled?'<span class="bp-note">Schedule changes '+escText(fmtDate(store.transition.effectiveFrom))+'</span>':'')+'</div>';
  legacy.classList.remove('hidden');
}
function budPeriodOverview(){
  return false;
}
function budPeriodHomeCard(mode){
  const m=budPeriodMoney();if(!m)return '<div class="card home-budget-card">'+homeBudgetDestination()+cardHeader('wallet','Budget')+'<h3>Your money, on your dates</h3><p class="card-cap">Choose a budget period. Your weekly history stays available.</p><button class="home-budget-add-labelled" onclick="budPeriodSetup()">Set up budget →</button></div>';
  if(mode!=='mobile'&&m.available===null){
    const title=m.incomplete||m.allocationReview?'Check your budget dates':'Set your starting funds';
    const detail=m.incomplete?'Review the weekly totals overlapping this period.':m.allocationReview?'Confirm the allocations for these budget dates.':'Record received income or confirm your starting funds.';
    return '<div class="card home-budget-card home-budget-review">'+homeBudgetDestination()+cardHeader('wallet','Budget · '+budPeriodLabel(m.range),'')+
      '<h3>'+title+'</h3><p class="card-cap">'+detail+'</p><span class="home-budget-review-link" aria-hidden="true">Review budget →</span>'+
      '<div class="home-budget-footer"><button class="home-budget-add-labelled" onclick="openTxnModal({date:getLocalDate()})">＋ Add expense</button></div></div>';
  }
  const goal=Number(m.record.goal)||0;
  const status=m.available===null?tstat('warn','Needs a date check','info',true):m.available<0?tstat('neg','Over budget','alert',true):tstat('pos','On track','check',true);
  return '<div class="card budget-snapshot-card home-budget-card">'+homeBudgetDestination()+cardHeader('wallet','Budget · '+budPeriodLabel(m.range),
    mode==='combined'?'':status)+
    '<div class="home-budget-totals"><div><div class="card-fig">'+(m.available===null?'—':fmtMoneyExact(m.available))+'</div>'+
    (mode==='combined'?'<div class="home-budget-availability"><div class="card-fig-u">Available to spend</div><span class="home-budget-inline-status">'+status+'</span></div>':'<div class="card-fig-u">Available to spend</div>')+'</div>'+
    '<div class="home-budget-received"><strong>'+fmtMoneyExact(m.income)+'</strong><span>Income received</span></div></div>'+
    (m.incomplete?'<p class="card-cap">Review overlapping weekly totals</p>':'')+
    '<div class="home-budget-spending"><span>Spending goal</span><strong>'+fmtMoneyExact(m.spent)+(goal?' / '+fmtMoneyExact(goal):' spent')+'</strong></div>'+
    (goal?'<div class="card-bar"><div class="card-bar-fill" style="width:'+Math.min(100,m.spent/goal*100)+'%"></div></div>':'')+
    '<div class="home-budget-goal-note card-cap">'+(goal?(m.spent>goal?'Above goal':fmtMoneyExact(goal-m.spent)+' to goal'):'No spending goal set')+'</div>'+
    '<div class="home-budget-footer"><button class="home-budget-add-labelled" onclick="openTxnModal({date:getLocalDate()})">＋ Add expense</button></div></div>';
}
function dailyUpdateBannerHtml(){
  return '';
}
function dailyUpdateDismiss(){
  const popup=document.getElementById('daily-update-dialog');
  if(popup&&popup.dataset.owner!==dailyUpdateIdentity()){dailyUpdatePopupRemove();return;}
  let stored=0;try{stored=Number(JSON.parse(localStorage.getItem('daily_profile')||'{}').budgetRhythmSeen)||0;}catch{}
  const seen=Math.max(Number(profileData.budgetRhythmSeen)||0,stored,DAILY_UPDATE_VERSION);
  profileData.budgetRhythmSeen=seen;localStorage.setItem('daily_profile',JSON.stringify(profileData));
  const r=fbRef('profile');if(r)r.child('budgetRhythmSeen').transaction(v=>Math.max(Number(v)||0,seen));
  dailyUpdatePopupRemove();
  document.querySelectorAll('.daily-update-banner').forEach(e=>e.remove());
}
function dailyUpdateRefresh(){
  ['finance-update-announcement','home-update-announcement'].forEach(id=>{const slot=document.getElementById(id);if(slot)slot.innerHTML=dailyUpdateBannerHtml();});
  if(typeof dailyUpdatePopupCheck==='function')dailyUpdatePopupCheck();
}
function incomeTwiceMonthlyNext(c,from){
  if(!budDateValid(c.payDate)||!budDateValid(from))return null;
  const first=Number(c.payDate.slice(8)),second=Number(c.paySecondDay);
  if(!Number.isInteger(second)||second<1||second>31||first===second)return null;
  const start=from>c.payDate?from:c.payDate,d=localMidnight(start);
  for(let m=0;m<3;m++){
    const last=new Date(d.getFullYear(),d.getMonth()+m+1,0).getDate();
    const days=[...new Set([Math.min(first,last),Math.min(second,last)])].sort((a,b)=>a-b);
    for(const day of days){const date=new Date(d.getFullYear(),d.getMonth()+m,day);if(dateStr(date)>=start)return date;}
  }
  return null;
}
function budPeriodCheckin(){
  const m=budPeriodMoney();if(!m)return '';
  const pay=nextPayInfo();
  return '<div class="card">'+cardHeader('calendar','Finance check-in')+'<p>'+escText(budPeriodLabel(m.range))+'</p><p>'+(m.available===null?'Finish setting up your budget':fmtMoneyExact(m.available)+' remaining spending budget')+'</p><p class="card-cap">'+(pay?'Next scheduled pay: '+escText(pay.name)+' · '+escText(fmtDate(dateStr(pay.date))):'No next payday scheduled')+'</p><button class="stg-btn" onclick="openBudgetWeek()">Open Budget →</button></div>';
}
function budPeriodAllocationsCard(m,payTiles){
  return '<div class="card">'+cardHeader('wallet','Budget allocations')+'<p class="card-cap">'+escText(budPeriodLabel(m.range))+'</p>'+statsSplit([['Bills reserved',fmtMoneyExact(m.reserved)],['Savings allocation',fmtMoneyExact(m.savings)],['Carried in',fmtMoneyExact(m.incoming)]])+'<div class="mt-grid">'+payTiles+'</div></div>';
}
function budPeriodReport(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  const id=hostId+'-period-report';let el=document.getElementById(id);
  if(!el){el=document.createElement('section');el.id=id;el.className='card bp-report';host.prepend(el);}
  const m=budPeriodMoney();if(!m){el.remove();return;}
  el.innerHTML=budPeriodReportHtml();
}
function budPeriodReportHtml(){
  const m=budPeriodMoney();if(!m)return '';
  return cardHeader('wallet','Current budget · '+budPeriodLabel(m.range))+statsSplit([['Income recorded',fmtMoneyExact(m.income)],['Purchases',fmtMoneyExact(m.spent)],['Bills paid',fmtMoneyExact(m.billPaid)]])+'<p class="card-cap">'+(m.incomplete?'Some older weekly totals overlap these dates and cannot be assigned to individual days. ':'')+'Expected pay is excluded. Savings and bill reserves are allocations, not payments. The reports below retain their labelled calendar ranges and legacy weekly basis.</p><button class="stg-btn" onclick="openBudgetWeek()">Review this budget →</button>';
}
function budPeriodExport(){
  const m=budPeriodMoney();if(!m)return null;
  const store=budCyclesLoad(),config=budPeriodConfigAt(store,getLocalDate())||{};
  return {start:m.range.start,end:m.range.end,frequency:config.frequency,
    receivedIncome:m.income,purchases:m.spent,billsPaid:m.billPaid,existingMoneyAllocated:m.opening,
    billReserveRemaining:m.reserved,savingsTarget:m.savings,savingsRecorded:m.savingsRecorded,carriedIn:m.incoming,rolledOut:m.outgoing,
    remainingSpendingBudget:m.available,incompleteLegacyDates:m.incomplete,
    legacyUndatedIncome:m.legacyIncome,legacyUndatedSpending:m.legacySpent,
    basis:'Recorded dated events plus explicitly labelled complete legacy weeks; expected pay and account balances excluded.'};
}
function budPeriodCSVText(m){
  const cell=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
  const rows=[['Budget period',m.range.start,m.range.end],['Metric','Amount'],
    ['Received income',m.income],['Purchases',m.spent],['Bills paid',m.billPaid],['Existing money allocated',m.opening],
    ['Bill reserve remaining',m.reserved],['Savings target',m.savings],['Savings recorded',m.savingsRecorded],['Carried in',m.incoming],
    ['Rolled out',m.outgoing],['Remaining spending budget',m.available],['Incomplete legacy dates',m.incomplete],
    ['Legacy allocations need review',m.allocationReview],['Undated legacy income included',m.legacyIncome],['Undated legacy spending included',m.legacySpent],[],
    ['Dated activity ID','Date','Kind','Amount']];
  m.rows.filter(x=>['income','bill_payment','savings'].includes(x.kind)).forEach(x=>rows.push([x.id,x.date,x.kind,x.amount]));
  m.purchases.forEach(x=>rows.push([x.id,x.date,'purchase',x.amount]));
  return rows.map(row=>row.map(cell).join(',')).join('\r\n');
}
function budPeriodCSV(){
  const p=budPeriodViewed(),m=p&&budPeriodMoney(p);if(!m)return;
  const url=URL.createObjectURL(new Blob([budPeriodCSVText(m)],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='daily-budget-'+p.start+'-'+p.end+'.csv';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function budRecordedRange(start,end){
  const range={id:start+'_'+end,start,end,days:budDateDays(start,end)+1};
  const legacy=budPeriodLegacy(range),m=budPeriodCompute(range,{},ledgerData,txnData,{},legacy);
  m.hasRecords=m.rows.some(r=>['income','bill_payment'].includes(r.kind))||m.purchases.length>0||m.legacyIncome>0||m.legacySpent!==0;
  return m;
}
function budRecordedSpend(start,end){
  const m=budRecordedRange(start,end);return m.hasRecords?budMoneyRound(m.spent+m.billPaid):null;
}
function budCalendarFactsHtml(start,end,title){
  const m=budRecordedRange(start,end);
  return '<section class="card bp-report">'+cardHeader('receipt',title)+
    '<p class="card-cap">'+escText(fmtDate(start))+' – '+escText(fmtDate(end))+'</p>'+
    (m.hasRecords?statsSplit([['Income received',fmtMoneyExact(m.income)],['Purchases',fmtMoneyExact(m.spent)],['Bills paid',fmtMoneyExact(m.billPaid)]]):'<p>No received income or paid expenses recorded in these dates.</p>')+
    (m.incomplete?'<p class="bp-warning bp-note">Older weekly totals cross this calendar boundary. Only dated records and complete legacy weeks are included; the undated remainder stays in weekly history.</p>':'')+
    ((m.legacyIncome||m.legacySpent)?'<p class="bp-note">Includes complete undated legacy weeks: '+fmtMoneyExact(m.legacyIncome)+' income, '+fmtMoneyExact(m.legacySpent)+' variable spending.</p>':'')+
    '<p class="bp-note">Recorded payments only. Scheduled bills, transfers, reserves and expected pay are excluded.</p></section>';
}
function budCalendarMonthHtml(date){
  const start=dateStr(new Date(date.getFullYear(),date.getMonth(),1)),end=dateStr(new Date(date.getFullYear(),date.getMonth()+1,0));
  const today=getLocalDate();
  return budCalendarFactsHtml(start,start<=today&&end>=today?today:end,'Calendar month · recorded money');
}
function budCalendarReport(hostId,kind,date){
  const host=document.getElementById(hostId);if(!host)return;
  const id=hostId+'-recorded';let el=document.getElementById(id);
  if(!el){el=document.createElement('div');el.id=id;host.prepend(el);}
  const year=typeof budViewedYear==='function'?budViewedYear():Number(getLocalDate().slice(0,4));
  el.innerHTML=kind==='month'?budCalendarMonthHtml(date):budCalendarFactsHtml(year+'-01-01',year===Number(getLocalDate().slice(0,4))?getLocalDate():year+'-12-31',year+' · recorded money');
  let history=host.querySelector('.bp-calendar-legacy');
  const nav=host.querySelector(':scope > .week-nav');
  if(nav)host.insertBefore(nav,el);
  if(!history){
    history=document.createElement('details');history.className='bp-calendar-legacy';
    history.open=!budPeriodActive();
    history.innerHTML='<summary>Legacy weekly budget history</summary><p class="bp-note">Original weekly allocations and Monday-based grouping, preserved for reference. These figures use a different basis from dated payments above.</p>';
    Array.from(host.children).filter(child=>child!==el&&child!==nav).forEach(child=>history.appendChild(child));
    host.appendChild(history);
  }
  const sub=document.getElementById(kind==='month'?'month-label-sub':'year-label-sub');if(sub)sub.textContent='Recorded calendar dates';
}
function budStatsCompose(){
  if(!budPeriodActive())return;
  const host=document.getElementById('sub-finance');if(!host)return;
  budPeriodReport('sub-finance');
  const report=document.getElementById('sub-finance-period-report');
  report.innerHTML=budPeriodReportHtml()+budCalendarMonthHtml(localMidnight(getLocalDate()));
  let history=document.getElementById('bp-stats-legacy');
  if(!history){history=document.createElement('details');history.id='bp-stats-legacy';history.className='bp-calendar-legacy';history.innerHTML='<summary>Legacy weekly budget analysis</summary><p class="bp-note">Completed weekly records and their original allocations. These are separate from the dated payment totals above.</p>';host.insertBefore(history,report.nextSibling);}
  ['bs-finrange-wrap','bs-finpic-wrap','bs-trend-wrap-card','bs-week-wrap','bs-catbreak-wrap'].forEach(id=>{const el=document.getElementById(id);if(el&&el.parentElement!==history)history.appendChild(el);});
  host.classList.add('bp-stats-mode');
}
function budPeriodEdit(id){
  const entry=ledgerData.find(x=>x.id===id&&x.manual);if(!entry)return;
  const balanceSignature=typeof acctLinkSignature==='function'?acctLinkSignature():null;
  let saveFailed=false;
  const savings=entry.kind==='savings';
  budPeriodDialog(entry.kind==='income'?'Correct received income':savings?'Correct savings record':'Correct bill payment',
    '<label>Amount<input name="amount" type="number" min="0.01" step="0.01" required value="'+entry.amount+'"></label>'+
    '<label>Date<input name="date" type="date" required max="'+getLocalDate()+'" value="'+escAttr(entry.date)+'"></label>'+
    '<label>Note<input name="note" maxlength="200" value="'+escAttr(entry.note||'')+'"></label>'+
    '<p class="bp-note">'+(savings?'This corrects what you recorded as put aside. It does not move money or change an account balance.':'This corrects the recorded event. Income added through Budget also corrects its weekly history total. Payments linked to an older typed total keep that total and must stay within its week.')+'</p>'+
    (entry.accountLink?'<p class="bp-note">The linked balance changes only if this entry is still after the account’s latest confirmed starting balance. A newer confirmed bank balance is kept.</p>':''));
  document.getElementById('bp-form').onsubmit=e=>{
    e.preventDefault();const f=new FormData(e.target),amount=budMoneyRound(f.get('amount')),date=f.get('date');
    if(saveFailed){budPeriodError('Close and reopen this payment before trying again.');return;}
    if(!(amount>0)||!budDateValid(date)||date>getLocalDate()){budPeriodError('Enter a positive amount and a valid past or current date.');return;}
    try{if(typeof acctLinkedEditCheck==='function')acctLinkedEditCheck(entry,date,balanceSignature);}
    catch(err){budPeriodError(err.message);return;}
    const oldWeek=txnWeekOf(entry.date),newWeek=txnWeekOf(date),field='inc_'+entry.streamId;
    if(entry.kind==='income'&&entry.weekMode==='record_only'&&(oldWeek!==newWeek||amount!==entry.amount)){
      budPeriodError('This payment dates an older weekly total. Correct that total in Weekly history before changing its amount or week.');return;
    }
    const weeks={};
    if(entry.kind==='income'&&entry.weekMode==='add'){
      const oldTotal=Number(budgetData[oldWeek]?.[field])||0;
      if(oldTotal<entry.amount){budPeriodError('The weekly total has changed separately. Review Weekly history before correcting this payment.');return;}
      weeks[oldWeek]={...budgetData[oldWeek],[field]:String(budMoneyRound(oldTotal-entry.amount)),updatedAt:Date.now()};
      const destination=weeks[newWeek]||budgetData[newWeek]||{};
      weeks[newWeek]={...destination,[field]:String(budMoneyRound((Number(destination[field])||0)+amount)),updatedAt:Date.now()};
    }
    Object.assign(entry,{amount,date,note:f.get('note'),weekKey:entry.kind==='income'?newWeek:undefined,updatedAt:Date.now()});
    if(saveLedger()===false){ledgerData=loadLedger();saveFailed=true;budPeriodError('This correction could not be saved. Close and reopen to try again.');return;}
    if(typeof acctIncomeFinishWeeks==='function'){if(!acctIncomeFinishWeeks(weeks))return;}
    else Object.entries(weeks).forEach(([w,value])=>{budgetData[w]=value;budSaveData(w);});
    document.getElementById('bud-period-dialog').close();budPeriodRefresh();
  };
}
function homeCustomiseHint(){
  const el=document.getElementById('home-customise-hint');if(!el)return;
  el.innerHTML=profileData.homeCustomiseSeen?'':'<span>Make this space yours: show, hide and arrange cards.</span><button aria-label="Dismiss customisation hint" onclick="homeCustomiseDismiss()">×</button>';
}
function homeCustomiseDismiss(){
  profileData.homeCustomiseSeen=1;localStorage.setItem('daily_profile',JSON.stringify(profileData));syncProfileToFirebase();homeCustomiseHint();
}

function budPeriodDaysLeft(p){
  const today=getLocalDate();return today<p.start||today>p.end?0:budDateDays(today,p.end)+1;
}
function budPeriodCardMode(){
  const p=budPeriodViewed();return !!(p&&!budLegacyOpen&&(!!budPeriodSelected||!budPeriodMoney(p).record.inheritedWeeklyPlan));
}
function budPeriodOverviewMoney(m){
  return {period:m.range,monday:localMidnight(m.range.start),key:m.range.start,
    week:{var_goal:m.record.goal},income:m.funded,committed:m.reserved,spent:m.spent+m.billPaid,saved:m.savingsCommitted??m.savings,
    available:m.available,variableSpent:m.spent};
}
function budPeriodForecast(m){
  const pay=nextPayInfo();if(!pay)return null;
  const today=localMidnight(getLocalDate()),until=localMidnight(budDateAdd(dateStr(pay.date),-1));
  const bills=until<today?[]:billOccurrences(today,until),scheduled=bills.reduce((s,b)=>s+b.amount,0);
  const paid={},used={};m.rows.filter(x=>x.kind==='bill_payment').forEach(x=>paid[x.fixCatId]=(paid[x.fixCatId]||0)+Number(x.amount||0));
  let addBack=0;
  bills.forEach(b=>{const id=b.cat?.id;if(b.kind!=='charge'||!id||used[id]||dateStr(b.date)>m.range.end)return;
    used[id]=true;const due=bills.filter(x=>x.kind==='charge'&&x.cat?.id===id&&dateStr(x.date)<=m.range.end).reduce((s,x)=>s+x.amount,0);
    addBack+=Math.min(due,Math.max(0,Number(m.record.reserves?.[id]||0)-(paid[id]||0)));});
  // Do not extrapolate a period allocation beyond its own end.
  const unpriced=bills.filter(b=>b.amount===null).length;
  const projected=m.available===null||unpriced||dateStr(until)>m.range.end?null:budMoneyRound(m.available+addBack-scheduled);
  return {pay,until,bills,scheduled,addBack,unpriced,available:m.available,projected,period:true};
}
function budPeriodPaintMoney(m){
  // A count-up started before cloud restore must not overwrite the restored figures later.
  const put=(id,text)=>{const el=document.getElementById(id);if(el){if(el._countUpFrame){cancelAnimationFrame(el._countUpFrame);el._countUpFrame=null;}el.textContent=text;}};
  const savingsCommitted=m.savingsCommitted??m.savings,avail=m.available,used=m.spent+m.billPaid+m.reserved+savingsCommitted+m.outgoing;
  put('bud-hero-avail',avail===null?'—':fmtMoneyExact(avail));
  put('bud-hero-avail-lbl',avail!==null&&avail<0?'Over budget':'Available to spend');
  put('bud-hero-income-note',fmtMoneyExact(m.income)+' income'+(m.opening+m.incoming?' · '+fmtMoneyExact(m.opening+m.incoming)+' allocated':'') );
  put('bud-hero-spent',fmtMoneyExact(m.spent+m.billPaid));put('bud-hero-committed',fmtMoneyExact(m.reserved));put('bud-hero-saved',fmtMoneyExact(m.savingsRecorded??m.savings));
  put('bud-hero-pace',m.incomplete?'Older weekly totals cross these dates; check income and spending dates.':budPaceText(avail,budPeriodDaysLeft(m.range)));
  put('week-status-pill-hero',avail===null?'Check dates / income':avail<0?'⚠ Over budget':'✓ On track');
  put('budget-bar-label-l',fmtMoneyExact(used)+' allocated');put('budget-bar-label-r',m.funded?Math.round(used/m.funded*100)+'% of funds':'');
  const bar=document.getElementById('budget-bar');if(bar)bar.style.width=(m.funded?Math.min(100,Math.max(0,used/m.funded*100)):0)+'%';
  put('calc-variable',fmtMoneyExact(m.spent));put('sum-var',fmtMoneyExact(m.spent));
  const fixedLabel=fmtMoneyExact(m.reserved+m.billPaid);
  put('sum-inc',fmtMoneyExact(m.income));put('sum-fix',fixedLabel);put('bud-fixed-allowance',fixedLabel);put('plan-fix-sum',fixedLabel);
  put('sav-head-sum',fmtMoneyExact(m.savings));put('plan-avail',avail===null?'—':fmtMoneyExact(avail+m.spent));put('sum-plan',avail===null?'—':fmtMoneyExact(avail+m.spent));
  updateVarGoalCard(m.spent);
  if(budPeriodCardMode()){
    put('sav-goal-label','Allocation for '+budPeriodLabel(m.range));
    const goal=document.getElementById('vargoal-defaultline');if(goal)goal.textContent='';
    const pace=document.getElementById('vargoal-pace');if(pace&&!budPeriodDaysLeft(m.range))pace.textContent='';
  }
}

// Keep the existing card shells, column order, disclosures and expense editor. Only
// the rows whose dates span several weeks need a period-aware reader/editor.
function budPeriodHeading(period,store){
  const config=budPeriodConfigAt(store,period.start);
  const full=budPeriodRange(config,period.start,0);
  if(full?.start===period.start&&full.end===period.end){
    const labels={weekly:'Weekly budget',fortnightly:'Fortnightly budget',monthly:'Monthly budget',semimonthly:'Twice-monthly budget',custom:'Custom budget'};
    return labels[config.frequency]||'Budget period';
  }
  return period.days+'-day budget';
}
function budPeriodRenderCards(){
  const p=budPeriodViewed(),m=budPeriodMoney(p),r=m.record;
  const put=(id,text)=>{const el=document.getElementById(id);if(el)el.textContent=text;};
  put('week-label-main',budPeriodHeading(p,budCyclesLoad()));
  const dateOptions={weekday:'short',day:'numeric',month:'short'};
  if(p.start.slice(0,4)!==getLocalDate().slice(0,4)||p.start.slice(0,4)!==p.end.slice(0,4))dateOptions.year='numeric';
  const bounds=p.start===p.end?[p.start]:[p.start,p.end];
  const dates=bounds.map(date=>localMidnight(date).toLocaleDateString('en-AU',dateOptions)).join(' – ');
  put('week-label-sub',dates);put('bud-compact-week',budPeriodLabel(p));
  document.getElementById('week-next-btn').style.opacity='1';document.getElementById('bud-compact-next').style.opacity='1';
  document.getElementById('week-edit-btn').style.display='none';
  document.getElementById('bud-hero-act').innerHTML='<button class="bud-hero-add" onclick="openTxnModal({date:getLocalDate()})"><span class="bud-hero-add-plus">+</span>Add expense</button>';
  document.getElementById('bud-spend-card').innerHTML=renderSpendCard({var_goal:r.goal??null},true).replaceAll('weekly goal','period goal').replaceAll('this week','this period').replaceAll('This week','This period');
  document.getElementById('bud-setup-card').innerHTML='';
  document.getElementById('bud-fix-body').innerHTML=budPeriodFixedRows(m);
  document.querySelector('#bud-fixed-card .bud-head-unit').textContent='/period';
  document.getElementById('bud-plan-card').classList.add('is-period-recording');
  document.querySelector('#bud-plan-card .bud-head-label span').textContent='Money in & saved';
  document.getElementById('bud-plan-inc').innerHTML=budPeriodRecordActivity(m);
  budMoneyViewApply();
  const sav=document.getElementById('sav-amount');sav.disabled=false;sav.value=r.savings||'';sav.style.opacity='1';
  document.getElementById('sav-status').innerHTML='';
  const notes=document.getElementById('week-notes');notes.disabled=false;notes.value=r.notes||'';notes.placeholder='What happened this period?';
  put('closeout-sum',r.finished?'Finished':'Open');put('save-week-hint','Save your notes and mark this budget period reviewed.');
  document.getElementById('save-week-btn').style.display='block';put('save-week-btn',r.finished?'✓ Period finished — tap to update':'Finish period');
  document.getElementById('save-week-msg').style.display='none';
  document.querySelector('#bud-closeout-card .bud-head-label span').textContent='Close out period';
  document.getElementById('closeout-state').innerHTML=tstat(r.finished?'pos':'warn',r.finished?'Period finished':'Not finished yet',r.finished?'check':'flat',true);
  let extra=document.getElementById('bud-period-tools');if(!extra){extra=document.createElement('div');extra.id='bud-period-tools';document.getElementById('bud-tools-card').appendChild(extra);}
  extra.innerHTML='<div class="bud-spend-tools"><button class="bud-edit-btn" onclick="budPeriodAdjust()">Budget settings</button><button class="bud-edit-btn" onclick="budPeriodRollover()">Rollover</button><button class="bud-edit-btn" onclick="budPeriodCSV()">Export period</button></div>'+budPeriodArchiveHtml();
  _budSecOpen.add('inc');budSecApply();budPeriodPaintMoney(m);renderOutlookCard(m.available,{});
  renderPrevWeeks();renderBudgetConfig();loadCCInput();renderDueBanner(localMidnight(p.start));budApplyLayout();restoreBudgetCollapseState();
  if(budgetView==='overview')renderBudgetOverview();else if(budgetView==='plan')renderPlan();
}
function budPeriodSaveFields(finish){
  if(S.view!=='budget'||budgetView!=='week')return;
  const p=budPeriodViewed(),store=budCyclesLoad(),old=store.periods[p.id]||{},displayed=budPeriodInheritedPlan(p,old),next={...old,start:p.start,end:p.end};
  const displayedReserves=displayed.reserves||budPeriodSuggestedReserves(p);
  next.reserves={...displayedReserves};
  delete next.zeroFixedPlan;delete next.zeroFixedConfirmed;delete next.automaticFixedRepair;delete next.provisionalFixedPlan;
  const capture=(id,key)=>{const el=document.getElementById(id);if(el)next[key]=key==='notes'?el.value:el.value===''?null:budMoneyRound(el.value);};
  capture('sav-amount','savings');capture('vargoal-input','goal');capture('week-notes','notes');
  document.querySelectorAll('[data-period-reserve]').forEach(el=>{next.reserves={...(next.reserves||{}),[el.dataset.periodReserve]:budMoneyRound(el.value)};});
  if(finish)next.finished=true;
  const reservesChanged=Object.entries(next.reserves).some(([id,n])=>Number(n||0)!==Number(displayedReserves[id]||0));
  const savingChanged=Number(next.savings||0)!==Number(old.savings||0);
  if((next.notes||'')===(old.notes||'')&&(next.goal??null)===(old.goal??null)&&!reservesChanged&&!savingChanged&&!!next.finished===!!old.finished)return;
  if(reservesChanged||savingChanged)next.allocationsReviewed=true;
  next.updatedAt=Date.now();store.periods[p.id]=next;
  if(budCyclesSave(store)===false){
    showToast('Budget edits could not be saved on this device. Try again.');
    return false;
  }
}
function budPeriodFixedRows(m){
  const rows=activeCats(loadFixCats()).map(c=>{const amount=Number(m.record.reserves?.[c.id])||0;return '<div class="bud-row bud-cat-row">'+budCatNameHtml('fix',c,true,false)+
    '<span class="bud-fixed-snapshot" aria-label="Calculated allowance '+escAttr(fmtMoneyExact(amount))+'">'+fmtMoneyExact(amount)+'</span></div>';}).join('');
  return '<div class="bud-spend-tools"><button class="bud-edit-btn" onclick="openBudgetEditor()">Manage recurring bills</button></div>'+rows+
    '<button class="bud-record-action bud-bill-payment" onclick="budPeriodRecord(\'bill_payment\')">+ Record bill payment</button>'+
    m.rows.filter(x=>x.kind==='bill_payment').map(x=>'<button class="txn-item" data-entry-id="'+escAttr(x.id)+'" onclick="budPeriodEdit(this.dataset.entryId)"><span>'+escText(loadFixCats().find(c=>c.id===x.fixCatId)?.name||'Bill')+' · '+escText(fmtDate(x.date))+'</span><span>'+fmtMoneyExact(x.amount)+'</span></button>').join('');
}
function budPeriodArchiveFixed(id){
  const c=loadFixCats().find(x=>x.id===id);if(!c)return;
  const ok=typeof confirm!=='function'||confirm('Archive “'+catLabel(c)+'”? It will leave current and future Budget lists, while past amounts and payment history stay available.');
  if(!ok)return;
  if(typeof budSaveDraft==='function')budSaveDraft();
  catArchive('fix',id,true);
  if(typeof showToast==='function')showToast(catLabel(c)+' archived. Past Budget history was kept.');
}
function budPeriodVarRows(){
  const m=budPeriodMoney(budPeriodViewed()),cats=loadVarCats(),ids=new Set([...activeCats(cats).map(c=>c.id),...m.purchases.map(x=>x.catId)]);
  return [...ids].map(id=>{const c=cats.find(c=>c.id===id)||{id,name:'Archived category'},rows=m.purchases.filter(x=>x.catId===id),total=rows.reduce((s,x)=>s+Number(x.amount||0),0);
    return '<div class="bud-row bud-cat-row">'+budCatNameHtml('var',c,true,budEditMode.var)+'<button class="bud-row-calc txn-total" data-cat="'+escAttr(id)+'" onclick="txnToggleCat(this.dataset.cat)">'+fmtMoneyExact(total)+'<span class="txn-count">'+rows.length+'</span></button>'+(budEditMode.var?'<button class="delete-cat-btn" data-type="var" data-id="'+escAttr(id)+'" aria-label="Remove category">×</button>':'')+'</div>'+
      (_txnOpenCats.has(id)?'<div class="txn-list">'+rows.map(x=>'<button class="txn-item" data-id="'+escAttr(x.id)+'" onclick="openTxnModal({id:this.dataset.id})"><span class="txn-item-l"><span class="txn-item-name">'+escText(x.merchant||'Expense')+'</span><span class="txn-item-meta">'+escText(fmtDate(x.date))+'</span></span><span class="txn-item-amt">'+fmtMoneyExact(x.amount)+'</span></button>').join('')+'<button class="txn-add-inline" data-cat="'+escAttr(id)+'" onclick="openTxnModal({catId:this.dataset.cat})">+ Add expense</button></div>':'');
  }).join('')+(m.legacySpent?'<p class="bp-note">'+fmtMoneyExact(m.legacySpent)+' from complete weekly totals; retained in weekly history.</p>':'')+
    '<div class="bud-row"><span>Total variable</span><span id="calc-variable">'+fmtMoneyExact(m.spent)+'</span></div>'+(budEditMode.var?'<button class="add-cat-btn" data-type="var">+ Add variable expense</button>':'');
}
function budPeriodDaySpend(){
  const p=budPeriodViewed(),m=budPeriodMoney(p),out={days:[],dated:0,carry:0,carryCount:0,undated:m.legacySpent,txnCount:0,max:0,busiest:null};
  for(let i=0;i<p.days;i++){
    const key=budDateAdd(p.start,i),dt=localMidnight(key),txns=m.purchases.filter(x=>x.date===key&&!txnIsCarryRecord(x)),total=txns.reduce((s,x)=>s+Number(x.amount||0),0);
    const row={key,dt,name:dt.toLocaleDateString('en-AU',{weekday:'short'}),txns,total};out.days.push(row);out.dated+=total;out.txnCount+=txns.length;
    if(total>out.max){out.max=total;out.busiest=row;}
  }
  m.purchases.filter(txnIsCarryRecord).forEach(x=>{out.carry+=Number(x.amount||0);out.carryCount++;});return out;
}
function budPeriodEssentialHtml(){return budEssentialLineHtml(budEssentialSummary(budPeriodMoney(budPeriodViewed()).purchases),'this period');}
function budPeriodLiveMoney(){
  const m=budPeriodMoney(budPeriodViewed()),r={...m.record,reserves:{...(m.record.reserves||{})}};
  if(S.view==='budget'&&budgetView==='week'){
    const sav=document.getElementById('sav-amount');if(sav)r.savings=budMoneyRound(sav.value);
    document.querySelectorAll('[data-period-reserve]').forEach(el=>r.reserves[el.dataset.periodReserve]=budMoneyRound(el.value));
  }
  return budPeriodCompute(m.range,r,ledgerData,txnData,budCyclesLoad().periods,budPeriodLegacy(m.range));
}

const DAILY_UPDATE_PAGES=[
  {id:'finance',label:'Finance',title:'See your money clearly',body:'Choose a budget period that fits. Your money shows spending, income and savings for the dates you choose.'},
  {id:'home',label:'Home',title:'Home, your way',body:'Weather, progress and your weekly review, together. Choose your cards, arrange them your way, and add Planner when you want it.'},
  {id:'planner',label:'Planner',title:'Make plans happen',body:'Plan actions alongside bills and workouts. Give a weekly priority a date, then move it or mark it done.'}
];
let dailyUpdatePage=0,dailyUpdateObserver=null,dailyUpdateFrame=0;
function dailyUpdateArt(id){
  if(id==='finance')return '<div class="du-visual du-visual-finance"><div class="du-mini-top"><span>Finance</span><small>This month ⌄</small></div><div class="du-fin-hero"><span>Available this period</span><strong>$420</strong></div><div class="du-fin-card"><span>Your money</span><div class="du-fin-values"><div><span>Spent</span><strong>$580</strong></div><div><span>Income</span><strong>$1,200</strong></div></div><div class="du-fin-bars">'+[24,42,30,65,38,80,46,58,90,44,68,52].map(n=>'<i style="--height:'+n+'%"></i>').join('')+'</div></div></div>';
  if(id==='home')return '<div class="du-visual du-visual-home"><div class="du-mini-top"><span>Your day, together</span><small>Home</small></div><div class="du-home-grid"><div class="du-home-weather"><small>Sydney</small><strong>22°</strong><span>Mainly clear</span></div><div class="du-home-training"><small>Training</small><strong>Full body A</strong><span>Next workout</span></div><div class="du-home-review"><small>Weekly review</small><strong>Make time for you</strong></div><div class="du-home-planner"><small>Planner <span>Optional</span></small><strong>2 next actions</strong></div></div><div class="du-home-customise"><span>⠿</span><span>Customise Home</span><b>＋</b></div></div>';
  return '<div class="du-visual du-visual-planner"><div class="du-mini-top"><span>Planner</span><small>Week</small></div><div class="du-week-days">'+[['M','16'],['T','17'],['W','18'],['T','19'],['F','20'],['S','21'],['S','22']].map(([name,date],i)=>'<span'+(i===1?' class="selected"':'')+'><small>'+name+'</small><b>'+date+'</b></span>').join('')+'</div><div class="du-planner-action"><i></i><div><small>Tuesday · Your priority</small><strong>Book the bike service</strong></div></div><div class="du-planner-done"><i>✓</i><span>One thing done</span></div><div class="du-planner-nav"><span>Home</span><span>Finance</span><span class="active">Planner</span></div></div>';
}
function dailyUpdateIdentity(){
  return String(typeof localStorage!=='undefined'&&localStorage.scope||'guest')+'|'+String(typeof auth!=='undefined'&&auth?.currentUser?.uid||'guest');
}
function dailyUpdateReady(){
  const signedIn=typeof auth!=='undefined'&&!!auth?.currentUser;
  const scoped=typeof localStorage!=='undefined'&&/^user:/.test(localStorage.scope||'');
  return typeof profileData!=='undefined'&&!!profileData.onboardingVersion&&
    !((signedIn||scoped)&&!(typeof _cloudWorkoutReady!=='undefined'&&_cloudWorkoutReady));
}
function dailyUpdatePopupEligible(){
  return dailyUpdateReady()&&(Number(profileData.budgetRhythmSeen)||0)<DAILY_UPDATE_VERSION;
}
function dailyUpdatePopupRemove(){
  if(dailyUpdateObserver){dailyUpdateObserver.disconnect();dailyUpdateObserver=null;}
  if(dailyUpdateFrame){cancelAnimationFrame(dailyUpdateFrame);dailyUpdateFrame=0;}
  const popup=document.getElementById('daily-update-dialog');if(popup){if(popup.open)popup.close();popup.remove();}
}
function dailyUpdatePopupBlocked(){
  const ob=document.getElementById('onboarding-overlay');
  if(ob&&!ob.classList.contains('hidden'))return true;
  if(document.querySelector('dialog[open],#whats-new-overlay'))return true;
  return [...document.querySelectorAll('.modal-overlay:not(.hidden),.app-overlay,[aria-modal="true"]')].some(el=>{
    if(el.inert||el.closest?.('[inert]')||el.getAttribute?.('aria-hidden')==='true'||!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')return false;
    if(el.id==='side-menu'&&el.classList.contains('open'))return true;
    const rect=el.getBoundingClientRect?.();
    return !rect||(rect.right>0&&rect.left<innerWidth&&rect.bottom>0&&rect.top<innerHeight);
  });
}
function dailyUpdatePopupWait(force){
  if(dailyUpdateObserver||typeof MutationObserver==='undefined')return;
  const owner=dailyUpdateIdentity();
  dailyUpdateObserver=new MutationObserver(()=>{
    if(dailyUpdateFrame)return;
    dailyUpdateFrame=requestAnimationFrame(()=>{
      dailyUpdateFrame=0;
      if(owner!==dailyUpdateIdentity()){dailyUpdatePopupRemove();return;}
      dailyUpdatePopupCheck(force);
    });
  });
  dailyUpdateObserver.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','open']});
}
function dailyUpdatePopupCheck(force=false){
  const current=document.getElementById('daily-update-dialog');
  if(current){
    if(current.dataset.owner!==dailyUpdateIdentity()||(!current.dataset.preview&&!dailyUpdatePopupEligible()))dailyUpdatePopupRemove();
    return;
  }
  if(!dailyUpdateReady()||(!force&&!dailyUpdatePopupEligible())){dailyUpdatePopupRemove();return;}
  if(dailyUpdatePopupBlocked()){dailyUpdatePopupWait(force);return;}
  if(dailyUpdateObserver){dailyUpdateObserver.disconnect();dailyUpdateObserver=null;}
  const d=document.createElement('dialog');d.id='daily-update-dialog';d.className='daily-update-dialog';
  d.dataset.owner=dailyUpdateIdentity();if(force)d.dataset.preview='true';
  d.setAttribute('aria-labelledby','daily-update-title');
  d.innerHTML='<div class="du-head"><span>New in Daily</span><button type="button" aria-label="Dismiss updates" onclick="dailyUpdateDismiss()">×</button></div>'+
    '<div class="du-page" id="daily-update-page" tabindex="0" aria-live="polite"><span class="du-kicker" id="daily-update-kicker"></span><div id="daily-update-art" aria-hidden="true"></div><h2 id="daily-update-title"></h2><p id="daily-update-copy"></p></div>'+
    '<div class="du-dots" aria-label="Update pages">'+DAILY_UPDATE_PAGES.map((_,i)=>'<button type="button" aria-label="Update '+(i+1)+' of '+DAILY_UPDATE_PAGES.length+'" onclick="dailyUpdateGo('+i+')"></button>').join('')+'</div>'+
    '<div class="du-foot"><button class="stg-btn" id="daily-update-back" onclick="dailyUpdateGo(dailyUpdatePage-1)">Back</button><span id="daily-update-count"></span><button class="stg-btn primary" id="daily-update-next" onclick="dailyUpdateNext()">Next</button></div>';
  d.addEventListener('cancel',e=>{e.preventDefault();dailyUpdateDismiss();});
  d.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();dailyUpdateGo(dailyUpdatePage+(e.key==='ArrowRight'?1:-1));}});
  let start=null;
  const page=d.querySelector('.du-page');
  page.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY};});
  page.addEventListener('pointerup',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)dailyUpdateGo(dailyUpdatePage+(dx<0?1:-1));});
  page.addEventListener('pointercancel',()=>{start=null;});
  document.body.appendChild(d);dailyUpdatePage=0;dailyUpdateGo(0);d.showModal();
}
function dailyUpdateGo(n){
  const d=document.getElementById('daily-update-dialog');if(!d)return;
  dailyUpdatePage=Math.max(0,Math.min(DAILY_UPDATE_PAGES.length-1,n));const p=DAILY_UPDATE_PAGES[dailyUpdatePage];
  d.querySelector('#daily-update-art').innerHTML=dailyUpdateArt(p.id);d.querySelector('#daily-update-kicker').textContent=p.label;
  d.dataset.page=p.id;
  d.querySelector('#daily-update-title').textContent=p.title;d.querySelector('#daily-update-copy').textContent=p.body;
  d.querySelector('#daily-update-count').textContent=(dailyUpdatePage+1)+' / '+DAILY_UPDATE_PAGES.length;
  d.querySelector('#daily-update-back').disabled=dailyUpdatePage===0;
  d.querySelector('#daily-update-next').textContent=dailyUpdatePage===DAILY_UPDATE_PAGES.length-1?'Got it':'Next';
  d.querySelectorAll('.du-dots button').forEach((el,i)=>el.setAttribute('aria-current',i===dailyUpdatePage?'step':'false'));
  d.querySelector('#daily-update-page').scrollTop=0;
}
function dailyUpdateNext(){if(dailyUpdatePage===DAILY_UPDATE_PAGES.length-1)dailyUpdateDismiss();else dailyUpdateGo(dailyUpdatePage+1);}
