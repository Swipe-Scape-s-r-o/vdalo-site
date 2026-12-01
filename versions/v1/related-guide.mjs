import {renderArticleMarkdown} from './article-markdown.mjs';
import {escapeHtml} from './content-revisions/html-fragments.mjs';
import {relatedGuides} from './content/related-guides-ua.mjs';

export function appendRelatedGuide(html, pathname) {
 const guide=Object.hasOwn(relatedGuides,pathname) ? relatedGuides[pathname] : undefined;
 if(!guide || !html.includes('</main>')) return html;

 const [title,copy,{groups,action,note}={}]=guide;
 const introduction=renderArticleMarkdown(copy).html;
 const groupedCopy=groups ? `<div class="related-guide-groups">${groups.map(([heading,body])=>
  `<div><h3>${escapeHtml(heading)}</h3>${renderArticleMarkdown(body).html}</div>`
 ).join('')}</div>` : '';
 const actionLink=action ? `<a class="related-guide-action" href="${escapeHtml(action[0])}">${escapeHtml(action[1])}<span aria-hidden="true">→</span></a>` : '';
 const statusNote=note ? `<p class="related-guide-note">${escapeHtml(note)}</p>` : '';
 const block=`<section class="related-guide" aria-labelledby="related-guide-title"><h2 id="related-guide-title">${escapeHtml(title)}</h2>${introduction}${groupedCopy}${statusNote}${actionLink}</section>`;
 return html.replace('</main>',()=>block+'</main>');
}
