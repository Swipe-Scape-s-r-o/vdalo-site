import {signupHref} from './signup-links.mjs';
import {escapeHtml} from './content-revisions/html-fragments.mjs';

export function renderDemoNextStep(source,heading,copy) {
 return `<div class="demo-next-step">
  <div><h3>${escapeHtml(heading)}</h3><p>${escapeHtml(copy)}</p></div>
  <div class="demo-next-step-action"><a class="button" href="${escapeHtml(signupHref(source))}">Спробувати VDALO на 14 днів</a><p>Тест починається після підтвердження email. Картка не потрібна.</p></div>
 </div>`;
}
