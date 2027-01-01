import test from 'node:test';
import assert from 'node:assert/strict';
import {hotelScenarios} from '../versions/v1/content/hotel-scenarios-ua.mjs';
import {renderRouteForReview} from '../scripts/review-render.mjs';

for (const {path,h1,rows,faq,example} of hotelScenarios) {
 test(path+' provides a readable scenario, links and structured service data',async()=>{
  const {html}=await renderRouteForReview(path);
  const main=html.match(/<main[\s\S]*?<\/main>/)[0];
  assert.ok(main.includes('<h1>'+h1+'</h1>'));
  assert.ok(html.includes('href="https://www.vdalo.tech'+path+'"'));
  assert.ok(main.includes('id="workflow-example"'));
  assert.equal((await renderRouteForReview(path)).status,200);
  assert.ok((await renderRouteForReview('/sitemap.xml')).html.includes('<loc>https://www.vdalo.tech'+path+'</loc>'));
  assert.ok(!main.includes('Внутрішній перегляд'));
  if(['/hotel-reports','/hotel-crm'].includes(path)){
   assert.equal((main.match(/data-hx-zoom/g)||[]).length,3);
   assert.ok(main.includes('data-hx="'+path.slice(7)+'"'));
   assert.ok(faq.length>=6);
   assert.match(html,/<meta property="og:image" content="[^"]+vdalo-[^"]+-1200.jpg">/);
  }
  if(example)assert.ok(main.includes('id="spa-hotel-workflow"'));
  if(['/hotel-resource-booking','/hotel-staff-access'].includes(path)){
   assert.equal((main.match(/data-hx-zoom/g)||[]).length,5);
   assert.ok(faq.length>=8);
   for(const kind of path.endsWith('access')?['roles','discount']:['schedule','income'])assert.ok(main.includes('data-hx="'+kind+'"'));
   assert.match(html,/<meta property="og:image" content="[^"]+vdalo-[^"]+-1200.jpg">/);
   assert.match(html,/<meta name="twitter:image:alt" content="[^"]+">/);
  }
  for(const [,value] of rows)assert.ok(main.includes(value));
  for(const [question] of faq)assert.ok(main.includes(question));
  assert.equal((main.match(/data-open="audit"/g)||[]).length,2);
  assert.equal(main.split('data-form-context="'+path.slice(1)+'"').length-1,2);
  assert.match(main,/<ol class="scenario-steps">/);
  for(const type of ['Service','WebPage','BreadcrumbList'])assert.ok(html.includes('"@type":"'+type+'"'),type);
  assert.ok((await renderRouteForReview('/hotel-pms-modules')).html.includes('href="'+path+'"'));
 });
}
