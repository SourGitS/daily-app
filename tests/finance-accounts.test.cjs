const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {extract,copy}=require('./harness.cjs');
const today='2026-10-20';
function seed(){return [{id:'cash',name:'Everyday',type:'asset',category:'cash',current:1000,history:[{date:'2026-09-01',balance:1200}],custom:'retained'},
  {id:'save',name:'Savings',type:'asset',category:'savings',saver:true,current:200,history:[]},
  {id:'card',name:'Card',type:'debt',category:'card',tracksStatement:true,current:700,statementBalance:400,dueDate:'2026-10-25',statementDetails:{statementDate:'2026-10-16',minimum:20,interest:3.4,fees:20},history:[]}];}
function fixture(){
  const store=new Map([['daily_accounts',JSON.stringify(seed())],['daily_transactions','[{"id":"old","date":"2026-09-10","amount":75,"acctId":"cash"}]'],['daily_ledger','[{"id":"old-pay","date":"2026-09-01","kind":"income","amount":500}]'],['daily_budget','{"2026-09-01":{"inc_salary":"500","saved":true}}']]);
  const nodes={'acct-tools-error':{},'acct-tools-dialog':{close(){}}};let fail=false,writes=0,id=0;
  const c=vm.createContext({console:{warn(){}},Date,Math,Map,Set,JSON,accounts:seed(),auth:{currentUser:{uid:'A'}},S:{view:'none'},_bootPhase:false,_syncApplying:0,
    localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');store.set(k,String(v));writes++;},removeItem:k=>store.delete(k)},document:{getElementById:id=>nodes[id]},
    getLocalDate:()=>today,genAccountId:()=>`id${++id}`,acctIsSaver:a=>a.type==='asset'&&a.saver===true,escText:String,escAttr:String,fmtMoneyExact:n=>'$'+n,fmtDate:String,showToast(){},syncBlobPush(){},renderAccountsPage(){},renderBudgetTab(){}});
  for(const name of ['finance-periods','accounts-tools','account-links','finance-accounts','finance-import'])vm.runInContext(fs.readFileSync(`js/${name}.js`,'utf8'),c);
  vm.runInContext(['lsLoad','stampFor','lsSave','loadAccounts','saveAccounts','accountLogBalance'].map(extract).join('\n'),c);
  const payment=(extra={})=>({accountId:'card',id:'pay1',date:today,amount:'100',from:'cash',status:'posted',statementId:c.acctFinStatements(seed()[2])[0].id,applied:'100',updateBalances:true,...extra});
  const guarded=build=>{vm.runInContext('acctToolDraft={signature:acctLinkSignature()}',c);return c.acctFinAccountSave(build);};
  return {c,store,nodes,payment,guarded,set fail(v){fail=v;},get writes(){return writes;}};
}
test('full Finance readers do not migrate or rewrite any legacy store',()=>{const f=fixture(),before=[...f.store];for(let i=0;i<3;i++){f.c.loadAccounts().forEach(a=>{f.c.acctFinStatements(a);f.c.acctFinActivity(a);f.c.acctFinRecordsHtml(a);});f.c.acctFinAccountAlerts();}assert.deepEqual([...f.store],before);assert.equal(f.writes,0);});
test('partial posted repayment commits both balances and statement allocation once',()=>{const f=fixture(),before=[...f.store],next=f.c.acctFinPaymentBuild(seed(),f.payment());assert.equal(next[0].current,900);assert.equal(next[2].current,600);assert.equal(next[2].statementBalance,400);assert.equal(f.c.acctStatementRemaining(next[2]),300);assert.equal(f.c.acctFinStatementProgress(next[2],f.c.acctCurrentStatement(next[2])).minimumLeft,0);assert.equal(next[0].balanceMovements[0].id,next[2].balanceMovements[0].id);assert.equal(f.guarded(()=>next),true);assert.equal(f.c.acctFinAccountSave(()=>next),false);for(const [k,v] of before)if(k!=='daily_accounts')assert.equal(f.store.get(k),v,k);assert.throws(()=>f.c.acctFinPaymentBuild(next,f.payment()),/posted/);});
test('pending and failed payments never reduce balances or minimum, posting applies once',()=>{const f=fixture();for(const status of ['scheduled','pending','failed']){const next=f.c.acctFinPaymentBuild(seed(),f.payment({status}));assert.equal(next[0].current,1000);assert.equal(next[2].current,700);assert.equal(f.c.acctStatementRemaining(next[2]),400);assert.equal(f.c.acctFinStatementProgress(next[2],f.c.acctCurrentStatement(next[2])).minimumLeft,20);const posted=f.c.acctFinPaymentBuild(next,f.payment());assert.equal(posted[2].current,600);assert.equal(posted[2].repayments.length,1);assert.equal(posted[2].repayments[0].changes.length,2);}});
test('record-only historical repayment matches the statement without rewriting balances',()=>{const f=fixture(),next=f.c.acctFinPaymentBuild(seed(),f.payment({updateBalances:false,from:'',date:'2026-10-17',applied:'20'}));assert.equal(next[2].current,700);assert.equal(next[0].current,1000);assert.equal(f.c.acctStatementRemaining(next[2]),380);assert.equal(next[2].balanceMovements,undefined);});
test('invalid or stale repayment amounts, dates, accounts and matching are rejected',()=>{const f=fixture();for(const patch of [{amount:'0'},{amount:'-1'},{amount:'1.001'},{applied:'101'},{applied:'401',amount:'500'},{date:'2026-10-21'},{date:'2026-10-01'},{from:'card'},{from:''},{statementId:'missing'},{status:'unknown'},{amount:'1001',applied:'0'}])assert.throws(()=>f.c.acctFinPaymentBuild(seed(),f.payment(patch)),JSON.stringify(patch));const a=seed();a[0].history.push({date:today,balance:1000});assert.throws(()=>f.c.acctFinPaymentBuild(a,f.payment({date:'2026-10-19'})),/newer/);});
test('overpayment creates card credit but cannot invent negative non-card debt',()=>{const f=fixture(),next=f.c.acctFinPaymentBuild(seed(),f.payment({amount:'800',applied:'400'}));assert.equal(next[2].current,-100);assert.equal(next[0].current,200);assert.equal(f.c.acctStatementRemaining(next[2]),0);const list=seed();list[2].category='loan';assert.throws(()=>f.c.acctFinPaymentBuild(list,f.payment({amount:'800',applied:'400'})),/exceeds/);});
test('same-day duplicate payment requires acknowledgement',()=>{const f=fixture(),next=f.c.acctFinPaymentBuild(seed(),f.payment());assert.throws(()=>f.c.acctFinPaymentBuild(next,f.payment({id:'pay2'})),/similar/);const yes=f.c.acctFinPaymentBuild(next,f.payment({id:'pay2',duplicate:true}));assert.equal(yes[2].current,500);assert.equal(f.c.acctStatementRemaining(yes[2]),200);});
test('existing transfer is matched without applying balance changes again',()=>{const f=fixture(),moved=f.c.acctTransferBuild(seed(),{from:'cash',to:'card',amount:'100',posted:true,token:'move1'});assert.throws(()=>f.c.acctFinPaymentBuild(moved,f.payment()),/matching transfer/);const linked=f.c.acctFinPaymentBuild(moved,f.payment({existingId:'move1',updateBalances:false}));assert.equal(linked[0].current,900);assert.equal(linked[2].current,600);assert.equal(f.c.acctStatementRemaining(linked[2]),300);assert.throws(()=>f.c.acctFinPaymentBuild(linked,f.payment({id:'pay2',existingId:'move1',updateBalances:false,duplicate:true})),/already matched/);const voided=f.c.acctFinPaymentVoidBuild(linked,'card','pay1',true);assert.equal(voided[2].current,600);assert.equal(f.c.acctStatementRemaining(voided[2]),400);});
test('void reverses a posted payment and retains records, but never reverses after reconciliation',()=>{const f=fixture(),paid=f.c.acctFinPaymentBuild(seed(),f.payment()),voided=f.c.acctFinPaymentVoidBuild(paid,'card','pay1',true);assert.equal(voided[0].current,1000);assert.equal(voided[2].current,700);assert.equal(voided[2].repayments[0].status,'void');assert.equal(voided[0].balanceMovements[0].status,'void');assert.equal(f.c.acctStatementRemaining(voided[2]),400);for(const id of ['cash','card']){const checked=f.c.acctFinReconcileBuild(paid,[{id,balance:paid.find(a=>a.id===id).current}]);assert.throws(()=>f.c.acctFinPaymentVoidBuild(checked,'card','pay1',true),/confirmed/);const kept=f.c.acctFinPaymentVoidBuild(checked,'card','pay1',false);assert.equal(kept[0].current,900);assert.equal(kept[2].current,600);}});
test('linked purchase effects survive payment then balance reset without replaying old sources',()=>{const f=fixture(),list=seed();list[2].balanceLink={version:1,anchor:'cardstart',balance:700,date:today};f.c.saveAccounts(list);f.store.set('daily_transactions',JSON.stringify([{id:'new',date:today,amount:45,acctId:'card',accountLink:{accountId:'card',anchor:'cardstart',kind:'expense'}}]));const raw=f.store.get('daily_transactions'),paid=f.c.acctFinPaymentBuild(f.c.loadAccounts(),f.payment());f.c.saveAccounts(paid);assert.equal(f.c.loadAccounts()[2].current,645);assert.equal(JSON.parse(f.store.get('daily_accounts'))[2].current,600);const checked=f.c.acctFinReconcileBuild(f.c.loadAccounts(),[{id:'card',balance:'645'}]);f.c.saveAccounts(checked);assert.equal(f.c.loadAccounts()[2].current,645);assert.equal(f.store.get('daily_transactions'),raw);assert.throws(()=>f.c.acctFinPaymentVoidBuild(f.c.loadAccounts(),'card','pay1',true),/confirmed/);});
test('failed accounts save cannot persist one side or close the review',()=>{const f=fixture(),before=[...f.store];f.fail=true;assert.equal(f.guarded(list=>f.c.acctFinPaymentBuild(list,f.payment())),false);assert.deepEqual([...f.store],before);assert.equal(f.c.accounts[0].current,1000);assert.match(f.nodes['acct-tools-error'].textContent,/could not be saved/);});
test('auth change, changed source or changed accounts makes review stale',()=>{for(const change of ['auth','source','accounts']){const f=fixture();vm.runInContext('acctToolDraft={signature:acctLinkSignature()}',f.c);if(change==='auth')f.c.auth.currentUser.uid='B';else f.store.set(change==='source'?'daily_transactions':'daily_accounts','[]');const before=[...f.store];assert.equal(f.c.acctFinAccountSave(list=>f.c.acctFinPaymentBuild(list,f.payment())),false);assert.deepEqual([...f.store],before);}});
test('statement identity and matched partial payments survive a newer current statement',()=>{const f=fixture(),paid=f.c.acctFinPaymentBuild(seed(),f.payment()),oldId=f.c.acctFinStatements(paid[2])[0].id,next=f.c.acctStatementBuild(paid[2],{statementDate:today,dueDate:'2026-11-15',balance:'600',status:'current'});assert.equal(next.current,600);assert.equal(f.c.acctStatementRemaining(next),600);const old=f.c.acctFinStatements(next).find(r=>r.id===oldId);assert.equal(f.c.acctFinStatementProgress(next,old).remaining,300);assert.equal(next.statementHistory[0].statementBalance,400);});
test('statement correction keeps audit, matching identity, balance and historical activity',()=>{const f=fixture(),a=f.c.acctFinPaymentBuild(seed(),f.payment())[2],id=f.c.acctFinStatements(a)[0].id,corrected=f.c.acctFinStatementEditBuild(a,id,{statementDate:'2026-10-16',dueDate:'2026-10-26',balance:'450',minimum:'20',interest:'3.4',fees:'20',reason:'Bank correction'});assert.equal(corrected.current,600);assert.equal(f.c.acctStatementRemaining(corrected),350);assert.equal(corrected.statementCorrections[0].before.statementBalance,400);assert.equal(corrected.statementCorrections[0].after.statementBalance,450);assert.deepEqual(copy(corrected.repayments),copy(a.repayments));assert.throws(()=>f.c.acctFinStatementEditBuild(a,id,{reason:''}));});
test('late posted payment meets remaining minimum but retains missed due-date evidence',()=>{const f=fixture(),list=seed();list[2].dueDate='2026-10-18';const next=f.c.acctFinPaymentBuild(list,f.payment({statementId:f.c.acctFinStatements(list[2])[0].id,amount:'20',applied:'20'})),p=f.c.acctFinStatementProgress(next[2],f.c.acctCurrentStatement(next[2]));assert.equal(p.minimumLeft,0);assert.equal(p.minimumMetByDue,false);assert.match(f.c.acctFinStatementSummary(next[2]),/not met/);});
test('weekly reconciliation supports zero and credit, preserves sources and older history',()=>{const f=fixture(),before=[...f.store],next=f.c.acctFinReconcileBuild(seed(),[{id:'cash',balance:'0',note:'Bank check'},{id:'card',balance:'-100'}]);assert.equal(next[0].current,0);assert.equal(next[2].current,-100);assert.equal(next[1].current,200);assert.deepEqual(copy(next[0].history[0]),seed()[0].history[0]);assert.equal(next[0].reconciliations[0].difference,-1000);assert.equal(f.guarded(()=>next),true);for(const [k,v] of before)if(k!=='daily_accounts')assert.equal(f.store.get(k),v);for(const input of [[],[{id:'cash',balance:''}],[{id:'cash',balance:'1.001'}],[{id:'cash',balance:'1'},{id:'cash',balance:'2'}]])assert.throws(()=>f.c.acctFinReconcileBuild(seed(),input));});
test('partial budget transfers stop at the saved allocation across repeated finishes',()=>{const f=fixture(),input={from:'cash',to:'save',amount:'30',posted:true,key:'budget:week',limit:75,token:'a'},first=f.c.acctTransferBuild(seed(),input),second=f.c.acctTransferBuild(first,{...input,amount:'45',token:'b'});assert.equal(f.c.acctFinBudgetMoved(second,input.key),75);assert.equal(second[1].current,275);assert.throws(()=>f.c.acctTransferBuild(second,{...input,amount:'1',token:'c'}),/exceeds/);assert.throws(()=>f.c.acctTransferBuild(first,input),/already/);});
test('manual savings preference suppresses finish offer; mixed users receive remaining allocation',()=>{const f=fixture(),list=seed();list[1].savingsPlan={mode:'manual'};f.c.saveAccounts(list);let offer;f.c.acctTransferOpen=p=>offer=p;f.c.acctFinSavingsOffer({key:'week',amount:75});assert.equal(offer,undefined);list[1].savingsPlan.mode='review';f.c.saveAccounts(list);f.c.acctFinSavingsOffer({key:'week',amount:75});assert.equal(offer.amount,75);assert.equal(offer.limit,75);assert.deepEqual(copy(offer.allowedTargets),['save']);});
test('period export carries actual readings forward and never borrows a later balance',()=>{
  const f=fixture(),accounts=[
    {id:'cash',type:'asset',current:9999,history:[
      {date:'2026-10-03',balance:91},{date:'2026-09-16',balance:'0.00'},
      {date:'2026-10-01',balance:22},{date:'2026-10-31',balance:'  '},
      {date:'2026-10-29',kind:'available',balance:18},{date:'2026-11-01',balance:9999}
    ]},
    {id:'card',type:'debt',archivedAt:500,history:[{date:'2026-10-01',balance:-4,kind:'opening'}]},
    {id:'later',current:800,history:[{date:'2026-11-02',balance:800}]}
  ];
  const original=copy(accounts);
  const r=copy(f.c.acctFinPeriodExport('2026-10-01','2026-10-31',accounts,[],[]));
  assert.deepEqual(r.accounts[0].opening,{amount:0,recordedOn:'2026-09-16'});
  assert.deepEqual(r.accounts[0].closing,{amount:91,recordedOn:'2026-10-03'});
  assert.deepEqual(r.accounts[1].opening,{amount:-4,recordedOn:'2026-10-01',kind:'opening'});
  assert.deepEqual(r.accounts[1].closing,r.accounts[1].opening);
  assert.equal(r.accounts[1].archivedAt,500);
  assert.deepEqual(r.accounts[2].opening,{amount:null,recordedOn:null});
  assert.deepEqual(r.accounts[2].closing,{amount:null,recordedOn:null});
  assert.deepEqual(accounts,original);assert.equal(f.writes,0);
});

