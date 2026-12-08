const assert = require('node:assert/strict');
const {chromium, webkit} = require('playwright');
const {plannerFixture, fixtureURL} = require('./planner-browser-fixture.cjs');

async function verify(browser, width) {
  const context = await browser.newContext({
    viewport:{width, height:844}, isMobile:width < 500, hasTouch:width < 500,
    timezoneId:'Australia/Sydney', serviceWorkers:'block'
  });
  try {
    await plannerFixture()(context);
    const page = await context.newPage();
    await page.goto(fixtureURL+'?preview&finance-links');
    await page.waitForFunction(() => _cloudWorkoutReady && !_bootPhase);
    await page.evaluate(() => { obDismiss(); dailyUpdateDismiss(); budPeriodSetup(); });
    const dialog = page.getByRole('dialog', {name:'Choose your budget period'});
    const source = dialog.locator('[name=source]');
    await source.selectOption('');
    const primary = dialog.locator('button[type=submit]');
    const waitForAccent = async color => page.waitForFunction(({element,color}) => getComputedStyle(element).backgroundColor===color,{element:await primary.elementHandle(),color});
    for (const theme of ['light','dark']) {
      // Existing profiles can carry the old Grey preset's uppercase value.
      await page.evaluate(theme => { setTheme(theme); setStaticAccent('#6B7280'); },theme);
      await waitForAccent('rgb(92, 92, 92)');
      assert.equal(await page.evaluate(() => loadDayColors()[REST_COLOR_KEY]), '#6B7280');
      const result = await dialog.evaluate(d => {
        const style = selector => getComputedStyle(d.querySelector(selector));
        const input = style('input[name=anchor]');
        const select = style('select[name=frequency]');
        return {
          dialog:getComputedStyle(d).backgroundColor, footer:style('.bp-actions').backgroundColor,
          date:input.backgroundColor, dateImage:input.backgroundImage, dateAppearance:input.webkitAppearance,
          select:select.backgroundColor, selectImage:select.backgroundImage, selectAppearance:select.webkitAppearance,
          primary:style('button[type=submit]').backgroundColor
        };
      });
      const surface = theme === 'dark' ? 'rgb(34, 34, 34)' : 'rgb(255, 255, 255)';
      const field = theme === 'dark' ? 'rgb(18, 18, 18)' : 'rgb(245, 245, 245)';
      assert.equal(result.dialog,surface);
      assert.equal(result.footer,surface);
      assert.equal(result.select,field);
      assert.equal(result.date,field);
      assert.equal(result.dateImage,'none');
      assert.match(result.selectImage,/^url\(/);
      assert.equal(result.dateAppearance,'none');
      assert.equal(result.selectAppearance,'none');
      assert.equal(result.primary,'rgb(92, 92, 92)');
      await page.evaluate(() => setStaticAccent('#5C5C5C'));
      await waitForAccent('rgb(92, 92, 92)');
      await page.evaluate(() => setStaticAccent('#533B7E'));
      await waitForAccent('rgb(83, 59, 126)');
      assert.equal(await source.evaluate(el => getComputedStyle(el).backgroundColor),field);
    }
    await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
  } finally { await context.close(); }
}
(async () => {
  for (const [name, engine, options] of [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}]]) {
    const browser = await engine.launch(options);
    try {
      for (const width of [390,1280]) await verify(browser,width);
      console.log(name+' passed phone and desktop, light and dark, neutral and custom accents.');
    } finally { await browser.close(); }
  }
})().catch(error => {console.error(error); process.exitCode=1;});
