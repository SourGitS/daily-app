'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {plannerFixture,fixtureURL}=require('./planner-browser-fixture.cjs');
(async()=>{
  for(const [name,engine,launch] of [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}]]){
    const browser=await engine.launch(launch);
    try{
      const ctx=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Australia/Sydney',reducedMotion:'reduce'});
      await plannerFixture()(ctx);
      const page=await ctx.newPage(),errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.clock.setFixedTime(new Date('2026-12-02T12:58:00Z'));
      await page.goto(fixtureURL+'?preview&fresh&switch=habit-records-'+name+'#home');
      await page.waitForFunction(()=>typeof _cloudWorkoutReady!=='undefined'&&_cloudWorkoutReady&&!_bootPhase);
      await page.evaluate(()=>{obDismiss();dailyUpdateDismiss();setView('home');renderHome();});
      const first=page.locator('.cat-habits [data-cat-habit]').first();
      const early=await page.evaluate(()=>{
        _cloudWorkoutReady=false;
        try{document.querySelector('.cat-habits input').click();return localStorage.getItem(HABIT_RECORDS_KEY);}
        finally{_cloudWorkoutReady=true;}
      });
      assert.equal(early,null);assert.equal(await first.isChecked(),false);
      await first.focus();await first.press('Space');
      assert.equal(await first.isChecked(),true);
      assert.equal(await first.evaluate(e=>e===document.activeElement),true,'Space keeps focus on the checked habit');
      const day=await first.getAttribute('data-habit-date');
      const id=await first.getAttribute('data-habit-id');
      await page.clock.setFixedTime(new Date('2026-12-02T13:03:00Z'));
      // Even a tap racing the resume callback cannot apply yesterday's control to today.
      await first.click();
      assert.equal(await first.isChecked(),false);
      assert.equal(await page.evaluate(()=>habitsLog[getLocalDate()]),undefined);
      assert.notEqual(await first.getAttribute('data-habit-date'),day);
      await first.check();
      await page.clock.setFixedTime(new Date('2026-12-03T13:03:00Z'));
      await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
      assert.equal(await first.isChecked(),false);
      assert.equal(await first.getAttribute('data-habit-id'),id);
      const failed=await page.evaluate(()=>{
        const normal=localStorage.setItem;
        localStorage.setItem=(k,v)=>{if(k===HABIT_RECORDS_KEY)throw Error('synthetic quota');normal(k,v);};
        try{
          document.querySelector('.cat-habits input').click();
          return {done:document.querySelector('.cat-habits input').checked,record:habitsLog[getLocalDate()]};
        }finally{localStorage.setItem=normal;}
      });
      assert.equal(failed.done,false);assert.equal(failed.record,undefined);
      const literal=await page.evaluate(()=>{
        habitUpdateList([...habitsData,'Plan <em>study</em>']);
        const template=document.createElement('template');template.innerHTML=buildTodayHabitsList();
        return {text:template.content.textContent,em:template.content.querySelectorAll('em').length};
      });
      assert.ok(literal.text.includes('Plan <em>study</em>'));assert.equal(literal.em,0);
      await page.reload();
      await page.waitForFunction(()=>typeof _cloudWorkoutReady!=='undefined'&&_cloudWorkoutReady&&!_bootPhase);
      assert.ok((await page.evaluate(()=>habitsData)).includes('Plan <em>study</em>'));
      await page.evaluate(()=>localStorage.setItem(HABIT_RECORDS_KEY,'invalid sample'));
      await page.reload();
      await page.waitForFunction(()=>typeof _cloudWorkoutReady!=='undefined'&&_cloudWorkoutReady&&!_bootPhase);
      await page.evaluate(()=>{setView('home');renderHome();});
      await first.click();
      assert.equal(await page.evaluate(()=>localStorage.getItem(HABIT_RECORDS_KEY)),'invalid sample');
      assert.deepEqual(errors,[]);
      console.log('PASS '+name+' habit focus, overnight tap and resume, quota failure, literal label and reload');
    }finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
