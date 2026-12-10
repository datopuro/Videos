/* Efectos del canal de historias: humo, fuego, explosión, astillas, chispas, salpicadura y cortina de humo.
   Todo es función pura de t (cualquier cuadro se dibuja igual y los renders en paralelo coinciden). Sin blur por defecto
   (el blur es lento en Chromium sin GPU): se pide con { blur: px }.
   Necesita el módulo voz cargado antes (C.destello). Uso (después de la base y antes de L.luz, para que el tinte de la escena también los cubra):
     (en escena.html, tras la base y mod/voz: la línea que carga el módulo efectos)
     C.humo(g, t, t0, x, y, escala, { estilo: 'gris', ang: -Math.PI / 2 });     // bocanada
     C.fuego(g, t, x, piso, ancho, alto, { key: 'casa' });                       // llamas grandes (la fogata chica es utilería)
     const brillo = C.explosion(g, t, t0, x, piso, escala);                      // devuelve 0..1 para encender un foco en L.luz
     C.astillas(g, t, t0, x, y, escala);  C.salpicadura(g, t, t0, x, aguaY, escala);  C.cortinaHumo(g, t, t0, 1.2);
   Estilos de humo: blanco gris polvo vapor oscuro fuego.
   El destello de la explosión pasa por C.destello (sube y baja en rampa, máximo 0.6 de opacidad); no hay parpadeos.
   Referencias:
   https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/clip : cada bocanada se recorta para que la media
     luna de sombra quede dentro de su círculo.
   https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/filter : blur opcional de toda la capa de humo.
   https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/getTransform : la capa de humo se dibuja aparte con
     la misma cámara y se pega como una sola, para que los círculos que se encimen no sumen opacidad.
   https://www.w3.org/TR/WCAG21/#three-flashes-or-below-threshold : límite de destellos.
   https://easings.net/ : curvas easeOut / easeInOut / easeOutBack usadas en el crecimiento de las bocanadas.
   Origen: sección EFECTOS de index_2.html (del usuario), reescrita para el kit: sin globales, con g explícito, sin luzPunto
   ni modo emisivo, sin blur por defecto y con el destello del kit. */
