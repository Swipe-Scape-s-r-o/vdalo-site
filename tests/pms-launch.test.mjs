import test from 'node:test';
import assert from 'node:assert/strict';
import {renderRouteForReview} from '../scripts/review-render.mjs';
import {pmsLaunchGuides as guides} from '../versions/v1/pms-launch-guides.mjs';

const origin='https://www.vdalo.tech';
const sources=["opening-hotel-operations","group-bookings-rooming-list","vartist-stvorennia-saitu-hoteliu","night-audit-hotel","kanal-ne-prodaie-shablon-intsydentu","yak-pryiniaty-zminu-na-retseptsii","matrytsia-rolei-apartamenty-kilka-adres","yak-zviryty-folio-gostia"];

test('pms-launch guides have canonical links, consistent metadata and contextual paths in both directions',async()=>{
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
  assert.ok(post.datePublished);
  assert.ok(html.includes('<time datetime="'+post.datePublished+'">'));
  assert.ok(html.includes('property="og:image" content="'+post.image[0]+'"'));
  assert.ok(graph.some(x=>x['@type']==='BreadcrumbList'));
  const inbound=await renderRouteForReview('/blog/'+sources[i]);
  assert.ok(inbound.html.includes('href="'+g.slug+'"'),sources[i]);
  for(const other of i?[pillar]:guides.slice(1))assert.ok(g.body.includes(']('+other.slug+')'));
  for(const [,url] of g.body.matchAll(/(?<!!)\[[^\]]+\]\((\/[^)]+)\)/g)){
   assert.notEqual(url,g.slug);
   assert.ok(html.includes('href="'+url+'"'),url);
   if(!url.startsWith('/downloads/'))targets.add(url);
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

test('automation opens with the full PMS series and all six worksheets are downloadable',async()=>{
 const {html}=await renderRouteForReview('/blog?topic=automation');
 const cards=[...html.matchAll(/class="blog-featured" href="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(cards,[guides[0].slug,'/blog/trendy-gotelnoho-biznesu',...guides.slice(1).map(g=>g.slug)]);
 const files=new Set();
 for(const g of guides){
  const words=g.body.replace(/^!.*$/gm,'').replace(/\]\([^)]+\)/g,']').match(/\p{L}+(?:[’'-]\p{L}+)*/gu);
  assert.ok(words.length >= (g.pillar?3000:1500),g.slug);
  assert.doesNotMatch(JSON.stringify(g),/\u2014|\.\.\/attachments|\]\(\d+\.md\)/u);
  const page=(await renderRouteForReview(g.slug)).html;
  const [figure]=Object.keys(g.figures);
  assert.ok(page.includes(figure),g.slug);
  assert.ok(page.includes(g.nextAction.location));
  for(const [,url] of g.body.matchAll(/\]\((\/downloads\/hotel\/[^)]+)\)/g)){
   const {getPublicResource}=await import('../versions/v1/resource-library.mjs');
   const response=await getPublicResource(url.split('/').pop());
   assert.ok(response.data.length>500);
   assert.match(response.type,/^(text\/plain|application\/vnd\.openxmlformats)/);
   files.add(url);
  }
 }
 assert.equal(files.size,6);
});
