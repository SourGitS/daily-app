// DAILY TEMP ORIGINAL REGION 0000
    // sides can legitimately differ at the same age (a legacy pick) and would otherwise stay
    // divergent forever.
    if(JSON.stringify(cloud)!==mergedRaw || cloudT!==mergedT){
      ref.transaction(raw=>{
        const t=raw&&typeof raw==='object'?(Number(raw.t)||0):0;
        if(raw!=null&&raw!==''&&t>mergedT) return;
        return {v:mergedRaw,t:mergedT};
      },undefined,false).catch(()=>setSyncStatus('Sync failed'));
    }
    if(changed) syncApply(()=>{ onUpdate&&onUpdate(); });
  });
  return ref;
}
// Every live listener attached for the SIGNED-IN account, so all of them can be detached when
// that account changes. The old sign-out branch could only reach dbRef and weightDbRef: piRef,
// savRef, habitsRef, budDataRef and the category refs were declared with `let` INSIDE the
// onAuthStateChanged callback, so the sign-out invocation saw a fresh set of undefined
// variables and left the previous account's listeners running — still writing that account's
// data into this device's localStorage after a switch.
const _syncRefs=[];
function syncTrack(ref){ if(ref&&typeof ref.off==='function') _syncRefs.push(ref); return ref; }
function syncDetachAll(){
  _syncRefs.splice(0).forEach(r=>{ try{ r.off(); }catch(e){} });
}
// Redrawing these views can replace the control being edited. Firebase value events carry
// the complete budget snapshot, so retaining the latest one also retains earlier changes.
function syncBudgetWeeksWhenReady(ref, receive){
  let pending=null,closed=false;
  function editing(){
    const field=document.activeElement;
    if(!['budget','home','stats'].includes(S.view)||!field?.closest('#view-'+S.view))return false;
    return field.matches('textarea,select,[contenteditable="true"]')||
      field.tagName==='INPUT'&&!['button','checkbox','radio','range','submit'].includes(field.type);
  }
  function flush(){
    if(!pending||editing())return;
    const data=pending;
    pending=null;
    receive(data);
  }
  function onFocusOut(){if(pending)queueMicrotask(flush);}
  document.addEventListener('focusout',onFocusOut);
  syncTrack({off(){closed=true;pending=null;document.removeEventListener('focusout',onFocusOut);}});
  ref.on('value',snap=>{
    if(closed)return;
    const data=snap.val();
    pending=null;
    if(!data)return;
    if(editing()&&!dailyRestoreCutoff(data))pending=data;
    else receive(data);
  });
}
function setSyncStatus(txt){
  const conflict=typeof dailyFinanceConflicts!=='undefined'&&dailyFinanceConflicts.size>0;
  const recovery=typeof dailyBlobRecoveryKeys==='function'&&dailyBlobRecoveryKeys().length>0;
  const review=document.getElementById('finance-sync-review');
  if(review){review.hidden=!conflict&&!recovery;review.textContent=recovery?'Review saved changes':'Review financial sync conflict';}
  const el=document.getElementById('sync-status');
  if(el)el.textContent=(conflict||recovery)&&/^(Synced|Syncing|Sync failed)/.test(txt)?(conflict?'Financial sync needs review':'Sync needs review'):txt;
}

// ── Generic localStorage load/save ────────────────────────────────
// Read+parse a JSON value, returning `fallback` if it's missing, unparseable, null,
// or fails the optional `validate` predicate. The fallback is returned as-is (pass a
// fresh literal at the call site). Replaces the hand-rolled try/JSON.parse loaders.
function lsLoad(key, fallback, validate){
  try{
    const raw=localStorage.getItem(key);
    if(raw==null) return fallback;
    const v=JSON.parse(raw);
    if(v==null) return fallback;
    if(validate && !validate(v)) return fallback;
    return v;
  }catch(e){ return fallback; }
}
// Write to localStorage (JSON-encoded unless already a string) and, when a Firebase
// DAILY TEMP ORIGINAL REGION 0001
      const behind=savingsLog.filter(e=>{
        const c=cloudByDate.get(wtRecordKey(e,'date'));
        return !c||savingsTime(e)>savingsTime(c);
      });
      if(behind.length) wtPushRecords(savRef,behind,'date',savingsTime).catch(()=>setSyncStatus('Sync failed'));
      if(typeof renderHome==='function') renderHome();
    }).catch(()=>setSyncStatus('Sync failed'));
    // Live updates: merge (don't blindly overwrite) so a fresh local entry survives.
    savRef.on('value', snap=>{
      const data=snap.val();
      if(!data) return;
      syncApply(()=>{
        const cutoff=dailyRestoreCutoff(data);
        savingsLog=mergeSavings(dailyAfterRestore(savingsLog,cutoff,savingsTime),dailyAfterRestore(Object.values(data),cutoff,savingsTime));
        localStorage.setItem('daily_savings_log', JSON.stringify(savingsLog));
        if(typeof renderHome==='function') renderHome();
      });
    });

    // ── Sync daily habits ──
    habitsRef = syncTrack(db.ref('users/'+user.uid+'/habits'));
    habitsRef.once('value').then(snap=>{
      try{
        const local = JSON.parse(localStorage.getItem('daily_habits')||'null');
        if(!snap.exists() && local && !habitStored()) fbSeedIfEmpty(habitsRef, local);
      }catch(e){ console.warn('habits seed failed',e); }
    }).catch(e=>console.warn('habits sync error',e));
    habitsRef.on('value', snap=>{
      if(!snap.val() || habitStored()) return;
      syncApply(()=>{
        localStorage.setItem('daily_habits', JSON.stringify(dailyRestoreUnwrap(snap.val())));
        habitsData=loadHabits();
        if(typeof renderHome==='function') renderHome();
      });
    });

    // Sync profile
    fbReconcile('profile','daily_profile',
      ()=>profileData, v=>{ profileData={...(v||{}),budgetRhythmSeen:Math.max(Number(profileData.budgetRhythmSeen)||0,Number(v&&v.budgetRhythmSeen)||0),homeCustomiseSeen:Math.max(Number(profileData.homeCustomiseSeen)||0,Number(v&&v.homeCustomiseSeen)||0),foodCatalogueSeen:Math.max(Number(profileData.foodCatalogueSeen)||0,Number(v&&v.foodCatalogueSeen)||0),foodCatalogueStarter:Math.max(Number(profileData.foodCatalogueStarter)||0,Number(v&&v.foodCatalogueStarter)||0)}; },
      ()=>{ renderAccountSection(); renderHome(); });

    ['budgetRhythmSeen','homeCustomiseSeen','foodCatalogueSeen','foodCatalogueStarter'].forEach(key=>{
      const flagRef=syncTrack(db.ref('users/'+user.uid+'/profile/'+key));
      flagRef.on('value',snap=>{
        if(!(auth.currentUser&&auth.currentUser.uid===user.uid))return;
        if(Number(snap.val())>(Number(profileData[key])||0)){
          profileData[key]=Number(snap.val());localStorage.setItem('daily_profile',JSON.stringify(profileData));
          if(typeof dailyUpdateRefresh==='function')dailyUpdateRefresh();
          if(typeof homeCustomiseHint==='function')homeCustomiseHint();
          if(typeof foodCatalogueCheck==='function')foodCatalogueCheck();
        }
      });
    });
    // Sync budget defaults
    fbReconcile('budgetDefaults','daily_budget_defaults',
      ()=>budDefaults, v=>{ budDefaults=v||{}; },
      ()=>{ if(S.view==='budget') renderBudgetTab(); });

    // Sync weekly budget data (real-time, both directions)
    db.ref('users/'+user.uid+'/budgetData').once('value').then(snap=>{
      if(!snap.exists() && Object.keys(budgetData).length>0){
        // Per week, and only where the cloud is genuinely behind: between this read and this
        // write another device may already have seeded the node.
        budPushWeeks(db.ref('users/'+user.uid+'/budgetData'),Object.keys(budgetData))
          .catch(()=>setSyncStatus('Sync failed'));
      }
    }).catch(()=>setSyncStatus('Sync failed'));
    budDataRef = syncTrack(db.ref('users/'+user.uid+'/budgetData'));
    syncBudgetWeeksWhenReady(budDataRef,data=>{
        syncApply(()=>{
        const scrubbed=scrubSavingsTarget(data); // strip the removed savings target from incoming cloud data
        // Merge per week (newer updatedAt wins) rather than adopting the cloud blob
        // wholesale — see mergeBudgetWeeks. If local had newer weeks, push the merge
        // result back so the cloud converges too. No loop: the echoed snapshot merges
        // to an identical result, so cloudNeedsUpdate comes back false.
        const cutoff=dailyRestoreCutoff(data);
        const merged=mergeBudgetWeeks(dailyAfterRestoreMap(budgetData,cutoff),dailyAfterRestoreMap(data,cutoff));
        budgetData=merged.data;
        localStorage.setItem('daily_budget',JSON.stringify(budgetData));
        // Converge per WEEK. `budDataRef.set(budgetData)` replaced the whole node, so a week
        // written by another device in the gap between this snapshot and this write was lost.
        const push=scrubbed?Object.keys(budgetData):merged.cloudNeedsKeys;
        if(push.length) budPushWeeks(budDataRef,push).catch(()=>setSyncStatus('Sync failed'));
        if(S.view==='budget') renderBudgetTab();
        if(S.view==='home') renderHome();
        if(S.view==='stats') refreshStatsForData(['overview','review','finance']);
        });
    });

    // Sync budget config (income streams + fixed + variable expenses)
    db.ref('users/'+user.uid+'/budgetConfig').once('value').then(snap=>{
      if(snap.exists()){
        const val=snap.val()||{};
        const fix=a=>Array.isArray(a)?a:Object.values(a||{});
        if(Array.isArray(val.incomeStreams)||val.incomeStreams||val.updatedAt){
          const cloudCfg={
            incomeStreams:fix(val.incomeStreams),
            fixedExpenses:fix(val.fixedExpenses),
            variableExpenses:fix(val.variableExpenses),
            updatedAt: val.updatedAt||0,
          };
          // Newer updatedAt wins (mirrors mergeBudgetWeeks) instead of adopting the cloud
          // copy outright — a stale snapshot used to silently overwrite fresher local edits,
          // including dropping them to empty and then to the hardcoded factory defaults.
          if((budgetConfig.updatedAt||0) > cloudCfg.updatedAt){
            budPushConfig(db.ref('users/'+user.uid+'/budgetConfig'), budgetConfig); // converge cloud
          } else {
            syncApply(()=>{
              budgetConfig=cloudCfg;
              incomeStreams=budgetConfig.incomeStreams;
              localStorage.setItem('daily_budget_config',JSON.stringify(budgetConfig));
// DAILY TEMP ORIGINAL REGION 0002
        const v=snap.val();
        if(v!=null && v!==''){
          localStorage.setItem('daily_accounts',JSON.stringify(dailyRemoteRows(v)));
          localStorage.setItem('daily_accounts_ts',String(Number(v?.t)||0));
          if(typeof dailyFinanceView==='function')dailyFinanceView('accounts',dailyRemoteRows(v));
          _acctRerender();
        }
      }
      localStorage.removeItem('daily_accounts_migrated'); // reconciled: cloud adopted, or ours will seed the cloud
      _acctListen();
    }).catch(()=>{ _acctListen(); });
    // ── Cross-device sync for everything else that was previously local-only ──
    // These keys are all unset until the user changes them, so an untouched device can't
    // seed empty data over a device that has real data (last-writer-wins is safe here).
    // Exception: trainingSplit and exerciseLib are ALWAYS non-empty (loadSplit()/loadExerciseLib()
    // generate a default the moment the app boots, even on a device the user has never touched),
    // so the plain listener's "local differs from cloud → assume offline edit, push local" race
    // would treat that untouched default as a real edit and clobber a genuine save made elsewhere
    // (this is exactly what happened: a new split saved on desktop got wiped by an untouched
    // phone's default reconnecting, which then clobbered the desktop right back). Both use the
    // timestamped sync instead — same fix as Prompt 26 applied to the budget category lists.
    syncTrack(syncBlobListen(user.uid,'homeOrder','daily_home_order',()=>{ if(S.view==='home'&&typeof renderHome==='function') renderHome(); })); // legacy order (seed source)
    syncTrack(syncHomeLayoutListen(user.uid,()=>{ if(S.view==='home'&&typeof renderHome==='function') renderHome(); if(_activeSettingsKey==='homelayout'&&typeof renderHomeLayoutSection==='function') renderHomeLayoutSection(); }));
    if(typeof categoryAttachSync==='function') categoryAttachSync(user.uid);
    syncTrack(syncBlobListen(user.uid,'habitsLog','daily_habits_log',()=>{ if(!habitStored()){habitsLog=loadHabitsLog();refreshHabitsUI();} }));
    syncTrack(habitAttach(user.uid));
    syncBlobListen(user.uid,'dynamicColours','daily_dynamic_colours',()=>{ if(typeof applyDayColour==='function') applyDayColour(); });
    syncBlobListen(user.uid,'dayColors','daily_day_colors',()=>{ if(typeof applyDayColour==='function') applyDayColour(); if(S.view==='settings'&&typeof renderDayColorPickers==='function') renderDayColorPickers(); });
    syncBlobListen(user.uid,'accentFavourites','daily_accent_favourites',()=>{ if(S.view==='settings'&&typeof renderDayColorPickers==='function') renderDayColorPickers(); });
    syncBlobListen(user.uid,'appTheme','wt_theme',()=>{ S.theme=localStorage.getItem('wt_theme')||S.theme; if(typeof applyTheme==='function') applyTheme(); });
    syncBlobListen(user.uid,'swaps','wt_swaps',()=>{ try{ S.swaps=JSON.parse(localStorage.getItem('wt_swaps')||'{}')||{}; }catch(e){} if(S.view==='log'&&typeof renderLog==='function') renderLog(); });
    // Transactions are a flat list, so they sync as one blob rather than per-week like
    // budgetData. Re-read into memory and re-render, since every variable total is derived
    // from them — a stale in-memory copy would show the wrong week total after a remote edit.
    // The imported financial ledger. Registered through syncBlobListen like every other blob
    // store, which is also what puts it in SYNC_BLOB_REG and therefore in restorePushToCloud();
    // exportAllData() picks it up automatically because the key starts with daily_.
    syncBlobListen(user.uid,'budgetCycles','daily_budget_cycles',()=>{ if(typeof budPeriodRefresh==='function') budPeriodRefresh(); });
    syncBlobListen(user.uid,'ledger','daily_ledger',()=>{
      try{ ledgerData=loadLedger(); }catch(e){}
      if(typeof budPeriodRefresh==='function') budPeriodRefresh();
      else if(S.view==='budget'&&typeof renderBudgetTab==='function') renderBudgetTab();
    });
    syncBlobListen(user.uid,'transactions','daily_transactions',()=>{
      try{ txnData=loadTxns(); }catch(e){}
      if(typeof txnAfterChange==='function') txnAfterChange();
    });
    syncBlobListen(user.uid,'aiRequests','daily_ai_requests',()=>{if(typeof dailyAIRefresh==='function')dailyAIRefresh();});
    syncBlobListen(user.uid,'dayCustom','wt_day_custom',()=>{ try{ dayCustom=JSON.parse(localStorage.getItem('wt_day_custom')||'{}')||{}; }catch(e){} if(S.view==='log'&&typeof renderLog==='function') renderLog(); if(S.view==='home'&&typeof renderHome==='function') renderHome(); if(typeof jrnPlannerRefreshSchedule==='function') jrnPlannerRefreshSchedule(); });
    syncBlobListenTS(user.uid,'exerciseLib','wt_exercise_lib','wt_exercise_lib_ts',()=>{ if(typeof renderExerciseLibList==='function') renderExerciseLibList(); if(typeof SE!=='undefined' && SE.target>=0 && document.getElementById('se-picker-list')) document.getElementById('se-picker-list').innerHTML=sePickerListHTML(); if(S.view==='stats') refreshStatsForData(['overview','review','training']); });
// DAILY TEMP ORIGINAL REGION 0003
    });
    syncBlobListen(user.uid,'nutritionFoods','daily_my_foods',()=>{ if(typeof nutMigrateLegacy==='function') nutMigrateLegacy(); foodRefreshToday(); foodRefreshSupport(); });
    syncBlobListen(user.uid,'nutritionPrefs','daily_food_prefs',()=>{ if(typeof nutMigrateLegacy==='function') nutMigrateLegacy(); foodRefreshToday(); foodRefreshSupport(); });
    if(typeof nutSyncListen==='function') nutSyncListen(user.uid);
    syncBlobListen(user.uid,'checkinLog','daily_checkin_log',()=>{
      if(S.view==='home'&&typeof renderHome==='function') renderHome(); // streak lives on Home (calcStreak)
    });
    // Plans now resolve by timestamp like every other store. The previous handler compared
    // PLAN COUNTS and let the longer list win, so deleting a plan was undone on the next
    // sign-in — the shorter local list always lost to the stale cloud copy. A legacy raw
    // value in the cloud reads as timestamp 0, so any real local edit beats it.
    syncTrack(syncBlobListenTS(user.uid,'plans','wt_plans','wt_plans_ts',()=>{
      if(typeof plansRefreshViews==='function') plansRefreshViews();
    }));
    // Weekly Review. The PLAN is one config blob and resolves by timestamp like any other
    // setting; the weekly RECORDS are a keyed collection, merged per week by wkrAttachSync so a
    // device that has only ever reviewed one week cannot replace the others.
    syncTrack(syncBlobListen(user.uid,'reviewPlan','daily_review_plan',()=>{
      try{ wkrPlan=wkrLoadPlan(); }catch(e){}
      if(typeof wkrRerender==='function') wkrRerender();
    }));
    syncTrack(wkrAttachSync(user.uid));
    // Authentication alone does not mean restored data has arrived. In particular, the
    // onboarding Finish button must not save a draft over a still-loading training split.
    const restorePaths=new Set(['sessions','weights','profile','habits','habitRecords',...SYNC_BLOB_REG.map(b=>b.path)]);
    Promise.all([...restorePaths].map(path=>db.ref('users/'+user.uid+'/'+path).once('value'))).then(()=>{
      // Still the right account? An account switch mid-read must not mark the NEW account ready
      // on the strength of the old one's data.
      if(!(auth.currentUser&&auth.currentUser.uid===user.uid)) return;
      // The reads finishing is necessary but not sufficient: the workout listeners are separate
      // subscriptions, and readiness is a claim about applied state. wtAttachRecords sets these
      // as soon as it has merged a snapshot into localStorage.
      const ready=()=>{
        if(!(auth.currentUser&&auth.currentUser.uid===user.uid)) return;
        if(_cloudApplied.sessions&&_cloudApplied.weights){
          _cloudWorkoutReady=true;
          if(typeof jrnPlannerRefreshSchedule==='function') jrnPlannerRefreshSchedule();
          if(typeof dailyResumeOnboardingDraft==='function')dailyResumeOnboardingDraft(user.uid,!!(profileData.name||'').trim()||profileData.onboardingVersion>=OB_VERSION);
          if(profileNeedsRestore&&profileData.onboardingVersion>=OB_VERSION&&typeof obCurrentStep==='function'&&obCurrentStep()==='welcome')obDismiss();
          setSyncStatus('Synced ✓');
          if(typeof dailyUpdateRefresh==='function') dailyUpdateRefresh();
          if(typeof foodCatalogueEnsureStarter==='function')foodCatalogueEnsureStarter();
          if(typeof foodCatalogueCheck==='function')foodCatalogueCheck();
        } else setTimeout(ready,150);
      };
      ready();
    }).catch(()=>{ _cloudReadFailed=true; setSyncStatus('Sync failed'); if(typeof jrnPlannerRefreshSchedule==='function') jrnPlannerRefreshSchedule(); });

  } else {
// DAILY TEMP ORIGINAL REGION 0004
    if(ms>946684800000 && ms<4102444800000) return ms;   // 2000-01-01 … 2100-01-01
  }
  const d=String((rec&&rec.createdAt)||'');
  if(/^\d{4}-\d{2}-\d{2}$/.test(d)){
    const t=localMidnight(d).getTime();
    if(!isNaN(t)) return t;
  }
  return 0;
}
// Idempotent: normalising an already-normalised record returns an equal record, which is what
// makes running the migration twice a no-op and makes read-time normalisation free of drift.
function jrnNormalise(rec){
  if(!rec||typeof rec!=='object') return null;
  const id=String(rec.id||''); if(!id) return null;
  const legacy = !(rec.schemaVersion>=JRN_SCHEMA);
  const pos=(v,f)=>{ const n=Number(v); return (isFinite(n)&&n>0)?n:f; };
  const createdAt = legacy ? jrnLegacyMs(rec) : pos(rec.createdAt, jrnLegacyMs(rec));
  const updatedAt = legacy ? createdAt : pos(rec.updatedAt, createdAt);
  // The legacy `type` (work|personal) becomes a tag. The legacy `date` is a DUE date and only
  // ever a due date — nothing in the old model recorded which day an entry was ABOUT, so
  // dateAbout starts empty and no existing note is guessed into the journal timeline.
  let tags = Array.isArray(rec.tags) ? rec.tags.filter(t=>typeof t==='string'&&t) : [];
  if(legacy && !tags.length) tags=[rec.type==='work'?'work':'personal'];
  const about=String(rec.dateAbout||'');
  const stamps=rec.textUpdatedAt;
  const textUpdatedAt=stamps&&['title','body'].every(key=>
    Number.isSafeInteger(stamps[key])&&stamps[key]>=0&&stamps[key]<=updatedAt
  )?{title:stamps.title,body:stamps.body}:null;
  return {
    id,
    schemaVersion: JRN_SCHEMA,
    kind: rec.kind==='entry' ? 'entry' : 'note',
    title: String(rec.title||''),
    body: String(rec.body||''),
    dateAbout: /^\d{4}-\d{2}-\d{2}$/.test(about) ? about : '',
    createdAt,
    updatedAt,
    ...(textUpdatedAt?{textUpdatedAt}:{}),
    deletedAt: pos(rec.deletedAt, null),
    mood: (Number(rec.mood)>=1&&Number(rec.mood)<=5) ? Math.round(Number(rec.mood)) : null,
    tags,
    pinned: !!(legacy ? rec.priority : rec.pinned),
    dateType: (rec.dateType==='reminder'||rec.dateType==='expiry') ? rec.dateType : 'none',
    dueDate: String((legacy ? rec.date : rec.dueDate)||'')
  };
}
// Every read goes through here, so no screen ever sees a legacy or malformed record. Duplicate
// ids collapse to the first occurrence rather than rendering twice.
function loadNotes(){
  const raw=lsLoad('wt_notes', []);
  const arr=Array.isArray(raw)?raw:Object.values(raw||{});
  const out=[], seen={};
  arr.forEach(r=>{ const n=jrnNormalise(r); if(n&&!seen[n.id]){ seen[n.id]=1; out.push(n); } });
  return out;
}
// What every screen except the Trash should read.
function jrnLive(){ return loadNotes().filter(r=>!r.deletedAt); }
function jrnTrash(){
  const cut=Date.now()-JRN_TRASH_WINDOW_MS;
  return loadNotes().filter(r=>r.deletedAt&&r.deletedAt>=cut).sort((a,b)=>b.deletedAt-a.deletedAt);
}
// Local write only. lsSaveTS keeps the STORE timestamp boot-safe; the per-record updatedAt is
// stamped in jrnPut, which only ever runs from a user action.
function jrnSaveLocal(arr){ return lsSaveTS('wt_notes', arr, 'wt_notes_ts', null); }
function jrnRef(){
  return (firebaseReady&&auth&&auth.currentUser&&db) ? db.ref('users/'+auth.currentUser.uid+'/notes') : null;
}
// One record per write. The whole-array set() this replaces meant two open devices silently
// overwrote each other: the second to save pushed its own stale copy of every OTHER record too.
function jrnPushOne(rec){
  const ref=jrnRef();
  if(ref) return jrnCommitNote(ref,rec);
}
function jrnCommitNote(ref,rec){
  return ref.child(rec.id).transaction(current=>{
    if(!current)return rec;
    const merged=jrnMergeRecord(rec,current);
    if(merged!==current)return merged;
  },undefined,false).catch(()=>setSyncStatus('Sync failed'));
}
function jrnPut(rec){
  const arr=loadNotes();
  const i=arr.findIndex(r=>r.id===rec?.id),previous=arr[i];
  const updatedAt=Math.max(Date.now(),(previous?.updatedAt||0)+1);
  const out=jrnNormalise(Object.assign({}, rec, {schemaVersion:JRN_SCHEMA, updatedAt}));
  if(!out)return null;
  out.textUpdatedAt={};
  for(const key of ['title','body']){
    out.textUpdatedAt[key]=previous&&previous[key]===out[key]
      ?previous.textUpdatedAt?.[key]??previous.updatedAt:updatedAt;
  }
  if(i>=0) arr[i]=out; else arr.push(out);
  if(!jrnSaveLocal(arr))return null;
  jrnPushOne(out);
  return out;
}
// A tombstone needs no special merge rule: deleting stamps a NEW updatedAt, so plain
// "newer updatedAt wins" makes it beat the live copy on every device — including one that was
// offline at the time and would otherwise resurrect the record. Restoring stamps another one,
// so an intentional recovery beats the tombstone in turn.
function jrnDelete(id){
  const rec=loadNotes().find(r=>r.id===id);
  if(!rec||rec.deletedAt) return null;
  return jrnPut(Object.assign({}, rec, {deletedAt:Date.now()}));
}
function jrnRestore(id){
  const rec=loadNotes().find(r=>r.id===id);
  if(!rec||!rec.deletedAt) return null;
  return jrnPut(Object.assign({}, rec, {deletedAt:null}));
}
// The record timestamp orders metadata and deletions. Independent title/body edits
// carry their own stamps, including offline writes replayed when a device reconnects.
function jrnMergeRecord(local,cloud){
  const newest=Math.max(local.updatedAt||0,local.deletedAt||0)>Math.max(cloud.updatedAt||0,cloud.deletedAt||0)?local:cloud;
  if(local.deletedAt||cloud.deletedAt||(!local.textUpdatedAt&&!cloud.textUpdatedAt))return newest;
  const merged={...newest,textUpdatedAt:{}};
  for(const key of ['title','body']){
    const a=local.textUpdatedAt?.[key]??local.updatedAt??0,b=cloud.textUpdatedAt?.[key]??cloud.updatedAt??0;
    merged[key]=(a>b?local:cloud)[key]||'';
    merged.textUpdatedAt[key]=Math.max(a,b);
  }
  // Returning the exact server object tells the transaction there is nothing to write.
  if(newest===cloud&&['title','body'].every(key=>
    merged[key]===(cloud[key]||'')&&merged.textUpdatedAt[key]===(cloud.textUpdatedAt?.[key]??cloud.updatedAt??0)
  ))return cloud;
  return merged;
}
function jrnMerge(localArr, cloudArr){
  const map={}, localNewer=[];
  (cloudArr||[]).forEach(r=>{ if(r&&r.id) map[r.id]=r; });
  (localArr||[]).forEach(r=>{
    if(!r||!r.id) return;
    const c=map[r.id];
    const merged=c?jrnMergeRecord(r,c):r;
    if(merged!==c){ map[r.id]=merged; localNewer.push(merged); }
  });
  return {records:Object.values(map), localNewer};
}
function jrnRerender(){
  // Never yank text out from under the open editor — a sync landing mid-sentence must not
  // rewrite the field being typed into.
  const ed=document.getElementById('jrn-editor');
  if(ed && ed.classList.contains('open')) return;
  if(typeof S==='object' && S.view==='notes' && typeof renderNotes==='function') renderNotes();
  if(typeof renderHomeNotesBubble==='function') renderHomeNotesBubble();
}
// Live listener, replacing the one-shot fbReconcile. Reads BOTH wire shapes: until every device
// has this build, an older one can still set() a bare ARRAY over this node. The record's own id
// field is the authority, so the wire key never matters and either shape merges identically.
function jrnAttachSync(uid){
  const ref=db.ref('users/'+uid+'/notes');
  ref.on('value', snap=>{
    const val=snap.val();
    const wasArray=Array.isArray(val);
    const cloud=(val==null?[]:(wasArray?val:Object.values(val)))
      .map(jrnNormalise).filter(Boolean);
    const local=loadNotes();
    const cutoff=dailyRestoreCutoff(val);
    const m=jrnMerge(dailyAfterRestore(local,cutoff,wtRecordTime),dailyAfterRestore(cloud,cutoff,wtRecordTime));
    const sig=a=>JSON.stringify(a.map(r=>[r.id,r.updatedAt,r.title,r.body,r.textUpdatedAt?.title,r.textUpdatedAt?.body]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
    const changed = sig(local)!==sig(m.records);
    if(changed) jrnSaveLocal(m.records);
    if(wasArray){
      // Convert the legacy array node to id-keyed in ONE write. Piecemeal child() writes would
      // leave the old numeric keys behind as duplicates alongside the new ones. The payload is
      // the merge result, so this replaces the node with a superset of what it held — never
      // with less. The echo comes back object-shaped, so this cannot loop.
      ref.transaction(current=>{
        if(current==null)return Object.fromEntries(m.records.map(r=>[r.id,r]));
        const mark=dailyRestoreCutoff(current);
        const currentRecords=Object.values(current).map(jrnNormalise).filter(Boolean);
        const merged=jrnMerge(dailyAfterRestore(m.records,mark,wtRecordTime),dailyAfterRestore(currentRecords,mark,wtRecordTime));
        const needsRekey=Object.entries(current).some(([key,row])=>row?.id&&String(row.id)!==key);
        if(!Array.isArray(current)&&!needsRekey&&!merged.localNewer.length)return;
        return {...Object.fromEntries(merged.records.map(r=>[r.id,r])),...(mark?{[DAILY_RESTORE_MARK]:mark}:{})};
      },undefined,false).catch(()=>setSyncStatus('Sync failed'));
    } else if(m.localNewer.length){
      m.localNewer.forEach(r=>jrnCommitNote(ref,r));
    }
    if(changed) jrnRerender();
  });
  return ref;
}
// Merge two savings logs by date, keeping the most recently-edited entry per date (by `t`).
// Prevents a stale cloud copy from clobbering a fresh local update on the next load.
function mergeSavings(a, b){
  const m={};
  [...(a||[]),...(b||[])].forEach(e=>{
    if(!e||!e.date) return;
    const cur=m[e.date];
    if(!cur || (e.t||0) >= (cur.t||0)) m[e.date]=e;
  });
  return Object.values(m).sort((x,y)=>x.date<y.date?-1:1);
}
function saveSavingsLog(){
  localStorage.setItem('daily_savings_log', JSON.stringify(savingsLog));
  pushSavings();
}
// savRef is let-scoped to the auth callback, so referencing it from this global function threw
// a ReferenceError that the old try/catch swallowed — the cloud write silently never ran, so
// edits never synced to other devices. Write to the signed-in user’s ref directly.
// The age of one savings entry. Its own field, not updatedAt/deletedAt — this collection
// predates those and stamps `t`.
function savingsTime(e){ return Number(e&&e.t)||0; }
// Per-DATE writes. This used to `.set()` the whole savingsLog node on every save, which is the
// same shape as the session bug: a window holding a stale copy erased any entry another device
// had added since. Entries are never deleted here, so a per-record union is complete.
function pushSavings(records){
  try{
    if(!(firebaseReady && auth && auth.currentUser && db)) return Promise.resolve();
    const list=(records||savingsLog).filter(e=>e&&e.date);
    if(!list.length) return Promise.resolve();
    return wtPushRecords(db.ref('users/'+auth.currentUser.uid+'/savingsLog'),list,'date',savingsTime)
      .catch(err=>{ console.error('savings cloud sync failed', err); });
  }catch(err){ console.error('savings cloud sync failed', err); return Promise.resolve(); }
}
function logCheckin(){
  const today=getLocalDate();
  try{
    const log=JSON.parse(localStorage.getItem('daily_checkin_log')||'[]');
    if(!log.includes(today)){ log.push(today); lsSave('daily_checkin_log', log, 'checkinLog'); }
  } catch{}
}
function calcStreak(){
  let log=[];
// DAILY TEMP ORIGINAL REGION 0005
  let longest=dates.length?1:0, run=1;
  for(let i=1;i<dates.length;i++){
    const diff=Math.round((new Date(dates[i]+'T12:00:00')-new Date(dates[i-1]+'T12:00:00'))/(864e5));
    if(diff===1){ run++; if(run>longest) longest=run; }
    else run=1;
  }
  longest=Math.max(longest,current);
  return {current,longest};
}
function loadProfileData(){ return lsLoad('daily_profile', {}); }

// ── State ────────────────────────────────────────────────────────
const S = {
  view: 'home',
  dayIdx: 0,
  setData: {},
  checked: new Set(),
  sessions: load(),
  weights: loadWeights(),
  swaps: loadSwaps(),
  theme: loadTheme(),
  personalInfo: loadPersonalInfo(),
  dailyLog: loadDailyLog(),
  sessionNote: '',
  workoutBase: null,
  workoutDraftId: null,
  workoutEdited: false,
  swapTarget: null,
  chart: null,
  weightChart: null,
  sessionStart: null,
  // Exercises added via the Log "+ Add exercise" button. SESSION-ONLY: merged into the
  // currently-viewed day's list (so they show in today's log and save into that date's
  // history) but never written to dayCustom — future occurrences of the day type render
  // from the plan template with no trace of them. Reset on day change / after save.
  sessionAdds: [],
};

let exCollapsed = new Set(); // session-only exercise card collapse state

window.addEventListener('storage',e=>{
  const key=localStorage.logicalKey?localStorage.logicalKey(e.key):e.key;
  if(key!=='wt_sessions'&&key!=='wt_weight') return;
  S.sessions=load();
  S.weights=loadWeights();
  if(S.view==='home') renderHome();
  if(S.view==='log'&&logSubTab==='history') renderHistory();
  if(S.view==='log'&&logSubTab==='today'&&logTodayView==='overview') renderLogOverview();
  if(S.view==='stats') refreshStatsForData(['overview','review','training','body']);
});

// DAILY TEMP ORIGINAL REGION 0006
  const delay=rtRunning?(full?100:(visible('rt-bar-time')||visible('lap-fab-lap')?1000:0)):0;
  if(delay!==rtIntervalDelay){
    if(rtInterval)clearInterval(rtInterval);
    rtIntervalDelay=delay;rtInterval=delay?setInterval(rtTick,delay):null;
  }
  const session=!!S.sessionStart&&(rtUiWanted||full)&&(visible('rt-fs-session')||visible('rt-bar-session')||visible('lap-fab-session'));
  if(session&&!rtUiInterval)rtUiInterval=setInterval(rtUpdateSessionLabels,1000);
  else if(!session&&rtUiInterval){clearInterval(rtUiInterval);rtUiInterval=null;}
}

function rtFormat(ms){
  const s=Math.floor(ms/1000), min=Math.floor(s/60), sec=s%60, tenth=Math.floor((ms%1000)/100);
  return min>0 ? min+':'+String(sec).padStart(2,'0')+'.'+tenth : sec+'.'+tenth;
}
function rtGetElapsed(){ if(!rtRunning) return rtOffset; return rtOffset+(Date.now()-rtStartTime); }
function rtStart(){
  rtStartTime=Date.now(); rtRunning=true;
  if(!S.sessionStart){ S.sessionStart=Date.now(); rtStartUi(); } // first Start also starts the session
  rtUpdateControls();
  updateLapFab();
  rtUpdateDisplay(rtGetElapsed());
}
function startWorkout(){
  if(S.sessionStart) return;
  if(S.workoutBase?.completed && !logDraftTouchedSinceSave()) initDay(S.dayIdx);
  S.sessionStart=Date.now();
  rtStartUi();
  saveSetData();
  renderLog();
  showToast('Workout started');
  haptic(20);
}
function rtStartFresh(){
  rtPause();
  rtOffset=0;
  rtStartTime=null;
  rtLaps=[];
  rtStart();
  rtRenderLaps();
  renderTimerCard();
  rtUpdateDisplay(rtGetElapsed());
  rtUpdateSessionLabels();
}
function rtPause(){
  if(!rtRunning) return;
  rtOffset+=Date.now()-rtStartTime;
  rtRunning=false;
  rtUpdateControls();
  updateLapFab();
// DAILY TEMP ORIGINAL REGION 0007
  rtRenderLaps();
  rtUpdateSessionLabels();
}
function rtOpenFullscreen(){
  const fs=document.getElementById('rt-fullscreen');
  if(!fs) return;
  fs.classList.remove('hidden');
  rtInitDisplay();
  updateLapFab(); // hide the floating pill while fullscreen is up
}
function rtCloseFullscreen(){
  const fs=document.getElementById('rt-fullscreen');
  if(fs) fs.classList.add('hidden');
  updateLapFab(); // restore the pill once fullscreen is dismissed
  rtInitDisplay();
}
function rtStartUi(){rtUiWanted=true;rtSyncRefresh();rtUpdateSessionLabels();}
function rtStopUi(){rtUiWanted=false;rtSyncRefresh();}

// Recompute on return to foreground: setInterval is throttled while hidden, so
// snap the display back to the true timestamp-derived elapsed.
document.addEventListener('visibilitychange',()=>{
  rtSyncRefresh();
  if(document.hidden) return;
  if(S.workoutBase && S.workoutBase.date!==getLocalDate() && !logDraftTouchedSinceSave()){
    initDay(suggestDay());
    if(S.view==='log' && logSubTab==='today') renderLogToday();
  }
  if(rtRunning) rtUpdateDisplay(rtGetElapsed());
  rtUpdateSessionLabels();
});

// ── Form factor ──────────────────────────────────────────────────
// Presentation follows capability, never device identity. This is the one desktop boundary
// used by JS; feature-specific Settings/Journal split points remain intentionally wider.
const LAYOUT_DESKTOP_MIN=1024;
const LAYOUT_DESKTOP_MQ=typeof window.matchMedia==='function'
  ? window.matchMedia('(min-width:'+LAYOUT_DESKTOP_MIN+'px)') : null;
let _layoutMode=LAYOUT_DESKTOP_MQ&&LAYOUT_DESKTOP_MQ.matches?'desktop':'mobile';
const _layoutModeCallbacks=[];
let _layoutModeFrame=0;
function layoutMode(){ return _layoutMode; }
function layoutIsDesktop(){ return layoutMode()==='desktop'; }
function layoutReducedMotion(){ return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
function layoutOnModeChange(callback){
  if(typeof callback!=='function') return function(){};
  if(_layoutModeCallbacks.indexOf(callback)<0) _layoutModeCallbacks.push(callback);
  return function(){ const i=_layoutModeCallbacks.indexOf(callback); if(i>=0) _layoutModeCallbacks.splice(i,1); };
}
function layoutApplyMode(){
  const next=LAYOUT_DESKTOP_MQ&&LAYOUT_DESKTOP_MQ.matches?'desktop':'mobile';
  if(document.documentElement) document.documentElement.dataset.layoutMode=next;
// DAILY TEMP ORIGINAL REGION 0008
    const r=bar.getBoundingClientRect();
    dragging=true; dx=e.clientX-r.left; dy=e.clientY-r.top;
    e.preventDefault();
  });
  document.addEventListener('mousemove',e=>{
    if(!dragging||!bar) return;
    const w=bar.offsetWidth, h=bar.offsetHeight;
    const x=Math.min(Math.max(0,e.clientX-dx),window.innerWidth-w);
    const y=Math.min(Math.max(0,e.clientY-dy),window.innerHeight-h);
    bar.style.left=x+'px'; bar.style.top=y+'px';
    bar.style.right='auto'; bar.style.bottom='auto';
  });
  document.addEventListener('mouseup',()=>{ dragging=false; });
})();

