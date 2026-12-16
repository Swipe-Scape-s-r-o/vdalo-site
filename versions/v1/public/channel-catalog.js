const catalog = document.getElementById('sales-channel-catalog');

if (catalog) {
  const search = catalog.querySelector('.sales-channel-search');
  const input = search.querySelector('input');
  const clear = search.querySelector('[data-channel-clear]');
  const status = search.querySelector('[role="status"]');
  const shortcuts = catalog.querySelector('.sales-channel-shortcuts');
  const priority = catalog.querySelector('[data-channel-priority]');
  const otherHeading = catalog.querySelector('[data-channel-other]');
  const matches = catalog.querySelector('#channel-search-matches');
  const missing = catalog.querySelector('.channel-missing');
  const ask = missing.querySelector('[data-open]');
  const note = catalog.querySelector('[data-channel-note]');
  const grouped = catalog.querySelector('.sales-channel-groups');
  const mainGrid = priority.querySelector('ul');
  const groups = [...catalog.querySelectorAll('.sales-channel-group')];
  const normalize = text => text.normalize('NFKC').toLocaleLowerCase('uk').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const cards = [...catalog.querySelectorAll('[data-sales-channel]')].map(element => ({
    element, parent:element.parentElement,
    names: [element.querySelector('h4').textContent, ...(element.dataset.searchAliases || '').split('|')].map(name => normalize(name).replaceAll(' ', ''))
  }));
  let searching = false;

  function filterChannels() {
    const raw = input.value.trim();
    const query = normalize(raw).replaceAll(' ', '');
    const active = Boolean(raw);
    // Reuse the original cards and their contact handlers. Keep group expansion intact.
    if(searching) for(const card of cards)card.parent.append(card.element);
    const hits = query ? cards.filter(card=>card.names.some(name=>name.includes(query)))
      .sort((a,b)=>Number(b.names.includes(query))-Number(a.names.includes(query))) : [];
    matches.replaceChildren(...hits.map(card=>card.element));
    matches.hidden = hits.length===0;
    for(const element of [shortcuts,mainGrid,grouped,otherHeading,note])element.hidden=active;
    missing.hidden = !active||hits.length>0;
    ask.dataset.interest = 'Підключення каналу '+raw;
    clear.hidden = !input.value;
    status.textContent = !active?'':hits.length?`Знайдено каналів: ${hits.length}.`:`За запитом «${raw}» каналів не знайдено.`;
    searching=active;
  }

  function revealHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !catalog.contains(target)) return;
    if(searching && target!==catalog){
      input.value='';
      filterChannels();
      target.scrollIntoView({block:'start'});
    }
    const group = target.closest('.sales-channel-group');
    if (group && !group.hidden && !group.open) {
      group.open = true;
      target.scrollIntoView({block: 'start'});
    }
  }

  input.addEventListener('input', filterChannels);
  clear.addEventListener('click', () => {
    input.value = '';
    filterChannels();
    input.focus();
  });
  shortcuts.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#channel-group-"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const group = document.getElementById(link.hash.slice(1));
    group.open = true;
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    group.querySelector('summary').focus({preventScroll: true});
    group.scrollIntoView({block: 'start'});
  });
  window.addEventListener('hashchange', revealHash);
  search.hidden = false;
  const finder = document.querySelector('.channel-finder');
  if(finder){
    finder.hidden=false;
    const shortcut=finder.parentElement.querySelector('.seo-hero-actions a[href="#sales-channel-catalog"]');
    if(shortcut)shortcut.hidden=true;
    finder.addEventListener('submit',event=>{
      event.preventDefault();
      input.value=finder.querySelector('input').value.trim();
      filterChannels();
      input.focus({preventScroll:true});
      search.scrollIntoView({block:'start'});
    });
  }
  filterChannels();
  revealHash();
}
