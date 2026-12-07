const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const model=require('../js/home-category-model.js');
const {categoryProfile,categoryVisible,categoryCells,categoryPaceModel,categoryMealModel}=model;
test('a new Home starts in the curated card order for its device',()=>{
 const phone=categoryProfile(null,'mobile'),desktop=categoryProfile(null,'desktop');
 assert.deepEqual(categoryVisible(phone,'mobile'),[
  'weather','activity','review','budget','training','food','habits','stats','shopping','weight','records','journal'
 ]);
 assert.deepEqual(categoryVisible(desktop,'desktop'),[
  'training','weather','activity','habits','shopping','weight','records','food','stats','journal','review'
 ]);
 assert.deepEqual(phone.hidden,['planner']);assert.deepEqual(desktop.hidden,['planner']);
 assert.ok(desktop.order.includes('budget'),'Budget remains included in the desktop Training card');
});
test('category layout defaults on, honours explicit legacy choice and does not mutate input',()=>{
 const input={enabled:true,order:['food','bogus','food','training'],hidden:['weather','weather','bogus']},before=JSON.stringify(input);
 const p=categoryProfile(input,'mobile');assert.equal(JSON.stringify(input),before);assert.deepEqual(p.order.slice(0,2),['food','training']);assert.equal(p.order.length,model.CATEGORY_HOME_CARDS.length);assert.deepEqual(p.hidden,['weather','planner']);assert.equal(categoryProfile('{bad','mobile').enabled,true);assert.equal(categoryProfile(null,'desktop').enabled,true);assert.equal(categoryProfile({enabled:false},'mobile').enabled,false);
});
test('Planner is opt-in for saved layouts and can occupy a full row without moving earlier cards',()=>{
 for(const mode of ['mobile','desktop']){
  const oldOrder=model.CATEGORY_HOME_CARDS.map(card=>card.id).filter(id=>id!=='planner').reverse();
  const oldLayout={enabled:true,order:oldOrder,hidden:['stats','budget']};
  const upgraded=categoryProfile(JSON.stringify(oldLayout),mode);
  assert.deepEqual(upgraded.order,[...oldOrder,'planner']);
  assert.deepEqual(upgraded.hidden,[...oldLayout.hidden,'planner']);
  const originalVisible=categoryVisible(oldLayout,mode);
  assert.deepEqual(categoryVisible(upgraded,mode),originalVisible);
  upgraded.hidden=upgraded.hidden.filter(id=>id!=='planner');
  const restored=categoryProfile(JSON.stringify(upgraded),mode);
  assert.deepEqual(restored,upgraded);
  const {planner,...earlier}=categoryCells(categoryVisible(restored,mode),mode);
  assert.deepEqual(earlier,categoryCells(originalVisible,mode));
  assert.deepEqual(planner,{row:earlier[originalVisible.at(-1)].row+1,span:mode==='mobile'?2:12});
 }
});
test('combining Budget retains its standalone placement and hidden choice',()=>{
 const p=categoryProfile({enabled:true,order:['food','budget','training']},'desktop');assert.ok(!categoryVisible(p).includes('budget'));p.hidden.push('training');assert.deepEqual(categoryVisible(p).slice(0,2),['food','budget']);p.hidden.push('budget');assert.ok(!categoryVisible(p).includes('budget'));
});
test('phone Training and Budget keep independent positions and visibility without rewriting the profile',()=>{
 const p=categoryProfile({enabled:true,order:['budget','weather','training']},'mobile'),before=JSON.stringify(p);
 assert.deepEqual(categoryVisible(p,'mobile').slice(0,3),['budget','weather','training']);
 assert.deepEqual(categoryVisible(p,'desktop').slice(0,2),['weather','training']);
 assert.equal(JSON.stringify(p),before);
 p.hidden=['training'];assert.ok(categoryVisible(p,'mobile').includes('budget'));
 p.hidden=['budget'];assert.ok(categoryVisible(p,'mobile').includes('training'));
 assert.ok(!categoryVisible(p,'mobile').includes('budget'));
 const cells=categoryCells(categoryVisible(categoryProfile(null,'mobile'),'mobile'),'mobile');
 assert.equal(cells.training.span,2);assert.equal(cells.budget.span,2);assert.equal(cells.training.row,cells.budget.row+1);
});
test('every reordered and hidden card packs in source order without grid holes',()=>{
 for(const mode of ['mobile','desktop'])for(let offset=0;offset<model.CATEGORY_HOME_CARDS.length;offset++){
  const p=categoryProfile(null,mode);p.order=p.order.slice(offset).concat(p.order.slice(0,offset));p.hidden=p.order.filter((_,i)=>i%3===0);const ids=categoryVisible(p,mode),cells=categoryCells(ids,mode);let previous=0;const rows={};
  ids.forEach(id=>{assert.ok(cells[id].row>=previous);previous=cells[id].row;rows[previous]=(rows[previous]||0)+cells[id].span;});Object.values(rows).forEach(total=>assert.equal(total,mode==='mobile'?2:12));
 }
 assert.deepEqual(categoryCells([],'mobile'),{});
});
function pace(extra={}){return categoryPaceModel({dates:['2026-10-19','2026-10-20','2026-10-21'],today:'2026-10-21',weekly:{'2026-10-19':{goal:140}},transactions:[{date:'2026-10-19',amount:30},{date:'2026-10-20',amount:5}],habitLog:{},habitCount:6,...extra});}
test('spending is cumulative weekly pace, allowing recovery after an expensive day',()=>{assert.deepEqual(pace().map(d=>d.state),['over','on','no-entries']);assert.deepEqual(pace().map(d=>d.allowance),[20,40,60]);});
test('missing targets, undated totals, invalid amounts and future days cannot imply success',()=>{
 assert.equal(pace({weekly:{}})[0].state,'no-target');assert.equal(pace({weekly:{'2026-10-19':{goal:140,incomplete:true}}})[0].state,'unknown');
 for(const amount of [null,undefined,'',' ',NaN,true])assert.equal(pace({transactions:[{date:'2026-10-19',amount}]})[0].state,'unknown');
 const refund=pace({transactions:[{date:'2026-10-19',amount:15},{date:'2026-10-19',amount:'-5.00'}]})[0];
 assert.equal(refund.spent,10);assert.equal(refund.state,'on');
 assert.equal(pace({today:'2026-10-19'})[1].state,'future');
});
test('each week resets pace, including Australian daylight-saving week',()=>{
 const r=pace({dates:['2026-10-04','2026-10-05'],today:'2026-10-05',weekly:{'2026-09-28':{goal:70},'2026-10-05':{goal:140}},transactions:[{date:'2026-10-04',amount:65},{date:'2026-10-05',amount:15}]});assert.deepEqual(r.map(d=>d.spent),[65,15]);assert.deepEqual(r.map(d=>d.allowance),[70,20]);
});
test('habit logs distinguish absent days, explicit zero, duplicates and deleted indices',()=>{
 const r=pace({habitLog:{'2026-10-19':[],'2026-10-20':[0,0,1,5,6,-1,'2']}});assert.deepEqual(r.map(d=>d.habits),[0,3,null]);
});
test('Home activity uses matching scored ticks and leaves unknown days unscored',()=>{
 const {c,memory,pushes}=context();
 c.escAttr=s=>String(s);c.categoryDate=s=>s;c.getLocalDate=()=> '2026-10-21';c.localMidnight=d=>new Date(d+'T12:00:00Z');
 c.fmtMoneyExact=n=>'$'+n;c.categoryHeading=()=>'';c.categoryLink=()=>'';
 c.categoryActivityModel=()=>Array.from({length:7},(_,i)=>({date:'2026-10-'+(15+i),state:['on','over','unknown','no-target','no-entries','on','over'][i],habits:[6,3,0,null,6,null,2][i],habitCount:6,allowance:null}));
 const html=c.categoryActivity();assert.equal((html.match(/role="img"/g)||[]).length,14);
 assert.equal((html.match(/<svg /g)||[]).length,9);assert.doesNotMatch(html,/cat-habit-meter|width:.*%|>!</);
 assert.match(html,/All habits complete/);assert.match(html,/0 of 6 habits completed/);assert.match(html,/No habit log/);
 assert.doesNotMatch(html,/Status key|>Today so far\.</);
 assert.match(html,/aria-label="Spending · 2026-10-21: Above weekly pace · Today so far"/);
 assert.match(html,/aria-label="Habits · 2026-10-21: 2 of 6 habits completed · Not all habits complete · Today so far"/);
 assert.match(html,/aria-label="Spending · 2026-10-19: No spending entries"/);
 assert.equal(memory.size,0);assert.equal(pushes.length,0);
 c.categoryActivityModel=()=>Array.from({length:7},(_,i)=>({date:'2026-10-'+(15+i),state:'unknown',habits:0,habitCount:0,allowance:null}));
 assert.doesNotMatch(c.categoryActivity(),/<svg /);assert.match(c.categoryActivity(),/No habits set/);
});
test('meal totals distinguish unknown calories, missing meals and a real zero',()=>{
 const entries=[{meal:'breakfast',nutritionStatus:'known',nutrition:{calories:480}},{meal:'lunch',nutritionStatus:'known',nutrition:{calories:300}},{meal:'lunch',nutritionStatus:'unknown',nutrition:{}},{meal:'snacks',nutritionStatus:'known',nutrition:{calories:0}}];
 const r=categoryMealModel({entries},[['breakfast','Breakfast'],['lunch','Lunch'],['dinner','Dinner'],['snacks','Snacks']]);assert.deepEqual(r.map(x=>x.calories),[480,300,null,0]);assert.equal(r[1].unknown,1);assert.equal(r[2].count,0);
});
function context(){const memory=new Map(),pushes=[],toasts=[];let fail=false;const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>{if(fail&&k.endsWith('_ts')){fail=false;throw Error('full');}memory.set(k,String(v));},removeItem:k=>memory.delete(k)};
 const c=vm.createContext({...model,localStorage:storage,_bootPhase:false,_syncApplying:0,syncBlobPush:(...a)=>pushes.push(a),showToast:s=>toasts.push(s),document:{addEventListener(){}},window:{addEventListener(){}}});vm.runInContext(fs.readFileSync(require.resolve('../js/home-category.js'),'utf8'),c);return {c,memory,pushes,toasts,fail:()=>fail=true};}