function suggestDay(){
  if(!S.sessions.length) return 0;
  const last = S.sessions[S.sessions.length-1];
  return (last.dayNum||0) % scheduleLen();
}

// ── Init day ─────────────────────────────────────────────────────
function initDay(idx){
  S.dayIdx = idx;
  S.workoutBase = null;
  S.workoutDraftId = null;
  S.workoutEdited = false;
  S.checked = new Set();
  S.sessionNote = '';
  S.sessionStart = null;
  S.sessionAdds = []; // fresh day → no carried-over session-only additions
  const noteEl = document.getElementById('session-note');
  if(noteEl) noteEl.value = '';
  const t = type(idx);
  // Dynamic sets: every exercise opens with a single working set; the user adds more
  // (or warmups) as they go. Last-session values are shown as hints at render time.
  S.setData = {};
  t.exercises.forEach(ex=>{
    S.setData[ex.name] = [{weight:'', reps:'', type:'working', done:false}];
  });
}

// ── View ─────────────────────────────────────────────────────────
let statsSubTab = 'overview';
// 'nutrition' and 'kitchen' stay listed so an old #hash, a bookmark or a history entry written
// by a previous build is still RECOGNISED here — dailyHistoryTarget() then resolves it to the
// canonical destination, so nothing ever calls setView('kitchen') and no URL keeps the old
// name after the first replaceState.
function dailyHistoryView(v){return ['home','budget','log','food','stats','settings','notes','plans','nutrition','kitchen'].includes(v);}
function dailyHistoryTarget(raw,state){
  let value;
// DAILY TEMP ORIGINAL REGION 0009
// hoist; let/const do not — so with these sitting beside their renderers 27,000 lines lower,
// opening the app on #notes threw "Cannot access 'JRN_SPLIT_MIN' before initialization" and
// replaced the whole app with the boot-failure screen. It only ever fired when the URL
// actually carried that hash, which is why it survived casual testing. Keep these above init.
const JRN_MOODS=[{v:1,label:'Rough'},{v:2,label:'Low'},{v:3,label:'OK'},{v:4,label:'Good'},{v:5,label:'Great'}];
let jrnQuery='';
let jrnTab='timeline';      // timeline | notes | trash
let jrnSearchOpen=false;
let jrnSelId=null;          // desktop detail selection
let jrnListsDirty=false;

// Journal's two-pane split point, NOT the app's 1024px desktop line — the same reasoning as
// STG_SPLIT_MIN in Settings, and for the same reason it is a different number.
// At 1024 the 260px sidebar plus the section's 32px padding leave ~700px of content; a 400px
// navigation list would take most of it and hand the writing surface about 225px. A 225px
// editor is worse than no editor: the point of the desktop layout is that writing gets the
// space. Below this the phone's list-first flow is used instead — a clean full-screen editor
// beats a cramped pane.
// THIS NUMBER IS DUPLICATED in the @media query in css/journal.css and the two must agree:
// this function decides whether the editor mounts inline or as an overlay, and the CSS decides
// whether the pane it would mount into exists at all.
const JRN_SPLIT_MIN=1240;
let jrnCalMonth=null;
let jrnEdId=null, jrnEdPending=null, jrnEdTimer=null, jrnEdStatusTimer=null, jrnEdTagsOpen=false;
let jrnEdRetry=false;
const JRN_MEANINGFUL_KEYS=['mood','tags','pinned','title','body'];
let _jrnResizeT=null;

// ── Swipe deck (native-feel tab paging) ──────────────────────────
// The bottom-nav views sit side-by-side in #swipe-deck and track the finger in real
// time; releasing spring-snaps to the nearest view. Mobile only — desktop pages via
// .deck-active (see setView + layout.css). The order is defined by NAV_ORDER.
let deckIdx = 0;
let deckRaf = 0;      // handle of the pending touchmove frame (0 = none) — must be cancellable
// Mirrors the gesture IIFE's own `dragging`, at module scope: vpSyncDeck must never re-page
// the deck out from under a finger that is mid-swipe.
let deckDragging = false;
let deckSnapH = null; // active snap's transitionend handler, so we can pull it off early
let deckSnapTimer = 0;
let deckAbortGesture = null;
// Mobile WebKit can paint an input's caret in the wrong place when the field sits inside a
// transformed, momentum-scrolling pager. Keep the normal GPU pager for navigation, but park
// it with margin positioning while a field is being edited so the native text renderer has an
// untransformed ancestor chain. See the focus handlers below.
let deckTextInputMode = false;
let deckTextInputPanel = null;
let deckTextInputBlurTimer = 0;
// Width of ONE panel, measured from the DOM — never window.innerWidth. #app is
// `max-width:480px; margin:0 auto` (base.css), so on any viewport wider than 480 the panels are
// DAILY TEMP ORIGINAL REGION 0010
        ${workTotal.length?`<span class="ex-mini-progress">${setsDoneCt}/${workTotal.length} sets</span>`:''}
        ${done?'<span class="exercise-done-check" aria-label="Exercise complete">✓</span>':''}
        <button class="swap-btn" onclick="openSwapModal(${ei})" title="Swap exercise" aria-label="Swap exercise">
          <svg viewBox="0 0 24 24"><path d="M7 16V4m0 0L3 8m4-4 4 4"/><path d="M17 8v12m0 0 4-4m-4 4-4-4"/></svg>
        </button>
        <button class="ex-collapse-btn" onclick="toggleExCollapse(${ei})" aria-label="Toggle collapse">
          <svg class="card-chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        ${(logEditMode && !(S.setData[ex.name]||[]).some(s=>s.done)) ? `<button class="ex-del-btn" data-action="log-del-exercise" data-name="${_catEsc(ex.name)}" aria-label="Remove exercise">×</button>` : ''}
      </div>
    </div>
    ${logEditMode?`<div class="ex-order-controls"><button type="button" class="ex-drag-handle" aria-label="Reorder ${escAttr(displayName)}" title="Drag, or use Alt and arrow keys" onkeydown="if(event.altKey&&(event.key==='ArrowUp'||event.key==='ArrowDown')){event.preventDefault();logMoveExercise(${ei},event.key==='ArrowUp'?-1:1)}">⠿</button><span>Position ${ei+1} of ${exs.length}</span><button type="button" onclick="logMoveExercise(${ei},-1)" aria-label="Move ${escAttr(displayName)} up" ${ei===0?'disabled':''}>↑</button><button type="button" onclick="logMoveExercise(${ei},1)" aria-label="Move ${escAttr(displayName)} down" ${ei===exs.length-1?'disabled':''}>↓</button></div>`:''}
    <div class="ex-collapse-body"${collapsed?' style="height:0;opacity:0;overflow:hidden"':''}>
      ${previous?`<div class="ex-last-time"><header><strong>Last time</strong><time datetime="${escAttr(previous.date)}">${escText(fmtDate(previous.date))}</time></header><ol aria-label="Previous working sets">${history}</ol></div>`:''}
      <div class="set-col-labels" aria-hidden="true"><span>Set</span><span>kg</span><span>${unit==='secs'?'Seconds':'Reps'}</span></div>
      ${setRows}
      <div class="set-actions">
        <button class="add-set-btn" onclick="addSet(${ei})">+ Add set</button>
        <button class="add-warmup-btn" onclick="addSet(${ei},'warmup')">+ Warmup</button>
      </div>
    </div>
  </div>`;
}

function selectDay(idx){
  if(idx===S.dayIdx) return;
  logConfirmSplitChange(()=>{
    logEditMode=false; activeExIdx=-1; exCollapsed.clear();
    initDay(idx); saveSetData(); rtResetAll(); dismissPostSaveWeight();
    renderLog(true); rtUpdateSessionLabels();
  },'days');
}
// Day hero arrows — wrap around the split's schedule; centre taps back to today's suggested day.
function logDayStep(dir){ const n=scheduleLen(); selectDay(((S.dayIdx+dir)%n+n)%n); }
function logGoToday(){ selectDay(suggestDay()); }

// Last session's WORKING sets for an exercise (for the per-row hint). Old saved
// sessions have no per-set `type` → treat every set as working (best-effort).
function lastWorkingSetsFor(t, exName){
  const sess=lastSessionOf(t.name);
  if(!sess) return [];
  // Sessions are stored under the swapped name (dn); match it first, then the original so
  // the hint still resolves for sessions saved before this exercise was swapped.
  const swapped=dn(exName);
  const ex=(sess.exercises||[]).find(e=>e.name===swapped) || (sess.exercises||[]).find(e=>e.name===exName);
  if(!ex||!ex.sets) return [];
  return ex.sets.filter(s=>s.type?s.type!=='warmup':true).map(s=>({weight:s.weight,reps:s.reps}));
}
// Exercise-done is derived from sets: done when it has ≥1 working set and all working
// sets are ticked. S.checked stays the single source for Home progress/streak/badges.
function recomputeChecked(){
  const exs=type(S.dayIdx).exercises;
  S.checked=new Set();
  exs.forEach((ex,ei)=>{
    const sets=S.setData[ex.name]||[];
    const work=sets.filter(s=>s.type!=='warmup');
    if(work.length>0 && work.every(s=>s.done)) S.checked.add(ei);
  });
}
// Hiding the Start button on blur can move a just-pressed checkmark before
// the click lands. Start the clock while the user is still typing instead.
function logStartOnSetInput(value){
  if(S.sessionStart || !String(value).trim()) return;
  S.sessionStart=Date.now();
  rtStartUi();
}
function updSet(ei, si, field, val){
  const ex = type(S.dayIdx).exercises[ei];
  if(!S.setData[ex.name]||!S.setData[ex.name][si]) return;
  const s = S.setData[ex.name][si];
  // Apply a primed negative sign (± tapped on an empty field, then a value typed): the iOS keypad
  // can only produce a positive number, so honour the pending sign here.
  if(field==='weight'){
    const n=parseFloat(val);
    if(s.negPending && !isNaN(n) && n>0){ val=String(-n); }
    if(!isNaN(n) && n!==0) s.negPending=false; // sign now lives in the value itself
  }
  s[field] = val;
  logStartOnSetInput(val);
  saveSetData();
  if(field==='weight' && exerciseAllowsNegative(ex)) refreshSetSign(ei, si); // reflect the applied sign
  // Sweep an accent flash across the row so the commit is visible (change fires on blur/enter).
  if(String(val).trim() && !layoutReducedMotion()){
    const card=document.getElementById('ec'+ei);
    const row=card && card.querySelectorAll('.set-row')[si];
    if(row){
      row.classList.remove('row-save-flash'); void row.offsetWidth; // restart if still flashing
      row.classList.add('row-save-flash');
      setTimeout(()=>row.classList.remove('row-save-flash'), 650);
    }
  }
}
// ± button for negative-load exercises. Flip the sign of the entered value; if the field is empty
// it primes the sign so the next digits typed become negative (see updSet). Updates in place —
// no renderLog — so a live keyboard/focus survives.
function toggleSetSign(ei, si){
  const ex = type(S.dayIdx).exercises[ei];
  const arr = S.setData[ex.name]; const s = arr && arr[si]; if(!s) return;
  const v = parseFloat(s.weight);
  if(!isNaN(v) && v!==0){ s.weight = String(-v); s.negPending = false; }
  else { s.negPending = !s.negPending; s.weight = ''; }
  saveSetData();
  refreshSetSign(ei, si);
}
function refreshSetSign(ei, si){
  const ex = type(S.dayIdx).exercises[ei];
  const s = S.setData[ex.name] && S.setData[ex.name][si]; if(!s) return;
// DAILY TEMP ORIGINAL REGION 0011
function addSet(ei, setType){
  const ex = type(S.dayIdx).exercises[ei];
  const arr = S.setData[ex.name] || (S.setData[ex.name]=[]);
  const prior=[...arr].reverse().find(s=>s.type!=='warmup');
  const ns = {weight:setType==='warmup'?'':(prior&&prior.weight||''),reps:'',type:setType==='warmup'?'warmup':'working',done:false};
  if(setType==='warmup') arr.unshift(ns); else arr.push(ns); // warmups sit at the top
  recomputeChecked(); saveSetData(); renderLog();
}
function delSet(ei, si){
  const ex = type(S.dayIdx).exercises[ei];
  const arr = S.setData[ex.name]; if(!arr) return;
  arr.splice(si,1);
  if(arr.length===0) arr.push({weight:'',reps:'',type:'working',done:false}); // keep ≥1 row
  recomputeChecked(); saveSetData(); renderLog();
}
function toggleWarmup(ei, si){
  const ex = type(S.dayIdx).exercises[ei];
  const s = S.setData[ex.name] && S.setData[ex.name][si]; if(!s) return;
  s.type = s.type==='warmup' ? 'working' : 'warmup';
  recomputeChecked(); saveSetData(); renderLog();
}
function toggleSetDone(ei, si){
  const ex = type(S.dayIdx).exercises[ei];
  const s = S.setData[ex.name] && S.setData[ex.name][si]; if(!s) return;
  if(!s.done && !(parseInt(s.reps)>0)){
    showToast(exerciseUnit(ex)==='secs'?'Enter seconds first':'Enter reps first');
    haptic(20);
    return;
  }
  s.done = !s.done;
  const justMarkedDone = s.done;
  recomputeChecked(); saveSetData();
  const nowDone = S.checked.has(ei);
  const exList = type(S.dayIdx).exercises;
  const dayComplete = justMarkedDone && exList.length > 0 && S.checked.size === exList.length;
  const motion=!layoutReducedMotion();
  renderLog();

  // Micro-interactions on freshly rendered DOM nodes
  if(justMarkedDone){
    const card = document.getElementById('ec'+ei);
    if(card && motion){
      const rows = card.querySelectorAll('.set-row');
      const row = rows[si];
      if(row){
        const btn = row.querySelector('.set-check');
        if(btn){ btn.classList.add('check-btn-ripple'); setTimeout(()=>btn.classList.remove('check-btn-ripple'), 500); }
        row.classList.add('set-row-sweep');
        setTimeout(()=>row.classList.remove('set-row-sweep'), 600);
      }
      if(nowDone){ card.classList.add('ex-card-done-glow'); setTimeout(()=>card.classList.remove('ex-card-done-glow'), 800); }
    }
    // Day-complete gets its own toast+haptic below — don't stack both on the final set.
    if(!dayComplete){
      if(s.type!=='warmup'){
        rtStartFresh();
        showToast('Set saved · Rest started');
      } else showToast('Warmup saved');
      haptic(30);
    }
  }

  if(dayComplete){
    showToast('Day complete 🎉');
    haptic([60, 40, 60]);
    for(let i=0;motion && i<5;i++){
      const ring=document.createElement('div');
      ring.className='celebrate-ring';
      ring.style.top=(20+Math.random()*60)+'vh';
      ring.style.left=(20+Math.random()*60)+'vw';
      ring.style.animationDelay=(i*80)+'ms';
      document.body.appendChild(ring);
      setTimeout(()=>ring.remove(), 700+i*80);
    }
    const barFill=document.querySelector('.ldh-bar-fill');
    if(barFill && motion){ barFill.style.transition='opacity 0.15s'; barFill.style.opacity='0.3'; setTimeout(()=>{ barFill.style.opacity=''; barFill.style.transition=''; }, 250); }
  }

  if(nowDone){ setTimeout(()=>{ exCollapsed.add(ei); renderLog(); }, 400); } // auto-collapse when complete
}

// ── In-progress persistence ───────────────────────────────────────
// S.setData is rebuilt fresh by initDay and was lost on refresh. Persist the current
// day's in-progress sets (incl. warmup/done) so a reload mid-workout restores them.
function saveSetData(){
  S.workoutEdited=true;
  try{
    localStorage.setItem('wt_setdata', JSON.stringify({
      date:getLocalDate(), dayIdx:S.dayIdx, setData:S.setData,
      checked:[...S.checked], sessionStart:S.sessionStart, note:S.sessionNote,
      workoutBase:S.workoutBase, workoutDraftId:S.workoutDraftId,
      sessionAdds:S.sessionAdds // keep session-only adds visible across a same-day reload
    }));
  }catch(e){}
}
function restoreSetData(){
  try{
    const raw=localStorage.getItem('wt_setdata'); if(!raw) return false;
    const o=JSON.parse(raw);
    if(!o || o.date!==getLocalDate() || typeof o.dayIdx!=='number') return false; // only same-day
    initDay(o.dayIdx);
    if(o.setData && typeof o.setData==='object') S.setData=o.setData;
    S.checked=new Set(o.checked||[]);
    S.sessionStart=o.sessionStart||null;
    S.sessionNote=o.note||'';
    const noteEl=document.getElementById('session-note');
    if(noteEl) noteEl.value=S.sessionNote;
    S.workoutBase=o.workoutBase?.id && o.workoutBase.signature ? o.workoutBase : null;
    S.workoutDraftId=o.workoutDraftId||null;
    S.workoutEdited=true;
    S.sessionAdds=Array.isArray(o.sessionAdds)?o.sessionAdds:[]; // restore same-day session-only adds
    return true;
  }catch(e){ return false; }
}
function clearSetData(){ try{ localStorage.removeItem('wt_setdata'); }catch(e){} }

// Effort can be rated independently after a save. Guard the workout fields that
// a continuation replaces, while preserving any later effort or other metadata.
function workoutRevision(s){
  return JSON.stringify([s.date,s.dayNum,s.sessionType,s.duration||0,s.note||'',s.completed,
    (s.exercises||[]).map(ex=>[ex.name,ex.muscle,ex.unit,
      (ex.sets||[]).map(set=>[set.weight,set.reps,set.type])])]);
}
function logRememberSavedWorkout(session){
  S.workoutBase={id:session.id,date:session.date,note:session.note||'',completed:session.completed,signature:workoutRevision(session)};
  S.workoutDraftId=session.id;
  S.workoutEdited=false;
}

// ── Save session ─────────────────────────────────────────────────
function saveSession(){
  if(S.workoutBase && !logDraftTouchedSinceSave()) return;
  const t = type(S.dayIdx);
  // In-session set data is keyed by the ORIGINAL program name (ex.name); the swap only
  // changed what's displayed. Record each exercise under its SWAPPED name (dn) so history
  // lives under the movement actually performed — e.g. sets done after Bench→Dumbbell Press
  // are stored as "Dumbbell Press", matched literally by the per-exercise history view.
  const libByName={};
  exerciseSearchCatalog().forEach(e=>{ if(e&&e.name) libByName[e.name]=e; });
  const exercises = t.exercises.map(ex=>{
    const performed=dn(ex.name);
    const libEx=libByName[performed];
    return {
      name:performed,
      // Forward-only snapshot: later Exercise Library edits must not rewrite what this
      // historical session meant. Legacy sessions without these fields stay explicitly legacy.
      muscle:(libEx&&libEx.muscle)||libGuessMuscle(performed)||'other',
      muscleSource:libEx?'library':'inferred',
      unit:(libEx&&libEx.unit)||ex.unit||(_secsNames.has(performed)?'secs':'reps'),
      unitSource:libEx?'library':'inferred',
      sets:S.setData[ex.name]
        .map(s=>({weight:parseFloat(s.weight)||0, reps:parseInt(s.reps)||0, type:s.type==='warmup'?'warmup':'working'}))
        .filter(s=>s.reps>0)
    };
  }).filter(ex=>ex.sets.length>0);

  if(!exercises.length){
    const msg=document.getElementById('save-msg');
    msg.style.display='block'; msg.style.color='var(--danger)';
    msg.textContent='Log at least one set before saving.'; return;
  }

  const note = S.sessionNote.trim();
  const base=S.workoutBase;
  const previous=base && load().find(record=>String(record.id)===String(base.id));
  if(base && (!previous || workoutRevision(previous)!==base.signature)){
    showToast('The saved workout changed. Your draft is still open.');
    return;
  }
  if(!S.workoutDraftId) S.workoutDraftId=previous?.id || (globalThis.crypto?.randomUUID?.() ?? ('workout_'+Date.now()+'_'+Math.random().toString(36).slice(2)));
  const sessionObj = {
    ...previous,
    id: S.workoutDraftId,
    date: previous?.date || getLocalDate(),
    dayNum: S.dayIdx+1,
    sessionType: t.name,
    duration: (Number(previous?.duration)||0) + getDurationMins(),
    exercises,
    completed: t.exercises.length>0 && S.checked.size===t.exercises.length
  };
  if(note) sessionObj.note=note; else delete sessionObj.note;

  const before=S.sessions;
  const index=previous ? before.findIndex(row=>String(row.id)===String(previous.id)) : -1;
  S.sessions=before.slice();
  if(index<0) S.sessions.push(sessionObj); else S.sessions[index]=sessionObj;
  if(!persist([String(sessionObj.id)])){ S.sessions=before; return; }
  logRememberSavedWorkout(sessionObj);
  if(typeof dailyNotifyWorkoutSaved==='function')dailyNotifyWorkoutSaved(sessionObj.date).catch(()=>{});
  updateNavBadges();

  // Progressive overload check
  const poSuggestions = checkPO(sessionObj);

  // Keep the displayed rows and note for explicit continuation. This save ends
  // the timed segment. Any later timed segment adds to the same session.
  S.sessionStart = null;
  clearSetData(); // saved now — drop the in-progress copy so a reload starts fresh
  rtResetAll();
  rtUpdateSessionLabels();

  // Success feedback
  const btn = document.getElementById('save-btn');
  const msg = document.getElementById('save-msg');
  btn.textContent = '✓ Saved!';
  btn.style.background = 'var(--accent)';
  msg.style.display = 'block';
  msg.style.color = 'var(--accent)';
  msg.textContent = 'Session saved!';
  showPostSaveWeightPrompt();
  showPostSaveEffortPrompt(sessionObj.id);

  setTimeout(()=>{
    btn.textContent = 'Save partial workout';
    btn.style.background = '';
    if(poSuggestions.length) showPOModal(poSuggestions);
  }, 900);
}

// ── Progressive overload check ────────────────────────────────────
// The old rule compared only the last two sessions and used >=, so simply MATCHING last week
// was enough to be told to add weight — which is why it fired nearly every session. It now
// wants a real trend, judged on the first working set and always at the same load: a weight
// increase resets the comparison, because reps naturally drop after a jump and then climb
// DAILY TEMP ORIGINAL REGION 0012
      +'<div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13px"><span style="color:var(--muted)">Eaten today</span><span style="font-weight:600">'+(ns&&ns.status==='partial'?calTotal+' known kcal + '+ns.unknown+' unknown':calTotal+' / '+goalCals+' kcal ('+pct+'%)')+'</span></div></div>';
  }

  const weekWeights=S.weights.filter(w=>w.date>=mondayStr&&w.date<=sundayStr).sort((a,b)=>a.date<b.date?-1:1);
  let weightHTML='<div style="font-size:13px;color:var(--muted);padding:8px 0">No weight logged this week</div>';
  if(weekWeights.length){
    weightHTML=weekWeights.map(w=>'<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border);font-size:13px"><span style="color:var(--muted)">'+fmtDate(w.date)+'</span><span style="font-weight:600">'+w.weight+'kg</span></div>').join('');
    if(weekWeights.length>=2){
      const chg=+(weekWeights[weekWeights.length-1].weight-weekWeights[0].weight).toFixed(1);
      const goal=(calcGoalCals()||{}).goal;
      const helpful=goal==='cut'?chg<0:goal==='bulk'?chg>0:false;
      const col=chg===0||goal==='maintain'?'var(--muted)':helpful?'var(--success)':'var(--danger)';
      weightHTML+='<div style="font-size:13px;font-weight:700;padding:8px 0 0;color:'+col+'">'+(chg>0?'+':'')+chg+'kg this week</div>';
    }
  }

  // Habits section for modal
  let habitsModalHTML='';
  if(habitsData.length){
    const wkDates=getWeekDates();
    const todayStr=getLocalDate();
    const dayNames=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const rows=wkDates.map((date,i)=>{
      if(date>todayStr) return '';
      const {done,count:n}=habitDaySummary(date);
      const col=done===null||n===null?'var(--muted)':n>0&&done===n?'var(--success)':'var(--warn)';
      return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border);font-size:13px">'
        +'<span style="color:var(--muted)">'+dayNames[i]+' '+fmtDate(date)+'</span>'
        +'<span style="font-weight:600;color:'+col+'">'+(done===null?'No habit log':n===null?done+' completed':done+'/'+n)+'</span>'
        +'</div>';
    }).filter(Boolean).join('');
    habitsModalHTML='<div><div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);margin-bottom:4px">Habits</div>'
      +(rows||'<div style="font-size:13px;color:var(--muted);padding:8px 0">No habits logged yet</div>')
      +'</div>';
  }

  return '<div style="margin-bottom:16px"><div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);margin-bottom:8px">Workouts ('+workoutDays+'/6 days)</div>'+sessionHTML+'</div>'
    +'<div style="margin-bottom:16px"><div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);margin-bottom:4px">Budget</div>'+budHTML+'</div>'
    +calHTML
    +'<div style="margin-bottom:16px"><div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:var(--muted);margin-bottom:4px">Weight this week</div>'+weightHTML+'</div>'
    +habitsModalHTML;
}
function openWeekReviewModal(){
  document.getElementById('wr-modal-body').innerHTML=buildWeekReviewHTML();
  document.getElementById('wr-modal').classList.remove('hidden');
}
function closeWeekReviewModal(){
  document.getElementById('wr-modal').classList.add('hidden');
}

// ── Exercise swap ─────────────────────────────────────────────────
function openSwapModal(ei){
  S.swapTarget = ei;
// DAILY TEMP ORIGINAL REGION 0013
    });
  });
  const blob=new Blob([rows.join('\n')],{type:'text/csv'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=`workout-log-${getLocalDate()}.csv`;
  a.click();
}

// ── Full data backup (export / import) ───────────────────────────
// Backs up EVERY app localStorage key (budget, workouts, weight, kitchen, settings…)
// as raw strings, so a future change that renames a field can be recovered from here.
// Values are kept as strings (not JSON.parsed) so non-JSON entries like wt_theme survive.
function exportAllData(){
  const data={};
  for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i);
    // Device-local keys, excluded for the same reason they are not synced: they describe
    // THIS device, not the user's data. daily_weather_cache holds precise coordinates (and a
    // backup file is routinely pasted into a chat); daily_pantry_ui is which pantry filter and
    // collapsed categories this handset is showing; daily_nav_ui is which navigation group is
    // expanded, and the sidebar it belongs to only exists on a laptop; daily_budget_ui is
    // which spending breakdown the Budget week is showing. None mean anything on another
    // device.
    if(key && (/^(daily_weather_cache|daily_weather_forecast_mobile|daily_planner_period|daily_planner_guest_tasks|daily_habit_guest_import|daily_pantry_ui|daily_nav_ui|daily_budget_ui|daily_finance_pending_|daily_finance_seen_|daily_blob_pending_)/.test(key)||key.endsWith('_restore_ts'))) continue;
    if(key && /^(daily_|wt_|kitchen_)/.test(key)) data[key]=localStorage.getItem(key);
  }
  const backup={ app:'daily', version:1, exported:new Date().toISOString(), data };
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='daily-backup-'+getLocalDate()+'.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function importData(e){
  const file=e.target.files&&e.target.files[0];
  if(!file){ return; }
  const reader=new FileReader();
  reader.onload=function(ev){ if(!restoreFromText(ev.target.result)) e.target.value=''; };
  reader.readAsText(file);
}
// Shared by the file picker and the paste box — a backup that arrived as pasted text is the
// same backup, and on a phone it is often the ONLY form it arrives in (the JSON comes back
// from a chat, not as a downloaded file). Returns false when nothing was restored so the
// caller can keep its own input intact; `report` lets the paste box show the reason inline
// instead of firing an alert over the top of the text the user just pasted.
function restoreFromText(text, report){
  const fail=m=>{ if(report) report(m); else alert(m); return false; };
// DAILY TEMP ORIGINAL REGION 0014
  // fmtWeekLabel and monday.setDate arithmetic) keep working unchanged.
  const today = localMidnight(getLocalDate());
  const day = today.getDay();                 // 0=Sun … 6=Sat
  const diffToMonday = (day === 0) ? 6 : day - 1;
  const monday = new Date(today);
  monday.setDate(today.getDate() - diffToMonday + (weekOffset * 7));
  return monday;
}
function weekKey(monday){ return dateStr(monday); }
function fmtWeekLabel(monday){
  // Full Monday–Sunday span, matching getMondayOf()'s 7-day week — this used to add 4 days
  // (Friday), showing every week as a 5-day range instead of 7.
  const sun = new Date(monday); sun.setDate(monday.getDate()+6);
  const opts = {day:'numeric',month:'short'};
  return monday.toLocaleDateString('en-AU',opts)+' – '+sun.toLocaleDateString('en-AU',opts);
}
function getBudWeekData(key){
  return budgetData[key]||{
    inc_fuji:'',inc_mcd:'',
    sav_amount:'',fix_transport:'',
    var_food:'',var_pub:'',var_personal:'',notes:''
  };
}
function getMonthDate(offset){
  const today=localMidnight(getLocalDate());
  return new Date(today.getFullYear(),today.getMonth()+offset,1);
}
function getMondaysInMonth(monthDate){
  const year=monthDate.getFullYear(),month=monthDate.getMonth();
  const mondays=[];
  const d=new Date(year,month,1);
  while(d.getDay()!==1) d.setDate(d.getDate()+1); // advance to first Monday
  while(d.getMonth()===month){ mondays.push(dateStr(d)); d.setDate(d.getDate()+7); }
  return mondays;
}
function fmtMonthLabel(d){ return d.toLocaleDateString('en-AU',{month:'long',year:'numeric'}); }

// ── Budget view toggle ────────────────────────────────────────────
// Driven by BUD_VIEWS, so adding a view means adding one line there rather than a segSetOn, a
// classList.toggle, a render call and a nav-row entry in four separate places.
// The strip is a .seg-scroll now — five labels plus the Accounts button do not fit a phone at
// the shared control's padding, and that is the pattern Stats' six tabs already use — so the
// selected tab is revealed with segScrollToTab(). NEVER scrollIntoView(): #view-budget is a
// .swipe-panel inside the transformed #swipe-deck and it would shove the deck sideways.
function setBudgetView(v){
  // Month and Yearly became Plan. Keep older in-app callers and any stale open view state
  // usable rather than dropping them to Overview; keep the specific lens they originally
  // named, without writing or persisting either alias.
  if(v==='month'){ budgetPlanLens='month'; budgetPlanSection='review'; v='plan'; }
  else if(v==='year'){ budgetPlanLens='year'; budgetPlanSection='review'; v='plan'; }
// DAILY TEMP ORIGINAL REGION 0015
  const date=s(src.date), amt=s(src.amount), desc=s(src.description||src.desc).replace(/\s+/g,' ');
  if(date&&amt&&desc) return 'nat:'+acct+'|'+date+'|'+amt+'|'+desc;
  return '';
}
// True when this exact source row has already been imported, as EITHER a ledger record or a
// transaction. Both stores are checked because one bank row can legitimately land in either
// (a purchase becomes a transaction; a transfer becomes a ledger record) and an assistant
// re-classifying a row between batches must not create a second copy of it.
function ledgerNormaliseSource(src){
  if(!src||typeof src!=='object'||Array.isArray(src)) return null;
  const out={};
  ['file','account','row','description','transactionId'].forEach(k=>{
    const v=src[k]==null?'':String(src[k]).trim().slice(0,200);
    if(v) out[k==='description'?'description':k]=v;
  });
  return Object.keys(out).length?out:null;
}

// ── Derived reporting ───────────────────────────────────────────
// Reimbursements against one expense, and the net personal cost that follows. The gross figure
// is whatever the transaction says and is never rewritten; this is the only place the two are
// combined, which is what stops the "netted twice" failure.
function ledgerReimbursementsFor(txnId){
  if(!txnId) return [];
  return ledgerOf('reimbursement').filter(r=>!r.deletedAt&&String(r.expenseId||'')===String(txnId));
}
function ledgerReimbursedTotal(txnId){
  return ledgerReimbursementsFor(txnId).reduce((s,r)=>s+(parseFloat(r.amount)||0),0);
}
function ledgerNetCostFor(txn){
  const gross=parseFloat(txn&&txn.amount)||0;
  return Math.round((gross-ledgerReimbursedTotal(txn&&txn.id))*100)/100;
}
// Savings movement between the user's OWN accounts, split by direction. Daily's Saved figure
// is a number typed into the Budget week (weekSavedAmt reads d.sav_amount and nothing else), so
// this is deliberately a separate, DERIVED view rather than a second writer of that field —
// importing a transfer must never add to a saving the user already recorded by hand.
// "Savers" is the flag the Accounts screen already uses (acctIsSaver): an asset ringfenced from
// the debt payoff position. Anything moving in either direction between two ordinary accounts
// is movement, not saving, and is counted in neither total.
function ledgerSavingsMovement(fromDate, toDate){
  const isSaver=id=>{
    const a=(loadAccounts()||[]).find(x=>x&&String(x.id)===String(id));
    return !!(a&&typeof acctIsSaver==='function'&&acctIsSaver(a));
  };
  let contributions=0, withdrawals=0, count=0;
  const transfers=ledgerOf('transfer');
  const recorded=typeof acctRecordedTransfers==='function'?acctRecordedTransfers(undefined,transfers):[];
  [...transfers,...recorded].forEach(r=>{
    if(!r||r.deletedAt||!/^\d{4}-\d{2}-\d{2}$/.test(r.date||''))return;
    const day=new Date(r.date+'T12:00:00Z'),amount=Number(r.amount);
    if(isNaN(day)||day.toISOString().slice(0,10)!==r.date||!(amount>0)||!Number.isSafeInteger(Math.round(amount*100)))return;
    if(fromDate&&r.date<fromDate) return;
    if(toDate&&r.date>toDate) return;
    const amt=parseFloat(r.amount)||0;
    const dir=r.savingsMove||(isSaver(r.toAcctId)&&!isSaver(r.fromAcctId)?'contribution':
      (isSaver(r.fromAcctId)&&!isSaver(r.toAcctId)?'withdrawal':''));
    if(dir==='contribution'){ contributions+=amt; count++; }
    else if(dir==='withdrawal'){ withdrawals+=amt; count++; }
  });
  const r2=n=>Math.round(n*100)/100;
  return {contributions:r2(contributions), withdrawals:r2(withdrawals),
          net:r2(contributions-withdrawals), transfers:count};
}
// Every ledger record dated inside one Monday-started week.
// Every transaction dated inside the week starting `mondayStr`.
function txnsForWeek(mondayStr){
  if(!mondayStr) return [];
  const mon=localMidnight(mondayStr);
  const sun=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+6);
  const sunStr=dateStr(sun);
  return txnData.filter(t=>t&&!t.deletedAt&&t.date>=mondayStr&&t.date<=sunStr);
}
function txnsForWeekCat(mondayStr,catId){
  return txnsForWeek(mondayStr).filter(t=>t.catId===catId)
    .sort((a,b)=> a.date===b.date ? (b.createdAt||0)-(a.createdAt||0) : (a.date<b.date?1:-1));
}
function txnCatTotal(mondayStr,catId){
  return txnsForWeekCat(mondayStr,catId).reduce((s,t)=>s+(parseFloat(t.amount)||0),0);
}
// The effective spend for one variable category in one week: transactions if any exist,
// otherwise the manually-typed weekly figure.
function varCatAmount(d,mondayStr,catId){
  const n=txnsForWeekCat(mondayStr,catId).length;
  if(n) return txnCatTotal(mondayStr,catId);
  return parseFloat(d&&d['var_'+catId])||0;
}
// Which week a budget object belongs to. budgetData is KEYED by the Monday string, so the
// object itself doesn't inherently know — but every caller of weekVarTotal/weekSpending passes
// only the object. Rather than thread a key through a dozen call sites (and miss one), the
// object resolves its own: d.wk is stamped on write, and anything older is found by identity
// in budgetData. That means every existing caller became transaction-aware without changing.
function weekKeyOf(d){
  if(!d) return null;
  if(d.wk) return d.wk;
  try{
// DAILY TEMP ORIGINAL REGION 0016
    if(catId && t.catId!==catId) return;
    if(seen.indexOf(t.merchant)<0 && seen.length<6) seen.push(t.merchant);
  });
  return seen;
}
function openTxnModal(opts){
  const o=opts||{};
  const modal=document.getElementById('txn-modal');
  // #app is a fixed iOS shell while the persistent phone nav sits above it in the document.
  // Transaction capture must cover that nav, so promote this one full-screen flow to <body>
  // before displaying it rather than relying on an inner z-index that cannot escape the shell.
  if(modal&&modal.parentElement!==document.body) document.body.appendChild(modal);
  _txnEditId=o.id||null;
  const existing=_txnEditId?txnData.find(t=>t&&t.id===_txnEditId):null;
  _txnCatId = existing ? existing.catId : (o.catId || txnRecentCatIds()[0] || (activeCats(loadVarCats())[0]||{}).id || null);
  document.getElementById('txn-modal-title').textContent = existing?'Edit expense':'Add expense';
  document.getElementById('txn-amount').value = existing?existing.amount:'';
  document.getElementById('txn-merchant').value = existing?(existing.merchant||''):'';
  document.getElementById('txn-note').value = existing?(existing.note||''):'';
  const essential=document.getElementById('txn-essential');
  // A new expense never inherits the last one's tag, and an untagged historic record reads as
  // unchecked rather than as an unknown.
  if(essential) essential.checked = !!(existing&&txnIsEssential(existing));
  document.getElementById('txn-date').value = existing?existing.date:(o.date||getLocalDate());
  txnRenderAccounts(existing?(existing.acctId||''):null);
  if(typeof acctTxnOpen==='function')acctTxnOpen(existing);
  document.getElementById('txn-err').textContent='';
  document.getElementById('txn-delete-btn').classList.toggle('hidden', !existing);
  document.getElementById('txn-save-btn').textContent = existing?'Save changes':'Save expense';
  txnRenderCats();
  txnRenderMerchants();
  // Always open from clean geometry: a previous session's visual-viewport inset must not
  // survive a hidden modal, or the form opens already shifted up by a keyboard that is gone.
  _txnPending=null;
  txnHideConflict();
  txnCalcReset();
  vpClearOverlayGeometry(modal);
  const body=document.getElementById('txn-modal-body'); if(body) body.scrollTop=0;
  if(modal) modal.classList.remove('hidden');
  vpSync();
  setTimeout(()=>{ const a=document.getElementById('txn-amount'); if(a){ a.focus(); a.select(); } },60);
}
function closeTxnModal(){
  if(typeof acctTxnDraft!=='undefined')acctTxnDraft=null;
  const modal=document.getElementById('txn-modal');
  // Blur first: on iOS the keyboard only retracts when focus actually leaves, and the shell
  // cannot be resynchronised to the full viewport until it has.
  const active=document.activeElement;
  if(active && modal && modal.contains(active) && active.blur) active.blur();
  if(modal) modal.classList.add('hidden');
  _txnEditId=null;
  _txnPending=null;
  txnHideConflict();
  const body=document.getElementById('txn-modal-body'); if(body) body.scrollTop=0;
  const err=document.getElementById('txn-err'); if(err) err.textContent='';
  vpClearOverlayGeometry(modal);
  vpSettle();
}
function txnRenderCats(){
  const wrap=document.getElementById('txn-cat-list'); if(!wrap) return;
  const all=loadVarCats(),cats=activeCats(all);
  const original=_txnEditId&&txnData.find(t=>t&&t.id===_txnEditId);
  if(original?.catId&&!cats.some(c=>c.id===original.catId)){
    const previous=all.find(c=>c.id===original.catId);
    cats.push(previous||{id:original.catId,name:'Previous category',archived:true});
  }
  if(!cats.length){ wrap.innerHTML='<div class="txn-empty">Add a variable spending category first.</div>'; return; }
  const recent=txnRecentCatIds();
  const ordered=[...cats].sort((a,b)=>{
    const ia=recent.indexOf(a.id), ib=recent.indexOf(b.id);
    if(ia<0&&ib<0) return 0;
    if(ia<0) return 1;
    if(ib<0) return -1;
    return ia-ib;
  });
  if(!_txnCatId || !cats.some(c=>c.id===_txnCatId)) _txnCatId=ordered[0].id;
  wrap.innerHTML=ordered.map(c=>
    '<button type="button" class="txn-cat'+(c.id===_txnCatId?' on':'')+'" data-cat="'+_catEsc(c.id)+'" '+
    'onclick="txnPickCat(this.dataset.cat)">'+_catEscHtml(catLabel(c))+(catIsArchived(c)?' (archived)':'')+'</button>').join('');
}
function txnPickCat(id){ _txnCatId=id; txnRenderCats(); txnRenderMerchants(); }
function txnRenderMerchants(){
  const wrap=document.getElementById('txn-recent-merchants'); if(!wrap) return;
  const list=txnRecentMerchants(_txnCatId);
  wrap.innerHTML=list.length
    ? list.map(m=>'<button type="button" class="txn-chip" data-m="'+_catEsc(m)+'" onclick="txnPickMerchant(this.dataset.m)">'+_catEscHtml(m)+'</button>').join('')
    : '';
}
function txnPickMerchant(m){ const el=document.getElementById('txn-merchant'); if(el) el.value=m; }
// Which account paid remains optional. Only explicitly linked new entries affect a balance.
function txnRenderAccounts(selectedId){
  const sel=document.getElementById('txn-account'); if(!sel) return;
  const list=(typeof accounts!=='undefined'&&Array.isArray(accounts))?accounts:[];
  if(!list.length&&!selectedId){ sel.innerHTML='<option value="">No accounts set up</option>'; sel.disabled=true; return; }
  sel.disabled=false;
  // Default to the account used most recently, since it is nearly always the same card.
  const lastUsed=[...txnData].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).find(t=>t&&t.acctId);
  const want=selectedId!==undefined&&selectedId!==null?selectedId:(lastUsed?lastUsed.acctId:'');
  sel.innerHTML='<option value="">Not recorded</option>'+
    (selectedId&&!list.some(a=>a.id===selectedId)?'<option selected value="'+_catEsc(selectedId)+'">Previous account</option>':'')+
    list.filter(a=>!a.archivedAt||a.id===selectedId).map(a=>'<option value="'+_catEsc(a.id)+'"'+(a.id===want?' selected':'')+'>'+_catEscHtml(a.name||'Account')+'</option>').join('');
}
// The ONE place a transaction record is created. The modal below and the AI Inbox both go
// through it, so there is a single writer and a single record shape — a second one would drift
// from this the first time a field is added. Callers own saveTxns()/txnAfterChange().
// `meta` carries the optional {aiActionId, aiSource} provenance stamp; ordinary manual entry
// passes nothing and the record is byte-identical to what it always was.
function txnCreateRecord(f, meta){
  const rec={id:genTxnId(), date:f.date, catId:f.catId, amount:f.amount,
    merchant:f.merchant||'', note:f.note||'', acctId:f.acctId||'', createdAt:Date.now()};
  // Written only when true: an untagged expense keeps the exact record shape it always had.
  if(f.essential===true) rec.essential=true;
  if(f.accountLink)rec.accountLink={...f.accountLink};
  if(meta&&meta.aiActionId){ rec.aiActionId=meta.aiActionId; rec.aiSource=meta.aiSource||''; }
  txnData.push(rec);
  return rec;
}
// ── Essential / need ──────────────────────────────────────────────
// An optional label the person logging an expense can set: this one was unavoidable — a
// medical appointment, laundry, something rent-related. It is a LABEL and only that. It never
// moves a transaction's category, the week's variable total, the spending goal, a bill
// schedule or an account balance, and nothing derives a second budget from it.
// The field is written ONLY when it is true, so an expense saved before the tag existed has no
// value for it and reads as untagged — there is no migration, no backfill and no default write.
// DAILY TEMP ORIGINAL REGION 0017
  if(foot) foot.classList.add('hidden');
  const first=document.getElementById('txn-conflict-replace');
  if(first) setTimeout(function(){ first.focus(); },40);
}
function txnHideConflict(){
  const box=document.getElementById('txn-conflict');
  const body=document.getElementById('txn-modal-body');
  const foot=document.getElementById('txn-modal-footer');
  if(box) box.classList.add('hidden');
  if(body) body.classList.remove('hidden');
  if(foot) foot.classList.remove('hidden');
}
function txnCancelConflict(){ _txnPending=null; txnHideConflict(); }
function txnResolveConflict(mode){
  const f=_txnPending; _txnPending=null;
  txnHideConflict();
  if(f) txnCommitSave(f,mode);
}
// The ONE write path for the modal, whichever resolution was chosen. Replace/keep both clear
// the manual field in the same pass as the transaction is written, so no dormant value can
// survive the decision.
function txnCommitSave(f,mode){
  try{if(typeof acctTxnPrepare==='function')f=acctTxnPrepare(f);}
  catch(e){document.getElementById('txn-err').textContent=e.message;return;}
  const existing=_txnEditId&&txnData.find(t=>t&&t.id===_txnEditId);
  if(existing&&f.amount!==Number(existing.amount)){
    const back=ledgerReimbursedTotal(existing.id);
    if(back>0&&f.amount<back-.005){
      document.getElementById('txn-err').textContent='This expense has '+fmtMoneyExact(back)+' in reimbursements. Correct the reimbursement before reducing the expense below that amount.';
      return;
    }
  }
  const wk=txnWeekOf(f.date);
  const d=budgetData[wk];
  const field='var_'+f.catId;
  if(mode==='keep'){
    const amount=parseFloat(d&&d[field])||0;
    if(amount){
      const rec=txnCreateRecord({date:f.date, catId:f.catId, amount,
        merchant:TXN_CARRY_MERCHANT, note:TXN_CARRY_NOTE});
      rec.carrySource=TXN_CARRY_SOURCE;
      rec.carryWeek=wk;
      rec.createdAt-=1;   // sorts above the purchase that triggered the conversion
    }
  }
  // An edit can move a transaction out of a category/week; the one it LEFT may now be empty
  // with an old manual figure still sitting behind it.
  let fromWk=null, fromCat=null;
  const wasEdit=!!_txnEditId;
  if(wasEdit){
    const t=existing;
    if(t){
      fromWk=txnWeekOf(t.date); fromCat=t.catId;
      t.amount=f.amount; t.catId=f.catId; t.date=f.date; t.merchant=f.merchant; t.note=f.note;
      if(f.acctId!==(t.acctId||''))t.acctId=f.acctId;
      if(f.accountLink)t.accountLink={...f.accountLink};else delete t.accountLink;
      // Clearing the box removes the field rather than storing false, so an edited record is
      // shaped exactly like one that was never tagged.
      if(f.essential===true) t.essential=true; else delete t.essential;
    }
  } else {
    txnCreateRecord(f);
  }
  if(saveTxns()===false){
    txnData=loadTxns();document.getElementById('txn-err').textContent='The expense could not be saved on this device. Your balances have not changed. Please try again.';return;
  }
  if(mode==='keep'||mode==='replace'){
    if(d){ delete d[field]; delete d['varDormant_'+f.catId]; d.updatedAt=Date.now(); budSaveData(wk); }
  }
  if(fromCat && (fromWk!==wk || fromCat!==f.catId)) txnParkDormantManual(fromWk,fromCat);
  closeTxnModal();
  txnAfterChange();
  if(typeof showToast==='function') showToast(wasEdit?'Expense updated':'Expense added');
}
function txnDeleteCurrent(){
  if(!_txnEditId) return;
  try{if(typeof acctTxnGuard==='function')acctTxnGuard();}
  catch(e){document.getElementById('txn-err').textContent=e.message;return;}
  if(ledgerReimbursementsFor(_txnEditId).length){
    document.getElementById('txn-err').textContent='This expense has linked reimbursements. Remove them before deleting the expense.';
    return;
  }
  const t=txnData.find(x=>x&&x.id===_txnEditId);
  const wk=t?txnWeekOf(t.date):null, catId=t?t.catId:null;
  txnData=txnData.filter(x=>x&&x.id!==_txnEditId);
  if(saveTxns()===false){txnData=loadTxns();document.getElementById('txn-err').textContent='This expense could not be deleted. Please try again.';return;}
  if(wk&&catId) txnParkDormantManual(wk,catId);
  closeTxnModal();
  txnAfterChange();
  if(typeof showToast==='function') showToast('Expense deleted');
}
// A transaction changes the week's variable total, so anything showing that figure has to
// re-read. The manual per-category inputs are rebuilt by renderBudgetTab.
function txnAfterChange(){
  if(typeof acctLinkRefresh==='function')acctLinkRefresh();
  try{ if(typeof renderBudgetTab==='function' && S.view==='budget') renderBudgetTab(); }catch(e){}
  try{ if(typeof renderHome==='function' && S.view==='home') renderHome(); }catch(e){}
  try{ if(S.view==='stats') refreshStatsForData(['overview','review','finance']); }catch(e){}
  try{ if(typeof updateNavBadges==='function') updateNavBadges(); }catch(e){}
}
// Expand/collapse a category's purchase list inside the Variable card.
const _txnOpenCats=new Set();
function txnToggleCat(catId){
  if(_txnOpenCats.has(catId)) _txnOpenCats.delete(catId); else _txnOpenCats.add(catId);
  if(typeof renderBudgetTab==='function') renderBudgetTab();
}
// DAILY TEMP ORIGINAL REGION 0018
  const m=budPeriodCompute({start,end},{},events.filter(x=>inRange(x)&&amountOK(x)),
    txnData.filter(x=>x&&!x.deletedAt&&budOvExpenseAmountValid(x.amount)),{},null);
  m.spent=budMoneyRound(m.spent-m.legacySpent);
  return {...m,total:budMoneyRound(m.spent+m.billPaid),invalid};
}
function budOvSpendGroups(m){
  const cats=loadVarCats(),groups=new Map();
  m.purchases.forEach(x=>{
    const id=x.catId||'__unknown__',cat=cats.find(c=>c.id===id);
    const group=groups.get(id)||{id,name:cat?.name||'Uncategorised',amount:0};
    group.amount=budMoneyRound(group.amount+Number(x.amount));groups.set(id,group);
  });
  if(m.billPaid>0)groups.set('__bills__',{id:'__bills__',name:'Bills paid',amount:m.billPaid});
  return [...groups.values()].sort((a,b)=>b.amount-a.amount||a.name.localeCompare(b.name));
}
function budOvRangeFacts(range){
  const m=budOvDatedMoney(range.start,range.end),legacy=budPeriodLegacy(range);
  const movement=typeof ledgerSavingsMovement==='function'?ledgerSavingsMovement(range.start,range.end):{contributions:0,withdrawals:0,net:0,transfers:0};
  return {range,current:m,groups:budOvSpendGroups(m),movement,
    difference:budMoneyRound(m.income-m.total),undated:!!(m.incomplete||m.legacySpent||legacy.incomplete||legacy.spent||legacy.income)};
}
function budOvRangeEntries(range){
  const valid=(r,expense=false)=>r&&!r.deletedAt&&budDateValid(r.date)&&r.date>=range.start&&r.date<=range.end&&(expense?budOvExpenseAmountValid(r.amount):budOvAmountValid(r.amount));
  const events=ledgerData.filter(r=>r&&['income','savings','bill_payment','reimbursement','transfer'].includes(r.kind));
  const transfers=events.filter(r=>r.kind==='transfer');
  const recorded=typeof acctRecordedTransfers==='function'?acctRecordedTransfers(undefined,transfers):[];
  return [...txnData.filter(r=>valid(r,true)&&(typeof txnIsCarryRecord!=='function'||!txnIsCarryRecord(r))).map(r=>({...r,kind:'purchase'})),...events.filter(r=>valid(r)),...recorded.filter(r=>valid(r))]
    .sort((a,b)=>b.date.localeCompare(a.date)||(Number(b.createdAt)||0)-(Number(a.createdAt)||0)||String(a.id||'').localeCompare(String(b.id||'')));
}
function budOvRangeRecordsHtml(range){
  const rows=budOvRangeEntries(range),vars=loadVarCats(),fixed=loadFixCats(),income=loadIncCats(),accounts=loadAccounts();
  const labels={purchase:'Purchase',income:'Income received',savings:'Savings recorded',bill_payment:'Bill paid',reimbursement:'Reimbursement',transfer:'Transfer'};
  return '<details class="bov-range-records"><summary>Dated activity <span>'+rows.length+' records</span></summary>'+
    (rows.length?'<div class="bov-range-record-list">'+rows.map(r=>{
      const cat=(r.kind==='purchase'?vars:r.kind==='bill_payment'?fixed:income).find(c=>c.id===(r.catId||r.fixCatId||r.streamId));
      const account=accounts.find(a=>a.id===r.acctId),name=r.kind==='purchase'?(r.merchant||cat?.name||'Expense'):cat?.name||labels[r.kind];
      const kindLabel=r.kind==='purchase'&&Number(r.amount)<0?'Expense refund':labels[r.kind];
      const transfer=r.kind==='transfer'?(accounts.find(a=>a.id===r.fromAcctId)?.name||r.fromName||'Unknown account')+' → '+(accounts.find(a=>a.id===r.toAcctId)?.name||r.toName||'Unknown account'):'';
      const source=r.source&&[r.source.file,r.source.row?'row '+r.source.row:''].filter(Boolean).join(' · ');
      return '<div class="bov-range-record"><div><strong>'+escText(name)+'</strong><small>'+escText(r.date+' · '+kindLabel+(account?' · '+account.name:''))+'</small>'+
        (transfer?'<small>'+escText(transfer)+'</small>':'')+(r.note?'<small>'+escText(r.note)+'</small>':'')+(source?'<small>'+escText(source)+'</small>':'')+'</div><strong>'+fmtMoneyExact(Number(r.amount))+'</strong></div>';
    }).join('')+'</div>':'<p class="bov-month-empty">No dated activity in these dates.</p>')+'</details>';
}
function budOvRangeSavingsHtml(f){
  const mv=f.movement;
  return '<div class="bov-range-savings"><div><span>Net moved to savings</span><strong>'+fmtMoneyExact(mv.net)+'</strong></div>'+
    '<p>'+fmtMoneyExact(mv.contributions)+' in · '+fmtMoneyExact(mv.withdrawals)+' out</p>'+
    '<p>Transfers between your accounts. Separate from savings recorded above; these figures are never added together.</p></div>';
}
function budOvRangeCoverageHtml(f){
// DAILY TEMP ORIGINAL REGION 0019
  const before=period?.start||weekKey(getMondayOf(currentWeekIdx));
  const key=Object.keys(budgetData).filter(k=>budDateValid(k)&&localMidnight(k).getDay()===1&&budDateAdd(k,6)<before).sort().at(-1);
  if(!key){
    // .is-empty, never .empty — that one is a live bare class in workout.css and would
    // centre this line inside 48px of padding.
    wrap.innerHTML='<div class="bud-hist-none is-empty">No earlier weeks recorded yet. Once you have finished a week it will be summarised here.</div>';
    return;
  }
  const d=budgetData[key];
  const inc=weekIncome(d);
  const saved=weekSavedAmt(d);
  const left=inc>0?weekLeftover(d):null;
  const lbl=fmtWeekLabel(localMidnight(key));
  let pills='';
  if(inc>0) pills+='<span class="prev-pill in">$'+inc.toFixed(0)+' in</span>';
  pills+='<span class="prev-pill saved">$'+saved.toFixed(0)+' saved</span>';
  if(left!==null) pills+='<span class="prev-pill '+(left>=0?'left':'over')+'">'+(left>=0?'+':'-')+'$'+Math.abs(left).toFixed(0)+'</span>';
  wrap.innerHTML='<div class="bud-hist-lbl">Most recent weekly record</div>'+
    '<button type="button" class="prev-week-row" style="width:100%;min-height:44px;background:transparent;border:0;color:inherit;font:inherit;text-align:start" data-week="'+key+'" onclick="budOpenHistoryWeek(this.dataset.week)">'+
      '<span class="prev-week-date">'+lbl+'</span><span class="prev-week-pills">'+pills+'</span></button>';
}

let _monthSpendSelected='';
function monthRecordedKeys(monthDate){
  return getMondaysInMonth(monthDate).filter(k=>budgetData[k]||txnsForWeek(k).length).sort();
}
function monthVariableTotal(keys){
  return (keys||[]).reduce((sum,k)=>{
    const d=budgetData[k];
    return sum+statsWeekParts(d,k).variable;
  },0);
}
function monthSpendPct(val,total){
  if(!(total>0)) return '0%';
  const pct=val/total*100;
  if(pct>0&&pct<0.1) return '<0.1%';
  return (pct<10?Math.round(pct*10)/10:Math.round(pct))+'%';
}
// opts.register === false skips the evidence registration, for a caller that only wants the
// figures. The evidence records belong to Budget › Month, which is the screen that can open
// one; Budget › Overview reads the same breakdown for its biggest-category line and must not
// leave drill-down targets behind for a list it does not draw.
function monthSpendBreakdown(monthDate,keys,opts){
  const register=!(opts&&opts.register===false);
  const periodKey=monthDate.getFullYear()+'-'+String(monthDate.getMonth()+1).padStart(2,'0');
  const periodLabel=fmtMonthLabel(monthDate);
  const byKey={}, issues=[];
  let canonicalTotal=0;
  const add=(id,label,kind,val,key,savedLabel)=>{
    if(!Number.isFinite(val)||val<0){
      issues.push('A negative or invalid '+label+' value in the week of '+fmtDate(key)+' was excluded from the chart.');
      return;
    }
    if(val<=0) return;
    // Identity is the stable category id, not whichever label a particular week happened to
    // carry. Otherwise one category can split into "Personal" and "Category personal".
    const mapKey=id;
    if(!byKey[mapKey]) byKey[mapKey]={id,label,kind,val:0,weeks:[]};
    if(savedLabel) byKey[mapKey].label=savedLabel;
    byKey[mapKey].val+=val;
    byKey[mapKey].weeks.push({key,val,label:savedLabel||''});
  };
  (keys||[]).forEach(k=>{
    const d=budgetData[k];
    const parts=statsWeekParts(d,k);
    const variable=Number(parts.variable);
    if(!Number.isFinite(variable)||variable<0){
      issues.push('The variable total for the week of '+fmtDate(k)+' is invalid and was excluded.');
      return;
    }
    canonicalTotal+=variable;
    const defs=statsWeekCatDefs(d,k,'variable');
    const detailed=statsHasVariableDetail(d,k,defs);
    if(!detailed){
      add('__uncategorised__','Uncategorised / archived','Legacy',variable,k,'');
      return;
    }
    let detailedTotal=0; const weekCats=[];
    defs.forEach(def=>{
      const val=Number(varCatAmount(d,k,def.id));
      if(!Number.isFinite(val)||val<0){
        issues.push('A negative or invalid '+def.label+' value in the week of '+fmtDate(k)+' was excluded from the chart.');
        return;
      }
      if(val>0){ detailedTotal+=val; weekCats.push({def,val}); }
    });
    // A corrupt historical snapshot must not make the category list exceed the canonical
    // variable total. Keep the trusted weekly total and surface the affected week as legacy.
// DAILY TEMP ORIGINAL REGION 0020
      '<span class="month-spend-pct">'+_catEscHtml(c.pctLabel)+'</span>'+
    '</button>').join('');

  const issue=breakdown.issues.length?'<div class="month-spend-quality">'+_catEscHtml(breakdown.issues.join(' '))+'</div>':'';
  wrap.innerHTML=
    '<div class="month-spend-head">'+
      '<div class="month-spend-total">'+fmtMoneyExact(breakdown.total)+'</div>'+
      '<div class="month-spend-compare '+comparison.direction+'">'+_catEscHtml(comparison.text)+'</div>'+
    '</div>'+
    '<div class="month-spend-strip" role="img" aria-label="Variable spending composition for '+_catEsc(breakdown.periodLabel)+'">'+strip+'</div>'+
    '<div class="month-spend-lead">'+_catEscHtml(leadNote)+'</div>'+
    budEssentialLineHtml(monthEssentialSummary(keys),'this month')+
    '<div class="month-spend-list" role="list" aria-label="Variable spending categories">'+rows+'</div>'+
    issue+
    '<div class="month-spend-note"><span>Transfers recorded as variable categories are included in these totals.</span><button type="button" onclick="openBudgetEditor()">Review categories &rarr;</button></div>';
}

function renderMonth(){
  const monthDate=getMonthDate(currentMonthOffset);
  const isCur=currentMonthOffset>=0;
  document.getElementById('month-label-main').textContent=fmtMonthLabel(monthDate);
  document.getElementById('month-next-btn').style.opacity=isCur?'0.3':'1';
  const keys=getMondaysInMonth(monthDate);
  let totalIncome=0,totalSaved=0,totalSpending=0,weekCount=0;
  const recordedKeys=keys.filter(k=>budgetData[k]||txnsForWeek(k).length);
  recordedKeys.forEach(k=>{
    const d=budgetData[k]; weekCount++;
    totalIncome+=weekIncome(d);
    totalSaved+=weekSavedAmt(d);
    totalSpending+=d?weekSpending(d):weekVarTotal(null,k);
  });
  const totalOut=totalSaved+totalSpending;
  const leftover=totalIncome>0?totalIncome-totalOut:null;
  const monthStart=dateStr(new Date(monthDate.getFullYear(),monthDate.getMonth(),1));
  const monthEnd=dateStr(new Date(monthDate.getFullYear(),monthDate.getMonth()+1,0));
  const saverState=savingsPeriodState(monthStart,monthEnd);
  const saverBalance=saverState.closingBalance;
  const signedMoney=n=>(n>0?'+':'')+fmtMoneyExact(n);
  const saverMovement=saverState.metric===null
    ? savingsMetricDetail(saverState)
    : savingsMetricLabel(saverState)+' '+signedMoney(saverState.metric)+' · '+savingsMetricDetail(saverState);

  document.getElementById('month-label-sub').textContent=weekCount>0?weekCount+' week'+(weekCount>1?'s':'')+' recorded':'No data saved yet';

  const sg=document.getElementById('month-summary-grid');
  if(sg){
    // Budget allocations remain visible, but actual saving follows the accounts deliberately
    // marked Savers. A drained account therefore reads as $0 rather than as old plan entries.
    sg.className='';
    sg.innerHTML=budHeroPanel([
      {icon:'bank', label:saverState.to===getLocalDate()?'Savers balance':'Savers balance at period end', val:saverBalance===null?'—':fmtMoney(saverBalance), lead:true,
       sub:saverMovement},
      {icon:'target', label:'Budget allocation', val:weekCount>0?fmtMoney(totalSaved):'—',
       sub:weekCount>0?(totalIncome>0?(totalSaved/totalIncome*100).toFixed(0)+'% of income reserved in the plan':'No income recorded'):'No weeks saved yet'},
      {icon:'wallet', label:'Income',
       val:weekCount>0?'$'+Math.round(totalIncome).toLocaleString():'—',
       sub:weekCount>0?'Across '+weekCount+' week'+(weekCount>1?'s':''):'Nothing recorded'},
      {icon:'receipt', label:'Expenses',
       val:weekCount>0?fmtMoneyExact(totalSpending):'-',
       sub:weekCount>0?'Committed + variable':'Nothing recorded'},
    ],{cols:4,colsSm:2});
  }

  const barEl=document.getElementById('month-bar');
  const barL=document.getElementById('month-bar-label-l');
  const barR=document.getElementById('month-bar-label-r');
  if(totalIncome>0){
    const pct=Math.min(110,Math.round(totalOut/totalIncome*100));
    const bc=pct>100?'var(--danger)':pct>85?'var(--warn)':'var(--success)';
    if(barEl){barEl.style.width=Math.min(100,pct)+'%';barEl.style.background=bc;}
    if(barL) barL.textContent='$'+totalOut.toFixed(0)+' allocated';
    if(barR) barR.textContent=pct+'% of income';
  } else {
    if(barEl) barEl.style.width='0%';
    if(barL) barL.textContent=weekCount>0?'Enter income to see breakdown':'No weeks saved for this month';
    if(barR) barR.textContent='';
  }

  const catEl=document.getElementById('month-categories');
  if(catEl) renderMonthSpendBreakdown(catEl,monthDate,recordedKeys,weekCount,isCur);

  const wl=document.getElementById('month-weeks-list');
  if(monthWeekChart){ monthWeekChart.destroy(); monthWeekChart=null; }
  if(wl){
    if(!keys.length){
      wl.innerHTML=emptyState('📅','No weeks in this month','Navigate to a month with budget data');
    } else {
      const labels=keys.map(k=>{
        const mon=new Date(k+'T12:00:00');
        return mon.toLocaleDateString('en-AU',{day:'numeric',month:'short'});
      });
      const data=keys.map(k=>budgetData[k]);
      // Income sits in its own stack; spent / committed / saved STACK together, because they
      // are components of one figure rather than four independent measures. The old chart drew
      // "Total expenses" as a fifth bar beside "CC / variable" and "Fixed" — its own two
      // components — so the same money was graphed twice at equal visual weight and the tallest
      // bar was always a duplicate. Stacked, the components sum to the total by construction
      // and the comparison that matters (income vs everything it has to cover) is left-to-right.
      const spend=budNeutralSpendPalette();
      const legend=budChartLegend([
        {c:BUD_CHART_COLORS.income,l:'Income'},
        {c:spend.variable,l:'Spent (variable)'},
        {c:spend.fixed,l:'Committed',ring:spend.fixedEdge},
        {c:BUD_CHART_COLORS.saved,l:'Allocated'},
      ]);
      wl.innerHTML='<div class="chart-legend">'+legend+'</div><div id="month-weeks-chart-wrap" style="height:220px"><canvas id="month-weeks-chart"></canvas></div>';
      const ctx=document.getElementById('month-weeks-chart');
      const {gc,tc}=budChartGridColors();
      monthWeekChart=new Chart(ctx,{
        type:'bar',
        data:{
          labels,
          datasets:[
            {label:'Income',data:data.map(weekIncome),backgroundColor:BUD_CHART_COLORS.income,borderRadius:3,stack:'in',order:0},
            {label:'Spent (variable)',data:keys.map((k,i)=>weekVarTotal(data[i],k)),backgroundColor:spend.variable,hoverBackgroundColor:spend.variableHover,borderRadius:3,stack:'out',order:1},
            // Committed is a lighter grey with an outline — so the two
            // halves of "out" separate by fill AND edge, not by hue alone.
            {label:'Committed',data:data.map(d=>d?weekFixed(d):0),backgroundColor:spend.fixed,hoverBackgroundColor:spend.fixedHover,borderColor:spend.fixedEdge,hoverBorderColor:spend.fixedHoverEdge,borderWidth:1,borderSkipped:false,borderRadius:3,stack:'out',order:2},
            {label:'Allocated',data:data.map(weekSavedAmt),backgroundColor:BUD_CHART_COLORS.saved,borderRadius:3,stack:'out',order:3},
          ]
        },
        options:{
          responsive:true,maintainAspectRatio:false,
          plugins:{
            legend:{display:false},
            tooltip:{callbacks:{label:c=>c.dataset.label+': $'+c.parsed.y.toFixed(0)}}
          },
          scales:{
            // stacked:true on both axes is what makes the 'in' / 'out' stack groups above
            // render as two columns per week rather than seven separate bars.
            x:{stacked:true,grid:{display:false},ticks:{color:tc,font:{size:11}}},
            y:{stacked:true,grid:{color:gc},ticks:{color:tc,font:{size:11},callback:v=>'$'+v},beginAtZero:true}
          }
        }
      });
    }
  }

  // Biggest purchases this month — only possible now the ledger exists, and the fastest way to
  // answer "where did it actually go?" after a month reads worse than expected. A month total
  // and a category bar both stop one level short of the thing you actually recognise.
  const bigEl=document.getElementById('month-biggest');
// DAILY TEMP ORIGINAL REGION 0021
// the calendar year, so the headline figure and the chart described different spans. Now
// everything is one calendar year, which is also what makes the year nav meaningful.
let budgetYearOffset=0;   // 0 = this year, -1 = last year
function budViewedYear(){ return localMidnight(getLocalDate()).getFullYear()+budgetYearOffset; }
function changeBudgetYear(dir){
  if(dir>0&&budgetYearOffset>=0) return;   // never navigate into the future
  budgetYearOffset+=dir;
  renderYear();
}
// One entry per calendar month of the given year. Months are always returned in order with
// zeros for the empty ones, so a gap month reads as a gap on the chart rather than being
// silently dropped and shifting the axis.
function budYearMonths(year){
  const now=localMidnight(getLocalDate());
  const isCurrentYear=year===now.getFullYear();
  const lastMonth=isCurrentYear?now.getMonth():11;   // don't project into unlived months
  const months=[];
  for(let m=0;m<=lastMonth;m++){
    months.push({m, ym:year+'-'+String(m+1).padStart(2,'0'),
      label:new Date(year,m,1).toLocaleDateString('en-AU',{month:'short'}),
      // keys: the week keys that fed this month, so per-category figures can be recomputed
      // later (the rising-categories comparison) without re-scanning all of budgetData.
      income:0, fixed:0, variable:0, saved:0, weeks:0, keys:[]});
  }
  const weeks=new Set(Object.keys(budgetData));
  for(const expense of txnData){
    if(expense&&!expense.deletedAt&&budDateValid(expense.date)) weeks.add(txnWeekOf(expense.date));
  }
  weeks.forEach(k=>{
    if(k.substring(0,4)!==String(year)) return;
    const mi=parseInt(k.substring(5,7),10)-1;
    if(isNaN(mi)||mi<0||mi>lastMonth) return;
    const d=budgetData[k];
    const M=months[mi];
    M.income+=weekIncome(d); M.fixed+=d?weekFixed(d):0;
    M.variable+=weekVarTotal(d,k); M.saved+=weekSavedAmt(d); M.weeks++; M.keys.push(k);
  });
  return months;
}
function renderYear(){
  const year=budViewedYear();
  const months=budYearMonths(year);
  const withData=months.filter(m=>m.weeks>0);
  const points=months.map(m=>({label:m.label, income:m.income, saved:m.saved}));
  const fixedArr=months.map(m=>m.fixed);
  const varArr=months.map(m=>m.variable);
  // null, not 0. A month with nothing recorded has no allocation rate and no spending figure —
  // and the current month is ALWAYS present here and usually still empty, so a zero drew a
  // cliff at the right-hand end of the year on both line charts every single time.
  const rateArr=months.map(m=>(m.weeks>0&&m.income>0)?(m.saved/m.income*100):null);
  const varLineArr=months.map(m=>m.weeks>0?m.variable:null);

  // ── Year label + nav ──
  const lm=document.getElementById('year-label-main');
  const ls=document.getElementById('year-label-sub');
  if(lm) lm.textContent=String(year);
  if(ls) ls.textContent=withData.length
    ? withData.length+' month'+(withData.length===1?'':'s')+' recorded'
    : 'No data yet';
// DAILY TEMP ORIGINAL REGION 0022
  const sg=document.getElementById('year-summary-grid');
  if(sg){
    const totIncome=months.reduce((s,m)=>s+m.income,0);
    const totSaved=months.reduce((s,m)=>s+m.saved,0);
    // The planned allocation remains separate from actual saver-account movement.
    const totSpent=months.reduce((s,m)=>s+m.fixed+m.variable,0);
    // Best month by what was reserved in the budget plan — not an asserted deposit.
    const best=withData.slice().sort((a,b)=>b.saved-a.saved)[0];
    const yearStart=year+'-01-01', yearEnd=year+'-12-31';
    const saverState=savingsPeriodState(yearStart,yearEnd);
    const saverBalance=saverState.closingBalance;
    const signedMoney=n=>(n>0?'+':'')+fmtMoneyExact(n);
    const saverMovement=saverState.metric===null
      ? savingsMetricDetail(saverState)
      : savingsMetricLabel(saverState)+' '+signedMoney(saverState.metric)+' · '+savingsMetricDetail(saverState);
    const monthsSub=withData.length?'Across '+withData.length+' recorded month'+(withData.length===1?'':'s'):'Nothing recorded yet';
    const recurring=Math.round(loadFixCats().filter(c=>catIsRecurring(c)&&catIsCharging(c))
      .reduce((s,c)=>s+((parseFloat(catAmount(c))||0)*({weekly:52,fortnightly:26,monthly:12,yearly:1}[catCycle(c)]||0)),0));
    // One neutral panel distinguishes plan allocations from the account-backed savings facts.
    sg.className='';
    sg.innerHTML=budHeroPanel([
      {icon:'wallet', label:'Money in · '+year,
       val:'$'+Math.round(totIncome).toLocaleString(), sub:monthsSub},
      {icon:'receipt', label:'Spent in '+year,
       val:fmtMoneyExact(totSpent),
       sub:withData.length?'Committed + variable · allocation excluded':'Nothing recorded yet'},
      {icon:'bank', label:saverState.to===getLocalDate()?'Savers balance':'Savers balance at year end',
       val:saverBalance===null?'—':fmtMoney(saverBalance), sub:saverMovement},
      {icon:'target', label:'Budget allocation',
       val:'$'+Math.round(totSaved).toLocaleString(),
       sub:withData.length?(totIncome>0?(totSaved/totIncome*100).toFixed(0)+'% of income reserved in the plan':'No income recorded'):'Nothing recorded yet'},
      {icon:'trophy', label:'Largest allocation month',
       val:best?best.label:'—',
       sub:best?'$'+Math.round(best.saved).toLocaleString()+' reserved':'No month recorded yet'},
      // Annual cost of every recurring charge still running. Individually a subscription reads
      // as a few dollars a week and never looks worth cancelling; the yearly figure is the one
      // that makes the case either way, and it is the number nobody ever works out by hand.
      // It is a forward-looking commitment, not money already out of the account this year —
      // hence the wording, which is now the only thing keeping it apart from Spent.
      {icon:'repeat', label:'Recurring, per year',
       val:'$'+recurring.toLocaleString(),
       sub:recurring?'If every active charge keeps running':'No recurring charges active'},
    ],{cols:3,colsSm:2});
  }

  // ── Month-by-month table ──
  // The arrays above already held all of this; the view just never showed it itemised.
  const ml=document.getElementById('year-months-list');
  if(ml){
// DAILY TEMP ORIGINAL REGION 0023
        <input type="text" id="bs-goal-name" placeholder="Goal name" style="flex:1 1 100px;min-width:0;box-sizing:border-box;height:38px;border:1.5px solid var(--border);border-radius:8px;font-size:13px;padding:0 8px;background:var(--card);color:var(--text)">
        <input type="number" id="bs-goal-target" inputmode="decimal" placeholder="$ Target" style="flex:1 1 70px;min-width:0;box-sizing:border-box;height:38px;border:1.5px solid var(--border);border-radius:8px;font-size:13px;text-align:center;background:var(--card);color:var(--text)">
        <input type="date" id="bs-goal-date" style="flex:1 1 110px;min-width:0;box-sizing:border-box;height:38px;border:1.5px solid var(--border);border-radius:8px;font-size:13px;padding:0 6px;background:var(--card);color:var(--text)">
        <button onclick="addBSGoal()" style="flex-shrink:0;padding:0 14px;height:38px;background:var(--header);color:#fff;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer">Add</button>
      </div>
      ${goals.length?goalsHTML:'<div style="text-align:center;color:var(--muted);font-size:13px;padding:12px 0">No goals yet — add one above</div>'}
    </div>
  </div>`;
}
function addBSGoal(){
  const name=document.getElementById('bs-goal-name')?.value.trim();
  const target=parseFloat(document.getElementById('bs-goal-target')?.value);
  const date=document.getElementById('bs-goal-date')?.value;
  if(!name||!target||!date) return;
  if(!budDefaults.goals) budDefaults.goals=[];
  budDefaults.goals.push({name,target,date});
  localStorage.setItem('daily_budget_defaults',JSON.stringify(budDefaults));
  syncBudDefaultsToFirebase();
  renderBSGoals();
}

