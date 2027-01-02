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

import {estimateCityTax} from '../versions/v1/tourist-tax.mjs';
import {rates2027} from '../versions/v1/tourist-tax-rates-2027.mjs';

test('2027 city quotes resolve rates on the server by place and lodging', () => {
  const request = {placeSlug:'kyyiv',lodging:'hotel',category:'domestic',days:3,guests:2};
  const quote = changes => estimateCityTax({...request,...changes});
  assert.equal(quote({rate:'5'}).totalCents,'22910');
  assert.equal(quote({category:'inbound'}).totalCents,'57276');
  assert.equal(quote({placeSlug:'vinnytsya',category:'inbound'}).totalCents,'85914');
  assert.equal(quote({placeSlug:'chernivtsi'}).totalCents,'17183');
  assert.equal(quote({placeSlug:'bershad',lodging:'other'}).state,'RATE_UNAVAILABLE');
  assert.equal(quote({placeSlug:'unknown'}).state,'RATE_UNAVAILABLE');
  assert.equal(quote({lodging:'constructor'}).state,'RATE_UNAVAILABLE');
  assert.equal(quote({category:'invalid'}).state,'INVALID_INPUT');
  assert.equal(quote({days:366}).state,'INVALID_INPUT');
  const html = renderTouristTaxHub();
  assert.equal(html.match(/data-tax=/g).length,Object.keys(rates2027).length);
  for(const [code,{pdf,page,...rates}] of Object.entries(rates2027)){
    assert.match(code,/^UA\d{17}$/);
    assert.match(pdf,/^000\/\d+\/\d+\/[a-f0-9_]+$/);
    assert.ok(Number.isInteger(page) && page>0);
    assert.ok(Object.keys(rates).length);
    for(const [domestic,inbound] of Object.values(rates)){
      assert.ok(domestic>0 && domestic<=50 && inbound>0 && inbound<=500);
    }
  }
});
