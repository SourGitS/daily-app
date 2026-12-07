// Exercise the phone logger against intercepted synthetic account data.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {plannerFixture,fixtureURL}=require('./planner-browser-fixture.cjs');

async function verify(browser,engine){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
    timezoneId:'Australia/Sydney',reducedMotion:'reduce',serviceWorkers:'block'});
  try{
    await plannerFixture()(context);
    const page=await context.newPage(),errors=[];
    page.setDefaultTimeout(8000);
    page.on('pageerror',e=>errors.push(e.message));
    await page.clock.setFixedTime(new Date('2026-12-03T01:00:00Z'));
    const ready=async()=>{
      await page.waitForFunction(()=>typeof _cloudWorkoutReady!=='undefined'&&_cloudWorkoutReady&&!_bootPhase);
      await page.evaluate(()=>{obDismiss();dailyUpdateDismiss();logGoto('today');});
    };
    await page.goto(fixtureURL+'?preview&training&switch=workout-return-'+engine+'#log');
    await ready();
    await page.getByRole('button',{name:'Open workout',exact:true}).click();
    const first=page.locator('#ec0'),note=page.locator('#session-note'),save=page.locator('#save-btn');
    const baseline=await page.evaluate(()=>load().length);
    await first.locator('.set-kg').first().fill('60');
    await first.locator('.set-reps').first().fill('8');
    await note.fill('Comeback workout');
    await page.getByRole('button',{name:'Go to suggested training day'}).click();
    assert.equal(await note.inputValue(),'Comeback workout');
    assert.equal(await first.locator('.set-reps').first().inputValue(),'8');
    await page.getByRole('button',{name:'Next day',exact:true}).click();
    await page.getByRole('button',{name:'Keep current workout',exact:true}).click();
    assert.equal(await note.inputValue(),'Comeback workout');
    await page.reload();await ready();
    await page.getByRole('button',{name:'Continue workout',exact:false}).click();
    assert.equal(await note.inputValue(),'Comeback workout');
    assert.equal(await first.locator('.set-reps').first().inputValue(),'8');
    await first.getByRole('button',{name:'Add set'}).click();
    assert.equal(await first.locator('.set-kg').nth(1).inputValue(),'60');
    await page.evaluate(()=>{
      const write=localStorage.setItem;
      localStorage.setItem=(key,value)=>{
        if(key==='wt_sessions'){localStorage.setItem=write;throw new Error('Synthetic storage failure');}
        write(key,value);
      };
    });
    await save.click();
    assert.deepEqual(await page.evaluate(()=>[S.sessions.length,load().length]),[baseline,baseline]);
    await save.click();
    const record=await page.evaluate(()=>load().find(s=>s.note==='Comeback workout'));
    assert.equal(record.exercises[0].sets.length,1);
    assert.equal(record.exercises[0].sets[0].reps,8);
    await page.evaluate(()=>logBackToOverview());
    const postSave=await page.evaluate(()=>({state:logTodayBrief().state,mayContinue:logCanContinueSaved(logSavedToday().latest),
      saved:logSavedToday().latest?.id,base:S.workoutBase,day:S.dayIdx,keys:Object.keys(S.setData),names:type(S.dayIdx).exercises.map(ex=>ex.name)}));
    assert.equal(postSave.mayContinue,true,JSON.stringify(postSave));
    await page.getByRole('button',{name:'Continue saved workout',exact:false}).click();
    await first.locator('.set-reps').nth(1).fill('6');await note.focus();
    await page.reload();await ready();
    await page.getByRole('button',{name:'Continue workout',exact:false}).click();
    await save.click();
    const saved=await page.evaluate(()=>load().filter(s=>s.date===getLocalDate()));
    assert.equal(saved.length,1);
    assert.equal(saved[0].id,record.id);
    assert.equal(saved[0].exercises[0].sets.length,2);
    assert.equal(saved[0].note,'Comeback workout');

    await page.clock.setFixedTime(new Date('2026-12-17T01:00:00Z'));
    await page.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'));logBackToOverview();});
    assert.deepEqual(await page.evaluate(()=>[logTodayBrief().state,logTodayBrief().dayName]),['ready','Lower body']);
    await page.getByRole('button',{name:'Open workout',exact:true}).click();
    assert.equal(await first.locator('.set-kg').first().inputValue(),'');

    // Apply a plan with the same names and schedule but a different prescription.
    await page.evaluate(()=>{
      const cfg=planSnapshotSplit();cfg.types[0].exercises[0].sets=1;
      const id=plansImportText(JSON.stringify({name:'Lighter split',kind:'split',cfg}));
      logProgSelect(id);
    });
    await page.getByRole('button',{name:'Use this split',exact:true}).click();
    assert.equal(await page.evaluate(()=>splitCfg().types[0].exercises[0].sets),1);

    await page.evaluate(()=>{
      logCloseSplitPreview();
      const id=plansImportText(JSON.stringify({name:'Short routine',kind:'split',
        cfg:{types:[{id:'daily',name:'One exercise',exercises:[{name:'Plank',sets:1,unit:'secs'}]}],schedule:[0]}}));
      plansApply(id);logGoto('today');logOpenPlannedDay(0);
      window.workoutMotionObserved=[];
      new MutationObserver(rows=>{
        for(const row of rows){
          if(row.type==='attributes' && /check-btn-ripple|set-row-sweep|ex-card-done-glow/.test(row.target.className)) workoutMotionObserved.push(row.target.className);
          for(const node of row.addedNodes) if(node.nodeType===1 && node.classList.contains('celebrate-ring')) workoutMotionObserved.push('ring');
        }
      }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
    });
    await first.locator('.set-reps').first().fill('30');
    await first.locator('.set-check').first().click();
    assert.equal(await first.locator('.set-check.done').count(),1,JSON.stringify(await page.evaluate(()=>({
      day:type(S.dayIdx).name,sets:S.setData,checks:[...S.checked],errors:document.getElementById('toast')?.textContent
    }))));
    assert.deepEqual(await page.evaluate(()=>workoutMotionObserved),[]);
    await save.click();
    assert.equal(await page.evaluate(()=>load().find(s=>s.date===getLocalDate()).exercises[0].sets[0].reps),30);
    assert.deepEqual(errors,[]);
    console.log('PASS '+engine+' workout drafts, day navigation, retry, partial continuation, date rollover, split prescription and reduced motion');
  }finally{await context.close();}
}
(async()=>{for(const [name,engine,options] of [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}]]){
  const browser=await engine.launch(options);try{await verify(browser,name);}finally{await browser.close();}
}})().catch(error=>{console.error(error);process.exitCode=1;});
