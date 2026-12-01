import assert from 'node:assert/strict';
import test from 'node:test';
import {renderRouteForReview} from '../scripts/review-render.mjs';
import {elements,hasClass,inner,textOf} from '../versions/v1/content-revisions/html-fragments.mjs';

test('service aliases preserve the query and redirect to the canonical address',async()=>{
 for(const route of ['/privacy','/offer','/refunds','/funnel/privacy','/contact','/help','/sign-up','/updates']){
  const {status,headers}=await renderRouteForReview(route+'/?utm_source=qa');
  assert.equal(status,308,route);
  assert.equal(headers.Location,route+'?utm_source=qa',route);
 }
});

test('legal navigation links reach keyboard-focusable sections',async()=>{
 for(const route of ['/privacy','/v1/privacy','/offer','/refunds','/funnel/privacy']){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200,route);
  const nodes=elements(html);
  const toc=nodes.find(node=>node.tag==='nav'&&(hasClass(node,'prepared-shortcuts')||hasClass(node,'ml-legal-toc')));
  assert.ok(toc,route);
  const links=nodes.filter(node=>node.tag==='a'&&node.parent===toc);
  assert.ok(links.length>=4,route);
  for(const link of links){
   const id=decodeURIComponent(link.attrs.href.slice(1));
   const target=nodes.find(node=>node.attrs.id===id);
   assert.ok(target?.attrs.tabindex==='-1'||target?.tag==='button',route+'#'+id);
  }
 }
});

test('contact choices and service shortcuts link to the right actions',async()=>{
 const routes=['/contact','/about','/sign-up','/hotel-automation','/pricing'];
 for(const route of routes){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200,route);
  const nodes=elements(html);
  const body=nodes.find(node=>hasClass(node,'service-layout'));
  assert.ok(body,route);
  const navigation=nodes.find(node=>hasClass(node,'prepared-shortcuts')&&node.parent===body.parent);
  assert.ok(navigation,route);
  for(const link of nodes.filter(node=>node.tag==='a'&&node.parent===navigation&&node.attrs.href.startsWith('#'))){
   const id=decodeURIComponent(link.attrs.href.slice(1));
   const targets=nodes.filter(node=>node.attrs.id===id);
   assert.equal(targets.length,1,route+'#'+id);
   assert.equal(targets[0].attrs.tabindex,'-1',route+'#'+id);
  }
  if(route!=='/contact')continue;
  const mainContent=elements(inner(html,body));
  const channelSection=mainContent.find(node=>hasClass(node,'contact-channels'));
  const channelLinks=elements(inner(inner(html,body),channelSection)).filter(node=>node.tag==='a');
  assert.deepEqual(channelLinks.map(node=>node.attrs.href),['https://t.me/vdalo_support','tel:+380939082254','mailto:info@vdalo.tech']);
  const request=mainContent.find(node=>node.attrs.id==='contact-request');
  assert.ok(mainContent.some(node=>node.tag==='button'&&node.parent===request&&node.attrs['data-open']==='audit'));
 }
});

test('404 recovery offers help and the article guide stylesheet is publicly served',async()=>{
 const missing=await renderRouteForReview('/vdalo-qa-not-a-page');
 assert.equal(missing.status,404);
 assert.match(missing.html,/content="noindex,follow"/);
 assert.match(missing.html,/href="\/help">Довідковий центр/);
 const style=await renderRouteForReview('/v1/article-guides.css');
 assert.equal(style.status,200);
 assert.match(style.html,/\.reader-quick-guide/);
});

test('the public offer retains the readable partnership note after rendering',async()=>{
 const {status,html}=await renderRouteForReview('/offer');
 assert.equal(status,200);
 const nodes=elements(html);
 const note=nodes.find(node=>hasClass(node,'legal-partnership-note'));
 assert.equal(note?.parent?.tag,'main');
 assert.match(textOf(inner(html,note)),/безкоштовну базову версію.*одним або двома номерами чи будинками.*розроблено за підтримки/i);
 const link=nodes.find(node=>node.tag==='a'&&node.parent===note);
 assert.equal(link?.attrs.href,'https://fbd-ua.org/');
 assert.equal(textOf(inner(html,link)),'ГО «Формула Бізнес-Розвитку»');
});
