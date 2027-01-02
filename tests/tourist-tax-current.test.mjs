import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateCurrentTax, calculateTouristTax, renderTouristTaxHub} from '../versions/v1/tourist-tax.mjs';

test('2027 base and category limits are independent of archived municipal rates', () => {
  const quote = (rate, category='domestic', guests=1, days=1) => estimateCurrentTax({rate, category, guests, days});
  assert.equal(quote('0,5').minimumWage, 9546);
  assert.equal(quote('0.5').totalCents, '4773');
  assert.equal(quote('5','inbound').totalCents, '47730');
  assert.equal(quote('0,25','domestic',2,3).totalCents, '14319');
  assert.equal(quote('0').totalCents, '0');
  for(const entry of [quote('0.51'),quote('5.01','inbound'),quote(''),quote('-1'),quote('0.2','other'),quote('0.3','domestic',0)])
    assert.equal(entry.state, 'INVALID_INPUT');
  const stay = {placeSlug:'lutsk', guests:1,category:'domestic',days:1};
  assert.equal(calculateTouristTax({...stay,start:'2026-06-01'}).minimumWage,8647);
  assert.equal(calculateTouristTax({...stay,start:'2027-01-01'}).state,'RATE_OUT_OF_PERIOD');
  assert.equal(calculateTouristTax({...stay,start:'2026-12-31',days:2}).state,'RATE_OUT_OF_PERIOD');
  const html = renderTouristTaxHub();
  assert.match(html,/id="tt-current-form"/);
  assert.match(html,/47,73/);
  assert.match(html,/477,30/);
  assert.match(html,/5119-20/);
});