// ── Home tab ──────────────────────────────────────────────────────
// ── Habits ────────────────────────────────────────────────────────
function loadHabits(){
  const state=habitStored();
  return state?habitProjection(state).names:lsLoad('daily_habits',HABIT_DEFAULTS,d=>Array.isArray(d)&&d.every(n=>typeof n==='string'));
}
function loadHabitsLog(){
  const state=habitStored();
  return state?habitProjection(state).log:lsLoad('daily_habits_log',{});
}
function toggleHabit(idx,control){
  return habitSetChecked(idx,control?.dataset.habitDate||getLocalDate(),control?.dataset.habitId,
    control?.matches('input[type="checkbox"]')?control.checked:undefined);
}
// Delegated: a tap survives the list re-rendering between press and release. An inline
// onclick on a row that gets rebuilt mid-tap is swallowed → "nothing happens, tap again".
document.addEventListener('click',function(e){
  const el=e.target.closest('[data-habit-toggle]'); if(!el) return;
  const i=parseInt(el.getAttribute('data-habit-toggle'),10);
  if(!isNaN(i)) toggleHabit(i,el);
});
function getWeekDates(){
  const monday=getMondayOf(0);
  return Array.from({length:7},(_,i)=>{
    const d=new Date(monday); d.setDate(monday.getDate()+i);
    return dateStr(d);
  });
}
function buildHabitsWeekGrid(){
  const today=getLocalDate();
  const dates=getWeekDates();
  const labels=['M','T','W','T','F','S','S'];
  return dates.map((date,i)=>{
    const {done,count:n}=habitDaySummary(date);
    const isFuture=date>today;
    let bg='var(--border)',tc='var(--muted)';
    if(!isFuture&&n>0&&done>=n){bg='var(--success)';tc='#fff';}
    else if(!isFuture&&done>0){bg='#f59e0b';tc='#fff';}
    const border=date===today?'border:2px solid var(--text);':'border:2px solid transparent;';
    return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px">'
      +'<div style="width:30px;height:30px;border-radius:8px;background:'+bg+';'+border+'display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:'+tc+'">'
      +(!isFuture&&done>0?done:'')
      +'</div>'
      +'<div style="font-size:9px;color:var(--muted)">'+labels[i]+'</div>'
      +'</div>';
  }).join('');
}
// 30-day per-habit completion for the Stats tab (uses the existing index-based model:
// habit "done" on a date = its index is in habitsLog[date]).
function renderStatsHabits(){
  const el=document.getElementById('stats-habits-list');
  const section=document.getElementById('stats-habits-section');
  if(!el) return;
  if(!habitsData.length){ if(section) section.style.display='none'; return; }
  if(section) section.style.display='';
  const days=[]; const d0=localMidnight(getLocalDate());
  for(let i=0;i<30;i++){ const d=new Date(d0); d.setDate(d.getDate()-i); days.push(dateStr(d)); }
  el.innerHTML=habitsData.map((h,idx)=>{
    const completed=days.filter(day=>(habitsLog[day]||[]).indexOf(idx)>=0).length;
    const pct=Math.round(completed/30*100);
    const streak=calcHabitStreakIdx(idx);
    return '<div style="margin-bottom:18px">'+
      '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px">'+
        '<span style="font-size:14px;font-weight:600;color:var(--text)">'+String(h).replace(/</g,'&lt;')+'</span>'+
        '<span style="font-size:12px;color:var(--muted)">'+completed+'/30 · 🔥 '+streak+'</span>'+
      '</div>'+
      '<div style="height:8px;background:var(--border);border-radius:4px;overflow:hidden">'+
        '<div style="height:100%;width:'+pct+'%;background:var(--accent);border-radius:4px;transition:width .4s ease"></div>'+
      '</div>'+
      '<div style="font-size:11px;color:var(--muted);margin-top:4px">'+pct+'% this month</div>'+
    '</div>';
  }).join('');
}
function calcHabitStreakIdx(idx){
  let streak=0; const d=localMidnight(getLocalDate());
  while(true){ if((habitsLog[dateStr(d)]||[]).indexOf(idx)<0) break; streak++; d.setDate(d.getDate()-1); }
  return streak;
}
// Habits stats live in the Training sub-tab. Created dynamically and always
// re-appended to the end of #sub-training.
function buildHabitsWeekStats(){
  const today=getLocalDate();
  const dates=getWeekDates();
  let perfect=0,total=0,days=0;
  dates.forEach(d=>{
    if(d>today) return;
    days++;
    const {done,count}=habitDaySummary(d);
    total+=done||0;
    if(count>0&&done===count) perfect++;
  });
  const avg=days>0?(total/days).toFixed(1):'0';
  return '<span style="font-size:12px;font-weight:600;color:var(--success)">'+perfect+' perfect day'+(perfect!==1?'s':'')+'</span>'
    +'<span style="font-size:12px;color:var(--muted);margin-left:8px">· avg '+avg+' completions per day</span>';
}
function buildTodayHabitsList(){
  const today=getLocalDate();
  const done=habitsLog[today]||[];
  habitDisplayedDay=today;
  return habitsData.map((h,i)=>{
    const checked=done.includes(i);
    const isLast=i===habitsData.length-1;
    return '<div data-habit-toggle="'+i+'"'+habitControlAttrs(i)+' style="display:flex;align-items:center;gap:12px;padding:11px 0;'+(isLast?'':'border-bottom:1px solid var(--border);')+'cursor:pointer;-webkit-tap-highlight-color:transparent">'
      +'<div style="width:22px;height:22px;border-radius:6px;flex-shrink:0;display:flex;align-items:center;justify-content:center;'+(checked?'background:var(--accent);border:2px solid var(--accent);':'background:transparent;border:2px solid var(--border);')+'">'
      +(checked?'<svg viewBox="0 0 12 10" width="10" height="10" fill="none"><polyline points="1,5 4,8 11,1" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>':'')
      +'</div>'
      +'<span style="font-size:14px;'+(checked?'color:var(--muted);text-decoration:line-through;':'color:var(--text);')+'">'+escText(h)+'</span>'
      +'</div>';
  }).join('');
}
function refreshHabitsUI(){
  if(S.view==='home')categoryRefreshHabits();
  if(document.getElementById('category-habit-dialog')?.open)categoryHabitDialog();
  const g=document.getElementById('habits-week-grid');
  if(g) g.innerHTML=buildHabitsWeekGrid();
  const s=document.getElementById('habits-week-stats');
  if(s) s.innerHTML=buildHabitsWeekStats();
  const l=document.getElementById('habits-today-list');
  if(l) l.innerHTML=buildTodayHabitsList();
  const c=document.getElementById('habits-today-count');
  if(c){
    const today=getLocalDate();
    const n=habitsData.length;
    const doneN=(habitsLog[today]||[]).length;
    // The class, not inline styles: the counter is .hb-count now, and an inline colour here
    // outranked it. It was also hardcoded to #fff, which is invisible on the light theme —
    // the completed state is --positive in both themes.
    c.textContent=doneN+'/'+n;
    c.classList.toggle('is-done',doneN===n&&n>0);
    c.style.removeProperty('color');
    c.style.removeProperty('opacity');
  }
}
// ── Week in review ────────────────────────────────────────────────
// Rebuilt around DELTAS, because as a snapshot this card was almost entirely duplicate. Its
// 2×2 grid showed Workouts (the same distinct-session-dates count the streak card already
// computes), Budget (the same leftover as the budget card), Cals today (the same total as the
// DAILY TEMP ORIGINAL REGION 0024
    +'<div style="padding:14px 16px">'
    // Two columns on a wide desktop card (see .card-rows-2col). These are independent
    // toggles, not a ranked or chronological list, so splitting them costs no reading order —
    // and it is the single biggest height saving on Home.
    +'<div id="habits-today-list" class="card-rows-2col">'+buildTodayHabitsList()+'</div>'
    // The week stats + 7-day grid moved here from the Week in Review card, where they were
    // the habits half of a card that also duplicated three other cards. A habits card showing
    // only today has no memory — the grid is what turns "3/5 today" into "and here's the week",
    // and it belongs with the habits it describes.
    +(habitsData.length
      ? '<div style="border-top:1px solid var(--border);margin-top:12px;padding-top:12px">'
        +'<div id="habits-week-stats" style="margin-bottom:8px">'+buildHabitsWeekStats()+'</div>'
        +'<div id="habits-week-grid" style="display:flex;gap:4px">'+buildHabitsWeekGrid()+'</div>'
      +'</div>'
      : '')
    +'</div>'
    +'</div>';
}
// Habits management is now a full-screen settings section (#settings-habits-section, rendered
// into #habits-edit-sheet). Kept as a named entry point for the Home habits card + menu.
function openHabitsEditModal(){ if(typeof openSettingsSection==='function') openSettingsSection('habits'); }
function renderHabitsEditModal(){
  const sheet=document.getElementById('habits-edit-sheet'); if(!sheet) return;
  const rows=habitsData.map((h,i)=>
    '<div class="habit-edit-row" data-idx="'+i+'"'+habitControlAttrs(i)+'>'
    +'<span class="habit-drag-handle" aria-label="Drag to reorder" title="Drag to reorder">⠿</span>'
    +'<span style="flex:1;font-size:14px;color:var(--text)">'+h.replace(/</g,'&lt;')+'</span>'
    +'<button onclick="deleteHabitItem('+i+',this)" style="background:none;border:none;color:var(--danger);font-size:16px;cursor:pointer;padding:0 4px;flex-shrink:0">✕</button>'
    +'</div>'
  ).join('') || '<div class="stg-help" style="margin:0 0 4px">No habits yet — add your first below.</div>';
  sheet.innerHTML=
    (habitsData.length>1?'<p class="stg-help" style="margin:0 0 12px">Drag the ⠿ handle to reorder · tap ✕ to remove</p>':'')
    +rows
    +'<div style="display:flex;gap:8px;margin-top:14px">'
    +'<input id="habit-new-input" type="text" placeholder="New habit…" style="flex:1;height:44px;border:1.5px solid var(--border);border-radius:10px;font-size:15px;padding:0 12px;background:transparent;color:var(--text)">'
    +'<button class="stg-btn primary" style="flex:0 0 auto" onclick="addHabitItem()">Add</button>'
    +'</div>';
}
function addHabitItem(){
  const input=document.getElementById('habit-new-input'),name=input?.value.trim();
  if(!name)return;
  if(habitUpdateList([...habitsData,name]))renderHabitsEditModal();
}
function deleteHabitItem(i,button){
  const selected=button?.closest('.habit-edit-row')?.dataset.habitId;
  if(habitEditList(ids=>ids.filter((id,index)=>selected?id!==selected:index!==i)))renderHabitsEditModal();
}
function applyHabitOrderFromDOM(){
  const rows=Array.from(document.querySelectorAll('#habits-edit-sheet .habit-edit-row'));
  const order=rows.map(row=>row.dataset.habitId);
  habitEditList(ids=>order.length===ids.length&&new Set(order).size===order.length&&
    order.every(id=>ids.includes(id))?order:null);
  renderHabitsEditModal();
}
// Pointer-based drag-to-reorder for the habits edit sheet (mouse + touch). Uses a floating
// clone that follows the pointer so it's obvious what you're holding and where it'll drop.
(function(){
  let row=null, clone=null, offY=0, parent=null;
  function onMove(e){
    if(!row) return;
    if(e.cancelable) e.preventDefault();
    clone.style.top=(e.clientY-offY)+'px';
    clone.style.display='none'; // hide clone so hit-test reads the row underneath
    const el=document.elementFromPoint(e.clientX,e.clientY);
    clone.style.display='';
    const over=(el&&el.closest)?el.closest('.habit-edit-row'):null;
    if(over&&over!==row&&over.parentElement===parent){
      const r=over.getBoundingClientRect();
      const after=e.clientY > r.top + r.height/2;
      parent.insertBefore(row, after?over.nextSibling:over);
    }
  }
  function onUp(){
    document.removeEventListener('pointermove',onMove);
    document.removeEventListener('pointerup',onUp);
    document.removeEventListener('pointercancel',onUp);
    if(!row) return;
    if(clone){ clone.remove(); clone=null; }
    row.style.opacity=''; row=null; parent=null;
    applyHabitOrderFromDOM();
  }
  document.addEventListener('pointerdown',function(e){
    const h=e.target.closest('.habit-drag-handle'); if(!h) return;
    row=h.closest('.habit-edit-row'); if(!row) return;
    parent=row.parentElement;
    const r=row.getBoundingClientRect();
    offY=e.clientY-r.top;
    clone=row.cloneNode(true);
    clone.classList.add('habit-dragging');
    clone.style.cssText='position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;z-index:9999;pointer-events:none;margin:0';
    document.body.appendChild(clone);
    row.style.opacity='.25';
    try{ if(h.setPointerCapture&&e.pointerId!=null) h.setPointerCapture(e.pointerId); }catch(err){}
    e.preventDefault();
    document.addEventListener('pointermove',onMove,{passive:false});
    document.addEventListener('pointerup',onUp);
    document.addEventListener('pointercancel',onUp);
  });
})();
// Time-of-day greeting + saved profile name (source of truth: profileData.name).

