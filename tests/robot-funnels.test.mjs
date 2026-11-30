import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';
import path from 'node:path';
import {Readable} from 'node:stream';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {renderRobotFunnel,robotFunnelAssetRoot,robotFunnelCodes,robotFunnelRoutes,robotFunnelLegacyRoutes} from '../microlandings/robot-funnels.mjs';
import {handleTop5Lead} from '../microlandings/top5-leads.mjs';

test('guest communication short links use current onboarding and do not embed legacy chatbot offers',async()=>{
 for(const [code,heading] of [['q4','Відповіді до приїзду'],['q4b','Відповіді до приїзду'],['q5','Усе потрібне для прибуття ввечері']]){
  const html=await renderRobotFunnel(code,new URLSearchParams('v=1'));
  assert.ok(html.includes(`<h2>${heading}</h2>`),code);
  assert.doesNotMatch(html,/<video\b|q4-faq-v1|q5-night-v[13]/,code);
  assert.match(html,/id="lead-form"/,code);
 }
});

const expectedCodes=['q1','q1b','q2','q3','q4','q4b','q5','q6','q7','q7b','q8','q9','q10'];
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));

test('all robot funnels render with lean property and contact fields, no city or setup discount',async()=>{
 assert.deepEqual([...robotFunnelCodes].sort(),[...expectedCodes].sort());
 for(const code of expectedCodes){
  const html=await renderRobotFunnel(code,new URLSearchParams());
  const form=html.slice(html.indexOf('<dialog'),html.indexOf('</dialog>')+9);
  assert.match(html,/<meta name="robots" content="noindex,nofollow">/,code);
  assert.match(form,/name="hotel"/,code);
  assert.match(form,/name="name"/,code);
  assert.match(form,/name="email"/,code);
  assert.match(form,/name="phone"/,code);
  assert.doesNotMatch(form,/name="location"|Місто|Тип об’єкта|Кількість номерів/,code);
  assert.doesNotMatch(html,/безкоштовне налаштування|налаштування безкоштовно/i,code);
  if(['q6','q9'].includes(code))assert.match(html,/За бажанням оберіть відповіді/);
 }
});

test('guest communication funnels describe the available guest page and show AI status',async()=>{
 for(const [code, action] of [['q4','Обговорити відповіді для гостей'],['q4b','Обговорити гостьову сторінку'],['q5','Обговорити нічні інструкції']]){
  const html=await renderRobotFunnel(code,new URLSearchParams());
  assert.ok(html.includes(action),code);
  assert.match(html,/Гостьовий AI-помічник[^<]+у розробці/,code);
  assert.doesNotMatch(html,/Налаштуйте (?:чат-бота|нічного бота)|Чат-бот «Вдало» відповідає/,code);
 }
});

test('robot funnel contact forms never fall back to GET or expose contacts in the URL',async()=>{
 for(const code of expectedCodes){
  const html=await renderRobotFunnel(code,new URLSearchParams());
  const form=html.match(/<form id="lead-form"[^>]*>/)?.[0];
  assert.ok(form,`${code}: lead form is rendered`);
  assert.match(form,/\bmethod="post"/i,`${code}: uses POST`);
  assert.match(form,/\baction="\/api\/funnels\/top5"/i,`${code}: targets the existing lead endpoint`);
 }
});

test('public SMS slugs fit in two characters and keep legacy campaign codes mapped',async()=>{
 assert.equal(robotFunnelRoutes.size,13);
 for(const [slug,code] of robotFunnelRoutes){
  assert.ok(slug.length<=2,`/${slug} exceeds the SMS slug limit`);
  assert.ok(robotFunnelCodes.has(code),`${slug} points to unknown funnel code ${code}`);
  const html=await renderRobotFunnel(code,new URLSearchParams());
  assert.match(html,new RegExp(`<body data-code="${code}">`));
 }
 assert.deepEqual([...robotFunnelLegacyRoutes],[['q1b','qa'],['q4b','qb'],['q7b','qc'],['q10','qd']]);
});

