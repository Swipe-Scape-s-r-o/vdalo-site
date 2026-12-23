import test from 'node:test';
import assert from 'node:assert/strict';
import {renderRouteForReview} from '../scripts/review-render.mjs';
import {preopeningGuides as guides} from '../versions/v1/preopening-guides.mjs';

const origin='https://www.vdalo.tech';
const sources=[
 'opening-hotel-operations',
 'yak-pryimaty-peredoplatu-za-broniuvannia-hoteliu',
 'mezhy-tsiny-avtopilota-hoteliu',
 'broniuvannia-z-instagram-dlia-hoteliu',
 'priami-broniuvannia-kotedzhiv-i-hlempinhu',
 'hotel-spa-upsell'
];

test('preopening guides have canonical links, consistent metadata and contextual paths in both directions',async()=>{
 const sitemap=(await renderRouteForReview('/sitemap.xml')).html;
 const targets=new Set();
 const [pillar]=guides;
 assert.equal(guides.length,sources.length);
 for(const key of ['title','headline','description','image'])assert.equal(new Set(guides.map(g=>g[key])).size,guides.length);
 for(const [i,g] of guides.entries()){
  const {html,status}=await renderRouteForReview(g.slug);
  assert.equal(status,200);
  assert.ok(sitemap.includes('<loc>'+origin+g.slug+'</loc>'));
  assert.ok(html.includes('<link rel="canonical" href="'+origin+g.slug+'">'));
  assert.ok(html.includes('name="robots" content="index,follow"'));
  assert.equal(html.match(/<h1\b/g)?.length,1);
  assert.ok(html.includes('<title>'+g.title+'</title>'));
  assert.ok(html.includes('name="description" content="'+g.description+'"'));
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const post=graph.find(x=>x['@type']==='BlogPosting');
  assert.equal(post.url,origin+g.slug);
  assert.equal(post.headline,g.headline);
  assert.ok(html.includes('<time datetime="'+post.datePublished+'">'));
  assert.ok(html.includes('property="og:image" content="'+post.image[0]+'"'));
  assert.ok(graph.some(x=>x['@type']==='BreadcrumbList'));
  const inbound=await renderRouteForReview('/blog/'+sources[i]);
  assert.ok(inbound.html.includes('href="'+g.slug+'"'),sources[i]);
  for(const other of i?[pillar]:guides.slice(1))assert.ok(g.body.includes(']('+other.slug+')'));
  for(const [,url] of g.body.matchAll(/(?<!!)\[[^\]]+\]\((\/[^)]+)\)/g)){
   assert.notEqual(url,g.slug);
   assert.ok(html.includes('href="'+url+'"'),url);
   targets.add(url);
  }
  targets.add(g.nextAction.href);
 }
 for(const target of targets){
  const [path,id]=target.split('#');
  const {html,status}=await renderRouteForReview(path);
  assert.equal(status,200,path);
  if(id)assert.ok(html.includes('id="'+id+'"'),target);
  assert.ok(html.includes('rel="canonical" href="'+origin+path+'"'),target);
 }
});
