const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {plannerFixture,fixtureURL}=require('./planner-browser-fixture.cjs');

async function check(engine,options){
  const browser=await engine.launch(options);
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Australia/Sydney'});
    await plannerFixture()(context);
    const page=await context.newPage();
    await page.goto(fixtureURL+'?preview&fresh#home');
    await page.waitForFunction(()=>typeof _cloudWorkoutReady!=='undefined'&&_cloudWorkoutReady&&!_bootPhase);
    await page.evaluate(()=>{obDismiss();dailyUpdateDismiss();setView('settings');});
    const search=page.locator('#stg-search-input');
    await search.fill('apps');
    await page.evaluate(()=>db.ref('users/fixture/budgetData/2026-09-07').set({notes:'From laptop',updatedAt:200}));
    await page.waitForFunction(()=>budgetData['2026-09-07']?.notes==='From laptop');
    assert.equal(await search.inputValue(),'apps');
    assert.ok(await search.evaluate(el=>el===document.activeElement));

    await page.evaluate(()=>{
      setView('home');
      const input=document.createElement('input');
      input.id='fixture-home-edit';
      document.getElementById('home-content').append(input);
      input.focus();
    });
    await page.evaluate(async()=>{
      const ref=db.ref('users/fixture/budgetData/2026-09-07');
      await ref.set({notes:'First edit',updatedAt:201});
      await ref.set({notes:'Latest edit',updatedAt:202});
    });
    assert.equal(await page.evaluate(()=>budgetData['2026-09-07'].notes),'From laptop');
    await page.locator('#fixture-home-edit').blur();
    await page.waitForFunction(()=>budgetData['2026-09-07']?.notes==='Latest edit');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('daily_budget'))['2026-09-07'].notes),'Latest edit');
    console.log('PASS '+engine.name()+' budget snapshots, editing focus and latest deferred update');
  }finally{await browser.close();}
}
(async()=>{
  await check(chromium,{channel:'chrome'});
  await check(webkit,{});
})().catch(error=>{console.error(error);process.exitCode=1;});
