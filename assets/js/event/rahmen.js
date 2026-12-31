// Gemeinsamer Rahmen für alle Animationen des Shortcodes layouts/shortcodes/event.html:
// Größe, Pause-Knopf, Klicks, Anhalten außerhalb des Bildschirms, reduzierte Bewegung.
//
// Eine Animation ruft event('name', (ctx, daten) => ({ … })) auf. daten sind die
// data-Attribute aus dem Shortcode (text, jahr). Zurück kommt ein Objekt mit:
//   label              Beschreibung für Screenreader (nicht bei ganzer Seite)
//   knopf              optional, Beschriftung ['Pause', 'Weiter']
//   groesse(b, h, dpr) Fläche ist neu oder hat sich geändert
//   schritt(dt)        dt Sekunden weiterrechnen
//   male()             aktuelles Bild zeichnen
//   standbild()        ein festes Bild für reduzierte Bewegung vorbereiten
//   klick(x, y)        optional, Klick auf die Fläche
//
// Animationen für die ganze Seite (Liste $ganzeSeite in event.html) liegen als
// durchsichtige Ebene über dem Beitrag. Klicks gehen durch sie hindurch, Pause
// blendet sie aus, und bei reduzierter Bewegung erscheinen sie gar nicht
// (standbild und klick entfallen also).

export function event(name, animation) {
  for (const box of document.querySelectorAll(`.event[data-event="${name}"]:not([data-bereit])`)) {
    box.dataset.bereit = '';
    starte(box, animation);
  }
}

function starte(box, animation) {
  const canvas = box.querySelector('canvas');
  const knopf = box.querySelector('.event-pause');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  const a = animation(ctx, box.dataset);
  const ganzeSeite = box.classList.contains('event-seite');
  const [pause, weiter] = a.knopf || ['Pause', 'Weiter'];
  let b = 0, h = 0;
  let sichtbar = false, pausiert = false, frame = 0, zuletzt = 0;

  knopf.textContent = pause;
  // Direkt unter body, damit kein Elternelement die Ebene begrenzt
  if (ganzeSeite) document.body.append(box);
  else canvas.setAttribute('aria-label', a.label);

  function lauf(jetzt) {
    a.schritt(Math.max(0, Math.min(0.05, (jetzt - zuletzt) / 1000)));
    zuletzt = jetzt;
    a.male();
    frame = requestAnimationFrame(lauf);
  }

  function aktualisiere() {
    cancelAnimationFrame(frame);
    knopf.hidden = ruhig.matches;
    canvas.style.cursor = a.klick && !ruhig.matches ? 'crosshair' : '';
    if (!b) return;
    if (ganzeSeite) canvas.style.visibility = ruhig.matches || pausiert ? 'hidden' : '';
    if (ruhig.matches) {
      if (ganzeSeite) return;
      a.standbild();
      a.male();
    } else if (sichtbar && !pausiert) {
      zuletzt = performance.now();
      frame = requestAnimationFrame(lauf);
    }
  }

  new ResizeObserver(() => {
    const neuB = canvas.clientWidth, neuH = canvas.clientHeight;
    if (!neuB || (neuB === b && neuH === h)) return;
    b = neuB;
    h = neuH;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(b * dpr);
    canvas.height = Math.round(h * dpr);
    a.groesse(b, h, dpr);
    a.male();
    aktualisiere();
  }).observe(canvas);

  new IntersectionObserver((eintraege) => {
    sichtbar = eintraege[eintraege.length - 1].isIntersecting;
    aktualisiere();
  }).observe(canvas);

  ruhig.addEventListener('change', aktualisiere);
  knopf.addEventListener('click', () => {
    pausiert = !pausiert;
    knopf.textContent = pausiert ? weiter : pause;
    aktualisiere();
  });
  canvas.addEventListener('click', (e) => {
    if (!a.klick || ruhig.matches || pausiert) return;
    const r = canvas.getBoundingClientRect();
    a.klick(e.clientX - r.left, e.clientY - r.top);
  });
}
