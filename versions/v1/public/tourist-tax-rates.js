(() => {
  const form = document.getElementById('tt-rates-filters');
  const body = document.querySelector('.tt-rates-table tbody');
  const result = document.getElementById('tt-rates-results');
  const empty = document.getElementById('tt-rates-empty');
  if (!form || !body || !result || !empty) return;

  const normalize = value => value.trim().toLocaleLowerCase('uk-UA').replace(/[’'ʼ‘]/gu, '').replace(/\s+/g, ' ');
  const rows = [...body.querySelectorAll('tr')].map(row => ({row,search:normalize(row.dataset.search)}));
  const query = document.getElementById('tt-rates-query');
  const region = document.getElementById('tt-rates-region');
  const year = document.getElementById('tt-rates-year');
  const tourism = document.getElementById('tt-rates-tourism');
  const status = document.getElementById('tt-rates-status');
  const update = () => {
    const term = normalize(query.value);
    let visible = 0;
    for (const {row,search} of rows) {
      const matches = (!term || search.includes(term))
        && (!region.value || row.dataset.region === region.value)
        && (!year.value || row.dataset.year === year.value)
        && (!tourism.value || row.dataset[tourism.value] === 'true')
        && (!status.value || row.dataset.status === status.value);
      row.hidden = !matches;
      if (matches) visible++;
    }
    result.textContent = `Показано ${visible} з ${rows.length} локацій.`;
    empty.hidden = visible !== 0;
  };

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('reset', () => requestAnimationFrame(update));
})();
