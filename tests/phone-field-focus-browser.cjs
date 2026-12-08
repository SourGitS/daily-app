const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {plannerFixture,fixtureURL}=require('./planner-browser-fixture.cjs');

async function check(browser, width) {
  const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,
    timezoneId:'Australia/Sydney',reducedMotion:'reduce',serviceWorkers:'block'});
  try {
    await plannerFixture()(context);
    const page=await context.newPage();
    await page.goto(fixtureURL+'?preview&training');
    await page.waitForFunction(()=>_cloudWorkoutReady && !_bootPhase);
    await page.evaluate(()=>{obDismiss();dailyUpdateDismiss();foodCatalogueState.seenThisSession=true;});
    const geometry=()=>page.evaluate(()=>{
      const main=document.getElementById('app-main'),panel=document.getElementById('view-'+S.view);
      main.scrollLeft=35;
      return {width:innerWidth,delta:Math.round(panel.getBoundingClientRect().left-main.getBoundingClientRect().left),
        shellScroll:main.scrollLeft,outer:document.documentElement.scrollWidth,
        meta:document.querySelector('meta[name=viewport]').content};
    });
    const checkPanel=async()=>{
      const result=await geometry();
      assert.equal(result.width,width);
      assert.equal(result.delta,0);
      assert.equal(result.shellScroll,0);
      assert.ok(result.outer<=width);
      assert.doesNotMatch(result.meta,/maximum-scale|user-scalable\s*=\s*no/i);
    };
    for(const view of ['home','budget','log','food','notes']){
      await page.evaluate(id=>setView(id),view);
      await checkPanel();
    }

    await page.evaluate(()=>logGoto('exercises'));
    const search=page.locator('#lib-search');
    await search.fill('press');
    assert.equal(await search.inputValue(),'press');
    await checkPanel();
    // A visible field needs no delayed vertical recentering.
    const focusMovement=await search.evaluate(async el=>{
      const list=el.closest('.swipe-panel');
      el.blur();
      list.scrollTop=0;
      const before=list.scrollTop;
      el.focus({preventScroll:true});
      await new Promise(resolve=>setTimeout(resolve,400));
      return list.scrollTop-before;
    });
    assert.equal(focusMovement,0);
    await search.blur();

    await page.evaluate(()=>{setView('budget');budPeriodSetup();});
    const form=page.locator('#bp-form');
    const source=form.locator('[name=source]');
    await source.selectOption('');
    const frequency=form.locator('select[name=frequency]');
    const reveals=await form.evaluate(async f=>{
      const calls=[], reveal=safeScrollIntoView;
      safeScrollIntoView=(el,options)=>{
        if(f.contains(el)) calls.push([el.name,options.block]);
        return reveal(el,options);
      };
      try{
        f.elements.source.focus();
        f.elements.frequency.focus();
        await new Promise(resolve=>setTimeout(resolve,450));
      } finally { safeScrollIntoView=reveal; }
      return calls;
    });
    assert.ok(reveals.length>0);
    assert.ok(reveals.every(([name,mode])=>name==='frequency' && mode==='nearest'),JSON.stringify(reveals));
    assert.ok(await frequency.evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=16));
    await frequency.selectOption('fortnightly');
    await checkPanel();
    await form.getByRole('button',{name:'Cancel',exact:true}).click();

    await page.evaluate(()=>{
      setView('log');
      logEditWorkoutDate(String(S.sessions[0].id));
    });
    const date=page.locator('#history-date-dialog input[type=date]');
    await date.focus();
    assert.ok(await date.evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=16));
    await checkPanel();
    await page.locator('#history-date-dialog').getByRole('button',{name:'Cancel',exact:true}).click();

    await page.evaluate(()=>{setView('budget');openTxnModal();});
    const amount=page.locator('#txn-amount');
    assert.ok(await amount.evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=26));
    await amount.fill('5.60');
    assert.equal(await amount.inputValue(),'5.60');
    await checkPanel();
    const pinch=await page.evaluate(()=>{
      const vv=window.visualViewport,modal=document.getElementById('txn-modal');
      const bounds=()=>[modal.style.width,modal.style.left,modal.style.top,modal.style.height];
      const before=bounds();
      const zoom={scale:2,width:innerWidth/2,height:innerHeight/2,offsetLeft:40,offsetTop:40};
      for(const [key,value] of Object.entries(zoom)) Object.defineProperty(vv,key,{configurable:true,value});
      vv.dispatchEvent(new Event('resize'));
      const during=bounds();
      for(const key of Object.keys(zoom))delete vv[key];
      vv.dispatchEvent(new Event('resize'));
      return {before,during};
    });
    assert.deepEqual(pinch.during,pinch.before);
  } finally { await context.close(); }
}

(async()=>{
  for(const [name,engine,opts] of [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}]]){
    const browser=await engine.launch(opts);
    try { for(const width of [320,390,486]) await check(browser,width); }
    finally { await browser.close(); }
    console.log(name+' passed phone tabs, focus, native selects and dates, and expense entry at 320/390/486px.');
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
