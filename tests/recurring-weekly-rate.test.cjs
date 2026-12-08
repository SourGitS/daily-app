const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { extract, extractConst } = require('./harness.cjs');

function setup(category) {
  let categories = [category], today = '2026-12-08';
  const read = () => structuredClone(categories);
  const c = vm.createContext({
    loadFixCats: read, BUD_CAT_LOAD: { fix: read },
    BUD_CAT_SAVE: { fix: rows => { categories = structuredClone(rows); } },
    document: { querySelector: () => null }, CSS: { escape: String },
    getLocalDate: () => today, refreshCatBudgetUI() {}, budgetData: {}
  });
  const functions = ['catWeeklyFromAmount', 'cyclePerWeek', 'catAmount', 'catCycle', 'catBudget',
    'catIsRecurring', 'catChargeType', 'catIsCharging', 'catStatus', 'catIsArchived', 'catChargeableBudget',
    'catUpdateField', 'dateStr', 'localMidnight', 'weekKeyOf', 'budFixedWeekEnd', 'budPriceChanges',
    'budRecurringTermsAt', 'budRecurringWeeklyAt', 'budRepricedReserve', 'weekFixedEntries',
    'weekFixedContribution', 'weekFixedTotal', 'budEnsureFixRates'];
  vm.runInContext(['CAT_CYCLES', 'CAT_CHARGE_TYPES'].map(extractConst).concat(functions.map(extract)).join('\n'), c);
  c.edit = (field, value, date) => { today = date; c.catUpdateField('fix', category.id, field, value); };
  return c;
}
const bill = { id:'chat', name:'ChatGPT', chargeType:'subscription', cycle:'monthly', amount:155 };

test('a monthly price edit updates automatic weekly allowances and preserves previous weeks and manual entries', () => {
  const c=setup(bill), saved={fixRates:{chat:35.77}}, original=structuredClone(saved);
  c.edit('amount', '30', '2026-12-10');
  assert.equal(c.weekFixedTotal(saved, '2026-11-30'), 35.77);
  assert.equal(c.weekFixedTotal(saved, '2026-12-07'), 6.92);
  assert.equal(c.weekFixedContribution(saved, 'chat', '2026-12-14'), 6.92);
  assert.equal(c.weekFixedTotal({...saved, fix_chat:'35.77'}, '2026-12-07'), 35.77);
  assert.equal(c.weekFixedTotal({...saved, fix_chat:'0'}, '2026-12-07'), 0);
  assert.equal(c.weekFixedTotal({fixRates:{}}, '2026-12-07'), 0);
  assert.equal(c.weekFixedTotal({fixRates:{chat:20}}, '2026-12-07'), 20);
  assert.equal(c.weekFixedTotal({}, '2026-11-30'), 35.77);
  assert.equal(c.weekFixedTotal({}, '2026-12-07'), 6.92);
  assert.deepEqual(saved, original);
});

test('already edited legacy bills use dated prices, including when the billing cycle later changes', () => {
  const c=setup({...bill,amount:30,priceHistory:[{date:'2026-12-10',from:155,to:30}]});
  c.edit('cycle', 'fortnightly', '2027-01-06');
  const cat=c.loadFixCats()[0];
  assert.deepEqual({...c.budRecurringTermsAt(cat, '2026-12-06')},{amount:155,cycle:'monthly'});
  assert.deepEqual({...c.budRecurringTermsAt(cat, '2026-12-20')},{amount:30,cycle:'monthly'});
  assert.equal(c.budRepricedReserve(cat, 71.54, '2026-12-21', 14), 13.84);
  assert.equal(c.budRepricedReserve(cat, 71.54, '2027-01-15', 14), 30);
});

test('clearing the billed amount and entering a new price retain both reserve transitions', () => {
  const c=setup(bill), saved={fixRates:{chat:35.77}};
  c.edit('amount', '', '2026-12-10');
  c.edit('amount', '30', '2026-12-15');
  assert.equal(c.weekFixedTotal(saved, '2026-12-07'), 0);
  assert.equal(c.weekFixedTotal(saved, '2026-12-14'), 6.92);
  assert.equal(c.budRecurringTermsAt(c.loadFixCats()[0], '2026-12-13').amount, '');
  assert.equal(c.loadFixCats()[0].priceHistory[0].to, '');
});

test('a closed week and fortnight keep their corrected price after more than 24 later changes', () => {
  const c=setup(bill), saved={fixRates:{chat:35.77}};
  c.edit('amount', '30', '2026-12-10');
  for(let n=1;n<=30;n++)c.edit('amount', String(30+n), '2027-01-'+String(n).padStart(2,'0'));
  const cat=c.loadFixCats()[0];
  assert.equal(c.weekFixedTotal(saved, '2026-12-07'), 6.92);
  assert.equal(c.budRepricedReserve(cat,71.54,'2026-12-21',14),13.84);
  assert.equal(cat.priceHistory.length,31);
});