test('video assets referenced by the manifest exist and support accessible, reduced-motion playback',async()=>{
 const manifest=JSON.parse(await readFile(path.join(robotFunnelAssetRoot,'videos.json'),'utf8'));
 for(const item of manifest){
  for(const file of Object.values(item.files))await access(path.join(robotFunnelAssetRoot,file));
 }
 const q1=await renderRobotFunnel('q1',new URLSearchParams());
 assert.match(q1,/<video[^>]*controls[^>]*>/);
 assert.doesNotMatch(q1,/<video[^>]*autoplay/);
 assert.doesNotMatch(q1,/<video[^>]*loop/);
 const client=await readFile(path.join(root,'microlandings','public','robot-funnels.js'),'utf8');
 assert.match(client,/prefers-reduced-motion: reduce/);
 assert.match(client,/video_complete/);
 assert.match(client,/if\(!success\.hidden\)\{step1\.hidden=true;step2\.hidden=true;success\.focus\(\);return;\}/);
});

test('robot funnel analytics includes page context and excludes visitor-entered answers',async()=>{
 const client=await readFile(path.join(root,'microlandings','public','robot-funnels.js'),'utf8');
 assert.match(client,/page_path:location\.pathname,page_title:document\.title/);
 assert.match(client,/send\('form_step1_done'\)/);
 assert.match(client,/send\('questions_done',\{answer_count:2\}\)/);
 assert.match(client,/send\('calc_result',\{calculator_type:'commission'\}\)/);
 assert.doesNotMatch(client,/send\('form_step1_done',\{property_name:/);
 assert.doesNotMatch(client,/send\('questions_done',\{answers:/);
 assert.doesNotMatch(client,/send\('calc_result',\{calculator:/);
});

test('default contact choice matches the channel submitted by the form and errors are screen-reader linked',async()=>{
 const html=await renderRobotFunnel('q1',new URLSearchParams());
 const client=await readFile(path.join(root,'microlandings','public','robot-funnels.js'),'utf8');
 const styles=await readFile(path.join(root,'microlandings','public','robot-funnels.css'),'utf8');
 assert.match(html,/data-name="contact_method">[\s\S]*?<button[^>]*class="chip selected"[^>]*aria-pressed="true"[^>]*data-value="phone"/);
 assert.match(client,/answers\.contact_method\|\|'phone'/);
 assert.match(client,/aria-invalid/);
 assert.match(client,/aria-describedby/);
 assert.match(client,/form\.elements\.hotel\.focus\(\)/);
 assert.match(client,/field\.checkValidity\(\)/);
 assert.doesNotMatch(client,/api\/tourist-tax\/calculate/);
 assert.doesNotMatch(client,/toISOString\(\)\.slice\(0,10\)/);
 assert.match(client,/Це не прогноз доходу/);
 assert.match(styles,/\.icon-btn\{[^}]*width:44px;height:44px/);
 assert.match(styles,/\.chip\{[^}]*min-height:44px/);
});

test('robot funnel accepts only object name and contact, then sends a captured lead with Callo attribution',async()=>{
 const request=Readable.from([JSON.stringify({
  name:'Тест',email:'qa@example.com',phone:'+380501234567',hotel:'Тестова садиба',contact_method:'phone',consent:true,
  funnel:'overbook',source:'sms',code:'q1',page_format:'video',submission_stage:'details_complete',
  submission_id:'b1bf0352-0379-4f04-9fc4-f96d6b918736',t:'callo-token',
 })]);
 request.method='POST';request.headers={'content-type':'application/json',host:'localhost'};request.socket={remoteAddress:'robot-funnel-test'};
 let status,response,payload;
 const res={writeHead(code){status=code;},end(body){response=JSON.parse(body);}};
 await handleTop5Lead(request,res,{
  env:{VDALO_TRIAL_WEBHOOK_URL:'https://receiver.example.invalid/leads'},
  sendRequest:async(_url,options)=>{payload=JSON.parse(options.body);return new Response(JSON.stringify({ok:true}),{status:200});},
 });
 assert.equal(status,200);
 assert.equal(response.ok,true);
 assert.equal(payload.event_type,'lead_captured');
 assert.equal(payload.source_system,'vdalo-robot-funnels');
 assert.equal(payload.contact.hotel_name,'Тестова садиба');
 assert.equal(payload.attribution.contact_tag,'callo-token');
 assert.equal('location' in payload.contact,false);
 assert.equal('property_type' in payload.contact,false);
 assert.equal('room_range' in payload.contact,false);
});
