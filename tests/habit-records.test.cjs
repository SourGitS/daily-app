'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const {app,extract,Cloud,Store}=require('./harness.cjs');
const file=fs.readFileSync(require.resolve('../js/habits.js'),'utf8');
const day='2026-12-02',nextDay='2026-12-03',path='users/u/habitRecords',key='daily_habit_records';
const plain=v=>JSON.parse(JSON.stringify(v));
function device(cloud=new Cloud(),storage=new Store()){
  const c=app(cloud,storage);
  storage.scope='user:u';
  Object.assign(c,{_cloudWorkoutReady:true,habitsData:['Walk','Read'],habitsLog:{},
    day,getLocalDate:()=>c.day,kitUUID:()=>require('node:crypto').randomUUID(),
    navigator:{onLine:true},document:{addEventListener(){},getElementById:()=>null},window:{addEventListener(){}},
    refreshHabitsUI(){},toasts:[],showToast:m=>c.toasts.push(m)});
  vm.runInContext(file,c);
  vm.runInContext(fs.readFileSync(require.resolve('../js/ai-remote.js'),'utf8').match(/function dailyRemoteStable\(value\)\{[\s\S]*?\n\}/)[0],c);
  vm.runInContext(['loadHabits','loadHabitsLog','toggleHabit'].map(extract).join('\n'),c);
  if(c.habitStored())c.habitApplyView(c.habitStored());
  return c;
}
test('independent device check-offs and explicit undo merge by habit and date in either order',async()=>{
  for(const reverse of [false,true]){
    const cloud=new Cloud(),one=device(cloud),two=device(cloud);
    for(const [c,id] of reverse?[[two,1],[one,0]]:[[one,0],[two,1]])assert.equal(c.toggleHabit(id),true);
    await cloud.settle();one.habitAttach('u');cloud.emit(path);await cloud.settle();
    assert.deepEqual(plain(one.habitsLog[day]),[0,1]);one.toggleHabit(0);
    await cloud.settle();two.habitAttach('u');cloud.emit(path);
    assert.deepEqual(plain(two.habitsLog[day]),[1]);
  }
});
test('offline roster changes retain names and historical goals across restart, reconnect and reordering',async()=>{
  const cloud=new Cloud(),c=device(cloud);
  c.toggleHabit(0);c.toggleHabit(1);await cloud.settle();
  c.day=nextDay;c.firebaseReady=false;
  c.habitEditList(ids=>ids.filter((_,i)=>i!==0));
  c.habitUpdateList(['Read','Stretch']);c.habitEditList(ids=>ids.reverse());
  const n=device(cloud,c.localStorage);n.day=nextDay;n.habitAttach('u');cloud.emit(path);await cloud.settle();cloud.emit(path);
  assert.deepEqual(plain(n.habitsData),['Stretch','Read']);
  assert.deepEqual(plain(n.habitDaySummary(day)),{count:2,done:2});
  assert.deepEqual(plain(n.habitCompletionNames(day)).sort(),['Read','Walk']);
  n.habitUpdateList(['Stretch','Read','Swim']);
  assert.deepEqual(plain(n.habitDaySummary(day)),{count:2,done:2});
  assert.equal(n.habitDaySummary(nextDay).count,3);
});
test('failed local check and malformed local data preserve disk bytes and produce no cloud save',()=>{
  const cloud=new Cloud(),disk=new Store(),c=device(cloud,disk);
  disk.fail=true;assert.equal(c.toggleHabit(0),false);assert.equal(disk.getItem(key),null);
  assert.deepEqual(plain(c.habitsLog),{});assert.match(c.toasts.pop(),/Could not save/);
  disk.fail=false;disk.setItem(key,'broken');
  assert.doesNotThrow(()=>c.loadHabits());assert.doesNotThrow(()=>c.loadHabitsLog());
  assert.equal(c.toggleHabit(0),false);assert.match(c.toasts.pop(),/backup/);
  assert.equal(disk.getItem(key),'broken');assert.equal(cloud.writes.length,0);
});
test('a first signed-in tap before initial restore cannot publish the default list',()=>{
  const cloud=new Cloud(),a=device(cloud);a._cloudWorkoutReady=false;
  assert.equal(a.toggleHabit(0),false);assert.equal(a.localStorage.getItem(key),null);
  assert.equal(cloud.writes.length,0);assert.match(a.toasts[0],/loading/);
});
test('legacy and current backups preserve identity and explicit false, and fence older devices',async()=>{
  const cloud=new Cloud(),a=device(cloud);a.firebaseReady=false;
  const legacy=a.dailyRestoreStage({daily_habits:['Walk','Read'],daily_habits_log:{'2026-12-01':[1]}},100);
  a.dailyRestoreWriteLocal(legacy);a.habitApplyView(a.habitStored());
  assert.deepEqual(plain(a.habitDaySummary('2026-12-01')),{done:1,count:null});
  a.toggleHabit(1);a.toggleHabit(1);
  const newer=a.dailyRestoreStage({[key]:a.localStorage.getItem(key)},90);
  a.habitAdvanceRestore(newer,{habitRecords:{v:JSON.stringify({...a.habitStored(),generation:300})}});
  assert.equal(a.habitDecode(newer.updates.habitRecords).generation,301);
  cloud.put(path,newer.updates.habitRecords);
  const stale=device(cloud);stale.toggleHabit(0);await cloud.settle();stale.habitAttach('u');cloud.emit(path);
  assert.equal(stale.habitStored().generation,301);
  assert.deepEqual(plain(stale.habitsLog[day]),[]);
  assert.throws(()=>a.dailyRestoreStage({[key]:{version:1,generation:2,items:{oops:42},days:{}}},500),/Invalid habit/);
});
test('a legacy list-only restore preserves a newly received check and confirmed guest attachment rebases exactly once',()=>{
  const cloud=new Cloud(),a=device(cloud);a.firebaseReady=false;
  a.toggleHabit(1);
  const partial=a.dailyRestoreStage({daily_habits:['Read']},100);
  const remote=a.habitMigrate(['Walk','Read'],{[day]:[0,1]},day);
  remote.generation=200;
  a.habitAdvanceRestore(partial,{habitRecords:{v:JSON.stringify(remote)}});
  const restored=a.habitDecode(partial.updates.habitRecords);
  assert.equal(restored.generation,201);
  assert.equal(Object.values(restored.days[day]).filter(mark=>mark.done).length,2);
  const guest=device(cloud);guest.firebaseReady=false;
  guest.habitUpdateList(['Walk','Read','Swim']);
  guest.localStorage.setItem('daily_habit_guest_import','1');
  cloud.put(path,partial.updates.habitRecords);guest.habitAttach('u');cloud.emit(path);
  assert.equal(guest.habitStored().generation,201);
  assert.ok(guest.habitsData.includes('Swim'));assert.ok(!guest.habitsData.includes('Walk'));
  cloud.put(path,{v:guest.localStorage.getItem(key)});cloud.emit(path);
  assert.equal(guest.localStorage.getItem('daily_habit_guest_import'),null);
});
