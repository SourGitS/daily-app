const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const {chromium, webkit} = require('playwright');
const {plannerFixture, fixtureURL} = require('./planner-browser-fixture.cjs');

const movement = {id:'receipt',date:'2026-10-10',amount:20,fromAcctId:'cash',toAcctId:'card'};
const linked = {...movement,id:'linked-receipt',ledgerId:'ledger-transfer'};
// These records live only in the isolated Firebase fixture. Use the real Accounts
// controls and read the browser download for each export, including on touch devices.
const accounts = [
  {id:'cash',name:'Everyday',type:'asset',current:995,balanceMovements:[movement,linked,{...movement,id:'reversed',status:'void'}],history:[
    {date:'2026-09-26',balance:900}, {date:'2026-10-01',balance:880},
    {date:'2026-10-31',balance:840}, {date:'2026-11-01',balance:995}
  ]},
  {id:'card',name:'Credit card',type:'debt',current:120,history:[],balanceMovements:[movement,linked,{...movement,id:'outside',date:'2026-09-30'}]}
];
const transactions = [
  {id:'prior',date:'2026-09-30',amount:44},
  {id:'first',date:'2026-10-01',amount:12.5,acctId:'cash'},
  {id:'last',date:'2026-10-31',amount:27.5},
  {id:'next',date:'2026-11-01',amount:66}
];
const ledger = [
  {...linked,id:'ledger-transfer',kind:'transfer',accountMovementId:'linked-receipt'},
  {id:'bill',date:'2026-10-15',kind:'bill_payment',amount:7,fixCatId:'internet'},
  {id:'salary',date:'2026-10-31',kind:'income',amount:300,acctId:'cash'},
  {id:'later',date:'2026-11-01',kind:'bill_payment',amount:95,fixCatId:'internet'}
];

async function check(browser, mobile) {
  const width = mobile ? 390 : 1440;
  const context = await browser.newContext({
    viewport:{width,height:mobile ? 844 : 900}, timezoneId:'Australia/Sydney',
    isMobile:mobile, hasTouch:mobile, serviceWorkers:'block', acceptDownloads:true
  });
  try {
    await plannerFixture()(context);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(fixtureURL+'?preview&finance-links');
    await page.getByText(/Local preview · sample money only/).waitFor();
    await page.waitForFunction(() => _cloudWorkoutReady && !_bootPhase);
    await page.evaluate(({accountRows, transactionRows, ledgerRows}) => {
      for (const [key,value] of Object.entries({
        daily_accounts:accountRows, daily_transactions:transactionRows, daily_ledger:ledgerRows,
        daily_budget:{}
      })) localStorage.setItem(key, JSON.stringify(value));
      accounts=loadAccounts();
      txnData=loadTxns();
      ledgerData=loadLedger();
      budgetData={};
      renderAccountsPage();
    }, {accountRows:accounts, transactionRows:transactions, ledgerRows:ledger});

    const exportButton = page.getByRole('button',{name:'Export Finance',exact:true});
    const dialog = page.getByRole('dialog',{name:'Export finance records'});
    const from = dialog.getByLabel('From',{exact:true}), to = dialog.getByLabel('To',{exact:true});
    const period = dialog.getByLabel('Period',{exact:true});
    const submit = dialog.getByRole('button',{name:'Download JSON'});
    const saved = () => page.evaluate(() => ['daily_accounts','daily_transactions','daily_ledger','daily_budget']
      .map(key=>localStorage.getItem(key)));
    const before = await saved();
    async function openDates() {
      await exportButton.click();
      await period.selectOption('range');
      await from.fill('2026-10-01');
      await to.fill('2026-10-31');
    }
    async function download() {
      const [file] = await Promise.all([page.waitForEvent('download'), submit.click()]);
      await dialog.waitFor({state:'hidden'});
      return {name:file.suggestedFilename(), data:JSON.parse(await fs.readFile(await file.path(),'utf8'))};
    }

    await exportButton.click();
    assert.equal(await period.inputValue(),'range');
    assert.equal(await dialog.evaluate(el => {
      const rect=el.getBoundingClientRect();
      return rect.left>=0 && rect.right<=innerWidth+1 && el.scrollWidth<=el.clientWidth+1;
    }),true,'dialog and date controls fit the viewport');
    await dialog.getByRole('button',{name:'Cancel'}).click();
    assert.deepEqual(await saved(),before);

    await openDates();
    await to.fill('2026-09-30');
    await submit.click();
    assert.equal(await dialog.isVisible(),true,'reversed dates should keep the form open');
    assert.match(await dialog.locator('[role="alert"]').innerText(),/end date/i);
    await to.fill('2026-10-31');
    const {name,data:snapshot} = await download();
    assert.equal(name,'daily-finance-2026-10-01-to-2026-10-31.json');
    assert.equal(snapshot.format,'daily-finance-period');
    assert.equal(snapshot.from,'2026-10-01');
    assert.equal(snapshot.to,'2026-10-31');
    assert.deepEqual(snapshot.transactions.map(row=>row.id).sort(),['first','last']);
    assert.deepEqual(snapshot.ledger.map(row=>row.id).sort(),['bill','ledger-transfer','receipt','salary']);
    assert.equal(snapshot.ledger.find(row=>row.id==='receipt').amount,20);
    assert.equal(snapshot.spending.total,47);
    const cash=snapshot.accounts.find(a=>a.id==='cash'), card=snapshot.accounts.find(a=>a.id==='card');
    assert.equal(cash.opening.amount,900);
    assert.equal(cash.opening.recordedOn,'2026-09-26');
    assert.equal(cash.closing.amount,840);
    assert.equal(cash.closing.recordedOn,'2026-10-31');
    assert.equal(card.opening.amount,null);
    assert.equal(card.closing.amount,null);

    await exportButton.click();
    await period.selectOption('all');
    assert.equal(await from.isVisible(),false);
    const all=await download();
    assert.match(all.name,/^daily-finance-records-\d{4}-\d{2}-\d{2}\.json$/);
    assert.equal(all.data.format,'daily-finance-records');
    assert.equal(all.data.version,1);
    assert.deepEqual(all.data.records.daily_accounts,accounts);
    assert.deepEqual(all.data.records.daily_ledger,ledger);
    assert.deepEqual(all.data.records.daily_transactions,transactions);
    assert.deepEqual(await saved(),before);

    await page.evaluate(()=>{
      localStorage.setItem('daily_accounts','[]');
      accounts=loadAccounts();
      renderAccountsPage();
    });
    await openDates();
    const emptyAccounts=await download();
    assert.deepEqual(emptyAccounts.data.accounts,[]);
    assert.equal(emptyAccounts.data.spending.total,47);
    assert.deepEqual(errors,[]);
    console.log('PASS '+width+'px Accounts export: dated and all records, balances, no accounts and cancellation');
  } finally { await context.close(); }
}

(async()=>{
  const browser = process.argv.includes('--webkit') ? await webkit.launch() : await chromium.launch({channel:'chrome'});
  try { await check(browser,true); await check(browser,false); }
  finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });
