// Real inputs and sample Firebase records, entirely inside an intercepted browser origin.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {plannerFixture,fixtureURL}=require('./planner-browser-fixture.cjs');

async function checkSearch(page,input,resultSelector){
  await input.fill('');
  await input.pressSequentially('chicken');
  assert.equal(await input.inputValue(),'chicken');
  assert.ok(await input.evaluate(el=>el===document.activeElement));
  assert.ok(await page.locator(resultSelector).count()>0);
  await input.fill('no such food');
  assert.equal(await page.locator(resultSelector).count(),0);
  // IME input and cursor edits must keep the same native input alive.
  assert.ok(await input.evaluate(el=>{
    el.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));
    el.value='rice';el.setSelectionRange(2,2);
    el.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));
    el.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:'rice'}));
    return el.isConnected&&document.activeElement===el&&el.selectionStart===2;
  }));
  assert.ok(await page.locator(resultSelector).count()>0);
}

async function check(browser){
  const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Australia/Sydney',reducedMotion:'reduce',serviceWorkers:'block'});
  try{
    await plannerFixture()(context);
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(8000);
    await page.clock.setFixedTime(new Date('2026-12-03T02:00:00Z'));
    await page.goto(fixtureURL+'?preview&ui=journal#home');
    await page.waitForFunction(()=>typeof _cloudWorkoutReady!=='undefined'&&_cloudWorkoutReady&&!_bootPhase);
    await page.evaluate(()=>{obDismiss();dailyUpdateDismiss();foodCatalogueState.seenThisSession=true;});
    await page.locator('[data-shared-add]:visible').first().click();
    await page.locator('[data-add-kind="food"]').click();
    await checkSearch(page,page.getByPlaceholder('Search foods and recipes'),'#nut-sheet-results .nut-food-row');
    await page.locator('#nutrition-food-overlay').getByRole('button',{name:'Close',exact:true}).click();
    await page.locator('#nutrition-main').getByRole('button',{name:/Food library/}).click();
    await checkSearch(page,page.getByPlaceholder('Search common foods, My Foods and recipes'),'#nut-library-results .nut-food-row');

    await page.evaluate(()=>setView('notes'));
    await page.locator('.jp-day[data-date="2026-12-01"]').click();
    await page.locator('[data-jp="write"]').click();
    const editor=page.locator('#jrn-editor'),title=editor.locator('#jrn-ed-title'),body=editor.locator('#jrn-ed-body');
    const day=await page.evaluate(()=>jrnLongDay('2026-12-01'));
    assert.equal(await editor.locator('#jrn-ed-kind').textContent(),day);
    assert.equal(await editor.locator('#jrn-ed-about').inputValue(),'2026-12-01');
    const id=await page.evaluate(()=>jrnEdId);
    await page.evaluate(()=>{
      const write=localStorage.setItem;
      localStorage.setItem=(key,value)=>{
        if(key==='wt_notes'){localStorage.setItem=write;throw new Error('Synthetic full device');}
        return write(key,value);
      };
    });
    await body.fill('First sentence.');
    await page.waitForFunction(()=>document.getElementById('jrn-ed-status').textContent.includes('save on this device'));
    assert.equal(await page.evaluate(async id=>(await jrnRef().child(id).once('value')).exists(),id),false);
    await body.fill('First sentence. Second sentence.');
    await page.waitForFunction(()=>document.getElementById('jrn-ed-status').textContent==='Saved on this device');
    const saved=await page.evaluate(id=>loadNotes().find(r=>r.id===id),id);
    assert.deepEqual([saved.kind,saved.dateAbout,saved.body],['entry','2026-12-01','First sentence. Second sentence.']);
    await page.evaluate(async id=>{
      const before=loadNotes().find(r=>r.id===id),at=before.updatedAt+1;
      await jrnRef().child(id).set({...before,title:'Title from desktop',updatedAt:at,textUpdatedAt:{...before.textUpdatedAt,title:at}});
    },id);
    await page.waitForFunction(id=>loadNotes().find(r=>r.id===id)?.title==='Title from desktop',id);
    assert.equal(await title.inputValue(),'','the original text field stayed mounted across the remote edit');
    await body.fill('Body from phone');
    await page.waitForFunction(id=>loadNotes().find(r=>r.id===id)?.body==='Body from phone',id);
    const updated=await page.evaluate(async id=>(await jrnRef().child(id).once('value')).val(),id);
    assert.equal(updated.body,'Body from phone');assert.equal(updated.title,'Title from desktop');
    assert.equal(await title.inputValue(),updated.title);
    await editor.locator('[data-jrn="ed-date"][data-date="2026-12-02"]').click();
    assert.equal(await editor.locator('#jrn-ed-kind').textContent(),await page.evaluate(()=>jrnLongDay('2026-12-02')));
    await editor.locator('[data-back="jrnCloseEditor"]').click();
    await page.clock.setFixedTime(new Date('2026-12-03T02:05:00Z'));
    await page.locator('.jp-day[data-date="2026-12-01"]').click();
    await page.locator('[data-jp="write"]').click();
    const moodOnly=await page.evaluate(()=>jrnEdId);
    await page.evaluate(()=>{
      const write=localStorage.setItem;
      localStorage.setItem=(key,value)=>{
        if(key==='wt_notes'&&window.simulateFullDisk)throw new Error('Synthetic full device');
        return write(key,value);
      };
      window.simulateFullDisk=true;
    });
    await editor.locator('[data-jrn="ed-mood"][data-mood="4"]').click();
    await editor.locator('[data-back="jrnCloseEditor"]').click();
    assert.ok(await editor.isVisible(),'a failed close keeps the pending mood and date in reach');
    assert.equal(await page.evaluate(id=>loadNotes().some(r=>r.id===id),moodOnly),false);
    await page.evaluate(()=>{window.simulateFullDisk=false;});
    await editor.locator('[data-back="jrnCloseEditor"]').click();
    await page.waitForFunction(()=>!document.getElementById('jrn-editor').classList.contains('open'));
    const retried=await page.evaluate(id=>loadNotes().find(r=>r.id===id),moodOnly);
    assert.deepEqual([retried.kind,retried.dateAbout,retried.mood],['entry','2026-12-01',4]);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
}
(async()=>{
  for(const [name,type,options] of [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}]]){
    const browser=await type.launch(options);
    try{await check(browser);console.log('PASS '+name+' Food search, journal draft retry, cross-device edit and backdated heading');}
    finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
