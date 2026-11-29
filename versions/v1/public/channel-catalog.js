const catalog = document.getElementById('sales-channel-catalog');

if (catalog) {
  const search = catalog.querySelector('.sales-channel-search');
  const input = search.querySelector('input');
  const clear = search.querySelector('[data-channel-clear]');
  const status = search.querySelector('[role="status"]');
  const shortcuts = catalog.querySelector('.sales-channel-shortcuts');
  const priority = catalog.querySelector('[data-channel-priority]');
  const otherHeading = catalog.querySelector('[data-channel-other]');
  const groups = [...catalog.querySelectorAll('.sales-channel-group')];
  const normalize = text => text.normalize('NFKC').toLocaleLowerCase('uk').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const cards = [...catalog.querySelectorAll('[data-sales-channel]')].map(element => ({
    element,
    names: [element.querySelector('h4').textContent, ...(element.dataset.searchAliases || '').split('|')].map(name => normalize(name).replaceAll(' ', ''))
  }));
  let previousOpen = null;

  function filterChannels() {
    const query = normalize(input.value).replaceAll(' ', '');
    if (query && !previousOpen) previousOpen = new Set(groups.filter(group => group.open));

    for (const {element, names} of cards) {
      element.hidden = !names.some(name => name.includes(query));
    }
    let hasOther = false;
    for (const group of groups) {
      const count = group.querySelectorAll('[data-sales-channel]:not([hidden])').length;
      const badge = group.querySelector('.sales-channel-count');
      group.hidden = !count;
      badge.textContent = count;
      if (query || previousOpen) group.open = query ? count > 0 : previousOpen.has(group);
      hasOther ||= count > 0;
    }
    const count = cards.filter(({element}) => !element.hidden).length;
    priority.hidden = !priority.querySelector('[data-sales-channel]:not([hidden])');
    otherHeading.hidden = !hasOther;
    shortcuts.hidden = Boolean(query);
    clear.hidden = !input.value;
    status.textContent = query ? (count ? `Знайдено каналів: ${count}.` : 'Каналів за цією назвою не знайдено. Введіть іншу назву або очистьте пошук.') : '';
    if (!query) previousOpen = null;
  }

  function revealHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !catalog.contains(target)) return;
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
  revealHash();
}
