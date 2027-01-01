import {assetUrl,assetVersion} from './assets.mjs';
import {telegramSupportUrl} from './content-revisions/contact-layout.mjs';
import {giftRulesPath,renderGiftWheel} from './gift-campaign.mjs';
import {icon} from './ui.mjs';

const closeIcon = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';

function callbackForm({ id, variant, location, context = '', button, note = '' }) {
 const action = variant === 'gift-wheel' ? '/api/gifts/claim' : '/api/leads/audit';
 return `<form data-kind="contact" data-form-variant="${variant}" data-location="${location}" method="post" action="${action}" data-clarity-mask="true" novalidate>
 <input type="hidden" name="pain" value="${context}">
 ${variant === 'gift-wheel' ? '<input type="hidden" name="gift_prize_id"><input type="hidden" name="gift_draw_id">' : ''}
 <div class="home-offer-fields">
 <div class="field"><label for="${id}-name">Ім’я</label><input id="${id}-name" name="name" autocomplete="name" required minlength="2" maxlength="100" aria-describedby="${id}-name-error" data-clarity-mask="true"><span class="field-error" id="${id}-name-error"></span></div>
 <div class="field"><label for="${id}-phone">Телефон</label><input id="${id}-phone" name="contact" type="tel" autocomplete="tel" inputmode="tel" required maxlength="40" placeholder="+380 00 000 00 00" aria-describedby="${id}-contact-error" data-clarity-mask="true"><span class="field-error" id="${id}-contact-error"></span></div>
 </div>
 <div class="honey" aria-hidden="true"><label for="${id}-website">Вебсайт</label><input id="${id}-website" name="website" tabindex="-1" autocomplete="off"></div>
 <div class="consent-field"><label><input type="checkbox" name="consent" required aria-describedby="${id}-consent-error"><span>Погоджуюся на обробку контактів для відповіді на заявку. <a href="/privacy" target="_blank" rel="noopener">Політика конфіденційності</a>.</span></label><span class="field-error" id="${id}-consent-error"></span></div>
 <p class="form-status" role="status" aria-live="polite"></p>
 <button type="submit" class="home-button form-submit" data-label="${button}">${button}</button>
 ${note ? `<p class="home-offer-note">${note}</p>` : ''}
 </form>`;
}

export function renderTrialOffer({ improvedCopy = false } = {}) {
 const heading = improvedCopy ? 'Спробуйте VDALO' : 'Допоможемо почати 14-денний тест';
 const intro = improvedCopy
  ? 'Зателефонуємо й покажемо, як вести бронювання та звіряти оплати.'
  : 'Залиште контакти. Команда допоможе розпочати тестування у вашому готелі.';
 const form = callbackForm({
  id: 'home-offer', variant: 'timed-trial', location: 'site-timed-trial',
  context: 'Заявка на 14-денний тест VDALO з попапу',
  button: improvedCopy ? 'Замовити дзвінок' : 'Попросити допомогу зі стартом',
  note: improvedCopy ? 'Банківська картка не потрібна.' : 'Без банківської картки. Команда погодить початок тесту.'
 });
 return `<aside class="trial-invite" id="trial-invite" aria-labelledby="trial-invite-label" hidden>
 <button type="button" class="trial-invite-close" aria-label="Закрити запрошення">${closeIcon}</button>
 <strong id="trial-invite-label">14 днів безкоштовно</strong>
 <p>Допоможемо запустити VDALO у вашому готелі.</p>
 <button type="button" class="trial-invite-start" aria-haspopup="dialog" aria-controls="home-trial-offer">Замовити дзвінок <span aria-hidden="true">→</span></button>
</aside>
<dialog id="home-trial-offer" class="home-trial-offer" data-site-trial-offer aria-labelledby="home-trial-offer-title" aria-describedby="${improvedCopy ? 'home-offer-duration ' : ''}home-trial-offer-copy">
 <button type="button" class="home-offer-close" data-home-offer-dismiss aria-label="Закрити пропозицію" autofocus>${closeIcon}</button>
 ${improvedCopy ? `<span class="home-offer-duration" id="home-offer-duration">${icon('calendar')}14 днів безкоштовно</span>` : ''}
 <div class="home-offer-scroll${improvedCopy ? ' home-offer-callback' : ''}">
 <h2 id="home-trial-offer-title">${heading}</h2>
 <p id="home-trial-offer-copy">${intro}</p>
 <div class="home-offer-content">
 ${form}
 <div class="form-success" hidden tabindex="-1"><p id="home-offer-success-copy">${improvedCopy ? 'Зателефонуємо на вказаний номер і допоможемо запустити 14-денний тест для вашого об’єкта.' : 'Команда VDALO зв’яжеться з вами та допоможе розпочати 14-денний тест.'}</p><button type="button" class="home-button" data-home-offer-dismiss>Повернутися до сайту</button></div>
 </div>
 <button type="button" class="home-offer-later" data-home-offer-dismiss>Продовжити перегляд</button>
 </div>
 </dialog>`;
}