// ── Home weather card ──────────────────────────────────────────────
// Open-Meteo: free, no API key (nothing to hide in a static public repo), CORS-enabled.
// WMO weather codes → controlled Tabler icon/label (https://open-meteo.com/en/docs —
// "WMO Weather interpretation codes"). These are presentation values only; API text is
// never inserted as markup.
// Every class here must EXIST in the pinned Tabler webfont. ti-cloud-sun and ti-cloud-moon do
// not: the font has no sun-behind-cloud or moon-behind-cloud glyph, so "Mainly clear" and
// "Partly cloudy" — between them the most common conditions there are — rendered a zero-width
// nothing beside the temperature and in every hourly column. Partly is an outline cloud and
// overcast a filled one, which keeps them distinguishable where the strip prints no label.
const WEATHER_ICONS={
  sun:'ti-sun',moon:'ti-moon',partly:'ti-cloud',partlyNight:'ti-haze-moon',
  cloud:'ti-cloud-filled',fog:'ti-mist',rain:'ti-cloud-rain',snow:'ti-snowflake',
  storm:'ti-cloud-storm',location:'ti-map-pin',unknown:'ti-help-circle'
};
function weatherIcon(name){
  const cls=WEATHER_ICONS[name]||WEATHER_ICONS.unknown;
  return '<i class="ti '+cls+'" aria-hidden="true"></i>';
}
function weatherSetIcon(el,name){ if(el) el.innerHTML=weatherIcon(name); }
const WEATHER_CODES={
  0:['sun','Clear sky'],1:['partly','Mainly clear'],2:['partly','Partly cloudy'],3:['cloud','Overcast'],
// DAILY TEMP ORIGINAL REGION 0025
  const movement=state.metric===null
    ? 'This month’s change needs a balance recorded before '+fmtDate(monthStart)+'. Your current balance is still saved.'
    : savingsMetricLabel(state)+' '+signedMoney(state.metric)+' · '+savingsMetricDetail(state);
  const rows=state.accounts.map(a=>{
    const hist=(a.history||[]).filter(e=>e&&e.date).sort((x,y)=>x.date<y.date?-1:1);
    const latest=hist[hist.length-1];
    return '<div class="bud-row" style="padding:9px 0">'+
      '<div class="bud-row-left"><div class="bud-row-name">'+_catEscHtml(a.name||'Savers')+'</div>'+
        '<div class="bud-row-budget">'+(latest?'Last balance update '+fmtDate(latest.date):'No dated balance update yet')+'</div></div>'+
      '<strong>'+fmtMoneyExact(parseFloat(a.current)||0)+'</strong></div>';
  }).join('');
  wrap.innerHTML='<details class="acct-records acct-savings-check"'+(expanded?' open':'')+'><summary>Savings balance check</summary>'+
      '<p>'+(check.checked?'Today’s balance check is complete.':check.updated?'Today’s balances are recorded.':'Check against your bank whenever it suits you.')+' Budget allocations and past spending stay unchanged.</p>'+
      '<p>'+escText(movement)+'</p>'+rows+
      '<div class="acct-check-actions"><button type="button" class="stg-btn" onclick="savingsReconcileFocus()">'+(check.updated?'Check again':'Check savings balances')+'</button></div></details>';
}
function renderAccountsPage(){
  renderAccountsHero();
  renderSaversReconcileCard();
  // One card per account
  // Section header carrying the Edit toggle — same .bud-edit-btn / "Edit"→"Done" convention as
  // the Budget tab's Income, Fixed and Variable cards.
  const headEl=document.getElementById('accounts-list-head');
  if(headEl){
    headEl.innerHTML='<div class="acct-list-toolbar"><div class="sec-label acct-list-heading">Your accounts</div>'+
        (accounts.length?'<div class="acct-list-actions">'+
          '<button type="button" class="stg-btn" onclick="acctTransferOpen()">'+cardIcon('repeat')+'Record transfer</button>'+
          (typeof acctFinCheckinOpen==='function'?'<button type="button" class="stg-btn" onclick="acctFinCheckinOpen()">'+cardIcon('check')+'Check balances</button>':'')+'</div>':'')+
        '<div class="acct-list-tools">'+
          (typeof acctFinExport==='function'?'<button type="button" class="stg-btn quiet" aria-label="Export Finance" onclick="acctFinExport()">Export</button>':'')+
          (accounts.length?'<button type="button" class="stg-btn quiet acct-toolbar-edit'+(_acctEditMode?' active':'')+'" onclick="acctToggleEdit()">'+
            (_acctEditMode?'Done':'Edit')+'</button>':'')+'</div></div>';
  }
  const listEl=document.getElementById('accounts-list');
  if(listEl){
    if(!accounts.length){
      listEl.innerHTML='<div class="card" style="text-align:center;color:var(--muted);font-size:13px;padding:24px 16px">No accounts yet. Tap “+ Add account” to add your savings, credit card, or any other balance you want to track.</div>';
    } else {
      listEl.innerHTML=accounts.map((a,acctIndex)=>{
        if(a.archivedAt)return '';
        const isDebt=a.type==='debt';
        const curCol=isDebt?'var(--danger)':'var(--text)';
        let stmt='';
        if(isDebt){
          const dueTxt=acctDueText(a);
          stmt=
            // The TOGGLE is configuration — set once per account, so it lives behind Edit with
            // the other set-once fields. The statement balance, due date and "mark paid" below
            // are not: they're the monthly cycle of actually using the account, and hiding
            // those behind an edit mode would mean toggling into config every statement.
            (_acctEditMode
              ? '<div class="bud-row" style="border-bottom:none;padding-top:6px">'+
                  '<div class="bud-row-left"><div class="bud-row-name" style="font-weight:500;color:var(--muted)">Track statement due date</div></div>'+
                  '<label class="toggle-switch"><input type="checkbox"'+(a.tracksStatement?' checked':'')+' onchange="accountToggleStatement('+escAttr(JSON.stringify(a.id))+',this.checked)"><span class="toggle-slider"></span></label>'+
                '</div>'
              : '')+
// DAILY TEMP ORIGINAL REGION 0026
      name,
      age: obData.age||S.personalInfo.age||null,
      sex: obData.sex||S.personalInfo.sex||'male',
      height: obData.height||S.personalInfo.height||null,
      weight: obData.weight||S.personalInfo.weight||null,
      activity: obData.activity||S.personalInfo.activity||'1.55',
      goal: obData.goal||S.personalInfo.goal||'maintain',
    });
    localStorage.setItem('wt_personalinfo', JSON.stringify(S.personalInfo));
    syncPersonalInfoToFirebase();
  }

  // Weight goal (reuses the daily_weight_goal store + its Firebase sync)
  if(obData.wgTarget!==undefined && isFinite(obData.wgTarget)){
    weightGoal = { target: obData.wgTarget, date: obData.wgDate||null,
      startedAt:getLocalDate(), startWeight:obData.weight||null };
    localStorage.setItem('daily_weight_goal', JSON.stringify(weightGoal));
    syncWeightGoalToFirebase();
  }

  // Starter habits. Gated on the step having been shown: obData.habits is seeded from the
  // existing store when onboarding opens, so writing it back for a user who never saw the
  // screen is a pointless synced write of data they did not choose.
  if(obStepShown('habits') && Array.isArray(obData.habits) && obData.habits.length){
    habitUpdateList(obData.habits.slice());
  }

  obDetachAuthWatch();
  document.getElementById('onboarding-overlay').classList.add('hidden');
  renderHome();
  if(typeof foodCatalogueEnsureStarter==='function')foodCatalogueEnsureStarter();
}
// Walk the flow again without clearing anything. The staged answers start from what is
// already saved, so finishing simply rewrites the same values; the seeding guards in
// finishOnboarding (split, budget categories) are keyed on their store being unset, so an
// account with real data cannot be overwritten by replaying this.
function replayOnboarding(){
  showOnboarding();
  // Pre-fill from the saved profile so Back/Continue show what they already have rather than
  // an empty form pretending to be a new account.
  obData.name = profileData.name || '';
  if(Array.isArray(profileData.focus)) obData.focus = profileData.focus.slice();
  obData.accentMode = accentMode();
  renderObStep();
}
function resetOnboarding(){
  profileData.name='';
  localStorage.setItem('daily_profile', JSON.stringify(profileData));
  showOnboarding();
// DAILY TEMP ORIGINAL REGION 0027
    // Written with the CANONICAL view name, so a bookmarked #kitchen becomes #food/recipes on
    // arrival rather than staying a name the app no longer has.
    const state={dailyView:S.view};
    if(S.view==='log')  state.dailyLogTab=logSubTab;
    if(S.view==='food'){ state.dailyFoodTab=foodState.tab; state.dailyFoodTodayView=foodState.todayView; }
    history.replaceState(state,'',dailyHistoryUrl(S.view,dailyHistorySub(S.view)));
  }catch(e){}
} catch(e) {
  // Cleared in the failure path too — otherwise an init error would leave every later save
  // unstamped, and this device could never win a sync conflict again.
  _bootPhase = false;
  console.error('App init failed:', e);
  const main=document.getElementById('app-main');
  if(main) main.innerHTML='<div style="padding:24px;color:var(--text);font-size:14px;line-height:1.6">'+
    '<div style="font-size:32px;margin-bottom:8px">⚠️</div>'+
    '<div style="font-weight:700;margin-bottom:6px">Something went wrong loading the app</div>'+
    '<div style="color:var(--muted);font-size:13px;margin-bottom:12px">'+(e&&e.message?String(e.message).replace(/</g,'&lt;'):'Unknown error')+'</div>'+
    '<button onclick="try{if(typeof budSaveCurrentWeek===\'function\')budSaveCurrentWeek()}catch(e){};location.reload(true)" style="padding:10px 20px;border:none;border-radius:10px;background:var(--accent);color:#fff;font-size:14px;font-weight:600;cursor:pointer">Reload</button>'+
    '</div>';
}

// Always register the (network-first) service worker so fresh code reaches the
// device even if boot above threw — this is what replaces stale cached code.
if('serviceWorker' in navigator){
  // An untouched Home launch can adopt the new shell immediately. Once the user
  // has interacted, an editor on this or another view may own an unsaved draft.
  // Let the next ordinary navigation apply the update without interrupting it.
  if(navigator.serviceWorker.controller){
    navigator.serviceWorker.addEventListener('controllerchange', function(){
      if(navigator.userActivation?.hasBeenActive===false&&S.view==='home'&&
         typeof dailyUpdatePopupBlocked==='function'&&!dailyUpdatePopupBlocked()){
        location.reload();
      }else{
        showToast('Update ready. Reopen Daily when finished.',5000);
      }
    },{once:true});
  }
  // Relative, not hardcoded to a repo name — an absolute /workout-tracker/ path here
  // broke outright when the repo was renamed to daily-app (404, registration failed
  // silently), which also broke "Add to Home Screen" via manifest.json's start_url
  // pointing at the same dead path.
  navigator.serviceWorker.register('service-worker.js');
}

// Publish the bottom bar measurement. The shell stylesheet owns its clearance and
// the switch to a left rail, including while Safari is between rotation events.
function syncNavPadding(){
  var nav=document.getElementById('bottom-nav');
  if(!nav) return;
  var h=isLandscapePhone()?0:Math.round(nav.getBoundingClientRect().height);
  if(h>0){
    document.documentElement.style.setProperty('--nav-height', h+'px');
  } else {
    document.documentElement.style.removeProperty('--nav-height');
  }
}
window.addEventListener('load', syncNavPadding);
window.addEventListener('resize', syncNavPadding);
window.addEventListener('orientationchange', function(){ setTimeout(syncNavPadding,150); });
setTimeout(syncNavPadding, 0);
// DAILY TEMP ORIGINAL REGION 0028
function jrnDayContextHtml(ds){
  const facts=jrnDayContext(ds);
  if(!facts.length) return '';
  return '<details class="jrn-context" aria-label="That day in Daily">'+
    '<summary class="jrn-context-head"><span>Recorded day context</span><span>'+escText(jrnLongDay(ds))+'</span></summary>'+
    '<div class="jrn-context-chips">'+facts.map(f=>
      '<button class="jrn-context-chip" data-jrn="day-source" data-source="'+f.kind+'" data-date="'+ds+'" aria-label="Open '+escAttr(f.detail)+' source">'+
        '<span class="jrn-context-value">'+escText(f.label)+'</span><span class="jrn-context-detail">'+escText(f.detail)+'</span><span aria-hidden="true">›</span>'+
      '</button>').join('')+'</div>'+
  '</details>';
}
function jrnRenderDayContext(){
  const el=document.getElementById('jrn-ed-context'); if(!el) return;
  const r=jrnEdRec();
  el.innerHTML=r&&r.kind==='entry'?jrnDayContextHtml(r.dateAbout||getLocalDate()):'';
}
function jrnOpenDaySource(kind,ds){
  jrnCloseEditor();
  if(kind==='workout'){
    setView('log'); openWorkoutHistory();
    setTimeout(()=>{ const row=document.querySelector('.session-card[data-session-date="'+ds+'"]'); if(row) row.scrollIntoView({block:'center'}); },40);
    return;
  }
  if(kind==='habits'){
    const names=habitCompletionNames(ds);
    const rows=names.map(name=>'<div class="stats-source-row"><div class="stats-source-top"><span>'+escText(name)+'</span><span>Completed</span></div></div>').join('');
    openStatsEvidence('Habit log · '+fmtDate(ds),'<div class="stats-data-note">This date has a saved habit-log record. The rows show completed habits for the selected day.</div><div class="stats-source-list">'+(rows||'<div class="stats-source-row">No completions are present in the saved record.</div>')+'</div>'+statsSourceActions(['<button onclick="closeStatsEvidence();setView(\'home\')">Open Habits on Home →</button>']));
    return;
  }
  if(kind==='calories'){
    if(ds===getLocalDate()){ openFoodToday(); }
    else { setView('stats'); setStatsTab('nutrition',true); openNutritionEvidence(ds); }
    return;
  }
  if(kind==='weight'){ setView('stats'); setStatsTab('body',true); openWeightEvidence(ds); return; }
  if(kind==='spending'){ openBudgetWeekFromStats(jrnWeekKeyForDate(ds)); }
}

// Current-week reflection is deliberately ephemeral until Write is pressed and meaningful
// content is entered. It summarises only recorded facts, including partial-week coverage.
function jrnWeekReflection(){
  const today=getLocalDate(), monday=weekKey(getMondayOf(0));
  const days=[]; for(let d=localMidnight(monday),end=localMidnight(today);d<=end;d.setDate(d.getDate()+1)) days.push(dateStr(d));
  const facts=[];
  const sessions=(S.sessions||[]).filter(s=>s&&s.date>=monday&&s.date<=today);
  if(sessions.length){
    const trained=new Set(sessions.map(s=>s.date)).size;
    facts.push({label:'Training',value:sessions.length+' session'+(sessions.length===1?'':'s'),detail:trained+' distinct trained day'+(trained===1?'':'s')});
  }
  const hlog=(typeof habitsLog==='object'&&habitsLog)?habitsLog:loadHabitsLog();
  const habitDays=days.filter(d=>Object.prototype.hasOwnProperty.call(hlog||{},d));
// DAILY TEMP ORIGINAL REGION 0029
}

// ── The editor ──
function jrnEdRec(){
  if(!jrnEdId) return null;
  return loadNotes().find(r=>r.id===jrnEdId) || jrnEdPending || null;
}
function jrnEdStatus(txt){
  const el=document.getElementById('jrn-ed-status'); if(!el) return;
  const previous=el.textContent;
  clearTimeout(jrnEdStatusTimer);
  el.textContent=txt==='Saved'?'Saved on this device':txt;
  el.style.opacity='1';
  if(txt==='Copied') jrnEdStatusTimer=setTimeout(()=>jrnEdStatus(previous),1400);
}
function jrnEdSaved(patch){
  const stored=loadNotes().find(r=>r.id===jrnEdId);
  const saved=stored&&Object.keys(patch).every(k=>JSON.stringify(stored[k])===JSON.stringify(patch[k]));
  jrnEdStatus(saved?'Saved':'Couldn’t save on this device');
}

// Loading the editor's FIELDS is separated from PRESENTING it, because the desktop pane has to
// be filled from inside renderJournal() (which is what draws the pane) and cannot re-enter it.
// Returns false if the id no longer resolves.
function jrnLoadEditor(id, kind, date){
  const rec = id ? loadNotes().find(r=>r.id===id&&!r.deletedAt) : null;
  if(id && !rec) return false;
  jrnEdTagsOpen=false; jrnEdRetry=false;
  if(rec){ jrnEdId=rec.id; jrnEdPending=null; }
  else {
    // Not persisted until it has content — this is what stops "open and back out" leaving a
    // blank record behind, which the old editor did on every fullscreen jump. It is also what
    // makes the desktop "always open today" default safe: merely LOOKING at Journal builds
    // this object in memory and writes nothing.
    const fresh=jrnNewRecord(kind==='note'?'note':'entry');
    if(fresh.kind==='entry') fresh.dateAbout=date||getLocalDate();
    else if(date){ fresh.dateType='reminder'; fresh.dueDate=date; }
    jrnEdId=fresh.id; jrnEdPending=fresh;
  }
  const r=jrnEdRec();
  const ed=document.getElementById('jrn-editor'); if(!ed) return false;
  const t=document.getElementById('jrn-ed-title'), b=document.getElementById('jrn-ed-body');
  const isEntry=r.kind==='entry';
  // The kind word ("Entry") told you nothing you could not see; the DATE is what a reader of
  // an open entry actually needs, and it is the heading in the desktop pane's own layout.
  // "How was today?" is the prompt, so it belongs on the writing surface rather than on a
  // small card in the list column.
  t.placeholder='Add a title';
  const prompt=document.getElementById('jrn-body-label');
  if(prompt) prompt.textContent=isEntry?'How was today?':'Details';
  b.placeholder=isEntry?'Write about your day…':'Details';
  t.defaultValue=t.value=String(r.title||'');
  b.defaultValue=b.value=String(r.body||'');
  const del=document.getElementById('jrn-ed-del');
  if(del) del.style.display = rec ? '' : 'none';
  jrnEdRenderFoot();
  jrnRenderDayContext();
  jrnEdStatus(rec?'Saved':'Not saved yet');
  return true;
}
function jrnOpenEditor(id, kind, date){
  if(jrnEdFlush()===false)return;
  const existed = !!(id && loadNotes().find(r=>r.id===id&&!r.deletedAt));
  if(!jrnLoadEditor(id, kind, date)) return;
  if(typeof jrnPlannerEditorOpen==='function')jrnPlannerEditorOpen();
  const ed=document.getElementById('jrn-editor');
  if(ed){ed._jrnOpenToken=(ed._jrnOpenToken||0)+1;ed.style.transform='';}
  if(jrnIsDesktop()){
    jrnSelId=jrnEdId;
    renderJournal();
  } else if(ed){
    ed.classList.remove('inline');
    ed.classList.add('open');
    jrnEdSyncViewport();
  }
  // A new entry goes straight to the body: the title is optional and asking for one first is
  // how a nightly habit dies.
  const isEntry=(jrnEdRec()||{}).kind==='entry';
  setTimeout(()=>{
    const bb=document.getElementById('jrn-ed-body');
    const tt=document.getElementById('jrn-ed-title');
    if(!existed && isEntry && bb) bb.focus();
    else if(!existed && !isEntry && tt) tt.focus();
  }, 60);
}
// Desktop opens editor-first: today's entry if there is one, otherwise a ready-to-write
// surface for today. Nothing is stored until the first meaningful edit (see jrnEdWrite and
// jrnEdPatch), so arriving on the screen never leaves a blank entry behind.
// Runs BEFORE the pane is drawn, and deliberately never calls renderJournal itself.
function jrnEnsureDesktopSelection(){
  if(!jrnIsDesktop()) return;
  if(jrnEdId && !jrnSelId) jrnSelId=jrnEdId;
  if(jrnSelId){
    const live = loadNotes().find(r=>r.id===jrnSelId&&!r.deletedAt)
      || ((jrnEdPending && jrnEdPending.id===jrnSelId) ? jrnEdPending : null);
    if(live && jrnEdId===jrnSelId) return;      // an open editor is never reloaded under the user
    if(live){ if(jrnLoadEditor(jrnSelId)) return; }
  }
  const today=getLocalDate();
  const mine=jrnEntries().filter(r=>jrnEntryDay(r)===today)
    .sort((a,b)=>(Number(b.createdAt)||0)-(Number(a.createdAt)||0));
  if(jrnLoadEditor(mine.length?mine[0].id:null, 'entry')) jrnSelId=jrnEdId;
}
function jrnEdRenderFoot(){
  const foot=document.getElementById('jrn-ed-foot'); if(!foot) return;
  const r=jrnEdRec(); if(!r){ foot.innerHTML=''; return; }
  const today=getLocalDate();
  document.getElementById('jrn-ed-kind').textContent=r.kind==='entry'?jrnLongDay(r.dateAbout||today):'Note';
  let h='';
  if(r.kind==='entry'){
    const about=r.dateAbout||today;
    const y=localMidnight(today); y.setDate(y.getDate()-1);
    const yStr=dateStr(y);
    h+='<div class="jrn-ed-row">'+
      '<span class="jrn-ed-lbl">Date</span>'+
      '<button class="jrn-pill'+(about===today?' on':'')+'" data-jrn="ed-date" data-date="'+today+'">Today</button>'+
      '<button class="jrn-pill'+(about===yStr?' on':'')+'" data-jrn="ed-date" data-date="'+yStr+'">Yesterday</button>'+
      '<input type="date" class="jrn-ed-date" id="jrn-ed-about" value="'+escAttr(about)+'" max="'+today+'" aria-label="Date this entry is about">'+
    '</div>';
    h+='<div class="jrn-ed-row">'+
      '<span class="jrn-ed-lbl">Mood</span>'+
      JRN_MOODS.map(m=>'<button class="jrn-pill'+(r.mood===m.v?' on':'')+'" data-jrn="ed-mood" data-mood="'+m.v+'" aria-pressed="'+(r.mood===m.v?'true':'false')+'">'+m.label+'</button>').join('')+
      (r.mood?'<button class="jrn-ed-more" data-jrn="ed-mood" data-mood="0">Clear</button>':'')+
    '</div>';
    const tags=(Array.isArray(r.tags)?r.tags:[]).filter(t=>t!=='work'&&t!=='personal');
    if(jrnEdTagsOpen||tags.length){
      h+='<div class="jrn-ed-row">'+
        '<span class="jrn-ed-lbl">Tags</span>'+
        tags.map(t=>'<button class="jrn-pill on" data-jrn="ed-untag" data-tag="'+escAttr(t)+'" aria-label="Remove tag '+escAttr(t)+'">'+escText(t)+' ×</button>').join('')+
        '<input class="jrn-tag-in" id="jrn-ed-tag" placeholder="Add a tag, then Enter" aria-label="Add a tag" autocomplete="off">'+
      '</div>';
    } else {
// DAILY TEMP ORIGINAL REGION 0030
  jrnRenderDayContext();
}
// Metadata is a discrete action, so it writes immediately; only typing is debounced.
// On a record that has never been stored the patch normally stays in memory — but picking a
// mood or adding a tag IS the user saying something about the day, and losing it because they
// hadn't typed a sentence yet would be a silent data loss. Those promote the pending record
// into storage; the ones that only describe an empty shell (which day it is about, whether it
// is a reminder) do not, or the desktop's default-to-today editor would save a blank entry
// the moment anything touched its date.
function jrnEdPatch(patch){
  if(!jrnEdId) return;
  const stored=loadNotes().find(r=>r.id===jrnEdId);
  if(stored){ jrnPut(Object.assign({}, stored, patch)); jrnEdSaved(patch); }
  else {
    jrnEdPending=jrnNormalise(Object.assign({}, jrnEdPending||{}, patch));
    const meaningful=Object.keys(patch).some(k=>JRN_MEANINGFUL_KEYS.indexOf(k)>=0);
    // A tags patch that empties the list is a removal, not a statement — don't let it be the
    // thing that creates the record.
    const hasSubstance = jrnEdPending.mood
      || (Array.isArray(jrnEdPending.tags) && jrnEdPending.tags.filter(t=>t!=='work'&&t!=='personal').length)
      || jrnEdPending.pinned
      || String(jrnEdPending.title||'').trim()
      || String(jrnEdPending.body||'').trim();
    if(meaningful && hasSubstance){
      jrnEdStoreDraft(jrnEdPending);
    }
  }
  jrnEdRenderFoot();
  jrnRefreshLists();
}
function jrnEdStoreDraft(record){
  const saved=jrnPut(record);
  jrnEdRetry=!saved;
  if(!saved){
    if(jrnEdPending)jrnEdPending=record;
    jrnEdStatus('Couldn’t save on this device');
    return false;
  }
  jrnEdPending=null;
  const del=document.getElementById('jrn-ed-del'); if(del)del.style.display='';
  jrnEdStatus('Saved');
  return true;
}
function jrnEdWrite(){
  clearTimeout(jrnEdTimer); jrnEdTimer=null;
  if(!jrnEdId) return;
  const t=document.getElementById('jrn-ed-title'), b=document.getElementById('jrn-ed-body');
  if(!t||!b) return;
  const stored=loadNotes().find(r=>r.id===jrnEdId);
  const patch={};
  if(t.value.trim()!==t.defaultValue.trim())patch.title=t.value.trim();
  if(b.value!==b.defaultValue)patch.body=b.value;
  if(!Object.keys(patch).length&&!jrnEdRetry)return;
  const record=stored?{...stored,...patch}:{...jrnEdPending,title:t.value.trim(),body:b.value};
  if(!record.id||(!stored&&!record.title.trim()&&!record.body.trim()&&!record.mood&&!record.pinned&&
    !record.tags.some(tag=>tag!=='work'&&tag!=='personal'))){
    jrnEdRetry=false;
    return;
  }
  if(!jrnEdStoreDraft(record))return false;
  // Reflect a concurrent edit to the untouched field without resetting the caret
  // or the undo history of the field the user is currently typing in.
  if(!('title' in patch)&&t.value!==record.title)t.value=record.title;
  if(!('body' in patch)&&b.value!==record.body)b.value=record.body;
  t.defaultValue=t.value; b.defaultValue=b.value;
  jrnRefreshLists();
}
function jrnEdQueue(){ clearTimeout(jrnEdTimer); jrnEdTimer=setTimeout(jrnEdWrite, 600); }
// iOS suspends a backgrounded PWA without warning, so a debounce is not a promise.
function jrnEdFlush(){ if(jrnEdTimer||jrnEdRetry)return jrnEdWrite(); }
function jrnCloseEditor(){
  if(jrnEdFlush()===false)return;
  const ed=document.getElementById('jrn-editor');
  if(ed){ ed.classList.remove('open','inline'); ed.style.top=''; ed.style.height=''; ed.style.bottom=''; }
  jrnDetachEditor();
  jrnEdId=null; jrnEdPending=null; jrnSelId=null;
  jrnListsDirty=false;
  if(typeof jrnPlannerEditorClosed==='function')jrnPlannerEditorClosed();
  renderJournal();
  if(typeof renderHomeNotesBubble==='function') renderHomeNotesBubble();
}
function jrnEdDelete(){
  const r=jrnEdRec(); if(!r) return;
  if(!loadNotes().find(x=>x.id===r.id)){ jrnCloseEditor(); return; }   // never persisted
  const label=String(r.title||'').trim();
  const what=r.kind==='entry'?'entry':'note';
  if(!confirm('Move '+(label?'“'+label+'”':'this '+what)+' to Trash?\n\nYou can restore it for 30 days.')) return;
  jrnDelete(r.id);
  jrnCloseEditor();
}
function jrnEdCopy(){
  const t=document.getElementById('jrn-ed-title'), b=document.getElementById('jrn-ed-body');
  const text=((t&&t.value.trim())?t.value.trim()+'\n\n':'')+((b&&b.value)||'');
  const done=()=>jrnEdStatus('Copied');
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done,()=>{}); return; }
// DAILY TEMP ORIGINAL REGION 0031
  if(changed||force){
    const main=document.getElementById('app-main');
    if(main) main.scrollTop=0;
  }
}
// One entry point for "open Log on this section", used by the sidebar, the hamburger, the
// Settings row and every old open*() function. Idempotent about the view switch.
function logGoto(tab){
  if(S.view!=='log'){
    setView('log',null,{logTab:tab});
    return;
  }
  setLogTab(tab, true);
}
function logOpenSession(){
  logTodayView='session';
  setLogTab('today',true);
}
function logBackToOverview(){
  logTodayView='overview';
  setLogTab('today');
}
function logContinueSavedWorkout(){
  const b=logTodayBrief();
  if(b.state!=='saved' || !logCanContinueSaved(b.session)) return;
  if(!S.workoutBase){
    logRememberSavedWorkout(b.session);
    S.sessionNote=b.session.note||'';
    const field=document.getElementById('session-note');
    if(field) field.value=S.sessionNote;
  }
  logOpenSession();
}

// ── The canonical training state ────────────────────────────────
// ONE reader, and every training surface goes through it: Log › Today's hero, Log › Today's
// plan card and Home's session hero. It exists because three different sources were being
// combined incorrectly:
//   · suggestDay() answers "which rotation day is NEXT", and it ADVANCES the moment a session
//     is saved (it reads the last session's dayNum).
//   · S.dayIdx answers "which day is loaded in the logger", and saveSession() does NOT move it.
//   · a session saved today is a third fact again.
// So the old overview could say "Session saved", print the name of the NEXT rotation day, and
// open a third thing when pressed — and browsing to another day in the logger left S.dayIdx
// disagreeing with whatever the overview advertised.
//
// PURE. It reads S.sessions, S.setData, S.checked, S.sessionStart, S.sessionAdds and the split
// config, and writes nothing: no store, no seeding, no migration, and no in-place sort of
// S.sessions. Run it as often as you like.
//
// A meaningful draft is a running session timer, a completed check, an entered weight or rep
// value, a session-only exercise added by hand, or a typed session note. Merely opening the
// logger — which initialises one blank working row per exercise — is NOT a workout in progress,
// which is the distinction the old `done>0` test could not make.
function logDraftIsMeaningful(){
  if(typeof S==='undefined'||!S) return false;
  if(S.workoutBase && !logDraftTouchedSinceSave()) return false;
  if(S.sessionStart) return true;
  if(S.checked&&S.checked.size>0) return true;
  if(Array.isArray(S.sessionAdds)&&S.sessionAdds.length) return true;
  if(String(S.sessionNote||'').trim()) return true;
  const d=S.setData||{};
  return Object.keys(d).some(k=>(d[k]||[]).some(s=>s&&(
    s.done===true ||
    String(s.weight==null?'':s.weight).trim()!=='' ||
    String(s.reps==null?'':s.reps).trim()!=='' )));
}
// Has the loaded draft changed since its last save? Older draft envelopes have
// no saved-session identity, so their existing same-day marker remains readable.
// It has to be asked, because saveSession() deliberately leaves the entered sets on screen in
// S.setData so a partial workout can be carried on — which meant the sets that PRODUCED
// today's record still read as a meaningful draft, and the overview said "In progress" the
// instant you pressed Save. Those sets are not unsaved; they are what was saved.
// A read, never a write: the reader stays pure.
function logDraftTouchedSinceSave(){
  if(S.workoutBase) return !!(S.workoutEdited || S.sessionStart ||
    String(S.sessionNote||'').trim()!==(S.workoutBase.note||''));
  if(String(S.sessionNote||'').trim() || S.sessionStart ||
     (Array.isArray(S.sessionAdds)&&S.sessionAdds.length)) return true;
  try{
    const raw=localStorage.getItem('wt_setdata');
    if(!raw) return false;
    const o=JSON.parse(raw);
    return !!(o && o.date===getLocalDate());
  }catch(e){ return false; }
}
// Eligibility only, not the draft tie-break: compare the retained data in saveSession's
// representation. A day match alone could reopen blank or unrelated rows after a reload.
function logCanContinueSaved(s){
  if(!s || s.date!==getLocalDate() || s.completed!==false ||
     typeof S==='undefined' || !S || s.dayNum!==S.dayIdx+1) return false;
  if(S.workoutBase && String(S.workoutBase.id)!==String(s.id)) return false;
  try{
    const t=type(S.dayIdx), data=S.setData||{};
    if(t.name!==s.sessionType || !t.exercises.length ||
       !Array.isArray(s.exercises) || !s.exercises.length) return false;
    // renderLog seeds missing rows. Only offer a logger it can open without doing that;
    // orphan rows (e.g. session-only additions cleared on save) must not be reconstructed.
    if(t.exercises.some(ex=>!Array.isArray(data[ex.name]) || !data[ex.name].length)) return false;
    // A restored split may arrive after blank placeholder rows were seeded.
    // Only orphan rows with actual draft input block continuation.
    const displayed=new Set(t.exercises.map(ex=>ex.name));
    if(Object.entries(data).some(([name,rows])=>!displayed.has(name) &&
      (!Array.isArray(rows) || rows.some(row=>row && (row.done || row.weight || row.reps))))) return false;
    const names=t.exercises.map(ex=>dn(ex.name));
    if(new Set(names).size!==names.length) return false;
    const sets=rows=>rows.map(row=>({weight:parseFloat(row.weight)||0,
      reps:parseInt(row.reps)||0, type:row.type==='warmup'?'warmup':'working'}))
      .filter(row=>row.reps>0);
    const retained=t.exercises.map((ex,i)=>({name:names[i],sets:sets(data[ex.name])}))
      .filter(ex=>ex.sets.length);
    const saved=s.exercises.map(ex=>({name:ex.name,sets:sets(ex.sets)}));
    return retained.length>0 && JSON.stringify(retained)===JSON.stringify(saved);
  }catch(e){ return false; }
}
// The latest session saved TODAY, and how many there are. Walks backwards over the existing
// array rather than sorting it — S.sessions is the canonical order and this reader must not
// touch it. Later records win, which is what "the latest" means for same-day pushes.
function logSavedToday(){
  const today=getLocalDate();
  const list=(typeof S!=='undefined'&&S&&Array.isArray(S.sessions))?S.sessions:[];
  let latest=null, count=0;
  for(let i=0;i<list.length;i++){
    const s=list[i];
    if(s&&s.date===today){ latest=s; count++; }
  }
  return {latest, count};
}
// The most recent session of a given type, for the "last performed" line. Read-only.
function logLastOfType(name, excludeId){
  const list=(typeof S!=='undefined'&&S&&Array.isArray(S.sessions))?S.sessions:[];
  for(let i=list.length-1;i>=0;i--){
    const s=list[i];
    if(s&&s.sessionType===name&&(!excludeId||String(s.id)!==String(excludeId))) return s;
  }
  return null;
}
// Working sets recorded in one saved session — a fact from the record, not a recomputation.
function logSessionSetCount(s){
  return ((s&&s.exercises)||[]).reduce((n,ex)=>
    n+(ex.sets||[]).filter(statsIsWorkingSet).length,0);
}
function logTodayBrief(){
  const dayOf=i=>{ try{ return type(i); }catch(e){ return null; } };
  const saved=logSavedToday();
  const draft=logDraftIsMeaningful();
  const suggested=suggestDay();

  // A meaningful draft OUTRANKS a session already saved today: the user is mid-workout and
  // that is what the hero has to offer to continue. Its day is S.dayIdx, never suggestDay(),
  // because the draft is loaded against the day the logger actually holds.
  // "Already saved today" is the one case that needs the second question: the sets that
  // produced that record are still loaded, so the draft only wins when it has MOVED since
  // (see logDraftTouchedSinceSave). Without a saved session there is nothing to outrank.
  if(draft && (!saved.latest || logDraftTouchedSinceSave())){
    const idx=S.dayIdx, t=dayOf(idx), exs=(t&&t.exercises)||[];
    if(!exs.length) return {state:'empty', dayIdx:idx, dayName:(t&&t.name)||'Training', exCount:0};
    return {state:'inprogress', dayIdx:idx, dayName:t.name, exCount:exs.length,
            exercises:exs, doneCount:S.checked?S.checked.size:0,
            elapsedMs:S.sessionStart?(Date.now()-S.sessionStart):0,
            savedCount:saved.count};
  }

  // Saved today with no newer draft: the hero describes the SAVED RECORD — its own
  // sessionType, its own figures, its own completion flag — and never the rotation that
// DAILY TEMP ORIGINAL REGION 0032
            // historical evidence, so editing or replacing the program silently rewrote an old
            // partial workout's displayed progress. A partial save states what it recorded and
            // nothing more; only `completed` may claim the session was finished.
            setCount:logSessionSetCount(s),
            duration:s.duration||0, effort:s.effort||'',
            savedCount:saved.count,
            nextIdx, nextName:(nt&&nt.name)||'Training', nextExCount:nextExs.length};
  }

  // Ready: nothing saved today and nothing meaningful in the logger. The next rotation day is
  // what the hero advertises, and pressing it must load exactly that day.
  const t=dayOf(suggested), exs=(t&&t.exercises)||[];
  if(!exs.length) return {state:'empty', dayIdx:suggested, dayName:(t&&t.name)||'Training', exCount:0};
  const last=logLastOfType(t.name);
  return {state:'ready', dayIdx:suggested, dayName:t.name, exCount:exs.length, exercises:exs,
          lastDate:last?last.date:'', savedCount:saved.count};
}

