/* Lugares del canal de historias: fondos por capas con profundidad, hora del día y luz, con el acabado de la utilería.
   Se carga después de la utilería (primero el módulo utileria y luego el módulo fondos).
   Uso: const L = C.lugar('calle', { hora: 'noche' });
        L.dibujar(g, {t, x})  →  objetos y personajes (pies en y >= L.piso)  →  L.frente(g, {t, x})  →  L.luz(g, {t, x, focos})
   focos: [{x, y, r, color, fuerza}] son luces locales (fogata, lámpara) que aclaran lo que tienen cerca; el color lleva una A donde va la opacidad.
   "x" es el desplazamiento de cámara en píxeles: las capas lejanas se mueven menos (paralaje).
   Referencias:
   https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/createLinearGradient : cielos y pisos en degradado.
   https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation : "multiply" para teñir
     toda la toma con la hora del día y "screen" para focos, ventanas y rayos de luz.
   https://github.com/luispablovillasenor-afk/shorts-animados-claude (referencias/BIBLIA_DE_ESTILO.md, MIT): lo lejano se
     aclara y pierde contorno (perspectiva atmosférica), la luz cambia con la historia y las sombras son frías.
   Todo es función de t y de C.hash: cualquier cuadro sale igual en cualquier orden. */
(() => {
  const C = window.C, TAU = Math.PI * 2, hs = C.hash;
  if (!C.forma) throw new Error('fondos.js necesita el módulo utileria cargado antes');
  const { rr, poli, elip } = C.caminos, forma = C.forma, masa = C.masa, tono = C.tono, frio = C.frio;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mez = (a, b, k) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  C.mezclaColor = mez;
  const HORAS = {
    dia: { cielo: ['#63aee6', '#d7edf8'], sol: '#fff6d8', solY: 0.2, amb: null, nube: '#ffffff', lejos: '#a9c4d8', luzVentana: 'rgba(255,244,200,0.34)' },
    tarde: { cielo: ['#de6f4f', '#fbd49a'], sol: '#fff0c0', solY: 0.7, amb: ['#ffb070', 0.2], nube: '#ffd3ae', lejos: '#c79a8f', luzVentana: 'rgba(255,170,90,0.42)' },
    noche: { cielo: ['#0b1030', '#2a3868'], sol: '#f2f0dc', solY: 0.22, luna: true, amb: ['#4a5cb0', 0.5], nube: '#34406e', lejos: '#252e58', luzVentana: 'rgba(150,170,255,0.2)' },
    noche_clara: { cielo: ['#101a45', '#3d4f8f'], sol: '#f2f0dc', solY: 0.22, luna: true, amb: ['#7a8cd0', 0.28], nube: '#44527f', lejos: '#2f3a6a', luzVentana: 'rgba(150,170,255,0.2)' },
    tormenta: { cielo: ['#141a26', '#3a4556'], sol: null, amb: ['#2a3550', 0.45], nube: '#2c3444', lejos: '#1e2633', luzVentana: 'rgba(180,200,230,0.18)' },
    nublado: { cielo: ['#8591a3', '#c6cdd6'], sol: null, amb: ['#8e98ac', 0.2], nube: '#dde2e8', lejos: '#96a0ae', luzVentana: 'rgba(225,232,245,0.22)' }
  };
  C.HORAS = HORAS;
  const repetir = (px, f, paso, margen, fn) => { const o = px * f, W = C.W; for (let i = Math.floor((o - margen) / paso); i * paso - o < W + margen; i++) fn(i * paso - o, i); };

  const cielo = (g, hp, e, yh, o = {}) => {
    const W = C.W, t = e.t || 0, px = e.x || 0;
    const gr = g.createLinearGradient(0, 0, 0, yh); gr.addColorStop(0, hp.cielo[0]); gr.addColorStop(1, hp.cielo[1]); g.fillStyle = gr; g.fillRect(0, 0, W, C.H);
    if (hp.luna) { for (let i = 0; i < 70; i++) { const x = hs(i * 3.1) * W, y = hs(i * 7.7) * yh * 0.85, a = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + hs(i) * 1.2) + i)); g.fillStyle = `rgba(255,255,240,${a * 0.9})`; g.beginPath(); g.arc(x, y, 1.2 + hs(i * 1.9) * 1.8, 0, TAU); g.fill(); } }
    if (hp.sol && o.sol !== false) {
      const sx = W * (o.solX ?? 0.74) - px * 0.02, sy = yh * hp.solY, R = hp.luna ? 46 : 64;
      const gl = g.createRadialGradient(sx, sy, R * 0.6, sx, sy, R * 5); gl.addColorStop(0, hp.luna ? 'rgba(200,210,255,0.3)' : 'rgba(255,240,190,0.55)'); gl.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = gl; g.fillRect(sx - R * 5, sy - R * 5, R * 10, R * 10);
      g.beginPath(); g.arc(sx, sy, R, 0, TAU); g.fillStyle = hp.sol; g.fill();
      if (hp.luna) { g.fillStyle = 'rgba(160,165,190,0.5)'; for (const [dx, dy, r] of [[-14, -8, 9], [12, 10, 7], [6, -18, 5]]) { g.beginPath(); g.arc(sx + dx, sy + dy, r, 0, TAU); g.fill(); } }
    }
    if (o.nubes !== false) for (let i = 0; i < 5; i++) {
      const s = 0.7 + hs(i * 5.3) * 0.8, y = yh * (0.12 + hs(i * 2.7) * 0.5), x = ((hs(i * 9.1) * (W + 700) + t * (5 + i * 2) - px * 0.06) % (W + 700) + W + 700) % (W + 700) - 350;
      g.save(); g.globalAlpha = hp.luna ? 0.7 : 0.94; masa(g, [[x - 70 * s, y + 8 * s, 40 * s], [x, y - 14 * s, 58 * s], [x + 76 * s, y + 6 * s, 44 * s], [x + 20 * s, y + 20 * s, 46 * s], [x - 30 * s, y + 22 * s, 40 * s]], hp.nube, { lw: 0, sombra: 12 * s }); g.restore();
    }
  };
  const colinas = (g, y0, amp, long, color, px, f, semilla) => { const W = C.W; g.beginPath(); g.moveTo(0, C.H); for (let x = 0; x <= W; x += 24) { const u = (x + px * f) / long; g.lineTo(x, y0 - (Math.sin(u + semilla) * 0.6 + Math.sin(u * 2.3 + semilla * 2) * 0.4) * amp); } g.lineTo(W, C.H); g.closePath(); g.fillStyle = color; g.fill(); };
  const tenir = (g, hp, extra) => { if (hp.amb) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.globalAlpha = hp.amb[1]; g.fillStyle = hp.amb[0]; g.fillRect(0, 0, C.W, C.H); g.restore(); } if (extra) extra(); C.vineta(g, (hp.luna ? 0.5 : 0.26) * (C.H > C.W ? 0.4 : 1)); };
  const foco = (g, x, y, r, col, k = 1) => { g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(x, y, r * 0.04, x, y, r); gr.addColorStop(0, col.replace('A', String(0.5 * k))); gr.addColorStop(1, col.replace('A', '0')); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };

  const LUGARES = {};

  LUGARES.campo = (o, hp) => {
    const piso = o.piso ?? 800, pasto = o.pasto || '#6aa857', camino = o.camino;
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, t = e.t || 0, W = C.W;
        cielo(g, hp, e, piso - 120, o);
        colinas(g, piso - 150, 70, 520, mez(pasto, hp.lejos, 0.78), px, 0.12, 1.3);
        colinas(g, piso - 90, 52, 380, mez(pasto, hp.lejos, 0.5), px, 0.25, 4.1);
        repetir(px, 0.25, 330, 120, (x, i) => { if (hs(i * 3.3) < 0.55) return; const y = piso - 92 - hs(i) * 30, s = 0.5 + hs(i * 1.7) * 0.3, c = mez('#3f8a4c', hp.lejos, 0.45); g.fillStyle = mez('#6b4a34', hp.lejos, 0.5); g.fillRect(x - 5 * s, y - 60 * s, 10 * s, 70 * s); masa(g, [[x - 34 * s, y - 80 * s, 36 * s], [x + 30 * s, y - 84 * s, 38 * s], [x, y - 118 * s, 44 * s]], c, { lw: 0, sombra: 10 }); });
        colinas(g, piso - 26, 22, 300, mez(pasto, hp.lejos, 0.22), px, 0.5, 7.7);
        const gr = g.createLinearGradient(0, piso - 20, 0, C.H); gr.addColorStop(0, pasto); gr.addColorStop(1, tono(pasto, -0.22)); g.fillStyle = gr; g.fillRect(0, piso - 8, W, C.H - piso + 8);
        if (camino) { g.beginPath(); g.moveTo(W * 0.5 - 60 - px * 0.5, piso - 6); g.lineTo(W * 0.5 + 60 - px * 0.5, piso - 6); g.lineTo(W * 0.5 + 520 - px, C.H); g.lineTo(W * 0.5 - 520 - px, C.H); g.closePath(); g.fillStyle = typeof camino === 'string' ? camino : '#c9a878'; g.fill(); }
        g.lineCap = 'round';
        repetir(px, 1, 58, 40, (x, i) => { const y = piso + 14 + hs(i * 2.9) * (C.H - piso - 30), k = 0.7 + (y - piso) / 260, sw = Math.sin(t * 1.4 + i) * 3 * k; g.strokeStyle = hs(i * 4.1) < 0.5 ? tono(pasto, -0.26) : tono(pasto, 0.16); g.lineWidth = 3 * k; g.beginPath(); for (const d of [-7, 0, 7]) { g.moveTo(x + d * k, y); g.quadraticCurveTo(x + d * k, y - 12 * k, x + d * 1.6 * k + sw, y - 20 * k); } g.stroke(); if (o.flores && hs(i * 6.3) < 0.3) { g.fillStyle = ['#f6e06a', '#f2f2f2', '#e88aa8'][i % 3 < 0 ? 0 : Math.abs(i) % 3]; g.beginPath(); g.arc(x + sw, y - 22 * k, 5 * k, 0, TAU); g.fill(); } });
      },
      frente() {},
      luz(g) { tenir(g, hp); }
    };
  };

  LUGARES.bosque = (o, hp) => {
    const piso = o.piso ?? 820, hoja = o.color || '#3f8a4c', suelo = o.suelo || '#5d7a45', abedul = o.clase === 'abedul', pino = o.clase === 'pino';
    const niebla = mez(hp.cielo[1], '#ffffff', 0.25);
    const fila = (g, px, f, paso, k, y, sem, e) => repetir(px, f, paso, 260, (x, i) => {
      const xx = x + hs(i * 2.1 + sem) * paso * 0.6, w = (18 + hs(i * 3.7 + sem) * 16) * (0.5 + f * 0.7), tr = mez(abedul ? '#ebe6dc' : '#5b3d29', niebla, k), fo = mez(hoja, niebla, k), yy = y + hs(i + sem) * 16;
      g.fillStyle = tr; g.fillRect(xx - w / 2, -20, w, yy + 20);
      if (abedul) { g.fillStyle = mez('#3b3640', niebla, k); for (let j = 0; j < 9; j++) g.fillRect(xx - w / 2 + hs(i + j) * w * 0.4, yy - 60 - j * 78 - hs(j + i) * 30, w * 0.55, 7 * (0.5 + f)); }
      else { g.fillStyle = mez('#3d2819', niebla, k); g.fillRect(xx + w * 0.18, -20, w * 0.32, yy + 20); }
      const sw = Math.sin((e.t || 0) * 0.8 + i) * 5 * f, R = (pino ? 60 : 96) * (0.5 + f * 0.8), cy = pino ? yy - 330 * (0.5 + f) : 40 + hs(i * 5.5 + sem) * 110;
      if (pino) { for (let j = 0; j < 4; j++) { const yb = cy + j * R * 0.9; g.beginPath(); g.moveTo(xx + sw, yb - R * 1.5); g.lineTo(xx + R * (1 + j * 0.28), yb); g.lineTo(xx - R * (1 + j * 0.28), yb); g.closePath(); g.fillStyle = j % 2 ? fo : mez(fo, '#ffffff', 0.07); g.fill(); } }
      else masa(g, [[xx - R + sw, cy + 10, R * 0.85], [xx + R + sw, cy, R * 0.9], [xx + sw, cy - R * 0.5, R], [xx - R * 0.4 + sw, cy + R * 0.55, R * 0.8], [xx + R * 0.5 + sw, cy + R * 0.5, R * 0.82]], fo, { lw: 0, sombra: 16 * f + 4 });
    });
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W, t = e.t || 0;
        const gr = g.createLinearGradient(0, 0, 0, piso); gr.addColorStop(0, mez(hp.cielo[0], niebla, 0.5)); gr.addColorStop(1, niebla); g.fillStyle = gr; g.fillRect(0, 0, W, piso);
        fila(g, px, 0.15, 150, 0.8, piso - 40, 1, e);
        g.fillStyle = niebla; g.globalAlpha = 0.42; g.fillRect(0, 0, W, piso); g.globalAlpha = 1;
        fila(g, px, 0.32, 230, 0.52, piso - 22, 2, e);
        const nb = g.createLinearGradient(0, piso - 320, 0, piso); nb.addColorStop(0, 'rgba(255,255,255,0)'); nb.addColorStop(1, niebla); g.globalAlpha = 0.6; g.fillStyle = nb; g.fillRect(0, piso - 320, W, 320); g.globalAlpha = 1;
        fila(g, px, 0.6, 400, 0.2, piso - 6, 3, e);
        const gs = g.createLinearGradient(0, piso - 30, 0, C.H); gs.addColorStop(0, mez(suelo, niebla, 0.25)); gs.addColorStop(1, tono(suelo, -0.28)); g.fillStyle = gs; g.fillRect(0, piso - 30, W, C.H - piso + 30);
        g.lineCap = 'round';
        repetir(px, 1, 74, 60, (x, i) => { const y = piso + 6 + hs(i * 2.9) * (C.H - piso - 30), k = 0.8 + (y - piso) / 240, sw = Math.sin(t * 1.3 + i) * 3; if (hs(i * 7.1) < 0.35) { g.fillStyle = 'rgba(20,24,30,0.16)'; g.beginPath(); g.ellipse(x, y, 46 * k, 9 * k, 0, 0, TAU); g.fill(); return; } g.strokeStyle = hs(i * 4.1) < 0.5 ? tono(suelo, -0.3) : tono(hoja, 0.1); g.lineWidth = 3.4 * k; g.beginPath(); for (const d of [-10, -4, 3, 10]) { g.moveTo(x + d * k, y); g.quadraticCurveTo(x + d * 1.4 * k, y - 14 * k, x + d * 2.2 * k + sw, y - 22 * k); } g.stroke(); });
      },
      frente(g, e) {
        const px = e.x || 0, W = C.W, osc = mez(C.mezclaColor('#2e4a3a', hoja, 0.3), '#1a1420', hp.luna ? 0.7 : 0.3);
        if (o.frente === false) return;
        repetir(px, 1.35, 1700, 400, (x, i) => { const xx = x + 60 + hs(i * 9.9) * 200, w = 86; g.fillStyle = osc; g.beginPath(); g.moveTo(xx - w / 2, -40); g.lineTo(xx + w / 2, -40); g.lineTo(xx + w / 2 + 6, C.H - 60); g.quadraticCurveTo(xx + w / 2 + 14, C.H, xx + w / 2 + 60, C.H + 40); g.lineTo(xx - w / 2 - 60, C.H + 40); g.quadraticCurveTo(xx - w / 2 - 14, C.H, xx - w / 2 - 6, C.H - 60); g.closePath(); g.fill(); });
        masa(g, [[-40 - px * 0.2, -30, 190], [240 - px * 0.2, -90, 170], [W + 60 - px * 0.2, -40, 210], [W - 240 - px * 0.2, -100, 170]], osc, { lw: 0, sombra: 0 });
      },
      luz(g, e) {
        tenir(g, hp, () => { if (hp.luna || !hp.sol) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 4; i++) { const x = C.W * (0.18 + i * 0.22) - (e.x || 0) * 0.3, a = 0.07 + 0.03 * Math.sin((e.t || 0) * 0.5 + i * 2); const gr = g.createLinearGradient(x, 0, x - 300, C.H); gr.addColorStop(0, `rgba(255,246,200,${a * 2})`); gr.addColorStop(1, 'rgba(255,246,200,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, -10); g.lineTo(x + 130, -10); g.lineTo(x - 250, C.H); g.lineTo(x - 520, C.H); g.closePath(); g.fill(); } g.restore(); });
      }
    };
  };

  LUGARES.calle = (o, hp) => {
    const piso = o.piso ?? 800, PAL = o.colores || ['#d8c3a5', '#c7b3c9', '#b5c7bd', '#d9b08c', '#aebfd6'], noche = !!hp.luna;
    const postes = [];
    const edificio = (g, x, i) => {
      const w = 330 + hs(i * 1.3) * 150, h = 380 + hs(i * 2.9) * 240, col = PAL[((i % PAL.length) + PAL.length) % PAL.length], y = piso - 54;
      forma(g, rr(x, y - h, w, h + 6, 4), col, { sombra: 16, brillo: 0, lw: 5 });
      forma(g, rr(x - 10, y - h - 16, w + 20, 22, 4), tono(col, -0.16), { sombra: 4, brillo: 0, lw: 4 });
      const cols = Math.floor((w - 50) / 78), filas = Math.floor((h - 190) / 96);
      for (let r = 0; r < filas; r++) for (let c = 0; c < cols; c++) { const wx = x + 34 + c * ((w - 68 - 46) / Math.max(1, cols - 1)), wy = y - h + 40 + r * 96, luz = hs(i * 7.1 + r * 3.3 + c * 1.9) < (noche ? 0.55 : 0.1); forma(g, rr(wx, wy, 46, 60, 4), luz ? '#ffd98a' : (noche ? '#1f2a4a' : '#7fa4c4'), { sombra: 0, brillo: 0, lw: 3.5 }); if (!luz) { g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.moveTo(wx + 6, wy + 54); g.lineTo(wx + 26, wy + 6); g.lineTo(wx + 36, wy + 6); g.lineTo(wx + 16, wy + 54); g.fill(); } forma(g, rr(wx - 5, wy + 60, 56, 8, 3), tono(col, -0.2), { sombra: 0, brillo: 0, lw: 3 }); }
      const toldo = ['#c9573f', '#3f7fa8', '#4f8f6a', '#d9a23f'][Math.abs(i) % 4], dx = x + w * 0.16;
      forma(g, rr(dx, y - 132, 70, 132, 4), tono(col, -0.42), { sombra: 5, brillo: 0, lw: 4 }); g.fillStyle = '#e2c170'; g.beginPath(); g.arc(dx + 58, y - 62, 4.5, 0, TAU); g.fill();
      forma(g, rr(x + w * 0.46, y - 126, w * 0.42, 84, 4), noche ? '#ffe2a0' : '#9fc0d8', { sombra: 0, brillo: 0, lw: 4 });
      forma(g, poli([[x + w * 0.42, y - 150], [x + w * 0.92, y - 150], [x + w * 0.96, y - 112], [x + w * 0.38, y - 112]]), toldo, { sombra: 6, lw: 4, dentro: gg => { gg.fillStyle = 'rgba(255,255,255,0.3)'; for (let k = 0; k < 6; k += 2) gg.fillRect(x + w * 0.38 + k * w * 0.1, y - 152, w * 0.1, 44); } });
      return w;
    };
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W; postes.length = 0;
        cielo(g, hp, e, piso - 40, o);
        repetir(px, 0.14, 150, 200, (x, i) => { const h = 200 + hs(i * 3.7) * 330, w = 110 + hs(i * 1.1) * 60; g.fillStyle = mez('#7d8aa0', hp.lejos, 0.72); g.fillRect(x, piso - 60 - h, w, h + 40); if (noche) { g.fillStyle = 'rgba(255,220,140,0.55)'; for (let k = 0; k < 7; k++) if (hs(i * 9 + k) < 0.5) g.fillRect(x + 14 + (k % 3) * 30, piso - 40 - h + 26 + Math.floor(k / 3) * 60 + hs(k + i) * 30, 12, 16); } });
        g.fillStyle = hp.cielo[1]; g.globalAlpha = 0.3; g.fillRect(0, 0, W, piso); g.globalAlpha = 1;
        repetir(px, 0.7, 520, 560, (x, i) => edificio(g, x, i));
        forma(g, rr(-20, piso - 56, W + 40, 62, 0), '#b9b4ad', { sombra: 0, brillo: 0, lw: 0 }); g.strokeStyle = 'rgba(40,36,48,0.22)'; g.lineWidth = 3; repetir(px, 0.86, 150, 20, x => { g.beginPath(); g.moveTo(x, piso - 54); g.lineTo(x - 16, piso + 4); g.stroke(); });
        g.fillStyle = '#8b8780'; g.fillRect(0, piso + 2, W, 16); g.fillStyle = C.LINEA; g.fillRect(0, piso + 2, W, 4);
        const ga = g.createLinearGradient(0, piso + 18, 0, C.H); ga.addColorStop(0, '#55535c'); ga.addColorStop(1, '#3f3d46'); g.fillStyle = ga; g.fillRect(0, piso + 18, W, C.H - piso);
        g.fillStyle = '#e6dfc6'; repetir(px, 1.15, 300, 200, x => { g.beginPath(); g.moveTo(x, piso + 150); g.lineTo(x + 150, piso + 150); g.lineTo(x + 158, piso + 166); g.lineTo(x - 8, piso + 166); g.fill(); });
        repetir(px, 0.92, 760, 200, (x, i) => { const xx = x + 240; forma(g, rr(xx - 7, piso - 420, 14, 430, 5), '#3d3b45', { sombra: 4, brillo: 3, lw: 4 }); forma(g, rr(xx - 7, piso - 426, 96, 12, 6), '#3d3b45', { sombra: 0, brillo: 0, lw: 4 }); forma(g, rr(xx + 64, piso - 416, 40, 20, 8), noche ? '#fff0b8' : '#e8e4d6', { sombra: 0, brillo: 0, lw: 4 }); postes.push(xx + 84); });
      },
      frente() {},
      luz(g) { tenir(g, hp, () => { if (noche) for (const x of postes) { foco(g, x, piso - 400, 520, 'rgba(255,214,140,A)', 1.1); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,214,140,0.16)'; g.beginPath(); g.ellipse(x, piso + 40, 300, 50, 0, 0, TAU); g.fill(); g.restore(); } }); }
    };
  };

  LUGARES.interior = (o, hp) => {
    const piso = o.piso ?? 800, pared = o.pared || '#d9c9b0', tipoPiso = o.suelo || 'madera', colPiso = o.colorPiso || (tipoPiso === 'madera' ? '#b08a5e' : '#cfc6b8'), tapiz = o.tapiz, vx = o.ventanaX;
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W, f = 0.9;
        const gp = g.createLinearGradient(0, 0, 0, piso); gp.addColorStop(0, tono(pared, -0.2)); gp.addColorStop(0.35, pared); gp.addColorStop(1, tono(pared, 0.08)); g.fillStyle = gp; g.fillRect(0, 0, W, piso);
        if (tapiz === 'rayas') { g.fillStyle = 'rgba(255,255,255,0.1)'; repetir(px, f, 96, 60, x => g.fillRect(x, 0, 40, piso)); }
        if (tapiz === 'puntos') { g.fillStyle = 'rgba(255,255,255,0.16)'; repetir(px, f, 110, 60, (x, i) => { for (let y = 60 + (Math.abs(i) % 2) * 55; y < piso - 150; y += 110) { g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); } }); }
        if (tapiz === 'madera') { g.strokeStyle = 'rgba(40,24,12,0.2)'; g.lineWidth = 3; repetir(px, f, 130, 60, x => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, piso); g.stroke(); }); }
        if (o.friso !== false) { g.fillStyle = tono(pared, -0.12); g.fillRect(0, piso - 190, W, 190); g.fillStyle = tono(pared, 0.2); g.fillRect(0, piso - 196, W, 10); g.strokeStyle = 'rgba(40,30,20,0.16)'; g.lineWidth = 3; repetir(px, f, 210, 60, x => g.strokeRect(x + 24, piso - 160, 162, 110)); }
        if (vx != null) { const wx = vx - px * f; g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = hp.luzVentana; g.beginPath(); g.moveTo(wx - 150, piso - 560); g.lineTo(wx + 150, piso - 560); g.lineTo(wx + 560, piso); g.lineTo(wx + 150, piso); g.closePath(); g.fill(); g.restore(); }
        g.fillStyle = tono(colPiso, -0.36); g.fillRect(0, piso - 22, W, 22); g.fillStyle = tono(pared, 0.26); g.fillRect(0, piso - 26, W, 6);
        const gs = g.createLinearGradient(0, piso, 0, C.H); gs.addColorStop(0, tono(colPiso, -0.12)); gs.addColorStop(1, tono(colPiso, 0.08)); g.fillStyle = gs; g.fillRect(0, piso, W, C.H - piso);
        const cx = W / 2 - px, vy = piso - 260;
        if (tipoPiso === 'madera') { g.strokeStyle = 'rgba(50,30,14,0.28)'; g.lineWidth = 3; for (let i = -18; i <= 18; i++) { g.beginPath(); g.moveTo(cx + i * 150 * ((piso - vy) / (C.H + 500 - vy)), piso); g.lineTo(cx + i * 150, C.H + 500); g.stroke(); } for (let j = 0; j < 30; j++) { const i = (j % 12) - 6 + 0.5, d = 40 + hs(j * 3.3) * (C.H - piso), y = piso + d, k = (y - vy) / (C.H + 500 - vy); g.beginPath(); g.moveTo(cx + (i - 0.5) * 150 * k, y); g.lineTo(cx + (i + 0.5) * 150 * k, y); g.stroke(); } }
        else if (tipoPiso === 'loseta') { g.strokeStyle = 'rgba(40,40,60,0.2)'; g.lineWidth = 3; for (let i = -18; i <= 18; i++) { g.beginPath(); g.moveTo(cx + i * 170 * ((piso - vy) / (C.H + 500 - vy)), piso); g.lineTo(cx + i * 170, C.H + 500); g.stroke(); } for (let j = 1; j < 7; j++) { const y = piso + Math.pow(j / 7, 1.7) * (C.H - piso + 40); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
        if (vx != null) { const wx = vx - px * f; g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = hp.luzVentana; g.beginPath(); g.moveTo(wx + 150, piso); g.lineTo(wx + 560, piso); g.lineTo(wx + 900, C.H); g.lineTo(wx + 330, C.H); g.closePath(); g.fill(); g.restore(); }
        if (o.alfombra) { g.save(); g.translate(W / 2 - px, piso + (C.H - piso) * 0.56); g.scale(1, 0.2); g.beginPath(); g.arc(0, 0, 660, 0, TAU); g.fillStyle = o.alfombra; g.fill(); g.lineWidth = 30; g.strokeStyle = tono(o.alfombra, 0.4); g.stroke(); g.beginPath(); g.arc(0, 0, 500, 0, TAU); g.lineWidth = 8; g.strokeStyle = tono(o.alfombra, -0.2); g.stroke(); g.restore(); }
      },
      frente() {},
      luz(g, e) { tenir(g, hp, () => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createLinearGradient(0, 0, 0, 260); gr.addColorStop(0, 'rgba(20,14,34,0.3)'); gr.addColorStop(1, 'rgba(20,14,34,0)'); g.fillStyle = gr; g.fillRect(0, 0, C.W, 260); g.restore(); }); }
    };
  };

  LUGARES.mar = (o, hp) => {
    const piso = o.piso ?? 860, agua = o.agua || '#2f7fa6', arena = o.arena || '#e6cf9c', yh = o.horizonte ?? 520, playa = o.playa !== false;
    return {
      piso, horizonte: yh,
      dibujar(g, e) {
        const px = e.x || 0, t = e.t || 0, W = C.W;
        cielo(g, hp, e, yh, { ...o, solX: o.solX ?? 0.3 });
        if (o.isla !== false) colinas(g, yh + 4, 40, 420, mez('#5d8a6a', hp.lejos, 0.6), px, 0.08, 2.2);
        if (o.monte) {
          const ma = e.monte ?? 1;
          if (ma > 0) {
            g.save(); g.globalAlpha = ma; g.fillStyle = mez('#47705e', hp.lejos, 0.45); g.beginPath(); g.moveTo(-50, yh + 4); g.bezierCurveTo(W * 0.25, yh - 110, W * 0.42, yh - 240, W * 0.6, yh - 250); g.bezierCurveTo(W * 0.78, yh - 240, W * 0.95, yh - 110, W + 50, yh + 4); g.closePath(); g.fill();
            g.fillStyle = mez('#5f8f6c', hp.lejos, 0.4); g.fillRect(-50, yh - 12, W + 100, 16);
            if (e.luces) for (let i = 0; i < 24; i++) { const x = W * 0.12 + i * 34 + Math.sin(i * 7) * 12, y = yh - 4 - (i % 3) * 5; g.fillStyle = 'rgba(255,200,120,0.2)'; g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,224,160,0.95)'; g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.fill(); }
            g.restore();
          }
          if (e.tapa) { g.save(); g.globalAlpha = e.tapa; g.fillStyle = hp.nube || '#dde2e8'; for (let i = 0; i < 10; i++) { g.beginPath(); g.ellipse(-60 + i * W * 0.13, yh - 110 + Math.sin(i * 2.1) * 50, 170, 105, 0, 0, TAU); g.fill(); } g.fillRect(-60, yh - 110, W + 120, 114); g.restore(); }
        }
        const ga = g.createLinearGradient(0, yh, 0, piso); ga.addColorStop(0, mez(agua, hp.cielo[1], 0.45)); ga.addColorStop(1, agua); g.fillStyle = ga; g.fillRect(0, yh, W, C.H - yh);
        if (hp.sol) { const sx = W * (o.solX ?? 0.3) - px * 0.02; g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 16; i++) { const y = yh + 8 + i * i * 1.25, w = 30 + i * 13 + Math.sin(t * 2 + i) * 12; g.fillStyle = `rgba(255,240,190,${0.42 - i * 0.02})`; g.fillRect(sx - w / 2 + Math.sin(t * 1.3 + i * 1.7) * 8, y, w, 3 + i * 0.45); } g.restore(); }
        g.lineCap = 'round';
        for (let j = 0; j < 9; j++) { const y = yh + 22 + j * j * 4.6, k = 0.4 + j * 0.16; g.strokeStyle = `rgba(255,255,255,${0.16 + j * 0.03})`; g.lineWidth = 2 + j * 0.45; g.beginPath(); repetir(px, 0.2 + j * 0.09, 240 * k, 200, (x, i) => { const xx = x + hs(i * 3.1 + j) * 150 * k + Math.sin(t * 0.8 + j) * 22 * k; g.moveTo(xx, y); g.quadraticCurveTo(xx + 34 * k, y - 8 * k, xx + 70 * k, y); }); g.stroke(); }
        if (playa) {
          const yo = piso - 70, ola = x => yo + Math.sin(x * 0.006 + t * 1.1) * 12 + Math.sin(x * 0.015 - t * 0.7) * 5;
          g.beginPath(); g.moveTo(0, C.H); for (let x = 0; x <= W; x += 24) g.lineTo(x, ola(x + px) - 10); g.lineTo(W, C.H); g.closePath(); g.fillStyle = 'rgba(255,255,255,0.86)'; g.fill();
          g.beginPath(); g.moveTo(0, C.H); for (let x = 0; x <= W; x += 24) g.lineTo(x, ola(x + px) + 8 + Math.sin(t * 1.1) * 5); g.lineTo(W, C.H); g.closePath(); g.fillStyle = tono(arena, -0.16); g.fill();
          g.beginPath(); g.moveTo(0, C.H); for (let x = 0; x <= W; x += 24) g.lineTo(x, ola(x + px) + 36); g.lineTo(W, C.H); g.closePath(); const gs = g.createLinearGradient(0, yo, 0, C.H); gs.addColorStop(0, arena); gs.addColorStop(1, tono(arena, -0.14)); g.fillStyle = gs; g.fill();
          repetir(px, 1, 96, 40, (x, i) => { const y = piso - 10 + hs(i * 2.9) * (C.H - piso), k = hs(i * 5.3); g.fillStyle = k < 0.25 ? '#f6f1e4' : 'rgba(120,90,50,0.22)'; g.beginPath(); g.ellipse(x, y, k < 0.25 ? 7 : 14, k < 0.25 ? 5 : 3, 0, 0, TAU); g.fill(); });
        }
      },
      frente(g, e) { if (o.delante != null) olaFrente(g, hp, e, o.delante, agua); },
      luz(g) { tenir(g, hp); }
    };
  };

  LUGARES.nieve = (o, hp) => {
    const piso = o.piso ?? 800, nieve = o.color || '#eef3fa', sombra = '#b9c8e2';
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W;
        cielo(g, hp, e, piso - 80, o);
        repetir(px, 0.1, 460, 400, (x, i) => { const h = 250 + hs(i * 3.3) * 200, w = 430, y = piso - 70, c = mez('#8ea2c4', hp.lejos, 0.5), pico = [x + w * (0.4 + hs(i) * 0.2), y - h]; forma(g, poli([[x - 60, y], pico, [x + w + 60, y]]), c, { sombra: 0, brillo: 0, lw: 0 }); g.fillStyle = mez(nieve, hp.lejos, 0.25); g.beginPath(); g.moveTo(pico[0], pico[1]); g.lineTo(pico[0] + w * 0.2, pico[1] + h * 0.36); g.lineTo(pico[0] + w * 0.06, pico[1] + h * 0.28); g.lineTo(pico[0] - w * 0.03, pico[1] + h * 0.42); g.lineTo(pico[0] - w * 0.1, pico[1] + h * 0.26); g.lineTo(pico[0] - w * 0.18, pico[1] + h * 0.36); g.closePath(); g.fill(); g.fillStyle = 'rgba(30,40,80,0.16)'; g.beginPath(); g.moveTo(pico[0], pico[1]); g.lineTo(x + w + 60, y); g.lineTo(pico[0] + 30, y); g.closePath(); g.fill(); });
        colinas(g, piso - 46, 30, 360, mez(nieve, hp.lejos, 0.4), px, 0.3, 3.3);
        const gs = g.createLinearGradient(0, piso - 30, 0, C.H); gs.addColorStop(0, nieve); gs.addColorStop(1, mez(nieve, sombra, 0.55)); g.fillStyle = gs; g.fillRect(0, piso - 20, W, C.H - piso + 20);
        colinas(g, piso + 4, 12, 240, nieve, px, 0.75, 9.1);
        repetir(px, 1, 210, 160, (x, i) => { const y = piso + 30 + hs(i * 2.9) * (C.H - piso - 60), w = 120 + hs(i * 4.4) * 150; g.fillStyle = 'rgba(150,172,214,0.3)'; g.beginPath(); g.ellipse(x, y + 8, w, 12, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(x - 10, y, w * 0.86, 10, 0, 0, TAU); g.fill(); });
        if (o.hielo) repetir(px, 0.8, 520, 200, (x, i) => { const xx = x + hs(i) * 200, s = 0.7 + hs(i * 3) * 0.6; forma(g, poli([[xx - 70 * s, piso + 6], [xx - 40 * s, piso - 80 * s], [xx + 10 * s, piso - 124 * s], [xx + 60 * s, piso - 60 * s], [xx + 84 * s, piso + 6]]), '#cfe3f4', { sombra: 12, lw: 4, dentro: gg => { gg.strokeStyle = 'rgba(255,255,255,0.8)'; gg.lineWidth = 4; gg.beginPath(); gg.moveTo(xx - 20 * s, piso - 70 * s); gg.lineTo(xx + 6 * s, piso - 20 * s); gg.stroke(); } }); });
      },
      frente() {},
      luz(g, e) { tenir(g, hp, () => { if (!o.nevando) return; const t = e.t || 0, k = o.nevando === true ? 1 : o.nevando; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 130 * k; i++) { const v = 60 + hs(i * 1.7) * 110, x = ((hs(i * 3.3) * (C.W + 200) + Math.sin(t * 0.8 + i) * 40 - t * 30 * hs(i * 2.2)) % (C.W + 200) + C.W + 200) % (C.W + 200) - 100, y = (hs(i * 7.7) * C.H + t * v) % C.H; g.globalAlpha = 0.5 + hs(i) * 0.5; g.beginPath(); g.arc(x, y, 2 + hs(i * 5.1) * 3.5, 0, TAU); g.fill(); } g.restore(); }); }
    };
  };

  const raya = (g, pts, col, w = 3) => { g.save(); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); g.restore(); };
  /* Agregados para la historia de Harriet Jacobs (1 dic 2026): "pueblo" (calle de un pueblo del siglo XIX, de madera o de
     ladrillo) y "desvan" (hueco bajo el techo, visto desde dentro, con la luz de una rendija).
     Referencias:
     https://en.wikipedia.org/wiki/Edenton_Historic_District : casas de madera con tablas horizontales, techo de dos aguas,
       chimenea y contraventanas; de aquí la versión "madera".
     https://en.wikipedia.org/wiki/Rowhouse#New_York_City : casas de ladrillo en hilera con escalinata; versión "ladrillo"
       para Nueva York.
     https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation : "multiply" para la
       oscuridad del hueco y "screen" para el rayo de la rendija. */
  LUGARES.pueblo = (o, hp) => {
    const piso = o.piso ?? 1250, ladrillo = o.estilo === 'ladrillo', noche = !!hp.luna;
    const PAL = o.colores || (ladrillo ? ['#a8553f', '#9a4b3c', '#b8664a', '#8f4a3f'] : ['#ece4d2', '#d9d3c1', '#e6d7a8', '#c9d1cf', '#e8d9c6']);
    const ventana = (g, x, y, w, h, col, luzK) => {
      const luz = noche && luzK < 0.5;
      forma(g, rr(x, y, w, h, 3), luz ? '#ffd98a' : (noche ? '#1f2a4a' : '#6f8aa0'), { sombra: 0, brillo: 0, lw: 3.5, dentro: gg => { gg.strokeStyle = tono(col, 0.1); gg.lineWidth = 4; gg.beginPath(); gg.moveTo(x + w / 2, y); gg.lineTo(x + w / 2, y + h); gg.moveTo(x, y + h / 3); gg.lineTo(x + w, y + h / 3); gg.moveTo(x, y + h * 2 / 3); gg.lineTo(x + w, y + h * 2 / 3); gg.stroke(); } });
      if (!ladrillo) for (const s of [-1, 1]) forma(g, rr(s < 0 ? x - 24 : x + w + 2, y - 2, 22, h + 4, 3), '#3f5a4a', { sombra: 3, brillo: 0, lw: 3, dentro: gg => { for (let k = 1; k < 5; k++) raya(gg, [[s < 0 ? x - 22 : x + w + 4, y + k * h / 5], [s < 0 ? x - 4 : x + w + 22, y + k * h / 5]], frio('#3f5a4a', 0.3), 1.6); } });
    };
    const casa = (g, x, i) => {
      const w = (ladrillo ? 360 : 440) + hs(i * 1.3) * 120, h = (ladrillo ? 560 : 300) + hs(i * 2.9) * (ladrillo ? 120 : 80), col = PAL[((i % PAL.length) + PAL.length) % PAL.length], y = piso - 70;
      if (ladrillo) {
        forma(g, rr(x, y - h, w, h + 8, 2), col, { sombra: 14, brillo: 0, lw: 5, dentro: gg => { gg.strokeStyle = 'rgba(60,20,16,0.22)'; gg.lineWidth = 2; for (let yy = y - h + 10; yy < y; yy += 18) { gg.beginPath(); gg.moveTo(x, yy); gg.lineTo(x + w, yy); gg.stroke(); } } });
        forma(g, rr(x - 12, y - h - 24, w + 24, 28, 3), '#d9cdb8', { sombra: 4, brillo: 0, lw: 4 });
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { if (r === 2 && c === 0) continue; ventana(g, x + 40 + c * (w - 130) / 2, y - h + 50 + r * 150, 56, 96, col, hs(i * 3 + r * 7 + c)); forma(g, rr(x + 34 + c * (w - 130) / 2, y - h + 42 + r * 150, 68, 12, 2), '#d9cdb8', { sombra: 0, brillo: 0, lw: 3 }); }
        forma(g, rr(x + 30, y - 180, 80, 160, 4), '#3b2a26', { sombra: 5, brillo: 0, lw: 4 });
        for (let k = 0; k < 3; k++) forma(g, rr(x + 14 - k * 10, y - 26 + k * 10 - 24, 112 + k * 20, 22, 3), '#9a958c', { sombra: 3, brillo: 0, lw: 3 });
        return w;
      }
      forma(g, poli([[x - 30, y - h + 4], [x + w / 2, y - h - w * 0.32], [x + w + 30, y - h + 4]]), '#5b4b4a', { sombra: 10, brillo: 0, lw: 5, dentro: gg => { for (let k = 1; k < 6; k++) raya(gg, [[x - 30 + k * 20, y - h + 4 - k * 4], [x + w + 30 - k * 20, y - h + 4 - k * 4]], 'rgba(0,0,0,0.18)', 2); } });
      forma(g, rr(x + w * 0.7, y - h - w * 0.32 - 20, 50, w * 0.32 + 10, 3), '#9c5b4a', { sombra: 5, brillo: 0, lw: 4 });
      forma(g, rr(x, y - h, w, h + 8, 2), col, { sombra: 14, brillo: 0, lw: 5, dentro: gg => { gg.strokeStyle = frio(col, 0.22); gg.lineWidth = 2.4; for (let yy = y - h + 18; yy < y; yy += 22) { gg.beginPath(); gg.moveTo(x, yy); gg.lineTo(x + w, yy); gg.stroke(); } } });
      ventana(g, x + 50, y - h + 60, 70, 110, col, hs(i * 5.1)); ventana(g, x + w - 120, y - h + 60, 70, 110, col, hs(i * 6.3));
      forma(g, rr(x + w / 2 - 44, y - 190, 88, 182, 3), '#6b4a34', { sombra: 6, brillo: 0, lw: 4, dentro: gg => { gg.strokeStyle = frio('#6b4a34', 0.3); gg.lineWidth = 3; gg.strokeRect(x + w / 2 - 30, y - 176, 60, 70); gg.strokeRect(x + w / 2 - 30, y - 94, 60, 70); } });
      forma(g, poli([[x + w / 2 - 110, y - 210], [x + w / 2 + 110, y - 210], [x + w / 2 + 126, y - 186], [x + w / 2 - 126, y - 186]]), '#5b4b4a', { sombra: 4, brillo: 0, lw: 4 });
      for (const s of [-1, 1]) forma(g, rr(x + w / 2 + s * 100 - 7, y - 190, 14, 190, 3), tono(col, 0.1), { sombra: 3, brillo: 0, lw: 3.5 });
      forma(g, rr(x + w / 2 - 130, y - 6, 260, 18, 3), '#8d8478', { sombra: 2, brillo: 0, lw: 3.5 });
      return w;
    };
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W;
        cielo(g, hp, e, piso - 120, o);
        repetir(px, 0.12, 220, 300, (x, i) => { const r = 90 + hs(i * 2.3) * 70; masa(g, [[x, piso - 160 - hs(i) * 60, r], [x + 90, piso - 140, r * 0.8]], mez('#4f7a52', hp.lejos, 0.68), { lw: 0, sombra: 0 }); });
        g.fillStyle = mez('#7d8f6a', hp.lejos, 0.5); g.fillRect(0, piso - 150, W, 90);
        let xx = 0;
        repetir(px, 0.62, 640, 700, (x, i) => { casa(g, x + 40, i); if (hs(i * 4.7) < 0.6) masa(g, [[x + 600, piso - 420, 90], [x + 540, piso - 360, 70], [x + 660, piso - 350, 76]], mez('#4f8a50', hp.lejos, 0.2), { sombra: 14 }); });
        g.fillStyle = mez('#6f9a58', hp.lejos, 0.15); g.fillRect(0, piso - 64, W, 40);
        const gs = g.createLinearGradient(0, piso - 30, 0, C.H); gs.addColorStop(0, ladrillo ? '#8a857c' : '#c2a47a'); gs.addColorStop(1, ladrillo ? '#5f5b55' : '#9a7c58'); g.fillStyle = gs; g.fillRect(0, piso - 30, W, C.H - piso + 30);
        g.strokeStyle = 'rgba(70,50,30,0.25)'; g.lineWidth = 4;
        for (const k of [0.3, 0.42, 0.7, 0.82]) { const y = piso + (C.H - piso) * k; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 60) g.lineTo(x, y + Math.sin((x + px) * 0.01 + k * 9) * 5); g.stroke(); }
        repetir(px, 1, 130, 60, (x, i) => { const y = piso + 20 + hs(i * 2.9) * (C.H - piso - 40); g.fillStyle = 'rgba(90,70,50,0.35)'; g.beginPath(); g.ellipse(x + hs(i) * 60, y, 10 + hs(i * 3) * 8, 5, 0, 0, TAU); g.fill(); });
      },
      frente() {},
      luz(g) { tenir(g, hp); }
    };
  };

  LUGARES.desvan = (o, hp) => {
    const piso = o.piso ?? 1300, alto = o.alto ?? 360, ys = piso - alto, madera = o.madera || '#6b4a35', rx = o.rendija ? o.rendija[0] : C.W * 0.84, ry = o.rendija ? o.rendija[1] : ys + 70;
    const colLuz = hp.luna ? '150,170,230' : hp === HORAS.tarde ? '255,180,110' : hp.sol ? '255,226,170' : '210,220,235';
    return {
      piso, rendija: [rx, ry],
      dibujar(g, e) {
        const W = C.W, px = (e.x || 0), vx = W / 2 - px * 0.3, vy = ys + alto * 0.45;
        g.fillStyle = '#1a1210'; g.fillRect(0, 0, W, C.H);
        const gr = g.createLinearGradient(0, 0, 0, ys); gr.addColorStop(0, tono(madera, -0.1)); gr.addColorStop(1, tono(madera, -0.55)); g.fillStyle = gr; g.fillRect(0, 0, W, ys + 8);
        g.strokeStyle = 'rgba(20,12,8,0.6)'; g.lineWidth = 4;
        for (let k = 1; k < 26; k++) { const y = ys - Math.pow(0.84, k) * ys * 1.8 + ys * 0.02; if (y < 0) continue; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        for (let i = -8; i <= 8; i++) { g.fillStyle = tono(madera, -0.35); g.beginPath(); g.moveTo(vx + i * 30 - 6, ys); g.lineTo(vx + i * 30 + 6, ys); g.lineTo(vx + i * 360 + 34, -20); g.lineTo(vx + i * 360 - 34, -20); g.closePath(); g.fill(); g.strokeStyle = 'rgba(15,8,6,0.7)'; g.lineWidth = 3; g.stroke(); }
        for (let i = 0; i < 9; i++) { const x = hs(i * 4.1) * W, y = hs(i * 2.3) * ys * 0.9; g.fillStyle = 'rgba(15,8,6,0.5)'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); }
        const gf = g.createLinearGradient(0, ys, 0, piso); gf.addColorStop(0, '#0d0907'); gf.addColorStop(1, tono(madera, -0.6)); g.fillStyle = gf; g.fillRect(0, ys, W, piso - ys + 4);
        const gs = g.createLinearGradient(0, piso, 0, C.H); gs.addColorStop(0, tono(madera, -0.45)); gs.addColorStop(1, tono(madera, -0.05)); g.fillStyle = gs; g.fillRect(0, piso, W, C.H - piso);
        g.strokeStyle = 'rgba(20,12,8,0.55)'; g.lineWidth = 3.5;
        for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(vx + i * 26, piso); g.lineTo(vx + i * 210, C.H + 40); g.stroke(); }
        g.strokeStyle = 'rgba(20,12,8,0.4)'; g.lineWidth = 3;
        for (let i = -14; i < 14; i++) for (let k = 0; k < 3; k++) { const f = Math.pow(0.15 + (k + C.hash(i * 3.1 + k)) / 3 * 0.85, 1.6), y = piso + f * (C.H - piso), xa = vx + i * (26 + (210 - 26) * f), xb = vx + (i + 1) * (26 + (210 - 26) * f); g.beginPath(); g.moveTo(xa, y); g.lineTo(xb, y); g.stroke(); }
        g.fillStyle = 'rgba(255,230,190,0.05)'; for (let i = -14; i < 14; i += 2) { g.beginPath(); g.moveTo(vx + i * 26, piso); g.lineTo(vx + (i + 1) * 26, piso); g.lineTo(vx + (i + 1) * 210, C.H + 40); g.lineTo(vx + i * 210, C.H + 40); g.closePath(); g.fill(); }
        g.save(); g.translate(rx, ry); g.fillStyle = `rgb(${colLuz})`; g.beginPath(); g.moveTo(-14, -8); g.lineTo(-4, -14); g.lineTo(12, -10); g.lineTo(15, 6); g.lineTo(2, 14); g.lineTo(-13, 8); g.closePath(); g.fill(); g.strokeStyle = '#0d0907'; g.lineWidth = 4; g.stroke(); g.restore();
      },
      frente() {},
      luz(g, e) {
        const t = e.t || 0, k = o.luzK ?? 1;
        g.save(); g.globalCompositeOperation = 'multiply';
        const gd = g.createRadialGradient(rx, ry + 120, 60, rx - C.W * 0.25, ry + 260, C.W * 1.05); gd.addColorStop(0, 'rgba(255,255,255,1)'); gd.addColorStop(0.5, hp.luna ? 'rgba(140,146,190,1)' : 'rgba(215,190,172,1)'); gd.addColorStop(1, hp.luna ? 'rgba(70,72,110,1)' : 'rgba(120,94,88,1)'); g.fillStyle = gd; g.fillRect(0, 0, C.W, C.H);
        g.restore();
        g.save(); g.globalCompositeOperation = 'screen';
        const ang = Math.atan2(700, -C.W * 0.55), L = 1500;
        g.translate(rx, ry); g.rotate(ang - Math.PI / 2);
        const gb = g.createLinearGradient(0, 0, 0, L); gb.addColorStop(0, `rgba(${colLuz},${0.42 * k})`); gb.addColorStop(1, `rgba(${colLuz},0)`); g.fillStyle = gb; g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.lineTo(150, L); g.lineTo(-150, L); g.closePath(); g.fill();
        for (let i = 0; i < 26; i++) { const ph = (t * (0.04 + hs(i) * 0.05) + hs(i * 3.3)) % 1, d = ph * L * 0.8, w = (hs(i * 7.1) - 0.5) * (20 + d * 0.18) * 1.6; g.fillStyle = `rgba(${colLuz},${0.5 * k * Math.sin(ph * Math.PI)})`; g.beginPath(); g.arc(w, d, 2 + hs(i * 5.5) * 2.5, 0, TAU); g.fill(); }
        g.restore();
        tenir(g, hp);
      }
    };
  };

  LUGARES.mesa_arriba = (o, hp) => {
    const madera = o.madera || '#8a5d3b';
    return {
      piso: C.H,
      dibujar(g, e) {
        const W = C.W, px = e.x || 0;
        g.fillStyle = madera; g.fillRect(0, 0, W, C.H);
        repetir(px, 1, 230, 240, (x, i) => { g.fillStyle = i % 2 ? tono(madera, -0.06) : tono(madera, 0.04); g.fillRect(x, 0, 230, C.H); g.fillStyle = 'rgba(30,16,8,0.55)'; g.fillRect(x - 3, 0, 6, C.H); g.strokeStyle = 'rgba(40,22,10,0.22)'; g.lineWidth = 2.5; for (let k = 0; k < 6; k++) { const xx = x + 24 + k * 34 + hs(i * 3 + k) * 10; g.beginPath(); g.moveTo(xx, 0); for (let y = 0; y <= C.H; y += 80) g.lineTo(xx + Math.sin(y * 0.004 + i + k) * 12, y); g.stroke(); } if (hs(i * 7.7) < 0.7) { const ny = hs(i * 1.9) * C.H; g.beginPath(); g.ellipse(x + 115, ny, 16, 34, 0, 0, TAU); g.stroke(); } });
      },
      frente() {},
      luz(g, e) { tenir(g, hp, () => { g.save(); g.globalCompositeOperation = 'multiply'; const gr = g.createRadialGradient(C.W * 0.5, C.H * 0.42, 80, C.W * 0.5, C.H * 0.5, C.H * 0.75); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(90,64,52,1)'); g.fillStyle = gr; g.fillRect(0, 0, C.W, C.H); g.restore(); }); }
    };
  };


  /* Lugar agregado para Las hermanas Mirabal (dic 2026): carretera de montaña vista de lado, con opción de barranco.
     Referencias:
     https://es.wikipedia.org/wiki/Cordillera_Septentrional : el camino de Salcedo a Puerto Plata cruza la cordillera
       Septentrional; por eso hay dos cadenas de montañas con bosque detrás de la carretera.
     https://www.diariolibre.com/actualidad/el-hombre-que-murio-el-25-de-noviembre-XE8644033 : carretera de montaña con un
       barranco a un lado (el lugar de la emboscada); el barranco se dibuja como caída oscura bajo el borde del camino.
     https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/createLinearGradient : profundidad del barranco y
       del asfalto de tierra con degradados verticales. */
  LUGARES.carretera = (o, hp) => {
    const piso = o.piso ?? 1180, tierra = o.tierra || '#b4946a', monte = o.monte || '#4f7a4a', barranco = !!o.barranco;
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W;
        cielo(g, hp, e, piso - 520, o);
        colinas(g, piso - 560, 260, 760, mez(monte, hp.lejos, 0.78), px, 0.06, 2.1);
        colinas(g, piso - 400, 170, 520, mez(monte, hp.lejos, 0.55), px, 0.16, 5.3);
        repetir(px, 0.3, 120, 120, (x, i) => { if (hs(i * 2.7) < 0.35) return; const y = piso - 250 - hs(i) * 60, s = 0.55 + hs(i * 1.9) * 0.35, c = mez('#2f6a3c', hp.lejos, 0.35); g.fillStyle = mez('#5a3e2a', hp.lejos, 0.4); g.fillRect(x - 5 * s, y - 50 * s, 10 * s, 60 * s); masa(g, [[x - 28 * s, y - 66 * s, 30 * s], [x + 26 * s, y - 70 * s, 32 * s], [x, y - 100 * s, 38 * s]], c, { lw: 0, sombra: 8 }); });
        colinas(g, piso - 120, 60, 340, mez(monte, hp.lejos, 0.22), px, 0.45, 8.1);
        const gt = g.createLinearGradient(0, piso - 70, 0, piso + 170); gt.addColorStop(0, tono(tierra, 0.06)); gt.addColorStop(1, tono(tierra, -0.18)); g.fillStyle = gt; g.fillRect(0, piso - 60, W, 230);
        g.fillStyle = tono(tierra, -0.3); g.fillRect(0, piso - 64, W, 8);
        g.lineCap = 'round';
        repetir(px, 1, 170, 80, (x, i) => { g.strokeStyle = 'rgba(70,50,30,0.28)'; g.lineWidth = 5; for (const y of [piso + 30, piso + 110]) { g.beginPath(); g.moveTo(x, y + hs(i) * 6); g.lineTo(x + 110, y + hs(i * 3) * 6); g.stroke(); } g.fillStyle = 'rgba(60,44,30,0.35)'; g.beginPath(); g.arc(x + 60, piso + 70 + hs(i * 5) * 40, 4 + hs(i * 7) * 5, 0, TAU); g.fill(); });
        if (barranco) {
          const gb = g.createLinearGradient(0, piso + 170, 0, C.H); gb.addColorStop(0, '#3a3128'); gb.addColorStop(0.35, '#1d1915'); gb.addColorStop(1, '#0b0a09'); g.fillStyle = gb; g.fillRect(0, piso + 168, W, C.H);
          repetir(px, 1, 140, 80, (x, i) => { masa(g, [[x, piso + 175 + hs(i) * 20, 26 + hs(i * 2) * 20]], mez('#5b4a3a', '#1d1915', 0.3), { lw: 0, sombra: 6 }); });
          repetir(px, 0.7, 260, 120, (x, i) => { const y = piso + 420 + hs(i * 4) * 500; masa(g, [[x, y, 50 + hs(i) * 40], [x + 50, y + 20, 40]], mez('#2c4a2c', '#0b0a09', 0.55), { lw: 0, sombra: 6 }); });
        } else {
          const gp = g.createLinearGradient(0, piso + 168, 0, C.H); gp.addColorStop(0, tono(monte, 0.1)); gp.addColorStop(1, tono(monte, -0.25)); g.fillStyle = gp; g.fillRect(0, piso + 168, W, C.H);
          repetir(px, 1, 64, 40, (x, i) => { const y = piso + 190 + hs(i * 2.9) * (C.H - piso - 200), k = 0.8 + (y - piso) / 400; g.strokeStyle = hs(i * 4.1) < 0.5 ? tono(monte, -0.25) : tono(monte, 0.2); g.lineWidth = 3 * k; g.beginPath(); for (const d of [-7, 0, 7]) { g.moveTo(x + d * k, y); g.quadraticCurveTo(x + d * k, y - 12 * k, x + d * 1.6 * k, y - 22 * k); } g.stroke(); });
        }
      },
      frente() {},
      luz(g) { tenir(g, hp); }
    };
  };


  LUGARES.sotano = (o, hp) => {
    const piso = o.piso ?? 1260, muro = o.muro || '#8e8b86', suelo = o.suelo || '#77736c';
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W;
        const gp = g.createLinearGradient(0, 0, 0, piso); gp.addColorStop(0, tono(muro, -0.34)); gp.addColorStop(0.5, muro); gp.addColorStop(1, tono(muro, -0.08)); g.fillStyle = gp; g.fillRect(0, 0, W, piso);
        g.strokeStyle = 'rgba(30,30,36,0.24)'; g.lineWidth = 4;
        for (let r = 0; r * 92 < piso; r++) { const y = 150 + r * 92; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); repetir(px + (r % 2) * 95, 0.95, 190, 40, x => { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 92); g.stroke(); }); }
        g.fillStyle = 'rgba(255,255,255,0.05)'; repetir(px, 0.95, 190, 40, (x, i) => { for (let r = 0; r * 92 < piso; r += 2) if (hs(i * 3.1 + r) < 0.35) g.fillRect(x + 12, 160 + r * 92, 160, 30); });
        g.fillStyle = 'rgba(40,36,30,0.12)'; repetir(px, 0.95, 410, 80, (x, i) => { g.beginPath(); g.ellipse(x + 120, piso - 300 - hs(i) * 300, 60 + hs(i * 2) * 50, 120 + hs(i * 5) * 80, 0, 0, TAU); g.fill(); });
        g.fillStyle = '#4c4a50'; g.fillRect(0, 0, W, 150); g.fillStyle = C.LINEA; g.fillRect(0, 146, W, 6);
        forma(g, rr(-20, 70, W + 40, 34, 16), '#6f747c', { sombra: 6, brillo: 3, lw: 4 });
        repetir(px, 0.95, 520, 60, x => forma(g, rr(x, 60, 26, 54, 4), '#5a5f68', { sombra: 2, brillo: 0, lw: 3 }));
        g.fillStyle = tono(suelo, -0.4); g.fillRect(0, piso - 18, W, 18); g.fillStyle = tono(muro, 0.2); g.fillRect(0, piso - 22, W, 5);
        const gs = g.createLinearGradient(0, piso, 0, C.H); gs.addColorStop(0, tono(suelo, -0.1)); gs.addColorStop(1, tono(suelo, -0.3)); g.fillStyle = gs; g.fillRect(0, piso, W, C.H - piso);
        g.strokeStyle = 'rgba(30,28,26,0.2)'; g.lineWidth = 3; for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(W / 2 - px + i * 120, piso); g.lineTo(W / 2 - px + i * 420, C.H + 300); g.stroke(); }
        g.fillStyle = 'rgba(30,26,22,0.16)'; repetir(px, 1, 330, 80, (x, i) => { g.beginPath(); g.ellipse(x, piso + 140 + hs(i * 7) * (C.H - piso - 200), 70 + hs(i) * 60, 18, 0, 0, TAU); g.fill(); });
        if (o.foco !== false) { const bx = (o.focoX ?? W / 2) - px * 0.95; raya(g, [[bx, 150], [bx, 250]], '#2a2830', 3); forma(g, rr(bx - 12, 244, 24, 22, 4), '#3a3840', { sombra: 0, brillo: 0, lw: 3 }); forma(g, gg => { gg.beginPath(); gg.ellipse(bx, 286, 20, 24, 0, 0, TAU); }, (e.luz ?? 1) > 0.2 ? '#fff4c0' : '#9a968a', { sombra: 0, brillo: 0, lw: 3 }); }
      },
      frente() {},
      luz(g, e) {
        const lz = C.clamp(e.luz ?? 1, 0, 1), W = C.W, bx = (o.focoX ?? W / 2) - (e.x || 0) * 0.95;
        tenir(g, hp, () => {
          g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
          g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(40,44,70,${0.25 + 0.6 * (1 - lz)})`; g.fillRect(0, 0, W, C.H);
          if (o.foco !== false && lz > 0.05) foco(g, bx, 290, 1100, 'rgba(255,222,150,A)', 1.1 * lz);
          g.restore();
        });
      }
    };
  };

  LUGARES.jardin = (o, hp) => {
    const piso = o.piso ?? 1150, pasto = o.pasto || '#6aa857', seto = o.seto || '#3f7a46';
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, t = e.t || 0, W = C.W;
        cielo(g, hp, e, piso - 260, o);
        repetir(px, 0.15, 260, 200, (x, i) => { const s = 0.8 + hs(i * 3.3) * 0.6; masa(g, [[x, piso - 330 - 40 * s, 70 * s], [x + 70, piso - 340 - 70 * s, 90 * s], [x + 150, piso - 320 - 30 * s, 70 * s]], mez('#3f7a4c', hp.lejos, 0.66)); });
        g.fillStyle = mez('#3f7a4c', hp.lejos, 0.66); g.fillRect(0, piso - 330, W, 120);
        const casa = (x, i) => { const cols = ['#e9dcc0', '#dfe4e0', '#ead2b4', '#d9dcc6'], c = mez(cols[Math.abs(i) % 4], hp.lejos, 0.32), r = mez(['#a8483a', '#7a4a3a', '#8a5a4a'][Math.abs(i) % 3], hp.lejos, 0.3), w = 300 + hs(i * 2.1) * 80, h = 200 + hs(i * 4.7) * 50, y = piso - 210;
          forma(g, rr(x, y - h, w, h, 3), c, { sombra: 8, brillo: 0, lw: 4 });
          forma(g, poli([[x - 24, y - h + 4], [x + w / 2, y - h - 120], [x + w + 24, y - h + 4]]), r, { sombra: 8, brillo: 0, lw: 4 });
          for (const k of [0.18, 0.62]) forma(g, rr(x + w * k, y - h + 50, 70, 60, 3), hp.luna ? '#ffe2a0' : mez('#9fc0d8', hp.lejos, 0.2), { sombra: 0, brillo: 0, lw: 3.5 });
          forma(g, rr(x + w * 0.42, y - 90, 50, 90, 3), mez('#7a4e34', hp.lejos, 0.3), { sombra: 0, brillo: 0, lw: 3.5 }); };
        repetir(px, 0.45, 520, 420, (x, i) => casa(x, i));
        const sy = piso - 220; g.fillStyle = seto; repetir(px, 0.7, 120, 120, (x, i) => masa(g, [[x, sy + 30, 70], [x + 60, sy + 10 + hs(i) * 20, 76]], seto));
        forma(g, rr(-20, sy + 20, W + 40, 120, 0), seto, { sombra: 0, brillo: 0, lw: 0 });
        g.fillStyle = 'rgba(255,255,255,0.08)'; repetir(px, 0.7, 90, 60, (x, i) => { g.beginPath(); g.arc(x + 20, sy + 40 + hs(i * 3) * 50, 12, 0, TAU); g.fill(); });
        const gr = g.createLinearGradient(0, sy + 120, 0, C.H); gr.addColorStop(0, tono(pasto, 0.06)); gr.addColorStop(1, tono(pasto, -0.2)); g.fillStyle = gr; g.fillRect(0, sy + 120, W, C.H - sy);
        if (o.entrada) { const ex = (o.entradaX ?? W * 0.62) - px; g.fillStyle = '#b8b2a8'; g.beginPath(); g.moveTo(ex - 160, sy + 130); g.lineTo(ex + 220, sy + 130); g.lineTo(ex + 600, C.H); g.lineTo(ex - 420, C.H); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,56,50,0.25)'; g.lineWidth = 3; for (let k = 1; k < 8; k++) { const y = sy + 130 + (C.H - sy - 130) * (k / 8) ** 1.4, a = (y - sy - 130) / (C.H - sy - 130); g.beginPath(); g.moveTo(ex - 160 - 260 * a, y); g.lineTo(ex + 220 + 380 * a, y); g.stroke(); } }
        g.lineCap = 'round';
        repetir(px, 1, 52, 40, (x, i) => { const y = sy + 150 + hs(i * 2.9) * (C.H - sy - 160), k = 0.7 + (y - sy) / 400, sw = Math.sin(t * 1.4 + i) * 3 * k; if (o.entrada) { const ex = (o.entradaX ?? W * 0.62) - px, a = (y - sy - 130) / (C.H - sy - 130); if (x > ex - 160 - 260 * a && x < ex + 220 + 380 * a) return; } g.strokeStyle = hs(i * 4.1) < 0.5 ? tono(pasto, -0.24) : tono(pasto, 0.16); g.lineWidth = 3 * k; g.beginPath(); for (const d of [-7, 0, 7]) { g.moveTo(x + d * k, y); g.lineTo(x + d * k * 1.6 + sw, y - 18 * k); } g.stroke(); });
      },
      frente() {},
      luz(g) { tenir(g, hp); }
    };
  };


  const marPlano = (g, hp, e, yh, agua, k = 1) => {
    const px = e.x || 0, t = e.t || 0, W = C.W;
    const ga = g.createLinearGradient(0, yh, 0, C.H); ga.addColorStop(0, mez(agua, hp.cielo[1], 0.45)); ga.addColorStop(1, agua); g.fillStyle = ga; g.fillRect(0, yh, W, C.H - yh);
    if (hp.sol) { const sx = W * 0.72 - px * 0.02; g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 16; i++) { const y = yh + 8 + i * i * 1.25, w = 30 + i * 13 + Math.sin(t * 2 + i) * 12; g.fillStyle = `rgba(255,240,190,${(hp.luna ? 0.26 : 0.42) - i * 0.015})`; g.fillRect(sx - w / 2 + Math.sin(t * 1.3 + i * 1.7) * 8, y, w, 3 + i * 0.45); } g.restore(); }
    g.lineCap = 'round';
    for (let j = 0; j < 9; j++) { const y = yh + 22 + j * j * 4.6 * k, kk = 0.4 + j * 0.16; g.strokeStyle = `rgba(255,255,255,${(0.16 + j * 0.03) * (hp.luna ? 0.5 : 1)})`; g.lineWidth = 2 + j * 0.45; g.beginPath(); repetir(px, 0.2 + j * 0.09, 240 * kk, 200, (x, i) => { const xx = x + hs(i * 3.1 + j) * 150 * kk + Math.sin(t * 0.8 + j) * 22 * kk; g.moveTo(xx, y); g.quadraticCurveTo(xx + 34 * kk, y - 8 * kk, xx + 70 * kk, y); }); g.stroke(); }
  };


  const olaFrente = (g, hp, e, y, agua) => {
    const px = e.x || 0, t = e.t || 0, W = C.W, ola = x => y + Math.sin(x * 0.007 + t * 1.3) * 14 + Math.sin(x * 0.019 - t * 0.9) * 6;
    g.beginPath(); g.moveTo(0, C.H); for (let x = 0; x <= W; x += 24) g.lineTo(x, ola(x + px)); g.lineTo(W, C.H); g.closePath();
    const gr = g.createLinearGradient(0, y, 0, C.H); gr.addColorStop(0, mez(agua, hp.cielo[1], 0.2)); gr.addColorStop(1, tono(agua, -0.25)); g.save(); g.globalAlpha = 0.93; g.fillStyle = gr; g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let x = 0; x <= W; x += 24) (x ? g.lineTo(x, ola(x + px) + 2) : g.moveTo(x, ola(x + px) + 2)); g.stroke();
  };

  LUGARES.costado = (o, hp) => {
    const piso = o.piso ?? 1450, yd = o.cubierta ?? 540, agua = o.agua || (hp.luna ? '#14305a' : '#2f7fa6'), casco = o.casco || '#262c3a', fondo = o.fondo || '#8e3b2e', luces = o.luces ?? !!hp.luna, sup = o.sup || '#e9e2cf';
    return {
      piso, horizonte: piso,
      dibujar(g, e) {
        const px = e.x || 0, t = e.t || 0, W = C.W;
        cielo(g, hp, e, yd, { ...o, solX: 0.8 });
        forma(g, rr(-40, -20, W + 80, yd - 110, 0), sup, { sombra: 8, brillo: 0, lw: 0, dentro: gg => { repetir(px, 1, 210, 80, x => { gg.fillStyle = luces ? '#ffe39a' : '#9cb9cc'; gg.fillRect(x, 70, 120, 150); gg.fillRect(x, 300, 120, 150); gg.strokeStyle = 'rgba(40,30,20,0.4)'; gg.lineWidth = 4; gg.strokeRect(x, 70, 120, 150); gg.strokeRect(x, 300, 120, 150); }); } });
        const gh = g.createLinearGradient(0, yd, 0, piso); gh.addColorStop(0, tono(casco, 0.06)); gh.addColorStop(1, tono(casco, -0.2)); g.fillStyle = gh; g.fillRect(0, yd, W, piso - yd);
        g.fillStyle = fondo; g.fillRect(0, piso - 190, W, 190); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, piso - 196, W, 8);
        g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 3;
        for (let y = yd + 130; y < piso; y += 130) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); repetir(px, 1, 300, 60, (x, i) => { const off = (y / 130 % 2) * 150; g.beginPath(); g.moveTo(x + off, y); g.lineTo(x + off, y + 130); g.stroke(); }); }
        g.fillStyle = 'rgba(255,255,255,0.18)'; repetir(px, 1, 60, 30, (x, i) => { for (const y of [yd + 130, yd + 260, yd + 390, yd + 520, yd + 650, yd + 780]) { g.beginPath(); g.arc(x + 4, y + 8, 3, 0, TAU); g.fill(); } });
        for (let k = 0; k < 4; k++) { const y = yd + 200 + k * 260; repetir(px, 1, 270, 80, (x, i) => { if (y > piso - 220) return; forma(g, elip(x, y, 40, 40), '#b88b4a', { sombra: 6, brillo: 3, lw: 3.5, dentro: gg => { gg.beginPath(); gg.arc(x, y, 27, 0, TAU); gg.fillStyle = luces ? '#ffe39a' : '#1a2a44'; gg.fill(); } }); }); }
        forma(g, rr(-40, yd - 30, W + 80, 40, 0), '#8a6a4a', { sombra: 8, brillo: 3, lw: 4 });
        for (const y of [yd - 150, yd - 80]) forma(g, rr(-40, y, W + 80, 12, 5), '#efe9dc', { sombra: 3, brillo: 2, lw: 3 });
        repetir(px, 1, 230, 80, x => forma(g, rr(x - 8, yd - 156, 16, 130, 5), '#efe9dc', { sombra: 4, brillo: 2, lw: 3 }));
        marPlano(g, hp, { ...e, x: px }, piso, agua);
        g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let x = 0; x <= W; x += 20) (x ? g.lineTo(x, piso + 4 + Math.sin(x * 0.03 + t * 2) * 5) : g.moveTo(x, piso + 4)); g.stroke();
      },
      frente() {},
      luz(g, e) { tenir(g, hp); }
    };
  };

  LUGARES.cubierta = (o, hp) => {
    const piso = o.piso ?? 1130, agua = o.agua || (hp.luna ? '#14305a' : '#2f7fa6'), yh = o.horizonte ?? piso - 430, riel = o.riel || '#efe9dc', madera = o.madera || '#b08658', yr = piso - 340;
    return {
      piso, horizonte: yh,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W;
        cielo(g, hp, e, yh, { ...o, solX: o.solX ?? 0.72 });
        marPlano(g, hp, e, yh, agua);
        for (const [y, w] of [[yr, 18], [yr + 110, 12], [yr + 200, 12]]) forma(g, rr(-40, y, W + 80, w, 6), riel, { sombra: 4, brillo: 2, lw: 3.5 });
        repetir(px, 1, 250, 80, x => forma(g, rr(x - 10, yr - 4, 20, 270, 6), riel, { sombra: 6, brillo: 2, lw: 3.5 }));
        forma(g, rr(-40, piso - 74, W + 80, 74, 0), tono(riel, -0.14), { sombra: 8, brillo: 3, lw: 4, dentro: gg => { repetir(px, 1, 250, 80, x => raya(gg, [[x, piso - 70], [x, piso]], frio(riel, 0.3), 3)); } });
        const gs = g.createLinearGradient(0, piso, 0, C.H); gs.addColorStop(0, tono(madera, -0.1)); gs.addColorStop(1, tono(madera, 0.1)); g.fillStyle = gs; g.fillRect(0, piso, W, C.H - piso);
        g.strokeStyle = 'rgba(50,30,14,0.3)'; g.lineWidth = 3;
        for (let j = 1; j < 9; j++) { const y = piso + Math.pow(j / 9, 1.7) * (C.H - piso + 30); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); const paso = 240 + j * 30; repetir(px, 1, paso, 60, (x, i) => { const y2 = piso + Math.pow((j + 1) / 9, 1.7) * (C.H - piso + 30); const off = hs(i * 3.7 + j) * paso * 0.6; g.beginPath(); g.moveTo(x + off, y); g.lineTo(x + off - (j + 1) * 4, y2); g.stroke(); }); }
      },
      frente() {},
      luz(g, e) { tenir(g, hp); }
    };
  };

  LUGARES.muelle = (o, hp) => {
    const piso = o.piso ?? 1180, agua = o.agua || '#2f7fa6', yh = o.horizonte ?? 640, mad = o.madera || '#8a6a4a';
    return {
      piso, horizonte: yh,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W;
        cielo(g, hp, e, yh, { ...o, solX: o.solX ?? 0.2 });
        repetir(px, 0.1, 120, 200, (x, i) => { const h = 40 + hs(i * 2.3) * 120; g.fillStyle = mez('#7d8aa0', hp.lejos, 0.6); g.fillRect(x, yh - h, 96, h + 6); });
        marPlano(g, hp, e, yh, agua);
        const yb = piso - 70;
        forma(g, rr(-40, yb, W + 80, 60, 0), tono(mad, -0.3), { sombra: 8, brillo: 3, lw: 4 });
        const gs = g.createLinearGradient(0, yb + 50, 0, C.H); gs.addColorStop(0, tono(mad, -0.05)); gs.addColorStop(1, tono(mad, 0.12)); g.fillStyle = gs; g.fillRect(0, yb + 50, W, C.H - yb - 50);
        g.strokeStyle = 'rgba(40,24,12,0.32)'; g.lineWidth = 3;
        for (let j = 0; j < 8; j++) { const y = yb + 50 + Math.pow(j / 8, 1.6) * (C.H - yb); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        repetir(px, 1, 420, 120, (x, i) => { forma(g, rr(x - 26, yb - 62, 52, 70, 12), '#3d3a46', { sombra: 6, brillo: 3, lw: 3.5 }); forma(g, rr(x - 36, yb - 70, 72, 18, 8), '#55515e', { sombra: 4, brillo: 2, lw: 3.5 }); });
      },
      frente() {},
      luz(g) { tenir(g, hp); }
    };
  };

  const rocas = (g, px, f, y0, y1, base, sem, n = 26) => {
    const W = C.W;
    repetir(px, f, 170, 200, (x, i) => {
      for (let k = 0; k < 3; k++) {
        const s = hs(i * 3.7 + k * 9.1 + sem), y = y0 + (y1 - y0) * hs(i * 1.9 + k * 4.3 + sem), r = 40 + s * 90;
        g.fillStyle = tono(base, (hs(i * 7.1 + k + sem) - 0.5) * 0.3); g.beginPath(); g.ellipse(x + (s - 0.5) * 120, y, r * 1.3, r * 0.8, (s - 0.5) * 1.2, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(10,8,6,0.22)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x + (s - 0.5) * 120, y, r * 1.3, r * 0.8, (s - 0.5) * 1.2, 0.4, 2.2); g.stroke();
      }
    });
  };
  const estalactitas = (g, px, f, y0, base, sem) => repetir(px, f, 90, 100, (x, i) => { const h = 50 + hs(i * 2.3 + sem) * 170, w = 26 + hs(i * 5.1 + sem) * 30; g.fillStyle = tono(base, -0.1 + hs(i + sem) * 0.18); g.beginPath(); g.moveTo(x - w, y0 - 10); g.quadraticCurveTo(x - w * 0.3, y0 + h * 0.6, x, y0 + h); g.quadraticCurveTo(x + w * 0.3, y0 + h * 0.6, x + w, y0 - 10); g.closePath(); g.fill(); });
  let OSC = null;
  const oscuridad = (g, e, amb, tinte) => {
    const W = C.W, H = C.H;
    if (!OSC) { OSC = document.createElement('canvas'); OSC.width = W; OSC.height = H; }
    const o = OSC.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, W, H);
    o.fillStyle = `rgba(4,5,9,${amb})`; o.fillRect(0, 0, W, H); o.globalCompositeOperation = 'destination-out';
    for (const l of e.linternas || []) {
      const a = (l.ang || 0) * Math.PI / 180, an = (l.ancho || 18) * Math.PI / 180, L = l.largo || 900, k = l.fuerza ?? 1;
      o.save(); o.translate(l.x, l.y); o.rotate(a);
      const gr = o.createRadialGradient(0, 0, 10, 0, 0, L); gr.addColorStop(0, `rgba(0,0,0,${0.95 * k})`); gr.addColorStop(0.55, `rgba(0,0,0,${0.7 * k})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      o.fillStyle = gr; o.beginPath(); o.moveTo(0, -10); o.lineTo(L * Math.cos(an), -L * Math.sin(an)); o.quadraticCurveTo(L * 1.12, 0, L * Math.cos(an), L * Math.sin(an)); o.lineTo(0, 10); o.closePath(); o.fill();
      const g2 = o.createRadialGradient(0, 0, 4, 0, 0, 150); g2.addColorStop(0, `rgba(0,0,0,${0.9 * k})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = g2; o.fillRect(-150, -150, 300, 300);
      o.restore();
    }
    for (const f of e.claros || []) { const gr = o.createRadialGradient(f.x, f.y, 6, f.x, f.y, f.r || 300); gr.addColorStop(0, `rgba(0,0,0,${0.9 * (f.fuerza ?? 1)})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = gr; o.fillRect(f.x - (f.r || 300), f.y - (f.r || 300), (f.r || 300) * 2, (f.r || 300) * 2); }
    g.drawImage(OSC, 0, 0);
    g.save(); g.globalCompositeOperation = 'screen';
    for (const l of e.linternas || []) {
      const a = (l.ang || 0) * Math.PI / 180, an = (l.ancho || 18) * Math.PI / 180, L = l.largo || 900, k = l.fuerza ?? 1;
      g.save(); g.translate(l.x, l.y); g.rotate(a);
      const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, `rgba(${tinte},${0.34 * k})`); gr.addColorStop(1, `rgba(${tinte},0)`);
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, -8); g.lineTo(L * Math.cos(an), -L * Math.sin(an)); g.lineTo(L * Math.cos(an), L * Math.sin(an)); g.lineTo(0, 8); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(0, -5); g.lineTo(L * Math.cos(an * 0.45), -L * Math.sin(an * 0.45)); g.lineTo(L * Math.cos(an * 0.45), L * Math.sin(an * 0.45)); g.lineTo(0, 5); g.closePath(); g.fill();
      g.restore();
    }
    g.restore();
  };

  LUGARES.cueva = (o, hp) => {
    const parte = o.parte || 'entrada', piso = o.piso ?? (parte === 'entrada' ? 1080 : 1180), roca = o.roca || '#8a8072', b = o.boca ?? 1, agua = o.agua || '#8a7650';
    const exterior = parte === 'entrada';
    return {
      piso, parte,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W, H = C.H, t = e.t || 0;
        if (exterior) {
          cielo(g, hp, e, piso - 500, o);
          colinas(g, piso - 560, 120, 620, mez('#3c6e46', hp.lejos, 0.7), px, 0.1, 2.1);
          const cx = W / 2 - px * 0.6, top = piso - 980 * (0.6 + 0.4 * b);
          g.fillStyle = mez(roca, hp.lejos, 0.12); g.beginPath(); g.moveTo(cx - 900, piso + 10); g.lineTo(cx - 640, top + 260); g.quadraticCurveTo(cx - 420, top - 40, cx - 120, top + 40); g.quadraticCurveTo(cx + 180, top - 60, cx + 460, top + 140); g.lineTo(cx + 900, piso + 10); g.closePath(); g.fill();
          g.save(); g.clip(); rocas(g, px, 0.6, top, piso, mez(roca, hp.lejos, 0.12), 3); g.restore();
          masa(g, [[cx - 520, top + 260, 140], [cx - 300, top + 40, 150], [cx - 40, top + 30, 140], [cx + 220, top + 40, 160], [cx + 460, top + 170, 150], [cx + 640, top + 330, 160], [cx - 700, top + 430, 150]], mez('#3d7a44', hp.lejos, 0.25), { lw: 0, sombra: 18 });
          const bw = 360 * b, bh = 430 * b;
          const gb = g.createRadialGradient(cx, piso - bh * 0.4, 20, cx, piso - bh * 0.4, bh * 1.1); gb.addColorStop(0, '#020203'); gb.addColorStop(0.7, '#0c0a0c'); gb.addColorStop(1, '#2a2420');
          g.fillStyle = gb; g.beginPath(); g.moveTo(cx - bw, piso); g.quadraticCurveTo(cx - bw * 1.05, piso - bh * 1.2, cx, piso - bh); g.quadraticCurveTo(cx + bw * 1.1, piso - bh * 1.15, cx + bw, piso); g.closePath(); g.fill();
          g.strokeStyle = tono(roca, -0.35); g.lineWidth = 10; g.stroke();
          repetir(px, 0.85, 300, 200, (x, i) => { const s = 0.7 + hs(i * 2.2) * 0.6, y = piso - 40; if (Math.abs(x - cx) < bw + 120) return; masa(g, [[x - 80 * s, y - 180 * s, 90 * s], [x + 60 * s, y - 220 * s, 100 * s], [x, y - 320 * s, 110 * s]], mez('#2f6a3a', hp.lejos, 0.15), { lw: 0, sombra: 14 }); g.fillStyle = mez('#4a3424', hp.lejos, 0.2); g.fillRect(x - 12 * s, y - 160 * s, 24 * s, 170 * s); });
          const gs = g.createLinearGradient(0, piso - 20, 0, H); gs.addColorStop(0, '#6a5236'); gs.addColorStop(1, '#4a3826'); g.fillStyle = gs; g.fillRect(0, piso - 10, W, H - piso + 10);
          g.fillStyle = 'rgba(30,20,10,0.25)'; repetir(px, 1, 160, 100, (x, i) => { g.beginPath(); g.ellipse(x, piso + 60 + hs(i * 3.3) * (H - piso - 100), 50 + hs(i) * 50, 9, 0, 0, TAU); g.fill(); });
          const ag = e.agua ?? 0;
          if (ag > 0.01) {
            g.save(); g.globalAlpha = Math.min(1, ag * 1.4);
            g.fillStyle = agua; g.beginPath(); g.moveTo(cx - bw * 0.9, piso); g.lineTo(cx + bw * 0.9, piso); g.lineTo(W + 100, H); g.lineTo(-100, H); g.closePath(); g.fill();
            g.fill(); g.strokeStyle = 'rgba(240,230,205,0.75)'; g.lineWidth = 6; g.lineCap = 'round';
            for (let k = 0; k < 40; k++) { const u = ((k * 0.137 + t * (0.5 + hs(k) * 0.4)) % 1), lane = hs(k * 3.1) - 0.5, yy = H - u * (H - piso), sp = (yy - piso) / (H - piso), xx = cx + lane * (bw * 1.8 + sp * (W + 200 - bw * 1.8)); g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + lane * 10, yy - 30 * (0.4 + sp)); g.stroke(); }
            g.restore();
          }
          return;
        }
        if (o.bajo || e.bajo) {
          const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5a4a30'); gr.addColorStop(0.5, '#4a3c26'); gr.addColorStop(1, '#2e2516'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
          g.fillStyle = tono(roca, -0.45); g.beginPath(); g.moveTo(0, 0); repetir(px, 0.5, 120, 120, (x, i) => g.lineTo(x, 140 + hs(i * 4.1) * 160)); g.lineTo(W + 200, 0); g.closePath(); g.fill();
          g.beginPath(); g.moveTo(0, H); repetir(px, 0.7, 140, 140, (x, i) => g.lineTo(x, H - 160 - hs(i * 2.7) * 180)); g.lineTo(W + 200, H); g.closePath(); g.fill();
          for (let k = 0; k < 90; k++) { const x = ((hs(k * 1.7) * W - px * 0.8 + t * (8 + hs(k) * 14)) % W + W) % W, y = ((hs(k * 5.3) * H - t * (6 + hs(k * 2) * 10)) % H + H) % H; g.fillStyle = `rgba(210,190,140,${0.25 + hs(k * 9) * 0.35})`; g.beginPath(); g.arc(x, y, 1.5 + hs(k * 3) * 3, 0, TAU); g.fill(); }
          return;
        }
        const gw = g.createLinearGradient(0, 0, 0, H); gw.addColorStop(0, tono(roca, -0.2)); gw.addColorStop(0.5, tono(roca, 0.04)); gw.addColorStop(1, tono(roca, -0.16)); g.fillStyle = gw; g.fillRect(0, 0, W, H);
        rocas(g, px, 0.5, 120, piso - 60, tono(roca, 0.02), 5);
        if (parte === 'tunel') { const fx = W / 2 - px * 0.3, fy = (e.nivel ?? o.nivel ?? 1150) - 180; const gd = g.createRadialGradient(fx, fy, 20, fx, fy, 420); gd.addColorStop(0, 'rgba(0,0,0,0.92)'); gd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gd; g.beginPath(); g.ellipse(fx, fy, 420, 260, 0, 0, TAU); g.fill(); }
        estalactitas(g, px, 0.8, 0, tono(roca, -0.12), 2);
        g.fillStyle = tono(roca, -0.2); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 120); repetir(px, 0.8, 110, 120, (x, i) => {}); g.quadraticCurveTo(W / 2, 220, 0, 120); g.closePath(); g.fill();
        if (parte === 'orilla') {
          const gs = g.createLinearGradient(0, piso - 40, 0, H); gs.addColorStop(0, '#8a7656'); gs.addColorStop(1, '#5a4a34');
          g.fillStyle = gs; g.beginPath(); g.moveTo(-50, piso + 60); g.quadraticCurveTo(W * 0.3, piso - 40, W + 50, piso - 20); g.lineTo(W + 50, H); g.lineTo(-50, H); g.closePath(); g.fill();
          g.fillStyle = 'rgba(30,22,12,0.22)'; repetir(px, 1, 140, 100, (x, i) => { g.beginPath(); g.ellipse(x, piso + 40 + hs(i * 2.9) * 180, 40 + hs(i) * 40, 7, 0, 0, TAU); g.fill(); });
          for (let k = 0; k < 6; k++) { const x = 120 + k * 170 + hs(k) * 60 - px * 0.6, ph = ((t * (0.55 + hs(k * 3) * 0.3) + hs(k * 7)) % 1); g.fillStyle = 'rgba(200,220,235,0.8)'; g.beginPath(); g.ellipse(x, 150 + ph * (piso - 150), 3, 7, 0, 0, TAU); g.fill(); }
        }
        if (parte === 'tunel') {
          const nv = e.nivel ?? o.nivel ?? 1150;
          const ga = g.createLinearGradient(0, nv, 0, H); ga.addColorStop(0, agua); ga.addColorStop(1, tono(agua, -0.5)); g.fillStyle = ga; g.fillRect(0, nv, W, H - nv);
          g.strokeStyle = 'rgba(220,200,160,0.4)'; g.lineWidth = 3; for (let k = 0; k < 14; k++) { const y = nv + 12 + k * k * 4, x = ((hs(k * 3.3) * W - px + t * 30 * (k % 2 ? 1 : -1)) % W + W) % W; g.beginPath(); g.moveTo(x - 60, y); g.quadraticCurveTo(x, y - 6, x + 60, y); g.stroke(); }
          g.fillStyle = 'rgba(240,230,200,0.35)'; g.fillRect(0, nv - 2, W, 4);
        }
      },
      frente(g, e) {
        const W = C.W, H = C.H, px = e.x || 0, t = e.t || 0;
        if (exterior) { const osc = mez('#24452c', '#0e1012', hp.luna ? 0.5 : 0.1); masa(g, [[-60 - px * 0.2, -40, 200], [180 - px * 0.2, -120, 170], [W + 60 - px * 0.2, -20, 220], [W - 200 - px * 0.2, -120, 160]], osc, { lw: 0, sombra: 0 }); return; }
        if (parte === 'orilla' && o.aguaFrente !== false) {
          const y0 = H - (o.aguaFrente || 260); const ga = g.createLinearGradient(0, y0, 0, H); ga.addColorStop(0, 'rgba(40,52,58,0.9)'); ga.addColorStop(1, 'rgba(10,14,18,0.98)'); g.fillStyle = ga; g.fillRect(0, y0, W, H - y0);
          g.strokeStyle = 'rgba(190,210,220,0.3)'; g.lineWidth = 3; for (let k = 0; k < 8; k++) { const y = y0 + 20 + k * 30, x = ((hs(k * 4.4) * W + t * 18 * (k % 2 ? 1 : -1)) % W + W) % W; g.beginPath(); g.moveTo(x - 80, y); g.quadraticCurveTo(x, y - 6, x + 80, y); g.stroke(); }
        }
      },
      luz(g, e) {
        if (exterior) { tenir(g, hp); return; }
        oscuridad(g, e, e.oscuro ?? o.oscuro ?? 0.76, (o.bajo || e.bajo) ? '210,190,140' : '255,245,215');
        C.vineta(g, 0.25);
      }
    };
  };

  LUGARES.ladera = (o, hp) => {
    const piso = o.piso ?? 1220, verde = o.verde || '#3f7a46', tierra = o.tierra || '#8a6a46';
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W, H = C.H;
        cielo(g, hp, e, piso - 400, o);
        colinas(g, piso - 820, 160, 700, mez('#5a7a66', hp.lejos, 0.7), px, 0.08, 1.7);
        colinas(g, piso - 560, 140, 520, mez(verde, hp.lejos, 0.5), px, 0.18, 3.9);
        g.fillStyle = mez(verde, hp.lejos, 0.2); g.beginPath(); g.moveTo(-50, piso - 640); g.quadraticCurveTo(W * 0.4 - px * 0.4, piso - 520, W + 60, piso - 200); g.lineTo(W + 60, H); g.lineTo(-50, H); g.closePath(); g.fill();
        repetir(px, 0.4, 170, 150, (x, i) => { const yb = piso - 640 + (x / W) * 440 + 20, s = 0.6 + hs(i * 1.3) * 0.5; masa(g, [[x - 50 * s, yb - 60 * s, 60 * s], [x + 40 * s, yb - 70 * s, 64 * s], [x, yb - 130 * s, 70 * s]], mez('#2f6a3a', hp.lejos, 0.25), { lw: 0, sombra: 10 }); });
        const gs = g.createLinearGradient(0, piso - 40, 0, H); gs.addColorStop(0, tierra); gs.addColorStop(1, tono(tierra, -0.3)); g.fillStyle = gs; g.beginPath(); g.moveTo(-50, piso - 30); g.quadraticCurveTo(W / 2, piso - 70, W + 50, piso - 10); g.lineTo(W + 50, H); g.lineTo(-50, H); g.closePath(); g.fill();
        g.fillStyle = 'rgba(40,26,14,0.22)'; repetir(px, 1, 150, 100, (x, i) => { g.beginPath(); g.ellipse(x, piso + 50 + hs(i * 3.1) * (H - piso - 80), 46 + hs(i) * 40, 8, 0, 0, TAU); g.fill(); });
      },
      frente(g, e) { const W = C.W, px = e.x || 0; masa(g, [[-80 - px * 0.3, C.H - 60, 200], [W + 80 - px * 0.3, C.H - 40, 220]], mez('#24452c', '#101214', 0.15), { lw: 0, sombra: 0 }); },
      luz(g) { tenir(g, hp); }
    };
  };

  LUGARES.aeropuerto = (o, hp) => {
    const piso = o.piso ?? 1320;
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W, H = C.H, y0 = 230, y1 = piso - 60;
        g.fillStyle = '#d8dde3'; g.fillRect(0, 0, W, H);
        g.save(); g.beginPath(); g.rect(0, y0, W, y1 - y0); g.clip();
        cielo(g, hp, e, y1 - 120, o);
        g.fillStyle = mez('#8a96a6', hp.lejos, 0.5); g.fillRect(0, y1 - 210, W, 40);
        g.fillStyle = '#7d8088'; g.fillRect(0, y1 - 170, W, 170); g.strokeStyle = '#f4f4f0'; g.lineWidth = 6; g.setLineDash([60, 50]); g.beginPath(); g.moveTo(0, y1 - 80); g.lineTo(W, y1 - 80); g.stroke(); g.setLineDash([]);
        const ax = 640 - px * 0.3, ay = y1 - 130;
        forma(g, g => { g.beginPath(); g.ellipse(ax, ay, 300, 46, 0, 0, TAU); }, '#f2f3f6', { sombra: 8, brillo: 4, lw: 4 });
        forma(g, poli([[ax + 240, ay - 20], [ax + 300, ay - 150], [ax + 330, ay - 150], [ax + 300, ay - 10]]), '#e4e6ea', { sombra: 4, brillo: 3, lw: 4 });
        forma(g, poli([[ax - 40, ay + 10], [ax + 90, ay + 10], [ax - 60, ay + 110], [ax - 120, ay + 110]]), '#dfe2e7', { sombra: 4, brillo: 3, lw: 4 });
        for (let k = 0; k < 9; k++) { g.fillStyle = '#4a5a6e'; g.beginPath(); g.arc(ax - 200 + k * 42, ay - 10, 7, 0, TAU); g.fill(); }
        g.restore();
        g.fillStyle = 'rgba(160,200,230,0.12)'; g.fillRect(0, y0, W, y1 - y0);
        g.fillStyle = '#6a7380'; for (let x = -((px * 0.9) % 270) - 10; x < W + 30; x += 270) g.fillRect(x, y0, 20, y1 - y0); g.fillRect(0, y0 - 10, W, 22); g.fillRect(0, y1 - 12, W, 24);
        g.fillStyle = '#3a404a'; g.fillRect(0, 0, W, y0 - 10); for (let x = 90; x < W; x += 260) { g.fillStyle = '#fff8e0'; g.fillRect(x - 60, y0 - 52, 120, 12); }
        const gs = g.createLinearGradient(0, y1, 0, H); gs.addColorStop(0, '#b8bec8'); gs.addColorStop(1, '#8c929c'); g.fillStyle = gs; g.fillRect(0, y1 + 12, W, H - y1);
        g.strokeStyle = 'rgba(60,64,72,0.2)'; g.lineWidth = 3; for (let j = 1; j < 7; j++) { const y = y1 + 12 + Math.pow(j / 7, 1.7) * (H - y1); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      },
      frente() {},
      luz(g) { tenir(g, hp); }
    };
  };

  LUGARES.hospital = (o, hp) => {
    const piso = o.piso ?? 1180, pared = o.pared || '#cfe3dc';
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W, H = C.H;
        const gp = g.createLinearGradient(0, 0, 0, piso); gp.addColorStop(0, tono(pared, -0.12)); gp.addColorStop(1, tono(pared, 0.08)); g.fillStyle = gp; g.fillRect(0, 0, W, piso);
        const wx = 700 - px * 0.9; forma(g, rr(wx - 170, 300, 340, 420, 10), '#e6f2fa', { sombra: 4, brillo: 3, lw: 5, dentro: gg => { for (let y = 316; y < 712; y += 26) raya(gg, [[wx - 170, y], [wx + 170, y]], 'rgba(120,140,150,0.45)', 4); } });
        g.fillStyle = tono(pared, -0.2); g.fillRect(0, piso - 190, W, 12);
        const gs = g.createLinearGradient(0, piso, 0, H); gs.addColorStop(0, '#d9dcd6'); gs.addColorStop(1, '#b8bcb6'); g.fillStyle = gs; g.fillRect(0, piso, W, H - piso);
        g.strokeStyle = 'rgba(60,70,70,0.16)'; g.lineWidth = 3; for (let j = 1; j < 7; j++) { const y = piso + Math.pow(j / 7, 1.7) * (H - piso); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      },
      frente(g, e) {
        if (!o.vidrio) return;
        const W = C.W, y0 = 200, y1 = o.vidrioAbajo ?? 1420;
        g.fillStyle = 'rgba(190,225,240,0.16)'; g.fillRect(0, y0, W, y1 - y0);
        g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,255,255,0.12)'; for (const x of [140, 520, 860]) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 90, y0); g.lineTo(x - 160, y1); g.lineTo(x - 250, y1); g.closePath(); g.fill(); } g.restore();
        forma(g, rr(-20, y0 - 18, W + 40, 26, 4), '#9aa6ae', { sombra: 3, brillo: 2, lw: 4 });
        forma(g, rr(-20, y1, W + 40, C.H - y1 + 20, 4), '#bfc8c4', { sombra: 4, brillo: 3, lw: 4 });
        forma(g, rr(W / 2 - 10, y0, 20, y1 - y0, 4), '#9aa6ae', { sombra: 2, brillo: 2, lw: 4 });
      },
      luz(g) { tenir(g, hp); }
    };
  };

  LUGARES.templo = (o, hp) => {
    const piso = o.piso ?? 1180, pared = o.pared || '#8e2f22', oro = '#e0b048';
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W, H = C.H, t = e.t || 0;
        const gp = g.createLinearGradient(0, 0, 0, piso); gp.addColorStop(0, tono(pared, -0.35)); gp.addColorStop(1, pared); g.fillStyle = gp; g.fillRect(0, 0, W, piso);
        g.strokeStyle = 'rgba(224,176,72,0.35)'; g.lineWidth = 3; repetir(px, 0.8, 120, 80, (x, i) => { for (let y = 200; y < piso - 260; y += 120) { g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 30, y); g.lineTo(x, y + 30); g.lineTo(x - 30, y); g.closePath(); g.stroke(); } });
        const ax = W / 2 - px * 0.8;
        const gn = g.createRadialGradient(ax, piso - 420, 20, ax, piso - 420, 360); gn.addColorStop(0, 'rgba(255,214,120,0.75)'); gn.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gn; g.fillRect(ax - 360, piso - 780, 720, 720);
        forma(g, g => { g.beginPath(); g.moveTo(ax - 190, piso - 160); g.lineTo(ax - 190, piso - 520); g.quadraticCurveTo(ax, piso - 760, ax + 190, piso - 520); g.lineTo(ax + 190, piso - 160); g.closePath(); }, '#5a1a14', { sombra: 6, brillo: 0, lw: 6, dentro: gg => { gg.strokeStyle = oro; gg.lineWidth = 10; gg.beginPath(); gg.moveTo(ax - 170, piso - 160); gg.lineTo(ax - 170, piso - 515); gg.quadraticCurveTo(ax, piso - 730, ax + 170, piso - 515); gg.lineTo(ax + 170, piso - 160); gg.stroke(); } });
        for (let k = 0; k < 5; k++) { const x = ax - 120 + k * 60, y = piso - 230; forma(g, rr(x - 7, y - 50, 14, 50, 3), '#f4ead2', { sombra: 0, brillo: 1, lw: 2.5 }); const fl = 0.8 + 0.2 * Math.sin(t * 9 + k); g.fillStyle = '#ffcf5a'; g.beginPath(); g.ellipse(x, y - 62, 6 * fl, 12 * fl, 0, 0, TAU); g.fill(); }
        for (const s of [-1, 1]) { const cx = ax + s * 380; forma(g, rr(cx - 46, 120, 92, piso - 120, 8), '#a8362a', { sombra: 8, brillo: 4, lw: 5, dentro: gg => { for (let y = 200; y < piso; y += 160) raya(gg, [[cx - 46, y], [cx + 46, y]], oro, 8); } }); }
        forma(g, rr(-20, piso - 170, W + 40, 60, 6), '#6a2018', { sombra: 4, brillo: 3, lw: 4 }); raya(g, [[0, piso - 170], [W, piso - 170]], oro, 6);
        const gs = g.createLinearGradient(0, piso - 110, 0, H); gs.addColorStop(0, '#7a4a2a'); gs.addColorStop(1, '#4a2c18'); g.fillStyle = gs; g.fillRect(0, piso - 110, W, H - piso + 110);
        g.strokeStyle = 'rgba(30,14,6,0.3)'; g.lineWidth = 3; for (let j = 1; j < 8; j++) { const y = piso - 110 + Math.pow(j / 8, 1.6) * (H - piso + 110); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createLinearGradient(0, piso - 110, 0, piso + 300); gr.addColorStop(0, 'rgba(255,200,120,0.25)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, piso - 110, W, 410); g.restore();
      },
      frente(g, e) { const W = C.W, px = e.x || 0; for (let k = 0; k < 2; k++) { g.strokeStyle = k ? '#f2c94c' : '#e8892a'; g.lineWidth = 12; g.beginPath(); g.moveTo(-40, 60 + k * 30); for (let x = -40; x <= W + 40; x += 120) g.quadraticCurveTo(x + 60 - px * 0.2, 130 + k * 30, x + 120, 60 + k * 30); g.stroke(); } },
      luz(g) { tenir(g, hp, () => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.12; g.fillStyle = '#ff9a40'; g.fillRect(0, 0, C.W, C.H); g.restore(); }); }
    };
  };


  /* Acantilado (Mary Anning, 18 nov 2026): pared de capas grises (Blue Lias: caliza y lutita alternadas), borde con
     pasto, playa de piedras y el mar a un lado. Opciones: mar 'izq'|'der', derrumbe (montón de roca al pie),
     y al dibujar e.marea (0 a 1) acerca el agua. */
  LUGARES.acantilado = (o, hp) => {
    const piso = o.piso ?? 820, lado = o.mar === 'izq' ? -1 : 1, roca = o.roca || '#7e8794', clara = o.clara || '#b9b29f';
    const agua = '#3d6f8a', arena = o.arena || '#8f8a84';
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, t = e.t || 0, W = C.W, H = C.H, marea = e.marea ?? 0.3;
        const top = piso - (o.alto ?? Math.min(620, piso * 0.72));
        cielo(g, hp, e, top + 80, o);
        const mx = lado > 0 ? W * 0.62 : W * 0.38;
        const bordeX = y => mx + lado * ((y - top) * 0.18 + Math.sin(y * 0.03) * 10);
        const ga = g.createLinearGradient(0, top + 60, 0, piso); ga.addColorStop(0, mez(agua, hp.cielo[1], 0.5)); ga.addColorStop(1, agua); g.fillStyle = ga; g.fillRect(0, top + 60, W, H);
        g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 3; g.lineCap = 'round';
        for (let j = 0; j < 8; j++) { const y = top + 80 + j * j * 7; g.beginPath(); repetir(px, 0.15 + j * 0.05, 200, 200, (x, i) => { const xx = x + C.hash(i * 3.1 + j) * 120 + Math.sin(t * 0.8 + j) * 14; g.moveTo(xx, y); g.quadraticCurveTo(xx + 28, y - 6, xx + 56, y); }); g.stroke(); }
        g.save(); g.translate(-px * 0.55, 0);
        const pared = () => { g.beginPath(); g.moveTo(lado > 0 ? -400 : W + 400, top - 10);
          for (let x = 0; x <= 1; x += 0.02) { const xx = lado > 0 ? -400 + x * (mx + 400) : W + 400 - x * (W + 400 - mx); g.lineTo(xx, top + Math.sin(xx * 0.01) * 14 + C.hash(Math.floor(xx / 40)) * 8); }
          for (let y = top; y <= piso + 10; y += 10) g.lineTo(bordeX(y), y);
          g.lineTo(lado > 0 ? -400 : W + 400, piso + 10); g.closePath(); };
        pared(); g.save(); g.clip();
        for (let y = top - 20, i = 0; y < piso + 20; i++) { const h = (i % 2 ? 22 : 34) + C.hash(i * 1.7) * 18; g.fillStyle = i % 2 ? mez(roca, '#5d6470', 0.3) : (i % 4 === 0 ? clara : mez(clara, roca, 0.45)); g.beginPath(); g.moveTo(-500, y + 30); for (let x = -500; x < W + 500; x += 60) g.lineTo(x, y + Math.sin(x * 0.004 + i) * 6 + (x - W / 2) * 0.03); for (let x = W + 500; x > -500; x -= 60) g.lineTo(x, y + h + Math.sin(x * 0.004 + i + 1) * 6 + (x - W / 2) * 0.03); g.closePath(); g.fill(); y += h; }
        g.strokeStyle = 'rgba(30,32,44,0.22)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = C.hash(i * 5.3) * W * 1.4 - W * 0.2, y = top + 40 + C.hash(i * 2.2) * (piso - top - 60); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 40 + C.hash(i) * 50); g.stroke(); }
        const sm = g.createLinearGradient(0, top, 0, piso); sm.addColorStop(0, 'rgba(255,255,255,0.08)'); sm.addColorStop(1, 'rgba(20,24,40,0.28)'); g.fillStyle = sm; g.fillRect(-500, top - 40, W + 1000, piso - top + 60);
        g.restore();
        pared(); g.lineWidth = 5; g.strokeStyle = C.LINEA; g.stroke();
        g.fillStyle = mez('#5f8f4f', hp.lejos, 0.2); g.beginPath(); g.moveTo(lado > 0 ? -400 : W + 400, top - 40);
        for (let x = 0; x <= 1; x += 0.02) { const xx = lado > 0 ? -400 + x * (mx + 400) : W + 400 - x * (W + 400 - mx); g.lineTo(xx, top + Math.sin(xx * 0.01) * 14 + 18 + C.hash(Math.floor(xx / 30) + 7) * 10); }
        g.lineTo(bordeX(top) + lado * 6, top - 6); g.lineTo(lado > 0 ? -400 : W + 400, top - 120); g.closePath(); g.fill();
        g.restore();
        const ys = piso - 26, gs = g.createLinearGradient(0, ys, 0, H); gs.addColorStop(0, arena); gs.addColorStop(1, tono(arena, -0.25)); g.fillStyle = gs;
        g.beginPath(); g.moveTo(0, ys); for (let x = 0; x <= W; x += 30) g.lineTo(x, ys + Math.sin((x + px) * 0.01) * 4); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
        const orilla = lado > 0 ? W * (0.95 - marea * 0.35) - px * 0.9 : W * (0.05 + marea * 0.35) - px * 0.9;
        g.save(); g.beginPath(); g.moveTo(orilla, ys - 4);
        for (let y = ys; y <= H + 20; y += 20) g.lineTo(orilla + lado * (y - ys) * 0.55 + Math.sin(y * 0.03 + t * 1.3) * 18, y);
        g.lineTo(lado > 0 ? W + 50 : -50, H + 20); g.lineTo(lado > 0 ? W + 50 : -50, ys - 4); g.closePath(); g.fillStyle = mez(agua, '#9cc4d4', 0.25); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 7; g.beginPath(); for (let y = ys; y <= H + 20; y += 20) { const xx = orilla + lado * (y - ys) * 0.55 + Math.sin(y * 0.03 + t * 1.3) * 18; y === ys ? g.moveTo(xx, y) : g.lineTo(xx, y); } g.stroke(); g.restore();
        repetir(px, 1, 52, 40, (x, i) => { const y = piso - 10 + C.hash(i * 2.9) * (H - piso + 10), k = 0.6 + (y - piso) / 400, c = ['#a7a29a', '#76716c', '#c4bdb0', '#5e5b58'][Math.abs(i) % 4]; forma(g, elip(x + C.hash(i) * 30, y, 16 * k + C.hash(i * 3) * 10 * k, 9 * k + C.hash(i * 5) * 5 * k), c, { sombra: 3, brillo: 2, lw: 2.5 }); });
        if (o.derrumbe) { const dx = (lado > 0 ? W * 0.3 : W * 0.7) - px * 0.8; for (let i = 0; i < 9; i++) forma(g, elip(dx + (C.hash(i * 4.4) - 0.5) * 380, piso - 20 - C.hash(i) * 70 + i * 4, 60 + C.hash(i * 2) * 50, 40 + C.hash(i * 7) * 30), i % 2 ? mez(roca, '#5d6470', 0.3) : mez(clara, roca, 0.45), { sombra: 10, lw: 4 }); }
      },
      frente(g, e) {},
      luz(g, e) { tenir(g, hp); }
    };
  };

  C.LUGARES = LUGARES;
  /* ---- Agregados 26 nov 2026 (historia de Amelia Earhart). Pensados para vertical (piso por defecto 1350). ----
     casa_1937 {vecino}, calle_1937, oficina_guardiacostera, oficina_marina, oficina_colonial, consultorio_fiji,
     laboratorio, casa_2000, escritorio_1937, sala_radio_barco, mar_howland {cubierta}, cabina_avion, hangar_1937,
     mapa_pacifico, mapa_eeuu, isla_gardner {vista:'aerea'|'tierra'}. Hora nueva: amanecer.
     Los mapas exponen L.punto(lon, lat) → [x, y] en pantalla para poner rutas, barcos y puntos encima. */
  HORAS.amanecer = { cielo: ['#3d4f8e', '#f7b682'], sol: '#ffe4b8', solY: 0.86, amb: ['#ff9f80', 0.16], nube: '#f6c2a8', lejos: '#9d8fac', luzVentana: 'rgba(255,196,150,0.36)' };
  const MAQF = '"DejaVu Sans Mono", "Liberation Mono", monospace';
  const rotuloMapa = (g, s, x, y, tam, col, o = {}) => { g.save(); g.font = `${o.peso || 700} ${tam}px ${o.fuente || MAQF}`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; if (o.esp) g.letterSpacing = o.esp + 'px'; g.fillText(s, x, y); g.restore(); };
  const vistaVentana = (g, x, y, w, h, hp, e, tipo) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, hp.cielo[0]); gr.addColorStop(1, hp.cielo[1]); g.fillStyle = gr; g.fillRect(x, y, w, h);
    if (hp.luna) for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(255,255,240,0.8)'; g.beginPath(); g.arc(x + hs(i * 3.1) * w, y + hs(i * 5.7) * h * 0.6, 1.6, 0, TAU); g.fill(); }
    if (tipo === 'palmeras') { g.fillStyle = mez('#2f6a4a', hp.lejos, 0.35); for (const k of [0.25, 0.7]) { const px0 = x + w * k, py0 = y + h; g.fillRect(px0 - 4, py0 - h * 0.7, 8, h * 0.7); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; g.beginPath(); g.ellipse(px0 + Math.cos(a) * 34, py0 - h * 0.7 + Math.sin(a) * 18 + 10, 40, 9, a, 0, TAU); g.fill(); } } }
    else if (tipo === 'ciudad') { g.fillStyle = mez('#7d8aa0', hp.lejos, 0.5); for (let i = 0; i < 6; i++) g.fillRect(x + i * w / 6 + 4, y + h * (0.45 + hs(i * 2.2) * 0.3), w / 6 - 8, h); }
    else { g.fillStyle = mez('#5f9a6a', hp.lejos, 0.5); g.beginPath(); g.moveTo(x, y + h); for (let i = 0; i <= 8; i++) g.lineTo(x + i * w / 8, y + h * 0.72 - hs(i * 1.3) * h * 0.18); g.lineTo(x + w, y + h); g.fill(); }
    g.restore();
  };
  const marco = (g, x, y, w, h, col, cortina, hp, e, tipo) => {
    vistaVentana(g, x, y, w, h, hp, e, tipo);
    g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.moveTo(x + w * 0.1, y); g.lineTo(x + w * 0.35, y); g.lineTo(x + w * 0.1, y + h * 0.5); g.closePath(); g.fill(); g.restore();
    forma(g, gg => { gg.beginPath(); gg.rect(x - 18, y - 18, w + 36, h + 36); gg.rect(x, y, w, h); }, col, { sombra: 6, regla: 'evenodd' });
    forma(g, rr(x - 2, y + h / 2 - 7, w + 4, 14, 3), col, { sombra: 3, lw: 3.5 }); forma(g, rr(x + w / 2 - 7, y - 2, 14, h + 4, 3), col, { sombra: 3, lw: 3.5 });
    forma(g, rr(x - 34, y + h + 12, w + 68, 22, 6), tono(col, 0.06), { sombra: 4 });
    if (cortina) for (const s of [-1, 1]) { const cx = s < 0 ? x - 30 : x + w + 30; forma(g, gg => { gg.beginPath(); gg.moveTo(cx - 50, y - 40); gg.lineTo(cx + 50, y - 40); gg.quadraticCurveTo(cx - 30 * s + 10, y + h * 0.5, cx + 40, y + h + 60); gg.lineTo(cx - 40, y + h + 60); gg.quadraticCurveTo(cx - 20, y + h * 0.5, cx - 50, y - 40); gg.closePath(); }, cortina, { sombra: 10, dentro: gg => { gg.strokeStyle = frio(cortina, 0.25); gg.lineWidth = 4; for (const d of [-22, 4, 26]) { gg.beginPath(); gg.moveTo(cx + d, y - 30); gg.lineTo(cx + d * 0.6, y + h + 50); gg.stroke(); } } }); }
  };
  const habitacion = (defs) => (o, hp) => {
    const r = { piso: 1350, ...defs, ...o };
    const base = LUGARES.interior({ pared: r.pared, suelo: r.suelo, colorPiso: r.colorPiso, tapiz: r.tapiz, ventanaX: r.ventana ? r.ventana[0] + r.ventana[2] / 2 : null, alfombra: r.alfombra, friso: r.friso, piso: r.piso }, hp);
    return {
      piso: r.piso,
      dibujar(g, e) {
        base.dibujar(g, e);
        const px = e.x || 0, f = 0.9, P = r.piso;
        if (r.ventana) { const [vx, vy, vw, vh] = r.ventana; marco(g, vx - px * f, P - vy, vw, vh, r.marco || '#efe9dc', r.cortina, hp, e, r.vista); }
        if (r.cuadro === 'mapa') { const x = (r.cuadroX ?? 640) - px * f, y = P - 900; forma(g, rr(x, y, 360, 250, 4), '#e8dfc2', { sombra: 4, lw: 4, dentro: gg => { gg.fillStyle = '#9cc0d4'; gg.fillRect(x, y, 360, 250); gg.fillStyle = '#d6c48a'; gg.beginPath(); gg.moveTo(x + 40, y + 60); gg.lineTo(x + 140, y + 40); gg.lineTo(x + 170, y + 120); gg.lineTo(x + 90, y + 170); gg.closePath(); gg.fill(); gg.beginPath(); gg.ellipse(x + 260, y + 160, 50, 26, 0.3, 0, TAU); gg.fill(); gg.strokeStyle = 'rgba(60,80,110,0.35)'; gg.lineWidth = 2; for (let i = 1; i < 6; i++) { gg.beginPath(); gg.moveTo(x + i * 60, y); gg.lineTo(x + i * 60, y + 250); gg.stroke(); } } }); g.save(); g.beginPath(); g.rect(x - 12, y - 12, 384, 274); g.rect(x, y, 360, 250); g.fillStyle = '#5a4030'; g.fill('evenodd'); g.restore(); }
        if (r.cuadro === 'diploma') { const x = (r.cuadroX ?? 660) - px * f, y = P - 880; forma(g, rr(x, y, 220, 160, 4), '#6b4a30', { sombra: 4 }); forma(g, rr(x + 18, y + 18, 184, 124, 2), '#efe8d4', { sombra: 0, brillo: 0, lw: 3, dentro: gg => { for (let i = 0; i < 4; i++) { gg.fillStyle = 'rgba(60,60,60,0.35)'; gg.fillRect(x + 40, y + 46 + i * 22, 140 - i * 20, 5); } } }); }
        if (r.cuadro === 'estantes') { const x = (r.cuadroX ?? 600) - px * f, y = P - 980; for (let j = 0; j < 3; j++) { forma(g, rr(x, y + j * 170 + 130, 400, 18, 4), '#cfd4d8', { sombra: 3 }); for (let i = 0; i < 7; i++) forma(g, rr(x + 20 + i * 52, y + j * 170 + 130 - 90 - hs(i + j * 7) * 30, 40, 90 + hs(i + j * 7) * 30, 4), ['#4f6d8f', '#c8a050', '#7a8f6a', '#b36a5a', '#e8e4dc'][(i + j) % 5], { sombra: 3, lw: 3 }); } }
        if (r.cuadro === 'azulejo') { const y = P - 520; g.save(); g.fillStyle = '#e9eef0'; g.fillRect(0, y, C.W, 300); g.strokeStyle = 'rgba(120,140,150,0.4)'; g.lineWidth = 2; for (let x = -(px * f) % 60; x < C.W; x += 60) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 300); g.stroke(); } for (let yy = y; yy <= y + 300; yy += 60) { g.beginPath(); g.moveTo(0, yy); g.lineTo(C.W, yy); g.stroke(); } g.restore(); }
        if (r.persiana && r.ventana) { const [vx, vy, vw, vh] = r.ventana, x = vx - px * f, y = P - vy; g.save(); g.beginPath(); g.rect(x, y, vw, vh * 0.55); g.clip(); for (let yy = y; yy < y + vh; yy += 22) { g.fillStyle = '#e6e2d6'; g.fillRect(x, yy, vw, 14); g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x, yy + 12, vw, 3); } g.restore(); }
        if (r.ventilador) { const x = C.W / 2 - px * 0.95, t = e.t || 0; raya0(g, [[x, 0], [x, 120]], '#3a3a3a', 6); forma(g, elip0(x, 130, 26, 16), '#3a3a3a', { sombra: 3 }); for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; g.save(); g.translate(x, 130); g.scale(1, 0.18); g.rotate(a); forma(g, rr(10, -20, 200, 40, 18), '#6b4a30', { sombra: 2, lw: 3 }); g.restore(); } }
      },
      frente() {},
      luz(g, e) { base.luz(g, e); }
    };
  };
  const raya0 = (g, pts, col, w) => { g.save(); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); g.restore(); };
  const elip0 = (x, y, rx, ry) => g => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); };

  LUGARES.casa_1937 = (o, hp) => habitacion(o.vecino ? { pared: '#a9b79c', tapiz: 'puntos', suelo: 'madera', alfombra: null, ventana: [120, 1010, 300, 360], cortina: '#d9c9a0', vista: 'campo', cuadro: 'diploma', cuadroX: 620 } : { pared: '#d7b98a', tapiz: 'rayas', suelo: 'madera', alfombra: '#8a3a34', ventana: [640, 1030, 300, 380], cortina: '#a8423a', vista: 'campo', cuadro: 'diploma', cuadroX: 150 })(o, hp);
  LUGARES.oficina_guardiacostera = habitacion({ pared: '#7d8e9a', tapiz: 'madera', suelo: 'loseta', colorPiso: '#9a9488', cuadro: 'mapa', cuadroX: 600, ventana: [80, 1000, 280, 380], vista: 'ciudad', marco: '#d9d6cc' });
  LUGARES.oficina_marina = habitacion({ pared: '#9aa58c', suelo: 'loseta', colorPiso: '#a39d8e', ventana: [640, 1040, 320, 420], vista: 'ciudad', persiana: true, marco: '#e6e2d6', cuadro: 'diploma', cuadroX: 140 });
  LUGARES.oficina_colonial = habitacion({ pared: '#ece3cc', suelo: 'madera', colorPiso: '#9a7350', ventana: [600, 1050, 330, 440], vista: 'palmeras', marco: '#6b8a7a', ventilador: true, friso: false });
  LUGARES.consultorio_fiji = habitacion({ pared: '#c9b48a', tapiz: 'madera', suelo: 'madera', colorPiso: '#8a6444', ventana: [100, 1050, 330, 440], vista: 'palmeras', marco: '#f0ead8', cortina: '#e8e0c8', friso: false });
  LUGARES.laboratorio = habitacion({ pared: '#e4e8ea', suelo: 'loseta', colorPiso: '#c9ccc8', cuadro: 'estantes', cuadroX: 560, ventana: [80, 1060, 340, 440], vista: 'ciudad', persiana: true, marco: '#f4f4f4', friso: false });
  LUGARES.casa_2000 = habitacion({ pared: '#e9dcc0', suelo: 'loseta', colorPiso: '#bfae94', cuadro: 'azulejo', ventana: [600, 1080, 340, 400], vista: 'campo', cortina: '#a3b9c9', marco: '#f6f3ea', friso: false });
  LUGARES.escritorio_1937 = habitacion({ pared: '#8a5a3c', tapiz: 'madera', suelo: 'madera', alfombra: '#5a3a5a', ventana: [620, 1060, 320, 420], vista: 'campo', cortina: '#7a2f34', marco: '#e9dcc0', cuadro: 'diploma', cuadroX: 160 });

  LUGARES.calle_1937 = (o, hp) => {
    const piso = o.piso ?? 1350;
    const casa = (g, x, col, tejado, porche) => {
      const y = piso - 40;
      forma(g, rr(x - 260, y - 420, 520, 420, 4), col, { sombra: 12, dentro: gg => { for (let yy = y - 400; yy < y; yy += 26) raya0(gg, [[x - 260, yy], [x + 260, yy]], 'rgba(60,40,30,0.18)', 2); } });
      forma(g, poli([[x - 300, y - 410], [x, y - 620], [x + 300, y - 410]]), tejado, { sombra: 10 });
      for (const wx of [-170, 110]) { vistaVentana(g, x + wx, y - 330, 90, 120, { ...hp, cielo: [tono(hp.cielo[1], -0.4), tono(hp.cielo[1], -0.2)] }, {}, 'nada'); forma(g, gg => { gg.beginPath(); gg.rect(x + wx - 10, y - 340, 110, 140); gg.rect(x + wx, y - 330, 90, 120); }, '#f3efe6', { sombra: 3, regla: 'evenodd' }); }
      forma(g, rr(x - 50, y - 250, 100, 250, 6), porche, { sombra: 6, dentro: gg => forma(gg, elip0(x + 30, y - 120, 7, 7), '#d7c08a', { sombra: 0, lw: 2 }) });
      forma(g, rr(x - 160, y - 40, 320, 40, 4), tono(col, -0.15), { sombra: 4 });
    };
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W;
        cielo(g, hp, e, piso - 500, o);
        colinas(g, piso - 520, 40, 300, mez('#4f8a5a', hp.lejos, 0.6), px, 0.1, 2);
        repetir(px, 0.3, 260, 200, (x, i) => { const s = 0.8 + hs(i) * 0.4; g.fillStyle = mez('#4a7a50', hp.lejos, 0.45); g.fillRect(x - 6, piso - 560 * s, 12, 300 * s); masa(g, [[x - 50 * s, piso - 560 * s, 50 * s], [x + 40 * s, piso - 580 * s, 56 * s], [x, piso - 620 * s, 60 * s]], mez('#4a7a50', hp.lejos, 0.45), { lw: 0, sombra: 8 }); });
        g.fillStyle = mez('#6aa857', hp.lejos, 0.1); g.fillRect(0, piso - 520, W, 520);
        repetir(px, 1, 640, 600, (x, i) => { casa(g, x + 290, i % 2 ? '#e8d7b0' : '#c9d7d0', i % 2 ? '#8a4a3a' : '#5a6a7a', '#7a5236'); });
        repetir(px, 1, 70, 40, x => { forma(g, poli([[x - 12, piso - 10], [x - 12, piso - 110], [x, piso - 126], [x + 12, piso - 110], [x + 12, piso - 10]]), '#f4f1ea', { sombra: 3, lw: 3 }); });
        forma(g, rr(-20 - px % 70, piso - 90, W + 140, 14, 3), '#f4f1ea', { sombra: 2, lw: 3 });
        g.fillStyle = '#c9c4b6'; g.fillRect(0, piso, W, 120); g.strokeStyle = 'rgba(60,60,60,0.25)'; g.lineWidth = 3; repetir(px, 1, 160, 40, x => { g.beginPath(); g.moveTo(x, piso); g.lineTo(x - 30, piso + 120); g.stroke(); });
        g.fillStyle = '#55575c'; g.fillRect(0, piso + 120, W, C.H - piso - 120); g.fillStyle = '#e8e2c8'; repetir(px, 1.2, 240, 100, x => g.fillRect(x, piso + 330, 120, 14));
      },
      frente() {},
      luz(g) { tenir(g, hp); }
    };
  };

  LUGARES.sala_radio_barco = (o, hp) => {
    const piso = o.piso ?? 1350, pared = o.pared || '#8e9a94';
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, t = e.t || 0, W = C.W, f = 0.9;
        const gp = g.createLinearGradient(0, 0, 0, piso); gp.addColorStop(0, tono(pared, -0.3)); gp.addColorStop(1, pared); g.fillStyle = gp; g.fillRect(0, 0, W, piso);
        repetir(px, f, 240, 60, x => { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, 0, 4, piso); for (let y = 40; y < piso; y += 60) { g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.arc(x + 14, y, 4, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x + 15, y + 1.5, 4, 0, TAU); g.fill(); } });
        for (const [y, w] of [[160, 26], [210, 16]]) { forma(g, rr(-40, y, W + 80, w, w / 2), '#b9b2a2', { sombra: 4, lw: 3.5 }); repetir(px, f, 300, 60, x => forma(g, rr(x, y - 6, 18, w + 12, 4), '#8a8478', { sombra: 2, lw: 3 })); }
        const ox = (o.ojoX ?? 800) - px * f, oy = piso - 900, R = 120;
        g.save(); g.beginPath(); g.arc(ox, oy, R, 0, TAU); g.clip();
        const gc = g.createLinearGradient(0, oy - R, 0, oy + R); gc.addColorStop(0, hp.cielo[0]); gc.addColorStop(0.62, hp.cielo[1]); gc.addColorStop(0.62, mez('#2f6f96', hp.cielo[1], 0.3)); gc.addColorStop(1, '#1f4f6e'); g.fillStyle = gc; g.fillRect(ox - R, oy - R, R * 2, R * 2);
        if (hp.sol) { g.fillStyle = hp.sol; g.beginPath(); g.arc(ox - 30, oy + R * 0.18, 24, 0, TAU); g.fill(); }
        if (e.humo) { g.save(); g.globalAlpha = 0.85 * e.humo; for (let i = 0; i < 6; i++) masa(g, [[ox - R + ((t * 40 + i * 60) % (R * 2.6)), oy - R * 0.2 - i * 14, 40 + i * 6]], '#2a2a2e', { lw: 0, sombra: 6 }); g.restore(); }
        g.restore();
        forma(g, gg => { gg.beginPath(); gg.arc(ox, oy, R + 34, 0, TAU); gg.arc(ox, oy, R, 0, TAU); }, '#b89a5a', { sombra: 8, regla: 'evenodd', dentro: gg => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; gg.fillStyle = '#6a5a3a'; gg.beginPath(); gg.arc(ox + Math.cos(a) * (R + 17), oy + Math.sin(a) * (R + 17), 6, 0, TAU); gg.fill(); } } });
        g.fillStyle = tono('#5a6460', -0.2); g.fillRect(0, piso - 20, W, 20);
        const gs = g.createLinearGradient(0, piso, 0, C.H); gs.addColorStop(0, '#5f6662'); gs.addColorStop(1, '#3f4542'); g.fillStyle = gs; g.fillRect(0, piso, W, C.H - piso);
        g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; repetir(px, 1, 200, 40, x => { g.beginPath(); g.moveTo(x, piso); g.lineTo(x - 80, C.H); g.stroke(); });
        for (let i = 0; i < 40; i++) { const x = ((hs(i * 3.3) * W * 1.4 - px) % (W + 100) + W + 100) % (W + 100) - 50, y = piso + 30 + hs(i * 5.1) * (C.H - piso - 40); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x, y, 20, 5); }
      },
      frente() {},
      luz(g) { tenir(g, hp, () => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, 'rgba(10,14,24,0.35)'); gr.addColorStop(1, 'rgba(10,14,24,0)'); g.fillStyle = gr; g.fillRect(0, 0, C.W, 320); g.restore(); }); }
    };
  };

  LUGARES.mar_howland = (o, hp) => {
    const yh = o.horizonte ?? 900, piso = o.piso ?? 1350, agua = '#2c7aa3';
    return {
      piso, horizonte: yh, islaX: o.islaX ?? 260,
      dibujar(g, e) {
        const px = e.x || 0, t = e.t || 0, W = C.W, cy = e.cieloY || 0;
        if (cy > 0) { const gt = g.createLinearGradient(0, 0, 0, cy + 4); gt.addColorStop(0, tono(hp.cielo[0], -0.12)); gt.addColorStop(1, hp.cielo[0]); g.fillStyle = gt; g.fillRect(0, 0, W, cy + 4); for (let i = 0; i < 3; i++) { const x = ((hs(i * 4.1) * (W + 600) + t * (6 + i * 3) - px * 0.06) % (W + 600)) - 300, y = cy * (0.25 + i * 0.25); g.save(); g.globalAlpha = 0.9; masa(g, [[x, y, 50], [x + 70, y - 14, 60], [x + 140, y, 46]], hp.nube, { lw: 0, sombra: 10 }); g.restore(); } }
        g.save(); g.translate(0, cy);
        cielo(g, hp, e, yh, { ...o, solX: o.solX ?? 0.2, nubes: o.nubes });
        g.fillStyle = mez(hp.nube, hp.cielo[1], 0.3); repetir(px, 0.05, 420, 300, (x, i) => { g.save(); g.globalAlpha = 0.75; masa(g, [[x, yh - 60 - hs(i) * 50, 60 + hs(i * 3) * 40], [x + 90, yh - 50, 50], [x - 80, yh - 46, 44]], mez(hp.nube, hp.lejos, 0.25), { lw: 0, sombra: 10 }); g.restore(); });
        const ga = g.createLinearGradient(0, yh, 0, C.H); ga.addColorStop(0, mez(agua, hp.cielo[1], 0.45)); ga.addColorStop(1, '#14506e'); g.fillStyle = ga; g.fillRect(0, yh, W, C.H - yh + Math.abs(cy));
        if (o.isla !== false) { const ix = (o.islaX ?? 260) - px * 0.15; g.fillStyle = mez('#e6d6a8', hp.lejos, 0.3); g.beginPath(); g.ellipse(ix, yh + 6, 150, 9, 0, Math.PI, 0); g.fill(); g.fillStyle = mez('#6f8f5a', hp.lejos, 0.4); for (const dx of [-60, -20, 30, 70]) { g.beginPath(); g.ellipse(ix + dx, yh - 2, 22, 9, 0, Math.PI, 0); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(ix - 160, yh + 6, 320, 3); }
        g.lineCap = 'round';
        for (let j = 0; j < 12; j++) { const y = yh + 14 + j * j * 6, k = 0.35 + j * 0.14; g.strokeStyle = `rgba(255,255,255,${0.12 + j * 0.025})`; g.lineWidth = 2 + j * 0.5; g.beginPath(); repetir(px, 0.2 + j * 0.08, 240 * k, 200, (x, i) => { const xx = x + hs(i * 3.1 + j) * 150 * k + Math.sin(t * 0.8 + j) * 22 * k; g.moveTo(xx, y); g.quadraticCurveTo(xx + 34 * k, y - 8 * k, xx + 70 * k, y); }); g.stroke(); }
        if (o.cubierta) {
          const y0 = piso - 40;
          g.fillStyle = '#d8d2c2'; g.fillRect(0, y0 - 230, W, 14);
          repetir(px, 1, 130, 40, x => forma(g, rr(x - 6, y0 - 230, 12, 230, 4), '#d8d2c2', { sombra: 3, lw: 3 }));
          raya0(g, [[0, y0 - 150], [W, y0 - 150]], '#d8d2c2', 6);
          const gs = g.createLinearGradient(0, y0, 0, C.H); gs.addColorStop(0, '#b0865a'); gs.addColorStop(1, '#7a5a3c'); g.fillStyle = gs; g.fillRect(0, y0, W, C.H - y0 + 400);
          g.strokeStyle = 'rgba(40,24,12,0.35)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { const y = y0 + Math.pow(i / 14, 1.6) * (C.H - y0); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        }
        g.restore();
      },
      frente() {},
      luz(g) { tenir(g, hp); }
    };
  };

  LUGARES.cabina_avion = (o, hp) => {
    const piso = o.piso ?? 1500;
    return {
      piso,
      dibujar(g, e) {
        const t = e.t || 0, W = C.W, yv = 300, hv = 560;
        g.fillStyle = '#2a2c30'; g.fillRect(0, 0, W, C.H);
        g.save(); g.beginPath(); g.moveTo(60, yv + 60); g.lineTo(W / 2 - 20, yv); g.lineTo(W / 2 - 20, yv + hv); g.lineTo(80, yv + hv - 40); g.closePath(); g.moveTo(W / 2 + 20, yv); g.lineTo(W - 60, yv + 60); g.lineTo(W - 80, yv + hv - 40); g.lineTo(W / 2 + 20, yv + hv); g.closePath(); g.clip();
        const gc = g.createLinearGradient(0, yv, 0, yv + hv); gc.addColorStop(0, hp.cielo[0]); gc.addColorStop(1, hp.cielo[1]); g.fillStyle = gc; g.fillRect(0, yv, W, hv);
        g.fillStyle = mez('#2c7aa3', hp.cielo[1], 0.35); g.fillRect(0, yv + hv * 0.78, W, hv);
        for (let i = 0; i < 10; i++) { const s = 0.6 + hs(i * 2.1) * 0.9, y = yv + hv * (0.45 + hs(i * 4.3) * 0.35), x = ((hs(i * 7.7) * (W + 800) - t * (60 + 80 * s)) % (W + 800) + W + 800) % (W + 800) - 400; g.save(); g.globalAlpha = 0.85; masa(g, [[x, y, 60 * s], [x + 80 * s, y + 10 * s, 46 * s], [x - 70 * s, y + 12 * s, 40 * s]], hp.nube, { lw: 0, sombra: 10 * s }); g.restore(); }
        g.restore();
        forma(g, gg => { gg.beginPath(); gg.rect(0, 0, W, C.H); gg.moveTo(60, yv + 60); gg.lineTo(W / 2 - 20, yv); gg.lineTo(W / 2 - 20, yv + hv); gg.lineTo(80, yv + hv - 40); gg.closePath(); gg.moveTo(W / 2 + 20, yv); gg.lineTo(W - 60, yv + 60); gg.lineTo(W - 80, yv + hv - 40); gg.lineTo(W / 2 + 20, yv + hv); gg.closePath(); }, '#3a3d42', { sombra: 14, regla: 'evenodd', lw: 5 });
        forma(g, gg => { gg.beginPath(); gg.moveTo(0, yv + hv + 20); gg.quadraticCurveTo(W / 2, yv + hv - 60, W, yv + hv + 20); gg.lineTo(W, yv + hv + 260); gg.lineTo(0, yv + hv + 260); gg.closePath(); }, '#24262a', { sombra: 8, dentro: gg => { for (let i = 0; i < 6; i++) { const x = 140 + i * 160, y = yv + hv + 110; gg.beginPath(); gg.arc(x, y, 46, 0, TAU); gg.fillStyle = '#111215'; gg.fill(); gg.strokeStyle = '#6a6d72'; gg.lineWidth = 5; gg.stroke(); const a = -2 + hs(i) * 3 + Math.sin(t * 0.7 + i) * 0.05; gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x + Math.sin(a) * 36, y - Math.cos(a) * 36); gg.strokeStyle = '#e8e4d8'; gg.lineWidth = 4; gg.stroke(); } } });
        g.fillStyle = '#1c1d20'; g.fillRect(0, yv + hv + 260, W, C.H);
      },
      frente() {},
      luz(g) { tenir(g, { ...hp, amb: hp.amb }, () => { C.vineta(g, 0.45); }); }
    };
  };

  LUGARES.hangar_1937 = (o, hp) => {
    const piso = o.piso ?? 1350;
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, W = C.W;
        g.fillStyle = '#5a5248'; g.fillRect(0, 0, W, piso);
        const dx = W / 2 - px * 0.5;
        g.save(); g.beginPath(); g.rect(dx - 380, piso - 760, 760, 760); g.clip(); cielo(g, hp, e, piso - 200, { ...o, solX: 0.6 }); g.fillStyle = mez('#c9b48a', hp.lejos, 0.3); g.fillRect(0, piso - 200, W, 200); g.restore();
        forma(g, gg => { gg.beginPath(); gg.rect(0, 0, W, piso); gg.rect(dx - 380, piso - 760, 760, 760); }, '#6e665a', { sombra: 10, regla: 'evenodd', dentro: gg => { for (let x = -px * 0.5 % 90; x < W; x += 90) raya0(gg, [[x, 0], [x, piso]], 'rgba(30,24,20,0.25)', 3); } });
        for (let i = 0; i < 4; i++) { const y = 80 + i * 130; raya0(g, [[0, y + 120], [W / 2, y], [W, y + 120]], '#3e382f', 12); for (let k = 0; k < 8; k++) raya0(g, [[k * W / 8 - px * 0.3 % (W / 8), y + 120 - Math.abs(k * W / 8 - W / 2) / (W / 2) * 120], [k * W / 8 + W / 16, y + 60]], '#3e382f', 5); }
        const gs = g.createLinearGradient(0, piso, 0, C.H); gs.addColorStop(0, '#9a9286'); gs.addColorStop(1, '#6e675c'); g.fillStyle = gs; g.fillRect(0, piso, W, C.H - piso);
        g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = hp.luzVentana; g.beginPath(); g.moveTo(dx - 380, piso); g.lineTo(dx + 380, piso); g.lineTo(dx + 600, C.H); g.lineTo(dx - 600, C.H); g.closePath(); g.fill(); g.restore();
      },
      frente() {},
      luz(g) { tenir(g, hp); }
    };
  };

  const proyector = (lon0, lat0, k, x0, y0, ky = 1) => (lon, lat) => [x0 + (lon - lon0) * k, y0 + (lat0 - lat) * k * ky];
  const tierraMapa = (g, pts, P, col) => { forma(g, gg => { gg.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? gg.lineTo(x, y) : gg.moveTo(x, y); }); gg.closePath(); }, col, { sombra: 6, brillo: 0, lw: 3.5 }); };
  const papelMapa = (g, W, H, agua, px, P, pasoLon, pasoLat, lon0, lon1, lat0, lat1) => {
    const gr = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, H * 0.75); gr.addColorStop(0, agua); gr.addColorStop(1, tono(agua, -0.12)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(60,70,90,0.22)'; g.lineWidth = 2;
    for (let lo = Math.ceil(lon0 / pasoLon) * pasoLon; lo <= lon1; lo += pasoLon) { const [x] = P(lo, 0); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let la = Math.ceil(lat1 / pasoLat) * pasoLat; la <= lat0; la += pasoLat) { const [, y] = P(0, la); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,100,60,${0.015 + hs(i) * 0.025})`; g.beginPath(); g.arc(hs(i * 3.7) * W, hs(i * 9.1) * H, 20 + hs(i * 2.3) * 80, 0, TAU); g.fill(); }
  };
  LUGARES.mapa_pacifico = (o, hp) => {
    const P0 = proyector(126, 26, 13.4, 0, 520);
    const NG = [[131, -1], [134, -0.8], [138, -1.5], [141, -2.6], [144, -3.8], [146, -5.5], [147.5, -6.6], [149.5, -8.5], [150.5, -10.5], [147, -10], [144, -7.8], [141, -9], [138, -8.2], [137.5, -5], [134, -4], [132, -2.5]];
    const AU = [[129, -12], [131, -11.2], [134, -11.8], [136.5, -12], [136, -14], [137.8, -16], [140, -17.6], [141.6, -12.6], [142.5, -10.7], [143.6, -14], [145.4, -15], [146.3, -19], [149, -21.5], [151, -24], [153.2, -25.5], [154, -40], [126, -40]];
    const NB = [[148.2, -5.4], [150, -5], [152.4, -4.2], [151.6, -5.6], [149.5, -6.2]];
    const SOL = [[155, -6], [157, -7.2], [160, -8.6], [162, -10.6], [160.5, -10], [157.5, -8.4], [155.5, -6.8]];
    const islas = [[178.5, -17.8, 'FIJI'], [183.4, 0.8, 'HOWLAND'], [185.5, -4.7, null], [202, 20.8, 'HAWÁI'], [204, 19.6, null], [198.5, 21.5, null], [172.9, 1.4, null], [171.4, 7.1, null], [167.7, 9.0, null], [179.2, -8.5, null], [186.3, -3.7, null], [187.7, -4.5, null]];
    const L = {
      piso: 1500, P: P0,
      punto: (lon, lat) => P0(lon, lat),
      dibujar(g, e) {
        const W = C.W, H = C.H, P = P0;
        papelMapa(g, W, H, '#c7dbe0', 0, P, 10, 10, 126, 210, 26, -40);
        for (const poly of [AU, NG, NB, SOL]) tierraMapa(g, poly, P, '#e4d3a2');
        for (const [lo, la, n] of islas) { const [x, y] = P(lo, la); g.fillStyle = '#b8a26a'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); if (n && (o.rotulos ?? true)) rotuloMapa(g, n, x + (n === 'HOWLAND' ? 0 : 0), y - 28, 24, '#3a3a40'); }
        const lb = o.rotulos ?? true;
        if (lb) { rotuloMapa(g, 'NUEVA GUINEA', ...P(141, -6.2), 26, '#5a4a2a'); rotuloMapa(g, 'AUSTRALIA', ...P(140, -24), 32, '#5a4a2a'); rotuloMapa(g, 'OCÉANO PACÍFICO', ...P(170, 13), 36, 'rgba(40,70,100,0.6)', { esp: 6 }); }
      },
      frente() {},
      luz(g) { C.vineta(g, 0.35); }
    };
    return L;
  };
  LUGARES.mapa_hawai = (o, hp) => {
    const P0 = proyector(195, 28, 32, 0, 600);
    const ISL = [[[204.1, 20.2], [204.9, 20.0], [205.1, 19.5], [204.8, 19.0], [204.3, 18.9], [204.0, 19.4]], [[203.4, 21.0], [203.9, 20.9], [204.0, 20.6], [203.6, 20.55]], [[202.8, 21.2], [203.3, 21.2], [203.3, 21.05], [202.8, 21.05]], [[201.7, 21.65], [202.2, 21.6], [202.4, 21.3], [201.9, 21.25]], [[200.3, 22.2], [200.7, 22.2], [200.7, 21.9], [200.3, 21.9]]];
    return {
      piso: 1500, P: P0, punto: (lon, lat) => P0(lon, lat),
      dibujar(g, e) {
        const W = C.W, H = C.H;
        papelMapa(g, W, H, '#c7dbe0', 0, P0, 5, 5, 180, 235, 50, -10);
        for (const poly of ISL) tierraMapa(g, poly, P0, '#e4d3a2');
        if (o.rotulos ?? true) { rotuloMapa(g, 'HAWÁI', ...P0(202.5, 24.2), 40, '#5a4a2a'); rotuloMapa(g, 'OCÉANO PACÍFICO', ...P0(212, 8), 40, 'rgba(40,70,100,0.6)', { esp: 6 }); rotuloMapa(g, 'CALIFORNIA →', W - 160, 520, 30, '#5a4a2a'); }
      },
      frente() {},
      luz(g) { C.vineta(g, 0.35); }
    };
  };
  LUGARES.mapa_eeuu = (o, hp) => {
    const P0 = proyector(-126, 50, 17.6, 18, 620, 1.25);
    const US = [[-124.7, 48.4], [-123.9, 46], [-124.2, 42], [-124.2, 40], [-122.4, 37.8], [-120.6, 34.6], [-117.1, 32.5], [-114.7, 32.7], [-111, 31.3], [-108.2, 31.3], [-106.5, 31.8], [-104.5, 29.6], [-103, 29], [-101.4, 29.8], [-99.5, 27.5], [-97.4, 25.9], [-97.4, 27.8], [-94.7, 29.4], [-93.8, 29.7], [-91, 29.2], [-89.4, 29], [-89.2, 30.3], [-87.5, 30.3], [-85, 29.7], [-83.7, 29.9], [-82.6, 28.5], [-82.7, 27.5], [-81.7, 25.9], [-80.4, 25.2], [-80.1, 26.5], [-80.6, 28.4], [-81.4, 30.7], [-81, 31.9], [-79.2, 33.2], [-77.9, 33.9], [-75.5, 35.2], [-76.3, 37], [-75.2, 38.5], [-74, 40.5], [-72, 41.2], [-70, 41.6], [-70.7, 42.6], [-70.2, 43.7], [-67, 44.8], [-67.8, 47.1], [-69.2, 47.4], [-71.5, 45], [-74.9, 45], [-76.8, 43.6], [-79, 43.3], [-79.2, 42.5], [-82.5, 41.7], [-83.4, 42], [-82.4, 43], [-83.3, 46], [-84.6, 46.5], [-88, 48], [-89.6, 48], [-95.2, 49], [-123, 49]];
    const MX = [[-117.1, 32.5], [-114.7, 32.7], [-111, 31.3], [-108.2, 31.3], [-106.5, 31.8], [-104.5, 29.6], [-103, 29], [-101.4, 29.8], [-99.5, 27.5], [-97.4, 25.9], [-97.7, 21.5], [-110, 20], [-112, 28], [-115, 30]];
    const CA = [[-124.7, 48.4], [-123, 49], [-95.2, 49], [-89.6, 48], [-88, 48], [-84.6, 46.5], [-83.3, 46], [-82.4, 43], [-79, 43.3], [-76.8, 43.6], [-74.9, 45], [-71.5, 45], [-69.2, 47.4], [-67.8, 47.1], [-64, 48], [-64, 60], [-126, 60]];
    return {
      piso: 1500, P: P0,
      punto: (lon, lat) => P0(lon, lat),
      dibujar(g, e) {
        const W = C.W, H = C.H, P = P0;
        papelMapa(g, W, H, '#c7dbe0', 0, P, 10, 5, -130, -60, 60, 15);
        tierraMapa(g, CA, P, '#dccfa6'); tierraMapa(g, MX, P, '#dccfa6'); tierraMapa(g, US, P, '#ead9a6');
        rotuloMapa(g, 'ESTADOS UNIDOS', ...P(-99, 39.5), 34, '#5a4a2a', { esp: 4 }); rotuloMapa(g, 'FLORIDA', ...P(-81.5, 26.6), 22, '#5a4a2a');
        rotuloMapa(g, 'OCÉANO ATLÁNTICO', ...P(-68, 33), 22, 'rgba(40,70,100,0.6)'); rotuloMapa(g, 'OCÉANO PACÍFICO', ...P(-120, 28), 22, 'rgba(40,70,100,0.6)');
      },
      frente() {},
      luz(g) { C.vineta(g, 0.35); }
    };
  };

  LUGARES.isla_gardner = (o, hp) => {
    const aerea = (o.vista || 'aerea') === 'aerea', piso = o.piso ?? 1350;
    if (aerea) {
      const yh = 360, cx0 = C.W / 2, cy0 = 1050, RX = 560, RY = 250;
      const anillo = (k, d) => { const pts = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = 1 + Math.sin(a * 3 + 1) * 0.08 + Math.sin(a * 5) * 0.05 + d; pts.push([Math.cos(a) * RX * r * k, Math.sin(a) * RY * r * k]); } return pts; };
      return {
        piso: cy0 + RY, centro: [cx0, cy0], borde: (a, d = 0) => { const r = 1 + Math.sin(a * 3 + 1) * 0.08 + Math.sin(a * 5) * 0.05 + d; return [cx0 + Math.cos(a) * RX * r, cy0 + Math.sin(a) * RY * r]; },
        dibujar(g, e) {
          const px = e.x || 0, t = e.t || 0, W = C.W, cx = cx0 - px * 0.6;
          cielo(g, hp, e, yh, { ...o, solX: 0.8 });
          const ga = g.createLinearGradient(0, yh, 0, C.H); ga.addColorStop(0, mez('#2c7aa3', hp.cielo[1], 0.5)); ga.addColorStop(1, '#0f4e74'); g.fillStyle = ga; g.fillRect(0, yh, W, C.H - yh);
          for (let j = 0; j < 14; j++) { const y = yh + 10 + j * j * 4.5; g.strokeStyle = `rgba(255,255,255,${0.08 + j * 0.015})`; g.lineWidth = 2; g.beginPath(); repetir(px, 0.1 + j * 0.05, 200, 100, (x, i) => { const xx = x + hs(i * 2.1 + j) * 120; g.moveTo(xx, y); g.lineTo(xx + 40 + j * 4, y); }); g.stroke(); }
          g.save(); g.translate(cx, cy0);
          const cam = (pts, nuevo = true) => gg => { if (nuevo) gg.beginPath(); pts.forEach(([x, y], i) => (i ? gg.lineTo(x, y) : gg.moveTo(x, y))); gg.closePath(); };
          g.save(); g.globalAlpha = 0.85; forma(g, cam(anillo(1, 0.14)), '#7cc6c9', { sombra: 0, brillo: 0, lw: 0 }); g.restore();
          g.save(); g.strokeStyle = `rgba(255,255,255,${0.7 + 0.2 * Math.sin(t * 2)})`; g.lineWidth = 7; cam(anillo(1, 0.1))(g); g.stroke(); g.restore();
          forma(g, gg => { cam(anillo(1, 0.04))(gg); cam(anillo(0.62, 0).reverse(), false)(gg); }, '#efe3c0', { sombra: 0, brillo: 0, lw: 3.5, regla: 'evenodd' });
          forma(g, gg => { cam(anillo(0.95, 0))(gg); cam(anillo(0.7, 0).reverse(), false)(gg); }, '#4f8a4a', { sombra: 0, brillo: 0, lw: 3, regla: 'evenodd', dentro: gg => { for (let i = 0; i < 90; i++) { const a = hs(i * 3.1) * TAU, r = 0.72 + hs(i * 5.7) * 0.22; gg.fillStyle = i % 3 ? '#3f7a3e' : '#68a05a'; gg.beginPath(); gg.arc(Math.cos(a) * RX * r, Math.sin(a) * RY * r, 12 + hs(i) * 16, 0, TAU); gg.fill(); } } });
          const gl = g.createRadialGradient(0, 0, 20, 0, 0, RX * 0.7); gl.addColorStop(0, '#5fc3c6'); gl.addColorStop(1, '#8fd8d0'); g.fillStyle = gl; cam(anillo(0.66, 0))(g); g.fill(); g.lineWidth = 3; g.strokeStyle = C.LINEA; g.stroke();
          g.restore();
        },
        frente() {},
        luz(g) { tenir(g, hp); }
      };
    }
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, t = e.t || 0, W = C.W, yh = piso - 560;
        cielo(g, hp, e, yh, { ...o, solX: 0.75 });
        const ga = g.createLinearGradient(0, yh, 0, piso); ga.addColorStop(0, mez('#2c7aa3', hp.cielo[1], 0.45)); ga.addColorStop(1, '#4fb2bb'); g.fillStyle = ga; g.fillRect(0, yh, W, piso);
        g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, yh + 60 + Math.sin((x + px * 0.2) * 0.02 + t * 1.4) * 5); g.stroke();
        repetir(px, 0.45, 300, 200, (x, i) => { const s = 0.7 + hs(i * 1.9) * 0.5, y = piso - 260; masa(g, [[x - 80 * s, y - 40 * s, 80 * s], [x + 60 * s, y - 60 * s, 96 * s], [x, y - 130 * s, 90 * s], [x + 140 * s, y - 20 * s, 70 * s]], mez(i % 2 ? '#3f7a3e' : '#4f8a46', hp.lejos, 0.25), { lw: 0, sombra: 18 }); });
        const gs = g.createLinearGradient(0, piso - 280, 0, C.H); gs.addColorStop(0, '#efe2bf'); gs.addColorStop(1, '#d8c7a0'); g.fillStyle = gs; g.beginPath(); g.moveTo(0, piso - 240); for (let x = 0; x <= W; x += 40) g.lineTo(x, piso - 250 + Math.sin((x + px) * 0.004) * 30); g.lineTo(W, C.H); g.lineTo(0, C.H); g.closePath(); g.fill();
        repetir(px, 1, 70, 40, (x, i) => { const y = piso - 200 + hs(i * 2.9) * (C.H - piso + 200), k = hs(i * 5.3); g.fillStyle = k < 0.3 ? '#fbf6ea' : k < 0.6 ? 'rgba(160,140,100,0.35)' : 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(x + hs(i) * 50, y, 6 + k * 12, 3 + k * 6, k, 0, TAU); g.fill(); });
        for (let i = 0; i < 6; i++) { const x = ((hs(i * 7.1) * 1600 - px * 1.1) % 1400 + 1400) % 1400 - 160, y = piso - 230 + hs(i * 3.3) * 60; masa(g, [[x, y, 40], [x + 40, y - 20, 34], [x - 36, y - 10, 30]], '#5a8f4a', { lw: 3.5, sombra: 8 }); }
      },
      frente() {},
      luz(g) { tenir(g, hp); }
    };
  };

  LUGARES.rio_valle = (o, hp) => {
    const piso = o.piso ?? 1260, monte = o.monte || '#4a7a52', agua = o.agua || '#3c80a8', tierra = o.tierra || '#7c6548';
    return {
      piso,
      dibujar(g, e) {
        const px = e.x || 0, t = e.t || 0, W = C.W, H = C.H;
        cielo(g, hp, e, piso - 640, o);
        colinas(g, piso - 660, 190, 740, mez(monte, hp.lejos, 0.76), px, 0.08, 1.5);
        colinas(g, piso - 520, 140, 520, mez(monte, hp.lejos, 0.52), px, 0.16, 4.7);
        const yv = piso - 420;
        const gv = g.createLinearGradient(0, yv, 0, piso); gv.addColorStop(0, mez(monte, hp.lejos, 0.32)); gv.addColorStop(1, mez('#365f3d', hp.lejos, 0.18));
        g.fillStyle = gv; g.fillRect(0, yv, W, piso - yv + 20);
        repetir(px, 0.28, 130, 120, (x, i) => {
          if (hs(i * 3.1) < 0.3) return;
          const y = piso - 375 - hs(i) * 45, s = 0.5 + hs(i * 2.3) * 0.35;
          g.fillStyle = mez('#523a28', hp.lejos, 0.42); g.fillRect(x - 4 * s, y - 42 * s, 8 * s, 46 * s);
          masa(g, [[x - 26 * s, y - 56 * s, 28 * s], [x + 24 * s, y - 60 * s, 30 * s], [x, y - 88 * s, 34 * s]], mez('#2e653a', hp.lejos, 0.38), { lw: 0, sombra: 7 });
        });
        const ry = x => piso - 235 + Math.sin((x + px * 0.42) * 0.0042) * 58;
        const rw = x => 96 + Math.sin((x + px * 0.42) * 0.0028 + 1.2) * 26;
        g.beginPath();
        for (let x = -40; x <= W + 40; x += 28) { const y = ry(x) - rw(x) * 0.5; x === -40 ? g.moveTo(x, y) : g.lineTo(x, y); }
        for (let x = W + 40; x >= -40; x -= 28) g.lineTo(x, ry(x) + rw(x) * 0.5);
        g.closePath();
        const ga = g.createLinearGradient(0, piso - 340, 0, piso - 90);
        ga.addColorStop(0, mez(agua, hp.cielo[1], 0.34)); ga.addColorStop(1, agua);
        g.fillStyle = ga; g.fill();
        g.save(); g.clip();
        g.lineCap = 'round';
        for (let row = 0; row < 4; row++) {
          g.strokeStyle = `rgba(230,245,252,${0.28 + row * 0.06})`; g.lineWidth = 3 + row * 0.7;
          g.beginPath();
          repetir(px * 0.42 - t * (34 + row * 10), 1, 210, 140, (x, i) => {
            const yy = ry(x) + (row - 1.5) * 22 + hs(i * 2.1 + row) * 8, len = 46 + hs(i * 4.7) * 44;
            g.moveTo(x, yy); g.quadraticCurveTo(x + len * 0.5, yy - 5, x + len, yy + 2);
          });
          g.stroke();
        }
        g.restore();
        g.strokeStyle = mez('#8b7d64', hp.lejos, 0.25); g.lineWidth = 7; g.lineCap = 'round';
        g.beginPath(); for (let x = -40; x <= W + 40; x += 28) { const y = ry(x) - rw(x) * 0.5; x === -40 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
        g.beginPath(); for (let x = -40; x <= W + 40; x += 28) { const y = ry(x) + rw(x) * 0.5; x === -40 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
        const gp = g.createLinearGradient(0, piso - 95, 0, H);
        gp.addColorStop(0, '#5a8849'); gp.addColorStop(0.24, '#47703b'); gp.addColorStop(1, '#2b4528');
        g.fillStyle = gp; g.beginPath(); g.moveTo(-40, piso - 75);
        for (let x = -40; x <= W + 40; x += 40) g.lineTo(x, piso - 78 + Math.sin((x + px * 0.7) * 0.005) * 18);
        g.lineTo(W + 40, H); g.lineTo(-40, H); g.closePath(); g.fill();
        const gt = g.createLinearGradient(0, piso - 20, 0, piso + 145);
        gt.addColorStop(0, tono(tierra, 0.1)); gt.addColorStop(1, tono(tierra, -0.18));
        g.fillStyle = gt; g.fillRect(0, piso - 12, W, 155);
        g.lineCap = 'round';
        repetir(px, 1, 68, 40, (x, i) => {
          const y = piso + 165 + hs(i * 2.9) * (H - piso - 190), k = 0.75 + (y - piso) / 360;
          g.strokeStyle = hs(i * 4.1) < 0.5 ? '#2d4d27' : '#659652'; g.lineWidth = 3.2 * k;
          g.beginPath(); for (const d of [-7, 0, 7]) { g.moveTo(x + d * k, y); g.quadraticCurveTo(x + d * k, y - 12 * k, x + d * 1.6 * k, y - 22 * k); } g.stroke();
        });
      },
      frente() {},
      luz(g) { tenir(g, hp); }
    };
  };

  const nieblaFrente = (g, piso, e, nb) => {
    const W = C.W, t = e.t || 0, px = e.x || 0;
    const gn = g.createLinearGradient(0, piso - 520, 0, piso + 140);
    gn.addColorStop(0, 'rgba(225,235,238,0)');
    gn.addColorStop(0.52, `rgba(225,235,238,${0.55 * nb})`);
    gn.addColorStop(1, 'rgba(225,235,238,0)');
    g.fillStyle = gn; g.fillRect(0, piso - 520, W, 660);
    for (let i = 0; i < 6; i++) {
      const y = piso - 260 + (i % 3) * 115, rw = 440 + hs(i * 4.3) * 320;
      const x = (((hs(i * 7.1) * (W + rw) + t * (16 + i * 4) - px * 0.35) % (W + rw * 1.4)) + (W + rw * 1.4)) % (W + rw * 1.4) - rw * 0.7;
      const gr = g.createRadialGradient(x, y, 20, x, y, rw * 0.5);
      gr.addColorStop(0, `rgba(235,242,244,${0.52 * nb})`);
      gr.addColorStop(1, 'rgba(235,242,244,0)');
      g.save(); g.translate(x, y); g.scale(1, 0.28); g.translate(-x, -y);
      g.fillStyle = gr; g.fillRect(x - rw * 0.5, y - rw * 0.5, rw, rw); g.restore();
    }
  };

  C.lugar = (tipo, receta = {}) => {
    const f = LUGARES[tipo];
    if (!f) throw new Error(`lugar desconocido: "${tipo}". Hay: ${Object.keys(LUGARES).join(', ')}. Si falta, se agrega a mod/fondos.js (ver UTILERIA.md, sección Lugares).`);
    const hp = HORAS[receta.hora || 'dia'];
    if (!hp) throw new Error(`hora desconocida: "${receta.hora}". Hay: ${Object.keys(HORAS).join(', ')}`);
    const L = f(Object.freeze({ ...receta }), hp);
    L.tipo = tipo; L.hora = receta.hora || 'dia'; L.receta = Object.freeze({ ...receta });
    const envolver = n => { const fn = L[n].bind(L); L[n] = (g, e = {}) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); fn(g, e); if (n === 'frente') { const nb = e.niebla ?? receta.niebla ?? 0; if (nb > 0) nieblaFrente(g, L.piso, e, nb); } if (n === 'luz') for (const f of e.focos || []) foco(g, f.x, f.y, f.r || 420, f.color || 'rgba(255,170,90,A)', (f.fuerza ?? 1) * (0.9 + 0.1 * Math.sin((e.t || 0) * 11 + f.x))); g.restore(); }; };
    ['dibujar', 'frente', 'luz'].forEach(envolver);
    return L;
  };
  C.probarLugares = g => { const fallas = []; for (const tp of Object.keys(LUGARES)) for (const h of Object.keys(HORAS)) { try { const L = C.lugar(tp, { hora: h }); const a = JSON.stringify([g.getTransform().toJSON(), g.globalAlpha, g.globalCompositeOperation]); L.dibujar(g, { t: 1.1, x: 333 }); L.frente(g, { t: 1.1, x: 333 }); L.luz(g, { t: 1.1, x: 333 }); if (a !== JSON.stringify([g.getTransform().toJSON(), g.globalAlpha, g.globalCompositeOperation])) fallas.push(`${tp}/${h}: deja el lienzo cambiado`); if (typeof L.piso !== 'number') fallas.push(`${tp}: falta "piso"`); } catch (err) { fallas.push(`${tp}/${h}: ${err.message}`); } } if (fallas.length) throw new Error('lugares con fallas:\n' + fallas.join('\n')); return Object.keys(LUGARES).length; };
})();