function renderGiftLauncher() {
 const holidaySprites = [['arrival','reach'],['reach','reach'],['wag','wag']].map(([pose, asset]) =>
  `<img alt="" decoding="async" hidden data-holiday-sprite="${pose}" data-src="/v1${assetUrl(`vdalo-holiday-${asset}.webp`)}">`
 ).join('');
 return `<div class="site-contact-widget" data-site-contact hidden>
 <div class="site-contact-holiday" data-contact-holiday aria-hidden="true" hidden>${holidaySprites}<span class="site-contact-holiday-bubble">Ні, ні, ні…</span></div>
 <details>
 <summary aria-label="Подарунки VDALO" title="Подарунки VDALO">
 <span class="site-contact-gift-art" aria-hidden="true">
 <img src="/v1${assetUrl('vdalo-holiday-gift.webp')}" width="76" height="76" alt="">
 <span class="site-contact-gift-lights">${'<span></span>'.repeat(7)}</span>
 </span>
 </summary>
 <div class="site-contact-menu">
 <strong>Заберіть свій подарунок</strong>
 <p>Прокрутіть колесо, щоб дізнатися, який подарунок вам випаде.</p>
 <button type="button" data-gift-open hidden>Відкрити колесо</button>
 <a href="${telegramSupportUrl}" target="_blank" rel="noopener noreferrer">Написати в Telegram <span aria-hidden="true">↗</span></a>
 </div>
 </details>
 </div>`;
}

function renderGiftDialog() {
 const form = callbackForm({ id: 'gift-lead', variant: 'gift-wheel', location: 'contact-widget', button: 'Залишити заявку на подарунок' });
 return `<dialog id="site-gift-wheel" class="home-trial-offer site-gift-dialog" aria-labelledby="site-gift-title" aria-describedby="site-gift-intro">
 <button type="button" class="home-offer-close" data-gift-close aria-label="Закрити колесо подарунків" autofocus>${closeIcon}</button>
 <div class="home-offer-scroll">
 <h2 id="site-gift-title">Заберіть свій подарунок</h2>
 <p id="site-gift-intro">Прокрутіть колесо, щоб дізнатися, який подарунок вам випаде.</p>
 <div class="gift-wheel-area" data-gift-stage>
 ${renderGiftWheel()}
 <button type="button" class="home-button" data-gift-spin>Крутити колесо</button>
 <p class="form-status" role="status" data-gift-status></p>
 <a class="gift-rules-link" href="${giftRulesPath}" target="_blank" rel="noopener">Правила отримання</a>
 </div>
 <div class="gift-result" hidden>
 <div class="gift-award"><span class="gift-prize-icon">${icon('gift')}</span><div><h3 data-gift-result tabindex="-1"></h3><p data-gift-result-detail></p></div></div>
 <p>Залиште заявку, і ми зв’яжемося з вами та розповімо, як скористатися подарунком.</p>
 ${form}
 <div class="form-success" hidden tabindex="-1"><p>Заявку отримано.</p><a class="home-button" href="/gift-confirmation">Переглянути подарунок</a></div>
 <a class="gift-rules-link" href="${giftRulesPath}" target="_blank" rel="noopener">Правила отримання</a>
 </div>
 </div>
 </dialog>`;
}

// Enable only on registered ordinary site routes, independently of index policy.
// Campaign renderers never opt in, including /tourist-tax/start.
export function withSiteTrialOffer(html,enabled=false,pathname='') {
 if(!enabled||pathname==='/sign-up'||!/<\/body>/i.test(html)||/\bdata-site-trial-offer\b/.test(html))return html;
 const hasApp=/<script\b[^>]*\bsrc=["']\/(?:v1\/)?app\.js(?:[?"'])/i.test(html);
 // Reuse the established form controller and delivery endpoint. Do not mount a
 // second app.js on pages that already contain it or replace their own forms.
 const app=hasApp?'':`<script src="/v1/app.js?v=${assetVersion('app.js')}" defer></script>`;
 const assets=`<link rel="stylesheet" href="/v1/trial-offer.css?v=${assetVersion('trial-offer.css')}">${app}<script src="/v1/trial-offer.js?v=${assetVersion('trial-offer.js')}" defer></script>`;
 const withContact = Boolean(pathname) && !/^\/(?:v1\/)?(?:hotel-)?tourist-tax(?:\/|$)/.test(pathname);
 if (withContact) html = html.replace('<div class="floating-contact" data-floating-contact hidden></div>', '');
 const launcher = withContact ? renderGiftLauncher() : '';
 const article = withContact && /<main\b[^>]*\barticle-reader\b/.test(html);
 if (article) html = html.replace('</main>', `</main><div class="reader-gift-slot">${launcher}</div>`);
 const contact = withContact ? (article ? '' : launcher) + renderGiftDialog() : '';
 return html.replace(/<\/head>/i,`${assets}</head>`).replace(/<\/body>/i,`${renderTrialOffer({ improvedCopy: withContact })}${contact}</body>`);
}
