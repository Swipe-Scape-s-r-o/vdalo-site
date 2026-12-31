import test from 'node:test';
import assert from 'node:assert/strict';
import {hotelScenarios} from '../versions/v1/content/hotel-scenarios-ua.mjs';
import {renderRouteForReview} from '../scripts/review-render.mjs';

for (const {path,h1,rows,faq,screen,demo,example} of hotelScenarios) {
 test(path+' provides a readable scenario, links and structured service data',async()=>{
  const {html}=await renderRouteForReview(path);
  const main=html.match(/<main[\s\S]*?<\/main>/)[0];
  assert.ok(main.includes('<h1>'+h1+'</h1>'));
  assert.ok(html.includes('href="https://www.vdalo.tech'+path+'"'));
  assert.ok(main.includes('id="workflow-example"'));
  assert.equal((await renderRouteForReview(path)).status,200);
  assert.ok((await renderRouteForReview('/sitemap.xml')).html.includes('<loc>https://www.vdalo.tech'+path+'</loc>'));
  assert.ok(!main.includes('Внутрішній перегляд'));
  if(example)assert.ok(main.includes('id="spa-hotel-workflow"'));
  if(screen){
   assert.ok(main.includes('alt="'+screen.alt+'"'));
   assert.ok(main.includes('/v1/assets/'+screen.src));
   assert.equal((main.match(/name="scenario"/g)||[]).length,demo.options.length);
   for(const [choice,title] of demo.options)assert.ok(main.includes(choice)&&main.includes(title));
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
