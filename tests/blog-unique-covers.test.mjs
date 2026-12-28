import {pmsLaunchGuides} from '../versions/v1/pms-launch-guides.mjs';
import {preopeningGuides} from '../versions/v1/preopening-guides.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {renderRouteForReview} from '../scripts/review-render.mjs';
import {characterArticleCaptions} from '../versions/v1/character-article-captions.mjs';
import {overbookingArticles} from '../versions/v1/overbooking-articles.mjs';
import {siteBookingGuides} from '../versions/v1/site-booking-guides.mjs';
import {editorialColumns,editorialGuides} from '../versions/v1/editorial-columns.mjs';

import {occupancyGuides} from '../versions/v1/occupancy-guides.mjs';
import {bookingUaGuides} from '../versions/v1/booking-ua-guides.mjs';
const expectedBlogCards=77+siteBookingGuides.length+bookingUaGuides.length+occupancyGuides.length+preopeningGuides.length+pmsLaunchGuides.length;
async function fullBlogCatalog(){
 const home=await renderRouteForReview('/blog');
 assert.equal(home.status,200);
 const sections=[...home.html.matchAll(/<section class="blog-category-section" id="([^"]+)"/g)];
 const pages=[];
 const visited=new Set();
 for(const [,topic] of sections){
  let route='/blog?topic='+topic;
  while(route){
   assert.ok(!visited.has(route),route);
   visited.add(route);
   const {html,status}=await renderRouteForReview(route);
   assert.equal(status,200,route);
   assert.ok(html.includes('href="https://www.vdalo.tech'+route.replaceAll('&','&amp;')+'"'),route);
   pages.push(html);
   route=decode(html.match(/<a href="([^"]+)"[^>]* rel="next"/)?.[1]||'');
  }
 }
 const html=pages.join('');
 const slugs=new Set([...html.matchAll(/<a class="blog-featured" href="([^"]+)"/g)].map(m=>m[1]));
 assert.equal(slugs.size,expectedBlogCards);
 for(const slug of slugs)assert.ok(home.html.includes('href="'+slug+'"'),slug);
 return {html,status:home.status};
}

const decode=value=>value.replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const attr=(tag,name)=>decode(tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1]||'');

test('HTML entities are decoded only once',()=>{
 assert.equal(decode('&amp;lt;'), '&lt;');
 assert.equal(decode('&lt;'), '<');
});

