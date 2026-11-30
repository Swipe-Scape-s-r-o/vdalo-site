import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {articleGuides} from '../versions/v1/article-guides.mjs';
import {renderArticleMarkdown} from '../versions/v1/article-markdown.mjs';
import {editorialColumns} from '../versions/v1/editorial-columns.mjs';
import {elements,hasClass,inner,textOf} from '../versions/v1/content-revisions/html-fragments.mjs';
import {renderRouteForReview} from '../scripts/review-render.mjs';

const pillarArticles=new Set([
 '/blog/shcho-take-pms-dlya-gotelyu',
 '/blog/yak-obraty-pms-dlya-gotelyu',
 '/blog/qr-kody-dlya-goteliv',
 '/blog/overbuking-u-goteli',
]);

const countWords=html=>textOf(html).match(/[\p{L}\p{N}]+(?:[’ʼ'-][\p{L}\p{N}]+)*/gu)?.length??0;

test('reviewed articles meet editorial word counts in the rendered body',async()=>{
 const failures=[];
 for(const route of articleGuides.keys()){
  const {status,html}=await renderRouteForReview(route);
  assert.equal(status,200,route);
  const nodes=elements(html);
  const body=nodes.find(node=>hasClass(node,'article-body'));
  assert.ok(body,route);
  const words=countWords(inner(html,body));
  const minimum=pillarArticles.has(route)?3000:1500;
  if(words<minimum)failures.push({route,words,minimum});
  assert.equal(nodes.filter(node=>hasClass(node,'reader-quick-guide')).length,1,route);
 }
 assert.deepEqual(failures,[]);
});

test('column articles meet the minimum without shared page content',async()=>{
 const failures=[];
 for(const column of editorialColumns){
  const source=new URL(`../versions/v1/content/editorial-columns/${column.guide.slug}.md`,import.meta.url);
  const markdown=await readFile(source,'utf8');
  const body=markdown.replace(/^\uFEFF?# [^\r\n]+\r?\n/,'');
  const words=countWords(renderArticleMarkdown(body).html);
  if(words<1500)failures.push({route:column.articlePath,words,minimum:1500});
 }
 assert.deepEqual(failures,[]);
});
