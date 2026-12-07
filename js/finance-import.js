'use strict';

// Local, review-first CSV handling. Files and drafts never leave the browser.
function acctFinCsvParse(text){
  if(typeof text!=='string'||text.length>262144)throw new Error('Use a CSV of 256 KB or less.');
  text=text.replace(/^\uFEFF/,'');const rows=[];let row=[],field='',quoted=false,closed=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(quoted){if(ch==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=ch;continue;}
    if(ch==='"'){if(field.trim()||closed)throw new Error('A CSV quote is misplaced.');field='';quoted=true;continue;}
    if(ch===','||ch==='\n'||ch==='\r'){
      row.push(field.trim());field='';closed=false;
      if(ch!==','){if(row.some(v=>v!==''))rows.push(row);row=[];if(ch==='\r'&&text[i+1]==='\n')i++;}
      continue;
    }
    if(closed&&ch.trim())throw new Error('Unexpected text after a quoted CSV field.');field+=ch;
  }
  if(quoted)throw new Error('A quoted CSV field is not closed.');row.push(field.trim());if(row.some(v=>v!==''))rows.push(row);
  if(rows.length<2)throw new Error('Include a header and at least one data row.');if(rows.length>301)throw new Error('Review at most 300 rows at a time.');
  const headers=rows.shift().map(s=>s.toLowerCase().replace(/[\s-]+/g,'_'));
  if(headers.some(h=>!h)||new Set(headers).size!==headers.length)throw new Error('Column headers must be unique and non-empty.');
  return rows.map((values,i)=>{if(values.length!==headers.length)throw new Error('Row '+(i+2)+' has a different number of columns.');return Object.fromEntries(headers.map((h,j)=>[h,values[j]]));});
}
function acctFinCsvDate(value){
  const text=String(value||'').trim(),m=text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/),date=m?m[3]+'-'+m[2]+'-'+m[1]:text;
  if(!budDateValid(date))throw new Error('Use dates as YYYY-MM-DD or DD/MM/YYYY.');return date;
}
function acctFinCsvMoney(value,optional){return acctMoney(String(value??'').replace(/^\$/,'').replace(/,/g,''),optional);}
function acctFinStatementExtra(record,input){
  for(const key of ['openingBalance','purchases','printedRepayments','credits'])if(input[key]!==undefined)record[key]=acctMoney(input[key],true);
  if(input.periodStart!==undefined){if(input.periodStart&&(!budDateValid(input.periodStart)||input.periodStart>record.statementDate))throw new Error('The statement period must start on or before its statement date.');record.periodStart=input.periodStart||'';}
  if(input.sourceName!==undefined)record.sourceName=String(input.sourceName).trim().slice(0,160);
  return record;
}
function acctFinStatementEquation(r){
  if(!['openingBalance','purchases','printedRepayments','credits','interest','fees'].every(k=>r[k]!==undefined&&r[k]!==null))return null;
  return (acctFinCents(r.openingBalance)+acctFinCents(r.purchases)+acctFinCents(r.interest)+acctFinCents(r.fees)-acctFinCents(r.printedRepayments)-acctFinCents(r.credits)-acctFinCents(r.statementBalance))/100;
}
function acctFinStatementFacts(r){
  const labels={openingBalance:'Opening',purchases:'Purchases',printedRepayments:'Printed repayments',credits:'Credits'},parts=Object.keys(labels).filter(k=>r[k]!==undefined&&r[k]!==null).map(k=>labels[k]+' '+fmtMoneyExact(r[k]));
  const difference=acctFinStatementEquation(r);
  return (parts.length?'<small>'+parts.join(' · ')+'</small>':'')+(difference!==null?'<small'+(difference?' class="fin-warning"':'')+'>'+(difference?'Statement components differ from closing by '+fmtMoneyExact(difference)+'. Check for missing charges or adjustments.':'Statement components match the closing balance.')+'</small>':'')+(r.sourceName?'<small>Source: '+escText(r.sourceName)+'</small>':'');
}
function acctFinStatementCsvRows(account,text,sourceName){
  const seen=new Map();
  return acctFinCsvParse(text).map((row,i)=>{
    try{
      const input={statementDate:acctFinCsvDate(row.statement_date),dueDate:acctFinCsvDate(row.due_date),balance:String(acctFinCsvMoney(row.closing_balance)),
        minimum:row.minimum||'',interest:row.interest||'',fees:row.fees||'',status:row.status||'historical',sourceName:row.source||sourceName||''};
      for(const [csv,key] of [['opening_balance','openingBalance'],['purchases','purchases'],['repayments','printedRepayments'],['credits','credits']])if(row[csv]!==undefined)input[key]=row[csv];
      if(row.period_start)input.periodStart=acctFinCsvDate(row.period_start);
      for(const k of ['minimum','interest','fees','openingBalance','purchases','printedRepayments','credits'])if(input[k]!==undefined)input[k]=input[k]===''?'':String(acctFinCsvMoney(input[k]));
      if(seen.has(input.statementDate)){const same=JSON.stringify(seen.get(input.statementDate))===JSON.stringify(input);return {row:i+2,input,status:same?'duplicate':'conflict',message:same?'Repeated CSV row — skipped':'Repeated statement date with different figures. Review this CSV before importing.'};}
      const old=acctFinStatements(account).find(r=>r.statementDate===input.statementDate||(!r.statementDate&&r.dueDate===input.dueDate&&r.statementBalance===Number(input.balance)));
      if(old){const same=old.dueDate===input.dueDate&&Number(old.statementBalance)===Number(input.balance)&&['minimum','interest','fees','openingBalance','purchases','printedRepayments','credits'].every(k=>input[k]===undefined||input[k]===''||old[k]!==null&&old[k]!==undefined&&Number(old[k])===Number(input[k]));
        return {row:i+2,input,status:same?'duplicate':'conflict',message:same?'Already recorded — skipped':'Same statement date has different figures. Correct the existing record instead.'};}
      acctStatementBuild(account,input);seen.set(input.statementDate,input);return {row:i+2,input,status:'ready',message:'Ready for review'};
    }catch(e){return {row:i+2,status:'error',message:e.message};}
  });
}
function acctFinStatementImportBuild(list,id,rows){
  const next=acctFinClone(list),index=next.findIndex(a=>a.id===id);if(index<0||next[index].archivedAt)throw new Error('Choose an active account.');
  if(!rows.length)throw new Error('Select at least one valid new statement.');
  // Date order makes multiple current statements archive earlier ones predictably.
  for(const row of rows.slice().sort((a,b)=>a.input.statementDate.localeCompare(b.input.statementDate))){if(row.status!=='ready')throw new Error('Only valid new rows may be imported.');next[index]=acctStatementBuild(next[index],row.input);}
  return next;
}
function acctFinStatementImportOpen(id){
  const a=loadAccounts().find(a=>a.id===id);if(!a)return;
  acctToolDraft={kind:'statement-import',id,signature:acctLinkSignature(),rows:[]};
  acctToolForm('Import statement history','<p>Use a CSV with statement_date, due_date and closing_balance. Optional columns: minimum, interest, fees, status (historical / current / paid), opening_balance, purchases, repayments, credits, period_start and source. Dates use YYYY-MM-DD or DD/MM/YYYY.</p>'+
    '<p>Importing statement figures never changes balances, spending or income. Printed repayment totals are reference figures, not new payments.</p>'+
    '<button type="button" class="stg-btn" onclick="acctFinStatementTemplate()">Download CSV template</button>'+
    '<div class="stg-field"><label for="fin-import-file">CSV file (optional)</label><input id="fin-import-file" type="file" accept=".csv,text/csv" onchange="acctFinImportFile(this)"></div>'+
    '<div class="stg-field"><label for="fin-import-text">Or paste CSV</label><textarea id="fin-import-text" rows="7" maxlength="262144" oninput="acctFinImportTextChanged()"></textarea></div>'+
    '<button type="button" class="stg-btn" onclick="acctFinStatementImportReview()">Review rows</button><div id="fin-import-preview"></div>',
    'acctFinStatementImportConfirm','Import selected statements');
  acctFinClearStatementReview();
}
function acctFinClearStatementReview(){
  acctToolDraft.rows=[];
  acctToolDraft.reviewText=null;
  const preview=document.getElementById('fin-import-preview');
  preview.replaceChildren();
  preview.closest('form').querySelector('button[type="submit"]').disabled=true;
}
function acctFinImportTextChanged(){
  if(acctToolDraft?.kind!=='statement-import')return;
  acctToolDraft.fileRead=null;
  acctToolDraft.sourceName='';
  acctFinClearStatementReview();
  document.getElementById('acct-tools-error').textContent='';
}
async function acctFinImportFile(input){
  const draft=acctToolDraft,file=input.files?.[0];if(draft?.kind!=='statement-import'||!file)return;
  acctFinImportTextChanged();
  draft.fileRead=file;
  const field=document.getElementById('fin-import-text');
  field.value='';
  try{
    if(file.size>262144)throw new Error('Use a CSV of 256 KB or less.');
    const text=await file.text();
    if(acctToolDraft!==draft||draft.fileRead!==file)return;
    field.value=text;draft.sourceName=file.name;
    document.getElementById('fin-import-preview').textContent='File loaded. Select Review rows before saving.';
  }catch(e){
    if(acctToolDraft===draft&&draft.fileRead===file)document.getElementById('acct-tools-error').textContent=e.message;
  }
}
function acctFinStatementImportReview(){
  const d=acctToolDraft;if(d?.kind!=='statement-import')return;
  acctFinClearStatementReview();
  try{
    acctFinGuard(d);
    const text=document.getElementById('fin-import-text').value;
    d.rows=acctFinStatementCsvRows(loadAccounts().find(a=>a.id===d.id),text,d.sourceName);
    d.reviewText=text;
    document.getElementById('fin-import-preview').closest('form').querySelector('button[type="submit"]').disabled=!d.rows.some(row=>row.status==='ready');
    document.getElementById('fin-import-preview').innerHTML=d.rows.map((r,i)=>'<div class="acct-record"><label><input type="checkbox" data-import-row="'+i+'"'+(r.status==='ready'?' checked':' disabled')+'> Row '+r.row+'</label><span>'+escText(r.input?.statementDate||'')+(r.input?' · '+fmtMoneyExact(Number(r.input.balance)):'')+'</span><small>'+escText(r.message)+'</small></div>').join('');document.getElementById('acct-tools-error').textContent='';
  }catch(e){document.getElementById('acct-tools-error').textContent=e.message;}
}
function acctFinStatementImportConfirm(){
  const d=acctToolDraft;if(d?.kind!=='statement-import')return false;
  if(d.reviewText!==document.getElementById('fin-import-text').value){document.getElementById('acct-tools-error').textContent='Review the current CSV before importing.';return false;}
  const selected=[...document.querySelectorAll('[data-import-row]:checked')].map(el=>d.rows[Number(el.dataset.importRow)]);
  return acctFinAccountSave(list=>acctFinStatementImportBuild(list,d.id,selected));
}
function acctFinDownload(filename,text,type){const url=URL.createObjectURL(new Blob([text],{type:type||'application/json'})),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function acctFinStatementTemplate(){acctFinDownload('daily-statements-template.csv','statement_date,due_date,closing_balance,minimum,interest,fees,status,opening_balance,purchases,repayments,credits,period_start,source\n2026-09-16,2026-10-12,400,20,0,0,historical,300,200,100,0,2026-08-17,Example statement\n','text/csv');}

function acctFinReportAmount(value){
  if(typeof value!=='number'&&(typeof value!=='string'||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())))return null;
  try{return acctFinMoney(value);}catch{return null;}
}