test('same-day report distinguishes explicit openings from later observations and never swaps reversed dates',()=>{
  const {c}=fixture(),from='2026-10-01';
  const account={history:[{date:from,balance:80,kind:'closing'},{date:from,balance:100,kind:'opening'}]};
  const report=(start,end)=>c.acctFinPeriodExport(start,end,[account],[],[]);
  const same=report(from,from).accounts[0];
  assert.equal(same.opening.amount,100);assert.equal(same.closing.amount,80);
  const next=report('2026-10-02','2026-10-05').accounts[0];
  assert.equal(next.opening.amount,80);assert.equal(next.closing.amount,80);
  for(const [a,b] of [['','2026-10-31'],['2026-02-30','2026-03-02'],['2026-11-01','2026-10-31']])assert.throws(()=>report(a,b),/date/);
});

test('export includes dated purchases and ledger once, with separate gross totals and scoped row details',()=>{
  const {c}=fixture(),from='2026-10-01',to='2026-10-31';
  const expenses=[
    {id:'later',date:'2026-11-01',amount:100},
    {id:'last',date:to,amount:'0.20',merchant:'Fruit',corrections:[{date:'2026-11-03',note:'outside the report'}]},
    {id:'deleted',date:to,amount:20,deletedAt:100},
    {id:'first',date:from,amount:.1,acctId:'card'},
    {id:'before',date:'2026-09-30',amount:1000}
  ];
  const ledger=['bill_payment','transfer','reimbursement','income','savings','balance_note'].map((kind,i)=>({date:to,id:String(i),kind,amount:5}));
  ledger.push({id:'outside',date:'2026-09-30',kind:'bill_payment',amount:1000});
  const r=copy(c.acctFinPeriodExport(from,to,[],expenses,ledger,{spent:1.25}));
  assert.deepEqual(r.transactions.map(x=>x.id),['first','last']);assert.equal(r.ledger.length,6);
  assert.equal(r.transactions[0].acctId,'card');assert.equal(r.transactions[1].merchant,'Fruit');
  assert.ok(!JSON.stringify(r).includes('outside the report'));
  assert.equal(r.spending.purchases,.3);assert.equal(r.spending.billsPaid,5);
  assert.equal(r.spending.undatedPurchases,1.25);assert.equal(r.spending.total,6.55);assert.equal(r.spending.incomplete,false);
  const invalid=copy(c.acctFinPeriodExport(from,to,[],[...expenses,{id:'bad',date:from,amount:''}],ledger));
  assert.equal(invalid.transactions.find(x=>x.id==='bad').amount,null);
  assert.equal(invalid.spending.total,null);assert.equal(invalid.spending.incomplete,true);
});

