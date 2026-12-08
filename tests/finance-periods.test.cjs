const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {extract,extractConst}=require('./harness.cjs');
const plain=x=>JSON.parse(JSON.stringify(x));
function context(extra={}){
  const stores={},ctx=vm.createContext({console,Date,Set,Number,Math,
    budPlanOwner:()=> 'sample-owner',dailyAtomicLocalChange:change=>change(),lsLoad:(k,f)=>stores[k]??f,lsSave:(k,v)=>stores[k]=plain(v),getLocalDate:()=> '2026-10-04',
    localMidnight:s=>new Date(s+'T00:00:00'),dateStr:d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),
    ...extra});
  vm.runInContext(fs.readFileSync('js/finance-periods.js','utf8'),ctx);return ctx;
}
const period={id:'2026-10-02_2026-10-15',start:'2026-10-02',end:'2026-10-15',days:14};

test('Budget names the schedule for the displayed dates and identifies a short first period',()=>{
  const c=context(),weekly={frequency:'weekly',anchor:'2026-11-30'};
  const store={config:weekly,periods:{},transition:{effectiveFrom:'2026-12-07',
    config:{frequency:'fortnightly',anchor:'2026-12-08'},special:{start:'2026-12-07',end:'2026-12-07'}}};
  for(const [date,heading] of [['2026-12-06','Weekly budget'],['2026-12-07','1-day budget'],['2026-12-08','Fortnightly budget']]){
    assert.equal(c.budPeriodHeading(c.budPeriodRangeAt(store,date),store),heading);
  }
});

