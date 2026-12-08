const assert = require('node:assert/strict');
const {chromium, webkit} = require('playwright');
const {plannerFixture, fixtureURL} = require('./planner-browser-fixture.cjs');

async function checkPriceChange(engine, options) {
  const browser = await engine.launch(options);
  try {
    const context = await browser.newContext({
      viewport: {width:390, height:844}, timezoneId:'Australia/Sydney',
      isMobile:true, hasTouch:true, reducedMotion:'reduce', serviceWorkers:'block'
    });
    await plannerFixture()(context);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(8000);
    const openBudget = async () => {
      await page.waitForFunction(() => typeof _cloudWorkoutReady !== 'undefined' && _cloudWorkoutReady && !_bootPhase && !_syncApplying);
      await page.evaluate(() => { obDismiss(); dailyUpdateDismiss(); setView('budget'); setBudgetView('week'); });
    };
    await page.clock.setFixedTime(new Date('2026-12-10T01:00:00Z'));
    await page.goto(fixtureURL+'?preview&week-preview&switch=recurring-price#budget');
    await openBudget();
    await page.evaluate(() => {
      saveFixCats([{id:'chatgpt',name:'ChatGPT',chargeType:'subscription',amount:155,cycle:'monthly',budget:35.77}]);
      const periods = {};
      for (const [start,end,finished] of [['2026-11-24','2026-12-07',true],['2026-12-08','2026-12-21',false]]) {
        periods[start+'_'+end] = {start,end,opening:500,finished,fundingConfirmed:true,reserves:{chatgpt:71.54}};
      }
      budCyclesSave({config:{frequency:'fortnightly',anchor:'2026-12-08'},periods});
      for (const wk of ['2026-11-30','2026-12-07']) {
        budgetData[wk] = {wk,fixRates:{chatgpt:35.77}};
        budSaveData(wk);
      }
      ledgerData.push({id:'old-payment',kind:'bill_payment',date:'2026-12-01',amount:155,fixCatId:'chatgpt',note:'December subscription',manual:true});
      if (!saveLedger()) throw Error('Could not save the synthetic bill payment');
      renderBudgetTab();
    });
    const originalHistory = () => page.evaluate(() => ({
      plan:budCyclesLoad().periods['2026-11-24_2026-12-07'],
      payment:ledgerData.find(row => row.id === 'old-payment')
    }));
    const original = await originalHistory();
    const fixed = page.locator('#bud-fixed-card');
    const row = fixed.locator('.bud-cat-row').filter({hasText:'ChatGPT'}).locator('.bud-fixed-snapshot');
    const header = fixed.locator('#bud-fixed-allowance');
    assert.equal(await row.textContent(),'$71.54');
    assert.equal(await header.textContent(),'$71.54');
    const manage = fixed.getByRole('button',{name:'Manage recurring bills'});
    if (!await manage.isVisible()) await fixed.locator(':scope > .bud-toggle').click();
    await manage.click();
    const editor = page.locator('#view-budget-editor');
    const charge = editor.locator('[data-cat-key="fix:chatgpt"]');
    await charge.locator('summary').click();
    const billed = charge.getByLabel('Billed amount');
    await billed.fill('30');
    await billed.blur();
    assert.match(await charge.locator('summary').innerText(),/\$6\.92\/week/);
    assert.match(await charge.locator('.bud-edit-pricehist').innerText(),/\$155.*\$30/);
    await editor.getByRole('button',{name:'Done'}).click();

    const verifyCurrent = async () => {
      assert.match(await page.locator('#week-label-sub').textContent(),/8 Dec.*21 Dec/);
      assert.equal(await row.textContent(),'$13.84');
      assert.equal(await header.textContent(),'$13.84');
      assert.equal(await page.locator('#bud-hero-avail').textContent(),'$486.16');
      assert.deepEqual(await originalHistory(), original);
    };
    await verifyCurrent();
    await page.reload();
    await openBudget();
    await verifyCurrent();
    const tools = page.locator('#bud-tools-card');
    const settings = tools.getByRole('button',{name:'Budget settings',exact:true});
    if (!await settings.isVisible()) await tools.locator(':scope > .bud-toggle').click();
    await settings.click();
    const form = page.locator('#bp-form');
    await form.locator('[type=submit]').click();
    await form.waitFor({state:'hidden'});
    await verifyCurrent();
    const previous = page.locator('#budget-week-view button[onclick="changeWeek(-1)"]:visible').last();
    await previous.click();
    assert.match(await page.locator('#week-label-sub').textContent(),/24 Nov.*7 Dec/);
    assert.equal(await row.textContent(),'$71.54');
    assert.match(await fixed.locator('[data-entry-id="old-payment"]').textContent(),/\$155/);
    await page.locator('#week-next-btn').click();
    await verifyCurrent();
    await page.getByRole('button',{name:'Weekly history',exact:true}).click();
    assert.match(await page.locator('#week-label-sub').textContent(),/7 Dec.*13 Dec/);
    const weeklyRow = fixed.locator('.bud-recur-item').filter({hasText:'ChatGPT'});
    assert.equal(await weeklyRow.locator('.bud-recur-amt').textContent(),'$6.92/wk');
    assert.match(await weeklyRow.locator('.bud-recur-note').textContent(),/\$30\.00 \/ monthly/);
    assert.equal(await header.textContent(),'$6.92');
    await previous.click();
    assert.match(await page.locator('#week-label-sub').textContent(),/30 Nov.*6 Dec/);
    assert.equal(await weeklyRow.locator('.bud-recur-amt').textContent(),'$35.77/wk');
    assert.match(await weeklyRow.locator('.bud-recur-note').textContent(),/\$155\.00 \/ monthly/);
    assert.equal(await header.textContent(),'$35.77');
    assert.deepEqual(errors,[]);
    console.log('PASS '+engine.name()+' weekly and fortnightly allowances reflect subscription edit and reload, with previous allowances and payment preserved');
  } finally { await browser.close(); }
}

(async () => {
  await checkPriceChange(chromium,{channel:'chrome'});
  await checkPriceChange(webkit,{});
})().catch(error => { console.error(error); process.exitCode=1; });
