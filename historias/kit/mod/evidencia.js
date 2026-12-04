/* Tablero de evidencia: fotos reales de dominio público enmarcadas sobre un fondo oscuro, con cinta, hilo rojo, sellos,
   etiquetas, titulares y texto de máquina de escribir. Se combina con escenas 2D del kit (C.lugar + utilería) para lo que
   nadie fotografió, rotulado como "RECONSTRUCCIÓN".
   Fotos: van en <escena>/fotos/ y cada una se anota en fotos/fuentes.json ({"archivo.jpg": {"url", "licencia", "autor"}}).
   render.py se niega a renderizar si una foto no tiene url o si su licencia no es dominio público, CC0 o "sin
   restricciones conocidas". En la escena: C.cargarFotos(__FOTOS__).then(F => { …; window.listo = true; }).
   Si falta una foto, C.foto dibuja un hueco gris con su nombre (para armar la escena antes de tenerla).
   Todo es función de t (cualquier cuadro se dibuja igual). Sin blur ni filtros: el tono viejo se hace con modos de mezcla.
   Uso:
     C.tablero(g, t);
     C.foto(g, t, 0.2, F.retrato, { x: 380, y: 760, w: 520, rot: -4, pie: 'Amelia Earhart, 1935' });
     C.hilo(g, t, 3.8, [380, 520], [650, 1180]);
     C.sello(g, t, 4.6, 'ÚLTIMO VUELO', { x: 650, y: 1400 });
     C.titular(g, t, 0.6, '2 DE JULIO DE 1937', { y: 210 });
     C.etiqueta(g, t, 1.6, 'PILOTO · 39 AÑOS', { x: 520, y: 1160 });
     C.documento(g, t, 10, { x: 540, y: 900, w: 860, h: 560, titulo: 'ÚLTIMO MENSAJE DE RADIO', texto: '«Estamos en la línea…»' });
   Cada cifra que sale en pantalla se verifica contra la voz y la fuente antes de renderizar.
   Referencias:
   https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation : modos "saturation" y
     "multiply" para quitar color y teñir de sepia sin filtros; "destination-out" para gastar la tinta del sello.
   https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/drawImage : recorte tipo "cover" de la foto dentro
     del marco y acercamiento lento (efecto Ken Burns).
   https://en.wikipedia.org/wiki/Ken_Burns_effect : acercamiento lento sobre foto fija.
   https://www.loc.gov/rr/print/195_copr.html : qué significa "No known restrictions on publication" en la Library of
     Congress (por eso se exige la licencia anotada por foto).
   https://www.nasa.gov/nasa-brand-center/images-and-media/ : las fotos de NASA en general no tienen derechos de autor.
   Referencia de estilo (no se copió código ni imágenes): reel de @historias_reales947, "Monstruos de Ecatepec, parte 2":
     fotos como evidencia enmarcada, cortes duros, sellos y titulares grandes. */