(() => {
  const C = window.C, TAU = Math.PI * 2, cl = C.clamp, lerp = C.lerp;
  const seg = (u, a, b) => cl((u - a) / (b - a));
  const EZ = {
    o2: u => 1 - Math.pow(1 - cl(u), 2), o3: u => 1 - Math.pow(1 - cl(u), 3), i2: u => cl(u) * cl(u), i3: u => Math.pow(cl(u), 3),
    io: u => { u = cl(u); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; },
    back: u => { u = cl(u); const c = 1.70158; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }
  };
  const INK = '#2a1a12';

  const semilla = a => { let h = 2166136261; for (const ch of a.join('|')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 1000003 + 1; };
  const RNG = (...k) => {
    const f = C.rng(semilla(k));
    return { f, r: (a, b) => a + (b - a) * f(), n: a => (f() * 2 - 1) * a, i: (a, b) => Math.floor(a + (b - a + 1) * f() * 0.999999), pick: L => L[Math.floor(f() * L.length) % L.length] };
  };

  const rgb = c => Array.isArray(c) ? c : c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g).slice(0, 3).map(Number);
  const mezcla = (a, b, u, al = 1) => { const A = rgb(a), B = rgb(b); return `rgba(${A.map((v, i) => Math.round(lerp(v, B[i], cl(u)))).join(',')},${al})`; };
  const mancha = (g, x, y, rx, ry, col, a) => {
    g.save(); g.translate(x, y); g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
  };

  let capa = null;
  const grupo = (g, alpha, fn, blur = 0) => {
    if (alpha <= 0.003) return;
    if (alpha >= 0.997 && blur < 0.5) { fn(g); return; }
    if (!capa) { capa = document.createElement('canvas'); capa.width = C.W; capa.height = C.H; }
    const h = capa.getContext('2d'); h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.filter = 'none'; h.clearRect(0, 0, C.W, C.H);
    h.setTransform(g.getTransform()); fn(h);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= alpha; if (blur >= 0.5) g.filter = `blur(${blur.toFixed(1)}px)`; g.drawImage(capa, 0, 0); g.restore();
  };

  const HUMO = {
    blanco: { luz: '#fbfaf7', sombra: '#d6d2ce', trazo: 'rgba(150,142,140,0.5)' },
    gris: { luz: '#dcd8d3', sombra: '#a29b95', trazo: 'rgba(90,84,80,0.42)' },
    polvo: { luz: '#eadcc0', sombra: '#c2aa86', trazo: 'rgba(120,96,64,0.4)' },
    vapor: { luz: 'rgba(255,255,255,0.85)', sombra: 'rgba(220,226,232,0.8)', trazo: null },
    oscuro: { luz: '#6e5646', sombra: '#3c2c24', trazo: 'rgba(22,12,6,0.42)' },
    fuego: { luz: '#ffa53a', sombra: '#ec641c', brillo: '#ffd27a', trazo: 'rgba(170,52,12,0.5)' }
  };
  const estilo = (e, o) => { const P = Object.assign({ tinta: INK }, typeof e === 'object' ? e : HUMO[e || 'blanco']); P.lw = o.lw ?? 0; return P; };

  const puff = (g, x, y, r, P) => {
    if (!(r > 0.5)) return;
    if (P.lw) { g.beginPath(); g.arc(x, y, r + P.lw, 0, TAU); g.fillStyle = P.tinta; g.fill(); }
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = P.sombra; g.fill(); g.clip();
    g.beginPath(); g.arc(x - r * 0.15, y - r * 0.19, r * 0.9, 0, TAU); g.fillStyle = P.luz; g.fill();
    if (P.brillo) { g.beginPath(); g.arc(x - r * 0.3, y - r * 0.36, r * 0.42, 0, TAU); g.fillStyle = P.brillo; g.fill(); }
    if (P.trazo) { g.beginPath(); g.arc(x - r * 0.06, y - r * 0.1, r * 0.64, -0.05 * Math.PI, 0.62 * Math.PI); g.lineWidth = r * 0.075; g.lineCap = 'round'; g.strokeStyle = P.trazo; g.stroke(); }
    g.restore();
  };
  const racimo = (key, n, ancho = 1) => {
    const R = RNG('puffs', key), L = [[0, 0.06, 0.6]];
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / Math.max(1, n - 1) - 0.5) * Math.PI * 1.85 + R.n(0.18), d = R.r(0.4, 0.66); L.push([Math.cos(a) * d * ancho, Math.sin(a) * d * 0.72, R.r(0.34, 0.52)]); }
    return L.sort((p, q) => p[1] - q[1]);
  };

  C.nubeHumo = (g, t, x, y, r, o = {}) => {
    const P = estilo(o.estilo, o), L = racimo(o.key || 'n', o.n || 8, o.ancho || 1);
    grupo(g, o.alpha ?? 1, h => L.forEach((p, i) => puff(h, x + p[0] * r, y + p[1] * r, p[2] * r * (1 + (o.respira ? 0.04 * Math.sin(t * 2.1 + i * 1.7) : 0)), P)), o.blur ?? 0);
  };

  C.humo = (g, t, t0, x, y, s, o = {}) => {
    const u = t - t0, vida = o.vida || 2.4; if (u < 0 || u > vida) return;
    const R = RNG('boc', o.key || 'b'), n = o.n || 12, P = estilo(o.estilo, o), ang = o.ang ?? -Math.PI / 2, abre = o.abre ?? 0.7, L = [];
    for (let i = 0; i < n; i++) {
      const a = ang + R.n(abre), v = R.r(0.3, 1) * (o.alcance || 210) * s, k = EZ.o3(u / R.r(0.3, 0.6)), sw = R.n(1);
      L.push([x + Math.cos(a) * v * k + (o.viento || 0) * s * u + sw * 8 * s * Math.sin(u * 2), y + Math.sin(a) * v * k - (o.sube ?? 30) * s * u * u,
        s * R.r(26, 50) * (o.tam || 1) * (0.2 + 0.8 * EZ.o2(u / 0.28)) * (1 + 0.3 * u)]);
    }
    L.sort((p, q) => p[1] - q[1]);
    grupo(g, (o.alpha ?? 1) * (1 - EZ.i2(seg(u, vida * 0.4, vida))), h => { for (const p of L) puff(h, p[0], p[1], p[2], P); }, o.blur ?? 0);
    if (o.motas !== false) C.astillas(g, t, t0, x, y, s * 0.55, { n: o.nMotas || 9, ang, abre: abre * 1.4, v: 900, vida: Math.min(1.2, vida), cols: ['#4a3426', '#6a4a32', '#2e2018'], key: (o.key || 'b') + 'm' });
  };

  C.polvo = (g, t, t0, x, y, s, o = {}) => {
    for (const sd of [-1, 1]) C.humo(g, t, t0, x + sd * 10 * s, y, s * 0.7, { estilo: o.estilo || 'polvo', ang: sd > 0 ? -0.15 : Math.PI + 0.15, abre: 0.25, alcance: o.alcance || 170, n: o.n || 6, vida: o.vida || 1.1, sube: 40, motas: false, key: (o.key || 'p') + sd, blur: o.blur });
  };

  C.astillas = (g, t, t0, x, y, s, o = {}) => {
    const u = t - t0, vida = o.vida || 1.4; if (u < 0 || u > vida) return;
    const R = RNG('ast', o.key || 'a'), n = o.n || 24, gr = (o.g ?? 1900) * s, ang = o.ang ?? -Math.PI / 2, abre = o.abre ?? Math.PI;
    const cols = o.cols || ['#dcae6e', '#c48c4e', '#ecc890', '#a8743e'];
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const a = ang + R.n(abre), v = R.r(0.3, 1) * (o.v || 1150) * s, L = s * R.r(14, 46) * (o.tam || 1), w = L * R.r(0.14, 0.26), sp = R.n(24), col = R.pick(cols), d0 = R.r(0, 0.05), r0 = R.r(0, TAU);
      const uu = u - d0; if (uu < 0) continue;
      const px = x + Math.cos(a) * v * uu, py = y + Math.sin(a) * v * uu + 0.5 * gr * uu * uu, vx = Math.cos(a) * v, vy = Math.sin(a) * v + gr * uu, al = 1 - seg(uu, vida * 0.65, vida - d0);
      const sl = Math.min(0.05, uu); g.beginPath(); g.moveTo(px - vx * sl, py - vy * sl); g.lineTo(px, py); g.lineWidth = w * 0.7; g.strokeStyle = `rgba(255,250,235,${0.28 * al})`; g.stroke();
      g.save(); g.translate(px, py); g.rotate(r0 + sp * uu); g.globalAlpha = al;
      g.beginPath(); g.moveTo(-L / 2, w * 0.1); g.lineTo(-L * 0.1, -w / 2); g.lineTo(L / 2, -w * 0.12); g.lineTo(L * 0.12, w / 2); g.closePath();
      g.fillStyle = col; g.fill(); g.lineWidth = Math.max(1, w * 0.24); g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.moveTo(-L * 0.3, 0); g.lineTo(L * 0.3, -w * 0.08); g.lineWidth = Math.max(0.6, w * 0.12); g.strokeStyle = 'rgba(90,50,20,0.45)'; g.stroke();
      g.restore();
    }
    g.restore();
  };

  C.tablones = (g, t, t0, x, y, s, o = {}) => {
    const u = t - t0, vida = o.vida || 2.2; if (u < 0 || u > vida) return;
    const R = RNG('tab', o.key || 't'), n = o.n || 7, gr = 1300 * s;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + R.n(o.abre ?? 1.1), v = R.r(500, 1100) * s, L = R.r(70, 150) * s * (o.tam || 1), w = L * 0.09, px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 0.5 * gr * u * u, rot = R.r(0, TAU) + R.n(9) * u;
      g.save(); g.globalAlpha = 1 - seg(u, vida * 0.7, vida); g.translate(px, py); g.rotate(rot);
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(-L / 2, -w * 2, L, w * 4);
      g.beginPath(); g.roundRect(-L / 2, -w / 2, L, w, w * 0.3);
      const gl = g.createLinearGradient(0, -w / 2, 0, w / 2); gl.addColorStop(0, '#d8a464'); gl.addColorStop(1, '#9a6a38');
      g.fillStyle = gl; g.fill(); g.lineWidth = Math.max(1.2, w * 0.25); g.strokeStyle = INK; g.stroke();
      if (R.f() < 0.5) { g.fillStyle = '#7a8088'; g.fillRect(-L * 0.42, -w * 0.3, w * 0.6, w * 0.6); }
      g.restore();
    }
  };

  C.chispas = (g, t, t0, x, y, s, o = {}) => {
    const u = t - t0, vida = o.vida || 1.1; if (u < 0 || u > vida) return;
    const R = RNG('chi', o.key || 'c'), n = o.n || 18, gr = (o.g ?? 700) * s, col = o.col || '255,190,90', ang = o.ang ?? -Math.PI / 2, abre = o.abre ?? Math.PI, D = [];
    for (let i = 0; i < n; i++) {
      const a = ang + R.n(abre), v = R.r(250, 900) * s * (o.v || 1), d = 1 - Math.exp(-3 * u), life = R.r(0.5, 1) * vida;
      if (u < life) D.push([x + Math.cos(a) * v * d / 3, y + Math.sin(a) * v * d / 3 + 0.5 * gr * u * u, Math.cos(a) * v * Math.exp(-3 * u), Math.sin(a) * v * Math.exp(-3 * u) + gr * u, 1 - u / life, R.r(2, 4.5) * s]);
    }
    g.save(); g.lineCap = 'round';
    for (const [px, py, vx, vy, a, w] of D) {
      mancha(g, px, py, w * 4, w * 4, col, a * 0.35);
      g.beginPath(); g.moveTo(px - vx * 0.03, py - vy * 0.03); g.lineTo(px, py); g.lineWidth = w; g.strokeStyle = `rgba(${col},${a})`; g.stroke();
      g.lineWidth = w * 0.45; g.strokeStyle = `rgba(255,250,220,${a})`; g.stroke();
    }
    g.restore();
  };

  C.salpicadura = (g, t, t0, x, y, s, o = {}) => {
    const u = t - t0, vida = o.vida || 1.3; if (u < 0 || u > vida) return;
    const R = RNG('spl', o.key || 's'), n = o.n || 22, gr = 2200 * s;
    g.save();
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + R.n(o.abre ?? 0.9), v = R.r(400, 1050) * s, px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u + 0.5 * gr * u * u, r = R.r(5, 12) * s * (1 - 0.4 * u);
      if (py > y + 20 * s) continue;
      g.save(); g.translate(px, py); g.rotate(Math.atan2(Math.sin(a) * v + gr * u, Math.cos(a) * v)); g.beginPath(); g.ellipse(0, 0, r * 1.6, r, 0, 0, TAU);
      g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = Math.max(1, r * 0.25); g.strokeStyle = 'rgba(40,110,150,0.8)'; g.stroke(); g.restore();
    }
    g.restore();
    C.humo(g, t, t0, x, y, s * 0.8, { estilo: 'blanco', ang: -Math.PI / 2, abre: 1.4, alcance: 90, n: 7, vida, sube: 10, motas: false, lw: 2.5 * s, key: (o.key || 's') + 'f', blur: o.blur });
  };

  const lengua = (g, x, y, w, h, t, ph, cols) => {
    const sw = Math.sin(t * 6.5 + ph) * w * 0.28 + Math.sin(t * 13.3 + ph * 2.3) * w * 0.09;
    cols.forEach((c, L) => {
      const hh = h * (1 - L * 0.24), ww = w * (1 - L * 0.3), N = 11, y0 = y - L * h * 0.02;
      g.beginPath(); g.moveTo(x - ww * 0.42, y0);
      const lado = sg => { for (let i = sg < 0 ? 1 : N; sg < 0 ? i <= N : i >= 1; i += sg < 0 ? 1 : -1) { const v = i / N, notch = i % 2 ? 0.78 : 1, wid = ww * 0.5 * Math.pow(1 - v, 0.7) * notch * (1 + 0.16 * Math.sin(v * 8 + t * 10 + ph + L)); g.lineTo(x + sg * wid + sw * v * v, y0 - hh * v); } };
      lado(-1); lado(1); g.lineTo(x + ww * 0.42, y0); g.quadraticCurveTo(x, y0 + ww * 0.25, x - ww * 0.42, y0);
      g.fillStyle = c; g.fill();
    });
  };
  C.fuego = (g, t, x, y, w, h, o = {}) => {
    const R = RNG('lla', o.key || 'f'), n = o.n || 5, cols = o.cols || ['#ff5a12', '#ff8a1c', '#ffbe3a', '#fff0a0'], T = [];
    for (let i = 0; i < n; i++) { const q = n === 1 ? 0 : i / (n - 1) - 0.5, ph = R.r(0, TAU); T.push([x + q * w * 0.8 + R.n(w * 0.05), w / n * R.r(1.3, 1.9), h * (1 - 1.1 * q * q) * R.r(0.65, 1) * (0.86 + 0.14 * Math.sin(t * 9 + ph)), ph, Math.abs(q)]); }
    T.sort((a, b) => b[4] - a[4]);
    mancha(g, x, y - h * 0.35, w * 1.1, h * 0.85, '255,140,50', 0.42);
    for (const [tx, tw, th, ph] of T) lengua(g, tx, y, tw, th, t, ph, cols);
    if (o.brasas !== false) for (let i = 0; i < (o.nBrasas || 10); i++) {
      const Rb = RNG('bra', o.key || 'f', i), ph = (t * Rb.r(0.4, 0.8) + Rb.f()) % 1, px = x + Rb.n(w * 0.5) + Math.sin(ph * 6 + i) * w * 0.12, py = y - h * (0.4 + ph * 1.3), a = Math.sin(Math.PI * ph);
      g.beginPath(); g.arc(px, py, Rb.r(2, 4.5) * (h / 200), 0, TAU); g.fillStyle = `rgba(255,${180 + Rb.i(0, 60)},90,${a})`; g.fill();
    }
  };

  C.humoSuave = (g, t, x, y, s, o = {}) => {
    const n = o.n || 14, alto = (o.alto || 420) * s, R = RNG('hs', o.key || 'h'), col = o.col || '#3e2e26', luz = o.luz || '#7c5c4a', B = [];
    for (let i = 0; i < n; i++) {
      const ph = (t * (o.vel || 0.2) + i / n + R.r(0, 0.04)) % 1;
      B.push([x + Math.sin(ph * 3.2 + i * 1.3) * 22 * s * (1 + ph) + (o.viento || 0) * ph * ph * 120 * s, y - ph * alto, s * (26 + 84 * ph) * R.r(0.8, 1.2), Math.min(1, ph * 6) * (1 - EZ.i2(seg(ph, 0.55, 1)))]);
    }
    B.sort((p, q) => p[1] - q[1]);
    grupo(g, o.alpha ?? 0.94, h => { for (const [px, py, r, a] of B) { h.globalAlpha = a; h.beginPath(); h.arc(px, py, r, 0, TAU); h.fillStyle = col; h.fill(); h.beginPath(); h.arc(px - r * 0.2, py - r * 0.22, r * 0.72, 0, TAU); h.fillStyle = luz; h.fill(); } h.globalAlpha = 1; }, o.blur ?? 0);
  };

  C.explosion = (g, t, t0, x, y, s, o = {}) => {
    const u = t - t0, vida = o.vida || 4.2; if (u < 0 || u > vida) return 0;
    const R = RNG('exp', o.key || 'e'), key = o.key || 'e';
    if (!C.destello) throw new Error('C.explosion necesita cargar el módulo voz (de ahí sale C.destello)');
    C.destello(g, t, t0, { sube: 0.06, baja: 0.3, fuerza: 0.55, color: '#fff6dc' });
    const br = EZ.io(seg(u, 0.3, 1.6)), rise = EZ.io(seg(u, 0.45, vida)) * (o.sube ?? 300) * s, abre = 1 + 0.45 * EZ.o2(seg(u, 0.5, 2.6)), pop = EZ.back(seg(u, 0, 0.32));
    const P = { tinta: INK, lw: 5 * s, luz: mezcla('#ffa23a', '#5e4638', br), sombra: mezcla('#e85c18', '#3c2b23', br), brillo: null, trazo: mezcla('#b4400e', '#1e140e', br, 0.5) };
    const PB = Object.assign({}, HUMO.blanco, { tinta: INK, lw: 4 * s }), PC = Object.assign({}, HUMO.oscuro, { tinta: INK, lw: 4.5 * s });
    const n = o.n || 20, L = [], Co = [], Bs = [];
    for (let i = 0; i < n; i++) { const a = R.r(0, TAU), d = Math.pow(R.f(), 0.6) * 105 * s; L.push([x + Math.cos(a) * d * abre, y - 60 * s * pop + Math.sin(a) * d * 0.8 * (1 - 0.3 * br) - rise, s * R.r(62, 108) * pop * (1 - 0.18 * br)]); }
    L.sort((p, q) => p[1] - q[1]);
    const col = seg(u, 0.55, 1.5);
    if (col > 0) for (let i = 0; i < 9; i++) { const v = i / 8, rr = s * (58 - v * 14) * EZ.o2(seg(col, (1 - v) * 0.5, (1 - v) * 0.5 + 0.5)); Co.push([x + Math.sin(v * 5 + u * 2.4 + i) * 14 * s, lerp(y + 6 * s, y - rise + 40 * s, v), rr]); }
    if (!o.sinBase) for (let i = 0; i < 16; i++) { const q = R.r(-0.5, 0.5), k = EZ.o3(seg(u, 0.02, 0.5)), rr = s * R.r(16, 58) * (1 - 1.1 * q * q) * k * (1 - 0.5 * seg(u, 1.4, 3)); Bs.push([x + q * 640 * s * (0.6 + 0.4 * k), y + 34 * s - R.r(0, 34) * s * (1 - Math.abs(q)), rr]); }
    Bs.sort((p, q) => p[1] - q[1]);
    grupo(g, 1 - seg(u, vida - 0.8, vida), h => { for (const p of Bs) puff(h, p[0], p[1], p[2], PB); for (const p of Co) puff(h, p[0], p[1], p[2], PC); for (const p of L) puff(h, p[0], p[1], p[2], P); }, o.blur ?? 0);
    if (br < 0.6) for (const p of L.slice(-6)) mancha(g, p[0], p[1], p[2] * 0.8, p[2] * 0.8, '255,200,90', 0.35 * (1 - br / 0.6));
    C.tablones(g, t, t0, x, y - 40 * s, s, { key: key + 't', n: o.nTablones ?? 6 });
    C.astillas(g, t, t0, x, y - 40 * s, s * 1.2, { key: key + 'a', n: 30, v: 1400, vida: 1.8 });
    C.chispas(g, t, t0, x, y - 40 * s, s, { key: key + 'c', n: 26, vida: 1.6, v: 1.3 });
    return 1.6 * (1 - EZ.o2(seg(u, 0.1, 1.6)));
  };

  C.cortinaHumo = (g, t, t0, d = 1, o = {}) => {
    const u = (t - t0) / d; if (u <= 0 || u >= 1) return 0;
    const R = RNG('cort', o.key || 'c'), cx = o.cx ?? C.W / 2, cy = o.cy ?? C.H / 2, D = Math.hypot(C.W, C.H), P = Object.assign({}, HUMO.blanco, { tinta: INK, lw: 7, trazo: 'rgba(168,160,156,0.55)' }), L = [];
    const ent = EZ.o3(seg(u, 0, 0.5)), sal = EZ.i3(seg(u, 0.5, 1));
    const anillo = (m, dist, rad, ph) => { for (let i = 0; i < m; i++) { const a = (i + ph) / m * TAU + R.n(0.12), r0 = rad * R.r(0.85, 1.15), d0 = dist * R.r(0.85, 1.1), q = lerp(d0 + D * 0.7, d0, ent) + sal * D * 0.75; L.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q, r0 * (0.7 + 0.3 * ent)]); } };
    anillo(16, D * 0.47, D * 0.2, 0.5); anillo(9, D * 0.22, D * 0.17, 0); anillo(4, D * 0.06, D * 0.13, 0.25);
    L.sort((p, q) => Math.hypot(q[0] - cx, q[1] - cy) - Math.hypot(p[0] - cx, p[1] - cy));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (const p of L) puff(g, p[0], p[1], p[2], P); g.restore();
    return u < 0.5 ? ent : 1 - sal;
  };

  C.probarEfectos = g => {
    const fallas = [];
    const antes = [g.globalAlpha, g.globalCompositeOperation, g.filter, g.fillStyle, g.lineWidth];
    g.save();
    try {
      C.humo(g, 1, 0, 400, 400, 1); C.nubeHumo(g, 0, 400, 400, 80); C.polvo(g, 0.3, 0, 400, 400, 1); C.astillas(g, 0.4, 0, 400, 400, 1); C.tablones(g, 0.4, 0, 400, 400, 1);
      C.chispas(g, 0.4, 0, 400, 400, 1); C.salpicadura(g, 0.4, 0, 400, 400, 1); C.fuego(g, 1, 400, 400, 200, 300); C.humoSuave(g, 1, 400, 400, 1); C.explosion(g, 1, 0, 400, 400, 1); C.cortinaHumo(g, 0.3, 0, 1);
    } catch (e) { fallas.push(e.message); }
    g.restore();
    const ahora = [g.globalAlpha, g.globalCompositeOperation, g.filter, g.fillStyle, g.lineWidth];
    antes.forEach((v, i) => { if (v !== ahora[i]) fallas.push('un efecto dejó el estado del lienzo alterado (' + ['alpha', 'composite', 'filter', 'fillStyle', 'lineWidth'][i] + ')'); });
    if (fallas.length) throw new Error('efectos con fallas:\n' + fallas.join('\n'));
    return true;
  };
})();
