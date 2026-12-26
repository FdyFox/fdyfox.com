// Pfeile für das Bastelstube-Karussell auf der Startseite
document.querySelectorAll('.karussell').forEach((leiste) => {
  const pfeile = leiste.parentElement.querySelector('.karussell-pfeile');
  if (!pfeile) return;
  const knoepfe = pfeile.querySelectorAll('button');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

  const aktualisieren = () => {
    const max = leiste.scrollWidth - leiste.clientWidth;
    pfeile.hidden = max <= 1;
    knoepfe[0].disabled = leiste.scrollLeft <= 1;
    knoepfe[1].disabled = leiste.scrollLeft >= max - 1;
  };

  knoepfe.forEach((knopf) => knopf.addEventListener('click', () => {
    const karte = leiste.firstElementChild;
    const breite = karte.offsetWidth + parseFloat(getComputedStyle(leiste).columnGap);
    leiste.scrollBy({ left: knopf.dataset.richtung * breite, behavior: ruhig.matches ? 'auto' : 'smooth' });
  }));

  leiste.addEventListener('scroll', aktualisieren, { passive: true });
  new ResizeObserver(aktualisieren).observe(leiste);
  aktualisieren();
});