test('period export excludes partial carry weeks and distinguishes incomplete spending from partial legacy income',()=>{
  const {c}=fixture(),from='2026-10-08',to='2026-10-20',range={start:from,end:to};
  vm.runInContext("const TXN_CARRY_SOURCE='manual-weekly-total',TXN_CARRY_MERCHANT='Earlier spending',TXN_CARRY_NOTE='Converted from the previous weekly total.';"+extract('txnIsCarryRecord'),c);
  const carry=(week,amount)=>({id:week,date:week,amount,carryWeek:week,carrySource:'manual-weekly-total'});
  const whole=c.acctFinPeriodExport(from,to,[],[carry('2026-10-12',12.5)],[]);
  assert.equal(whole.spending.total,12.5);assert.equal(whole.transactions.length,0);
  const partial=c.acctFinPeriodExport(from,to,[],[carry('2026-10-05',30)],[]);
  assert.equal(partial.spending.total,null);assert.equal(partial.transactions.length,0);
  const weeks={'2026-10-05':{inc_salary:120}};
  Object.assign(c,{ledgerOf:()=>[],txnData:[],weekIncome:w=>w.inc_salary,weekVarTotal:()=>0});
  assert.equal(c.budPeriodLegacy(range,weeks).incomplete,true);
  const incomeOnly=c.budPeriodLegacy(range,weeks,{spendingOnly:true});
  assert.equal(c.acctFinPeriodExport(from,to,[],[],[],incomeOnly).spending.total,0);
});

