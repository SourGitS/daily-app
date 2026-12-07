const assert = require('node:assert/strict');
const {chromium, webkit} = require('playwright');
const {plannerFixture, fixtureURL} = require('./planner-browser-fixture.cjs');

async function ready(page, query) {
  await page.goto(fixtureURL + '?' + query);
  await page.waitForFunction(() => typeof _cloudWorkoutReady !== 'undefined' && _cloudWorkoutReady && !_bootPhase);
  await page.evaluate(() => { obDismiss(); dailyUpdateDismiss(); });
}

async function run(browser) {
  const context = await browser.newContext({viewport:{width:390,height:844}, timezoneId:'Australia/Sydney', reducedMotion:'reduce'});
  await plannerFixture()(context);
  const page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(8000);
  try {
    await page.clock.setFixedTime(new Date('2026-12-02T01:00:00Z'));
    await ready(page,'preview&fresh&switch=expense-restart#home');
    await page.locator('[data-shared-add]:visible').first().click();
    await page.locator('[data-add-kind=expense]').click();
    await page.waitForFunction(()=>document.activeElement?.id==='txn-amount');
    await page.locator('#txn-amount').fill('12.50');
    await page.locator('#txn-merchant').fill('Sample coffee');
    await page.locator('#txn-save-btn').click();
    await page.locator('#txn-modal').waitFor({state:'hidden'});
    assert.equal(await page.evaluate(() => txnData.find(t => t.merchant === 'Sample coffee').amount),12.50);
    assert.deepEqual(await page.evaluate(() => Object.keys(budgetData)),[]);
    // December 2 belongs to the Monday that started in November. Calendar reports must use its actual date.
    await page.evaluate(() => { setView('budget'); setBudgetView('month'); });
    const month = page.locator('#budget-month-view-recorded');
    assert.match(await month.innerText(),/Purchases[\s\S]*12\.50/i);
    assert.match(await page.locator('#month-label-main').innerText(),/December/i);
    await page.evaluate(() => setBudgetView('year'));
    assert.match(await page.locator('#budget-year-view-recorded').innerText(),/Purchases[\s\S]*12\.50/i);
    assert.match(await page.locator('#year-summary-grid').innerText(),/Spent in 2026[\s\S]*12\.50/i);
    assert.deepEqual(await page.evaluate(() => Object.keys(budgetData)),[]);
    await page.evaluate(()=>openTxnModal({id:txnData.find(t=>t.merchant==='Sample coffee').id}));
    await page.locator('#txn-amount').fill('10.50');
    await page.locator('#txn-save-btn').press('Enter');
    await page.locator('#txn-modal').waitFor({state:'hidden'});
    await page.evaluate(()=>openTxnModal());
    await page.locator('#txn-amount').fill('-2.25');
    await page.locator('#txn-save-btn').press('Enter');
    await page.locator('#txn-modal').waitFor({state:'hidden'});
    await page.evaluate(()=>setBudgetView('month'));
    assert.match(await month.innerText(),/Purchases[\s\S]*8\.25/i);
    await page.evaluate(()=>setBudgetView('year'));
    assert.match(await page.locator('#year-summary-grid').innerText(),/Spent in 2026[\s\S]*8\.25/i);

    // The editor must preserve archived or absent fields and guard existing reimbursement links.
    await ready(page,'preview&finance-links&switch=expense-corrections');
    await page.getByText(/Local preview.*sample money only/i).waitFor();
    await page.evaluate(() => {
      const today=getLocalDate();
      localStorage.setItem('daily_budget_var_cats',JSON.stringify([{id:'food',name:'Food'},{id:'fuel',name:'Fuel',archived:true}]));
      txnData.push({id:'old',date:today,catId:'fuel',merchant:'Old fuel',amount:60}, {id:'recent',date:today,catId:'food',amount:5,acctId:'cash',createdAt:Date.now()+10});
      ledgerData.push({id:'repayment',kind:'reimbursement',date:today,expenseId:'old',amount:30});
      if(!saveTxns()||!saveLedger())throw Error('Failed to seed sample finance records');
      openTxnModal({id:'old'});
    });
    assert.match(await page.locator('#txn-cat-list .on').innerText(),/Fuel.*archived/i);
    assert.equal(await page.locator('#txn-account').inputValue(),'');
    await page.locator('#txn-note').fill('Receipt on file');
    await page.locator('#txn-save-btn').click();
    await page.locator('#txn-modal').waitFor({state:'hidden'});
    const record=await page.evaluate(() => txnData.find(row=>row.id==='old'));
    assert.deepEqual([record.catId,record.note,Object.hasOwn(record,'acctId')],['fuel','Receipt on file',false]);
    await page.evaluate(() => openTxnModal({id:'old'}));
    await page.locator('#txn-amount').fill('20');
    await page.locator('#txn-save-btn').click();
    assert.match(await page.locator('#txn-err').innerText(),/reimburse/i);
    await page.locator('#txn-delete-btn').click();
    assert.match(await page.locator('#txn-err').innerText(),/linked reimbursements/i);
    assert.equal(await page.evaluate(() => txnData.find(row=>row.id==='old').amount),60);
    await page.evaluate(() => closeTxnModal());

    await page.evaluate(() => acctFinStatementImportOpen('card'));
    const dialog=page.locator('#acct-tools-dialog');
    const csv=dialog.locator('#fin-import-text'), review=dialog.getByRole('button',{name:'Review rows'});
    const submit=dialog.getByRole('button',{name:'Import selected statements'});
    const good='statement_date,due_date,closing_balance\n2026-06-01,2026-06-28,250';
    await csv.fill(good); await review.click();
    assert.equal(await submit.isEnabled(),true);
    await csv.fill('"unclosed'); await review.click();
    assert.equal(await submit.isDisabled(),true);
    assert.equal(await dialog.locator('[data-import-row]').count(),0);
    assert.equal(await page.evaluate(() => acctFinStatementImportConfirm()),false);
    assert.equal(await page.evaluate(() => acctFinStatements(loadAccounts().find(a=>a.id==='card')).some(s=>s.statementDate==='2026-06-01')),false);
    await csv.fill(good); await review.click(); await submit.click();
    assert.equal(await page.evaluate(() => acctFinStatements(loadAccounts().find(a=>a.id==='card')).filter(s=>s.statementDate==='2026-06-01').length),1);
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
}

(async()=>{
  for(const [name,type,opts] of [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}]]) {
    const browser=await type.launch(opts);
    try{await run(browser);console.log('PASS '+name+' expense-only reports, corrections, reimbursements and CSV retry');}
    finally{await browser.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
