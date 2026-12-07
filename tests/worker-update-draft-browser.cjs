const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {plannerFixture,fixtureURL}=require('./planner-browser-fixture.cjs');

(async()=>{
  for(const [engine,type,options] of [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}]]){
    const browser=await type.launch(options);
    try{
      const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Australia/Sydney',reducedMotion:'reduce'});
      await plannerFixture()(context);
      const page=await context.newPage();
      await page.goto(fixtureURL+'?preview&fresh&worker-update#home');
      await page.waitForFunction(()=>typeof _cloudWorkoutReady!=='undefined'&&_cloudWorkoutReady&&!_bootPhase);
      await page.evaluate(()=>{obDismiss();dailyUpdateDismiss();});
      await page.locator('[data-shared-add]:visible').first().click();
      await page.locator('[data-add-kind="expense"]').click();
      await page.locator('#txn-amount').fill('12.34');
      await page.locator('#txn-merchant').fill('Update draft sample');
      await page.evaluate(()=>navigator.serviceWorker.dispatchEvent(new Event('controllerchange')));
      await page.getByText('Update ready. Reopen Daily when finished.').waitFor();
      assert.equal(await page.locator('#txn-amount').inputValue(),'12.34');
      assert.equal(await page.locator('#txn-merchant').inputValue(),'Update draft sample');
      await page.locator('#txn-save-btn').click();
      await page.locator('#txn-modal').waitFor({state:'hidden'});
      const purchases=await page.evaluate(()=>loadTxns().filter(row=>row.merchant==='Update draft sample').map(row=>row.amount));
      assert.deepEqual(purchases,[12.34]);
      console.log('PASS '+engine+' update allows an in-progress expense to save once');
    }finally{await browser.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