test('budget keeps the original phone unknown amount and desktop guidance',()=>{
  const c=context({lsSave:()=>{throw Error('Rendering must not save');},
    homeBudgetDestination:()=>'<a href="#budget">Budget</a>',cardHeader:(icon,label,status='')=>'<header>'+label+status+'</header>',
    tstat:(kind,label)=>'<span>'+label+'</span>',fmtMoneyExact:n=>'$'+n});
  c.budPeriodLabel=()=> '2–15 Oct';
  let money={range:period,record:{goal:450},available:null,income:0,spent:0,incomplete:true,allocationReview:false};
  c.budPeriodMoney=()=>money;
  const before=JSON.stringify(money);
  assert.match(c.budPeriodHomeCard('desktop'),/Check your budget dates/);
  assert.doesNotMatch(c.budPeriodHomeCard('desktop'),/Available to spend|card-fig/);
  assert.match(c.budPeriodHomeCard('mobile'),/card-fig">—/);
  assert.doesNotMatch(c.budPeriodHomeCard('mobile'),/home-budget-review/);
  assert.equal(c.budPeriodHomeCard('desktop'),c.budPeriodHomeCard());
  assert.equal(JSON.stringify(money),before);
  money={...money,incomplete:false};assert.match(c.budPeriodHomeCard('desktop'),/Set your starting funds/);
  money={...money,allocationReview:true};assert.match(c.budPeriodHomeCard('desktop'),/Confirm the allocations/);
  money={...money,available:0,incomplete:false,allocationReview:false};
  assert.match(c.budPeriodHomeCard('desktop'),/card-fig">\$0/);
  assert.equal(c.budPeriodHomeCard('desktop'),c.budPeriodHomeCard('mobile'));
  const snapshot=JSON.stringify(money),combined=c.budPeriodHomeCard('combined');
  assert.match(combined,/<\/header>[\s\S]*home-budget-inline-status/);
  assert.equal((combined.match(/On track/g)||[]).length,1);
  assert.doesNotMatch(c.budPeriodHomeCard('mobile'),/home-budget-inline-status/);
  assert.equal(JSON.stringify(money),snapshot);
});
test('one fortnightly payday funds both calendar weeks, through the DST boundary',()=>{
  const c=context(),cfg={frequency:'fortnightly',anchor:'2026-10-02'};
  for(const date of ['2026-10-02','2026-10-04','2026-10-05','2026-10-15'])assert.deepEqual(plain(c.budPeriodRange(cfg,date,0)),period);
  assert.equal(c.budPeriodRange(cfg,'2026-10-16',0).start,'2026-10-16');
  const m=c.budPeriodCompute(period,{},[{kind:'income',date:'2026-10-02',amount:2000}],[{date:'2026-10-10',amount:200}],{},{});
  assert.equal(m.available,1800);assert.equal(m.income,2000);
});
test('monthly boundaries retain the original month-end anchor through February and leap years',()=>{
  const c=context();
  assert.deepEqual(plain(c.budPeriodRange({frequency:'monthly',anchor:'2026-01-31'},'2026-02-28',0)),{id:'2026-02-28_2026-03-30',start:'2026-02-28',end:'2026-03-30',days:31});
  assert.equal(c.budPeriodRange({frequency:'monthly',anchor:'2024-01-31'},'2024-02-29',0).start,'2024-02-29');
  assert.equal(c.budPeriodRange({frequency:'monthly',anchor:'2026-01-31'},'2026-03-31',0).start,'2026-03-31');
});
test('weekly/custom navigation uses calendar dates and rejects malformed ranges',()=>{
  const c=context();assert.equal(c.budPeriodRange({frequency:'weekly',anchor:'2026-10-02'},'2026-10-01',0).start,'2026-09-25');
  const cfg={frequency:'custom',anchor:'2026-10-02',end:'2026-10-20'};
  assert.equal(c.budPeriodRange(cfg,'2026-11-01',0).days,19);
  assert.equal(c.budPeriodRange(cfg,'2026-11-01',1).start,'2026-10-21');
  assert.equal(c.budPeriodRange({...cfg,end:'2026-09-30'},'2026-10-04',0),null);
  assert.equal(c.budPeriodRange({...cfg,anchor:'2026-02-30'},'2026-10-04',0),null);
});
test('multiple actual income sources add once; transfers and expected income cannot fund the budget',()=>{
  const c=context({getLocalDate:()=> '2026-10-15'}),events=[{kind:'income',date:'2026-10-02',amount:2000},{kind:'income',date:'2026-10-10',amount:120},{kind:'transfer',date:'2026-10-02',amount:9000},{kind:'income',date:'2026-10-16',amount:2000}];
  const m=c.budPeriodCompute(period,{},events,[{date:'2026-10-15',amount:23.45},{date:'2026-10-16',amount:99}],{},{});
  assert.equal(m.income,2120);assert.equal(m.available,2096.55);
});
test('recorded savings reduce spending once while a larger savings target keeps the remainder reserved',()=>{
  const c=context(),events=[{kind:'income',date:'2026-10-02',amount:1000},{kind:'savings',date:'2026-10-03',amount:75}];
  let m=c.budPeriodCompute(period,{savings:200},events,[],{},{});
  assert.equal(m.savingsRecorded,75);assert.equal(m.savingsRemaining,125);assert.equal(m.savingsCommitted,200);assert.equal(m.available,800);
  m=c.budPeriodCompute(period,{savings:50},events,[],{},{});
  assert.equal(m.savingsCommitted,75);assert.equal(m.savingsRemaining,0);assert.equal(m.available,925);
});
test('future received-income records stay available for export but do not fund today',()=>{
  let today='2026-10-04';const c=context({getLocalDate:()=>today});
  const events=[{id:'received',kind:'income',date:today,amount:100},{id:'future',kind:'income',date:'2026-10-10',amount:900}],before=JSON.stringify(events);
  let money=c.budPeriodCompute(period,{},events,[],{},{});
  assert.equal(money.income,100);assert.equal(money.available,100);assert.equal(money.rows.length,2);
  today='2026-10-10';money=c.budPeriodCompute(period,{},events,[],{},{});
  assert.equal(money.income,1000);assert.equal(money.available,1000);assert.equal(JSON.stringify(events),before);
});
test('income and savings recording use matching visual actions',()=>{
  const c=context({escAttr:String,escText:String,fmtDate:String,fmtMoneyExact:n=>'$'+n});
  const html=c.budPeriodRecordActivity({income:900,savingsRecorded:200,rows:[]});
  assert.equal((html.match(/class="bud-record-summary"/g)||[]).length,2);
  assert.equal((html.match(/class="bud-record-action"/g)||[]).length,2);
  assert.match(html,/Income received[\s\S]*\$900[\s\S]*Record income/);
  assert.match(html,/Savings recorded[\s\S]*\$200[\s\S]*Record savings/);
  assert.doesNotMatch(html,/primary/);
});
test('record savings creates one dated ledger record without changing an account balance',()=>{
  const submit={textContent:''},form={elements:{amount:{value:'125'},date:{value:'2026-10-04'},note:{value:'Emergency fund'}},querySelector:()=>submit};
  const nodes={'bp-form':form,'bud-period-dialog':{close(){}},'bp-error':{textContent:''}};const events=[];let writes=0;
  const c=context({document:{getElementById:id=>nodes[id]},FormData:class{constructor(f){this.f=f;}get(k){return this.f.elements[k]?.value||'';}has(){return false;}},
    budgetData:{},ledgerData:events,ledgerOf:()=>[],txnWeekOf:()=> '2026-09-28',genLedgerId:()=> 'save-1',saveLedger:()=>writes++});
  c.budPeriodDialog=()=>{};c.budPeriodRefresh=()=>{};c.budPeriodRecord('savings');
  form.onsubmit({preventDefault(){},target:form});form.onsubmit({preventDefault(){},target:form});
  assert.equal(submit.textContent,'Record savings');assert.equal(writes,1);assert.deepEqual(plain(events),[{id:'save-1',kind:'savings',date:'2026-10-04',amount:125,note:'Emergency fund',createdAt:events[0].createdAt,manual:true}]);
  assert.equal(events[0].accountLink,undefined);
});
test('bill payment consumes its own reserve rather than deducting the same bill twice',()=>{
  const c=context(),record={opening:1000,reserves:{rent:500,phone:50},savings:100};
  const before=c.budPeriodCompute(period,record,[],[],{},{});
  const after=c.budPeriodCompute(period,record,[{kind:'bill_payment',fixCatId:'rent',date:'2026-10-03',amount:500}],[],{},{});
  assert.equal(before.available,350);assert.equal(after.available,350);assert.equal(after.reserved,50);assert.equal(after.billPaid,500);
  const over=c.budPeriodCompute(period,record,[{kind:'bill_payment',fixCatId:'rent',date:'2026-10-03',amount:600}],[],{},{});
  assert.equal(over.available,250);assert.equal(over.reserved,50);
});
test('rollover is counted once only in its selected destination and never becomes income',()=>{
  const c=context(),prev={rollover:{to:period.id,amount:125,destination:'budget'}};
  const m=c.budPeriodCompute(period,{},[],[],{previous:prev},{});assert.equal(m.available,125);assert.equal(m.income,0);
  for(const destination of ['savings','unallocated']){
    const other=c.budPeriodCompute(period,{},[],[],{previous:{rollover:{...prev.rollover,destination}}},{});
    assert.equal(other.incoming,0);assert.equal(other.available,null);
  }
  const source=c.budPeriodCompute(period,{opening:500,rollover:{amount:125,destination:'savings'}},[],[],{},{});
  assert.equal(source.available,375);assert.equal(source.savings,0);
});
test('unknown funding stays unknown, explicitly zero funding is zero and overspend can be negative',()=>{
  const c=context();assert.equal(c.budPeriodCompute(period,{},[],[],{},{}).available,null);
  assert.equal(c.budPeriodCompute(period,{fundingConfirmed:true},[],[],{},{}).available,0);
  assert.equal(c.budPeriodCompute(period,{opening:10},[],[{date:'2026-10-03',amount:20}],{},{}).available,-10);
});
test('overlapping undated weekly totals are never apportioned into guessed days',()=>{
  const weeks={'2026-09-28':{income:1000,spent:50},'2026-10-05':{income:500,spent:30}};
  const c=context({budgetData:weeks,txnData:[],ledgerOf:()=>[],weekIncome:w=>w.income,weekVarTotal:w=>w.spent});
  const before=JSON.stringify(weeks),old=c.budPeriodLegacy(period);
  assert.deepEqual(plain(old),{income:500,spent:30,incomplete:true});assert.equal(JSON.stringify(weeks),before);
  assert.equal(c.budPeriodCompute(period,{opening:200},[],[],{},old).available,null);
});
test('legacy weekly income and expenses already itemised are not counted a second time',()=>{
  const events=[{kind:'income',date:'2026-10-06',amount:500}],expenses=[{date:'2026-10-06',amount:30}];
  const c=context({getLocalDate:()=> '2026-10-15',budgetData:{'2026-10-05':{}},txnData:expenses,ledgerOf:()=>events,weekIncome:()=>500,weekVarTotal:()=>30});
  const old=c.budPeriodLegacy(period);assert.deepEqual(plain(old),{income:0,spent:0,incomplete:false});
  assert.equal(c.budPeriodCompute(period,{},events,expenses,{},old).available,470);
});
test('older bill and savings allocations require an explicit review before presenting spendable money',()=>{
  const c=context({budgetData:{'2026-10-05':{sav_amount:100,fixRates:{rent:250}}},txnData:[],ledgerOf:()=>[],weekIncome:()=>1000,weekVarTotal:()=>50});
  const old=c.budPeriodLegacy(period);assert.equal(old.allocationReview,true);
  assert.equal(c.budPeriodCompute(period,{},[],[],{},old).available,null);
  assert.equal(c.budPeriodCompute(period,{fundingConfirmed:true,savings:100,reserves:{rent:250}},[],[],{},old).available,600);
});
test('new period mode anchors calendar reports to today instead of the previous month’s Monday',()=>{
  const c=context({getMondayOf:()=>new Date(2026,8,28),budPeriodActive:()=>true});
  vm.runInContext(extract('getMonthDate'),c);
  // Override the real feature detector after loading the date helpers.
  c.budPeriodActive=()=>true;assert.equal(c.dateStr(c.getMonthDate(0)),'2026-10-01');
});
test('twice-monthly pay uses two calendar days rather than adding fourteen days',()=>{
  const c=context(),pay={payDate:'2026-01-15',paySecondDay:31};
  assert.equal(c.dateStr(c.incomeTwiceMonthlyNext(pay,'2026-02-16')),'2026-02-28');
  assert.equal(c.dateStr(c.incomeTwiceMonthlyNext(pay,'2026-03-01')),'2026-03-15');
  assert.equal(c.dateStr(c.incomeTwiceMonthlyNext(pay,'2026-03-16')),'2026-03-31');
  assert.equal(c.incomeTwiceMonthlyNext({...pay,paySecondDay:15},'2026-03-01'),null);
});
test('calendar reports clamp only the current month and keep future ranges in order',()=>{
  const c=context();c.budCalendarFactsHtml=(start,end)=>({start,end});
  assert.deepEqual(plain(c.budCalendarMonthHtml(new Date(2026,9,1))),{start:'2026-10-01',end:'2026-10-04'});
  assert.deepEqual(plain(c.budCalendarMonthHtml(new Date(2026,10,1))),{start:'2026-11-01',end:'2026-11-30'});
});
test('new desktop profiles get the requested six cards; legacy Grid and saved Dashboard survive',()=>{
  const c=context({loadHomeOrder:()=>null});
  vm.runInContext(['HOME_DEFAULT_WIDE','HOME_DASH_DEFAULT'].map(extractConst).join('\n')+'\n'+['homeDashNormalise','homeLayoutProfileNormalise','homeLayoutsNormalise'].map(extract).join('\n'),c);
  const fresh=c.homeLayoutsNormalise(null,0);assert.equal(fresh.desktop.composition,'dashboard');
  assert.deepEqual(plain(fresh.desktop.dashboard.main.filter(x=>x!=='session').slice(0,3)),['review','notes','habits']);
  assert.deepEqual(plain(fresh.desktop.dashboard.summary.filter(x=>!['weather','budget'].includes(x)).slice(0,3)),['balance','calories','weight']);
  assert.equal(c.homeLayoutsNormalise({order:['notes','session']},44).desktop.composition,'grid');
  c.loadHomeOrder=()=>[];assert.equal(c.homeLayoutsNormalise(null,0).desktop.composition,'grid');
  const saved={schemaVersion:2,mobile:{order:['weight'],hidden:['budget'],updatedAt:20},desktop:{composition:'dashboard',dashboard:{main:['notes','review'],summary:['weight']},hidden:['balance'],updatedAt:40}};
  const result=c.homeLayoutsNormalise(saved,40);assert.deepEqual(plain(result.desktop.dashboard),saved.desktop.dashboard);assert.deepEqual(plain(result.desktop.hidden),['balance']);assert.deepEqual(plain(result.mobile.order),['weight']);
});
test('calendar reports attribute an October payment to October even when its budget week began in September',()=>{
  const c=context({budgetData:{'2026-09-28':{}},txnData:[{date:'2026-10-03',amount:125}],ledgerData:[{kind:'income',date:'2026-10-02',amount:2000},{kind:'bill_payment',date:'2026-10-03',amount:500}],
    ledgerOf:()=>[{date:'2026-10-02',amount:2000}],weekIncome:()=>2000,weekVarTotal:()=>125});
  const m=c.budRecordedRange('2026-10-01','2026-10-31');assert.equal(m.income,2000);assert.equal(m.spent,125);assert.equal(m.billPaid,500);assert.equal(m.incomplete,false);
});
test('reading an unconfigured budget never writes or seeds a store',()=>{
  let writes=0;const c=context({lsSave:()=>writes++});assert.equal(c.budPeriodCurrent(),null);assert.equal(c.budPeriodMoney(),null);assert.equal(c.budPeriodActive(),false);assert.equal(writes,0);
});
test('period CSV leaves unknown money blank and exports recorded payments once',()=>{
  const c=context(),m=c.budPeriodCompute(period,{},[{id:'bill-1',kind:'bill_payment',date:'2026-10-03',amount:500}],[],{},{});
  const csv=c.budPeriodCSVText(m);assert.match(csv,/"Remaining spending budget",""/);
  assert.equal(csv.split('"bill-1"').length-1,1);assert.match(csv,/"Bills paid","500"/);
});
test('weekly review uses actual payments and preserves a frozen legacy review',()=>{
  const c=context({budgetData:{},txnData:[{date:'2026-10-03',amount:125}],ledgerData:[{kind:'income',date:'2026-10-02',amount:2000},{kind:'bill_payment',fixCatId:'rent',date:'2026-10-03',amount:500}],
    ledgerOf:()=>[],WKR_VAR_GROUPS:[],WKR_GROUPS:[{id:'fixedBills'},{id:'other'}],
    statsWeekCatDefs:(d,w,kind)=>kind==='variable'?[{id:'food',label:'Food'}]:[],varCatAmount:()=>125,
    loadFixCats:()=>[{id:'rent',name:'Rent'}],loadIncCats:()=>[],weekIncomeKeys:()=>[],statsWeekSpendQuality:()=>({})});
  c.budPeriodActive=()=>true;
  vm.runInContext(['wkrMoneyActuals','wkrDisplayActuals'].map(extract).join('\n'),c);
  const plan={money:{categoryMappings:{}}},m=c.wkrMoneyActuals('2026-09-28',plan);
  assert.equal(m.spendTotal,625);assert.equal(m.fixed,500);assert.equal(m.incomeTotal,2000);assert.equal(m.leftover,1375);
  assert.equal(m.periodMode,true);assert.equal(m.saved,0);assert.equal(m.hasData,true);
  const frozen={hasData:true,spendTotal:375,leftover:1425};
  assert.deepEqual(plain(c.wkrDisplayActuals('2026-09-28',{status:'completed',actualSnapshot:{money:frozen}},plan)),frozen);
});
test('swipeable update popup waits for restore and can be seen after dismissing the old banner',()=>{
  const c=context({profileData:{onboardingVersion:2,lastSeenWhatsNew:999},auth:{currentUser:{uid:'A'}},_cloudWorkoutReady:false});
  assert.equal(c.dailyUpdateBannerHtml(),'');assert.equal(c.dailyUpdatePopupEligible(),false);c._cloudWorkoutReady=true;assert.equal(c.dailyUpdatePopupEligible(),true);
  c.profileData.budgetRhythmSeen=1;assert.equal(c.dailyUpdatePopupEligible(),true);c.profileData.budgetRhythmSeen=2;assert.equal(c.dailyUpdatePopupEligible(),true);c.profileData.budgetRhythmSeen=3;assert.equal(c.dailyUpdatePopupEligible(),false);
  c.profileData={onboardingVersion:0};assert.equal(c.dailyUpdatePopupEligible(),false);
});
test('saving another profile field cannot undo a banner acknowledgement from another device',()=>{
  let cloud={name:'Before',budgetRhythmSeen:1,homeCustomiseSeen:1};
  const c=context({_bootPhase:false,_syncApplying:false,profileData:{name:'After'},fbRef:()=>({transaction:fn=>cloud=fn(cloud)})});
  vm.runInContext(extract('syncProfileToFirebase'),c);c.syncProfileToFirebase();assert.equal(cloud.name,'After');assert.equal(cloud.budgetRhythmSeen,1);assert.equal(cloud.homeCustomiseSeen,1);
});
test('budget-period configuration uses the registered blob path for sync and restore',()=>{
  const source=fs.readFileSync('js/app.js','utf8');assert.match(source,/syncBlobListen\(user.uid,'budgetCycles','daily_budget_cycles'/);
  let write;const c=context({lsSave:(...args)=>write=args});c.budCyclesSave({config:{frequency:'weekly'},periods:{}});assert.equal(write[0],'daily_budget_cycles');assert.equal(write[2],'budgetCycles');
});
test('an exact saved week retains its allocations and goal without a confirmation or write',()=>{
  const weeks={'2026-09-28':{inc_salary:1200,sav_amount:160,var_goal:300,fixRates:{rent:250}}},before=JSON.stringify(weeks);
  const c=context({budgetData:weeks,ledgerData:[],ledgerOf:()=>[],txnData:[{date:'2026-10-03',amount:210}],
    loadFixCats:()=>[{id:'rent',budget:999}],weekFixedContribution:(w,id)=>w.fixRates[id],weekFixedTotal:w=>w.fixRates.rent,
    weekIncome:w=>w.inc_salary,weekVarTotal:()=>210,weekSavedAmt:w=>w.sav_amount,getWeekVarGoal:w=>w.var_goal});
  c.budCyclesSave({config:{frequency:'weekly',anchor:'2026-09-28'},periods:{}});
  let writes=0;c.lsSave=()=>writes++;
  const m=c.budPeriodMoney();assert.equal(m.available,580);assert.equal(m.reserved,250);assert.equal(m.savings,160);assert.equal(m.record.goal,300);
  assert.equal(m.allocationReview,false);assert.equal(writes,0);assert.equal(JSON.stringify(weeks),before);
});
test('an explicit period allocation remains authoritative over a matching old week',()=>{
  const c=context(),p={start:'2026-09-28',end:'2026-10-04',days:7},saved={fundingConfirmed:true,savings:80,reserves:{rent:90}};
  assert.deepEqual(plain(c.budPeriodInheritedPlan(p,saved)),saved);
});
test('changing to a payday period prorates every fixed expense without writing or changing its definition',()=>{
  const cats=[
    {id:'rent',name:'Rent',amount:1300,cycle:'monthly',dueDate:'2026-10-05'},
    {id:'gym',name:'Gym',amount:20,cycle:'weekly',dueDate:'2026-10-02'},
    {id:'insurance',name:'Insurance',amount:130,cycle:'monthly'},
    {id:'paused',name:'Paused',amount:15,cycle:'weekly',status:'paused'}
  ],before=JSON.stringify(cats);
  let writes=0;
  const c=context({loadFixCats:()=>cats,activeCats:x=>x,
    catChargeableBudget:x=>x.status==='paused'?0:x.id==='insurance'?30:x.id==='rent'?300:20,
    lsSave:()=>writes++});
  const suggested=c.budPeriodInheritedPlan(period,null);
  assert.deepEqual(plain(suggested.reserves),{rent:600,gym:40,insurance:60,paused:0});
  assert.equal(suggested.provisionalFixedPlan,true);
  assert.equal(writes,0);assert.equal(JSON.stringify(cats),before);
});
test('an old all-zero period repairs even if the broken migration marked it reviewed',()=>{
  const c=context({loadFixCats:()=>[{id:'rent'},{id:'gym'}],activeCats:x=>x,catChargeableBudget:x=>x.id==='rent'?300:20});
  const saved={start:period.start,end:period.end,fundingConfirmed:true,reserves:{rent:0,gym:0},updatedAt:10};
  const repair=c.budPeriodInheritedPlan(period,saved);
  assert.equal(repair.automaticFixedRepair,true);assert.deepEqual(plain(repair.reserves),{rent:600,gym:40});
  assert.deepEqual(saved.reserves,{rent:0,gym:0});
  const mixed={...saved,reserves:{rent:0,gym:0,archived:22,__unitemised:14}};
  assert.deepEqual(plain(c.budPeriodInheritedPlan(period,mixed).reserves),{rent:600,gym:40,archived:22,__unitemised:14});
  assert.deepEqual(plain(c.budPeriodSuggestedReserves(period)),{rent:600,gym:40});
  const reviewed={...saved,allocationsReviewed:true};
  assert.equal(c.budPeriodInheritedPlan(period,reviewed).automaticFixedRepair,true);
  const confirmed={...reviewed,zeroFixedConfirmed:true};
  assert.equal(c.budPeriodInheritedPlan(period,confirmed).automaticFixedRepair,true);
  assert.equal(c.budPeriodZeroConfirmed(period,{rent:0,gym:0}),true);
  assert.equal(c.budPeriodZeroConfirmed(period,{rent:1,gym:0}),false);
});
test('week view shows a calculated read-only fixed expense snapshot',()=>{
  const cats=[{id:'rent',name:'Rent'}],c=context({loadFixCats:()=>cats,activeCats:x=>x,catChargeableBudget:()=>300,
    budCatNameHtml:(type,cat)=>'<span>'+cat.name+'</span>',catLabel:x=>x.name,escAttr:x=>x,escText:x=>x,
    fmtMoneyExact:n=>'$'+n,budPeriodLabel:()=> '2–15 Oct'});
  c.budPeriodLabel=()=> '2–15 Oct';
  const money={range:period,record:{reserves:{rent:600}},rows:[]};
  const html=c.budPeriodFixedRows(money);
  assert.match(html,/Rent[\s\S]*\$600/);
  assert.match(html,/Manage recurring bills/);assert.doesNotMatch(html,/data-period-reserve|type="number"|Manage rows|data-period-archive/);
});
test('week view archive keeps the row definition and uses the reversible category archive path',()=>{
  const cats=[{id:'rent',name:'Rent'}];let archive=null,saves=0,toast='';
  const c=context({loadFixCats:()=>cats,catLabel:x=>x.name,confirm:()=>true,budSaveDraft:()=>saves++,
    catArchive:(...args)=>archive=args,showToast:s=>toast=s});
  c.budPeriodArchiveFixed('rent');
  assert.deepEqual(plain(archive),['fix','rent',true]);assert.equal(saves,1);assert.match(toast,/history was kept/);
});
test('a next-period schedule change preserves the current period and inserts an explicit bridge with no gap',()=>{
  const c=context(),store={config:{frequency:'weekly',anchor:'2026-09-28'},periods:{}};
  const plan=c.budPeriodTransitionPlan(store,{frequency:'fortnightly',anchor:'2026-10-06'},'2026-10-04','next');
  assert.deepEqual(plain(plan.old),{id:'2026-09-28_2026-10-04',start:'2026-09-28',end:'2026-10-04',days:7});
  assert.deepEqual(plain(plan.special),{id:'2026-10-05_2026-10-05',start:'2026-10-05',end:'2026-10-05',days:1});
  assert.equal(plan.first.start,'2026-10-06');assert.equal(plan.destination.id,plan.special.id);
  const changed=c.budPeriodApplyTransition(store,plan);
  assert.deepEqual(changed.config,store.config);assert.equal(changed.transition.effectiveFrom,'2026-10-05');
  assert.equal(c.budPeriodRangeForStore(changed,'2026-10-04',0).id,plan.old.id);
  assert.equal(c.budPeriodRangeForStore(changed,'2026-10-04',1).id,plan.special.id);
  assert.equal(c.budPeriodRangeForStore(changed,'2026-10-04',2).start,'2026-10-06');
  assert.equal(c.budPeriodRangeForStore(changed,'2026-10-05',0).id,plan.special.id);
  assert.equal(c.budPeriodRangeForStore(changed,'2026-10-06',0).start,'2026-10-06');
});
test('starting a new rhythm today closes dated activity in the old period without deleting its plan',()=>{
  const c=context(),oldId='2026-09-28_2026-10-04',store={config:{frequency:'weekly',anchor:'2026-09-28'},periods:{[oldId]:{start:'2026-09-28',end:'2026-10-04',notes:'keep me',reserves:{rent:250}}}};
  const plan=c.budPeriodTransitionPlan(store,{frequency:'monthly',anchor:'2026-10-01'},'2026-10-04','now');
  assert.equal(plan.special.start,'2026-10-04');assert.equal(plan.special.end,'2026-10-31');assert.equal(plan.closedEnd,'2026-10-03');
  const changed=c.budPeriodApplyTransition(store,plan);
  assert.equal(changed.periods[oldId].closedEnd,'2026-10-03');assert.equal(changed.periods[oldId].notes,'keep me');
  assert.deepEqual(plain(changed.periods[oldId].reserves),{rent:250});
  assert.equal(c.budPeriodRangeForStore(changed,'2026-10-04',0).id,'2026-10-04_2026-10-31');
});
test('previous budget after an immediate change ends before the new period and keeps its saved plan key',()=>{
  const c=context({getLocalDate:()=> '2026-11-18'}),oldId='2026-11-02_2026-11-08',store={config:{frequency:'weekly',anchor:'2026-11-02'},periods:{[oldId]:{
    start:'2026-11-02',end:'2026-11-08',notes:'Original plan',opening:400,reserves:{rent:250},
    rollover:{to:'2026-11-09_2026-11-15',amount:50,destination:'budget'}
  }}};
  const plan=c.budPeriodTransitionPlan(store,{frequency:'monthly',anchor:'2026-11-01'},'2026-11-04','now');
  const changed=c.budPeriodApplyTransition(store,plan),before=JSON.stringify(changed);
  const current=c.budPeriodRangeForStore(changed,'2026-11-18'),previous=c.budPeriodRangeForStore(changed,'2026-11-18',-1);
  assert.deepEqual(plain(previous),{id:oldId,start:'2026-11-02',end:'2026-11-03',days:2});
  assert.deepEqual(plain(c.budPeriodRangeForStore(changed,'2026-11-03')),plain(previous));
  assert.deepEqual(plain(c.budPeriodAdjacent(changed,previous,1)),plain(current));
  assert.equal(c.budPeriodAdjacent(changed,previous,-1).end,'2026-11-01');
  const events=[{kind:'income',date:'2026-11-03',amount:1000},{kind:'income',date:'2026-11-05',amount:500}];
  const expenses=[{date:'2026-11-03',amount:20},{date:'2026-11-05',amount:30}];
  const oldMoney=c.budPeriodCompute(previous,changed.periods[previous.id],events,expenses,changed.periods,{});
  const newMoney=c.budPeriodCompute(current,changed.periods[current.id],events,expenses,changed.periods,{});
  assert.equal(oldMoney.income,1000);assert.equal(newMoney.income,500);
  assert.equal(oldMoney.spent,20);assert.equal(newMoney.spent,30);
  assert.equal(oldMoney.opening,400);assert.equal(oldMoney.record.notes,'Original plan');
  assert.equal(oldMoney.outgoing,50);assert.equal(newMoney.incoming,50);
  c.budCyclesSave(changed);vm.runInContext('budPeriodSelected="'+oldId+'"',c);
  assert.deepEqual(plain(c.budPeriodViewed()),plain(previous));
  assert.equal(JSON.stringify(changed),before);
});
test('a custom period closed early still navigates by its original configured duration',()=>{
  const c=context(),store={config:{frequency:'custom',anchor:'2026-11-02',end:'2026-11-08'},periods:{}};
  const plan=c.budPeriodTransitionPlan(store,{frequency:'monthly',anchor:'2026-11-01'},'2026-11-04','now');
  const changed=c.budPeriodApplyTransition(store,plan),closed=c.budPeriodRangeForStore(changed,'2026-11-18',-1);
  assert.equal(closed.end,'2026-11-03');assert.equal(closed.days,2);
  const earlier=c.budPeriodRangeForStore(changed,'2026-11-18',-2);
  assert.deepEqual(plain(earlier),{id:'2026-10-26_2026-11-01',start:'2026-10-26',end:'2026-11-01',days:7});
  assert.deepEqual(plain(c.budPeriodAdjacent(changed,earlier,1)),plain(closed));
});
test('three rhythm changes retain historical bridge dates, plans and both navigation directions after reload',()=>{
  let today='2026-10-03';const c=context({getLocalDate:()=>today,document:{getElementById:()=>null},showToast(){}});c.budPeriodRefresh=()=>{};
  const firstId='2026-09-28_2026-10-04',bridgeId='2026-10-05_2026-10-31',monthlyId='2026-11-01_2026-11-30';
  let store={config:{frequency:'weekly',anchor:'2026-09-28'},periods:{[firstId]:{start:'2026-09-28',end:'2026-10-04',notes:'Original weekly',reserves:{rent:25}}}};
  const change=(config,date,mode)=>{today=date;store=c.budPeriodApplyTransition(store,c.budPeriodTransitionPlan(store,config,today,mode));};
  change({frequency:'monthly',anchor:'2026-10-01'},today,'next');
  store.periods[bridgeId]={...store.periods[bridgeId],notes:'Bridge plan',opening:400,savings:50};
  store.periods[monthlyId]={start:'2026-11-01',end:'2026-11-30',notes:'November plan',reserves:{rent:80},rollover:{to:'later',amount:20,destination:'budget'}};
  change({frequency:'weekly',anchor:'2026-11-16'},'2026-11-18','now');
  const novemberBridge=c.budPeriodRangeForStore(store,today);
  change({frequency:'fortnightly',anchor:'2026-11-25'},'2026-11-20','next');
  assert.equal(store.history.length,2);assert.deepEqual(plain(store.config),{frequency:'weekly',anchor:'2026-09-28'});
  c.budCyclesSave(store);store=plain(c.budCyclesLoad());const before=JSON.stringify(store);
  assert.equal(c.budPeriodRangeForStore(store,'2026-10-12').id,bridgeId);
  assert.deepEqual(plain(c.budPeriodRangeForStore(store,'2026-11-10')),{id:monthlyId,start:'2026-11-01',end:'2026-11-17',days:17});
  assert.equal(store.periods[bridgeId].notes,'Bridge plan');assert.equal(store.periods[bridgeId].opening,400);
  assert.deepEqual(plain(store.periods[firstId].reserves),{rent:25});assert.equal(store.periods[monthlyId].notes,'November plan');
  assert.equal(store.periods[monthlyId].rollover.to,novemberBridge.id,'money already carried into this active period stays there');
  let range=c.budPeriodRangeForStore(store,'2026-10-03');
  for(let i=0;i<9;i++){
    const next=c.budPeriodAdjacent(store,range,1);assert.equal(next.start,c.budDateAdd(range.end,1));
    assert.equal(c.budPeriodAdjacent(store,next,-1).id,range.id);range=next;
  }
  assert.equal(JSON.stringify(store),before,'range readers never migrate or save history');
  c.budPeriodCancelTransition();store=plain(c.budCyclesLoad());
  assert.equal(store.transition,undefined);assert.equal(store.history.length,2);
  assert.equal(store.periods[monthlyId].rollover.to,novemberBridge.id);
  assert.equal(c.budPeriodRangeForStore(store,'2026-11-25').start,'2026-11-23','cancelling only the pending third change resumes the latest active schedule');
  assert.equal(c.budPeriodRangeForStore(store,'2026-10-12').id,bridgeId);
});
test('a future fortnightly switch keeps incoming money in this week and retargets only outgoing allocations',()=>{
  const c=context(),oldId='2026-12-07_2026-12-13',priorTarget='2026-12-14_2026-12-20';
  const store={config:{frequency:'weekly',anchor:'2026-12-07'},periods:{
    earlier:{start:'2026-11-30',end:'2026-12-06',notes:'keep',rollover:{to:oldId,amount:75,destination:'budget'}},
    [oldId]:{start:'2026-12-07',end:'2026-12-13',opening:100,notes:'current',rollover:{to:priorTarget,amount:20,destination:'budget'}}
  }};
  const plan=c.budPeriodTransitionPlan(store,{frequency:'fortnightly',anchor:'2026-12-15'},'2026-12-07','next');
  assert.deepEqual(plain(plan.rolloverIds),[oldId]);assert.equal(plan.special.id,'2026-12-14_2026-12-14');
  const next=c.budPeriodApplyTransition(store,plan);
  assert.deepEqual(plain(next.periods.earlier),store.periods.earlier);
  const current=c.budPeriodCompute(plan.old,next.periods[oldId],[],[],next.periods,{});
  assert.equal(current.incoming,75);assert.equal(current.available,155);
  assert.equal(next.periods[oldId].rollover.to,plan.special.id);
  assert.equal(c.budPeriodCompute(plan.special,{},[],[],next.periods,{}).incoming,20);
  const removed=c.budPeriodApplyTransition(store,plan,'remove');
  assert.equal(removed.periods[oldId].rollover,undefined);assert.deepEqual(plain(removed.periods.earlier),store.periods.earlier);
  const now=c.budPeriodTransitionPlan(store,{frequency:'fortnightly',anchor:'2026-12-08'},'2026-12-07','now');
  assert.ok(now.rolloverIds.includes('earlier'),'when the whole week is replaced its incoming link follows the selected allocation');
});
test('replacing and cancelling a scheduled payday restores the link while keeping later notes and rollover edits',()=>{
  const oldId='2026-12-07_2026-12-13',priorTarget='2026-12-14_2026-12-20',today='2026-12-07';
  const c=context({getLocalDate:()=>today,document:{getElementById:()=>null},showToast(){}});c.budPeriodRefresh=()=>{};
  const store={config:{frequency:'weekly',anchor:today},periods:{[oldId]:{start:today,end:'2026-12-13',rollover:{to:priorTarget,amount:30,destination:'budget'}}}};
  const apply=(s,anchor)=>c.budPeriodApplyTransition(s,c.budPeriodTransitionPlan(s,{frequency:'fortnightly',anchor},today));
  const first=apply(store,'2026-12-15'),firstBridge=first.transition.destinationId;
  first.periods[firstBridge].notes='Keep the shopping plan';
  first.periods[oldId].rollover.amount=45;
  const replaced=apply(first,'2026-12-17'),secondBridge=replaced.transition.destinationId;
  assert.equal(replaced.periods[oldId].rollover.to,secondBridge);assert.equal(replaced.periods[oldId].rollover.amount,45);
  c.budCyclesSave(replaced);c.budPeriodCancelTransition();const restored=c.budCyclesLoad();
  assert.equal(restored.transition,undefined);
  assert.deepEqual(plain(restored.periods[oldId].rollover),{to:priorTarget,amount:45,destination:'budget'});
  assert.equal(restored.periods[firstBridge].notes,'Keep the shopping plan');assert.equal(restored.periods[secondBridge],undefined);
});
test('first explicit payday change retains legacy Monday weeks, dated receipts, spending, savings, refunds and notes',()=>{
  const weeks={'2026-11-30':{inc_job:400,sav_amount:50,notes:'Earlier week'},'2026-12-07':{notes:'Last weekly plan'}};
  const events=[{id:'pay',kind:'income',date:'2026-12-08',amount:700},{id:'save',kind:'savings',date:'2026-12-16',amount:60}];
  const purchases=[{id:'buy',date:'2026-12-13',amount:32},{id:'refund',date:'2026-12-14',amount:-8}];
  const before=JSON.stringify([weeks,events,purchases]),store={config:null,periods:{}},today='2026-12-07';
  const c=context({budgetData:weeks,getLocalDate:()=> '2026-12-22'});
  const plan=c.budPeriodTransitionPlan(store,{frequency:'fortnightly',anchor:'2026-12-15'},today);
  const next=c.budPeriodApplyTransition(store,plan);c.budCyclesSave(next);
  const after=c.budCyclesLoad(),ranges=[0,1,2].map(i=>c.budPeriodRangeForStore(after,today,i));
  assert.deepEqual(ranges.map(r=>[r.start,r.end]),[['2026-12-07','2026-12-13'],['2026-12-14','2026-12-14'],['2026-12-15','2026-12-28']]);
  const money=ranges.map(r=>c.budPeriodCompute(r,{},events,purchases,after.periods,{}));
  assert.deepEqual(money.map(m=>[m.income,m.spent,m.savingsRecorded]),[[700,32,0],[0,-8,0],[0,0,60]]);
  assert.equal(store.config,null);assert.equal(JSON.stringify([weeks,events,purchases]),before);
  assert.equal(c.budPeriodRangeForStore(after,'2026-11-30').id,'2026-11-30_2026-12-06');
  assert.equal(context({budgetData:{}}).budPeriodSetupStore(store).config,null);
});
test('reading a scheduled transition and its archived periods writes nothing',()=>{
  const saved={config:{frequency:'weekly',anchor:'2026-09-28'},periods:{old:{start:'2026-09-01',end:'2026-09-07'}},transition:{config:{frequency:'fortnightly',anchor:'2026-10-06'},effectiveFrom:'2026-10-05'}};
  const c=context();c.budCyclesSave(saved);let writes=0;c.lsSave=()=>writes++;
  assert.deepEqual(plain(c.budCyclesLoad().transition),saved.transition);
  assert.equal(c.budPeriodCurrent().id,'2026-09-28_2026-10-04');assert.equal(writes,0);
});
test('a placeholder period receives suggestions but reviewed or explicit allowances never change',()=>{
  const c=context({loadFixCats:()=>[{id:'rent'}],activeCats:x=>x,catChargeableBudget:()=>250});
  const placeholder={start:period.start,end:period.end,updatedAt:10};
  const inherited=c.budPeriodInheritedPlan(period,placeholder);
  assert.equal(inherited.reserves.rent,500);assert.equal(inherited.updatedAt,10);assert.equal(inherited.provisionalFixedPlan,true);
  const explicit={...placeholder,reserves:{rent:375}};
  assert.deepEqual(plain(c.budPeriodInheritedPlan(period,explicit)),explicit);
  const confirmed={...placeholder,fundingConfirmed:true};
  assert.deepEqual(plain(c.budPeriodInheritedPlan(period,confirmed)),confirmed);
});
test('dated ChatGPT prices update automatic fortnight allowances through reload, rollover and a later price change',()=>{
  const config={frequency:'fortnightly',anchor:'2026-12-08'};
  const bill={id:'chatgpt',name:'ChatGPT',chargeType:'subscription',cycle:'monthly',amount:30,
    priceHistory:[{date:'2026-12-10',from:155,to:30}]};
  const events=[{kind:'bill_payment',id:'paid-155',fixCatId:'chatgpt',date:'2026-11-30',amount:155}];
  const purchases=[{date:'2026-12-09',amount:22},{date:'2026-12-18',amount:7}];
  const saved={reserves:{chatgpt:71.54,custom:75},opening:500,fundingConfirmed:true,notes:'keep'};
  const store={config,periods:{}},form={},fields={'sav-amount':{value:''},'week-notes':{value:'keep'}};
  let today='2026-12-10',writes=0;
  const boot=()=>{
    const c=context({S:{view:'budget'},budgetView:'week',escText:String,getLocalDate:()=>today,
      lsLoad:()=>plain(store),lsSave:(k,v)=>{writes++;Object.assign(store,plain(v));},
      ledgerOf:()=>[],budgetData:{},ledgerData:events,txnData:purchases,loadFixCats:()=>[bill],
      document:{getElementById:id=>id==='bp-form'?form:id==='bud-period-dialog'?{close(){}}:fields[id],querySelectorAll:()=>[]},
      FormData:class{get(k){return k==='opening'?'510':'';}}});
    vm.runInContext([extractConst('CAT_CYCLES'),extractConst('CAT_CHARGE_TYPES'),
      ...['catStatus','catIsCharging','catIsArchived','activeCats','catIsRecurring','catChargeType','catBudget','catChargeableBudget',
        'catAmount','catCycle','cyclePerWeek','catWeeklyFromAmount','budPriceChanges','budRecurringWeeklyAt','budRepricedReserve'].map(extract)].join('\n'),c);
    c.budPeriodDialog=()=>{};c.budPeriodLabel=()=>'';c.budPeriodRefresh=()=>{};
    return c;
  };
  let c=boot();
  const previous=c.budPeriodRange(config,today,-1),current=c.budPeriodRange(config,today,0),future=c.budPeriodRange(config,today,1);
  for(const p of [previous,current,future])store.periods[p.id]={...plain(saved),start:p.start,end:p.end};
  const original=JSON.stringify([store,events,purchases]),originalPast=JSON.stringify(store.periods[previous.id]);
  assert.equal(c.budPeriodMoney(previous).billPaid,155);
  assert.equal(c.budPeriodMoney(previous).record.reserves.chatgpt,71.54);
  assert.equal(c.budPeriodInheritedPlan(previous,null).reserves.chatgpt,71.54);
  assert.equal(c.budPeriodMoney(current).record.reserves.chatgpt,13.84);
  assert.equal(c.budPeriodMoney(future).record.reserves.chatgpt,13.84);
  assert.equal(c.budPeriodMoney(current).spent,29);
  assert.deepEqual(plain(c.budPeriodInheritedPlan(current,{reserves:{chatgpt:60}}).reserves),{chatgpt:60});
  const exactWeek=c.budPeriodRange({frequency:'weekly',anchor:'2026-12-07'},today,0);
  assert.equal(c.budPeriodInheritedPlan(exactWeek,{inheritedWeeklyPlan:true,reserves:{chatgpt:35.77}},{fix_chatgpt:'35.77'}).reserves.chatgpt,35.77);
  c.budPeriodSaveFields(false);
  assert.equal(JSON.stringify([store,events,purchases]),original);
  assert.equal(writes,0);

  c=boot();c.budPeriodAdjust();form.onsubmit({preventDefault(){},target:form});
  assert.equal(writes,1);assert.equal(store.periods[current.id].opening,510);
  assert.deepEqual(store.periods[current.id].reserves,{chatgpt:13.84,custom:75});
  assert.equal(store.periods[current.id].notes,'keep');
  assert.equal(JSON.stringify(store.periods[previous.id]),originalPast);

  today='2027-01-08';bill.amount=52;bill.priceHistory.push({date:'2027-01-08',from:30,to:52});
  c=boot();
  assert.equal(c.budPeriodMoney(current).record.reserves.chatgpt,13.84);
  assert.equal(c.budPeriodMoney(future).record.reserves.chatgpt,13.84,'the untouched next fortnight retains its effective allowance after it closes');
  assert.equal(c.budPeriodMoney().record.reserves.chatgpt,24);
  assert.equal(c.budPeriodMoney(previous).billPaid,155);assert.equal(writes,1);
});
test('moving between period breakdowns does not stamp an untouched allocation plan',()=>{
  const fields={'sav-amount':{value:'200'},'week-notes':{value:''}};
  const c=context({S:{view:'budget'},budgetView:'week',document:{getElementById:id=>fields[id],querySelectorAll:()=>[{dataset:{periodReserve:'rent'},value:'500'}]}});
  c.budPeriodViewed=()=>period;
  c.budCyclesSave({config:{frequency:'fortnightly',anchor:period.start},periods:{[period.id]:{start:period.start,end:period.end,savings:200,reserves:{rent:500},updatedAt:50}}});
  let writes=0;c.lsSave=()=>writes++;
  c.budPeriodSaveFields(false);assert.equal(writes,0);
  fields['sav-amount'].value='250';c.budPeriodSaveFields(false);assert.equal(writes,1);
});
test('period Outlook gives back only reserves for charges due before payday, once per bill',()=>{
  const c=context({nextPayInfo:()=>({date:new Date(2026,9,10)}),billOccurrences:()=>[
    {kind:'charge',cat:{id:'rent'},date:new Date(2026,9,5),amount:100},
    {kind:'charge',cat:{id:'rent'},date:new Date(2026,9,8),amount:100}]});
  const f=c.budPeriodForecast({range:period,available:500,record:{reserves:{rent:600}},rows:[]});
  assert.equal(f.addBack,200);assert.equal(f.projected,500);
});

test('restored period totals cancel older count-up frames before publishing the balance',()=>{
  const pending=new Map(),el={textContent:''};let seq=0;
  const c=context({performance:{now:()=>0},requestAnimationFrame:fn=>{pending.set(++seq,fn);return seq;},cancelAnimationFrame:id=>pending.delete(id),
    document:{getElementById:id=>id==='bud-hero-avail'?el:null},fmtMoneyExact:n=>'$'+n,updateVarGoalCard:()=>{},budPaceText:()=>''});
  vm.runInContext(extract('countUp'),c);c.budPeriodCardMode=()=>false;
  c.countUp(el,790);assert.equal(pending.size,1);
  c.budPeriodPaintMoney({available:580,range:period,spent:210,billPaid:0,reserved:250,savings:160,outgoing:0,income:1200,funded:1200,opening:0,incoming:0});
  assert.equal(pending.size,0);assert.equal(el.textContent,'$580');
});

test('twice-monthly budgets follow calendar paydays, including short months and navigation',()=>{
  const c=context(),cfg={frequency:'semimonthly',anchor:'2026-01-15',secondDay:31};
  const dates=[['2026-02-14','2026-01-31','2026-02-14'],['2026-02-15','2026-02-15','2026-02-27'],['2026-02-28','2026-02-28','2026-03-14']];
  dates.forEach(([day,start,end])=>{const p=c.budPeriodRange(cfg,day,0);assert.equal(p.start,start);assert.equal(p.end,end);});
  assert.equal(c.budPeriodRange(cfg,'2026-02-15',1).start,'2026-02-28');
  assert.equal(c.budPeriodRange(cfg,'2026-02-15',-1).start,'2026-01-31');
  assert.equal(c.budPeriodRange({...cfg,secondDay:15},'2026-02-15',0),null);
  assert.equal(c.budPeriodRange({...cfg,anchor:'2024-01-30'},'2024-02-29',0).end,'2024-03-29');
});

test('linked budgets resolve the selected income schedule read-only, retaining saved history',()=>{
  let source={id:'salary',payCycle:'fortnightly',payDate:'2026-10-02'};
  const c=context({loadIncCats:()=>[source],activeCats:x=>x.filter(c=>!c.archived),incomePayCycle:x=>x.payCycle});
  const saved={config:{frequency:'weekly',anchor:'2026-09-28',sourceId:'salary'},periods:{old:{opening:400}}};
  c.budCyclesSave(saved);let writes=0;c.lsSave=()=>writes++;
  assert.equal(c.budPeriodCurrent().end,'2026-10-15');
  assert.deepEqual(plain(c.budCyclesLoad().periods),saved.periods);
  source={...source,payCycle:'monthly',payDate:'2026-01-31'};
  assert.equal(c.budPeriodCurrent().start,'2026-09-30');
  source.archived=true;
  assert.equal(c.budPeriodCurrent().start,'2026-09-28');
  assert.equal(writes,0);assert.equal(saved.config.frequency,'weekly');
});

test('fixed pay prefills only the recording draft; variable pay remains blank with an optional estimate',()=>{
  const fixed={id:'fixed',payAmount:1800,payMode:'fixed'},variable={id:'hourly',payAmount:999,payMode:'variable'};
  const form={elements:{category:{value:'fixed'},amount:{value:''},hours:{value:''}}};
  const nodes={'bp-form':form,'bi-estimate':{},'bi-record-hint':{},'bi-estimate-result':{}};
  const c=context({activeCats:x=>x,loadIncCats:()=>[fixed,variable],getHourlyRate:id=>id==='hourly'?25:0,document:{getElementById:id=>nodes[id]}});
  c.budIncomeRecordFill();assert.equal(form.elements.amount.value,1800);assert.equal(nodes['bi-estimate'].hidden,true);
  form.elements.category.value='hourly';c.budIncomeRecordFill();assert.equal(form.elements.amount.value,'');assert.equal(nodes['bi-estimate'].hidden,false);
  form.elements.hours.value=12.5;c.budIncomeEstimate();assert.equal(form.elements.amount.value,312.5);
  assert.equal(variable.payAmount,999);assert.equal(fixed.payAmount,1800);
});

function receivedFixture({old=0,events=[]}={}){
  const form={elements:{category:{value:'salary'},amount:{value:''},date:{value:'2026-10-04'},hours:{value:''},duplicate:{checked:false},weekMode:{value:''}},querySelector:()=>({})};
  const nodes={'bp-form':form,'bi-estimate':{},'bi-record-hint':{},'bi-history':{},'bi-duplicate':{},'bp-error':{},'bud-period-dialog':{close(){}}};
  const cats=[{id:'salary',name:'Salary',payAmount:1800,payMode:'fixed'}],weeks=old?{'2026-09-28':{inc_salary:String(old)}}:{};
  let writes=0,seq=0;
  const c=context({document:{getElementById:id=>nodes[id]},FormData:class{constructor(f){this.f=f;}get(k){return this.f.elements[k]?.value||'';}has(k){return !!this.f.elements[k]?.checked;}},
    activeCats:x=>x,loadIncCats:()=>cats,getHourlyRate:()=>0,budgetData:weeks,ledgerData:events,ledgerOf:()=>events,
    weekIncome:w=>Number(w.inc_salary||0),catLabel:c=>c.name,escAttr:x=>x,escText:x=>x,
    txnWeekOf:()=> '2026-09-28',genLedgerId:()=> 'new-'+(++seq),saveLedger:()=>writes++,budSaveData:()=>writes++});
  c.budPeriodDialog=()=>{};c.budPeriodRefresh=()=>{};c.budPeriodRecord('income');
  return {c,form,nodes,cats,events,weeks,writes:()=>writes,submit:()=>form.onsubmit({preventDefault(){},target:form})};
}

test('confirming fixed pay records the editable actual amount once, even with a repeated submit',()=>{
  const f=receivedFixture();assert.equal(f.form.elements.amount.value,1800);assert.equal(f.writes(),0);
  f.form.elements.amount.value=1790;f.submit();f.submit();
  assert.equal(f.events.length,1);assert.equal(f.events[0].amount,1790);assert.equal(f.weeks['2026-09-28'].inc_salary,'1790');assert.equal(f.writes(),2);
});

test('future pay, removed sources and accidental same-day duplicates cannot fund the budget',()=>{
  let f=receivedFixture();f.form.elements.date.value='2026-10-05';f.submit();assert.equal(f.events.length,0);
  f=receivedFixture();f.cats.length=0;f.submit();assert.equal(f.events.length,0);
  f=receivedFixture({old:1800,events:[{kind:'income',streamId:'salary',date:'2026-10-04',amount:1800}]});
  f.submit();assert.equal(f.events.length,1);assert.match(f.nodes['bp-error'].textContent,/already recorded/);
  f.form.elements.duplicate.checked=true;f.submit();assert.equal(f.events.length,2);assert.equal(f.weeks['2026-09-28'].inc_salary,'3600');
});

test('dating income already included in a legacy week does not add it again',()=>{
  const f=receivedFixture({old:1800});f.submit();assert.equal(f.events.length,0);
  f.form.elements.weekMode.value='record_only';f.submit();
  assert.equal(f.events.length,1);assert.equal(f.events[0].weekMode,'record_only');assert.equal(f.weeks['2026-09-28'].inc_salary,'1800');
});

test('income setup saves explicitly, preserves other sources/history, and rejects stale drafts',()=>{
  let cats=[{id:'salary',name:'Salary',payCycle:'weekly',payDate:'2026-09-28',payAmount:1000},{id:'side',name:'Other',payCycle:'irregular'}];
  let saves=0;
  const fields={name:'Salary updated',mode:'fixed',cycle:'fortnightly',amount:'1800',payDate:'2026-10-02',secondDay:'',follow:true};
  const action={append(){},textContent:''},form={};
  const nodes={'bp-form':form,'bp-error':{}};
  const c=context({loadIncCats:()=>plain(cats),saveIncCats:v=>{cats=plain(v);saves++;},activeCats:x=>x,incomePayCycle:x=>x.payCycle||'weekly',getHourlyRate:()=>0,
    incomeNextPay:()=>null,escText:x=>x,escAttr:x=>x,INC_PAY_CYCLES:[{id:'weekly',label:'Weekly'},{id:'fortnightly',label:'Fortnightly'}],
    document:{getElementById:id=>nodes[id],createElement:()=>({})},renderBudgetConfig(){},showToast(){},
    FormData:class{get(k){return fields[k]??'';}has(k){return fields[k]===true;}}});
  c.budPeriodDialog=()=>({querySelector:()=>action});c.budIncomeFields=()=>{};c.budPeriodRefresh=()=>{};c.budIncomeManage=()=>{};
  c.budCyclesSave({config:{frequency:'weekly',anchor:'2026-09-28'},periods:{old:{opening:200}}});
  c.budIncomeEdit('salary');assert.equal(saves,0);
  const concurrent=c.budCyclesLoad();concurrent.periods.newer={opening:777};c.budCyclesSave(concurrent);
  form.onsubmit({preventDefault(){},target:form});
  assert.equal(saves,1);assert.equal(cats[0].payAmount,1800);assert.equal(cats[0].payMode,'fixed');assert.equal(cats[1].name,'Other');
  assert.equal(c.budCyclesLoad().transition.config.sourceId,'salary');assert.equal(c.budCyclesLoad().periods.old.opening,200);
  assert.equal(c.budCyclesLoad().periods.newer.opening,777);
  const pending=JSON.stringify(c.budCyclesLoad());fields.amount='1820';fields.name='Salary with overtime';
  c.budIncomeEdit('salary');form.onsubmit({preventDefault(){},target:form});
  assert.equal(JSON.stringify(c.budCyclesLoad()),pending,'editing only pay leaves the future transition intact');
  const original=plain(c.budCyclesLoad());original.config={frequency:'weekly',anchor:'2026-09-28',sourceId:'side'};
  c.budCyclesSave(original);fields.follow=false;fields.name='Former job';fields.cycle='irregular';fields.payDate='';
  const futureJob=JSON.stringify(c.budCyclesLoad());
  c.budIncomeEdit('side');form.onsubmit({preventDefault(){},target:form});
  assert.equal(JSON.stringify(c.budCyclesLoad()),futureJob,'editing the previous source preserves the planned job and earlier schedule');
  c.budIncomeEdit('salary');cats[0].name='Changed on another device';
  form.onsubmit({preventDefault(){},target:form});assert.equal(saves,3);assert.match(nodes['bp-error'].textContent,/changed elsewhere/);fields.cycle='fortnightly';fields.payDate='2026-10-02';
  c.budCyclesSave({config:{frequency:'weekly',anchor:'2026-09-28'},history:[{effectiveFrom:'2026-10-01',config:{frequency:'fortnightly',anchor:'2026-10-01',sourceId:'salary'}}],periods:{old:{opening:200}}});
  c.budIncomeEdit('salary');fields.follow=false;form.onsubmit({preventDefault(){},target:form});
  const detached=c.budCyclesLoad();assert.equal(c.budPeriodConfigAt(detached,'2026-10-04').sourceId,undefined);
  assert.equal(detached.history[0].config.anchor,'2026-10-01');assert.equal(detached.periods.old.opening,200);
});

test('saving dates from the setup form keeps failed drafts, checks the owner and re-previews changed rollover allocations',()=>{
  const today='2026-12-07',oldId='2026-12-07_2026-12-13';
  const form={elements:{source:{value:''},frequency:{value:'fortnightly'},
    anchor:{value:'2026-12-15',defaultValue:today,dataset:{frequency:'weekly',anchor:today}},
    end:{value:''},secondDay:{value:''},transitionMode:{value:'next'}}};
  let owner='one',fail=true,closes=0,saved={config:{frequency:'weekly',anchor:today},periods:{
    [oldId]:{start:today,end:'2026-12-13',notes:'Keep this',rollover:{to:'2026-12-14_2026-12-20',amount:25,destination:'budget'}}
  }};
  const nodes={'bp-form':form,'bp-transition-preview':{dataset:{}},'bp-error':{},'bud-period-dialog':{close:()=>closes++}};
  const c=context({budPlanOwner:()=>owner,getLocalDate:()=>today,activeCats:v=>v,loadIncCats:()=>[],escText:String,escAttr:String,fmtDate:String,
    lsLoad:()=>plain(saved),lsSave:(_,v)=>{if(fail)return false;saved=plain(v);return true;},
    FormData:class{get(key){return form.elements[key]?.value||'';}},setView(){},setBudgetView(){},document:{getElementById:id=>nodes[id]}});
  c.budPeriodRefresh=()=>{};c.budPeriodDialog=()=>({querySelector:()=>({})});c.budPeriodLabel=p=>p.id;c.budPeriodSetupFields=()=>c.budPeriodSetupPreview();
  const submit=()=>form.onsubmit({preventDefault(){},target:form});
  c.budPeriodSetup();const before=JSON.stringify(saved);submit();
  assert.equal(JSON.stringify(saved),before);assert.equal(closes,0);assert.match(nodes['bp-error'].textContent,/could not save/i);
  fail=false;owner='other';submit();assert.equal(JSON.stringify(saved),before);assert.equal(closes,0);
  owner='one';saved.periods[oldId].rollover.amount=50;submit();assert.equal(saved.transition,undefined);assert.match(nodes['bp-error'].textContent,/updated preview/);
  submit();assert.equal(closes,1);assert.equal(saved.periods[oldId].rollover.amount,50);assert.equal(saved.periods[oldId].notes,'Keep this');
  assert.equal(saved.transition.config.frequency,'fortnightly');
});

test('a storage failure rolls back both the new payday and pay source, and the same form can retry',()=>{
  const {app,Cloud,Store}=require('./harness.cjs'),cloud=new Cloud(),disk=new Store(),c=app(cloud,disk);
  vm.runInContext(fs.readFileSync('js/finance-periods.js','utf8'),c);
  vm.runInContext(extract('saveIncCats'),c);
  const cats=[{id:'salary',name:'Salary',payCycle:'weekly',payDate:'2026-12-07',payAmount:800}];
  disk.setItem('daily_budget_inc_cats',JSON.stringify(cats));
  disk.setItem('daily_budget_cycles',JSON.stringify({config:{frequency:'weekly',anchor:'2026-12-07',sourceId:'salary'},periods:{}}));
  const before=[...disk.data],set=disk.setItem.bind(disk);
  let fail=true;disk.keys=()=>[...disk.data.keys()];disk.setItem=(k,v)=>{
    if(fail&&k==='daily_budget_cycles'){fail=false;throw Error('simulated disk full');}
    set(k,v);
  };
  const form={},error={},fields={name:'New job',mode:'fixed',amount:'1700',cycle:'fortnightly',payDate:'2026-12-15'};
  Object.assign(c,{getLocalDate:()=> '2026-12-07',budPlanOwner:()=> 'owner',loadIncCats:()=>c.lsLoad('daily_budget_inc_cats',[]),activeCats:x=>x,
    incomePayCycle:x=>x.payCycle,getHourlyRate:()=>0,escText:String,escAttr:String,INC_PAY_CYCLES:[],
    document:{getElementById:id=>id==='bp-form'?form:error,createElement:()=>({})},
    FormData:class{get(k){return fields[k]||'';}has(k){return k==='follow';}},
    budPeriodDialog:()=>({querySelector:()=>({append(){}})}),budIncomeFields(){},renderBudgetConfig(){},budPeriodRefresh(){},budIncomeManage(){}});
  c.budIncomeEdit('salary');const submit=()=>form.onsubmit({preventDefault(){},target:form});submit();
  assert.match(error.textContent,/could not save/i);assert.deepEqual([...disk.data],before);assert.equal(cloud.writes.length,0);
  submit();assert.equal(c.budCyclesLoad().config.anchor,'2026-12-07');
  assert.equal(c.budCyclesLoad().transition.config.anchor,'2026-12-15');assert.equal(c.loadIncCats()[0].payAmount,1700);
});
