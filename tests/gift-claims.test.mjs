import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { addGiftMonths, chooseGift, handleGiftRequest } from '../versions/v1/gift-claims.mjs';
import { intakeAlertText, intakeEventText, parseSiteIntake } from './fixtures/deployed-crm-intake-20261018.mjs';

function giftRequester(deps, remoteAddress) {
 return async (path, { method = 'POST', json, cookie, origin } = {}) => {
  const req = Readable.from(json ? [JSON.stringify(json)] : []);
  req.method = method;
  req.socket = { remoteAddress };
  req.headers = { host: 'vdalo.test', 'content-type': 'application/json', cookie, origin };
  let response;
  await handleGiftRequest(req, { writeHead(status, headers) { response = { status, headers }; }, end(data) { response.data = response.headers['Content-Type'].startsWith('application/json') ? JSON.parse(data) : data; } }, path, deps);
  return response;
 };
}

test('server uses the agreed distribution over all 100 possible draw tickets', () => {
 const counts = {};
 for (let ticket = 0; ticket < 100; ticket++) {
  const { id } = chooseGift(ticket);
  counts[id] = (counts[id] ?? 0) + 1;
 }
 assert.deepEqual(counts, { 'pms-month': 6, 'direct-booking': 3, 'guest-page': 9, 'guest-journey': 17, 'pms-7': 40, 'pms-16': 25 });
 assert.equal(addGiftMonths('2026-01-31', 1), '2026-02-28');
 assert.equal(addGiftMonths('2024-02-29', 12), '2025-02-28');
});

test('rerolls remain available and CRM receives the prize from the signed draw with the claim', async () => {
 let time = Date.parse('2026-12-03T10:00:00Z');
 let ticket = 99;
 let acknowledge = false;
 let deferDelivery;
 const deliveries = [];
 const deps = {
  env: { VDALO_WEBHOOK_BEARER_TOKEN: 'test-secret-with-at-least-thirty-two-characters', VDALO_AUDIT_WEBHOOK_URL: 'https://receiver.example.invalid/leads' },
  now: () => time, drawTicket: () => ticket,
  sendRequest: async (target, call) => {
   assert.equal(target, deps.env.VDALO_AUDIT_WEBHOOK_URL);
   deliveries.push({ id: call.headers['Idempotency-Key'], payload: JSON.parse(call.body) });
   if (deferDelivery) await deferDelivery;
   return new Response(JSON.stringify({ ok: acknowledge }), { status: 200 });
  }
 };
 const request = giftRequester(deps, 'gift-test');
 const claim = { name: 'Тест VDALO', contact: '050 123 45 67', consent: true, pain: 'підмінений подарунок', utm: { utm_source: 'qa' } };
 const drawn = await request('/api/gifts/draw');
 assert.match(drawn.headers['Set-Cookie'], /HttpOnly; SameSite=Lax/);
 assert.equal(drawn.data.prizeId, 'pms-16');
 assert.equal(drawn.data.title, 'Знижка 16% на базову PMS');
 assert.equal(drawn.data.detail, 'На 1 платний місяць');
 assert.equal(drawn.data.segment, 5);
 assert.equal(drawn.data.chance, undefined);
 ticket = 7;
 const redraw = await request('/api/gifts/draw', { cookie: drawn.headers['Set-Cookie'].split(';')[0] });
 assert.equal(redraw.data.prizeId, 'direct-booking');
 assert.notEqual(redraw.data.drawId,drawn.data.drawId);
 const cookie = redraw.headers['Set-Cookie'].split(';')[0];
 const selected = { ...claim, gift_prize_id: redraw.data.prizeId, gift_draw_id: redraw.data.drawId };
 assert.equal((await request('/api/gifts/claim', { cookie: cookie + 'a', json: selected })).status, 409);
 assert.equal((await request('/api/gifts/claim', { cookie, json: selected, origin: 'https://other.invalid' })).status, 403);
 assert.equal((await request('/api/gifts/claim', { cookie, json: { ...selected, gift_draw_id: drawn.data.drawId } })).data.code, 'gift_draw_changed');
 assert.equal((await request('/api/gifts/claim', { cookie, json: { ...selected, consent: false } })).status, 422);
 assert.equal((await request('/api/gifts/claim', { cookie, json: selected })).status, 502);
 assert.equal((await request('/gift-confirmation', { method: 'GET', cookie })).status, 303);
 assert.equal(deliveries.length, 1);
 acknowledge = true;
 let resume;
 deferDelivery = new Promise(resolve => { resume = resolve; });
 const retry = request('/api/gifts/claim', { cookie, json: selected });
 while (deliveries.length < 2) await new Promise(resolve => setImmediate(resolve));
 const concurrent = await request('/api/gifts/claim', { cookie, json: selected });
 assert.match(concurrent.data.message, /вже надсилається/);
 resume();
 const sent = await retry;
 assert.equal(sent.data.confirmation, '/gift-confirmation');
 deferDelivery = null;
 assert.equal(deliveries[0].id, deliveries[1].id);
 const intake = parseSiteIntake(deliveries[1].payload, deliveries[1].id);
 assert.equal(intake.utm.utm_source, 'qa');
 assert.match(intake.pain, /Сайт і модуль прямих бронювань/);
 assert.match(intake.pain, /1 місяць безкоштовно/);
 assert.match(intake.pain, /2027-01-03/);
 assert.match(intake.pain, /перевірити в CRM/);
 assert.doesNotMatch(intake.pain, /підмінений/);
 const receiptCookie = sent.headers['Set-Cookie'].split(';')[0];
 const receipt = await request('/gift-confirmation', { method: 'GET', cookie: receiptCookie });
 assert.equal(receipt.status, 200);
 assert.equal(receipt.headers['Cache-Control'], 'no-store');
 assert.match(receipt.data, /datetime="2027-01-03"/);
 assert.doesNotMatch(receipt.data, /050 123 45 67|Тест VDALO/);
 assert.match(receipt.data, /Команда VDALO перевірить умови участі/);
 assert.doesNotMatch(receipt.data, /Персональна гостьова сторінка|Що може випасти/);
 assert.equal((await request('/api/gifts/claim', { cookie: `${cookie}; ${receiptCookie}`, json: selected })).status, 200);
 assert.equal(deliveries.length, 2);
 ticket = 10;
 const another = await request('/api/gifts/draw', { cookie: `${cookie}; ${receiptCookie}` });
 assert.equal(another.data.prizeId, 'guest-page');
 const newCookie = another.headers['Set-Cookie'].split(';')[0];
 const samePhone = { ...claim, gift_prize_id: another.data.prizeId, gift_draw_id: another.data.drawId };
 assert.equal((await request('/api/gifts/claim', { cookie: `${newCookie}; ${receiptCookie}`, json: samePhone })).status, 200);
 assert.equal(deliveries.length, 3);
 assert.match(parseSiteIntake(deliveries[2].payload, deliveries[2].id).pain, /Персональна гостьова сторінка/);
 time = Date.parse('2027-01-04T10:00:00Z');
 assert.match((await request('/gift-confirmation', { method: 'GET', cookie: receiptCookie })).data, /Строк активації минув/);
});