test('archive retains nonzero balances, statements and pending payments, and restoration works',()=>{
  for(const id of ['cash','save','card']){
    const f=fixture(),list=seed();list[2].repayments=[{id:'pending',status:'pending',amount:50}];f.c.saveAccounts(list);
    const before=copy(f.c.loadAccounts().find(a=>a.id===id));
    vm.runInContext("acctToolDraft={kind:'archive',id:'"+id+"',signature:acctLinkSignature()}",f.c);
    assert.equal(f.c.acctFinArchiveConfirm(),true);const archived=f.c.loadAccounts().find(a=>a.id===id);
    assert.ok(archived.archivedAt);assert.equal(archived.current,before.current);assert.equal(f.c.acctTransferSource(archived),false);
    assert.deepEqual(copy(archived.history),before.history);assert.deepEqual(copy(archived.repayments),before.repayments);
    assert.equal(archived.statementBalance,before.statementBalance);assert.equal(archived.dueDate,before.dueDate);
    vm.runInContext("acctToolDraft={kind:'archive',id:'"+id+"',signature:acctLinkSignature()}",f.c);
    assert.equal(f.c.acctFinArchiveConfirm(),true);const restored=copy(f.c.loadAccounts().find(a=>a.id===id));delete restored.balanceEpoch;
    assert.deepEqual(restored,before);
  }
});
test('CSV handles quoting and dates, rejects malformed rows without any writes',()=>{const f=fixture();assert.equal(f.c.acctFinCsvParse('a,b\n"one, two","multi\nline"')[0].b,'multi\nline');assert.equal(f.c.acctFinCsvDate('16/09/2026'),'2026-09-16');for(const text of ['a,a\n1,2','a,b\n1','a,b\n"no','a,b\n"yes"oops,1'])assert.throws(()=>f.c.acctFinCsvParse(text));assert.throws(()=>f.c.acctFinCsvDate('30/02/2026'));assert.equal(f.writes,0);});
test('statement CSV previews duplicate, conflicts, unknown versus zero and valid rows',()=>{const f=fixture(),csv='statement_date,due_date,closing_balance,interest\n2026-10-16,2026-10-25,400,3.4\n2026-10-16,2026-10-25,401,3.4\n2026-09-16,2026-10-12,350,0\n2026-02-30,2026-03-20,50,0';assert.deepEqual(copy(f.c.acctFinStatementCsvRows(seed()[2],csv).map(r=>r.status)),['duplicate','conflict','ready','error']);const a=seed()[2];a.statementDetails.interest=null;assert.equal(f.c.acctFinStatementCsvRows(a,'statement_date,due_date,closing_balance,interest\n2026-10-16,2026-10-25,400,0')[0].status,'conflict');});
test('reviewed CSV imports historical figures once, retains unknown fields and sources',()=>{const f=fixture(),rows=f.c.acctFinStatementCsvRows(seed()[2],'statement_date,due_date,closing_balance,interest,fees\n2026-09-16,2026-10-12,350,1.25,20'),next=f.c.acctFinStatementImportBuild(seed(),'card',rows);assert.equal(next[2].current,700);assert.equal(next[2].statementBalance,400);assert.equal(next[2].statementHistory[0].fees,20);assert.equal(next[0].custom,'retained');assert.throws(()=>f.c.acctFinStatementImportBuild(next,'card',rows),/already/);assert.equal(f.c.acctFinStatementEquation({openingBalance:300,purchases:200,printedRepayments:100,credits:0,interest:0,fees:0,statementBalance:400}),0);assert.equal(f.c.acctFinStatementEquation({statementBalance:400}),null);assert.equal(f.c.acctFinStatementEquation({openingBalance:300,purchases:200,printedRepayments:100,credits:0,interest:3,fees:20,statementBalance:400}),23);});
test('CSV batch failure is atomic and never replaces an existing record',()=>{const f=fixture(),rows=f.c.acctFinStatementCsvRows(seed()[2],'statement_date,due_date,closing_balance\n2026-09-16,2026-10-12,350\n2026-09-16,2026-10-12,360'),before=[...f.store];assert.equal(f.guarded(list=>f.c.acctFinStatementImportBuild(list,'card',rows)),false);assert.deepEqual([...f.store],before);});
test('failed and pending repayments are actionable in overview without duplicating debt',()=>{const f=fixture(),failed=f.c.acctFinPaymentBuild(seed(),f.payment({status:'failed'}));f.c.saveAccounts(failed);assert.equal(f.c.acctFinAccountAlerts().length,1);assert.match(f.c.acctFinAccountAlerts()[0].title,/failed/);const posted=f.c.acctFinPaymentBuild(f.c.loadAccounts(),f.payment());f.c.saveAccounts(posted);assert.equal(f.c.acctFinAccountAlerts().length,0);});

