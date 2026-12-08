const assert = require('node:assert/strict');
const {chromium, webkit} = require('playwright');
const {plannerFixture, fixtureURL} = require('./planner-browser-fixture.cjs');

async function check(browser, width, height, theme) {
  const mobile = width < 1024;
  const context = await browser.newContext({
    viewport:{width,height}, isMobile:mobile, hasTouch:mobile,
    timezoneId:'Australia/Sydney', reducedMotion:'reduce', serviceWorkers:'block'
  });
  try {
    await plannerFixture()(context);
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date('2026-11-16T03:00:00Z'));
    await page.goto(fixtureURL+'?preview&week-preview&ui=journal&home-cards&planner-review&home-focus=empty'+(theme==='light'?'&light':'')+'#home');
    await page.waitForFunction(()=>typeof _cloudWorkoutReady!=='undefined' && _cloudWorkoutReady && !_bootPhase && !_syncApplying && wkrPlan.enabled);
    await page.evaluate(()=>{obDismiss(); dailyUpdateDismiss();});
    const review = page.getByRole('button',{name:'Set a priority',exact:true});
    const journal = page.getByRole('button',{name:'Write a note',exact:true});
    const geometry = await page.waitForFunction(() => {
      const review = document.querySelector('.cat-review [data-cat-action="review-set"]');
      const journal = document.querySelector('.cat-journal [data-cat-action="journal-write"]');
      if (!review?.offsetHeight || !journal?.offsetHeight) return false;
      return [review,journal].map(el => {
        const parent = el.parentElement, bounds = el.getBoundingClientRect(), box = parent.getBoundingClientRect();
        const cs = getComputedStyle(parent), style = getComputedStyle(el);
        const left = box.left+parseFloat(cs.paddingLeft)+parseFloat(cs.borderLeftWidth);
        const right = box.right-parseFloat(cs.paddingRight)-parseFloat(cs.borderRightWidth);
        return {
          left:bounds.left-left, right:right-bounds.right, height:bounds.height,
          fill:style.backgroundColor, border:style.borderTop, radius:style.borderRadius,
          align:style.justifyContent
        };
      });
    });
    const [a,b] = await geometry.jsonValue();
    for (const m of [a,b]) {
      assert.ok(m.height>=44,JSON.stringify({width,height,m}));
      assert.ok(Math.abs(m.left)<=1);
      if (mobile) assert.ok(Math.abs(m.right)<=1,JSON.stringify(m));
      else assert.ok(m.right>25,'desktop action keeps its intrinsic width');
    }
    const activityHandle = await page.waitForFunction(() => {
      const el=document.querySelector('.cat-activity .cat-week');
      if (!el?.offsetHeight) return false;
      const [spending,habits] = Array.from(el.children).slice(1);
      const style = getComputedStyle(habits);
      return {
        rows:[spending,habits].map(row=>({
          name:row.querySelector('.cat-week-label').textContent,
          marks:[...row.querySelectorAll('[role="img"]')].map(mark=>mark.getAttribute('aria-label'))
        })),
        inset:parseFloat(style.borderTopWidth)+parseFloat(style.paddingTop),
        border:style.borderTopWidth,
        gap:getComputedStyle(el).rowGap,
        reviewBorder:getComputedStyle(document.querySelector('.cat-review-next')).borderTopWidth
      };
    });
    const activity = await activityHandle.jsonValue();
    assert.deepEqual(activity.rows.map(row=>row.name),['Spending','Habits']);
    for (const row of activity.rows) {
      assert.equal(row.marks.length,7);
      assert.ok(row.marks.every(label=>label.startsWith(row.name)));
    }
    assert.equal(activity.inset,11);
    assert.equal(activity.border,'0px');
    assert.equal(activity.gap,'10px');
    assert.equal(activity.reviewBorder,'1px');
    assert.equal(await journal.locator('svg').count(),1);
    if (mobile) {
      for (const key of ['height','fill','border','radius','align']) assert.equal(a[key],b[key]);
      assert.equal(a.align,'center');
      const rightEdge = async button => {
        const box = await button.boundingBox();
        await button.click({position:{x:box.width-5,y:box.height/2}});
      };
      await rightEdge(review);
      const dialog=page.getByRole('dialog',{name:'Priorities for next week'});
      await dialog.getByRole('button',{name:'Cancel'}).click();
      await rightEdge(journal);
      await page.locator('#jrn-editor.open').waitFor();
    } else {
      assert.equal(b.fill,'rgba(0, 0, 0, 0)','desktop Journal retains outline style');
    }
    console.log('PASS Home actions',width+'x'+height,theme);
  } finally { await context.close(); }
}

(async()=>{
  for(const [engine,options] of [[chromium,{channel:'chrome'}],[webkit,{}]]){
    const browser=await engine.launch(options);
    try {
      for (const dimensions of [[320,568,'light'],[390,844,'dark'],[844,390,'dark'],[1024,768,'light'],[1440,900,'dark']])
        await check(browser,...dimensions);
    } finally { await browser.close(); }
  }
})().catch(error=>{console.error(error); process.exitCode=1;});
