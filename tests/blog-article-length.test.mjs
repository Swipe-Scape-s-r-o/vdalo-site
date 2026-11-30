import test from 'node:test';
import assert from 'node:assert/strict';
import {articleGuides} from '../versions/v1/article-guides.mjs';
import {elements,hasClass,inner,textOf} from '../versions/v1/content-revisions/html-fragments.mjs';
import {renderRouteForReview} from '../scripts/review-render.mjs';

const pillarArticles=new Set([
 '/blog/shcho-take-pms-dlya-gotelyu',
 '/blog/yak-obraty-pms-dlya-gotelyu',
 '/blog/qr-kody-dlya-goteliv',
 '/blog/overbuking-u-goteli',
]);

test('reviewed articles meet editorial word counts in the rendered body',async()=>{
 const failures=[];
 for(const route of articleGuides.keys()){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200,route);
  const nodes=elements(html);
  const body=nodes.find(node=>hasClass(node,'article-body'));
  assert.ok(body,route);
  const words=textOf(inner(html,body)).match(/[\p{L}\p{N}]+(?:[’ʼ'-][\p{L}\p{N}]+)*/gu)?.length??0;
  const minimum=pillarArticles.has(route)?3000:1500;
  if(words<minimum)failures.push({route,words,minimum});
  assert.equal(nodes.filter(node=>hasClass(node,'reader-quick-guide')).length,1,route);
 }
 assert.deepEqual(failures,[]);
});
