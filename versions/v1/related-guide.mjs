import {renderArticleMarkdown} from './article-markdown.mjs';
import {elements,escapeHtml,hasClass,inner,textOf} from './content-revisions/html-fragments.mjs';
import {relatedGuides} from './content/related-guides-ua.mjs';

const readingRoutes = /^\/(?:blog|cases|tools)\/.+/;
const readingColumns = ['article-body','case-reading-column','tool-wrap','prepared-qr'];
const relatedSectionIds = new Set(['далі-за-темою','матеріали-для-наступного-кроку']);

function renderRelatedGuide(pathname, placement, {anchor,aliases=[]}={}) {
 const guide=Object.hasOwn(relatedGuides,pathname) ? relatedGuides[pathname] : undefined;
 if(!guide || guide[2]?.placement!==placement) return '';

 const [title,copy,{groups,action,note}={}]=guide;
 const introduction=renderArticleMarkdown(copy).html;
 const groupedCopy=groups ? `<div class="related-guide-groups">${groups.map(([heading,body])=>
  `<div><h3>${escapeHtml(heading)}</h3>${renderArticleMarkdown(body).html}</div>`
 ).join('')}</div>` : '';
 const actionLink=action ? `<a class="related-guide-action" href="${escapeHtml(action[0])}">${escapeHtml(action[1])}<span aria-hidden="true">→</span></a>` : '';
 const statusNote=note ? `<p class="related-guide-note">${escapeHtml(note)}</p>` : '';
 const sectionAnchor=anchor?` id="${escapeHtml(anchor)}" tabindex="-1"`:'';
 const anchorAliases=aliases.map(id=>`<span class="related-guide-anchor" id="${escapeHtml(id)}" aria-hidden="true"></span>`).join('');
 return `<section class="related-guide" aria-labelledby="related-guide-title"${sectionAnchor}>${anchorAliases}<h2 id="related-guide-title">${escapeHtml(title)}</h2>${introduction}${groupedCopy}${statusNote}${actionLink}</section>`;
}

export function renderProductRelatedGuide(pathname, productRelease) {
 const aliases=productRelease?['seo-related-title','reading-next','reading-next-title']:['seo-related-title'];
 if(pathname==='/hotel-automation')aliases.push('далі-за-темою');
 return renderRelatedGuide(pathname,'product',{aliases});
}

export function appendRelatedGuide(html, pathname) {
 if(readingRoutes.test(pathname))return html;
 const block=renderRelatedGuide(pathname);
 return block ? html.replace('</main>',()=>block+'</main>') : html;
}

export function consolidateReadingGuide(html, pathname) {
 if(!readingRoutes.test(pathname)||!Object.hasOwn(relatedGuides,pathname))return html;
 const nodes=elements(html);
 const main=nodes.find(node=>node.tag==='main');
 const column=main&&nodes.find(node=>node.start>main.start&&node.end<main.end&&readingColumns.some(name=>hasClass(node,name)));
 if(!column)return html;

 const contents=nodes.filter(node=>node.start>column.start&&node.end<column.end);
 const legacy=contents.filter(node=>{
  if(relatedSectionIds.has(node.attrs.id)||hasClass(node,'page-context-panel')||hasClass(node,'tool-sources'))return true;
  if(hasClass(node,'article-related-links'))return !node.parent||!hasClass(node.parent,'article-conclusion');
  if(!hasClass(node,'article-conclusion')||node.attrs.id)return false;
  return contents.some(child=>child.parent===node&&(
   hasClass(child,'article-related-links')||(child.tag==='h2'&&textOf(inner(html,child))==='Що перевірити далі')
  ));
 });
 const anchor=legacy.find(node=>node.attrs.id)?.attrs.id;
 const aliases=[...new Set(contents.filter(node=>node.attrs.id&&node.attrs.id!==anchor&&legacy.some(panel=>
  panel===node||(node.start>panel.start&&node.end<panel.end)
 )).map(node=>node.attrs.id))];
 const action=contents.find(node=>node.parent===column&&(
  hasClass(node,'reader-author-card')||hasClass(node,'case-cta')||
  (hasClass(node,'article-conclusion')&&!node.attrs.id&&!legacy.includes(node))
 ));
 const block=renderRelatedGuide(pathname,undefined,{anchor,aliases});
 const offset=action?.start??column.closeStart;
 const edits=legacy.map(({start,end})=>[start,end,'']);
 edits.push([offset,offset,block]);
 // Keep existing deep links and align their table-of-contents label with the merged heading.
 if(anchor){
  for(const node of nodes){
   if(node.tag==='a'&&node.attrs.href==='#'+anchor&&node.start<column.start){
    edits.push([node.openEnd,node.closeStart,escapeHtml(relatedGuides[pathname][0])]);
   }
  }
 }
 for(const [start,end,markup] of edits.sort((a,b)=>b[0]-a[0]))html=html.slice(0,start)+markup+html.slice(end);
 return html;
}