test('loading or drafting a layout writes nothing and stores remain independent',()=>{const f=context();f.c.categoryLoad('mobile');f.c.categoryDraft('desktop');assert.equal(f.memory.size,0);assert.equal(f.pushes.length,0);assert.equal(f.c.categorySave('mobile',{enabled:false}),true);assert.equal(f.c.categoryLoad('desktop').enabled,true);assert.equal(f.c.categoryLoad('mobile').enabled,false);assert.equal(f.memory.has('daily_category_home_desktop'),false);assert.deepEqual(f.pushes[0],['categoryHomeMobile','daily_category_home_mobile']);});
test('layout save failure rolls back both value and timestamp without pushing',()=>{const f=context();f.memory.set('daily_category_home_mobile','old');f.memory.set('daily_category_home_mobile_ts','123');f.fail();assert.equal(f.c.categorySave('mobile',{enabled:true}),false);assert.equal(f.memory.get('daily_category_home_mobile'),'old');assert.equal(f.memory.get('daily_category_home_mobile_ts'),'123');assert.equal(f.pushes.length,0);assert.equal(f.toasts.length,1);});
test('cloud application and boot cannot persist layout drafts',()=>{const f=context();f.c._bootPhase=true;assert.equal(f.c.categorySave('mobile',{enabled:true}),false);f.c._bootPhase=false;f.c._syncApplying=1;assert.equal(f.c.categorySave('mobile',{enabled:true}),false);assert.equal(f.memory.size,0);});
test('saved timestamps advance even when the clock moves backwards',()=>{const f=context(),future=Date.now()+100000;f.memory.set('daily_category_home_desktop_ts',String(future));f.c.categorySave('desktop',{enabled:true});assert.equal(Number(f.memory.get('daily_category_home_desktop_ts')),future+1);});
test('Stats comparisons describe change without inventing progress or judging weight',()=>{
 const compare=model.categoryStatsComparison;
 assert.match(compare([],'strength','kg'),/first record/);
 assert.match(compare([{value:60}],'strength','kg'),/First reading/);
 assert.equal(compare([{value:60},{value:62.5}],'strength','kg × 8 reps'),'+2.5 kg across 2 recorded sessions');
 assert.equal(compare([{value:81.4},{value:80.8}],'weight','kg'),'-0.6 kg across 2 weigh-ins');
 assert.equal(compare([{value:60},{value:60}],'strength','kg'),'No change across 2 recorded sessions');
 assert.equal(compare([{value:6},{value:5},{value:3},{value:2}],'consistency','days'),'1 fewer day with workouts than the previous week');
});
test('phone habits show up to six inline; overflow and desktop retain a full-list action',()=>{
 const {c}=context();let mode='mobile';c.layoutMode=()=>mode;c.getLocalDate=()=>'2026-10-28';c.habitsLog={};c.categoryHeading=()=>'<h2>Daily habits</h2>';c.escText=String;
 for(const n of [0,4,6,7]){
  c.habitsData=Array.from({length:n},(_,i)=>'Habit '+i);const html=c.categoryHabits();
  assert.equal((html.match(/data-cat-habit=/g)||[]).length,Math.min(n,6));
  assert.equal(html.includes('data-cat-action="habits"'),n>6);
  assert.equal(html.includes('data-cat-action="habits-edit"'),n<=6);
 }
 c.habitsLog['2026-10-28']=[0];const html=c.categoryHabits();assert.match(html,/data-cat-habit="0" checked/,'ticking a visible row does not replace it mid-interaction');
 assert.equal((c.categoryHabits(true).match(/data-cat-habit=/g)||[]).length,7);
 mode='desktop';assert.equal((c.categoryHabits().match(/data-cat-habit=/g)||[]).length,2);
});
function reviewFixture(){
 const {c}=context(),week='2026-11-09',current='2026-11-16';
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
 Object.assign(c,{
   getMondayOf:n=>n===-1?week:current,weekKey:s=>s,wkrPendingWeek:()=>null,wkrVisibleWeeks:()=>[current,week],
   wkrShiftWeek:()=>current,homeWeekRangeLabel:s=>s===week?'9–15 Nov':'16–22 Nov',
   wkrReview:()=>null,wkrEffectivePlan:()=>({}),wkrTrainingDays:()=>2,
   wkrMoneyActuals:()=>({hasData:true,spendTotal:0}),fmtMoney:n=>'$'+n,budDateAdd:(s,n)=>n,
   nutDaySummary:n=>({status:n===1?'logged':'missing'}),plannerTasks:()=>[],
   cardIcon:()=>'',escText:escape,escAttr:escape,fmtDate:s=>s
 });
 const {extract}=require('./harness.cjs');
 vm.runInContext(['wkrPriorityRows','wkrDisplayActuals'].map(extract).join('\n'),c);
 return {c,week,current};
}
test('Home review opens the same eligible week as its metrics, including a new profile',()=>{
 const {c,week,current}=reviewFixture();
 assert.equal(c.categoryReviewWeek(),week);
 let html=c.categoryReview();
 assert.match(html,/data-cat-action="review-set" data-week="2026-11-09"/);
 assert.match(html,/data-cat-nav="review" data-week="2026-11-09"/);
 assert.match(html,/16–22 Nov.+Planner/);
 c.wkrVisibleWeeks=()=>['2026-11-23',current,'2026-11-02'];
 assert.equal(c.categoryReviewWeek(),current);
 html=c.categoryReview();
 assert.match(html,/data-cat-action="review-set" data-week="2026-11-16"/);
 assert.match(html,/data-cat-nav="review" data-week="2026-11-16"/);
 c.wkrPendingWeek=()=>'2026-11-02';
 assert.equal(c.categoryReviewWeek(),'2026-11-02');
});
test('Home review separates saved metrics from current food logs and renders missing amounts honestly',()=>{
 const {c}=reviewFixture();
 c.wkrReview=()=>({status:'completed',actualSnapshot:{trainingDays:1,money:{hasData:false}}});
 let html=c.categoryReview();
 assert.match(html,/<dt>Training at review<\/dt><dd>1 day<\/dd>/);
 assert.match(html,/<dt>Spending at review<\/dt><dd>—<\/dd>/);
 assert.match(html,/<dt>Food log days · live<\/dt><dd>1 of 7<\/dd>/);
 assert.match(html,/data-cat-action="review".+Read review/);
 c.wkrReview=()=>null;html=c.categoryReview();
 assert.match(html,/<dt>Training<\/dt><dd>2 days<\/dd>/);
 assert.match(html,/<dt>Recorded spending<\/dt><dd>\$0<\/dd>/);
});
test('a saved, scheduled or completed priority points to the corresponding Planner action',()=>{
 const {c,week}=reviewFixture(),title='Walk <daily> "outside"';
 const rec={status:'completed',nextWeek:{priorities:[title]}};
 let html=c.categoryReviewNext(week,rec);
 assert.match(html,/data-cat-action="review-plan"/);
 assert.match(html,/data-priority="Walk &lt;daily> &quot;outside&quot;" data-occurrence="0"/);
 assert.match(html,/Schedule in Planner/);
 const task={id:'test-action',title:'Walk at lunch',date:'2026-11-19',source:{week,text:title,occurrence:0},done:false};
 c.plannerTasks=()=>[task];html=c.categoryReviewNext(week,rec);
 assert.match(html,/Scheduled in Planner · 2026-11-19/);
 assert.match(html,/Walk at lunch/);
 assert.match(html,/data-cat-action="review-task".+data-task-id="test-action">View in Planner/);
 task.done=true;assert.match(c.categoryReviewNext(week,rec),/Done in Planner/);
});
