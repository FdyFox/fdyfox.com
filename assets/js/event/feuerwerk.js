// Feuerwerk über einer kleinen Skyline: {{< event name="feuerwerk" jahr="2027" >}}
// Jahr oder Text erscheinen regelmäßig aus Funken, ein Klick startet eine Rakete.
import { event } from './rahmen.js';

const FARBEN = [45, 10, 335, 285, 200, 165, 110];
const zufall = (a, b) => a + Math.random() * (b - a);
const farbe = () => FARBEN[Math.floor(Math.random() * FARBEN.length)];

event('feuerwerk', (ctx, daten) => {
  const text = daten.text || daten.jahr;
  const kulisse = document.createElement('canvas');
  let b = 0, h = 0, dpr = 1;
  let raketen = [], funken = [];
  let naechste = 0.3, naechsterText = 2.5;

  // Himmel, Sterne und Häuser ändern sich nicht und werden nur einmal gemalt
  function maleKulisse() {
    kulisse.width = ctx.canvas.width;
    kulisse.height = ctx.canvas.height;
    const k = kulisse.getContext('2d');
    k.scale(dpr, dpr);
    const himmel = k.createLinearGradient(0, 0, 0, h);
    himmel.addColorStop(0, '#050816');
    himmel.addColorStop(0.7, '#111a3a');
    himmel.addColorStop(1, '#2a2350');
    k.fillStyle = himmel;
    k.fillRect(0, 0, b, h);
    for (let i = 0; i < b * h / 3500; i++) {
      k.fillStyle = `rgba(255,255,255,${zufall(0.15, 0.7)})`;
      const s = zufall(0.6, 1.6);
      k.fillRect(zufall(0, b), zufall(0, h * 0.8), s, s);
    }
    for (let x = -10; x < b;) {
      const breite = zufall(34, 62), hoch = zufall(h * 0.07, h * 0.14);
      const oben = h - hoch;
      k.fillStyle = '#060810';
      k.fillRect(x, oben, breite + 1, hoch);
      k.beginPath();
      k.moveTo(x - 3, oben + 1);
      k.lineTo(x + breite / 2, oben - breite * 0.35);
      k.lineTo(x + breite + 3, oben + 1);
      k.fill();
      for (let fx = x + 8; fx < x + breite - 10; fx += 13) {
        if (Math.random() < 0.5) continue;
        k.fillStyle = 'rgba(255,205,110,.8)';
        k.fillRect(fx, oben + 8, 5, 7);
      }
      x += breite;
    }
  }

  function rakete(x, y, mitText) {
    raketen.push({ x, y: h * 0.92, ziel: y, tempo: h * 0.75, mitText, hue: farbe() });
  }

  function explosion(x, y, hue) {
    const art = Math.random();
    const kraft = Math.min(b, h * 1.6) * zufall(0.28, 0.42);
    const zweite = Math.random() < 0.4 ? farbe() : hue;
    for (let i = 0; i < 90; i++) {
      const winkel = Math.random() * Math.PI * 2;
      // Ring, Goldregen oder gefüllte Kugel
      const v = kraft * (art < 0.25 ? zufall(0.92, 1) : Math.sqrt(Math.random()));
      const gold = art > 0.75;
      funken.push({
        x, y, vx: Math.cos(winkel) * v, vy: Math.sin(winkel) * v,
        alter: 0, dauer: gold ? zufall(1.8, 2.8) : zufall(1.1, 1.9),
        hue: gold ? 42 : (i % 2 ? hue : zweite), spur: gold ? 0.13 : 0.06,
      });
    }
  }

  function schrift(x, y) {
    const t = document.createElement('canvas');
    t.width = Math.ceil(b);
    t.height = Math.ceil(h);
    const k = t.getContext('2d', { willReadFrequently: true });
    let groesse = h * 0.4;
    const setzeSchrift = () => { k.font = `bold ${groesse}px sans-serif`; };
    setzeSchrift();
    groesse *= Math.min(1, b * 0.8 / k.measureText(text).width);
    setzeSchrift();
    k.textAlign = 'center';
    k.textBaseline = 'middle';
    k.fillText(text, x, y);
    const pixel = k.getImageData(0, 0, t.width, t.height).data;
    const schritt = Math.max(4, groesse / 22);
    for (let py = 0; py < t.height; py += schritt) {
      for (let px = 0; px < t.width; px += schritt) {
        if (pixel[(Math.floor(py) * t.width + Math.floor(px)) * 4 + 3] < 128) continue;
        funken.push({
          x, y, vx: 0, vy: 0, startX: x, startY: y, zielX: px, zielY: py,
          alter: 0, dauer: zufall(3.4, 4.2), hue: 45, spur: 0.05,
        });
      }
    }
  }

  function bewege(dt) {
    raketen = raketen.filter((r) => {
      r.y -= r.tempo * dt;
      if (r.y > r.ziel) return true;
      if (r.mitText) schrift(r.x, r.ziel);
      else explosion(r.x, r.ziel, r.hue);
      return false;
    });
    const bremse = Math.exp(-1.9 * dt);
    funken = funken.filter((f) => {
      f.alter += dt;
      if (f.zielX !== undefined && f.alter < 2.6) {
        const p = 1 - Math.pow(1 - Math.min(1, f.alter / 0.9), 3);
        f.x = f.startX + (f.zielX - f.startX) * p;
        f.y = f.startY + (f.zielY - f.startY) * p;
      } else {
        f.vx *= bremse;
        f.vy = f.vy * bremse + h * 0.16 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
      }
      return f.alter < f.dauer;
    });
  }

  function male() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(kulisse, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const strich = (x, y, dx, dy, hue, alpha) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - dx, y - dy + 0.01);
      ctx.strokeStyle = `hsla(${hue},100%,60%,${alpha * 0.25})`;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = `hsla(${hue},100%,72%,${alpha})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    };
    for (const r of raketen) strich(r.x, r.y, 0, -h * 0.05, 40, 0.8);
    for (const f of funken) {
      const rest = 1 - f.alter / f.dauer;
      strich(f.x, f.y, f.vx * f.spur, f.vy * f.spur, f.hue, Math.min(1, rest * 1.8));
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  return {
    label: `Feuerwerk am Nachthimmel mit dem Schriftzug ${text}`,
    groesse(neuB, neuH, neuDpr) {
      b = neuB;
      h = neuH;
      dpr = neuDpr;
      raketen = [];
      funken = [];
      maleKulisse();
    },
    schritt(dt) {
      naechste -= dt;
      naechsterText -= dt;
      if (naechsterText <= 0) {
        rakete(b / 2, h * 0.4, true);
        naechsterText = 13;
      }
      if (naechste <= 0) {
        rakete(zufall(b * 0.1, b * 0.9), zufall(h * 0.15, h * 0.5));
        naechste = zufall(0.5, 1.3);
      }
      bewege(dt);
    },
    male,
    standbild() {
      raketen = [];
      funken = [];
      schrift(b / 2, h * 0.42);
      for (const [x, y] of [[0.14, 0.24], [0.86, 0.22], [0.3, 0.7], [0.74, 0.7]]) {
        explosion(b * x, h * y, farbe());
      }
      for (let i = 0; i < 27; i++) bewege(1 / 30);
    },
    klick(x, y) {
      if (raketen.length <= 12) rakete(x, Math.min(y, h * 0.8));
    },
  };
});
