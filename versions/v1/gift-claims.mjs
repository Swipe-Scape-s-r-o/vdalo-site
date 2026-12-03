import { createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { giftPrizes, getGiftPrize, giftConfirmationPath, giftRulesPath, renderGiftPage } from './gift-campaign.mjs';
import { makePayload } from '../../microlandings/leads.mjs';
import { resolveLeadDestination, sendAcknowledgedLead } from '../../microlandings/legacy-delivery.mjs';
import { validateLead, limited } from './server.mjs';

const drawCookie = 'vdalo_gift_draw';
const receiptCookie = 'vdalo_gift_receipt';
const drawAge = 30 * 86400;
const receiptAge = 90 * 86400;
const kyivDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit' });
const sending = new Set();
const processSigningKey = randomBytes(32);

export function chooseGift(ticket) {
 let remaining = ticket;
 for (const prize of giftPrizes) {
  remaining -= prize.chance;
  if (remaining < 0) return prize;
 }
}

export function addGiftMonths(date, months) {
 const [year, month, day] = date.split('-').map(Number);
 const target = new Date(Date.UTC(year, month - 1 + months, 1));
 const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
 target.setUTCDate(Math.min(day, lastDay));
 return target.toISOString().slice(0, 10);
}

function sign(secret, name, value) {
 return createHmac('sha256', secret).update(`${name}:${value}`).digest('hex');
}

function readCookie(req, name, secret, now, maxAge) {
 const token = req.headers.cookie?.split(/;\s*/).find(part => part.startsWith(`${name}=`))?.slice(name.length + 1);
 const match = token?.match(/^([a-f0-9-]{36})\.([a-z0-9-]{1,24})\.(\d{13})\.([a-f0-9]{64})$/);
 if (!match) return null;
 const [, id, prizeId, date, checksum] = match;
 const prize = getGiftPrize(prizeId);
 const issuedAt = Number(date);
 const age = now - issuedAt;
 const expected = sign(secret, name, `${id}.${prizeId}.${date}`);
 if (!prize || age < 0 || age > maxAge * 1000 || !timingSafeEqual(Buffer.from(checksum), Buffer.from(expected))) return null;
 return { id, prize, issuedAt };
}

function signedCookie(name, maxAge, draw, secret, time, env) {
 const value = `${draw.id}.${draw.prize.id}.${time}`;
 const secure = env.NODE_ENV === 'production' ? '; Secure' : '';
 return { 'Set-Cookie': `${name}=${value}.${sign(secret, name, value)}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=Lax${secure}` };
}

function reply(req, res, status, data, headers = {}) {
 const html = typeof data === 'string';
 res.writeHead(status, {
  'Content-Type': html ? 'text/html; charset=utf-8' : 'application/json; charset=utf-8',
  'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, follow', 'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', ...headers
 });
 return res.end(req.method === 'HEAD' ? undefined : html ? data : JSON.stringify(data));
}

export async function handleGiftRequest(req, res, pathname, {
 env = process.env, now = Date.now, drawTicket = () => randomInt(100), sendRequest = fetch
} = {}) {
 const respond = (status, data, headers) => reply(req, res, status, data, headers);
 const fail = (status, message, fields) => respond(status, { ok: false, message, ...(fields ? { errors: fields } : {}) });
 const page = pathname === giftRulesPath || pathname === giftConfirmationPath;
 if (page ? !['GET', 'HEAD'].includes(req.method) : req.method !== 'POST') return fail(405, 'Метод недоступний.');
 if (pathname === giftRulesPath) return respond(200, renderGiftPage());
 try {
  const target = resolveLeadDestination('audit', env);
  const secret = env.VDALO_GIFT_SECRET?.trim() || target?.token.trim() || processSigningKey;
  const time = now();
  const today = kyivDate.format(time);
  const receipt = readCookie(req, receiptCookie, secret, time, receiptAge);
  if (page) {
   return receipt
    ? respond(200, renderGiftPage({ prizeId: receipt.prize.id, activateUntil: addGiftMonths(kyivDate.format(receipt.issuedAt), 1) }, today))
    : respond(303, '', { Location: giftRulesPath });
  }
  if (req.headers.origin && ![`http://${req.headers.host}`, `https://${req.headers.host}`].includes(req.headers.origin)) {
   return fail(403, 'Надсилання з іншого сайту недоступне.');
  }
  if (pathname === '/api/gifts/draw') {
   const draw = { id: randomUUID(), prize: chooseGift(drawTicket()) };
   const { id, title, detail } = draw.prize;
   return respond(200, {
    ok: true, prizeId: id, drawId: draw.id, title, detail, segment: giftPrizes.indexOf(draw.prize)
   }, signedCookie(drawCookie, drawAge, draw, secret, time, env));
  }
  const draw = readCookie(req, drawCookie, secret, time, drawAge);
  if (!draw) {
   return respond(409, { ok: false, code: 'gift_draw_changed', message: 'Прокрутіть колесо ще раз, щоб вибрати подарунок для заявки.' });
  }
  if (limited(req)) return fail(429, 'Забагато спроб. Спробуйте трохи пізніше.');
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') return fail(415, 'Непідтримуваний формат запиту.');
  let body = '';
  for await (const chunk of req) {
   body += chunk;
   if (Buffer.byteLength(body) > 16_384) return fail(413, 'Запит завеликий.');
  }
  const raw = JSON.parse(body);
  if (raw?.gift_prize_id !== draw.prize.id || raw.gift_draw_id !== draw.id) {
   return respond(409, { ok: false, code: 'gift_draw_changed', message: 'Колесо прокрутили в іншій вкладці. Прокрутіть його тут, щоб вибрати подарунок для заявки.' });
  }
  const activationDate = addGiftMonths(today, 1);
  const context = [
   `Подарунок з колеса VDALO: ${draw.prize.title}.`,
   `Умови подарунка: ${draw.prize.detail}.`,
   `Активувати до ${activationDate} включно.`,
   'Перед активацією перевірити в CRM, чи клієнт отримував подарунок за останні 12 місяців.'
  ].join('\n');
  const { data, errors: fields } = validateLead('audit', {
   ...raw, form_kind: 'contact', property: '', email: '', phone: '', city: '', property_type: '', units: '', pms: '',
   quiz_answers: null, pain: context
  });
  if (Object.keys(fields).length) return fail(422, 'Перевірте поля форми.', fields);
  const confirmation = { ok: true, confirmation: giftConfirmationPath, leadId: draw.id };
  if (receipt?.id === draw.id) return respond(200, confirmation);
  if (!target) return fail(503, 'Приймання заявок зараз недоступне. Спробуйте трохи пізніше.');
  if (sending.has(draw.id)) return fail(409, 'Заявка вже надсилається. Спробуйте ще раз за кілька секунд.');
  sending.add(draw.id);
  try {
   // The existing intake deduplicates by ID on retries of this draw.
   // The existing Telegram template prints the offer label and CRM link.
   const offer = { id: `З колеса: ${draw.prize.notification}`, route: giftRulesPath, status: 'current' };
   const payload = makePayload(offer, { name: data.name, contact: data.contact, consent: data.consent, note: data.pain }, {
    submission_id: draw.id,
    attribution: { last_touch: data.utm }
   });
   payload.submitted_at = new Date(time).toISOString();
   const accepted = await sendAcknowledgedLead(target, payload, { sendRequest });
   if (!accepted) return fail(502, 'Заявку не вдалося підтвердити. Спробуйте надіслати її ще раз.');
   return respond(200, confirmation, signedCookie(receiptCookie, receiptAge, draw, secret, time, env));
  } finally {
   sending.delete(draw.id);
  }
 } catch (error) {
  return page ? respond(303, '', { Location: giftRulesPath })
   : fail(error instanceof SyntaxError ? 400 : 503, 'Не вдалося завершити запит. Спробуйте ще раз трохи пізніше.');
 }
}