test('existing intake renders the source and each prize in Telegram and the original note in CRM', async () => {
 const crmUrl = 'https://crm.example.invalid/lead/test';
 const env = { VDALO_FUNNEL_WEBHOOK_URL: 'https://receiver.example.invalid/leads' };
 for (const ticket of [0, 6, 9, 18, 35, 75]) {
  const prize = chooseGift(ticket);
  let intake;
  const request = giftRequester({
   env, drawTicket: () => ticket, sendRequest: async (target, call) => {
    assert.equal(target, env.VDALO_FUNNEL_WEBHOOK_URL);
    assert.equal(call.headers.Authorization, undefined);
    intake = parseSiteIntake(JSON.parse(call.body), call.headers['Idempotency-Key']);
    return new Response('{"ok":true}');
   }
  }, 'gift-telegram');
  const drawn = await request('/api/gifts/draw');
  const claim = await request('/api/gifts/claim', {
   cookie: drawn.headers['Set-Cookie'].split(';')[0],
   json: { name: 'Тест VDALO', contact: '+380000001185', consent: true, gift_prize_id: drawn.data.prizeId, gift_draw_id: drawn.data.drawId }
  });
  assert.equal(claim.status, 200);
  assert.equal(intake.label, `З колеса: ${prize.notification}`);
  assert.equal(intake.hotelName, null);
  assert.equal(intake.wantsTrial, false);
  const alert = intakeAlertText({ ...intake, leadUrl: crmUrl });
  assert.ok(alert.includes(`З колеса: ${prize.notification}`));
  assert.ok(alert.includes(crmUrl));
  assert.ok(intakeEventText(intake, false).includes(prize.title));
 }
});

test('a missing CRM channel still allows the draw and never confirms an undelivered application', async () => {
 const request = giftRequester({ env: {}, drawTicket: () => 10, sendRequest: () => assert.fail('unexpected delivery') }, 'gift-absent-receiver');
 const drawn = await request('/api/gifts/draw');
 assert.equal(drawn.status, 200);
 assert.equal(drawn.data.prizeId, 'guest-page');
 const claim = await request('/api/gifts/claim', {
  cookie: drawn.headers['Set-Cookie'].split(';')[0],
  json: { name: 'Тест VDALO', contact: '+380000001185', consent: true, gift_prize_id: drawn.data.prizeId, gift_draw_id: drawn.data.drawId }
 });
 assert.equal(claim.status, 503);
 assert.equal(claim.data.ok, false);
 assert.doesNotMatch(claim.headers['Set-Cookie'] || '', /vdalo_gift_receipt/);
});