// Prepare the ADVERTISED day and show the logger. Deliberately NOT selectDay(): that one
// resets the rest timer, dismisses the post-save prompt and calls saveSetData() over whatever
// is loaded — it means "discard the current workout and switch days", which is the wrong verb
// for "open the session the overview just described". Here the day is initialised ONLY when
// there is nothing meaningful to lose, so a draft can never be erased by pressing Continue.
function logOpenPlannedDay(idx){
  if(typeof idx==='number' && idx>=0 && (S.dayIdx!==idx || (S.workoutBase && S.workoutBase.date!==getLocalDate())) && !logDraftIsMeaningful()){
    logEditMode=false; activeExIdx=-1; exCollapsed.clear();
    initDay(idx);
    saveSetData();                 // so a reload restores the day that was actually opened
    if(typeof rtUpdateSessionLabels==='function') rtUpdateSessionLabels();
  }
  logOpenSession();
}

// ── Today: overview vs the set logger ───────────────────────────
function renderLogToday(){
  const ov=document.getElementById('log-overview'), se=document.getElementById('log-session');
  const showSession = logTodayView==='session';
  if(ov) ov.classList.toggle('hidden', showSession);
  if(se) se.classList.toggle('hidden', !showSession);
  if(showSession) renderLog(false);
  else renderLogOverview();
}

