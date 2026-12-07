const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {extract,extractConst}=require('./harness.cjs');

const root=path.join(__dirname,'..');
const appSource=fs.readFileSync(path.join(root,'js/app.js'),'utf8');
const htmlSource=fs.readFileSync(path.join(root,'index.html'),'utf8');
const cssSource=fs.readFileSync(path.join(root,'css/settings.css'),'utf8');
const workerSource=fs.readFileSync(path.join(root,'service-worker.js'),'utf8');

function renderDirectory(){
  const mount={innerHTML:''};
  const context=vm.createContext({
    Object,
    document:{getElementById:id=>id==='settings-apps-section'?mount:null},
    stgCardHead:(icon,title,description)=>`<header data-icon="${icon}">${title}|${description}</header>`,
    escText:value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),
    escAttr:value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;')
  });
  for(const name of ['localStorage','fetch','firebase','auth']){
    Object.defineProperty(context,name,{get(){throw Error('Daily apps must not read '+name);}});
  }
  vm.runInContext(extractConst('DAILY_APPS')+'\n'+extract('renderDailyAppsSection'),context);
  context.renderDailyAppsSection();
  const apps=JSON.parse(JSON.stringify(vm.runInContext('DAILY_APPS.map(app=>({...app}))',context)));
  return {markup:mount.innerHTML,apps};
}

test('Settings keeps one evidence-backed registry of official Daily links',()=>{
  const {apps}=renderDirectory();
  assert.deepEqual(apps.map(app=>app.href),[
    'https://sourgits.github.io/daily-app/',
    'https://sourgits.github.io/daily-app/?tv=1',
    'https://daily-tv-remote.web.app/',
    'https://manhua-hub.exactbear128.chatgpt.site/?from=daily'
  ]);
  assert.equal(new Set(apps.map(app=>app.href)).size,apps.length);
  for(const app of apps){
    const url=new URL(app.href);
    assert.equal(url.protocol,'https:');
    assert.ok(app.name&&app.description&&app.install&&app.url);
  }
  assert.match(apps.find(app=>app.id==='daily-tv-remote').install,/iOS\/Safari 26\.4.*Share → Add to Home Screen.*Open as Web App off/);
  assert.match(apps.find(app=>app.id==='daily-tv').install,/native DAILY TV launcher.*USB/);
});

test('Daily apps renders safe accessible anchors without storage, cloud or finance access',()=>{
  const {markup,apps}=renderDirectory();
  const anchors=[...markup.matchAll(/<a class="daily-app-link"([^>]*)>/g)].map(match=>match[1]);
  assert.equal(anchors.length,apps.length);
  for(let index=0;index<anchors.length;index++){
    assert.match(anchors[index],new RegExp('href="'+apps[index].href.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'"'));
    assert.match(anchors[index],/target="_blank"/);
    assert.match(anchors[index],/rel="noopener noreferrer"/);
    assert.match(anchors[index],/aria-label="Open [^"]+ \(opens externally\)"/);
  }
  assert.doesNotMatch(markup,/href="[^"]+\.(?:apk|ipa)(?:[?#"])/i);
  assert.match(markup,/there is no App Store download yet/i);
});

test('Daily apps is mounted once, searchable by install language and included offline',()=>{
  assert.equal((htmlSource.match(/id="settings-apps-section"/g)||[]).length,1);
  assert.match(appSource,/\{label:'App',\s+keys:\['appearance','weather','homelayout','apps'\]\}/);
  assert.match(appSource,/const SETTINGS_SECTION_KEYS=\[[^\]]*'apps'/);
  for(const term of ['projects','links','bookmark','download','remote','iphone','television']){
    assert.match(appSource,new RegExp("\\{s:'apps'[^\\n]+"+term,'i'));
  }
  assert.match(appSource,/if\(key==='apps'\) renderDailyAppsSection\(\)/);
  assert.match(cssSource,/\.daily-app-link\{[\s\S]*min-height:44px/);
  assert.match(cssSource,/\.daily-app-link:focus-visible\{outline:/);
  assert.match(cssSource,/\.daily-app-url\{[\s\S]*overflow-wrap:anywhere/);
  assert.ok(Number(workerSource.match(/const CACHE_NAME = 'daily-v(\d+)'/)[1])>=469);
});