test('archiving seals a zero linked balance against later historical purchase corrections',()=>{const f=fixture(),list=seed();list[0].balanceLink={version:1,anchor:'old',balance:1000,date:'2026-09-01'};f.c.saveAccounts(list);f.store.set('daily_transactions',JSON.stringify([{id:'old',date:today,amount:1000,acctId:'cash',accountLink:{accountId:'cash',kind:'expense',anchor:'old'}}]));vm.runInContext("acctToolDraft={kind:'archive',id:'cash',signature:acctLinkSignature()}",f.c);assert.equal(f.c.acctFinArchiveConfirm(),true);const tx=JSON.parse(f.store.get('daily_transactions'));tx[0].amount=900;f.store.set('daily_transactions',JSON.stringify(tx));assert.equal(f.c.loadAccounts()[0].current,0);assert.equal(f.c.loadAccounts()[0].balanceLink,undefined);assert.equal(f.c.loadAccounts()[0].balanceCheckpoints[0].calculatedBalance,0);});
test('cancelled failed or scheduled payment retains evidence and clears its attention item',()=>{const f=fixture(),failed=f.c.acctFinPaymentBuild(seed(),f.payment({status:'failed'}));f.c.saveAccounts(failed);assert.equal(f.c.acctFinAccountAlerts().length,1);const cancelled=f.c.acctFinPaymentBuild(f.c.loadAccounts(),f.payment({status:'cancelled'}));f.c.saveAccounts(cancelled);assert.equal(f.c.acctFinAccountAlerts().length,0);assert.equal(f.c.loadAccounts()[2].repayments[0].changes.length,2);assert.equal(f.c.loadAccounts()[2].current,700);assert.equal(f.c.acctStatementRemaining(f.c.loadAccounts()[2]),400);});
test('serialization into a fresh profile reconstructs payments, corrections and linked effects',()=>{const f=fixture(),next=f.c.acctFinPaymentBuild(seed(),f.payment());f.c.saveAccounts(next);const raw=[...f.store],fresh=fixture();fresh.store.clear();for(const [k,v] of raw)fresh.store.set(k,v);assert.deepEqual(copy(fresh.c.loadAccounts()),copy(f.c.loadAccounts()));assert.equal(fresh.c.acctStatementRemaining(fresh.c.loadAccounts()[2]),300);assert.equal(fresh.writes,0);});
test('voiding a savings transfer restores both balances and releases only its budget allocation',()=>{const f=fixture(),input={from:'cash',to:'save',amount:'75',posted:true,key:'budget:week',limit:75,token:'move'},moved=f.c.acctTransferBuild(seed(),input),voided=f.c.acctFinTransferVoidBuild(moved,'move',true);assert.equal(voided[0].current,1000);assert.equal(voided[1].current,200);assert.equal(f.c.acctFinBudgetMoved(voided,'budget:week'),0);assert.equal(voided[0].balanceMovements[0].status,'void');const corrected=f.c.acctTransferBuild(voided,{...input,token:'correction'});assert.equal(corrected[1].current,275);assert.equal(f.c.acctFinBudgetMoved(corrected,'budget:week'),75);});
test('transfer void guards newer bank checks and active repayment matches',()=>{const f=fixture(),moved=f.c.acctTransferBuild(seed(),{from:'cash',to:'card',amount:'100',posted:true,token:'move'}),linked=f.c.acctFinPaymentBuild(moved,f.payment({existingId:'move',updateBalances:false}));assert.throws(()=>f.c.acctFinTransferVoidBuild(linked,'move',true),/repayment/);const unmatched=f.c.acctFinPaymentVoidBuild(linked,'card','pay1',false),voided=f.c.acctFinTransferVoidBuild(unmatched,'move',true);assert.equal(voided[0].current,1000);assert.equal(voided[2].current,700);const checked=f.c.acctFinReconcileBuild(moved,[{id:'cash',balance:'900'}]);assert.throws(()=>f.c.acctFinTransferVoidBuild(checked,'move',true),/newer/);assert.equal(f.c.acctFinTransferVoidBuild(checked,'move',false)[0].current,900);});