// Which saved program, if any, matches the split currently driving the Log. Reuses the
// fingerprint Plans already compares with, so "training now" means the same thing in both.
function logActiveProgram(){
  try{
    const data=loadPlans();
    const matches=(data.plans||[]).filter(p=>planAppliedState(p)==='active');
// DAILY TEMP ORIGINAL REGION 0033
}
function logSplitSheetClose(){
  const ov=document.getElementById('log-split-sheet'); if(ov) ov.classList.add('hidden');
  logSplitPendingSwitch=null;
  if(logSplitSheetFocus&&logSplitSheetFocus.isConnected) logSplitSheetFocus.focus({preventScroll:true});
  logSplitSheetFocus=null;
}
function logSplitDialogKeydown(event,preview){
  if(event.key==='Escape'){ event.preventDefault(); preview?logCloseSplitPreview():logSplitSheetClose(); return; }
  if(event.key!=='Tab') return;
  const el=document.getElementById(preview?'view-split-preview':'log-split-sheet-box');
  const controls=Array.from(el.querySelectorAll('button,input,textarea,select,[tabindex="0"]')).filter(x=>!x.disabled&&x.getClientRects().length);
  const first=controls[0], last=controls[controls.length-1];
  if(event.shiftKey&&document.activeElement===first){ event.preventDefault(); last.focus(); }
  else if(!event.shiftKey&&document.activeElement===last){ event.preventDefault(); first.focus(); }
}
function logSplitMenu(id){
  const p=logProgramList().find(x=>x.id===id); if(!p) return;
  logProgSel=id;
  logSplitSheetOpen(p.name||'Split actions',
    [['Rename','plansRename'],['Duplicate','plansDuplicate'],['Export','plansExportPlan'],
      ...(planIsProgram(p)?[['Update saved copy','plansUpdateFromCurrent']]:[]),['Delete','plansDelete']]
      .map(([label,fn])=>'<button type="button" class="lg-btn'+(label==='Delete'?' danger':'')+'" onclick="'+logSplitAction(fn,id)+'">'+label+'</button>').join(''));
}
function logConfirmSplitChange(callback, destination='splits'){
  if(!logDraftIsMeaningful() || (logSavedToday().latest&&!logDraftTouchedSinceSave())){ callback(); return; }
  logSplitSheetOpen('Keep your current workout?',
    '<p class="lg-help">You have an unsaved workout. Switching '+destination+' will discard its sets, checks, note and timers. Saved workouts stay in history.</p>'+
    '<button type="button" class="lg-btn primary" onclick="logCancelSplitSwitch()">Keep current workout</button>'+
    '<button type="button" class="lg-btn danger" onclick="logDiscardAndSwitch()">Discard workout and switch</button>');
  logSplitPendingSwitch=callback;
}
function logCancelSplitSwitch(){ logSplitSheetClose(); }
function logDiscardAndSwitch(){
  const apply=logSplitPendingSwitch;
  logSplitSheetClose();
  if(apply) apply();
}
function logResetWorkoutForSplit(){
  logEditMode=false; activeExIdx=-1; exCollapsed.clear();
  initDay(Math.max(0,Math.min(S.dayIdx,scheduleLen()-1)));
  clearSetData(); rtResetAll(); dismissPostSaveWeight(); rtUpdateSessionLabels();
}
function plansRefreshViews(){
  if(S.view==='plans') renderPlans();
  if(S.view==='log'&&logSubTab==='program') renderLogProgram();
  if(S.view==='log'&&logSubTab==='today'&&logTodayView==='overview') renderLogOverview();
  const preview=document.getElementById('view-split-preview');
  if(preview&&preview.style.display!=='none'&&logSplitPreviewId) renderLogSplitPreview();
}

// ── Programs ───────────────────────────────────────────────────────
// The Log holds exactly ONE training split (splitCfg). A program is a saved snapshot of that
// split, so Plans can hold many and swap between them — the one job the Log genuinely cannot
// do, and the reason this tab was previously an island: nothing outside it ever read a plan,
// and plansNew() built a seven-day shell with no UI anywhere to put exercises in it.
function planSnapshotSplit(){
  const c=splitCfg();
  return JSON.parse(JSON.stringify({types:c.types||[],schedule:c.schedule||[]}));
}
// Compared as normalised JSON so "is this the program I'm running?" survives key order and
// can also tell you the split has been edited since it was saved.
function planCfgFingerprint(cfg){
  if(!cfg||!Array.isArray(cfg.types)) return '';
  return JSON.stringify({
    types:cfg.types.map(t=>({name:t.name||'',exercises:(t.exercises||[]).map(e=>[
      e.name||'',parseInt(e.sets)||1,String(e.reps??''),e.unit||'',String(e.weight??''),
      String(e.rest??''),e.note||'',e.detail||'',e.priority||'',!!e.allowNegative
    ])})),
    schedule:cfg.schedule||[]
  });
}
function planIsProgram(p){ return p&&p.kind==='split'&&p.cfg&&Array.isArray(p.cfg.types); }
function planIsWorkoutSaved(p){
  return !!(p&&p.type!=='html'&&(planIsProgram(p)||Array.isArray(p.exercises)||(p.days&&typeof p.days==='object')));
}
function planAppliedState(p){
  if(!planIsProgram(p)) return 'n/a';
  return planCfgFingerprint(p.cfg)===planCfgFingerprint(splitCfg())?'active':'inactive';
}
function plansNewId(data){
  const base='plan_'+Date.now(); let id=base;
  for(let n=1;(data.plans||[]).some(p=>p.id===id);n++) id=base+'_'+n;
  return id;
}
function plansSaveNewSplit(name,cfg){
  name=String(name||'').trim();
  const clean=sanitizeSplit(JSON.parse(JSON.stringify(cfg)));
  if(!name||!clean){ alert('Add a split name and at least one training day.'); return null; }
  const data=loadPlans(), id=plansNewId(data);
  data.plans.push({id,name,kind:'split',description:'',cfg:clean,createdAt:Date.now()});
  savePlans(data); logProgSel=id; plansRefreshViews();
  showToast('Saved “'+name+'” to Your splits');
