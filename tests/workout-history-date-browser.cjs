// Exercise date corrections through the phone History card with the synthetic cloud fixture.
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
    page.on('pageerror',error=>errors.push(error.message));
    await page.clock.setFixedTime(new Date('2026-12-08T01:00:00Z'));
    await page.goto(fixtureURL+'?preview&training&week-preview&switch=date-edit-'+engine+'#log');
    const ready=async()=>{
      await page.waitForFunction(()=>typeof _cloudWorkoutReady!=='undefined'&&_cloudWorkoutReady&&!_bootPhase);
      await page.evaluate(()=>{obDismiss();dailyUpdateDismiss();logGoto('history');});
    };
    await ready();
    const dialog=page.getByRole('dialog',{name:'Edit workout date'});
    const date=dialog.getByLabel('Workout date'),save=dialog.getByRole('button',{name:'Save date'});
    const edit=async id=>{
      const card=page.locator('#history-list .session-card[data-session-key="'+id+'"]');
      if(!(await card.evaluate(el=>el.open)))await card.locator('summary').click();
      await card.getByRole('button',{name:'Edit workout date'}).click();
    };
    const read=id=>page.evaluate(id=>load().find(r=>String(r.id)===id),id);
    const original=await read('upper'),sibling=await read('lower');
    await edit('upper');
    assert.equal(await date.inputValue(),original.date);
    // Test submit-time validation as well as the native picker's maximum.
    assert.equal(await date.getAttribute('max'),'2026-12-08');
    await date.evaluate(input=>{input.value='2026-12-09';input.form.onsubmit(new Event('submit',{cancelable:true}));});
    assert.match(await dialog.getByRole('alert').innerText(),/earlier date/);
    await date.fill('2026-12-08');await dialog.getByRole('button',{name:'Cancel'}).click();
    assert.deepEqual(await read('upper'),original);
    await edit('upper');
    await date.fill('2026-12-06');
    // Concurrent effort/notes changes survive a date-only edit, including a failed first attempt.
    await page.evaluate(async()=>{
      const ref=dbRef.child('upper'),record=(await ref.once('value')).val();
      await ref.set({...record,note:'A later note',effort:'hard',updatedAt:Date.now()});
    });
    await page.waitForFunction(()=>load().find(r=>r.id==='upper').note==='A later note');
    await page.evaluate(()=>{
      const write=localStorage.setItem;
      localStorage.setItem=(key,value)=>{
        if(key==='wt_sessions'){localStorage.setItem=write;throw Error('Synthetic quota');}
        write(key,value);
      };
    });
    await save.click();
    assert.match(await dialog.getByRole('alert').innerText(),/could not save/i);
    assert.equal((await read('upper')).date,original.date);
    await save.click();
    await page.waitForFunction(()=>S.sessions.find(s=>s.id==='upper').date==='2026-12-06');
    const moved=await read('upper');
    assert.deepEqual({...moved,date:original.date,updatedAt:undefined,deletedAt:undefined},
      {...original,note:'A later note',effort:'hard',updatedAt:undefined,deletedAt:undefined});
    assert.deepEqual(await read('lower'),sibling);
    assert.equal(await page.locator('#history-list [data-session-date="2026-12-06"]').count(),2);
    await edit('upper');await date.fill('2026-12-07');await save.click();
    assert.deepEqual(await page.evaluate(()=>[suggestDay(),logPreviousExercise('Lat pulldown').date,
      homeTrainingDays(S.sessions,getLocalDate()).find(d=>d.date==='2026-12-07').count]),[1,'2026-12-07',1]);
    await edit('upper');await date.fill('2026-12-04');
    await page.evaluate(async()=>{
      const ref=dbRef.child('upper'),record=(await ref.once('value')).val();
      await ref.set({...record,date:'2026-12-05',updatedAt:record.updatedAt+1});
    });
    await page.waitForFunction(()=>load().find(r=>r.id==='upper').date==='2026-12-05');
    await save.click();assert.match(await dialog.getByRole('alert').innerText(),/changed elsewhere/);
    await dialog.getByRole('button',{name:'Cancel'}).click();
    await page.reload();await ready();assert.equal((await read('upper')).date,'2026-12-05');

    // A pending effort click in a tab with yesterday's snapshot patches the current disk row.
    await page.evaluate(()=>{
      S.sessions=S.sessions.map(row=>row.id==='upper'?{...row,date:'2026-12-01'}:row);
      setSessionEffort('upper','easy');
    });
    assert.equal((await read('upper')).date,'2026-12-05');
    assert.equal((await read('upper')).effort,'easy');

    // Save today's partial, continue it, then move it while it has pending set changes.
    await page.evaluate(()=>{logGoto('today');logOpenPlannedDay(0);});
    const first=page.locator('#ec0');
    await first.locator('.set-reps').first().fill('8');await page.locator('#session-note').fill('Partial');
    await page.locator('#save-btn').click();
    const id=await page.evaluate(()=>logSavedToday().latest.id);
    await first.locator('.set-reps').first().fill('12');await page.locator('#session-note').focus();
    await page.evaluate(()=>logGoto('history'));
    await edit(id);await date.fill('2026-12-07');await save.click();
    assert.deepEqual(await page.evaluate(()=>[S.workoutBase.date,logDraftIsMeaningful()]),['2026-12-07',true]);
    await page.reload();await ready();
    assert.deepEqual(await page.evaluate(()=>[S.workoutBase.date,logDraftIsMeaningful()]),['2026-12-07',true]);
    await page.evaluate(()=>logOpenSession());
    await page.locator('#save-btn').click();
    const partial=await read(id);
    assert.equal(partial.date,'2026-12-07');assert.equal(partial.exercises[0].sets[0].reps,12);
    assert.equal(await page.evaluate(()=>load().filter(s=>s.note==='Partial').length),1);
    // A date correction received while its clean saved rows are visible resets both UI and state.
    await page.evaluate(async id=>{
      const ref=dbRef.child(id),latest=(await ref.once('value')).val();
      await ref.set({...latest,date:'2026-12-06',updatedAt:latest.updatedAt+1});
    },id);
    await page.waitForFunction(()=>S.workoutBase===null);
    assert.equal(await first.locator('.set-reps').first().inputValue(),'');
    assert.equal(await page.locator('#session-note').inputValue(),'');
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
}
(async()=>{
  for(const [type,options] of [[chromium,{channel:'chrome'}],[webkit,{}]]){
    const browser=await type.launch(options);
    try{await verify(browser,type.name());console.log('Passed workout history date edits with '+type.name());}
    finally{await browser.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
