// Real Settings UI with synthetic records. Official links are inspected, never opened.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {plannerFixture,plannerSampleFiles,fixtureURL}=require('./planner-browser-fixture.cjs');

const output=path.resolve(__dirname,'../temp-analysis/daily-apps-settings-20261123');
fs.mkdirSync(output,{recursive:true});
const expected=[
  ['Daily','https://sourgits.github.io/daily-app/'],
  ['Daily on TV','https://sourgits.github.io/daily-app/?tv=1'],
  ['DAILY TV Remote','https://daily-tv-remote.web.app/'],
  ['Manhua Hub','https://manhua-hub.exactbear128.chatgpt.site/?from=daily']
];
const frame=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));

async function fixture(context){
  await plannerFixture()(context);
  const sample=plannerSampleFiles(),original=sample('tests/sync-browser-fixture.js');
  const anchor='const initial=clone(stores),listeners=new Map(),writes=[],errors=[];';
  assert.ok(original.body.includes(anchor));
  await context.route('**/tests/sync-browser-fixture.js',route=>route.fulfill({
    ...original,
    body:original.body.replace(anchor,anchor+'\nwindow.dailyAppsCloudWrites=writes;')
  }));
}
async function ready(page){
  await page.waitForFunction(()=>typeof _cloudWorkoutReady!=='undefined'&&_cloudWorkoutReady&&!_bootPhase&&!_syncApplying);
  await page.evaluate(()=>{
    obDismiss();dailyUpdateDismiss();foodCatalogueState.seenThisSession=true;
    weatherCancelRequest();weatherEnsureFresh=()=>Promise.resolve(false);dailyAppsCloudWrites.length=0;
  });
  await frame(page);
}
async function snapshot(page){
  return page.evaluate(()=>({
    native:Object.fromEntries(Array.from({length:window.localStorage.length},(_,i)=>window.localStorage.key(i)).sort().map(key=>[key,window.localStorage.getItem(key)])),
    money:JSON.stringify([txnData,ledgerData,lsLoad('daily_budget',{}),loadAccounts(),lsLoad('daily_budget_cycles',null),S.sessions,S.weights,nutLog]),
    cloud:dailyAppsCloudWrites.slice()
  }));
}
async function openFromSearch(page,query){
  await page.evaluate(()=>{closeSettingsSection();setView('settings');});
  const search=page.getByLabel('Search settings',{exact:true});
  await search.fill(query);
  const result=page.locator('.stg-result').filter({hasText:/Daily apps|DAILY TV Remote/}).first();
  await result.waitFor({state:'visible'});
  await result.click();
  await page.locator('#settings-apps-section:not(.hidden)').waitFor({state:'visible'});
  await frame(page);
}
async function run(browser,engine,width,height,theme){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<1024,hasTouch:width<1024,timezoneId:'Australia/Sydney',reducedMotion:'reduce',serviceWorkers:'block'});
  await fixture(context);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.setDefaultTimeout(10000);
  await page.clock.setFixedTime(new Date('2026-11-23T01:00:00Z'));
  const params=new URLSearchParams('preview&home-cards&planner-review&week-preview&ui=journal');
  params.set('switch','daily-apps-'+engine+'-'+width);
  await page.goto(fixtureURL+'?'+params+'#settings');
  await ready(page);
  await page.evaluate(next=>{S.theme=next;applyTheme();},theme);
  const before=await snapshot(page);

  for(const query of ['remote','bookmark','download']) await openFromSearch(page,query);
  const links=page.locator('#settings-apps-section .daily-app-link');
  assert.equal(await links.count(),expected.length);
  for(let index=0;index<expected.length;index++){
    const link=links.nth(index),[name,href]=expected[index];
    assert.equal(await link.getAttribute('href'),href,name);
    assert.equal(await link.getAttribute('target'),'_blank',name);
    assert.equal(await link.getAttribute('rel'),'noopener noreferrer',name);
    assert.equal(await link.getAttribute('aria-label'),'Open '+name+' (opens externally)',name);
    const box=await link.boundingBox();
    assert.ok(box&&box.height>=44&&box.x>=-1&&box.x+box.width<=width+1,name+' remains a contained 44px target');
    await link.focus();
    assert.equal(await link.evaluate(el=>el===document.activeElement),true,name+' is keyboard focusable');
  }
  assert.match(await page.locator('[data-daily-app="daily-tv-remote"] .daily-app-install').innerText(),/iOS\/Safari 26\.4.*Open as Web App off/i);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Daily apps does not overflow the viewport');
  assert.deepEqual(await snapshot(page),before,'opening, searching and focusing official links writes no records or device state');
  assert.deepEqual(errors,[]);
  await page.screenshot({path:path.join(output,engine+'-'+width+'-'+theme+'.png'),fullPage:true});
  await context.close();
  console.log('PASS '+engine+' '+width+'×'+height+' '+theme+' Daily apps links, search, focus, layout and zero writes');
}

(async()=>{
  for(const [engine,type,launch] of [['chrome',chromium,{channel:'chrome',headless:true}],['webkit',webkit,{headless:true}]]){
    if(process.env.DAILY_APPS_BROWSER&&process.env.DAILY_APPS_BROWSER!==engine) continue;
    const browser=await type.launch(launch);
    try{
      for(const sample of [[390,844,'dark'],[1280,720,'light']]){
        if(process.env.DAILY_APPS_WIDTH&&Number(process.env.DAILY_APPS_WIDTH)!==sample[0]) continue;
        await run(browser,engine,...sample);
      }
    }finally{await browser.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
