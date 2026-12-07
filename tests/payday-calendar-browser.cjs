const assert = require('node:assert/strict');
const {chromium, webkit} = require('playwright');
const {plannerFixture, fixtureURL} = require('./planner-browser-fixture.cjs');

async function check(browser) {
  const context = await browser.newContext({
    viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true,
    timezoneId: 'Australia/Sydney', serviceWorkers: 'block'
  });
  try {
    await plannerFixture()(context);
    const page = await context.newPage();
    // Shortly after midnight in Sydney, while the UTC date is still Sunday.
    await page.clock.setFixedTime(new Date('2026-12-06T13:30:00Z'));
    await page.goto(fixtureURL + '?preview&period#budget');
    await page.waitForFunction(() => typeof _cloudWorkoutReady !== 'undefined' && _cloudWorkoutReady && !_bootPhase && !_syncApplying);
    await page.evaluate(() => {
      obDismiss(); dailyUpdateDismiss();
      const store = budCyclesLoad();
      store.config = {frequency: 'weekly', anchor: '2026-10-08'};
      budCyclesSave(store);
      budPeriodSetup();
    });
    const dialog = page.locator('#bud-period-dialog');
    assert.deepEqual(await page.evaluate(() =>
      ['monthly','semimonthly','custom'].map(frequency =>
        budSchedulePickerDate('2026-01-31',frequency,'2026-02-15')
      )
    ), ['2026-03-31','2026-03-31','2026-01-31']);
    const field = dialog.locator('[name="anchor"]');
    assert.equal(await field.inputValue(), '2026-12-10');
    assert.match(await dialog.locator('#bp-anchor-caption').innerText(), /Thursday,? 10 December 2026/);
    assert.equal(await page.evaluate(() => budPeriodSetupCandidate().anchor), '2026-10-08');
    await dialog.locator('[name="frequency"]').selectOption('fortnightly');
    // Changing cadence uses the visible occurrence to establish the new fortnight's parity.
    assert.equal(await page.evaluate(() => budPeriodSetupCandidate().anchor), '2026-12-10');
    await field.fill('2026-12-07');
    assert.match(await dialog.locator('#bp-anchor-caption').innerText(), /Monday,? 7 December 2026/);
    await field.fill('2026-12-08');
    assert.match(await dialog.locator('#bp-anchor-caption').innerText(), /Tuesday,? 8 December 2026/);
    assert.equal(await page.evaluate(() => budPeriodSetupCandidate().anchor), '2026-12-08');
    await dialog.getByRole('button', {name: 'Cancel', exact: true}).click();
    assert.equal(await page.evaluate(() => budCyclesLoad().config.anchor), '2026-10-08');

    await page.evaluate(() => budIncomeEdit('salary'));
    assert.equal(await dialog.locator('[name="payDate"]').inputValue(), '2026-12-11');
    assert.match(await dialog.locator('#bi-payday-caption').innerText(), /Friday,? 11 December 2026/);
    await dialog.getByRole('button', {name: 'Save income source', exact: true}).click();
    assert.equal(await page.evaluate(() => loadIncCats().find(c => c.id === 'salary').payDate), '2026-10-02');
  } finally {
    await context.close();
  }
}

(async () => {
  for (const [engine, options] of [[chromium, {channel: 'chrome'}], [webkit, {}]]) {
    const browser = await engine.launch(options);
    try { await check(browser); console.log('Passed payday calendar in ' + engine.name()); }
    finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