test('editorial columns link their guides without presenting fictional hosts as authors',async()=>{
 const origin='https://www.vdalo.tech';
 const [blog,directory,sitemap]=await Promise.all(['/blog','/authors','/sitemap.xml'].map(route=>renderRouteForReview(route)));
 assert.equal(editorialColumns.length,9);
 assert.equal(new Set(editorialGuides.map(guide=>guide.slug)).size,9);
 for(const column of editorialColumns){
  const guide=editorialGuides.find(article=>article.slug===column.articlePath);
  const [profile,article,avatar]=await Promise.all([column.profilePath,guide.slug,column.image].map(route=>renderRouteForReview(route)));
  for(const page of [profile,article])assert.equal(page.status,200);
  assert.equal(avatar.status,200,column.slug);
  assert.ok(blog.html.includes(`href="${column.profilePath}"`));
  assert.ok(directory.html.includes(`href="${column.profilePath}"`));
  for(const route of [column.profilePath,guide.slug])assert.ok(sitemap.html.includes(`<loc>${origin}${route}</loc>`),route);
  assert.ok(profile.html.includes(`href="${guide.slug}"`));
  assert.ok(profile.html.includes('href="/authors#editorial-columns"'));
  assert.ok(profile.html.includes(`<strong>${guide.headline}</strong>`));
  assert.ok(article.html.includes(`href="${column.profilePath}"`));
  assert.match(profile.html,/Вигаданий редакційний персонаж/);
  assert.match(article.html,/<a class="reader-author" href="\/authors">[\s\S]*?<strong>Редакція VDALO<\/strong>/);
  const graph=html=>[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(([,json])=>JSON.parse(json)['@graph']);
  assert.ok(!graph(profile.html).some(node=>node['@type']==='Person'&&node.name===column.name),column.slug);
  const post=graph(article.html).find(node=>node['@type']==='BlogPosting');
  assert.deepEqual(post.author,{'@type':'Organization',name:'Редакція VDALO',url:origin+'/authors'});
  assert.equal(post.datePublished,'2026-12-03',guide.slug);
  assert.match(article.html,/<time datetime="2026-12-03">Опубліковано 3 грудня 2026/);
 }
});

test('blog cards have distinct, descriptive image files',async()=>{
 const {status,html}=await fullBlogCatalog();
 assert.equal(status,200);
 const cards=[...html.matchAll(/<a class="blog-featured" href="([^"#]+)">(<img\b[^>]*>)/g)];
 assert.equal(cards.length,expectedBlogCards);
 const seen=new Map();
 for(const [,slug,img] of cards){
  const src=attr(img,'src');
  assert.ok(src,slug);
  assert.ok(attr(img,'alt').trim(),slug);
  assert.ok(!seen.has(src),`${slug} shares ${src} with ${seen.get(src)}`);
  seen.set(src,slug);
 }
});

test('blog covers have the assigned caption and match their card alternatives',async()=>{
 const {html}=await fullBlogCatalog();
 const cards=[...html.matchAll(/<a class="blog-featured" href="([^"#]+)">(<img\b[^>]*>)/g)];
 assert.equal(cards.length,expectedBlogCards);
 for(const [,slug,img] of cards){
  const page=await renderRouteForReview(slug);
  assert.equal(page.status,200,slug);
  const [,cover,caption]=page.html.match(/<figure class="article-cover">\s*(<img\b[^>]*>)(?:<figcaption>([^<]*)<\/figcaption>)?/)??[];
  assert.equal(caption ? decode(caption) : undefined,characterArticleCaptions[slug],slug);
  assert.ok(cover,slug);
  assert.ok(attr(cover,'alt').trim(),slug);
  assert.equal(attr(cover,'alt'),attr(img,'alt'),slug);
 }
});

test('all blog and case covers match their cards and use distinct image files',async()=>{
 const blog=(await fullBlogCatalog()).html;
 const cases=(await renderRouteForReview('/cases')).html;
 const articleCards=[...blog.matchAll(/<a class="blog-featured" href="([^"#]+)">(<img\b[^>]*>)/g)];
 const caseCards=[...cases.matchAll(/<a class="case-card-image" href="([^"#]+)"[^>]*>\s*(<img\b[^>]*>)/g)];
 assert.equal(articleCards.length,expectedBlogCards);
 assert.equal(caseCards.length,6);
 const hashes=new Set();
 for(const [,slug,img] of [...articleCards,...caseCards]){
  const src=attr(img,'src');
  const canonicalSrc=src.startsWith('/v1/')?src:`/v1${src}`;
  const {status,html}=await renderRouteForReview(slug);
  assert.equal(status,200,slug);
  const cover=html.match(/<figure class="article-cover">\s*(<img\b[^>]*>)/)?.[1];
  assert.ok(cover,slug);
  const coverSrc=attr(cover,'src');
  assert.equal(coverSrc.startsWith('/v1/')?coverSrc:`/v1${coverSrc}`,canonicalSrc,slug);
  assert.ok(attr(img,'alt').trim(),slug);
  assert.equal(attr(cover,'alt'),attr(img,'alt'),slug);
  const og=[...html.matchAll(/<meta property="og:image" content="([^"]*)"/g)].map(match=>decode(match[1]));
  assert.deepEqual(og,[`https://www.vdalo.tech${canonicalSrc}`],slug);
  assert.equal((await renderRouteForReview(canonicalSrc)).status,200,slug);
  const data=await readFile(new URL(`../versions/v1/public${canonicalSrc.replace('/v1','')}`,import.meta.url));
  const hash=createHash('sha256').update(data).digest('hex');
  assert.ok(!hashes.has(hash),`${slug}: duplicate cover`);
  hashes.add(hash);
 }
});

test('new covers are consistent in cards, articles and social metadata',async()=>{
 const blog=(await fullBlogCatalog()).html;
 const slugs=[...pmsLaunchGuides.map(article=>article.slug),...preopeningGuides.map(article=>article.slug),...occupancyGuides.map(article=>article.slug),...bookingUaGuides.map(article=>article.slug),...overbookingArticles.map(article=>article.slug),...siteBookingGuides.map(article=>article.slug),'/blog/qr-kody-dlya-restoranu'];
 const hashes=new Set();
 for(const slug of slugs){
  const card=[...blog.matchAll(/<a class="blog-featured" href="([^"#]+)">(<img\b[^>]*>)/g)].find(match=>match[1]===slug);
  assert.ok(card,slug);
  const src=attr(card[2],'src');
  const expected=src.startsWith('/v1/')?src:`/v1${src}`;
  const {status,html}=await renderRouteForReview(slug);
  assert.equal(status,200,slug);
  const cover=html.match(/<figure class="article-cover">\s*(<img\b[^>]*>)/)?.[1];
  assert.ok(cover,slug);
  const coverSrc=attr(cover,'src');
  assert.equal(coverSrc.startsWith('/v1/')?coverSrc:`/v1${coverSrc}`,expected,slug);
  assert.equal(attr(cover,'alt'),attr(card[2],'alt'),slug);
  const imageUrl=`https://www.vdalo.tech${expected}`;
  const og=[...html.matchAll(/<meta property="og:image" content="([^"]*)"/g)].map(match=>decode(match[1]));
  assert.deepEqual(og,[imageUrl],slug);
  assert.ok(html.includes(`<meta name="twitter:image" content="${imageUrl}">`),slug);
  const schemas=[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(match=>JSON.parse(match[1]));
  const post=schemas.flatMap(schema=>schema['@graph']??[schema]).find(node=>node['@type']==='BlogPosting');
  assert.ok(post,slug);
  assert.ok((Array.isArray(post.image)?post.image:[post.image]).includes(imageUrl),slug);
  if(siteBookingGuides.some(guide=>guide.slug===slug)){
   assert.equal(post.datePublished,'2026-12-13',slug);
   assert.match(html,/<time datetime="2026-12-13">Опубліковано 13 грудня 2026/u,slug);
  }
  assert.equal((await renderRouteForReview(expected)).status,200,slug);
  const image=await readFile(new URL(`../versions/v1/public${expected.replace('/v1','')}`,import.meta.url));
  const hash=createHash('sha256').update(image).digest('hex');
  assert.ok(!hashes.has(hash),`${slug}: duplicate image bytes`);
  hashes.add(hash);
 }
});
