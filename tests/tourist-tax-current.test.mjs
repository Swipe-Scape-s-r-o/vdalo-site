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
  for(const [code,{pdf,page,url,label,bands,ambiguous,...rates}] of Object.entries(rates2027)){
    assert.match(code,/^UA\d{17}$/);
    if(url) {
      assert.equal(new URL(url).protocol, 'https:');
      assert.ok(label);
    } else {
      assert.match(pdf,/^000\/\d+\/\d+\/[a-f0-9_]+$/);
      assert.ok(Number.isInteger(page) && page>0);
    }
    if (bands) {
      assert.equal(bands.at(-1)[0],999999999);
      for(const [index,[max,domestic,inbound]] of bands.entries()){
        assert.ok(max>(bands[index-1]?.[0]??0));
        rates[index]=[domestic,inbound];
      }
    }
    assert.ok(Object.keys(rates).length);
    for(const [domestic,inbound] of Object.values(rates)){
      assert.ok(domestic === null || (Number.isInteger(domestic) && domestic>0 && domestic<=50));
      assert.ok(domestic !== null || inbound !== null);
      assert.ok(inbound === null || (Number.isInteger(inbound) && inbound>0 && inbound<=500));
    }
  }
});

test('2027 municipal price bands use the cost per person and protect shared thresholds', () => {
  const quote = (placeSlug,price,category='domestic',lodging='hotel') =>
    estimateCityTax({placeSlug, lodging, price, category, days:1, guests:1, rate:'0'});
  for(const [city,price,domestic,inbound] of [
    ['ternopil','319,99','0,15','0,3'],['ternopil','320','0,25','0,5'],
    ['dnipro','199.99','0,35','0,35'],['dnipro','200.01','0,5','0,5'],
    ['dnipro','3000','0,5','0,5'],['dnipro','3000.01','0,5','1,5'],
    ['zaporizhzhya','300','0,05','0,5'],['zaporizhzhya','600','0,25','1,5'],
    ['zaporizhzhya','600,01','0,5','1,5'],['khmelnytskyy','1800','0,45','4,5'],
    ['khmelnytskyy','1800.01','0,5','5'],['lutsk',undefined,'0,5','1,5'],
    ['odesa',undefined,'0,5','1'],['shatsk',undefined,'0,5','0,5'],
    ['truskavets',undefined,'0,2','0,2'],['yaremche',undefined,'0,5','0,5']
  ]){
    assert.equal(quote(city,price).rate,domestic,city);
    assert.equal(quote(city,price,'inbound').rate,inbound,city);
  }
  assert.equal(quote('yaremche',undefined,'domestic','cottage').rate,'0,3');
  for(const price of [0,null,'','200','200,00','-2','0','1.235','2e5','10000000'])
    assert.notEqual(quote('dnipro',price).state,'CITY_ESTIMATE');
  for(const price of ['300','600','900','1200','1500'])
    assert.equal(quote('khmelnytskyy',price).state,'CHECK_PRICE');
});

