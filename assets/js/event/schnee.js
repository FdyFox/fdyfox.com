// Schneefall über der ganzen Seite: {{< event schnee >}}
import { event } from './rahmen.js';

const zufall = (a, b) => a + Math.random() * (b - a);

event('schnee', (ctx) => {
  let b = 0, h = 0, dpr = 1, zeit = 0;
  let flocken = [];

  // nah: 0 (weit weg, klein und langsam) bis 1 (groß und schnell)
  function flocke(y) {
    const nah = Math.random() ** 2;
    return {
      x: zufall(0, b), y, r: 1 + nah * 2.6, tempo: 25 + nah * 55,
      alpha: 0.35 + nah * 0.45, pendel: zufall(8, 26), takt: zufall(0.4, 1.1),
      phase: zufall(0, Math.PI * 2),
    };
  }

  return {
    knopf: ['Schnee aus', 'Schnee an'],
    groesse(neuB, neuH, neuDpr) {
      b = neuB;
      h = neuH;
      dpr = neuDpr;
      // Vorhandene Flocken bleiben: Auf dem Handy ändert sich die Höhe beim Scrollen
      const anzahl = Math.round(Math.min(170, b * h / 8000));
      flocken = flocken.filter((f) => f.x <= b).slice(0, anzahl);
      while (flocken.length < anzahl) flocken.push(flocke(zufall(-h, 0)));
    },
    schritt(dt) {
      zeit += dt;
      flocken = flocken.map((f) => {
        f.y += f.tempo * dt;
        return f.y > h + 5 ? flocke(-5) : f;
      });
    },
    male() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, b, h);
      for (const f of flocken) {
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(zeit * f.takt + f.phase) * f.pendel, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235,242,255,${f.alpha})`;
        ctx.fill();
      }
    },
  };
});
