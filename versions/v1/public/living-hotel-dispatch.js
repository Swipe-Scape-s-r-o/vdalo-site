const dispatcher = document.currentScript;
const mobileLayout = matchMedia('(max-width: 860px)');
const nightDialog = document.querySelector('#home-night-dialog');
const requestedLayouts = new Set();

function loadSimulation() {
  const src = mobileLayout.matches ? dispatcher.dataset.mobileSrc : dispatcher.dataset.desktopSrc;
  if (requestedLayouts.has(src)) return;
  requestedLayouts.add(src);
  const script = document.createElement('script');
  script.src = src;
  script.async = false;
  script.addEventListener('error', () => {
    script.remove();
    requestedLayouts.delete(src);
  }, { once: true });
  document.head.append(script);
}

if (nightDialog) {
  nightDialog.addEventListener('home:simulation-open', loadSimulation);
  mobileLayout.addEventListener('change', () => {
    if (nightDialog.open) loadSimulation();
  });
} else {
  loadSimulation();
}