(() => {
  const C = window.C, R = Math.PI / 180, cl = C.clamp;
  const INK = C.LINEA || '#1d1b22';
  const cache = {};

  C.cargarFotos = (mapa = {}) => Promise.all(Object.entries(mapa).map(([k, src]) => new Promise((ok, mal) => { const im = new Image(); im.onload = () => ok([k, im]); im.onerror = () => mal(new Error('no carga la foto ' + k)); im.src = src; }))).then(par => Object.fromEntries(par));

  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const ruido = (w, h, sem, dens, col) => { const c = lienzo(w, h), x = c.getContext('2d'), r = C.rng(sem); for (let i = 0; i < w * h * dens; i++) { x.fillStyle = col(r()); x.fillRect(r() * w, r() * h, 1 + r() * 2.5, 1 + r() * 2.5); } return c; };

  C.tablero = (g, t, o = {}) => {
    const k = 'tab' + (o.tono || 'corcho');
    if (!cache[k]) {
      const c = lienzo(C.W, C.H), x = c.getContext('2d'), base = o.tono === 'oscuro' ? '#1f2328' : '#4a3426';
      x.fillStyle = base; x.fillRect(0, 0, C.W, C.H);
      x.drawImage(ruido(C.W, C.H, 7, 0.05, v => (v < 0.5 ? `rgba(20,12,6,${0.25 + v * 0.3})` : `rgba(160,120,80,${0.08 + (v - 0.5) * 0.25})`)), 0, 0);
      const vg = x.createRadialGradient(C.W / 2, C.H * 0.46, C.H * 0.2, C.W / 2, C.H * 0.5, C.H * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.62)');
      x.fillStyle = vg; x.fillRect(0, 0, C.W, C.H);
      cache[k] = c;
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cache[k], 0, 0); g.restore();
  };

  const llegada = (t, t0, d = 0.5) => { const u = (t - t0) / d; return u <= 0 ? 0 : u >= 1 ? 1 : C.rebote(u); };
  const sombra = (g, x, y, w, h, a = 0.35) => { for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(0,0,0,${a / 4})`; g.fillRect(x + 6 + i * 3, y + 10 + i * 4, w + i * 2, h + i * 2); } };
  const granoFoto = () => cache.grano || (cache.grano = ruido(512, 512, 3, 0.18, v => `rgba(${v < 0.5 ? '0,0,0' : '255,250,235'},${0.06 + v * 0.06})`));

  const cinta = (g, x, y, ang, w = 150) => {
    g.save(); g.translate(x, y); g.rotate(ang * R); g.beginPath();
    const h = 44, n = 7; g.moveTo(-w / 2, -h / 2);
    for (let i = 0; i <= n; i++) g.lineTo(-w / 2 + (w * i) / n, -h / 2 + (i % 2 ? 4 : 0));
    for (let i = 0; i <= n; i++) g.lineTo(w / 2 - (w * i) / n, h / 2 - (i % 2 ? 4 : 0));
    g.closePath(); g.fillStyle = 'rgba(236,226,188,0.82)'; g.fill(); g.strokeStyle = 'rgba(120,100,60,0.25)'; g.lineWidth = 2; g.stroke(); g.restore();
  };

  C.hayFoto = (F, nombre) => !!(F && F[nombre]);

  C.foto = (g, t, t0, img, o = {}) => {
    const u = (t - t0) / 0.5; if (u <= 0) return null;
    if (!img && o.opcional) return null;
    const w = o.w || 520, h = o.h || Math.round(w * 1.22), m = o.marco ?? 22, pie = o.pie ? 76 : m, k = llegada(t, t0);
    const x = o.x ?? C.W / 2, y = (o.y ?? C.H / 2) - (1 - k) * 260, rot = (o.rot ?? 0) + (1 - k) * 9, esc = 1.08 - 0.08 * k;
    g.save(); g.translate(x, y); g.rotate(rot * R); g.scale(esc, esc); g.globalAlpha *= cl(u * 4);
    const W = w + 2 * m, Hh = h + m + pie;
    sombra(g, -W / 2, -Hh / 2, W, Hh);
    g.fillStyle = '#f3efe4'; g.fillRect(-W / 2, -Hh / 2, W, Hh);
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2; g.strokeRect(-W / 2, -Hh / 2, W, Hh);
    const fx = -w / 2, fy = -Hh / 2 + m;
    g.save(); g.beginPath(); g.rect(fx, fy, w, h); g.clip();
    if (img) {
      const zoom = 1 + (o.acerca ?? 0.06) * cl((t - t0) / (o.dura || 6)), r = Math.max(w / img.width, h / img.height) * zoom, iw = img.width * r, ih = img.height * r, [cx, cy] = o.foco || [0.5, 0.42];
      g.drawImage(img, fx + (w - iw) * cx, fy + (h - ih) * cy, iw, ih);
      const viejo = o.viejo ?? 0.35;
      if (viejo > 0) { g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${viejo})`; g.fillRect(fx, fy, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(222,196,160,${viejo})`; g.fillRect(fx, fy, w, h); g.globalCompositeOperation = 'source-over'; }
      g.drawImage(granoFoto(), fx, fy, w, h);
    } else {
      const gr = g.createLinearGradient(fx, fy, fx + w, fy + h); gr.addColorStop(0, '#8d8a84'); gr.addColorStop(1, '#5f5c58'); g.fillStyle = gr; g.fillRect(fx, fy, w, h);
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = '800 40px Historias, Arial'; g.textAlign = 'center'; g.fillText('FOTO', 0, fy + h / 2 - 10); g.font = '600 28px Historias, Arial'; g.fillText(o.falta || 'pendiente', 0, fy + h / 2 + 34);
    }
    g.restore();
    if (o.pie) { g.fillStyle = '#2b2724'; g.font = '600 30px Historias, Arial'; g.textAlign = 'center'; g.fillText(o.pie, 0, Hh / 2 - 26, W - 30); }
    if (o.cinta !== false) { cinta(g, -W / 2 + 30, -Hh / 2 + 6, -38); cinta(g, W / 2 - 30, -Hh / 2 + 6, 38); }
    g.restore();
    return { x, y: (o.y ?? C.H / 2) - Hh / 2 * esc + 20 };
  };

  const clavo = (g, x, y) => { g.beginPath(); g.arc(x + 3, y + 4, 13, 0, Math.PI * 2); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fill(); g.beginPath(); g.arc(x, y, 13, 0, Math.PI * 2); g.fillStyle = '#c8262b'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x - 4, y - 4, 4, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill(); };

  C.hilo = (g, t, t0, a, b, o = {}) => {
    const u = (t - t0) / (o.dura || 0.55); if (u <= 0) return;
    const k = C.suave(u), N = 24, cae = o.cae ?? 40;
    g.save(); g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= N; i++) { const s = (i / N) * k, x = a[0] + (b[0] - a[0]) * s, y = a[1] + (b[1] - a[1]) * s + Math.sin(Math.PI * s) * cae; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 7; g.translate(3, 4); g.stroke(); g.translate(-3, -4);
    g.strokeStyle = '#d42a2f'; g.lineWidth = 5; g.stroke(); g.restore();
    clavo(g, a[0], a[1]); if (k >= 1) clavo(g, b[0], b[1]);
  };

  const selloCanvas = (texto, color, tam) => {
    const key = `sello|${texto}|${color}|${tam}`; if (cache[key]) return cache[key];
    const tmp = lienzo(10, 10).getContext('2d'); tmp.font = `800 ${tam}px Historias, Arial`;
    const tw = tmp.measureText(texto).width, W = Math.ceil(tw + tam * 1.1), H = Math.ceil(tam * 1.75), c = lienzo(W, H), x = c.getContext('2d');
    x.strokeStyle = color; x.fillStyle = color; x.lineWidth = tam * 0.09; x.strokeRect(tam * 0.12, tam * 0.12, W - tam * 0.24, H - tam * 0.24);
    x.lineWidth = tam * 0.035; x.strokeRect(tam * 0.26, tam * 0.26, W - tam * 0.52, H - tam * 0.52);
    x.font = `800 ${tam}px Historias, Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, W / 2, H / 2 + tam * 0.05);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(ruido(W, H, texto.length * 13 + 5, 0.06, v => `rgba(0,0,0,${0.35 + v * 0.6})`), 0, 0);
    return (cache[key] = c);
  };
  C.sello = (g, t, t0, texto, o = {}) => {
    const u = (t - t0) / 0.24; if (u <= 0) return;
    const c = selloCanvas(texto, o.color || '#c8262b', o.tam || 92), k = C.salida(u), esc = 1.9 - 0.9 * k;
    g.save(); g.translate(o.x ?? C.W / 2, o.y ?? C.H / 2); g.rotate((o.rot ?? -11) * R); g.scale(esc, esc); g.globalAlpha *= 0.92 * cl(u * 2);
    g.drawImage(c, -c.width / 2, -c.height / 2); g.restore();
  };

  const partir = (g, texto, max) => { const pal = texto.split(' '), L = []; let l = ''; for (const p of pal) { const n = l ? l + ' ' + p : p; if (g.measureText(n).width > max && l) { L.push(l); l = p; } else l = n; } if (l) L.push(l); return L; };

  C.titular = (g, t, t0, texto, o = {}) => {
    const u = (t - t0) / 0.32; if (u <= 0) return;
    const tam = o.tam || 104, k = C.rebote(u), esc = 0.55 + 0.45 * k;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(o.x ?? C.W / 2, o.y ?? 220); g.scale(esc, esc); g.globalAlpha *= cl(u * 3);
    g.font = `800 ${tam}px Historias, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const L = partir(g, texto, (o.ancho || 980) / 1), lh = tam * 1.05;
    L.forEach((l, i) => { const y = (i - (L.length - 1) / 2) * lh; g.lineWidth = tam * 0.16; g.strokeStyle = INK; g.strokeText(l, 0, y); g.fillStyle = o.color || '#ffd23f'; g.fillText(l, 0, y); });
    g.restore();
  };

  C.etiqueta = (g, t, t0, texto, o = {}) => {
    const u = (t - t0) / 0.3; if (u <= 0) return;
    const tam = o.tam || 44, k = C.salida(u);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = `800 ${tam}px Historias, Arial`;
    const w = g.measureText(texto).width + tam * 1.1, h = tam * 1.6, x = (o.x ?? 80) - (1 - k) * 120, y = o.y ?? 400;
    g.translate(x, y); g.rotate((o.rot ?? -2) * R); g.globalAlpha *= cl(u * 3);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(6, 8, w, h);
    g.fillStyle = o.fondo || '#c8262b'; g.fillRect(0, 0, w, h);
    g.fillStyle = o.color || '#fff'; g.textBaseline = 'middle'; g.fillText(texto, tam * 0.55, h / 2 + 2);
    g.restore();
  };

  C.documento = (g, t, t0, o = {}) => {
    const u = (t - t0) / 0.45; if (u <= 0) return;
    const w = o.w || 860, h = o.h || 560, k = C.rebote(u), x = o.x ?? C.W / 2, y = (o.y ?? C.H / 2) + (1 - k) * 220;
    g.save(); g.translate(x, y); g.rotate((o.rot ?? 1.5) * R); g.globalAlpha *= cl(u * 3);
    sombra(g, -w / 2, -h / 2, w, h, 0.4);
    g.fillStyle = '#efe6cf'; g.fillRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = 'rgba(120,90,50,0.18)'; g.lineWidth = 2; for (let yy = -h / 2 + 150; yy < h / 2 - 30; yy += 58) { g.beginPath(); g.moveTo(-w / 2 + 40, yy); g.lineTo(w / 2 - 40, yy); g.stroke(); }
    g.fillStyle = '#2b2420'; g.font = `800 ${o.tamTitulo || 42}px Historias, Arial`; g.textAlign = 'left'; g.fillText(o.titulo || '', -w / 2 + 44, -h / 2 + 80, w - 88);
    g.fillRect(-w / 2 + 44, -h / 2 + 102, w - 88, 4);
    const txt = o.texto || '', cps = o.cps || 18, n = Math.max(0, Math.floor((t - t0 - 0.5) * cps)), vis = txt.slice(0, n);
    g.font = `600 ${o.tam || 46}px "Courier New", Courier, monospace`; g.fillStyle = '#1f1b18';
    const L = partir(g, vis, w - 100); L.forEach((l, i) => g.fillText(l, -w / 2 + 50, -h / 2 + 182 + i * 58));
    if (n < txt.length && Math.floor(t * 2.5) % 2 === 0) { const ul = L[L.length - 1] || '', cx = -w / 2 + 50 + g.measureText(ul).width + 4; g.fillRect(cx, -h / 2 + 182 + (L.length - 1) * 58 - 38, 20, 44); }
    g.restore();
  };

  C.rotuloReconstruccion = (g, o = {}) => {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 34px Historias, Arial';
    const txt = o.texto || 'RECONSTRUCCIÓN', w = g.measureText(txt).width + 40;
    g.fillStyle = 'rgba(20,22,26,0.72)'; g.fillRect(o.x ?? 40, o.y ?? 1800, w, 58);
    g.fillStyle = '#ffd23f'; g.textBaseline = 'middle'; g.fillText(txt, (o.x ?? 40) + 20, (o.y ?? 1800) + 30);
    g.restore();
  };
})();