test('2027 council decisions cover the listed settlements and respect lodging limits', () => {
  const quote = (placeSlug,category,lodging='hotel') =>
    estimateCityTax({placeSlug,category,lodging,days:1,guests:1});
  for (const [slugs,domestic,inbound] of [
    [["strilky","babyno","busovysko","velyka-volosyanka","verkhniy-luzhok","vytsiv","halivka","hrozovo","dnistryk","lopushanka-khomyna","mshanets","nedilna","ploske-049063","rip-yana","smerechka","topilnytsya","tur-ye","yasenytsya-zamkova"],'0,2','1'],
    [["verkhnye-synovydne","hrebeniv","dubyna","korostiv","urych","kam-yanka","korchyn","krushelnytsya","mezhybrody","nyzhnye-synovydne","pidhorodtsi","pobuk","sopit","tyshivnytsya","trukhaniv","yamelnytsya","skole"],'0,5','2,5'],
    [["nadvirna","verkhniy-maydan","hvizd","lisna-tarnovytsya","loyeva","molodkiv","nazavyziv","strymba"],'0,5','2'],
    [["lyutizh","novi-petrivtsi","stari-petrivtsi"],'0,5','5'],
    [["velyatyno","vyshkovo","shayan"],'0,3','1'],
    [["karpaty-selyshche","synyak","chynadiyovo","vilkhovytsya"],'0,5','5'],
    [["zvenyhorodka"],'0,5','5'],
    [["zolotonosha"],'0,3','1'],
    [["illintsi"],'0,3','3'],
    [["klevan"],'0,3','0,3'],
    [["horodok"],'0,5','0,5'],
    [["buky-cherkaska"],'0,5','0,5'],
    [["verchany","vivnya","holobutiv","dobrivlyany-034601","dobryany","zhulyn","podorozhnye","sykhiv","slobidka","strilkiv","uhersko"],'0,5','1'],
    [["kozelets","danivka","kalytyanske","karasynivka","lemeshi","mostyshche-050126"],'0,3','1'],
    [["bolekhivtsi","bronytsya"],'0,5','3'],
    [["shyshaky"],'0,5','3'],
    [["khyriv","staryava","terlo"],'0,3','3'],
    [["zazym-ya","rozhny","litky","litochky","pohreby","pukhivka"],'0,3','1'],
    [["lityn"],'0,5','1'],
    [["pochayiv"],'0,3','3'],
    [['kobyletska-polyana','kosivska-polyana'],'0,5','0,6'],
    [['nemyriv'],'0,5','1'],
    [['zdolbuniv'],'0,1','1'],
    [['boratyn'],'0,5','1'],
    [['shepetivka'],'0,5','2'],
    [["tysmenytsya","klubivtsi"],'0,25','0,25'],
  ]) for (const slug of slugs) {
    assert.equal(quote(slug,'domestic').rate,domestic,slug);
    assert.equal(quote(slug,'inbound').rate,inbound,slug);
  }
  for(const slug of ['lviv','slavsko','volosyanka','bryukhovychi','tysmenytsya'])
    assert.equal(quote(slug,'domestic','cottage').state,'RATE_UNAVAILABLE',slug);
  for (const slug of ['lviv','slavsko','hoholeve'])
    assert.equal(quote(slug,'inbound').state,'RATE_UNAVAILABLE',slug);
  assert.equal(quote('shyshaky','domestic','cottage').state,'RATE_UNAVAILABLE');
  for (const slug of ['kuty','tyudiv','velykyy-rozhyn','malyy-rozhyn','roztoky-068659','stari-kuty']) {
    for (const lodging of ['hotel','hostel','apartment','cottage']) {
      assert.equal(quote(slug,'domestic',lodging).totalCents,'4773');
      assert.equal(quote(slug,'inbound',lodging).state,'RATE_UNAVAILABLE');
    }
    assert.equal(quote(slug,'domestic','other').state,'RATE_UNAVAILABLE');
  }
  assert.equal(quote('smila','domestic').state,'RATE_UNAVAILABLE');
  assert.equal(quote('smila','inbound').totalCents,'47730');
  assert.equal(quote('smila','inbound','hostel').state,'RATE_UNAVAILABLE');
  assert.equal(quote('nemyriv','domestic','other').state,'RATE_UNAVAILABLE');
  assert.equal(quote('sokilets','inbound').state,'RATE_UNAVAILABLE');
  assert.equal(quote('skole','inbound','cottage').totalCents,'23865');
});

import {renderTouristTaxCity as cityPage, renderTouristTaxBatch004Place as placePage} from '../versions/v1/tourist-tax.mjs';

test('2027 pages distinguish missing and partial rates from the archive', () => {
  const note = slug => (cityPage(slug) || placePage(slug)).match(/<aside class="tt-year-note">([\s\S]*?)<\/aside>/)[1];
  for (const slug of ['lviv','slavsko','pechera','vasylkiv','novopokrovka']) {
    assert.match(note(slug), /Дані уточнюються/);
    assert.match(note(slug), /вручну/);
  }
  assert.match(note('kuty'), /0,5% \/ дані уточнюються/);
  assert.doesNotMatch(note('boratyn'), /дані уточнюються/i);
});
