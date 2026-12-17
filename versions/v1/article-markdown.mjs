const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

function safeHref(value) {
  const href = value.trim();
  if ((href.startsWith('/') && !href.startsWith('//')) || href.startsWith('#')) return href;
  try {
    const url = new URL(href);
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol) ? href : '';
  } catch {
    return '';
  }
}

function inlineMarkdown(value, nofollowExternalLinks) {
  const externalRel = nofollowExternalLinks ? 'nofollow noopener noreferrer' : 'noopener noreferrer';
  const tokens=[];
  const token=html=>{const id=tokens.push(html)-1;return `\u0001${id}\u0002`;};
  let source=value.replace(/`([^`]+)`/g,(_match,code)=>token(`<code>${escapeHtml(code)}</code>`));
  source = source.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, rawHref) => {
    const href = safeHref(rawHref);
    if (!href) return label;
    const external = /^https?:/i.test(href);
    return token(`<a href="${escapeHtml(href)}"${external ? ` rel="${externalRel}"` : ''}>${escapeHtml(label)}</a>`);
  });
  source=source.replace(/https?:\/\/[^\s<>\u0001\u0002]+/g,url=>{
    const trimmed=url.replace(/[.,;:]$/,'');
    return token(`<a href="${escapeHtml(trimmed)}" rel="${externalRel}">${escapeHtml(trimmed)}</a>`)+url.slice(trimmed.length);
  });
  let html=escapeHtml(source);
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return html.replace(/\u0001(\d+)\u0002/g,(_match,index)=>tokens[Number(index)]);
}

function slugify(value) {
  return value.toLocaleLowerCase('uk')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function splitTableRow(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
}

function isTableDivider(line) {
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim());
}

const articleFigure = /^!\[([^\]]+)\]\((\/assets\/[\w.-]+)\)$/;

export function renderArticleMarkdown(markdown,{focusSections=false,nofollowExternalLinks=false,figures={}}={}) {
  const renderInline = value => inlineMarkdown(value, nofollowExternalLinks);
  const lines = markdown.replace(/^\uFEFF/, '').replace(/\r/g, '').split('\n');
  const html = [];
  const toc = [];
  let index = 0;
  let sectionOpen = false;
  const headingIds = new Map();

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) { index++; continue; }

    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(line)) {
      html.push('<hr>');
      index++;
      continue;
    }

    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const title = heading[2].trim();
      const base = slugify(title);
      const count = (headingIds.get(base) ?? 0) + 1;
      headingIds.set(base,count);
      const id = count === 1 ? base : `${base}-${count}`;
      if (level === 2) {
        if (sectionOpen) html.push('</section>');
        html.push(`<section id="${escapeHtml(id)}"${focusSections?' tabindex="-1"':''}><h2>${renderInline(title)}</h2>`);
        sectionOpen = true;
        toc.push([title, id]);
      } else {
        html.push(`<h3 id="${escapeHtml(id)}">${renderInline(title)}</h3>`);
      }
      index++;
      continue;
    }

    if (line.startsWith('```')) {
      const code = [];
      index++;
      while (index < lines.length && !lines[index].trim().startsWith('```')) code.push(lines[index++]);
      if (index < lines.length) index++;
      html.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
      continue;
    }

    if (line.startsWith('|') && index + 1 < lines.length && isTableDivider(lines[index + 1])) {
      const header = splitTableRow(line);
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].trim().startsWith('|')) rows.push(splitTableRow(lines[index++]));
      html.push('<div class="article-table-wrap" role="region" aria-label="Таблиця з горизонтальною прокруткою" tabindex="0"><table><thead><tr>');
      html.push(header.map(cell => `<th scope="col">${renderInline(cell)}</th>`).join(''));
      html.push('</tr></thead><tbody>');
      html.push(rows.map(row => `<tr>${header.map((_cell, cellIndex) => `<td>${renderInline(row[cellIndex] ?? '')}</td>`).join('')}</tr>`).join(''));
      html.push('</tbody></table></div>');
      continue;
    }

    const image = articleFigure.exec(line);
    if (image && Object.hasOwn(figures, image[2])) {
      const [, alt, src] = image;
      const {width, height, caption, fullSize} = figures[src];
      html.push(`<figure class="article-figure article-data-figure"><img src="${escapeHtml(src)}" width="${width}" height="${height}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async"><figcaption>${renderInline(caption)}${fullSize ? ` <a class="booking-zoom" href="/v1${escapeHtml(src)}" target="_blank" rel="noopener" aria-label="Відкрити повний розмір у новій вкладці. ${escapeHtml(alt)}">Повний розмір ↗</a>` : ''}</figcaption></figure>`);
      index++;
      continue;
    }

    if (line.startsWith('>')) {
      const quote = [];
      while (index < lines.length && lines[index].trim().startsWith('>')) quote.push(lines[index++].trim().replace(/^>\s?/, ''));
      html.push(`<blockquote><p>${quote.map(renderInline).join('<br>')}</p></blockquote>`);
      continue;
    }

    const listItem = /^([-*+]\s+|\d+\.\s+)(.*)$/.exec(line);
    if (listItem) {
      const ordered = /^\d/.test(line);
      const items = [];
      while (index < lines.length) {
        const match = /^(?:[-*+]\s+|\d+\.\s+)(.*)$/.exec(lines[index].trim());
        if (!match) break;
        const task = /^\[([ xX])\]\s+(.*)$/.exec(match[1]);
        if (task) {
          const checked = task[1].toLowerCase() === 'x';
          items.push(`<li class="article-task"><label><input type="checkbox"${checked ? ' checked' : ''}><span>${renderInline(task[2])}</span></label></li>`);
        } else {
          items.push(`<li>${renderInline(match[1])}</li>`);
        }
        index++;
      }
      html.push(`<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`);
      continue;
    }

    const paragraph = [line];
    index++;
    while (index < lines.length && lines[index].trim() && !/^(#{1,6}\s|```|\s*\||>\s?|[-*+]\s+|\d+\.\s+)/.test(lines[index].trim()) && !/^(?:-{3,}|\*{3,}|_{3,})$/.test(lines[index].trim())) {
      const nextImage = articleFigure.exec(lines[index].trim());
      if (nextImage && Object.hasOwn(figures, nextImage[2])) break;
      paragraph.push(lines[index++].trim());
    }
    html.push(`<p>${renderInline(paragraph.join(' '))}</p>`);
  }

  if (sectionOpen) html.push('</section>');
  return { html: html.join(''), toc };
}
