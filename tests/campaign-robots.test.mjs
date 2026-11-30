import test from 'node:test';
import assert from 'node:assert/strict';
import {renderCalculator,renderVideoLanding} from '../microlandings/top5.mjs';

function assertSingleCampaignRobots(html,route){
 const directives=[...html.matchAll(/<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']+)["'][^>]*>/gi)].map(match=>match[1]);
 assert.deepEqual(directives,['noindex,nofollow'],`${route} should render one clear noindex directive`);
}

test('all hotel calculators contain exactly one noindex robots directive',async()=>{
 for(let id=1;id<=5;id++)assertSingleCampaignRobots(await renderCalculator(new URLSearchParams(),`/k${id}`),`/k${id}`);
});

test('video campaign route contains exactly one noindex robots directive',async()=>{
 assertSingleCampaignRobots(await renderVideoLanding(new URLSearchParams(),'/53'),'/53');
});

test('mobile campaign grid constrains its column and children to the viewport',async()=>{
 const html=await renderVideoLanding(new URLSearchParams(),'/50');
 assert.match(html,/@media\(max-width:860px\)\{\.go-campaign\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
 assert.match(html,/\.go-campaign>\*\{min-width:0;max-width:100%\}/);
 assert.match(html,/\.go-campaign:not\(\.is-ended\)>\.go-right\{display:grid!important;grid-template-columns:minmax\(0,1fr\)/);
 assert.match(html,/\.go-campaign:not\(\.is-ended\) \.go-video\{position:relative;inset:auto;left:auto;top:auto;right:auto;bottom:auto;transform:none/);
 assert.match(html,/\.go-campaign:not\(\.is-ended\) \.go-side\{display:grid;grid-template-columns:minmax\(0,1fr\);justify-items:start;gap:9px;width:100%;min-width:0;max-width:100%;text-align:left\}/);
});

test('standard video landings render the headline and CTA ahead of playback',async()=>{
 const result=await renderVideoLanding(new URLSearchParams(),'/1');
 assert.match(result,/<main class="go go-video-intro" id="go">/);
 assert.match(result,/<h1 id="go-h1">Бронювання й контроль номерів у готелі<\/h1>/);
 assert.match(result,/\.go-video-intro \.go-cta\{opacity:1;visibility:visible;pointer-events:auto\}/);
 assertSingleCampaignRobots(result,'/1');
 for(const route of ['/3','/9','/34','/35']){
  const excluded=await renderVideoLanding(new URLSearchParams(),route);
  assert.doesNotMatch(excluded,/go-video-intro/,route);
 }
});

test('video layout offers the action before the player and labels pricing by topic',async()=>{
 const pricing=await renderVideoLanding(new URLSearchParams(),'/10');
 const main=pricing.slice(pricing.indexOf('<main '),pricing.indexOf('</main>'));
 assert.match(main,/<h1 id="go-h1">З чого складається вартість VDALO<\/h1>/);
 assert.match(main,/<video id="go-mp4" class="go-mp4" controls muted playsinline/);
 assert.ok(main.indexOf('id="go-cta"')<main.indexOf('id="go-mp4"'));
 assert.match(main,/id="go-media-note" role="status"/);
 assert.match(pricing,/fetch\('\/api\/funnels\/top5'/);
 assert.doesNotMatch(pricing,/emit\('lead', data\);/);
 const campaign=await renderVideoLanding(new URLSearchParams(),'/53');
 assert.ok(campaign.indexOf('id="go-cta"')<campaign.indexOf('id="go-vdv"'));
});

test('each calculator has an immediate request action and a close control for touch',async()=>{
 for(let id=1;id<=5;id++){
  const html=await renderCalculator(new URLSearchParams(),`/k${id}`);
  assert.match(html,/<div class="k-hero-action">\s*<button[^>]*data-open/);
  assert.ok(html.indexOf('class="k-hero-action"')<html.indexOf('id="k-form"'));
  assert.match(html,/id="go-close" type="button" aria-label="Закрити форму"/);
 }
});

test('campaign CTA does not depend on the non-campaign MP4 variable',async()=>{
 const html=await renderVideoLanding(new URLSearchParams(),'/55');
 assert.match(html,/document\.getElementById\('go-video-name'\)\.value = '' \|\| vdv\.dataset\.scenario;/);
 assert.match(html,/<input type="hidden" name="watched" id="go-watched">/);
 assert.match(html,/document\.getElementById\('go-watched'\)\.value = watched;/);
 assert.doesNotMatch(html,/document\.getElementById\('go-video-name'\)\.value = mp4 \?/);
 assert.match(html,/vdalo-videos-more\.js\?v=8/);
});

test('non-campaign MP4 route retains its selected video name',async()=>{
 const html=await renderVideoLanding(new URLSearchParams(),'/10');
 assert.match(html,/document\.getElementById\('go-video-name'\)\.value = 'p-pricing' \|\| vdv\.dataset\.scenario;/);
});

test('more-videos script does not call the private foot helper from another script',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../microlandings/public/top5/vdalo-videos-more.js',import.meta.url),'utf8');
 assert.doesNotMatch(source,/(?<![\w$.])foot\s*\(/);
 assert.match(source,/Кількість дзвінків у сцені наведена для ілюстрації/);
});