function acctFinReportBalances(account,from,to){
  let opening=null,closing=null;
  // Ordinary readings on the first day may already include that day's spending.
  // Only an explicitly recorded opening can establish the start from that date.
  for(const entry of Array.isArray(account.history)?account.history:[]){
    if(!entry||!budDateValid(entry.date)||entry.date>to||entry.kind==='available')continue;
    const amount=acctFinReportAmount(entry.balance);
    if(amount===null)continue;
    const reading={amount,recordedOn:entry.date};
    if(entry.kind)reading.kind=entry.kind;
    const newer=previous=>!previous||entry.date>previous.recordedOn||
      (entry.date===previous.recordedOn&&(entry.kind!=='opening'||previous.kind==='opening'));
    if((entry.date<from||(entry.date===from&&entry.kind==='opening'))&&newer(opening))opening=reading;
    if(newer(closing))closing=reading;
  }
  const unknown={amount:null,recordedOn:null};
  return {id:account.id,name:account.name,type:account.type,archivedAt:account.archivedAt||null,
    opening:opening||unknown,closing:closing||unknown};
}

function acctFinPeriodExport(from,to,accounts,transactions,ledger,legacy){
  if(!budDateValid(from)||!budDateValid(to)||from>to)throw new Error('Choose a valid start and end date.');
  const range={start:from,end:to};
  const receipts=acctRecordedTransfers(accounts,ledger.filter(row=>row?.kind==='transfer'));
  const period=budPeriodCompute(range,{},[...ledger,...receipts],transactions,{},legacy);
  // Export only the selected activity. Raw records can contain revisions, balance-link
  // baselines and source documents for dates outside the requested period.
  function activity(rows,fields){
    return rows.map(row=>{
      const item={id:row.id,date:row.date,amount:acctFinReportAmount(row.amount)};
      for(const key of fields){
        if(['string','number','boolean'].includes(typeof row[key]))item[key]=row[key];
      }
      return item;
    }).sort((a,b)=>a.date.localeCompare(b.date));
  }
  const purchases=activity(period.purchases,['catId','acctId','merchant','note','essential']);
  const events=activity(period.rows,['kind','streamId','incomeType','fixCatId','acctId','fromAcctId','toAcctId','expenseId','note','reason','balanceKind']);
  function sum(amounts){
    if(amounts.includes(null))return null;
    const cents=amounts.reduce((total,amount)=>total+acctFinCents(amount),0);
    return Number.isSafeInteger(cents)?cents/100:null;
  }
  const datedPurchases=sum(purchases.map(row=>row.amount));
  const billsPaid=sum(events.filter(row=>row.kind==='bill_payment').map(row=>row.amount));
  const undatedPurchases=acctFinReportAmount(period.legacySpent);
  const total=sum([datedPurchases,billsPaid,undatedPurchases]);
  const incomplete=period.incomplete||total===null;
  return {
    format:'daily-finance-period',version:1,from,to,currency:'AUD',
    balanceBasis:'Opening uses a first-day opening reading or the last balance recorded before the period. Closing uses the last balance recorded through the end date. A missing reading is unknown.',
    spending:{purchases:datedPurchases,billsPaid,undatedPurchases,total:incomplete?null:total,incomplete,
      basis:'Gross purchases plus bills paid. Complete legacy weeks contribute undated spending. Transfers, savings and reimbursements are separate ledger activity.'},
    accounts:accounts.filter(Boolean).map(account=>acctFinReportBalances(account,from,to)),
    transactions:purchases,ledger:events
  };
}
function acctFinExport(){
  const today=getLocalDate();
  acctToolDraft={kind:'finance-export',scope:localStorage.scope,uid:acctToolUid()};
  acctToolForm('Export finance records',
    '<div class="stg-field"><label for="fin-export-period">Period</label>'+
    '<select id="fin-export-period" onchange="acctFinExportChange()"><option value="range">Date range</option><option value="all">All dates</option></select></div>'+
    '<div id="fin-export-dates"><div class="acct-tools-grid">'+
    acctToolField('fin-export-from','From','date',today.slice(0,8)+'01')+
    acctToolField('fin-export-to','To','date',today)+'</div></div>'+
    '<p id="fin-export-description"></p>',
    'acctFinExportSubmit','Download JSON');
  acctFinExportChange();
  document.getElementById('fin-export-period').focus();
}
function acctFinExportChange(){
  const all=document.getElementById('fin-export-period').value==='all';
  document.getElementById('fin-export-dates').hidden=all;
  document.getElementById('acct-tools-error').textContent='';
  document.getElementById('fin-export-description').textContent=all
    ?'Download all saved accounts, transactions, ledger entries, budgets and categories.'
    :'Includes purchases and paid bills from the first date through the last. Opening and closing balances show their recorded dates. Missing balances are marked unknown.';
}
function acctFinExportSubmit(){
  const error=document.getElementById('acct-tools-error');
  if(acctToolDraft?.kind!=='finance-export'||acctToolDraft.uid!==acctToolUid()||acctToolDraft.scope!==localStorage.scope||document.body.inert){
    error.textContent='Your account changed. Reopen Export for the current account.';
    return;
  }
  try{
    if(document.getElementById('fin-export-period').value==='all'){
      acctFinExportAll();
    }else{
      const from=document.getElementById('fin-export-from').value,to=document.getElementById('fin-export-to').value;
      if(!budDateValid(from)||!budDateValid(to))throw new Error('Enter a valid start and end date.');
      if(from>to)throw new Error('The end date must be on or after the start date.');
      const legacy=budPeriodLegacy({start:from,end:to},budgetData,{spendingOnly:true});
      const snapshot=acctFinPeriodExport(from,to,loadAccounts(),txnData,ledgerData,legacy);
      snapshot.exportedAt=new Date().toISOString();
      acctFinDownload('daily-finance-'+from+'-to-'+to+'.json',JSON.stringify(snapshot,null,2));
      showToast('Finance snapshot exported.');
    }
    acctToolClose();
  }catch(e){error.textContent=e.message;}
}
function acctFinExportAll(){
  const keys=['daily_accounts','daily_transactions','daily_ledger','daily_budget','daily_budget_cycles','daily_budget_inc_cats','daily_budget_var_cats','daily_budget_fix_cats'];
  const records=Object.fromEntries(keys.map(k=>[k,lsLoad(k,null)]));
  acctFinDownload('daily-finance-records-'+getLocalDate()+'.json',JSON.stringify({format:'daily-finance-records',version:1,exportedAt:new Date().toISOString(),records},null,2));showToast('Finance records exported. Use Settings for a full restorable app backup.');
}
