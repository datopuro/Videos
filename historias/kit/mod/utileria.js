/* Utilería del canal de historias: objetos bien terminados, con ocupantes que no se salen y colores fijos por historia.
   Referencias:
   https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/clip : recorte de los ocupantes a la zona interior
     del objeto (por eso los pies no pueden asomar fuera de un bote o un coche).
   https://developer.mozilla.org/docs/Web/API/Canvas_API/Tutorial/Compositing : sombra propia y brillo de cada pieza
     dibujando la misma figura desplazada dentro de su propio recorte.
   https://github.com/luispablovillasenor-afk/shorts-animados-claude (referencias/BIBLIA_DE_ESTILO.md): luz principal
     cálida desde un lado y sombras frías; sombra de contacto bajo cada cosa.
   Convención: origen en el piso, al centro del objeto; "y" negativa hacia arriba (igual que los personajes).
   Capas de cada objeto: atras → ocupantes (recortados) → frente. */
(() => {
  const C = window.C, TAU = Math.PI * 2;
  const rgb = h => h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : (h.match(/[\d.]+/g) || [128, 128, 128]).slice(0, 3).map(Number);
  const aguaSuave = (g, col, L, alto) => { const c = rgb(col).join(','), m = (col.match(/[\d.]+/g) || []), a = col[0] !== '#' && m.length > 3 ? Number(m[3]) : 1; g.save(); g.clip(); g.scale(1, (alto + 30) / L); const gr = g.createRadialGradient(0, 0, L * 0.45, 0, 0, L); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(-L, -L, L * 2, L * 2); g.restore(); };
  const tono = (h, k) => `rgb(${rgb(h).map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join(',')})`;
  const frio = (h, k) => { const [r, g, b] = rgb(h); return `rgb(${Math.round(r * (1 - k))},${Math.round(g * (1 - k * 0.9))},${Math.round(Math.min(255, b * (1 - k * 0.62)))})`; };
  C.tono = tono;
  C.LUZ = C.LUZ || [-0.55, -0.83];

  const forma = (g, camino, color, o = {}) => {
    const s = o.sombra ?? 9, b = o.brillo ?? 5, lw = (o.lw ?? C.LW) * (C.grosor ? C.grosor(g) : 1);
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    camino(g); g.fillStyle = color; g.fill(o.regla || 'nonzero');
    if (s || b) {
      g.save(); camino(g); g.clip(o.regla || 'nonzero');
      if (s) { g.fillStyle = frio(color, 0.24); g.fillRect(-5000, -5000, 10000, 10000); g.save(); g.translate(C.LUZ[0] * s, C.LUZ[1] * s); camino(g); g.fillStyle = color; g.fill(o.regla || 'nonzero'); g.restore(); }
      if (b) { g.save(); g.translate(-C.LUZ[0] * b, -C.LUZ[1] * b); camino(g); g.strokeStyle = tono(color, 0.3); g.lineWidth = b * 0.9; g.stroke(); g.restore(); }
      if (o.dentro) o.dentro(g);
      g.restore();
    }
    if (lw) { camino(g); g.lineWidth = lw; g.strokeStyle = C.LINEA; g.stroke(); }
    g.restore();
  };
  const rr = (x, y, w, h, r) => g => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const poli = pts => g => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
  const elip = (x, y, rx, ry) => g => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); };
  const raya = (g, pts, col, w = 3) => { g.save(); g.beginPath(); pts.forEach((p, i) => (i ? (p.length === 4 ? g.quadraticCurveTo(p[0], p[1], p[2], p[3]) : g.lineTo(p[0], p[1])) : g.moveTo(p[0], p[1]))); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); g.restore(); };
  const contacto = (g, x, w, k = 0.26) => { g.save(); g.translate(x, 2); g.scale(1, 0.13); const gr = g.createRadialGradient(0, 0, w * 0.15, 0, 0, w * 0.56); gr.addColorStop(0, `rgba(18,14,34,${k})`); gr.addColorStop(1, 'rgba(18,14,34,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, w * 0.56, 0, TAU); g.fill(); g.restore(); };
  C.forma = forma; C.caminos = { rr, poli, elip }; C.sombraContacto = contacto;

  const TIPOS = {};

  TIPOS.sillon = o => {
    const n = o.plazas || 1, col = o.color || '#b5523b', cj = o.cojin || tono(col, 0.14), pata = o.pata || '#5a3a26';
    const A = 196, B = 54, W = n * A + B * 2, xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * A);
    return {
      ancho: W, anclas: xs.map(x => ({ x, y: 0, escala: 1 })),
      atras(g) {
        contacto(g, 0, W * 1.1);
        for (const s of [-1, 1]) forma(g, poli([[s * (W / 2 - 34), -40], [s * (W / 2 - 14), -40], [s * (W / 2 - 20), 0], [s * (W / 2 - 30), 0]]), pata, { sombra: 3, brillo: 0 });
        forma(g, rr(-W / 2 + 16, -306, W - 32, 250, 44), col, { sombra: 12 });
        for (const x of xs) forma(g, rr(x - A / 2 + 9, -288, A - 18, 190, 30), cj, { sombra: 8, lw: 3.5, dentro: gg => { for (const [dx, dy] of [[-30, -226], [30, -226], [0, -176]]) { gg.beginPath(); gg.arc(x + dx, dy, 4.5, 0, TAU); gg.fillStyle = frio(cj, 0.3); gg.fill(); } } });
        forma(g, rr(-W / 2 + B - 8, -100, W - B * 2 + 16, 66, 12), tono(col, -0.1), { sombra: 7 });
        for (const x of xs) forma(g, rr(x - A / 2 + 5, -124, A - 10, 40, 16), cj, { sombra: 7, lw: 3.5 });
      },
      frente(g) {
        for (const s of [-1, 1]) {
          const x0 = s > 0 ? W / 2 - B - 6 : -W / 2;
          forma(g, rr(x0, -196, B + 6, 164, 24), col, { sombra: 9 });
          forma(g, rr(x0 - 5, -210, B + 16, 46, 22), tono(col, 0.08), { sombra: 6, lw: 3.5 });
          raya(g, [[x0 + 12, -150], [x0 + 12, -52]], frio(col, 0.3), 2.5);
        }
      }
    };
  };

  TIPOS.silla = o => {
    const col = o.color || '#8a5a3b', cj = o.cojin || '#c9b48a';
    return {
      ancho: 150, anclas: [{ x: 0, y: 0, escala: 1 }],
      atras(g) {
        contacto(g, 0, 190, 0.2);
        for (const s of [-1, 1]) forma(g, rr(s * 52 - 8, -296, 16, 296, 6), tono(col, -0.12), { sombra: 4, brillo: 0 });
        for (const y of [-288, -236]) forma(g, rr(-58, y, 116, 30, 10), col, { sombra: 5 });
        for (const x of [-22, 22]) forma(g, rr(x - 6, -214, 12, 112, 5), col, { sombra: 3, brillo: 0, lw: 3.5 });
        forma(g, rr(-70, -106, 140, 22, 9), col, { sombra: 5 });
        forma(g, rr(-62, -118, 124, 20, 10), cj, { sombra: 4, lw: 3.5 });
      },
      frente(g) { for (const s of [-1, 1]) forma(g, rr(s * 60 - 8, -86, 16, 86, 6), col, { sombra: 4, brillo: 3 }); }
    };
  };

  TIPOS.mesa = o => {
    const col = o.color || '#9a6b45', W = o.ancho || 360, H = o.alto || 150;
    return {
      ancho: W, anclas: [], alto: H,
      atras(g) {
        contacto(g, 0, W * 1.05, 0.22);
        for (const s of [-1, 1]) forma(g, poli([[s * (W / 2 - 46), -H + 20], [s * (W / 2 - 22), -H + 20], [s * (W / 2 - 30), 0], [s * (W / 2 - 44), 0]]), tono(col, -0.14), { sombra: 4, brillo: 0 });
        forma(g, rr(-W / 2 + 26, -H + 22, W - 52, 26, 6), tono(col, -0.2), { sombra: 4, brillo: 0, lw: 3.5 });
        forma(g, rr(-W / 2, -H, W, 26, 10), col, { sombra: 6, dentro: gg => { for (let x = -W / 2 + 40; x < W / 2; x += 74) raya(gg, [[x, -H + 6], [x + 34, -H + 6]], frio(col, 0.22), 2); } });
      },
      frente() {}
    };
  };

  TIPOS.lampara = o => {
    const col = o.color || '#e8c46a', metal = o.metal || '#4a4652', H = o.alto || 380, on = o.encendida !== false;
    return {
      ancho: 150, anclas: [],
      atras(g, e) {
        if (on) { const k = 0.92 + 0.08 * Math.sin((e.t || 0) * 2.1); g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(0, -H + 70, 10, 0, -H + 70, 420); gr.addColorStop(0, `rgba(255,224,150,${0.42 * k})`); gr.addColorStop(1, 'rgba(255,224,150,0)'); g.fillStyle = gr; g.fillRect(-460, -H - 360, 920, 860); g.restore(); }
        contacto(g, 0, 150, 0.22);
        forma(g, rr(-46, -14, 92, 14, 7), metal, { sombra: 3 });
        forma(g, rr(-6, -H + 60, 12, H - 70, 5), metal, { sombra: 3, brillo: 3 });
        forma(g, poli([[-44, -H], [44, -H], [72, -H + 96], [-72, -H + 96]]), col, { sombra: 10, dentro: gg => { if (on) { const gr = gg.createLinearGradient(0, -H, 0, -H + 96); gr.addColorStop(0, 'rgba(255,250,220,0)'); gr.addColorStop(1, 'rgba(255,250,220,0.55)'); gg.fillStyle = gr; gg.fillRect(-80, -H, 160, 96); } } });
      },
      frente() {}
    };
  };

  TIPOS.planta = o => {
    const mac = o.maceta || '#c46a43', hoja = o.color || '#3f8f5a', n = o.hojas || 7, esc = o.tam || 1;
    return {
      ancho: 170, anclas: [],
      atras(g, e) {
        const t = e.t || 0;
        contacto(g, 0, 150, 0.22);
        for (let i = 0; i < n; i++) {
          const u = n === 1 ? 0.5 : i / (n - 1), a = (-62 + 124 * u) * Math.PI / 180 + Math.sin(t * 1.3 + i * 1.7) * 0.035, L = (150 + 60 * Math.sin(u * Math.PI)) * esc, w = 30 * esc;
          g.save(); g.translate(0, -104); g.rotate(a);
          forma(g, gg => { gg.beginPath(); gg.moveTo(0, 0); gg.bezierCurveTo(-w, -L * 0.35, -w * 0.9, -L * 0.8, 0, -L); gg.bezierCurveTo(w * 0.9, -L * 0.8, w, -L * 0.35, 0, 0); gg.closePath(); }, i % 2 ? hoja : tono(hoja, 0.12), { sombra: 6, brillo: 0, lw: 3.5, dentro: gg => raya(gg, [[0, -6], [0, -L * 0.9]], frio(hoja, 0.3), 2.2) });
          g.restore();
        }
        forma(g, poli([[-52, -100], [52, -100], [40, 0], [-40, 0]]), mac, { sombra: 8 });
        forma(g, rr(-60, -116, 120, 24, 8), tono(mac, 0.1), { sombra: 5, lw: 3.5 });
      },
      frente() {}
    };
  };

  TIPOS.bote = o => {
    const col = o.color || '#a8693c', borde = o.borde || tono(col, 0.22), L = o.largo || 640, n = o.plazas || 2, agua = o.agua;
    const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * Math.min(190, (L - 260) / Math.max(1, n - 1 || 1)));
    const yb = x => -150 - 15 * (x + L / 2) / L;
    const casco = g => { g.beginPath(); g.moveTo(-L / 2, yb(-L / 2)); g.lineTo(L / 2 + 34, yb(L / 2 + 34)); g.quadraticCurveTo(L / 2 - 6, 34, L / 2 - 140, 38); g.lineTo(-L / 2 + 70, 38); g.quadraticCurveTo(-L / 2 - 4, 26, -L / 2, yb(-L / 2)); g.closePath(); };
    return {
      ancho: L, anclas: xs.map(x => ({ x, y: yb(x) + 118, escala: 1 })),
      interior(g) { g.beginPath(); g.moveTo(-L, yb(-L) - 4); g.lineTo(L, yb(L) - 4); g.lineTo(L, -3000); g.lineTo(-L, -3000); g.closePath(); },
      atras(g) {
        forma(g, poli([[-L / 2 + 6, yb(-L / 2)], [L / 2 + 20, yb(L / 2 + 20)], [L / 2 - 26, yb(L / 2) - 26], [-L / 2 + 34, yb(-L / 2) - 22]]), frio(col, 0.42), { sombra: 0, brillo: 0 });
      },
      frente(g, e) {
        const t = e.t || 0;
        forma(g, casco, col, { sombra: 14, dentro: gg => { for (const k of [0.34, 0.66]) raya(gg, [[-L / 2 + 6, yb(-L / 2) + 190 * k], [0, yb(0) + 204 * k, L / 2 + 20 - 60 * k, yb(L / 2) + 150 * k]], frio(col, 0.3), 2.6); for (const x of [-L / 2 + 150, L / 2 - 190]) for (const k of [0.17, 0.5]) { gg.beginPath(); gg.arc(x, yb(x) + 196 * k, 3.2, 0, TAU); gg.fillStyle = frio(col, 0.42); gg.fill(); } } });
        forma(g, poli([[-L / 2 - 10, yb(-L / 2) - 10], [L / 2 + 42, yb(L / 2 + 42) - 10], [L / 2 + 40, yb(L / 2 + 40) + 8], [-L / 2 - 8, yb(-L / 2) + 8]]), borde, { sombra: 4, brillo: 3, lw: 4 });
        if (o.remo !== false) { g.save(); g.translate(40, yb(40) - 2); g.rotate(0.5 + Math.sin(t * 1.6) * 0.05); forma(g, rr(-6, -90, 12, 250, 5), '#c9a26b', { sombra: 3, brillo: 0, lw: 3.5 }); forma(g, rr(-17, 150, 34, 82, 12), '#c9a26b', { sombra: 4, lw: 3.5 }); g.restore(); forma(g, elip(40, yb(40) - 2, 9, 9), '#55505c', { sombra: 0, brillo: 0, lw: 3 }); }
        if (agua) {
          g.save(); g.beginPath(); g.moveTo(-L, 60);
          for (let x = -L; x <= L; x += 20) g.lineTo(x, -6 + Math.sin(x * 0.021 + t * 2.2) * 6 + Math.sin(x * 0.047 - t * 1.4) * 3);
          g.lineTo(L, 60); g.closePath(); aguaSuave(g, agua, L, 60);
          g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3; g.lineCap = 'round';
          for (const s of [-1, 1]) { g.beginPath(); for (let k = 0; k < 3; k++) { const x0 = s * (L / 2 - 30 + k * 46), w = 30 - k * 6, y = 4 + k * 9 + Math.sin(t * 2 + k) * 2; g.moveTo(x0 - w, y); g.quadraticCurveTo(x0, y - 7, x0 + w, y); } g.stroke(); }
          g.restore();
        }
      }
    };
  };

  TIPOS.coche = o => {
    const col = o.color || '#d0453a', llanta = '#2b2930', rin = '#c9ced6', vidrio = '#2f3b52';
    const V1 = [[-150, -160], [-116, -236], [-22, -236], [-22, -160]], V2 = [[-4, -160], [-4, -236], [80, -236], [140, -160]];
    const cuerpo = g => { g.beginPath(); g.moveTo(-282, -70); g.quadraticCurveTo(-292, -150, -230, -158); g.lineTo(-176, -160); g.lineTo(-132, -250); g.quadraticCurveTo(-126, -260, -112, -260); g.lineTo(84, -260); g.quadraticCurveTo(98, -260, 108, -250); g.lineTo(168, -164); g.quadraticCurveTo(268, -152, 286, -110); g.lineTo(290, -70); g.quadraticCurveTo(290, -52, 270, -52); g.lineTo(-268, -52); g.quadraticCurveTo(-282, -52, -282, -70); g.closePath(); };
    const rueda = (g, x, giro) => {
      forma(g, elip(x, -48, 48, 48), llanta, { sombra: 6, brillo: 0 });
      forma(g, elip(x, -48, 27, 27), rin, { sombra: 4, lw: 3.5 });
      g.save(); g.translate(x, -48); g.rotate(giro); for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); raya(g, [[0, 6], [0, 23]], '#8a909c', 4.5); } g.restore();
      forma(g, elip(x, -48, 7, 7), '#55505c', { sombra: 0, brillo: 0, lw: 3 });
    };
    return {
      ancho: 580, anclas: [{ x: 58, y: -42, escala: 0.5 }, { x: -86, y: -42, escala: 0.5 }],
      interior(g) { g.beginPath(); for (const V of [V1, V2]) { V.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); } },
      atras(g) {
        contacto(g, 0, 640, 0.3);
        forma(g, cuerpo, col, { sombra: 14, brillo: 6, dentro: gg => { raya(gg, [[-12, -160], [-12, -60]], frio(col, 0.34), 2.6); raya(gg, [[-270, -112], [280, -112]], frio(col, 0.2), 2.2); } });
        for (const V of [V1, V2]) forma(g, poli(V), vidrio, { sombra: 0, brillo: 0, lw: 4 });
      },
      frente(g, e) {
        const giro = e.giro ?? 0;
        g.save(); this.interior(g); g.clip(); g.fillStyle = 'rgba(190,220,255,0.16)'; g.fillRect(-300, -300, 600, 300); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 12; g.lineCap = 'round'; for (const x of [-100, 40]) { g.beginPath(); g.moveTo(x, -150); g.lineTo(x + 44, -246); g.stroke(); } g.restore();
        for (const V of [V1, V2]) { poli(V)(g); g.lineWidth = 4; g.strokeStyle = C.LINEA; g.lineJoin = 'round'; g.stroke(); }
        forma(g, rr(-70, -142, 34, 9, 4), tono(col, -0.3), { sombra: 0, brillo: 0, lw: 2.5 }); forma(g, rr(66, -142, 34, 9, 4), tono(col, -0.3), { sombra: 0, brillo: 0, lw: 2.5 });
        forma(g, rr(254, -132, 30, 22, 8), '#ffe9a6', { sombra: 3, brillo: 0, lw: 3.5 }); forma(g, rr(-286, -138, 18, 26, 6), '#e2574c', { sombra: 3, brillo: 0, lw: 3.5 });
        forma(g, rr(-292, -76, 586, 20, 9), '#8f96a3', { sombra: 4, brillo: 3, lw: 3.5 });
        for (const x of [-172, 176]) { g.save(); g.beginPath(); g.arc(x, -48, 60, Math.PI, 0); g.closePath(); g.fillStyle = frio(col, 0.5); g.fill(); g.restore(); rueda(g, x, giro); }
      }
    };
  };


  const masa = (g, circs, color, o = {}) => {
    const lw = o.lw ?? C.LW, cam = gg => { gg.beginPath(); for (const [x, y, r] of circs) { gg.moveTo(x + r, y); gg.arc(x, y, r, 0, TAU); } };
    g.save(); g.lineJoin = 'round';
    if (lw) { cam(g); g.lineWidth = lw * 2; g.strokeStyle = C.LINEA; g.stroke(); }
    forma(g, cam, color, { sombra: o.sombra ?? 14, brillo: 0, lw: 0, dentro: o.dentro });
    g.restore();
  };
  C.masa = masa;

  TIPOS.banca = o => {
    const n = o.plazas || 3, col = o.color || '#a9743f', metal = o.metal || '#3d3b45', A = 196, W = n * A + 40;
    const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * A);
    return {
      ancho: W, anclas: xs.map(x => ({ x, y: 0, escala: 1 })),
      atras(g) {
        contacto(g, 0, W * 1.05, 0.22);
        for (const s of [-1, 1]) { forma(g, rr(s * (W / 2 - 34) - 7, -262, 14, 262, 5), metal, { sombra: 3, brillo: 0 }); forma(g, poli([[s * (W / 2 - 34) - 8, -92], [s * (W / 2 - 34) + 8, -92], [s * (W / 2 - 16) + 8, 0], [s * (W / 2 - 16) - 8, 0]]), metal, { sombra: 3, brillo: 0 }); }
        for (const y of [-268, -224, -180]) forma(g, rr(-W / 2, y, W, 32, 8), col, { sombra: 5, dentro: gg => raya(gg, [[-W / 2 + 30, y + 10], [W / 2 - 60, y + 10]], frio(col, 0.2), 2) });
        forma(g, rr(-W / 2 - 6, -112, W + 12, 24, 9), col, { sombra: 6 });
        forma(g, rr(-W / 2 + 4, -90, W - 8, 12, 5), tono(col, -0.22), { sombra: 0, brillo: 0, lw: 3 });
      },
      frente(g) { for (const s of [-1, 1]) { const x = s * (W / 2 - 6); forma(g, rr(x - 9, -188, 18, 84, 8), metal, { sombra: 3, brillo: 3 }); forma(g, rr(x - 16, -200, 32, 20, 9), tono(col, -0.08), { sombra: 3, lw: 3.5 }); } }
    };
  };

  TIPOS.escritorio = o => {
    const col = o.color || '#7a4f33', W = o.ancho || 460, H = 178, silla = o.silla || '#3d3b45';
    return {
      ancho: W, anclas: [{ x: -40, y: 0, escala: 1 }],
      interior(g) { g.beginPath(); g.rect(-2000, -3000, 4000, 3000 - H); },
      atras(g) { contacto(g, 0, W * 1.1); forma(g, rr(-40 - 62, -300, 124, 200, 22), silla, { sombra: 8 }); },
      frente(g) {
        forma(g, rr(-W / 2 + 12, -H + 18, W - 24, H - 18, 8), tono(col, -0.12), { sombra: 10 });
        const cx = W / 2 - 150;
        for (const y of [-H + 34, -H + 84]) { forma(g, rr(cx, y, 124, 40, 6), col, { sombra: 4, lw: 3.5 }); forma(g, rr(cx + 44, y + 15, 36, 9, 4), '#d7c08a', { sombra: 0, brillo: 0, lw: 2.5 }); }
        raya(g, [[-W / 2 + 40, -H + 40], [cx - 30, -H + 40]], frio(col, 0.3), 2.5);
        forma(g, rr(-W / 2, -H, W, 24, 9), col, { sombra: 5 });
      }
    };
  };

  TIPOS.cama = o => {
    const col = o.color || '#5f7fa8', madera = o.madera || '#7a4f33', W = 640, MT = -118;
    return {
      ancho: W, anclas: [{ x: -W / 2 + 96 + 360, y: MT - 44, escala: 1, rot: -90 }],
      interior(g) { g.beginPath(); g.rect(-W / 2, -1000, 262, 1000 + MT + 4); },
      atras(g) {
        contacto(g, 0, W * 1.08);
        forma(g, rr(-W / 2 - 14, -330, 34, 330, 10), madera, { sombra: 5 });
        forma(g, rr(W / 2 - 18, -190, 30, 190, 10), madera, { sombra: 5 });
        forma(g, rr(-W / 2 + 8, -62, W - 16, 30, 6), tono(madera, -0.1), { sombra: 4, lw: 4 });
        forma(g, rr(-W / 2 + 12, MT, W - 24, 62, 14), '#efe9dc', { sombra: 8 });
        forma(g, rr(-W / 2 + 26, MT - 44, 190, 58, 26), '#ffffff', { sombra: 8, lw: 4 });
      },
      frente(g) {
        forma(g, gg => { gg.beginPath(); gg.moveTo(-W / 2 + 232, MT + 6); gg.bezierCurveTo(-W / 2 + 250, MT - 78, -W / 2 + 420, MT - 96, W / 2 - 150, MT - 70); gg.bezierCurveTo(W / 2 - 60, MT - 60, W / 2 - 18, MT - 30, W / 2 - 14, MT + 30); gg.lineTo(W / 2 - 14, MT + 62); gg.lineTo(-W / 2 + 232, MT + 62); gg.closePath(); }, col, { sombra: 12, dentro: gg => { raya(gg, [[-W / 2 + 300, MT - 50], [-W / 2 + 320, MT + 20, -W / 2 + 300, MT + 60]], frio(col, 0.3), 2.6); raya(gg, [[60, MT - 76], [90, MT, 70, MT + 60]], frio(col, 0.3), 2.6); } });
        forma(g, rr(-W / 2 + 222, MT - 18, 40, 84, 14), tono(col, 0.26), { sombra: 4, lw: 3.5 });
      }
    };
  };

  TIPOS.asiento_avion = o => {
    const n = o.plazas || 1, col = o.color || '#3e5179', A = 210, W = n * A, xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * A);
    return {
      ancho: W, anclas: xs.map(x => ({ x, y: 0, escala: 1 })),
      atras(g) {
        contacto(g, 0, W * 1.1, 0.2);
        forma(g, rr(-W / 2 + 14, -40, W - 28, 22, 6), '#6d7480', { sombra: 3 });
        for (const x of xs) {
          forma(g, rr(x - 88, -408, 176, 330, 40), col, { sombra: 11 });
          forma(g, rr(x - 62, -400, 124, 70, 22), '#f0ece2', { sombra: 5, lw: 3.5 });
          raya(g, [[x - 40, -250], [x, -240, x + 40, -250]], frio(col, 0.3), 2.5);
          forma(g, rr(x - 86, -116, 172, 52, 18), tono(col, 0.1), { sombra: 7 });
          forma(g, rr(x - 74, -66, 148, 28, 8), tono(col, -0.14), { sombra: 3, lw: 3.5 });
        }
      },
      frente(g, e) {
        for (let i = 0; i <= n; i++) { const x = -W / 2 + i * A; forma(g, rr(x - 13, -196, 26, 132, 11), '#aab1bd', { sombra: 4, brillo: 3 }); forma(g, rr(x - 17, -208, 34, 24, 10), '#8d95a3', { sombra: 3, lw: 3.5 }); }
        if (e.cinturon) for (const x of xs) { forma(g, rr(x - 62, -122, 124, 14, 5), '#2f3138', { sombra: 0, brillo: 0, lw: 3 }); forma(g, rr(x - 15, -128, 30, 26, 6), '#c9ced6', { sombra: 3, lw: 3 }); }
      }
    };
  };

  TIPOS.puerta = o => {
    const col = o.color || '#8a5a3b', marco = o.marco || '#efe6d4', fondo = o.fondo || '#1c1a26';
    return {
      ancho: 260, anclas: [{ x: 14, y: 0, escala: 1 }],
      interior(g) { g.beginPath(); g.rect(-104, -456, 208, 456); },
      atras(g) { forma(g, rr(-128, -480, 256, 480, 6), marco, { sombra: 6 }); forma(g, rr(-104, -456, 208, 456, 2), fondo, { sombra: 0, brillo: 0, lw: 4 }); },
      frente(g, e) {
        const u = C.clamp(e.abierta ?? 0), w = 208 * (1 - 0.82 * u);
        g.save(); g.translate(-104, 0);
        forma(g, rr(0, -456, w, 456, 3), u > 0.02 ? tono(col, -0.12 * u) : col, { sombra: 8, dentro: gg => { for (const [y, h] of [[-430, 150], [-262, 110], [-134, 110]]) { rr(w * 0.14, y, w * 0.72, h, 5)(gg); gg.lineWidth = 3; gg.strokeStyle = frio(col, 0.34); gg.stroke(); } } });
        forma(g, elip(w * 0.86, -214, 9 * (1 - 0.6 * u) + 2, 10), '#e2c170', { sombra: 3, lw: 3 });
        g.restore();
        forma(g, rr(-136, -8, 272, 10, 3), tono(marco, -0.2), { sombra: 0, brillo: 0, lw: 3 });
      }
    };
  };

  TIPOS.ventana = o => {
    const W = o.ancho || 340, H = o.alto || 380, marco = o.marco || '#f4f1e6', cort = o.cortina, ext = o.exterior || 'dia';
    const cielo = { dia: ['#8fc4e8', '#dff0f7'], tarde: ['#f6a65b', '#fbe3b4'], noche: ['#141a36', '#33406b'], lluvia: ['#5f6b80', '#9aa5b5'] }[ext];
    return {
      ancho: W + 80, anclas: [],
      atras(g, e) {
        const t = e.t || 0;
        forma(g, rr(-W / 2, -H, W, H, 4), cielo[1], { sombra: 0, brillo: 0, lw: 0, dentro: gg => {
          const gr = gg.createLinearGradient(0, -H, 0, 0); gr.addColorStop(0, cielo[0]); gr.addColorStop(1, cielo[1]); gg.fillStyle = gr; gg.fillRect(-W / 2, -H, W, H);
          if (ext === 'noche') { gg.fillStyle = '#f5f1d8'; gg.beginPath(); gg.arc(W * 0.22, -H * 0.72, 30, 0, TAU); gg.fill(); for (let i = 0; i < 14; i++) { gg.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 2.1); gg.fillRect(-W / 2 + ((i * 97) % W), -H + ((i * 61) % (H * 0.7)), 4, 4); } gg.globalAlpha = 1; }
          if (ext === 'dia' || ext === 'tarde') masa(gg, [[-W * 0.18 + Math.sin(t * 0.2) * 8, -H * 0.62, 34], [-W * 0.05, -H * 0.66, 44], [W * 0.1, -H * 0.6, 32]], '#ffffff', { lw: 0, sombra: 8 });
          if (ext === 'lluvia') { gg.strokeStyle = 'rgba(230,238,248,0.6)'; gg.lineWidth = 2.5; gg.lineCap = 'round'; gg.beginPath(); for (let i = 0; i < 26; i++) { const x = -W / 2 + ((i * 83) % W), y = -H + ((i * 131 + t * 620) % H); gg.moveTo(x, y); gg.lineTo(x - 5, y + 26); } gg.stroke(); }
        } });
      },
      frente(g, e) {
        const t = e.t || 0;
        g.save(); g.lineJoin = 'round'; g.strokeStyle = C.LINEA; g.lineWidth = 22; g.strokeRect(-W / 2, -H, W, H); g.strokeStyle = marco; g.lineWidth = 14; g.strokeRect(-W / 2, -H, W, H);
        g.strokeStyle = C.LINEA; g.lineWidth = 14; g.beginPath(); g.moveTo(0, -H); g.lineTo(0, 0); g.moveTo(-W / 2, -H / 2); g.lineTo(W / 2, -H / 2); g.stroke(); g.strokeStyle = marco; g.lineWidth = 7; g.stroke(); g.restore();
        forma(g, rr(-W / 2 - 26, 4, W + 52, 22, 6), marco, { sombra: 5 });
        if (cort) for (const s of [-1, 1]) {
          const sw = Math.sin(t * 1.1 + s) * 6;
          forma(g, gg => { gg.beginPath(); gg.moveTo(s * (W / 2 + 30), -H - 26); gg.lineTo(s * (W * 0.12), -H - 26); gg.quadraticCurveTo(s * (W * 0.2) + sw, -H * 0.5, s * (W * 0.34) + sw, 20); gg.lineTo(s * (W / 2 + 30), 20); gg.closePath(); }, cort, { sombra: 10, dentro: gg => { for (const k of [0.3, 0.42]) raya(gg, [[s * (W * k + 20), -H - 10], [s * (W * k + 30) + sw, -H * 0.4, s * (W * k + 24) + sw, 14]], frio(cort, 0.28), 2.6); } });
        }
        if (cort) forma(g, rr(-W / 2 - 44, -H - 40, W + 88, 16, 7), '#6b4a34', { sombra: 3, lw: 3.5 });
      }
    };
  };

  TIPOS.tienda = o => {
    const col = o.color || '#c9803f', W = 680, H = 440;
    const hueco = g => { g.moveTo(-132, 0); g.bezierCurveTo(-132, -230, -70, -330, 0, -356); g.bezierCurveTo(70, -330, 132, -230, 132, 0); g.closePath(); };
    return {
      ancho: W, anclas: [{ x: 0, y: 0, escala: 0.84 }], reglaInterior: 'nonzero',
      interior(g) { g.beginPath(); hueco(g); },
      atras(g) { contacto(g, 0, W * 1.05); g.beginPath(); hueco(g); g.fillStyle = '#231b22'; g.fill(); },
      frente(g) {
        for (const s of [-1, 1]) { raya(g, [[s * 120, -330], [s * (W / 2 + 70), 0]], C.LINEA, 4); forma(g, rr(s * (W / 2 + 70) - 6, -26, 12, 30, 4), '#7a5a3c', { sombra: 0, brillo: 0, lw: 3 }); }
        forma(g, gg => { gg.beginPath(); gg.moveTo(0, -H); gg.lineTo(W / 2, 0); gg.lineTo(-W / 2, 0); gg.closePath(); hueco(gg); }, col, { regla: 'evenodd', sombra: 16, brillo: 0, dentro: gg => { raya(gg, [[0, -H], [0, -356]], frio(col, 0.34), 3); for (const s of [-1, 1]) raya(gg, [[s * 60, -H + 110], [s * (W / 2 - 60), -6]], frio(col, 0.2), 2.4); } });
        for (const s of [-1, 1]) forma(g, gg => { gg.beginPath(); gg.moveTo(s * 4, -350); gg.bezierCurveTo(s * 70, -326, s * 132, -230, s * 132, 0); gg.lineTo(s * 176, 0); gg.bezierCurveTo(s * 160, -150, s * 90, -300, s * 4, -350); gg.closePath(); }, tono(col, 0.16), { sombra: 6, lw: 4 });
      }
    };
  };

  TIPOS.fogata = o => {
    const esc = o.tam || 1;
    return {
      ancho: 260 * esc, anclas: [],
      atras(g, e) {
        const t = e.t || 0, k = 0.86 + 0.14 * Math.sin(t * 5.1) * Math.sin(t * 3.3);
        g.save(); g.scale(esc, esc);
        g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(0, -70, 10, 0, -70, 420); gr.addColorStop(0, `rgba(255,170,70,${0.4 * k})`); gr.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = gr; g.fillRect(-440, -500, 880, 620); g.restore();
        contacto(g, 0, 300, 0.3);
        for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI, x = Math.cos(a) * 118, y = -8 + Math.sin(a) * -10 + (i % 2) * 6; forma(g, elip(x, y - 12, 24 + (i % 3) * 4, 17), i % 2 ? '#8d8a92' : '#a19da6', { sombra: 5, lw: 4 }); }
        for (const [a, c] of [[-0.42, '#6b4429'], [0.42, '#7a4f33']]) { g.save(); g.translate(0, -26); g.rotate(a); forma(g, rr(-96, -14, 192, 28, 12), c, { sombra: 4 }); forma(g, elip(96, 0, 9, 14), '#d8b98a', { sombra: 0, brillo: 0, lw: 3 }); g.restore(); }
        const llama = (w, h, col, f) => { const s1 = Math.sin(t * 4.3 + f) * 0.5 + Math.sin(t * 2.9 + f * 2) * 0.5, s2 = Math.sin(t * 3.7 + f * 1.3); g.beginPath(); g.moveTo(-w, -34); g.bezierCurveTo(-w * 1.2, -34 - h * 0.45, -w * 0.3 + s2 * 8, -34 - h * 0.6, s1 * 16, -34 - h * (1 + 0.07 * s2)); g.bezierCurveTo(w * 0.3 + s2 * 8, -34 - h * 0.6, w * 1.2, -34 - h * 0.45, w, -34); g.closePath(); g.fillStyle = col; g.fill(); };
        g.lineJoin = 'round'; llama(70, 210, '#f2622e', 0); g.lineWidth = C.LW; g.strokeStyle = C.LINEA; g.stroke(); llama(48, 150, '#f9a03a', 1.7); llama(26, 96, '#ffe08a', 3.1);
        for (let i = 0; i < 6; i++) { const ph = (t * 0.5 + i * 0.37) % 1; g.globalAlpha = 1 - ph; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(Math.sin(i * 2.4 + ph * 4) * 46, -200 - ph * 190, 4.5 * (1 - ph * 0.5), 0, TAU); g.fill(); } g.globalAlpha = 1;
        g.restore();
      },
      frente() {}
    };
  };

  TIPOS.velero = o => {
    const col = o.color || '#3a3340', franja = o.franja || '#b5523b', vela = o.vela || '#f1ead8', L = 980, agua = o.agua, DK = -150;
    const casco = g => { g.beginPath(); g.moveTo(-L / 2, DK - 26); g.lineTo(L / 2 + 70, DK - 40); g.quadraticCurveTo(L / 2 - 10, 10, L / 2 - 170, 44); g.lineTo(-L / 2 + 90, 44); g.quadraticCurveTo(-L / 2 - 20, 10, -L / 2, DK - 26); g.closePath(); };
    return {
      ancho: L, anclas: [{ x: -230, y: DK + 6, escala: 0.8 }, { x: 40, y: DK + 6, escala: 0.8 }, { x: 250, y: DK + 6, escala: 0.8 }],
      interior(g) { g.beginPath(); g.rect(-L, -3000, L * 2, 3000 + DK - 40); },
      atras(g, e) {
        const t = e.t || 0, inf = 1 + Math.sin(t * 1.2) * 0.04;
        for (const [x, h] of [[-150, 760], [190, 640]]) {
          forma(g, rr(x - 9, DK - h, 18, h, 6), '#6b4a34', { sombra: 4, brillo: 3 });
          forma(g, gg => { gg.beginPath(); gg.moveTo(x + 16, DK - h + 30); gg.quadraticCurveTo(x + 220 * inf, DK - h * 0.5, x + 250, DK - 96); gg.lineTo(x + 16, DK - 96); gg.closePath(); }, vela, { sombra: 16, dentro: gg => { for (const k of [0.3, 0.55, 0.8]) raya(gg, [[x + 16, DK - 96 - (h - 126) * k], [x + 240 * k + 20, DK - 96 - (h - 126) * k * 0.9]], frio(vela, 0.16), 2.4); } });
          forma(g, gg => { gg.beginPath(); gg.moveTo(x - 16, DK - h + 80); gg.quadraticCurveTo(x - 150 * inf, DK - h * 0.45, x - 190, DK - 110); gg.lineTo(x - 16, DK - 110); gg.closePath(); }, tono(vela, -0.06), { sombra: 12 });
        }
        const on = Math.sin(t * 3.1) * 6; forma(g, poli([[-141, DK - 760], [-70, DK - 748 + on], [-141, DK - 722]]), franja, { sombra: 4, lw: 3.5 });
        forma(g, rr(-40, DK - 96, 170, 70, 10), '#8a5a3b', { sombra: 8 }); for (const x of [-10, 50]) forma(g, rr(x, DK - 78, 34, 30, 6), '#dbe9f2', { sombra: 0, brillo: 0, lw: 3.5 });
      },
      frente(g, e) {
        const t = e.t || 0;
        forma(g, casco, col, { sombra: 18, dentro: gg => { gg.fillStyle = franja; gg.beginPath(); gg.moveTo(-L, 8); gg.lineTo(L, -4); gg.lineTo(L, 80); gg.lineTo(-L, 80); gg.fill(); raya(gg, [[-L / 2, DK + 26], [L / 2 + 60, DK + 10]], tono(col, 0.25), 3); for (let x = -L / 2 + 150; x < L / 2 - 120; x += 150) { gg.beginPath(); gg.arc(x, DK + 74, 13, 0, TAU); gg.fillStyle = '#dbe9f2'; gg.fill(); gg.lineWidth = 3.5; gg.strokeStyle = C.LINEA; gg.stroke(); } } });
        forma(g, poli([[-L / 2 - 8, DK - 44], [L / 2 + 78, DK - 58], [L / 2 + 76, DK - 38], [-L / 2 - 6, DK - 24]]), '#8a5a3b', { sombra: 4, brillo: 3, lw: 4 });
        if (agua) { g.save(); g.beginPath(); g.moveTo(-L, 80); for (let x = -L; x <= L; x += 24) g.lineTo(x, 6 + Math.sin(x * 0.017 + t * 2) * 7 + Math.sin(x * 0.041 - t * 1.3) * 3); g.lineTo(L, 80); g.closePath(); aguaSuave(g, agua, L, 80); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 4; k++) { const x0 = L / 2 - 60 + k * 54, y = 16 + k * 8; g.moveTo(x0 - 30, y); g.quadraticCurveTo(x0, y - 9, x0 + 30, y); } g.stroke(); g.restore(); }
      }
    };
  };

  TIPOS.avion = o => {
    const col = o.color || '#f4f5f7', franja = o.franja || '#2f5bd3', L = 920;
    const fus = g => { g.beginPath(); g.moveTo(-L / 2 + 40, -70); g.quadraticCurveTo(-L / 2 + 120, -84, -L / 2 + 250, -86); g.lineTo(L / 2 - 170, -86); g.quadraticCurveTo(L / 2 - 20, -84, L / 2, -8); g.quadraticCurveTo(L / 2 - 30, 52, L / 2 - 180, 58); g.lineTo(-L / 2 + 240, 58); g.quadraticCurveTo(-L / 2 + 90, 40, -L / 2 + 40, -70); g.closePath(); };
    return {
      ancho: L, anclas: [],
      atras(g) {
        forma(g, poli([[-L / 2 + 30, -74], [-L / 2 - 30, -250], [-L / 2 + 70, -250], [-L / 2 + 230, -86]]), col, { sombra: 10, dentro: gg => { gg.fillStyle = franja; gg.beginPath(); gg.moveTo(-L / 2 - 30, -250); gg.lineTo(-L / 2 + 70, -250); gg.lineTo(-L / 2 + 118, -198); gg.lineTo(-L / 2 - 12, -198); gg.fill(); } });
        forma(g, poli([[-L / 2 + 60, -30], [-L / 2 - 60, -62], [-L / 2 - 40, -34], [-L / 2 + 150, 0]]), tono(col, -0.12), { sombra: 5, lw: 4 });
        forma(g, poli([[30, -60], [150, -230], [210, -230], [170, -60]]), tono(col, -0.16), { sombra: 6, lw: 4 });
      },
      frente(g) {
        forma(g, fus, col, { sombra: 20, dentro: gg => { gg.fillStyle = franja; gg.fillRect(-L, -4, L * 2, 16); gg.fillStyle = frio(col, 0.16); gg.fillRect(-L, 34, L * 2, 60); } });
        for (let x = -L / 2 + 250; x < L / 2 - 210; x += 46) forma(g, rr(x, -52, 22, 28, 8), '#2f3b52', { sombra: 0, brillo: 0, lw: 3 });
        forma(g, poli([[L / 2 - 150, -62], [L / 2 - 96, -62], [L / 2 - 56, -28], [L / 2 - 150, -28]]), '#2f3b52', { sombra: 0, brillo: 0, lw: 3.5 });
        forma(g, poli([[-60, 6], [120, 6], [-110, 150], [-190, 150]]), tono(col, -0.06), { sombra: 9 });
        forma(g, rr(-64, 70, 150, 54, 26), tono(col, -0.14), { sombra: 7 }); forma(g, elip(84, 97, 10, 22), '#2b2930', { sombra: 0, brillo: 0, lw: 3 });
      }
    };
  };

  TIPOS.arbol = o => {
    const tipo = o.clase || 'hoja', col = o.color || (tipo === 'pino' ? '#2f6b4a' : '#4f9a57'), tronco = o.tronco || (tipo === 'abedul' ? '#eee9df' : '#7a5236'), H = o.alto || 780;
    return {
      ancho: 380, anclas: [],
      atras(g, e) {
        const t = e.t || 0, sw = Math.sin(t * 0.9 + (o.semilla || 0)) * 5;
        contacto(g, 0, 300, 0.26);
        forma(g, poli([[-26, 0], [26, 0], [16, -H * 0.62], [-16, -H * 0.62]]), tronco, { sombra: 7, dentro: gg => { if (tipo === 'abedul') for (let i = 0; i < 9; i++) raya(gg, [[-20 + (i % 3) * 12, -40 - i * H * 0.062], [4 + (i % 3) * 8, -40 - i * H * 0.062]], '#3b3640', 5); else for (const x of [-8, 9]) raya(gg, [[x, -20], [x * 0.7, -H * 0.5]], frio(tronco, 0.3), 2.6); } });
        if (tipo === 'pino') { for (let i = 0; i < 4; i++) { const y = -H * 0.26 - i * H * 0.17, w = 190 - i * 34; forma(g, poli([[sw * (i + 1) * 0.3, y - H * 0.3], [w, y], [-w, y]]), i % 2 ? col : tono(col, 0.08), { sombra: 12, brillo: 0 }); } }
        else {
          const cy = -H * 0.72, R = H * 0.2;
          masa(g, [[-R * 0.95 + sw, cy + R * 0.25, R * 0.72], [R * 0.95 + sw, cy + R * 0.2, R * 0.74], [sw * 1.4, cy - R * 0.55, R * 0.92], [-R * 0.5 + sw, cy - R * 0.15, R * 0.8], [R * 0.5 + sw, cy - R * 0.2, R * 0.82], [sw, cy + R * 0.45, R * 0.7]], col, { sombra: 22, dentro: gg => { gg.strokeStyle = tono(col, 0.26); gg.lineWidth = 5; gg.lineCap = 'round'; for (const [x, y] of [[-R * 0.7, cy - R * 0.5], [-R * 0.1, cy - R * 0.95], [R * 0.5, cy - R * 0.55], [-R * 1.1, cy + R * 0.1]]) { gg.beginPath(); gg.arc(x + sw, y, R * 0.3, Math.PI * 1.05, Math.PI * 1.55); gg.stroke(); } } });
        }
      },
      frente() {}
    };
  };

  TIPOS.roca = o => {
    const col = o.color || '#8d8a92', W = o.ancho || 260, k = W / 260;
    return {
      ancho: W, anclas: [],
      atras(g) {
        contacto(g, 0, W * 1.1, 0.24);
        g.save(); g.scale(k, k);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-126, 0); gg.quadraticCurveTo(-140, -70, -84, -112); gg.quadraticCurveTo(-30, -160, 36, -138); gg.quadraticCurveTo(110, -120, 128, -52); gg.quadraticCurveTo(136, -10, 120, 0); gg.closePath(); }, col, { sombra: 16, dentro: gg => { raya(gg, [[-70, -100], [-30, -60, -44, -8]], frio(col, 0.26), 2.6); raya(gg, [[40, -128], [66, -80, 50, -40]], frio(col, 0.2), 2.4); if (o.musgo) { gg.fillStyle = o.musgo; gg.beginPath(); gg.ellipse(-20, -142, 84, 26, -0.08, 0, TAU); gg.fill(); } } });
        g.restore();
      },
      frente() {}
    };
  };

  /* ---- Historia de Violet Jessop (23 nov 2026): barco, cepillo, bulto con manta, teléfono, mina y demás ---- */
  const sen = Math.sin;

  TIPOS.transatlantico = o => {
    const L = o.largo || 1100, casco = o.casco || '#2d3442', franja = o.franja || '#b5523b', sup = o.cubierta || '#efe7d6', chi = o.chimenea || '#c9a15a', punta = o.punta || '#22202a';
    const n = o.chimeneas ?? 4, humo = o.humo !== false, agua = o.agua, fondo = o.fondo || '#8e3b2e', luces = !!o.luces, hel = !!o.helice, hH = L * 0.115, ven = luces ? '#ffe39a' : '#9cb9cc';
    const fy = o.franjaAncha ? [-0.74, -0.46] : [-0.3, -0.12], py = o.franjaAncha ? -0.88 : -0.62;
    const cuerpo = g => { g.beginPath(); g.moveTo(-L / 2, -hH); g.lineTo(L / 2 + 24, -hH - L * 0.022); g.quadraticCurveTo(L / 2 + 8, -hH * 0.4, L / 2 - 90, 0); g.lineTo(-L / 2 + 70, 0); g.quadraticCurveTo(-L / 2 + 8, -hH * 0.25, -L / 2, -hH); g.closePath(); };
    const quilla = g => { g.beginPath(); g.moveTo(-L / 2 + 70, -2); g.lineTo(L / 2 - 90, -2); g.quadraticCurveTo(L / 2 - 140, hH * 0.3, L / 2 - 260, hH * 0.4); g.lineTo(-L / 2 + 170, hH * 0.4); g.quadraticCurveTo(-L / 2 + 100, hH * 0.25, -L / 2 + 70, -2); g.closePath(); };
    const yC = -hH - L * 0.115, xs = Array.from({ length: n }, (_, i) => n === 1 ? -L * 0.02 : -L * 0.2 + i * (L * 0.34 / (n - 1))), topF = yC - L * 0.15;
    const ventanas = (gg, x0, x1, y0, h) => { for (let x = x0 + L * 0.018; x < x1 - L * 0.02; x += L * 0.032) { gg.fillStyle = ven; gg.fillRect(x, y0 + h * 0.3, L * 0.016, h * 0.4); } };
    return {
      ancho: L, anclas: [],
      atras(g, e) {
        const t = e.t || 0;
        if (hel) { g.save(); g.translate(-L / 2 + 100, hH * 0.2); const r = L * 0.055; forma(g, rr(-26, -hH * 0.2 - 4, 28, hH * 0.55, 4), '#6b3a2e', { sombra: 3, brillo: 0, lw: 3 }); for (let k = 0; k < 3; k++) { g.save(); g.rotate(t * 6 + k * TAU / 3); forma(g, elip(0, -r * 0.55, r * 0.2, r * 0.55), '#b98a4a', { sombra: 4, brillo: 2, lw: 3 }); g.restore(); } forma(g, elip(0, 0, r * 0.2, r * 0.2), '#8a6a3a', { sombra: 0, brillo: 1, lw: 3 }); g.restore(); }
        forma(g, quilla, fondo, { sombra: 6, brillo: 0 });
        for (const [x, h] of [[L * 0.33, L * 0.2], [-L * 0.38, L * 0.15]]) { forma(g, rr(x - 5, -hH - h, 10, h, 3), '#4a4650', { sombra: 3, brillo: 2, lw: 3 }); raya(g, [[x, -hH - h + 6], [x + L * 0.12, -hH - L * 0.02]], 'rgba(40,36,48,0.7)', 2); raya(g, [[x, -hH - h + 6], [x - L * 0.12, -hH - L * 0.02]], 'rgba(40,36,48,0.7)', 2); }
        const tiers = [[-0.4, 0.3, 0.045], [-0.34, 0.24, 0.04], [-0.2, 0.12, 0.03]]; let yy = -hH;
        for (const [a, b, hh] of tiers) { const h = L * hh; forma(g, rr(L * a, yy - h, L * (b - a), h, 5), tono(sup, -0.04 * tiers.findIndex(q => q[0] === a)), { sombra: 7, dentro: gg => { ventanas(gg, L * a, L * b, yy - h, h); raya(gg, [[L * a, yy - h * 0.12], [L * b, yy - h * 0.12]], frio(sup, 0.3), 2.2); } }); yy -= h; }
        forma(g, rr(L * 0.12, yC - L * 0.034, L * 0.1, L * 0.034, 4), tono(sup, -0.1), { sombra: 5, dentro: gg => ventanas(gg, L * 0.12, L * 0.22, yC - L * 0.034, L * 0.034) });
        xs.forEach(x => {
          forma(g, poli([[x - L * 0.034, yC], [x + L * 0.034, yC], [x + L * 0.016, topF], [x - L * 0.04, topF]]), chi, { sombra: 9, dentro: gg => { gg.fillStyle = punta; gg.fillRect(x - L * 0.08, topF, L * 0.16, L * 0.032); raya(gg, [[x - L * 0.012, yC], [x - L * 0.024, topF]], tono(chi, 0.4), 3); } });
          forma(g, elip(x - L * 0.012, topF, L * 0.028, L * 0.007), '#15131a', { sombra: 0, brillo: 0, lw: 2.5 });
          if (humo) for (let j = 0; j < 6; j++) { const ph = ((t * 0.3 + j / 6 + C.hash(x) * 0.3) % 1 + 1) % 1; g.save(); g.globalAlpha = (1 - ph) * 0.85; masa(g, [[x - L * 0.012 - ph * L * 0.34, topF - 14 - ph * L * 0.06, 20 + ph * 54]], '#6a6a78', { lw: 0, sombra: 0 }); g.restore(); }
        });
      },
      frente(g, e) {
        const t = e.t || 0;
        forma(g, cuerpo, casco, { sombra: 12, dentro: gg => {
          gg.fillStyle = franja; gg.fillRect(-L, hH * fy[0], L * 2, hH * (fy[1] - fy[0]));
          for (let x = -L * 0.43; x < L * 0.43; x += L * 0.05) { gg.beginPath(); gg.arc(x, hH * py, L * 0.0085, 0, TAU); gg.fillStyle = luces ? '#ffe39a' : '#bcd2e0'; gg.fill(); gg.lineWidth = 2; gg.strokeStyle = C.LINEA; gg.stroke(); }
          raya(gg, [[-L / 2, -hH + 14], [L / 2 + 24, -hH - L * 0.022 + 14]], tono(casco, 0.28), 3);
        } });
        raya(g, [[-L / 2, -hH - 5], [L / 2 + 22, -hH - L * 0.022 - 5]], tono(sup, -0.1), 4);
        if (agua) {
          const W = L * 0.9; g.save(); g.beginPath(); g.moveTo(-W, 70);
          for (let x = -W; x <= W; x += 24) g.lineTo(x, -8 + sen(x * 0.02 + t * 2) * 6 + sen(x * 0.047 - t * 1.3) * 3);
          g.lineTo(W, 70); g.closePath(); aguaSuave(g, agua, W, 70);
          g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 6; k++) { const x0 = -L * 0.45 + k * L * 0.18 + sen(t + k) * 14, y = -4 + sen(t * 2 + k) * 3; g.moveTo(x0 - 36, y); g.quadraticCurveTo(x0, y - 8, x0 + 36, y); } g.stroke(); g.restore();
        }
      }
    };
  };

  TIPOS.cepillo = o => {
    const col = o.color || '#3f93c7', cerda = o.cerdas || '#f7f4ec';
    return {
      ancho: 300, anclas: [],
      atras(g) {
        contacto(g, 0, 300, 0.2);
        forma(g, rr(-150, -24, 196, 24, 12), col, { sombra: 6, dentro: gg => { for (let x = -120; x < -30; x += 18) raya(gg, [[x, -18], [x + 8, -6]], frio(col, 0.35), 2.5); } });
        forma(g, poli([[40, -24], [78, -18], [78, 0], [40, 0]]), tono(col, -0.05), { sombra: 4 });
        forma(g, rr(70, -28, 70, 28, 10), tono(col, 0.1), { sombra: 5 });
        for (let i = 0; i < 6; i++) forma(g, rr(76 + i * 10.5, -66, 9, 42, 3), cerda, { sombra: 3, brillo: 0, lw: 2.6, dentro: gg => { gg.fillStyle = col; gg.fillRect(70 + i * 10.5, -66, 14, 11); } });
      },
      frente() {}
    };
  };

  TIPOS.vaso = o => {
    const colC = o.colorCepillo || '#3f93c7';
    return {
      ancho: 150, anclas: [],
      atras(g, e = {}) {
        contacto(g, 0, 150, 0.22);
        if (o.cepillo !== false && !e.sinCepillo) { g.save(); g.translate(6, -4); g.rotate(0.2); forma(g, rr(-9, -178, 18, 178, 8), colC, { sombra: 4, lw: 3.5 }); forma(g, rr(-16, -70, 32, 56, 6), '#f7f4ec', { sombra: 2, brillo: 0, lw: 3 }); g.restore(); }
      },
      frente() { /* el vidrio tapa la parte baja del cepillo */ }
    };
  };
  {
    const base = TIPOS.vaso;
    TIPOS.vaso = o => {
      const ob = base(o), at = ob.atras;
      ob.atras = (g, e) => {
        at(g, e);
        const vidrio = rr(-52, -132, 104, 132, 12);
        forma(g, vidrio, 'rgba(200,230,244,0.5)', { sombra: 0, brillo: 0, lw: 3.5 });
        forma(g, rr(-48, -96, 96, 92, 10), 'rgba(110,176,214,0.55)', { sombra: 0, brillo: 0, lw: 0 });
        raya(g, [[-38, -118], [-38, -26]], 'rgba(255,255,255,0.7)', 5);
      };
      return ob;
    };
  }

  TIPOS.bulto = o => {
    const col = o.color || '#e6d8bd', fr = o.franja || '#c9a77c';
    return {
      ancho: 190, anclas: [],
      atras(g, e) {
        const t = e.t || 0, r = 1 + 0.025 * sen(t * 2.2);
        g.save(); g.scale(1, r);
        if (e.suelo) contacto(g, 0, 200, 0.2);
        forma(g, elip(0, -46, 92, 46), col, { sombra: 10, dentro: gg => { raya(gg, [[-80, -80, -20, -30, 20, -4]], frio(col, 0.35), 3); raya(gg, [[-90, -50, -30, -12, 10, 6]], frio(col, 0.35), 3); gg.strokeStyle = fr; gg.lineWidth = 9; gg.beginPath(); gg.ellipse(0, -46, 80, 34, 0, 0.5, 2.6); gg.stroke(); } });
        forma(g, elip(66, -54, 34, 30), tono(col, 0.1), { sombra: 7, dentro: gg => raya(gg, [[44, -66, 66, -46, 90, -62]], frio(col, 0.3), 3) });
        g.restore();
      },
      frente() {}
    };
  };

  TIPOS.telefono = o => {
    const col = o.color || '#d8c7a4', neg = '#2f2c34';
    return {
      ancho: 200, anclas: [],
      atras(g, e) {
        const t = e.t || 0, v = e.suena ? sen(t * 30) * 2.6 : 0;
        contacto(g, 0, 220, 0.22);
        forma(g, rr(-92, -46, 184, 46, 14), col, { sombra: 8, dentro: gg => { gg.beginPath(); gg.arc(0, -24, 20, 0, TAU); gg.fillStyle = tono(col, -0.18); gg.fill(); for (let k = 0; k < 8; k++) { const a = k * 0.62 - 0.3 + Math.PI * 0.75; gg.beginPath(); gg.arc(Math.cos(a) * 11, -24 + Math.sin(a) * 11, 2.2, 0, TAU); gg.fillStyle = '#f4efe2'; gg.fill(); } } });
        forma(g, rr(-70, -66, 16, 24, 4), neg, { sombra: 0, brillo: 0, lw: 3 }); forma(g, rr(54, -66, 16, 24, 4), neg, { sombra: 0, brillo: 0, lw: 3 });
        if (!e.sinAuricular) {
        g.save(); g.translate(0, -66); g.rotate(v * 0.02); g.translate(0, v);
        forma(g, rr(-94, -32, 188, 26, 13), neg, { sombra: 5, dentro: gg => raya(gg, [[-80, -26], [80, -26]], 'rgba(255,255,255,0.22)', 3) });
        forma(g, elip(-80, -19, 26, 24), neg, { sombra: 3, lw: 3.5 }); forma(g, elip(80, -19, 26, 24), neg, { sombra: 3, lw: 3.5 });
        g.restore(); }
        raya(g, [[96, -20, 120, 0, 100, 0]], neg, 5);
      },
      frente() {}
    };
  };


  TIPOS.auricular = o => {
    const neg = '#2f2c34';
    return {
      ancho: 220, anclas: [],
      atras(g, e) {
        raya(g, [[96, -4, 130, 30, 100, 50, 110, 90]], neg, 4);
        forma(g, rr(-94, -32, 188, 26, 13), neg, { sombra: 5, dentro: gg => raya(gg, [[-80, -26], [80, -26]], 'rgba(255,255,255,0.22)', 3) });
        forma(g, elip(-80, -19, 26, 24), neg, { sombra: 3, lw: 3.5 }); forma(g, elip(80, -19, 26, 24), neg, { sombra: 3, lw: 3.5 });
      },
      frente() {}
    };
  };

  TIPOS.mina = o => {
    const col = o.color || '#464a54', R = o.radio || 84;
    return {
      ancho: R * 3, anclas: [],
      atras(g, e) {
        const t = e.t || 0, cy = -R * 1.05 + sen(t * 1.4) * 4;
        for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.62 + (k > 4 ? 0 : 0); g.save(); g.translate(0, cy); g.rotate(a + Math.PI / 2); forma(g, poli([[-12, -R + 6], [12, -R + 6], [0, -R - 34]]), tono(col, 0.22), { sombra: 3, brillo: 1, lw: 3.5 }); g.restore(); }
        forma(g, elip(0, cy, R, R), col, { sombra: 14, dentro: gg => { raya(gg, [[-R, cy], [R, cy]], frio(col, 0.4), 3); raya(gg, [[0, cy - R], [0, cy + R]], frio(col, 0.4), 3); for (const [x, y] of [[-40, -34], [40, -34], [-40, 34], [40, 34]]) { gg.beginPath(); gg.arc(x, cy + y, 4, 0, TAU); gg.fillStyle = frio(col, 0.45); gg.fill(); } } });
        raya(g, [[0, cy + R], [8, cy + R + 40], [-6, cy + R + 80]], '#2a2830', 5);
      },
      frente() {}
    };
  };

  TIPOS.chaleco = o => {
    const tela = o.tela || '#e9e2cf', corcho = o.corcho || '#b98a54', cor = '#4a3a2c';
    const panel = s => g => { g.beginPath(); g.moveTo(s * 8, 4); g.lineTo(s * 74, -6); g.lineTo(s * 82, 40); g.lineTo(s * 70, 146); g.lineTo(s * 8, 150); g.closePath(); };
    return {
      ancho: 170, anclas: [],
      atras() {},
      frente(g) {
        for (const s of [-1, 1]) {
          forma(g, panel(s), tela, { sombra: 6, dentro: gg => { for (const [y0, y1] of [[22, 62], [70, 110]]) { gg.fillStyle = corcho; gg.beginPath(); gg.moveTo(s * 14, y0); gg.lineTo(s * 72, y0 - 4); gg.lineTo(s * 74, y1 - 4); gg.lineTo(s * 14, y1); gg.closePath(); gg.fill(); gg.lineWidth = 2.5; gg.strokeStyle = frio(corcho, 0.5); gg.stroke(); } } });
        }
        forma(g, rr(-82, 112, 164, 14, 5), cor, { sombra: 3, brillo: 1, lw: 3 });
        forma(g, rr(-10, 108, 20, 22, 4), '#c9a15a', { sombra: 2, brillo: 1, lw: 3 });
        raya(g, [[-30, 6], [-8, 10], [8, 6], [30, 2]], cor, 6);
      }
    };
  };

  TIPOS.maleta = o => {
    const col = o.color || '#8a5a3b';
    return {
      ancho: 240, anclas: [],
      atras(g) {
        contacto(g, 0, 270, 0.24);
        raya(g, [[-40, -150, -40, -176, 0, -176], [40, -176, 40, -150]], '#3a2a20', 9);
        forma(g, rr(-114, -150, 228, 150, 14), col, { sombra: 10, dentro: gg => { for (const x of [-60, 60]) { gg.fillStyle = tono(col, -0.28); gg.fillRect(x - 10, -150, 20, 150); } raya(gg, [[-114, -76], [114, -76]], frio(col, 0.35), 2.5); gg.fillStyle = '#c9a15a'; for (const [x, y] of [[-100, -136], [100, -136], [-100, -14], [100, -14]]) gg.fillRect(x - 10, y - 10, 20, 20); } });
        forma(g, rr(-14, -90, 28, 24, 5), '#c9a15a', { sombra: 2, brillo: 1, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.gallina = o => {
    const col = o.color || '#f1ece0', cola = tono(col, -0.12), fase = o.fase || 0;
    return {
      ancho: 150, anclas: [],
      atras(g, e) {
        const t = e.t || 0, pica = e.pica ?? Math.pow(Math.max(0, sen(t * 3.4 + fase * 6)), 3), hx = 50, hy = -104 + pica * 62;
        contacto(g, 0, 130, 0.22);
        for (const x of [-8, 14]) { raya(g, [[x, -34], [x, 0], [x + 14, 0]], '#d9a23a', 5); raya(g, [[x, 0], [x + 6, -6]], '#d9a23a', 4); }
        forma(g, poli([[-44, -70], [-82, -118], [-62, -60]]), cola, { sombra: 3, lw: 3.5 }); forma(g, poli([[-40, -62], [-92, -92], [-60, -44]]), tono(col, -0.2), { sombra: 3, lw: 3.5 });
        forma(g, elip(0, -62, 54, 40), col, { sombra: 8, dentro: gg => raya(gg, [[-20, -62, 0, -48, 24, -62]], frio(col, 0.4), 3) });
        forma(g, rr(34, hy + 14, 22, Math.max(6, -hy - 60), 9), col, { sombra: 3, brillo: 0, lw: 3.5 });
        forma(g, elip(hx, hy, 18, 17), col, { sombra: 4, lw: 3.5 });
        forma(g, poli([[hx + 14, hy - 3], [hx + 36, hy + 3], [hx + 14, hy + 9]]), '#e8a935', { sombra: 0, brillo: 0, lw: 3 });
        for (const dx of [-8, 2, 12]) forma(g, elip(hx + dx - 4, hy - 20, 6, 8), '#d6453d', { sombra: 0, brillo: 0, lw: 2.8 });
        g.beginPath(); g.arc(hx + 5, hy - 3, 3, 0, TAU); g.fillStyle = C.LINEA; g.fill();
      },
      frente() {}
    };
  };

  TIPOS.gallinero = o => {
    const col = o.color || '#9b6a45', techo = o.techo || '#6d4636';
    return {
      ancho: 330, anclas: [],
      atras(g) {
        contacto(g, 0, 360, 0.24);
        forma(g, poli([[40, 0], [150, 0], [150, -10], [90, -52], [40, -52]]), '#b88c5a', { sombra: 4, brillo: 1, dentro: gg => { for (let x = 52; x < 130; x += 18) raya(gg, [[x, -50], [x + 10, -4]], frio('#b88c5a', 0.4), 2.5); } });
        forma(g, rr(-130, -170, 260, 170, 6), col, { sombra: 12, dentro: gg => { for (let x = -130; x < 130; x += 40) raya(gg, [[x, -170], [x, 0]], frio(col, 0.4), 3); } });
        forma(g, rr(-62, -126, 78, 100, 8), '#2b2220', { sombra: 0, brillo: 0, lw: 4 });
        forma(g, poli([[-160, -160], [0, -250], [160, -160], [150, -148], [0, -230], [-150, -148]]), techo, { sombra: 8, lw: 4 });
        forma(g, rr(60, -110, 54, 54, 6), '#2b2220', { sombra: 0, brillo: 0, lw: 4 });
        raya(g, [[60, -83], [114, -83]], '#7b5a3a', 3);
      },
      frente() {}
    };
  };

  TIPOS.libro = o => {
    const col = o.color || '#3f5f7a';
    return {
      ancho: 190, anclas: [],
      atras(g) {
        contacto(g, 0, 210, 0.22);
        forma(g, rr(-78, -228, 168, 228, 6), '#f4f0e4', { sombra: 4, brillo: 0, dentro: gg => { for (let y = -216; y < -8; y += 9) raya(gg, [[-78, y], [90, y]], 'rgba(120,110,90,0.25)', 1.5); } });
        forma(g, rr(-86, -234, 168, 228, 8), col, { sombra: 10, dentro: gg => { gg.fillStyle = tono(col, -0.22); gg.fillRect(-86, -234, 24, 228); raya(gg, [[-62, -234], [-62, -6]], frio(col, 0.4), 3); raya(gg, [[-40, -200], [58, -200]], tono(col, 0.35), 3); raya(gg, [[-40, -40], [58, -40]], tono(col, 0.35), 3); } });
        raya(g, [[30, -6, 34, 20, 26, 34]], '#b5523b', 7);
      },
      frente() {}
    };
  };

  TIPOS.taza = o => {
    const col = o.color || '#f2efe6', te = o.te || '#8a5a34';
    return {
      ancho: 220, anclas: [],
      atras(g, e) {
        const v = e.vuelca || 0, t = e.t || 0;
        contacto(g, 0, 210, 0.2);
        if (v > 0.25) { const k = C.clamp((v - 0.25) / 0.5); g.save(); g.globalAlpha = 0.85; g.fillStyle = te; g.beginPath(); g.ellipse(60 * k, 2, 20 + 80 * k, 4 + 8 * k, 0, 0, TAU); g.fill(); g.restore(); }
        forma(g, elip(0, -5, 92, 13), tono(col, -0.03), { sombra: 4, brillo: 2, lw: 3.5 });
        g.save(); g.translate(0, -8); g.rotate(v * 1.4);
        raya(g, [[48, -74, 90, -76, 88, -44], [86, -26, 46, -22]], C.LINEA, 15); raya(g, [[48, -74, 90, -76, 88, -44], [86, -26, 46, -22]], col, 8);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-50, -84); gg.lineTo(50, -84); gg.quadraticCurveTo(48, -6, 20, 0); gg.lineTo(-20, 0); gg.quadraticCurveTo(-48, -6, -50, -84); gg.closePath(); }, col, { sombra: 8, dentro: gg => raya(gg, [[-34, -70], [-30, -24]], 'rgba(255,255,255,0.7)', 4) });
        if (v < 0.3) { forma(g, elip(0, -82, 44, 7), te, { sombra: 0, brillo: 0, lw: 2.5 }); }
        g.restore();
        if (v < 0.1) { g.save(); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 4; g.lineCap = 'round'; for (const x of [-18, 6, 28]) { g.beginPath(); for (let y = 0; y < 5; y++) g.lineTo(x + sen(t * 2 + y + x) * 6, -100 - y * 12); g.stroke(); } g.restore(); }
      },
      frente() {}
    };
  };

  TIPOS.balanza = o => {
    const col = o.color || '#b98a4a', A = o.brazo || 190, y0 = -330, H = 150;
    const ob = {
      ancho: A * 2 + 200, anclas: [],
      bandejas: inc => [-1, 1].map(s => ({ x: s * A * Math.cos(inc), y: y0 + s * A * sen(inc) + H + 22 })),
      atras(g, e) {
        const inc = e.incl || 0;
        contacto(g, 0, 240, 0.24);
        forma(g, poli([[-84, 0], [84, 0], [52, -30], [-52, -30]]), '#4a3a2c', { sombra: 5 }); forma(g, rr(-11, y0, 22, -y0 - 24, 6), col, { sombra: 4, brillo: 3 });
        g.save(); g.translate(0, y0); g.rotate(inc); forma(g, rr(-A - 12, -9, 2 * A + 24, 18, 9), col, { sombra: 4, brillo: 3 }); for (const s of [-1, 1]) forma(g, elip(s * A, 0, 9, 9), tono(col, 0.2), { sombra: 0, brillo: 1, lw: 3 }); g.restore();
        forma(g, elip(0, y0, 15, 15), tono(col, 0.18), { sombra: 2, brillo: 2, lw: 3.5 });
        ob.bandejas(inc).forEach((p, i) => { const s = i ? 1 : -1, xe = s * A * Math.cos(inc), ye = y0 + s * A * sen(inc); raya(g, [[xe, ye], [xe - 76, ye + H]], '#4a3a2c', 3); raya(g, [[xe, ye], [xe + 76, ye + H]], '#4a3a2c', 3); forma(g, gg => { gg.beginPath(); gg.moveTo(xe - 88, ye + H); gg.quadraticCurveTo(xe, ye + H + 56, xe + 88, ye + H); gg.closePath(); }, col, { sombra: 6, dentro: gg => raya(gg, [[xe - 60, ye + H + 14], [xe + 60, ye + H + 14]], tono(col, 0.35), 3) }); });
      },
      frente() {}
    };
    return ob;
  };

  TIPOS.portilla = o => {
    const ext = o.exterior || 'noche';
    const cielo = { noche: ['#0b1030', '#2a3868'], dia: ['#8fc4e8', '#dff0f7'], tarde: ['#f6a65b', '#fbe3b4'] }[ext];
    return {
      ancho: 190, anclas: [],
      atras(g, e) {
        const t = e.t || 0;
        forma(g, elip(0, -84, 82, 82), '#b88b4a', { sombra: 12, brillo: 4, dentro: gg => { for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.2; gg.beginPath(); gg.arc(Math.cos(a) * 70, -84 + Math.sin(a) * 70, 5, 0, TAU); gg.fillStyle = tono('#b88b4a', 0.3); gg.fill(); gg.lineWidth = 2; gg.strokeStyle = C.LINEA; gg.stroke(); } } });
        forma(g, elip(0, -84, 56, 56), cielo[0], { sombra: 0, brillo: 0, lw: 4, dentro: gg => {
          const gr = gg.createLinearGradient(0, -140, 0, -28); gr.addColorStop(0, cielo[0]); gr.addColorStop(1, cielo[1]); gg.fillStyle = gr; gg.fillRect(-60, -144, 120, 120);
          if (ext === 'noche') { gg.fillStyle = '#f5f1d8'; gg.beginPath(); gg.arc(22, -106, 12, 0, TAU); gg.fill(); for (let i = 0; i < 7; i++) { gg.globalAlpha = 0.5 + 0.5 * sen(t * 1.5 + i * 2); gg.fillRect(-40 + i * 12, -128 + ((i * 29) % 40), 2.5, 2.5); } gg.globalAlpha = 1; }
          gg.fillStyle = ext === 'noche' ? '#1d3a78' : '#2f7fa6'; gg.beginPath(); gg.moveTo(-60, -66); for (let x = -60; x <= 60; x += 10) gg.lineTo(x, -66 + sen(x * 0.12 + t * 1.6) * 3); gg.lineTo(60, -20); gg.lineTo(-60, -20); gg.fill();
          gg.fillStyle = 'rgba(255,255,255,0.14)'; gg.beginPath(); gg.moveTo(-50, -128); gg.lineTo(-18, -128); gg.lineTo(-48, -60); gg.closePath(); gg.fill();
        } });
      },
      frente() {}
    };
  };

  TIPOS.lamina = o => ({
    ancho: 280, anclas: [],
    atras(g) {
      contacto(g, 0, 300, 0.2);
      forma(g, rr(-130, -350, 260, 350, 8), '#f1ead8', { sombra: 8, dentro: gg => {
        gg.strokeStyle = '#6b6258'; gg.lineWidth = 4; gg.fillStyle = '#e9dfc8';
        gg.beginPath(); gg.ellipse(0, -220, 82, 74, 0, 0, TAU); gg.fill(); gg.stroke();
        gg.beginPath(); gg.moveTo(-46, -160); gg.lineTo(-40, -112); gg.lineTo(40, -112); gg.lineTo(46, -160); gg.fill(); gg.stroke();
        for (const s of [-1, 1]) { gg.beginPath(); gg.ellipse(s * 32, -214, 20, 19, 0, 0, TAU); gg.fillStyle = '#6b6258'; gg.fill(); }
        gg.beginPath(); gg.moveTo(0, -192); gg.lineTo(-9, -170); gg.lineTo(9, -170); gg.closePath(); gg.fill();
        for (let x = -34; x <= 34; x += 17) raya(gg, [[x, -138], [x, -114]], '#6b6258', 2.5);
        raya(gg, [[-100, -310], [100, -310]], '#a79c88', 3); raya(gg, [[-100, -50], [-20, -50]], '#a79c88', 3);
        if (o.linea !== false) raya(gg, [[-70, -260, -40, -232, -26, -262], [-10, -290, 8, -254, 30, -280]], '#b5523b', 3.5);
      } });
    },
    frente() {}
  });

  TIPOS.hoja = o => {
    const W = o.ancho || 300, Hh = o.alto || 400, n = o.filas ?? 7;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const t = e.t || 0, ink = '#2a3a6a';
        forma(g, rr(-W / 2, -Hh, W, Hh, 5), '#f6f1e2', { sombra: 8, dentro: gg => {
          if (o.manuscrita) { gg.strokeStyle = ink; gg.lineWidth = 3.2; gg.lineCap = 'round'; for (let r = 0; r < n; r++) { const y = -Hh + 70 + r * (Hh - 110) / n; gg.beginPath(); gg.moveTo(-W / 2 + 28, y); for (let x = -W / 2 + 28; x < W / 2 - 30 - (r % 3) * 30; x += 12) gg.lineTo(x + 6, y + sen(x * 0.55 + r) * 6 - (x % 24 < 12 ? 4 : 0)); gg.stroke(); } }
          else { for (let r = 0; r < n; r++) { const y = -Hh + 70 + r * (Hh - 110) / n; if (e.resalta === r) { gg.fillStyle = 'rgba(255,214,74,0.55)'; gg.fillRect(-W / 2 + 14, y - 26, W - 28, 40); } raya(gg, [[-W / 2 + 20, y + 14], [W / 2 - 20, y + 14]], 'rgba(120,110,90,0.4)', 2); } }
          for (const [i, s] of (e.textos || []).entries()) { const y = -Hh + 70 + i * (Hh - 110) / n; gg.fillStyle = '#26262e'; gg.font = `600 ${Math.round(W * 0.085)}px ${C.FUENTE}`; gg.textAlign = 'left'; gg.textBaseline = 'alphabetic'; gg.fillText(s, -W / 2 + 26, y + 6); }
        } });
      },
      frente() {}
    };
  };

  TIPOS.peluca = o => {
    const col = o.color || '#b8662f', piel = o.piel || '#cfc0ae';
    return {
      ancho: 320, anclas: [],
      atras(g) {
        contacto(g, 0, 300, 0.22);
        forma(g, rr(-26, -130, 52, 130, 8), tono(piel, -0.14), { sombra: 5 }); forma(g, rr(-70, -22, 140, 22, 8), '#6b6258', { sombra: 4 });
        forma(g, elip(0, -250, 100, 130), piel, { sombra: 10 });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-108, -190); gg.quadraticCurveTo(-130, -330, 0, -386); gg.quadraticCurveTo(130, -330, 108, -190); gg.quadraticCurveTo(100, -250, 74, -276); gg.quadraticCurveTo(0, -322, -74, -276); gg.quadraticCurveTo(-100, -250, -108, -190); gg.closePath(); }, col, { sombra: 12, dentro: gg => { for (let k = -3; k <= 3; k++) raya(gg, [[k * 24, -380, k * 34, -330, k * 44, -280]], frio(col, 0.4), 3); } });
        for (const s of [-1, 1]) forma(g, elip(s * 112, -196, 18, 32), col, { sombra: 5, lw: 3.5 });
      },
      frente() {}
    };
  };

  TIPOS.pescante = o => {
    const alt = o.altura || 280, alc = o.alcance || 190, col = o.color || '#3f434d';
    return {
      ancho: alc + 80, anclas: [],
      atras(g, e) {
        contacto(g, 0, 120, 0.2);
        forma(g, rr(-26, -16, 52, 16, 4), col, { sombra: 3, lw: 3.5 });
        const arco = [[0, -16], [0, -alt, alc * 0.5, -alt - 40], [alc, -alt + 4]];
        raya(g, arco, C.LINEA, 20); raya(g, arco, col, 13);
        forma(g, elip(alc, -alt + 4, 13, 13), tono(col, 0.2), { sombra: 2, brillo: 1, lw: 3.5 });
        const len = e.cuerda ?? 160; for (const dx of [-8, 8]) raya(g, [[alc + dx, -alt + 10], [alc + dx, -alt + 10 + len]], '#8a7a5a', 3.4);
      },
      frente() {}
    };
  };

  TIPOS.celular = o => {
    const caja = o.color || '#23252e';
    return {
      ancho: 150, anclas: [],
      atras(g, e) {
        const n = Math.round(e.n ?? 0), t = e.t || 0;
        forma(g, rr(-75, -300, 150, 300, 22), caja, { sombra: 6, brillo: 4 });
        forma(g, rr(-64, -286, 128, 272, 12), '#0f1420', { sombra: 0, brillo: 0.01, lw: 2.5, dentro: gg => {
          const gr = gg.createLinearGradient(0, -286, 0, -14); gr.addColorStop(0, '#1d2a44'); gr.addColorStop(1, '#0e1322'); gg.fillStyle = gr; gg.fillRect(-64, -286, 128, 272);
          gg.fillStyle = 'rgba(255,255,255,0.5)'; gg.fillRect(-20, -278, 40, 6);
          gg.save(); gg.translate(0, -190); gg.strokeStyle = '#e8485a'; gg.lineWidth = 13; gg.lineCap = 'round'; gg.beginPath(); gg.arc(0, 14, 26, Math.PI * 1.18, Math.PI * 1.82); gg.stroke(); gg.fillStyle = '#e8485a'; for (const s2 of [-1, 1]) { gg.beginPath(); gg.ellipse(s2 * 24, 4, 10, 7, s2 * 0.5, 0, TAU); gg.fill(); } gg.restore();
          gg.fillStyle = '#ffffff'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.font = `800 64px ${C.FUENTE}`; gg.fillText(String(n), 0, -118);
          gg.font = `600 15px ${C.FUENTE}`; gg.fillStyle = '#e8485a'; gg.fillText('llamadas', 0, -72); gg.fillText('perdidas', 0, -54);
          if (n > 0) { const p = 0.5 + 0.5 * sen(t * 7); gg.fillStyle = `rgba(232,72,90,${0.18 + 0.18 * p})`; gg.fillRect(-64, -286, 128, 272); }
        } });
        forma(g, rr(-18, -12, 36, 4, 2), '#5a5d6a', { sombra: 0, brillo: 0, lw: 0 });
      },
      frente() {}
    };
  };

  TIPOS.bicicleta = o => {
    const col = o.color || '#3f6fb0', neg = '#26252c';
    const rueda = (g, x, t) => { g.save(); g.translate(x, -62); g.beginPath(); g.arc(0, 0, 60, 0, TAU); g.lineWidth = 11 * C.grosor(g); g.strokeStyle = neg; g.stroke(); g.beginPath(); g.arc(0, 0, 52, 0, TAU); g.lineWidth = 3; g.strokeStyle = '#8a8c96'; g.stroke(); g.rotate(t); g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 50, Math.sin(a) * 50); } g.lineWidth = 2; g.strokeStyle = '#b8bac4'; g.stroke(); g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fillStyle = '#9a9ca6'; g.fill(); g.restore(); };
    return {
      ancho: 290, anclas: [],
      atras(g, e) {
        const gira = (e.gira || 0);
        contacto(g, 0, 300, 0.24);
        rueda(g, -92, gira); rueda(g, 92, gira);
        const P = [[-92, -62], [-14, -64], [-36, -142], [62, -146], [92, -62]];
        const tubo = (a, b, w) => raya(g, [a, b], C.LINEA, w + 5 * C.grosor(g)) || raya(g, [a, b], col, w);
        tubo(P[0], P[1], 9); tubo(P[1], P[2], 10); tubo(P[0], P[2], 8); tubo(P[2], P[3], 10); tubo(P[1], P[3], 11); tubo(P[3], P[4], 9);
        raya(g, [[-36, -142], [-40, -168]], neg, 8); forma(g, rr(-66, -182, 52, 16, 8), neg, { sombra: 3, brillo: 2, lw: 3 });
        raya(g, [[62, -146], [56, -186], [34, -192]], neg, 7); raya(g, [[56, -186], [76, -190]], neg, 7);
        g.beginPath(); g.arc(-14, -64, 15, 0, TAU); g.fillStyle = '#6a6c76'; g.fill(); g.lineWidth = 3; g.strokeStyle = C.LINEA; g.stroke();
        if (e.candado) { g.save(); g.lineWidth = 6; g.strokeStyle = '#9ea2ac'; g.setLineDash([9, 5]); g.beginPath(); g.ellipse(-92, -84, 24, 46, 0.3, 0, TAU); g.stroke(); g.setLineDash([]); g.restore(); forma(g, rr(-104, -48, 26, 24, 5), '#c9a43a', { sombra: 3, brillo: 2, lw: 3 }); raya(g, [[-100, -48], [-100, -58, -91, -66], [-82, -58], [-82, -48]], '#9ea2ac', 5); }
      },
      frente() {}
    };
  };

  TIPOS.cerca = o => {
    const L = o.largo || 900, col = o.color || '#8a6a4a';
    return {
      ancho: L, anclas: [],
      atras(g) {
        contacto(g, 0, L, 0.18);
        for (let x = -L / 2; x <= L / 2 + 1; x += 150) forma(g, rr(x - 10, -150, 20, 156, 5), tono(col, -0.12), { sombra: 4, brillo: 2, lw: 3.5 });
        forma(g, rr(-L / 2 - 10, -132, L + 20, 18, 6), col, { sombra: 4, brillo: 3, lw: 3.5 });
        forma(g, rr(-L / 2 - 10, -76, L + 20, 18, 6), col, { sombra: 4, brillo: 3, lw: 3.5 });
      },
      frente() {}
    };
  };

  TIPOS.mochila = o => {
    const col = o.color || '#c05a3a';
    return {
      ancho: 90, anclas: [],
      atras(g) {
        contacto(g, 0, 100, 0.26);
        forma(g, rr(-44, -108, 88, 108, 26), col, { sombra: 8, brillo: 5 });
        forma(g, rr(-34, -54, 68, 46, 12), tono(col, -0.14), { sombra: 4, brillo: 3, lw: 3.5 });
        raya(g, [[-26, -40], [26, -40]], tono(col, -0.4), 3);
        raya(g, [[-20, -108], [-14, -126, 14, -126], [20, -108]], tono(col, -0.3), 7);
      },
      frente() {}
    };
  };

  TIPOS.botines = o => {
    const col = o.color || '#2a2b33', fr = o.franja || '#e6e6ea';
    const bota = (g, dx) => { g.save(); g.translate(dx, 0); forma(g, poli([[-46, -8], [-42, -40], [-14, -48], [6, -40], [40, -28], [48, -12], [46, -4]]), col, { sombra: 5, brillo: 3, lw: 3.5, dentro: gg => raya(gg, [[-16, -40], [14, -14]], fr, 5) }); for (const x of [-34, -18, 14, 32]) forma(g, rr(x - 4, -6, 8, 8, 2), '#8a8c96', { sombra: 0, brillo: 0, lw: 2 }); g.restore(); };
    return { ancho: 160, anclas: [], atras(g) { contacto(g, 0, 170, 0.24); bota(g, -42); bota(g, 46); }, frente() {} };
  };

  TIPOS.tambor = o => {
    const col = o.color || '#a3482e', cuero = '#e6d2a8';
    return {
      ancho: 150, anclas: [],
      atras(g, e) {
        const t = e.t || 0, gol = e.toca ? Math.max(0, sen(t * 9)) : 0;
        contacto(g, 0, 150, 0.26);
        forma(g, poli([[-50, 0], [-30, -40], [30, -40], [50, 0]]), '#4a3424', { sombra: 4, brillo: 2, lw: 3.5 });
        forma(g, g => { g.beginPath(); g.moveTo(-62, -168); g.quadraticCurveTo(-80, -104, -60, -40); g.lineTo(60, -40); g.quadraticCurveTo(80, -104, 62, -168); g.closePath(); }, col, { sombra: 9, brillo: 5, dentro: gg => { for (const y of [-150, -60]) raya(gg, [[-80, y], [80, y]], '#e0b040', 6); for (let x = -54; x <= 54; x += 18) raya(gg, [[x, -150], [x * 1.1, -104], [x, -60]], 'rgba(40,20,10,0.35)', 2.5); } });
        forma(g, elip(0, -168, 62, 15 - gol * 2), cuero, { sombra: 3, brillo: 2, lw: 3.5 });
      },
      frente() {}
    };
  };

  TIPOS.red = o => {
    const palo = '#8a6a4a', aro = o.color || '#d8c27a';
    return {
      ancho: 220, anclas: [],
      atras(g, e) {
        const t = e.t || 0, s = sen(t * 1.6) * 4;
        raya(g, [[0, 0], [70, -250]], C.LINEA, 14); raya(g, [[0, 0], [70, -250]], palo, 9);
        g.save(); g.translate(96, -330);
        g.beginPath(); g.moveTo(-82, 0); g.quadraticCurveTo(-60 + s, 150, 0 + s, 170); g.quadraticCurveTo(60 + s, 150, 82, 0); g.closePath(); g.fillStyle = 'rgba(240,235,215,0.28)'; g.fill();
        g.save(); g.clip(); g.strokeStyle = 'rgba(245,240,220,0.9)'; g.lineWidth = 3; for (let k = -10; k <= 10; k++) { g.beginPath(); g.moveTo(k * 18, -10); g.lineTo(k * 18 + 90, 200); g.moveTo(k * 18, -10); g.lineTo(k * 18 - 90, 200); g.stroke(); } g.restore();
        g.beginPath(); g.ellipse(0, 0, 84, 22, 0, 0, TAU); g.lineWidth = 12 * C.grosor(g); g.strokeStyle = C.LINEA; g.stroke(); g.lineWidth = 7; g.strokeStyle = aro; g.stroke();
        g.restore();
      },
      frente() {}
    };
  };

  TIPOS.linterna = o => {
    const col = o.color || '#e0a52a';
    return {
      ancho: 90, anclas: [],
      atras(g, e) {
        forma(g, rr(-44, -14, 64, 28, 10), col, { sombra: 4, brillo: 3, lw: 3.5 });
        forma(g, poli([[18, -20], [44, -26], [44, 26], [18, 20]]), tono(col, -0.15), { sombra: 3, brillo: 2, lw: 3.5 });
        forma(g, elip(44, 0, 7, 25), e.apagada ? '#9aa0a8' : '#fffbe0', { sombra: 0, brillo: 0, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.tanque = o => {
    const col = o.color || '#8f949c', fr = o.franja;
    return {
      ancho: 52, anclas: [],
      atras(g) {
        forma(g, rr(-26, -176, 52, 176, 24), col, { sombra: 8, brillo: 5, dentro: fr ? gg => { gg.fillStyle = fr; gg.fillRect(-30, -128, 60, 24); } : null });
        forma(g, rr(-10, -198, 20, 24, 5), '#3a3c44', { sombra: 3, brillo: 2, lw: 3.5 });
        forma(g, elip(0, -204, 16, 8), '#5a5c66', { sombra: 2, brillo: 2, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.casco = o => {
    const col = o.color || '#2a2c33', vid = '#1d3a52';
    return {
      ancho: 150, anclas: [],
      atras(g, e) {
        const gi = e.giro || 0, dx = gi * 26;
        forma(g, g => { g.beginPath(); g.ellipse(0, -6, 72, 70, 0, Math.PI * 1.02, Math.PI * 1.98); g.lineTo(70, -2); g.lineTo(-70, -2); g.closePath(); }, col, { sombra: 8, brillo: 5 });
        forma(g, rr(-72, -10, 144, 14, 6), tono(col, -0.2), { sombra: 2, brillo: 2, lw: 3.5 });
        forma(g, rr(-50 + dx, -2, 100, 54, 22), vid, { sombra: 4, brillo: 0, dentro: gg => { const gr = gg.createLinearGradient(-50, 0, 50, 50); gr.addColorStop(0, 'rgba(140,200,240,0.55)'); gr.addColorStop(0.45, 'rgba(140,200,240,0.08)'); gr.addColorStop(1, 'rgba(140,200,240,0.2)'); gg.fillStyle = gr; gg.fillRect(-60 + dx, -4, 120, 60); raya(gg, [[-34 + dx, 6], [-8 + dx, 6]], 'rgba(255,255,255,0.7)', 5); } });
        forma(g, rr(-14 + dx * 1.1, 48, 28, 22, 8), '#3a3c44', { sombra: 2, brillo: 2, lw: 3 });
        raya(g, [[14 + dx, 60], [52, 74, 60, 110]], '#22232a', 8);
        forma(g, rr(-18 + dx * 0.6, -86, 36, 28, 8), '#3a3c44', { sombra: 3, brillo: 2, lw: 3.5 });
        forma(g, elip(dx * 0.6, -72, 12, 10), e.apagada ? '#8a8e96' : '#fff6cf', { sombra: 0, brillo: 0, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.cuerda = o => {
    const L = o.largo || 1000, col = o.color || '#e8c33a';
    return {
      ancho: L, anclas: [],
      atras(g, e) {
        const c = e.comba ?? 40, t = e.t || 0, v = sen(t * 2) * 6;
        raya(g, [[0, 0], [L / 2, c * 2 + v, L, 0]], C.LINEA, 11);
        raya(g, [[0, 0], [L / 2, c * 2 + v, L, 0]], col, 6);
        g.save(); g.setLineDash([6, 10]); raya(g, [[0, -1], [L / 2, c * 2 + v - 1, L, -1]], tono(col, -0.3), 2); g.restore();
      },
      frente() {}
    };
  };

  TIPOS.bomba = o => {
    const col = o.color || '#3f7a5a', man = '#2b3a4a';
    return {
      ancho: 220, anclas: [],
      atras(g, e) {
        const t = e.t || 0;
        contacto(g, 0, 240, 0.28);
        forma(g, rr(-100, -110, 150, 110, 14), col, { sombra: 8, brillo: 5, dentro: gg => { for (let y = -96; y < -20; y += 14) raya(gg, [[-86, y], [-30, y]], tono(col, -0.3), 4); } });
        forma(g, elip(30, -60, 34, 34), tono(col, -0.12), { sombra: 5, brillo: 3, lw: 4 });
        forma(g, rr(-90, -126, 50, 18, 6), '#3a3c44', { sombra: 3, brillo: 2, lw: 3 });
        raya(g, [[60, -60], [130, -60, 150, -140], [168, -210]], C.LINEA, 30); raya(g, [[60, -60], [130, -60, 150, -140], [168, -210]], man, 22);
        g.save(); for (let k = 0; k < 26; k++) { const ph = ((t * 1.3 + k / 26) % 1), x = 172 + ph * 260, y = -214 - ph * 120 + ph * ph * 300; g.globalAlpha = 0.85 * (1 - ph); g.fillStyle = k % 2 ? '#9fc7dc' : '#d8ecf6'; g.beginPath(); g.arc(x + sen(k * 3.1) * 6, y, 8 + ph * 12, 0, TAU); g.fill(); } g.restore();
      },
      frente() {}
    };
  };

  TIPOS.perforadora = o => {
    const col = o.color || '#d8a133', met = '#6a6e78';
    return {
      ancho: 320, anclas: [],
      atras(g, e) {
        const t = e.t || 0, gir = t * 6;
        contacto(g, 0, 360, 0.3);
        raya(g, [[-130, 0], [0, -430], [130, 0]], C.LINEA, 22); raya(g, [[-130, 0], [0, -430], [130, 0]], met, 15);
        raya(g, [[-90, -140], [90, -140]], met, 10); raya(g, [[-50, -280], [50, -280]], met, 10);
        forma(g, rr(-14, -430, 28, 420, 8), '#4a4e58', { sombra: 4, brillo: 2, lw: 4, dentro: gg => { for (let k = 0; k < 14; k++) { const y = -430 + ((k * 34 + gir * 10) % 420); raya(gg, [[-14, y], [14, y + 10]], 'rgba(255,255,255,0.25)', 3); } } });
        forma(g, rr(60, -96, 120, 96, 12), col, { sombra: 8, brillo: 5, dentro: gg => { for (let x = 74; x < 170; x += 16) raya(gg, [[x, -84], [x, -24]], tono(col, -0.28), 4); } });
        forma(g, rr(-46, -460, 92, 40, 10), col, { sombra: 4, brillo: 3, lw: 4 });
        g.save(); for (let k = 0; k < 4; k++) { const ph = ((t * 0.4 + k / 4) % 1); g.globalAlpha = 0.35 * (1 - ph); g.fillStyle = '#d0d0d6'; g.beginPath(); g.arc(160 + ph * 30, -110 - ph * 140, 14 + ph * 30, 0, TAU); g.fill(); } g.restore();
      },
      frente() {}
    };
  };

  TIPOS.camilla = o => {
    const sab = o.color || '#9cc6d8', met = '#b8bcc6';
    return {
      ancho: 300, anclas: [],
      atras(g, e) {
        contacto(g, 0, 300, 0.26);
        for (const x of [-130, 120]) raya(g, [[x, 0], [x, -96]], met, 9);
        forma(g, rr(-150, -118, 300, 30, 8), met, { sombra: 4, brillo: 3, lw: 3.5 });
        forma(g, rr(-146, -150, 292, 36, 14), '#f2f2f0', { sombra: 4, brillo: 3, lw: 3.5 });
        forma(g, rr(-150, -246, 22, 150, 8), met, { sombra: 3, brillo: 2, lw: 3.5 });
        forma(g, rr(-128, -178, 80, 32, 14), '#ffffff', { sombra: 3, brillo: 2, lw: 3 });
        if (e.ocupada) forma(g, elip(-92, -196, 32, 30), '#1d1b20', { sombra: 4, brillo: 2, lw: 3 });
        forma(g, g => { g.beginPath(); g.moveTo(-70, -150); g.bezierCurveTo(-60, e.ocupada ? -206 : -170, 100, e.ocupada ? -190 : -168, 146, -152); g.lineTo(146, -116); g.lineTo(-70, -116); g.closePath(); }, sab, { sombra: 6, brillo: 4 });
      },
      frente() {}
    };
  };

  TIPOS.pastel = o => {
    const col = o.color || '#f2d4dc', crema = '#fff6f2';
    return {
      ancho: 200, anclas: [],
      atras(g) {
        forma(g, elip(0, -6, 110, 18), '#f4f4f6', { sombra: 3, brillo: 2, lw: 3.5 });
        forma(g, rr(-86, -110, 172, 100, 18), col, { sombra: 8, brillo: 5, dentro: gg => { gg.fillStyle = crema; gg.beginPath(); gg.moveTo(-90, -110); for (let x = -90; x <= 90; x += 20) gg.quadraticCurveTo(x + 10, -78, x + 20, -100); gg.lineTo(90, -120); gg.closePath(); gg.fill(); for (let k = 0; k < 7; k++) { gg.fillStyle = ['#e8485a', '#4a9ad8', '#f6d24a'][k % 3]; gg.beginPath(); gg.arc(-66 + k * 22, -40 + (k % 2) * 16, 5, 0, TAU); gg.fill(); } } });
        forma(g, elip(0, -110, 86, 16), crema, { sombra: 2, brillo: 2, lw: 3.5 });
        for (let k = 0; k < 8; k++) { const x = -60 + k * 17, y = -114 + (k % 2) * 6; forma(g, rr(x - 4, y - 38, 8, 38, 3), ['#6ab0e8', '#f2a2b8', '#f6d24a'][k % 3], { sombra: 0, brillo: 1, lw: 2.5 }); raya(g, [[x, y - 38], [x, y - 46]], '#26252c', 2.5); }
      },
      frente() {}
    };
  };

  TIPOS.foto = o => {
    const marco = o.color || '#6a4a2a';
    return {
      ancho: 220, anclas: [],
      atras(g) {
        raya(g, [[-60, 0], [0, -150], [60, 0]], '#4a3424', 8);
        forma(g, rr(-104, -340, 208, 260, 10), marco, { sombra: 6, brillo: 4 });
        forma(g, rr(-86, -322, 172, 224, 4), '#e8e2d2', { sombra: 0, brillo: 0.01, lw: 3, dentro: gg => { const gr = gg.createLinearGradient(0, -322, 0, -98); gr.addColorStop(0, '#cfd6de'); gr.addColorStop(1, '#a9b3be'); gg.fillStyle = gr; gg.fillRect(-90, -330, 180, 240); gg.fillStyle = '#3a3d48'; gg.beginPath(); gg.arc(0, -236, 40, 0, TAU); gg.fill(); gg.beginPath(); gg.moveTo(-74, -96); gg.quadraticCurveTo(-70, -186, 0, -186); gg.quadraticCurveTo(70, -186, 74, -96); gg.closePath(); gg.fill(); } });
        for (const s of [-1, 1]) forma(g, poli([[s * 104, -340], [s * 60, -340], [s * 104, -296]]), '#17161c', { sombra: 0, brillo: 0, lw: 2.5 });
      },
      frente() {}
    };
  };

  TIPOS.habito = o => {
    const col = o.color || '#e0892a';
    return {
      ancho: 200, anclas: [],
      atras(g) {
        forma(g, rr(-100, -18, 200, 18, 6), '#b89a5a', { sombra: 3, brillo: 2, lw: 3.5 });
        for (let k = 0; k < 3; k++) forma(g, rr(-82 + k * 4, -46 - k * 26, 164 - k * 8, 30, 10), tono(col, -0.08 * k), { sombra: 5, brillo: 3, lw: 3.5, dentro: gg => raya(gg, [[-60, -32 - k * 26], [60, -32 - k * 26]], tono(col, -0.25), 2.5) });
      },
      frente() {}
    };
  };

  TIPOS.huellas = o => {
    const col = o.color || '#4a3424';
    const mano = (g, x, y, r, s) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 22, 26, 0, 0, TAU); g.fill(); for (const [dx, dy, a] of [[-20, -30, -0.5], [-7, -40, -0.15], [7, -40, 0.1], [19, -32, 0.4], [30, 2, 1.1]]) { g.save(); g.translate(dx, dy); g.rotate(a); g.beginPath(); g.ellipse(0, -8, 6, 15, 0, 0, TAU); g.fill(); g.restore(); } g.restore(); };
    const pie = (g, x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 18, 38, 0, 0, TAU); g.fill(); for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(-12 + k * 6, -44 + Math.abs(k - 1) * 2, 4.5 - k * 0.5, 0, TAU); g.fill(); } g.restore(); };
    return {
      ancho: 420, anclas: [],
      atras(g, e) {
        const a = e.aparece ?? 1;
        g.save(); g.globalAlpha = 0.85 * a;
        mano(g, -150, -320, -0.3, 1); mano(g, -60, -360, 0.2, 0.9); mano(g, 60, -300, -0.1, 1.05); mano(g, 150, -350, 0.35, 0.85);
        pie(g, -100, -60, -0.2); pie(g, -20, -110, 0.15); pie(g, 70, -50, -0.1); pie(g, 140, -100, 0.2);
        g.restore();
      },
      frente() {}
    };
  };

  C.TIPOS_UTILERIA = TIPOS;
  const PROHIBIDO = ['color', 'cojin', 'maceta', 'borde', 'plazas', 'largo', 'ancho', 'alto'];
  C.utileria = (tipo, receta = {}) => {
    const f = TIPOS[tipo];
    if (!f) throw new Error(`utilería desconocida: "${tipo}". Hay: ${Object.keys(TIPOS).join(', ')}. Si falta, se agrega a mod/utileria.js con el mismo nivel de acabado, no se improvisa en la escena.`);
    const ob = f(Object.freeze({ ...receta }));
    ob.tipo = tipo; ob.receta = Object.freeze({ ...receta });
    ob.dibujar = (g, e = {}) => {
      for (const k of PROHIBIDO) if (k in e) throw new Error(`"${k}" de "${receta.id || tipo}" se fija en la receta de la historia, no al dibujar: así no cambia entre escenas.`);
      const dentro = e.dentro || [];
      if (dentro.length > ob.anclas.length) throw new Error(`"${receta.id || tipo}" tiene ${ob.anclas.length} lugar(es) y se pidieron ${dentro.length} ocupantes.`);
      g.save(); g.translate(e.x || 0, e.y || 0); g.rotate((e.rot || 0) * Math.PI / 180); g.scale((e.escala ?? 1) * (e.espejo ? -1 : 1), e.escala ?? 1);
      ob.atras(g, e);
      dentro.forEach((fn, i) => {
        if (!fn) return; const a = ob.anclas[i];
        g.save(); if (ob.interior) { ob.interior(g, i); g.clip(ob.reglaInterior || 'nonzero'); }
        g.translate(a.x, a.y); if (e.espejo) g.scale(-1, 1); if (a.rot) g.rotate(a.rot * Math.PI / 180);
        fn(g, { x: 0, y: 0, escala: a.escala ?? 1, enObjeto: true }); g.restore();
      });
      ob.frente(g, e);
      g.restore();
    };
    return ob;
  };


  C.probarUtileria = g => {
    const fallas = [];
    for (const tipo of Object.keys(TIPOS)) {
      const ob = C.utileria(tipo, {});
      for (const k of ['atras', 'frente', 'anclas', 'ancho']) if (ob[k] === undefined) fallas.push(`${tipo}: falta "${k}"`);
      const antes = JSON.stringify([g.getTransform().toJSON(), g.globalAlpha, g.globalCompositeOperation]);
      try { ob.dibujar(g, { x: -9000, y: -9000, t: 1.3, dentro: ob.anclas.map(() => () => {}) }); } catch (err) { fallas.push(`${tipo}: ${err.message}`); }
      if (JSON.stringify([g.getTransform().toJSON(), g.globalAlpha, g.globalCompositeOperation]) !== antes) fallas.push(`${tipo}: deja el lienzo cambiado (falta un g.restore, o alpha/mezcla sin regresar)`);
      if (ob.anclas.length && !ob.interior && !['sillon', 'silla', 'banca', 'asiento_avion'].includes(tipo)) fallas.push(`${tipo}: tiene ocupantes pero no "interior" (recorte); solo los asientos abiertos pueden omitirlo`);
    }
    if (fallas.length) throw new Error('utilería con fallas:\n' + fallas.join('\n'));
    return Object.keys(TIPOS).length;
  };

  C.historia = def => {
    const objs = {}, pers = {};
    for (const [id, r] of Object.entries(def.objetos || {})) objs[id] = C.utileria(r.tipo, { ...r, id });
    for (const [id, r] of Object.entries(def.personajes || {})) pers[id] = (r.v === 2 ? C.personaje2 : (C.personaje3 || C.personaje2))({ ...r, id });
    const falta = (que, id, hay) => { throw new Error(`${que} "${id}" no está en la historia. Definidos: ${Object.keys(hay).join(', ') || 'ninguno'}. Se agrega una sola vez en C.historia({...}).`); };
    return Object.freeze({ def, obj: id => objs[id] || falta('el objeto', id, objs), per: id => pers[id] || falta('el personaje', id, pers), paleta: Object.freeze({ ...(def.paleta || {}) }) });
  };
})();
