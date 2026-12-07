'use strict';

// One account-scoped document ties the roster to the check-offs it describes. A legacy
// index is resolved against its original roster only once. Removed habits retain their ID.
const HABIT_RECORDS_KEY='daily_habit_records';
const HABIT_DEFAULTS=['Morning workout','Hit calorie goal','Log budget','8h sleep','Drink 2L water'];
let habitCacheRaw,habitCacheState,habitCacheInvalid=false;
function habitStored(){
  const raw=localStorage.getItem(HABIT_RECORDS_KEY);
  if(raw!==habitCacheRaw){
    habitCacheState=null;
    habitCacheInvalid=false;
    if(raw!==null){
      try{
        const parsed=JSON.parse(raw);
        if(!habitValidate(parsed))throw Error('Invalid local habit records');
        habitCacheState=parsed;
      }catch{habitCacheInvalid=true;}
    }
    habitCacheRaw=raw;
  }
  return habitCacheState;
}
function habitLegacyId(name,occurrence){
  let hash=0x6c62272e07bb014262b821756295c58dn;
  for(let i=0;i<name.length;i++)hash=BigInt.asUintN(128,(hash^BigInt(name.charCodeAt(i)))*0x1000000000000000000013bn);
  return 'legacy-'+hash.toString(36)+'-'+occurrence;
}
function habitMigrate(names,log,today){
  const state={version:1,generation:0,knownFrom:today,items:{},days:{}},counts=new Map();
  const ids=names.map((name,rank)=>{
    const n=counts.get(name)||0,id=habitLegacyId(name,n);
    counts.set(name,n+1);
    state.items[id]={name,added:'',removed:'',rank,orderAt:0};
    return id;
  });
  for(const [date,indices] of Object.entries(log||{})){
    if(!Array.isArray(indices))continue;
    const marks={};
    for(const i of indices)if(Number.isInteger(i)&&ids[i])marks[ids[i]]={at:0,done:true};
    state.days[date]=marks;
  }
  return state;
}
function habitCurrent(){
  return habitStored()||habitMigrate(habitsData,habitsLog,getLocalDate());
}
function habitOrder(state){
  return Object.keys(state.items).sort((a,b)=>state.items[a].rank-state.items[b].rank||a.localeCompare(b));
}
function habitActiveIds(state){
  return habitOrder(state).filter(id=>!state.items[id].removed);
}
function habitProjection(state){
  const ids=habitOrder(state),active=ids.filter(id=>!state.items[id].removed);
  // Index-based readers still expose an archived completion after all current indices.
  const all=active.concat(ids.filter(id=>state.items[id].removed));
  const indices=new Map(all.map((id,i)=>[id,i])),log={};
  for(const [date,marks] of Object.entries(state.days)){
    log[date]=Object.keys(marks).filter(id=>marks[id].done&&indices.has(id)&&
      (!state.items[id].removed||date<state.items[id].removed)).map(id=>indices.get(id)).sort((a,b)=>a-b);
  }
  return {names:active.map(id=>state.items[id].name),log};
}
function habitApplyView(state){
  const view=habitProjection(state);
  habitsData=view.names;
  habitsLog=view.log;
}
function habitDaySummary(date){
  const state=habitStored();
  if(!state)return {count:date===getLocalDate()?habitsData.length:null,done:Object.hasOwn(habitsLog,date)?new Set(habitsLog[date]).size:null};
  const observed=date>=state.knownFrom,marks=state.days[date];
  const ids=Object.keys(state.items).filter(id=>{
    const row=state.items[id];
    return (!row.added||row.added<=date)&&(!row.removed||date<row.removed);
  });
  return {count:observed?ids.length:null,done:marks?ids.filter(id=>marks[id]?.done).length:null};
}
function habitCompletionNames(date){
  const state=habitStored();
  if(!state)return (habitsLog[date]||[]).map(i=>habitsData[i]||'Earlier habit');
  return habitOrder(state).filter(id=>state.days[date]?.[id]?.done).map(id=>state.items[id].name);
}
function habitControlAttrs(i){
  const state=habitStored(),id=state?habitActiveIds(state)[i]:habitLegacyId(habitsData[i],habitsData.slice(0,i).filter(n=>n===habitsData[i]).length);
  return ' data-habit-date="'+getLocalDate()+'" data-habit-id="'+id+'"';
}
function habitMerge(left,right){
  if(!left||!right)return left||right;
  if(left.generation!==right.generation)return left.generation>right.generation?left:right;
  const items={},days={};
  for(const id of [...new Set([...Object.keys(left.items),...Object.keys(right.items)])].sort()){
    const a=left.items[id],b=right.items[id];
    if(!a||!b){items[id]=a||b;continue;}
    const order=a.orderAt>b.orderAt||a.orderAt===b.orderAt&&a.rank>b.rank?a:b;
    // Deletion is permanent for this ID. Adding the same label again gives a new ID.
    items[id]={...order,removed:[a.removed,b.removed].filter(Boolean).sort()[0]||''};
  }
  for(const date of [...new Set([...Object.keys(left.days),...Object.keys(right.days)])].sort()){
    const first=left.days[date]||{},second=right.days[date]||{},marks={};
    for(const id of [...new Set([...Object.keys(first),...Object.keys(second)])].sort()){
      const a=first[id],b=second[id];
      marks[id]=!a?b:!b?a:a.at>b.at||a.at===b.at&&a.done?a:b;
    }
    days[date]=marks;
  }
  return {version:1,generation:left.generation,knownFrom:[left.knownFrom,right.knownFrom].sort()[0],items,days};
}
function habitDecode(raw){
  if(raw==null)return null;
  const state=JSON.parse(raw.v);
  if(!habitValidate(state))throw Error('Invalid synced habit records');
  return state;
}
function habitValidate(state){
  const map=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const stamp=n=>Number.isSafeInteger(n)&&n>=0;
  const date=d=>typeof d==='string'&&aiActValidDate(d);
  const idOK=id=>/^(?:habit|legacy)-[a-zA-Z0-9_-]+$/.test(id);
  return map(state)&&state.version===1&&stamp(state.generation)&&date(state.knownFrom)&&
    map(state.items)&&Object.entries(state.items).every(([id,row])=>idOK(id)&&map(row)&&typeof row.name==='string'&&
      (row.added===''||date(row.added))&&(row.removed===''||date(row.removed))&&stamp(row.rank)&&stamp(row.orderAt))&&
    map(state.days)&&Object.entries(state.days).every(([day,marks])=>date(day)&&map(marks)&&
      Object.entries(marks).every(([id,mark])=>Object.hasOwn(state.items,id)&&map(mark)&&typeof mark.done==='boolean'&&stamp(mark.at)));
}
function habitUpload(ref,uid,state){
  if(!ref||auth.currentUser?.uid!==uid)return;
  ref.transaction(raw=>{
    if(auth.currentUser?.uid!==uid)return;
    const remote=habitDecode(raw);
    if(remote&&remote.generation!==state.generation)return;
    const merged=habitMerge(remote,state);
    if(remote&&dailyRemoteStable(remote)===dailyRemoteStable(merged))return;
    return {v:JSON.stringify(merged)};
  },undefined,false).catch(()=>setSyncStatus('Sync failed'));
}
function habitAttach(uid){
  const ref=db.ref('users/'+uid+'/habitRecords');
  ref.on('value',snap=>{
    if(auth.currentUser?.uid!==uid)return;
    let local=habitStored(),cloud;
    if(habitCacheInvalid){setSyncStatus('Local habit records need recovery');return;}
    try{cloud=habitDecode(snap.val());}catch{setSyncStatus('Synced habit records need recovery');return;}
    const guest=localStorage.getItem('daily_habit_guest_import')==='1';
    if(!local&&!cloud)return;
    if(guest&&local)local={...local,generation:cloud?.generation||0};
    if(cloud&&local&&cloud.generation<local.generation)return;
    const merged=habitMerge(local,cloud);
    if(!habitStored()||dailyRemoteStable(habitStored())!==dailyRemoteStable(merged)){
      try{localStorage.setItem(HABIT_RECORDS_KEY,JSON.stringify(merged));}
      catch{setSyncStatus('Local save failed');return;}
      habitApplyView(merged);
      refreshHabitsUI();
    }
    if(!cloud||dailyRemoteStable(cloud)!==dailyRemoteStable(merged))habitUpload(ref,uid,merged);
    else if(guest)localStorage.removeItem('daily_habit_guest_import');
  },()=>setSyncStatus('Sync failed'));
  return ref;
}
function habitChange(update){
  const stored=habitStored();
  if(habitCacheInvalid){
    showToast('The saved habit records could not be read. Restore a backup to continue.');
    refreshHabitsUI();
    return false;
  }
  if(!stored&&localStorage.scope?.startsWith('user:')&&!_cloudWorkoutReady){
    const offlineCopy=navigator.onLine===false&&(localStorage.getItem('daily_habits')!==null||
      localStorage.getItem('daily_habits_log')!==null);
    if(!offlineCopy){
      showToast('Your saved habits are still loading. Try again in a moment.');
      refreshHabitsUI();
      return false;
    }
  }
  const state=JSON.parse(JSON.stringify(stored||habitCurrent()));
  if(!update(state))return false;
  try{localStorage.setItem(HABIT_RECORDS_KEY,JSON.stringify(state));}
  catch{
    showToast('Could not save this habit on this device. Try again.');
    refreshHabitsUI();
    return false;
  }
  habitApplyView(state);
  const ref=fbRef('habitRecords');
  if(ref)habitUpload(ref,auth.currentUser?.uid,state);
  refreshHabitsUI();
  return true;
}
function habitSetChecked(index,date,id,desired){
  if(date!==getLocalDate()){
    habitRefreshDate(true);
    showToast('A new day has started. Check the habit for today.');
    return false;
  }
  return habitChange(state=>{
    const actual=habitActiveIds(state)[index];
    if(!actual||id&&id!==actual){refreshHabitsUI();return false;}
    const marks=state.days[date]||{},previous=marks[actual];
    const done=typeof desired==='boolean'?desired:!previous?.done;
    if(done===!!previous?.done)return false;
    state.days[date]={...marks,[actual]:{at:Math.max(Date.now(),(previous?.at||0)+1),done}};
    return true;
  });
}
function habitUpdateList(names){
  return habitChange(state=>habitReplaceNames(state,names,getLocalDate()));
}
function habitReplaceNames(state,names,today){
  const ids=habitActiveIds(state),available=ids.slice();
  if(names.length===ids.length&&names.every((n,i)=>n===state.items[ids[i]].name))return false;
  names.forEach((name,rank)=>{
    const i=available.findIndex(id=>state.items[id].name===name);
    if(i<0){
      state.items['habit-'+kitUUID()]={name,added:today,removed:'',rank,orderAt:Date.now()};
    }else{
      const row=state.items[available.splice(i,1)[0]];
      if(row.rank!==rank){row.rank=rank;row.orderAt=Math.max(Date.now(),row.orderAt+1);}
    }
  });
  for(const id of available)state.items[id].removed=today;
  return true;
}
function habitStageRestore(writes,updates,time){
  const key=HABIT_RECORDS_KEY,hasNames=writes.has('daily_habits'),hasLog=writes.has('daily_habits_log');
  if(!writes.has(key)&&!hasNames&&!hasLog)return;
  const parse=k=>JSON.parse(writes.get(k)),today=getLocalDate();
  let state;
  const partial=!writes.has(key)&&hasNames!==hasLog;
  if(writes.has(key)){
    state=parse(key);
    if(!habitValidate(state))throw Error('Invalid habit records in backup.');
  }else if(hasNames&&hasLog){
    state=habitMigrate(parse('daily_habits'),parse('daily_habits_log'),today);
  }else{
    state=JSON.parse(JSON.stringify(habitCurrent()));
    habitRestorePartial(state,writes,today);
  }
  state.generation=Math.max(time,(habitStored()?.generation||0)+1);
  const encoded=JSON.stringify(state);
  writes.set(key,encoded);writes.set(key+'_ts',String(time));
  updates.habitRecords={v:encoded};
  return partial;
}
function habitRestorePartial(state,writes,today){
  if(writes.has('daily_habits')){
    habitReplaceNames(state,JSON.parse(writes.get('daily_habits')),today);
    return;
  }
  const active=habitActiveIds(state);
  state.days={};
  for(const [date,indices] of Object.entries(JSON.parse(writes.get('daily_habits_log')))){
    const marks={};
    for(const i of indices)if(active[i])marks[active[i]]={at:0,done:true};
    state.days[date]=marks;
  }
}
function habitAdvanceRestore(plan,before){
  if(!plan.writes.has(HABIT_RECORDS_KEY))return;
  let state=habitDecode(plan.updates.habitRecords),previous;
  try{previous=habitDecode(before.habitRecords);}catch{
    if(plan.habitPartial)throw Error('Restore a complete habit backup to recover the unreadable cloud store.');
  }
  if(!previous)return;
  const generation=Math.max(state.generation,previous.generation+1);
  if(plan.habitPartial){
    // A legacy backup may contain only its list or only its checks. Preserve the other
    // component from the latest server snapshot, including changes made by another device.
    state=JSON.parse(JSON.stringify(habitMerge(habitStored(),previous)));
    habitRestorePartial(state,plan.writes,getLocalDate());
  }
  state.generation=generation;
  const encoded=JSON.stringify(state);
  plan.updates.habitRecords={v:encoded};
  plan.writes.set(HABIT_RECORDS_KEY,encoded);
}
function habitEditList(change){
  return habitChange(state=>{
    const ids=habitActiveIds(state),next=change(ids.slice());
    if(!next||next.length===ids.length&&next.every((id,i)=>id===ids[i]))return false;
    for(const id of ids)if(!next.includes(id))state.items[id].removed=getLocalDate();
    next.forEach((id,rank)=>{
      const row=state.items[id];
      if(row.rank!==rank){row.rank=rank;row.orderAt=Math.max(Date.now(),row.orderAt+1);}
    });
    return true;
  });
}
let habitDisplayedDay='';
function habitRefreshDate(force=false){
  const today=getLocalDate();
  if(!force&&(!habitDisplayedDay||habitDisplayedDay===today))return;
  habitDisplayedDay=today;
  if(S.view==='home')renderHome();
  if(document.getElementById('category-habit-dialog')?.open)categoryHabitDialog();
}
window.addEventListener('pageshow',()=>habitRefreshDate());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)habitRefreshDate();});
window.addEventListener('storage',e=>{
  if(localStorage.logicalKey(e.key)!==HABIT_RECORDS_KEY)return;
  const state=habitStored();
  if(state){habitApplyView(state);refreshHabitsUI();}
});
