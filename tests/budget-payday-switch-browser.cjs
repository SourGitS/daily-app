const assert = require('node:assert/strict');
const {chromium, webkit} = require('playwright');
const {plannerFixture, fixtureURL} = require('./planner-browser-fixture.cjs');

async function exerciseSwitch(browser, name) {
  const context = await browser.newContext({
    viewport: {width:390, height:844}, isMobile:true, hasTouch:true,
    timezoneId:'Australia/Sydney', reducedMotion:'reduce', serviceWorkers:'block'
  });
  try {
    await plannerFixture()(context);
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(8000);
    page.on('pageerror', e => errors.push(e.message));
    const openBudget = async () => {
      await page.waitForFunction(() => typeof _cloudWorkoutReady !== 'undefined' && _cloudWorkoutReady && !_bootPhase && !_syncApplying);
      await page.evaluate(() => { obDismiss(); dailyUpdateDismiss(); setView('budget'); setBudgetView('week'); });
    };
    await page.clock.setFixedTime(new Date('2026-12-07T01:00:00Z'));
    await page.goto(fixtureURL+'?preview&week-preview&switch=payday-switch-'+name+'#budget');
    await openBudget();
    await page.evaluate(() => {
      budgetData['2026-11-30'] = {inc_salary:'500', notes:'Last weekly plan', var_goal:200, sav_amount:'35'};
      budSaveData('2026-11-30');
      ledgerData.push(...[['old-pay','2026-12-02',500],['first-pay','2026-12-08',1200],['second-pay','2026-12-17',50]]
        .map(([id,date,amount])=>({id, date, amount, kind:'income', streamId:'salary', note:id, manual:true})));
      txnData.push(...[['old-food','2026-12-04',15],['first-food','2026-12-09',23],['second-food','2026-12-21',31]]
        .map(([id,date,amount])=>({id, date, amount, catId:'food', merchant:id})));
      if (!saveLedger() || !saveTxns()) throw Error('Could not seed fixture');
      renderBudgetTab();
    });
    const sources = () => page.evaluate(() => ({
      previousWeek:budgetData['2026-11-30'],
      income:ledgerData.map(({id,date,amount,kind})=>({id,date,amount,kind})).sort((a,b)=>a.id.localeCompare(b.id)),
      expenses:txnData.map(({id,date,amount,catId})=>({id,date,amount,catId})).sort((a,b)=>a.id.localeCompare(b.id))
    }));
    const original = await sources();
    const form = page.locator('#bp-form'), preview = form.locator('#bp-transition-preview');
    const settings = page.locator('#budget-period-view .bud-edit-btn').first();
    const dates = page.locator('#week-label-sub'), heading = page.locator('#week-label-main');
    const prev = page.locator('#budget-week-view button[onclick="changeWeek(-1)"]:visible').last();
    const next = page.locator('#week-next-btn');
    const choose = async () => {
      await settings.click();
      await form.locator('[name=source]').selectOption('');
      await form.locator('[name=frequency]').selectOption('fortnightly');
      await form.locator('[name=anchor]').fill('2026-12-08');
      await form.locator('[name=anchor]').blur();
      assert.match(await form.locator('#bp-anchor-caption').innerText(),/Tuesday.*8 December 2026/i);
    };
    const save = async () => {
      await form.getByRole('button',{name:'Save budget dates'}).click();
      await form.waitFor({state:'hidden'});
    };

    // A switch after the current week ends needs an 8-day bridge to the next fortnight.
    await choose();
    assert.match(await preview.innerText(),/8 days/);
    await save();
    assert.match(await page.locator('#budget-period-view').innerText(),/Schedule changes.*14 Dec/i);
    await page.reload(); await openBudget();
    await settings.click();
    await form.getByRole('button',{name:'Cancel scheduled change'}).click();
    await form.waitFor({state:'hidden'});
    assert.deepEqual(await sources(),original);

    // Starting today leaves just Monday as the alignment period. Tuesday is the first full payday cycle.
    await choose();
    await form.locator('[name=transitionMode][value=now]').check();
    assert.match(await preview.innerText(),/first budget is 1 day/i);
    await save();
    assert.match(await heading.innerText(),/^1-day budget$/i);
    await prev.click();
    assert.match(await dates.innerText(),/30 Nov.*6 Dec/i);
    assert.equal(await page.locator('#week-notes').inputValue(),'Last weekly plan');
    await next.click();
    await next.click();
    assert.match(await heading.innerText(),/^Fortnightly budget$/i);
    assert.match(await dates.innerText(),/Tue.*8 Dec.*Mon.*21 Dec/i);
    await next.click();
    assert.match(await dates.innerText(),/Tue.*22 Dec.*Mon.*4 Jan/i);
    await prev.click();
    assert.deepEqual(await sources(),original);

    await page.clock.setFixedTime(new Date('2026-12-21T01:00:00Z'));
    await page.reload(); await openBudget();
    assert.match(await dates.innerText(),/Tue.*8 Dec.*Mon.*21 Dec/i);
    assert.deepEqual(await page.evaluate(() => {
      const m=budPeriodMoney(budPeriodViewed());
      return [m.income,m.spent,m.rows.filter(x=>x.kind==='income').length,m.purchases.length];
    }),[1250,54,2,2]);
    assert.equal(await page.locator('#bud-money-income [data-entry-id]').count(),2);
    assert.match(await page.locator('#bud-hero-spent').innerText(),/54/);
    const recent = page.locator('#prev-weeks-section button');
    if (!await recent.isVisible()) await page.locator('#bud-tools-card .bud-toggle').click();
    assert.match(await recent.innerText(),/30 Nov.*6 Dec/i);
    await recent.click();
    assert.equal(await page.evaluate(() => budLegacyOpen),true);
    assert.equal(await page.locator('#week-notes').inputValue(),'Last weekly plan');
    await page.getByRole('button',{name:'Return to budget period'}).click();
    assert.match(await dates.innerText(),/Tue.*8 Dec.*Mon.*21 Dec/i);
    const notes = page.locator('#week-notes');
    if (!await notes.isVisible()) await page.locator('#bud-closeout-card .bud-toggle').click();
    const legacyBeforeEdit = await page.evaluate(() => structuredClone(budgetData));
    await notes.fill('Reviewed the full fortnight');
    await page.locator('#save-week-btn').click();
    await page.reload(); await openBudget();
    assert.equal(await notes.inputValue(),'Reviewed the full fortnight');
    assert.deepEqual(await page.evaluate(() => budgetData),legacyBeforeEdit);
    assert.equal(await page.evaluate(() => budCyclesLoad().periods['2026-12-08_2026-12-21'].finished),true);
    assert.deepEqual(await sources(),original);
    assert.deepEqual(errors,[]);
    console.log('PASS '+name+' Sydney payday switch, prior weekly plan, pending cancellation, alignment day, fortnight navigation, transactions and restart');
  } finally { await context.close(); }
}

(async () => {
  for (const [name,engine,options] of [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}]]) {
    const browser = await engine.launch(options);
    try { await exerciseSwitch(browser,name); } finally { await browser.close(); }
  }
})().catch(error => {console.error(error); process.exitCode=1;});
