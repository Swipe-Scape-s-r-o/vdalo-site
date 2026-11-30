const reservePrint = document.querySelector('[data-reserve-print]');
if (reservePrint) {
  reservePrint.hidden = false;
  reservePrint.addEventListener('click', () => window.print());
}
