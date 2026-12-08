const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {plannerFixture,fixtureURL}=require('./planner-browser-fixture.cjs');

async function verify(browser){
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block',timezoneId:'Australia/Sydney'});
  try{
    await plannerFixture()(context);
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(fixtureURL+'?preview&training&switch=library-filters#log');
    await page.waitForFunction(()=>typeof _cloudWorkoutReady!=='undefined' && _cloudWorkoutReady && !_bootPhase);
    await page.evaluate(()=>{obDismiss();dailyUpdateDismiss();openExerciseLibrary();});
    const filters=page.locator('#lib-filter-row');
    const visible=filters.locator('button:visible');
    const search=page.getByRole('searchbox',{name:'Search exercise library'});
    const more=page.locator('#lib-more-toggle');
    const active=key=>filters.locator('[data-muscle="'+key+'"][aria-pressed="true"]');
    const groups=()=>page.locator('.lib-group').evaluateAll(els=>els.map(el=>el.getAttribute('aria-label')));
    for(const width of [320,390]){
      await page.setViewportSize({width,height:844});
      assert.equal(await visible.count(),4);
      const boxes=await visible.evaluateAll(buttons=>buttons.map(b=>{const r=b.getBoundingClientRect();return [r.x,r.y,r.width,r.height];}));
      assert.ok(boxes.every((b,i)=>b[1]===boxes[0][1] && b[3]>=44 && (!i||b[0]>=boxes[i-1][0]+boxes[i-1][2]-1)));
      assert.ok(Math.abs(boxes[0][2]-boxes[2][2])<1);
    }
    await filters.getByRole('button',{name:'Upper',exact:true}).click();
    assert.ok((await groups()).includes('Back exercises'));
    assert.ok(!(await groups()).includes('Quads exercises'));
    await search.fill('db curls');
    assert.deepEqual(await groups(),['Arms exercises']);
    await search.fill('');
    await filters.getByRole('button',{name:'Lower',exact:true}).click();
    assert.ok((await groups()).some(g=>g==='Quads exercises'||g==='Glutes exercises'));
    assert.ok(!(await groups()).includes('Back exercises'));
    await more.click();
    assert.equal(await more.getAttribute('aria-expanded'),'true');
    await filters.locator('[data-muscle="core"]').click();
    assert.deepEqual(await groups(),['Core exercises']);
    assert.ok(await more.evaluate(b=>b===document.activeElement && b.classList.contains('active')));
    assert.equal(await more.getAttribute('aria-expanded'),'false');
    await more.click();
    assert.ok(await filters.locator('[data-muscle="other"]').isVisible());
    await page.keyboard.press('Escape');
    assert.equal(await more.getAttribute('aria-expanded'),'false');
    await more.click();await search.click();
    assert.equal(await more.getAttribute('aria-expanded'),'false');
    await page.setViewportSize({width:1280,height:800});
    await active('core').waitFor({state:'visible'});
    await filters.locator('[data-muscle="back"]').click();
    assert.deepEqual(await groups(),['Back exercises']);
    await page.setViewportSize({width:390,height:844});
    await more.waitFor();
    assert.equal(await visible.count(),4);
    assert.match(await more.getAttribute('aria-label'),/Back/);
    await filters.getByRole('button',{name:'All',exact:true}).click();
    assert.ok((await groups()).length>5);
    await page.evaluate(()=>{
      const records=loadExerciseLib();
      saveExerciseLib([...records,{id:'sample-grip',name:'Sample grip rotation',muscle:'grip training',custom:true}]);
      renderExerciseLibList();
    });
    await more.click();
    assert.deepEqual(await more.locator('circle').evaluateAll(dots=>dots.map(dot=>[dot.cx.baseVal.value,dot.cy.baseVal.value])),[[10,4],[10,10],[10,16]]);
    await filters.locator('[data-muscle="grip training"]').click();
    assert.deepEqual(await groups(),['Grip training exercises']);
    await more.click();
    await page.evaluate(()=>{setLogTab('today');setLogTab('exercises');});
    assert.equal(await more.getAttribute('aria-expanded'),'false');
    await more.click();
    await page.evaluate(()=>{setView('home');logGoto('exercises');});
    assert.equal(await more.getAttribute('aria-expanded'),'false');
    assert.deepEqual(errors,[]);
  } finally{await context.close();}
}
(async()=>{
  for(const [name,engine,options] of [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}]]){
    const browser=await engine.launch(options);
    try{await verify(browser);console.log('PASS '+name+' Exercise Library phone filters and desktop transition');}finally{await browser.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
