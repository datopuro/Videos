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
    if (s || b || o.dentro) {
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
    const col = o.color || '#e8c46a', metal = o.metal || '#4a4652', H = o.alto || 380, on0 = o.encendida !== false;
    return {
      ancho: 150, anclas: [],
      atras(g, e) {
        const on = e.luz != null ? e.luz > 0.01 : on0, kl = e.luz ?? 1;
        if (on) { const k = (0.92 + 0.08 * Math.sin((e.t || 0) * 2.1)) * kl; g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(0, -H + 70, 10, 0, -H + 70, 420); gr.addColorStop(0, `rgba(255,224,150,${0.42 * k})`); gr.addColorStop(1, 'rgba(255,224,150,0)'); g.fillStyle = gr; g.fillRect(-460, -H - 360, 920, 860); g.restore(); }
        contacto(g, 0, 150, 0.22);
        forma(g, rr(-46, -14, 92, 14, 7), metal, { sombra: 3 });
        forma(g, rr(-6, -H + 60, 12, H - 70, 5), metal, { sombra: 3, brillo: 3 });
        forma(g, poli([[-44, -H], [44, -H], [72, -H + 96], [-72, -H + 96]]), col, { sombra: 10, dentro: gg => { if (on) { const gr = gg.createLinearGradient(0, -H, 0, -H + 96); gr.addColorStop(0, 'rgba(255,250,220,0)'); gr.addColorStop(1, `rgba(255,250,220,${0.55 * kl})`); gg.fillStyle = gr; gg.fillRect(-80, -H, 160, 96); } } });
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

  TIPOS.baliza = o => {
    const col = o.color || '#f0c419';
    return { frente() {}, ancho: 160, anclas: [], atras(g, e) {
      forma(g, rr(-55, -300, 110, 300, 26), col, { sombra: 10, dentro: gg => { gg.fillStyle = 'rgba(0,0,0,0.12)'; gg.fillRect(20, -300, 40, 300); } });
      forma(g, rr(-40, -250, 80, 150, 8), '#5f7d5a', { sombra: 0, lw: 3.5, dentro: gg => { gg.fillStyle = '#8fb07a'; for (let i = 0; i < 9; i++) { gg.beginPath(); gg.arc(-25 + (i * 23) % 60, -230 + i * 15, 6 + (i % 3) * 3, 0, TAU); gg.fill(); } } });
      forma(g, rr(-14, -390, 28, 92, 8), '#2f3238', { sombra: 4 });
      g.save(); g.translate(60, -300); g.rotate(0.9); forma(g, rr(-55, -18, 110, 36, 12), tono(col, -0.06), { sombra: 6 }); g.restore();
    } };
  };
  TIPOS.sextante = o => {
    const col = o.color || '#c9a24a';
    return { frente() {}, ancho: 240, anclas: [], atras(g, e) {
      forma(g, gg => { gg.beginPath(); gg.moveTo(0, -260); gg.arc(0, -260, 260, Math.PI / 2 - 0.5, Math.PI / 2 + 0.5); gg.closePath(); }, col, { sombra: 8, dentro: gg => { gg.strokeStyle = tono(col, -0.3); gg.lineWidth = 3; for (let a = Math.PI / 2 - 0.48; a < Math.PI / 2 + 0.48; a += 0.06) { gg.beginPath(); gg.moveTo(Math.cos(a) * 230, -260 + Math.sin(a) * 230); gg.lineTo(Math.cos(a) * 250, -260 + Math.sin(a) * 250); gg.stroke(); } } });
      forma(g, rr(-14, -330, 28, 90, 8), '#3a3d44', { sombra: 4 }); forma(g, rr(30, -300, 120, 22, 8), '#3a3d44', { sombra: 4 });
      forma(g, gg => { gg.beginPath(); gg.arc(0, -260, 26, 0, TAU); }, tono(col, 0.15), { sombra: 2 });
    } };
  };
  TIPOS.reloj_pulsera = o => {
    const col = o.color || '#2d2f35';
    return { frente() {}, ancho: 120, anclas: [], atras(g, e) {
      forma(g, rr(-30, -190, 60, 190, 18), col, { sombra: 4 });
      forma(g, gg => { gg.beginPath(); gg.arc(0, -95, 52, 0, TAU); }, '#b8bcc4', { sombra: 6 });
      forma(g, gg => { gg.beginPath(); gg.arc(0, -95, 40, 0, TAU); }, '#f4f1e6', { sombra: 0, brillo: 0, dentro: gg => { gg.strokeStyle = '#222'; gg.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; gg.beginPath(); gg.moveTo(Math.cos(a) * 32, -95 + Math.sin(a) * 32); gg.lineTo(Math.cos(a) * 37, -95 + Math.sin(a) * 37); gg.stroke(); } } });
      const t = e.t || 0, a1 = t * 6.28 / 60 - Math.PI / 2, a2 = 1.3; g.strokeStyle = '#1c1c22'; g.lineCap = 'round';
      g.lineWidth = 6; g.beginPath(); g.moveTo(0, -95); g.lineTo(Math.cos(a2) * 22, -95 + Math.sin(a2) * 22); g.stroke();
      g.lineWidth = 3; g.strokeStyle = '#c0392b'; g.beginPath(); g.moveTo(0, -95); g.lineTo(Math.cos(a1) * 34, -95 + Math.sin(a1) * 34); g.stroke();
    } };
  };
  TIPOS.bengala = o => {
    const col = o.color || '#c0392b';
    return { frente() {}, ancho: 80, anclas: [], atras(g, e) {
      forma(g, rr(-14, -200, 28, 200, 8), col, { sombra: 4, dentro: gg => { gg.fillStyle = '#f1e6c8'; gg.fillRect(-14, -150, 28, 30); } });
      const f = e.fuego ?? 0, t = e.t || 0;
      if (f > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const r = 60 + 30 * f + Math.sin(t * 40) * 6, gr = g.createRadialGradient(0, -215, 0, 0, -215, r * 3); gr.addColorStop(0, `rgba(255,240,220,${f})`); gr.addColorStop(0.25, `rgba(255,90,60,${0.8 * f})`); gr.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, -215, r * 3, 0, TAU); g.fill(); g.restore(); }
    } };
  };
  TIPOS.velero = o => {
    const col = o.color || '#3a3340', franja = o.franja || '#b5523b', vela = o.vela || '#f1ead8', L = 980, agua = o.agua, DK = -150;
    const casco = g => { g.beginPath(); g.moveTo(-L / 2, DK - 26); g.lineTo(L / 2 + 70, DK - 40); g.quadraticCurveTo(L / 2 - 10, 10, L / 2 - 170, 44); g.lineTo(-L / 2 + 90, 44); g.quadraticCurveTo(-L / 2 - 20, 10, -L / 2, DK - 26); g.closePath(); };
    return {
      ancho: L, anclas: [{ x: -230, y: DK + 6, escala: 0.8 }, { x: 40, y: DK + 6, escala: 0.8 }, { x: 250, y: DK + 6, escala: 0.8 }],
      interior(g) { g.beginPath(); g.rect(-L, -3000, L * 2, 3000 + DK - 40); },
      atras(g, e) {
        const t = e.t || 0, inf = 1 + Math.sin(t * 1.2) * 0.04;
        if (o.roto) {
          for (const [x, h, r] of [[-150, 170, -0.25], [190, 120, 0.3]]) { g.save(); g.translate(x, DK); g.rotate(r); forma(g, poli([[-9, 0], [9, 0], [12, -h], [2, -h + 22], [-6, -h - 8]]), '#6b4a34', { sombra: 4, brillo: 3 }); g.restore(); }
          if (o.palo) { forma(g, rr(-109, DK - 330, 18, 330, 6), '#6b4a34', { sombra: 4, brillo: 3 }); const inf = 1 + Math.sin((e.t || 0) * 1.3) * 0.05; forma(g, gg => { gg.beginPath(); gg.moveTo(-96, DK - 315); gg.quadraticCurveTo(60 * inf, DK - 250, 120, DK - 100); gg.lineTo(-96, DK - 110); gg.closePath(); }, vela, { sombra: 14 }); }
          forma(g, rr(-40, DK - 96, 170, 70, 10), '#8a5a3b', { sombra: 8 }); for (const x of [-10, 50]) forma(g, rr(x, DK - 78, 34, 30, 6), '#dbe9f2', { sombra: 0, brillo: 0, lw: 3.5 });
          return;
        }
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
        if (tipo === 'palma') {
          for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.46 + sw * 0.01, L2 = H * 0.36, x0 = sw * 2, y0 = -H * 0.64, cx = x0 + Math.cos(a) * L2 * 0.6, cy = y0 + Math.sin(a) * L2 * 0.6 - 40, ex = x0 + Math.cos(a) * L2, ey = y0 + Math.sin(a) * L2 * 0.7 + 60;
            forma(g, gg => { gg.beginPath(); gg.moveTo(x0, y0); gg.quadraticCurveTo(cx - 30, cy - 30, ex, ey); gg.quadraticCurveTo(cx + 30, cy + 26, x0, y0 + 10); gg.closePath(); }, i % 2 ? col : tono(col, 0.1), { sombra: 8, brillo: 0, dentro: gg => raya(gg, [[x0, y0], [cx, cy, ex, ey]], frio(col, 0.3), 3) }); }
          for (const [x, y] of [[-14, -H * 0.62], [12, -H * 0.61], [0, -H * 0.6]]) forma(g, elip(x + sw * 2, y, 15, 15), '#6b4a2a', { sombra: 4, lw: 3.5 });
        }
        else if (tipo === 'pino') { for (let i = 0; i < 4; i++) { const y = -H * 0.26 - i * H * 0.17, w = 190 - i * 34; forma(g, poli([[sw * (i + 1) * 0.3, y - H * 0.3], [w, y], [-w, y]]), i % 2 ? col : tono(col, 0.08), { sombra: 12, brillo: 0 }); } }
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

  /* ---- Agregados 26 nov 2026 (historia de Amelia Earhart): radio, papeles, barco, aviones, isla y oficina. ----
     Papeles con letra: la letra a mano usa la fuente "Caveat" (módulo letra_mano); lo mecanografiado, monoespaciada.
     Opciones que sí cambian al dibujar: abierto, escrito, prog, texto, hora, nivel, aguja, luz, sello, abierta, viejo. */
  const MANO = '"Caveat", cursive', MAQ = '"DejaVu Sans Mono", "Liberation Mono", monospace';
  const letra = (g, s, x, y, tam, col, o = {}) => { g.save(); g.font = `${o.peso || 700} ${tam}px ${o.fuente || MANO}`; g.textAlign = o.al || 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = col; if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = 0; y = 0; } if (o.max) g.fillText(s, x, y, o.max); else g.fillText(s, x, y); g.restore(); };
  const parcial = (g, s, x, y, tam, col, u, o = {}) => { if (u <= 0) return 0; g.save(); g.font = `${o.peso || 700} ${tam}px ${o.fuente || MANO}`; const w = g.measureText(s).width; g.beginPath(); g.rect(x - 4, y - tam * 1.2, (w + 8) * Math.min(1, u), tam * 1.7); g.clip(); letra(g, s, x, y, tam, col, o); g.restore(); return x + w * Math.min(1, u); };
  const papelHoja = (g, x, y, w, h, col, o = {}) => forma(g, o.dobleces ? (gg => { gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x + w, y + 3); gg.lineTo(x + w - 2, y + h); gg.lineTo(x + 2, y + h - 2); gg.closePath(); }) : rr(x, y, w, h, 4), col, { sombra: o.sombra ?? 5, brillo: 0, lw: o.lw ?? 3.5, dentro: o.dentro });
  const amarillear = (col, k) => C.mezclaColor ? C.mezclaColor(col, '#d9bf7f', k) : col;

  TIPOS.radio_consola_1937 = o => {
    const col = o.color || '#6e4127', tela = o.tela || '#c9a46a', W = 250, H = 430;
    return {
      ancho: W, anclas: [],
      dial: [0, -H + 170],
      atras(g, e) {
        const luz = e.luz ?? 0.8, ag = e.aguja ?? 0.5, t = e.t || 0;
        contacto(g, 0, W * 1.15);
        for (const s of [-1, 1]) forma(g, poli([[s * 92, -40], [s * 108, -40], [s * 104, 0], [s * 94, 0]]), tono(col, -0.3), { sombra: 2, brillo: 0 });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-W / 2, -36); gg.lineTo(-W / 2, -H + 110); gg.quadraticCurveTo(-W / 2, -H, 0, -H); gg.quadraticCurveTo(W / 2, -H, W / 2, -H + 110); gg.lineTo(W / 2, -36); gg.closePath(); }, col, { sombra: 14, dentro: gg => { for (const x of [-W / 2 + 18, W / 2 - 18]) raya(gg, [[x, -60], [x, -H + 120]], tono(col, 0.18), 4); raya(gg, [[-W / 2 + 30, -H + 60], [0, -H + 24, W / 2 - 30, -H + 60]], tono(col, 0.2), 3); } });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-82, -H + 250); gg.lineTo(-82, -H + 120); gg.quadraticCurveTo(-82, -H + 52, 0, -H + 50); gg.quadraticCurveTo(82, -H + 52, 82, -H + 120); gg.lineTo(82, -H + 250); gg.closePath(); }, tela, { sombra: 6, lw: 4, dentro: gg => { gg.fillStyle = frio(tela, 0.25); for (let y = -H + 60; y < -H + 250; y += 8) gg.fillRect(-90, y, 180, 2); for (const x of [-48, -16, 16, 48]) raya(gg, [[x, -H + 250], [x * 0.9, -H + 80]], tono(col, -0.15), 9); } });
        forma(g, rr(-74, -H + 262, 148, 42, 10), '#2c2018', { sombra: 0, brillo: 0, lw: 4, dentro: gg => {
          const gr = gg.createLinearGradient(0, -H + 262, 0, -H + 304); gr.addColorStop(0, `rgba(255,214,120,${0.25 + 0.75 * luz})`); gr.addColorStop(1, `rgba(220,140,50,${0.2 + 0.7 * luz})`); gg.fillStyle = gr; gg.fillRect(-74, -H + 262, 148, 42);
          for (let i = 0; i <= 10; i++) raya(gg, [[-62 + i * 12.4, -H + 268], [-62 + i * 12.4, -H + (i % 2 ? 274 : 280)]], 'rgba(60,30,10,0.7)', 2);
          gg.font = `600 11px ${MAQ}`; gg.fillStyle = 'rgba(60,30,10,0.8)'; gg.textAlign = 'center'; for (const [i, n] of [[1, '55'], [4, '80'], [7, '120'], [9, '160']]) gg.fillText(n, -62 + i * 12.4, -H + 296);
          const nx = -62 + ag * 124; raya(gg, [[nx, -H + 264], [nx, -H + 302]], '#b0201a', 3);
        } });
        for (const [x, r] of [[-70, 20], [0, 16], [70, 20]]) forma(g, elip(x, -H + 340, r, r), '#3a2a20', { sombra: 4, lw: 3.5, dentro: gg => raya(gg, [[x, -H + 340], [x + Math.cos(t * 0.3 + x) * r * 0.7, -H + 340 + Math.sin(t * 0.3 + x) * r * 0.7]], '#e8d6a8', 3) });
        forma(g, rr(-W / 2 + 6, -90, W - 12, 54, 8), tono(col, -0.12), { sombra: 5, dentro: gg => raya(gg, [[-60, -64], [60, -64]], frio(col, 0.3), 2.5) });
        if (luz > 0.02) { g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(0, -H + 283, 10, 0, -H + 283, 260); gr.addColorStop(0, `rgba(255,190,100,${0.4 * luz})`); gr.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gr; g.fillRect(-280, -H + 20, 560, 520); g.restore(); }
      },
      frente() {}
    };
  };

  TIPOS.cuaderno = o => {
    const tapa = o.color || '#7a2f2f', hoja = o.hoja || '#f4eedb', tinta = o.tinta || '#2a3a7a', W = 230, H = 300, lineas = o.lineas || [];
    const ob = {
      ancho: W * 2, anclas: [], punta: null,
      atras(g, e) {
        const ab = C.clamp(e.abierto ?? 1), vj = e.viejo || 0, pap = amarillear(hoja, vj * 0.8), esc = e.escrito || [];
        contacto(g, 0, W * 2.2, 0.22);
        if (ab < 0.5) {
          forma(g, rr(-W / 2, -H, W, H, 10), tapa, { sombra: 10, dentro: gg => { raya(gg, [[-W / 2 + 18, -H + 4], [-W / 2 + 18, -4]], tono(tapa, -0.25), 6); forma(gg, rr(-60, -H + 70, 120, 52, 6), amarillear('#efe6cc', vj), { sombra: 0, brillo: 0, lw: 3 }); raya(gg, [[-42, -H + 90], [42, -H + 90]], 'rgba(40,40,60,0.4)', 2); raya(gg, [[-42, -H + 104], [30, -H + 104]], 'rgba(40,40,60,0.4)', 2); } });
          const u = ab / 0.5; if (u > 0.02) { g.save(); g.translate(-W / 2, 0); g.scale(1 - u, 1); forma(g, rr(0, -H, W, H, 10), tono(tapa, 0.08), { sombra: 6 }); g.restore(); }
          ob.punta = null; return;
        }
        const u = (ab - 0.5) / 0.5;
        forma(g, rr(-W - 10, -H - 8, W * 2 + 20, H + 16, 12), tapa, { sombra: 8 });
        g.save(); g.translate(0, 0); g.scale(u, 1); papelHoja(g, -W, -H, W, H, tono(pap, -0.03), { sombra: 4 }); g.restore();
        papelHoja(g, 0, -H, W, H, pap, { sombra: 4, dentro: gg => { for (let y = -H + 58; y < -12; y += 26) raya(gg, [[8, y], [W - 8, y]], 'rgba(90,130,190,0.35)', 1.6); raya(gg, [[34, -H + 6], [34, -8]], 'rgba(200,70,70,0.4)', 1.6); } });
        if (u > 0.6) { g.save(); g.globalAlpha = (u - 0.6) / 0.4; for (let y = -H + 58; y < -12; y += 26) raya(g, [[-W + 8, y], [-8, y]], 'rgba(90,130,190,0.3)', 1.6); g.restore(); }
        raya(g, [[0, -H + 4], [0, -4]], 'rgba(40,30,20,0.35)', 3);
        let fin = null;
        lineas.forEach((s, i) => { const k = C.clamp(esc[i] ?? 0); if (k <= 0) return; const y = -H + 82 + i * 52, x = 42, tam = s.length > 18 ? 25 : 30; const xf = parcial(g, s, x, y, tam, vj ? amarillear(tinta, vj * 0.3) : tinta, k, { rot: -0.03 }); if (k < 1) fin = [xf, y - 6]; });
        if (fin) { const m = g.getTransform(); ob.punta = [m.a * fin[0] + m.c * fin[1] + m.e, m.b * fin[0] + m.d * fin[1] + m.f]; } else ob.punta = null;
      },
      frente() {}
    };
    return ob;
  };

  TIPOS.lapiz = o => {
    const col = o.color || '#e8b62c';
    return {
      ancho: 150, anclas: [],
      atras(g) {
        forma(g, poli([[0, 0], [16, -10], [16, -150], [-6, -150], [-6, -10]]), col, { sombra: 4, lw: 3.5, dentro: gg => raya(gg, [[5, -14], [5, -146]], tono(col, -0.2), 2) });
        forma(g, poli([[0, 0], [16, -10], [-6, -10]]), '#e9cfa2', { sombra: 0, brillo: 0, lw: 3 });
        forma(g, poli([[0, 0], [5, -3], [-1, -3]]), '#333', { sombra: 0, brillo: 0, lw: 0 });
        forma(g, rr(-7, -170, 24, 22, 4), '#e58a8a', { sombra: 2, lw: 3 });
        forma(g, rr(-7, -152, 24, 8, 2), '#b9b9b9', { sombra: 0, lw: 2.5 });
      },
      frente() {}
    };
  };

  TIPOS.cajon = o => {
    const col = o.color || '#8a5a36', W = 330, H = 340;
    return {
      ancho: W, anclas: [{ x: 0, y: -H + 64, escala: 1 }],
      interior(g, i, e) { g.beginPath(); g.rect(-W / 2 + 30, -H - 400, W - 60, 460); },
      atras(g, e) {
        const ab = C.clamp(e.abierta || 0);
        contacto(g, 0, W * 1.1);
        forma(g, rr(-W / 2, -H, W, H - 20, 8), col, { sombra: 12 });
        forma(g, rr(-W / 2 - 10, -H - 16, W + 20, 22, 6), tono(col, 0.08), { sombra: 4 });
        for (const y of [-H + 150, -H + 250]) { forma(g, rr(-W / 2 + 16, y, W - 32, 84, 6), tono(col, -0.06), { sombra: 5, lw: 3.5 }); forma(g, rr(-26, y + 36, 52, 12, 5), '#d7c08a', { sombra: 0, brillo: 0, lw: 2.5 }); }
        for (const s of [-1, 1]) forma(g, rr(s * (W / 2 - 22) - 8, -20, 16, 20, 4), tono(col, -0.3), { sombra: 0, brillo: 0 });
        if (ab > 0.01) forma(g, rr(-W / 2 + 26, -H + 22 - ab * 34, W - 52, 70 + ab * 34, 4), '#5a3c22', { sombra: 0, brillo: 0, lw: 3.5, dentro: gg => { const gr = gg.createLinearGradient(0, -H - 60, 0, -H + 80); gr.addColorStop(0, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(90,60,30,0.6)'); gg.fillStyle = gr; gg.fillRect(-W, -H - 60, W * 2, 160); } });
      },
      frente(g, e) {
        const ab = C.clamp(e.abierta || 0), y = -H + 24 + ab * 26, s = 1 + ab * 0.08;
        g.save(); g.translate(0, y); g.scale(s, s);
        forma(g, rr(-W / 2 + 16, 0, W - 32, 92, 6), tono(col, -0.02), { sombra: 6, lw: 4, dentro: gg => raya(gg, [[-W / 2 + 34, 14], [W / 2 - 34, 14]], tono(col, 0.18), 3) });
        forma(g, rr(-26, 40, 52, 12, 5), '#d7c08a', { sombra: 0, brillo: 0, lw: 2.5 });
        g.restore();
      }
    };
  };

  TIPOS.periodico = o => {
    const pap = o.hoja || '#ece4d0', W = 420, H = 560, tit = o.titular || 'TITULAR';
    return {
      ancho: W, anclas: [],
      atras(g) {
        contacto(g, 0, W * 1.1, 0.2);
        papelHoja(g, -W / 2, -H, W, H, pap, { sombra: 6, dobleces: true, dentro: gg => {
          letra(gg, 'LA GACETA DEL DÍA', 0, -H + 52, 40, '#222', { fuente: 'Georgia, serif', peso: 800, al: 'center', max: W - 40 });
          raya(gg, [[-W / 2 + 16, -H + 66], [W / 2 - 16, -H + 66]], '#333', 3); letra(gg, '3 DE JULIO DE 1937', 0, -H + 84, 14, '#444', { fuente: MAQ, peso: 600, al: 'center' }); raya(gg, [[-W / 2 + 16, -H + 92], [W / 2 - 16, -H + 92]], '#333', 1.5);
          const pal = tit.split(' '), r = [[], []]; let n = 0; for (const w of pal) { if (n < Math.ceil(tit.length / 2) && r[1].length === 0) r[0].push(w); else r[1].push(w); n += w.length + 1; }
          r.forEach((x, i) => letra(gg, x.join(' '), 0, -H + 146 + i * 50, 42, '#111', { fuente: 'Georgia, serif', peso: 900, al: 'center', max: W - 40 }));
          for (let c = 0; c < 3; c++) for (let j = 0; j < 14; j++) { const x0 = -W / 2 + 20 + c * 130; if (c === 1 && j < 7) continue; raya(gg, [[x0, -H + 230 + j * 20], [x0 + 112 - (j % 5 === 4 ? 40 : 0), -H + 230 + j * 20]], 'rgba(40,40,40,0.4)', 4); }
          forma(gg, rr(-W / 2 + 150, -H + 222, 112, 130, 3), '#cfc6b0', { sombra: 0, brillo: 0, lw: 2.5, dentro: g2 => { raya(g2, [[-W / 2 + 160, -H + 300], [-W / 2 + 190, -H + 260, -W / 2 + 230, -H + 290]], '#8a826e', 3); g2.fillStyle = '#8a826e'; g2.beginPath(); g2.arc(-W / 2 + 240, -H + 250, 5, 0, TAU); g2.fill(); } });
        } });
      },
      frente() {}
    };
  };

  TIPOS.reloj_pared = o => {
    const col = o.color || '#6b4528', R = 62;
    return {
      ancho: 150, anclas: [],
      atras(g, e) {
        const h = e.hora ?? 7.7, cy = -R - 10;
        forma(g, elip(0, cy, R + 12, R + 12), col, { sombra: 6 });
        forma(g, elip(0, cy, R, R), '#f3ead2', { sombra: 3, brillo: 0, lw: 3.5, dentro: gg => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; raya(gg, [[Math.sin(a) * R * 0.78, cy - Math.cos(a) * R * 0.78], [Math.sin(a) * R * 0.92, cy - Math.cos(a) * R * 0.92]], '#3a3030', i % 3 ? 2.5 : 5); } } });
        const ah = (h % 12) / 12 * TAU, am = (h % 1) * TAU;
        raya(g, [[0, cy], [Math.sin(ah) * R * 0.5, cy - Math.cos(ah) * R * 0.5]], '#1d1b22', 7);
        raya(g, [[0, cy], [Math.sin(am) * R * 0.78, cy - Math.cos(am) * R * 0.78]], '#1d1b22', 4.5);
        forma(g, elip(0, cy, 6, 6), '#1d1b22', { sombra: 0, brillo: 0, lw: 0 });
      },
      frente() {}
    };
  };

  TIPOS.libreta = o => {
    const pap = o.hoja || '#f1ead6', W = 300, H = 380, lineas = o.lineas || [];
    return {
      ancho: W * 2, anclas: [],
      atras(g, e) {
        const k = e.prog ?? 1;
        contacto(g, 0, W * 2.1, 0.2);
        forma(g, rr(-W - 8, -H - 8, W * 2 + 16, H + 16, 8), '#2e3a4a', { sombra: 6 });
        for (const x0 of [-W, 0]) papelHoja(g, x0, -H, W, H, pap, { sombra: 3, dentro: gg => { for (let y = -H + 40; y < -10; y += 30) raya(gg, [[x0 + 6, y], [x0 + W - 6, y]], 'rgba(80,110,160,0.3)', 1.5); raya(gg, [[x0 + 70, -H + 6], [x0 + 70, -6]], 'rgba(80,110,160,0.35)', 1.5); } });
        const n = lineas.length;
        lineas.forEach((s, i) => { const u = C.clamp(k * n - i); const [h, txt] = s.split('|'); const x0 = i < 8 ? -W : 0, y = -H + 64 + (i % 8) * 30 + 24; parcial(g, h, x0 + 10, y, 24, '#333', u); parcial(g, txt || '', x0 + 80, y, 24, '#24346a', u); });
      },
      frente() {}
    };
  };

  TIPOS.teletipo = o => {
    const pap = o.hoja || '#f6efcf', W = 860;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const txt = (e.texto || '').toUpperCase(), hora = e.hora || '', k = C.clamp(e.prog ?? 1), tam = 40;
        g.save(); g.font = `700 ${tam}px ${MAQ}`;
        const pal = txt.split(' '), rs = []; let r = '';
        for (const w of pal) { if (g.measureText(r ? r + ' ' + w : w).width > W - 90) { rs.push(r); r = w; } else r = r ? r + ' ' + w : w; }
        if (r) rs.push(r); g.restore();
        const H = 140 + rs.length * 56;
        contacto(g, 0, W, 0.2);
        papelHoja(g, -W / 2, -H, W, H, pap, { sombra: 5, dentro: gg => { for (const x of [-W / 2 + 18, W / 2 - 18]) for (let y = -H + 20; y < -6; y += 34) { gg.beginPath(); gg.arc(x, y, 6, 0, TAU); gg.fillStyle = 'rgba(90,80,60,0.4)'; gg.fill(); } raya(gg, [[-W / 2 + 44, -H + 76], [W / 2 - 44, -H + 76]], 'rgba(120,40,40,0.5)', 2); } });
        letra(g, hora, -W / 2 + 46, -H + 60, 34, '#9a2a22', { fuente: MAQ, peso: 800 });
        letra(g, o.cabeza || 'REGISTRO DE RADIO', W / 2 - 46, -H + 60, 22, '#6a5a40', { fuente: MAQ, peso: 600, al: 'right' });
        const total = rs.reduce((a, s) => a + s.length, 0); let usado = 0;
        rs.forEach((s, i) => { const u = C.clamp((k * total - usado) / s.length); usado += s.length; parcial(g, s, -W / 2 + 46, -H + 136 + i * 56, tam, '#1d1b22', u, { fuente: MAQ, peso: 700 }); });
      },
      frente() {}
    };
  };

  TIPOS.avion_bimotor = o => {
    const col = o.color || '#c9ced6', L2 = 940;
    const helice = (g, x, y, t) => { forma(g, elip(x, y, 22, 36), tono(col, -0.15), { sombra: 4 }); g.save(); g.globalAlpha = 0.35; forma(g, elip(x - 8, y, 7, 110), '#9aa2ad', { sombra: 0, brillo: 0, lw: 2 }); g.restore(); for (let i = 0; i < 2; i++) { const a = t * 40 + i * Math.PI; raya(g, [[x - 8, y], [x - 8, y + Math.sin(a) * 104]], 'rgba(60,60,70,0.55)', 6); } };
    return {
      ancho: L2, anclas: [],
      atras(g, e) {
        const t = e.t || 0;
        forma(g, poli([[L2 * 0.36, -130], [L2 * 0.44, -250], [L2 * 0.49, -250], [L2 * 0.48, -120]]), tono(col, -0.06), { sombra: 8 });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-L2 * 0.5, -110); gg.quadraticCurveTo(-L2 * 0.46, -170, -L2 * 0.32, -176); gg.lineTo(L2 * 0.3, -150); gg.quadraticCurveTo(L2 * 0.47, -140, L2 * 0.5, -118); gg.quadraticCurveTo(L2 * 0.4, -96, L2 * 0.2, -88); gg.lineTo(-L2 * 0.3, -60); gg.quadraticCurveTo(-L2 * 0.48, -64, -L2 * 0.5, -110); gg.closePath(); }, col, { sombra: 16, dentro: gg => {
          raya(gg, [[-L2 * 0.46, -122], [L2 * 0.46, -122]], tono(col, 0.25), 3);
          for (const x of [-0.2, 0.0, 0.2]) raya(gg, [[L2 * x, -172], [L2 * x, -70]], frio(col, 0.2), 2);
          for (const x of [-0.12, -0.02, 0.08]) forma(gg, rr(L2 * x, -150, 30, 22, 7), '#46586e', { sombra: 0, brillo: 0, lw: 3 });
          forma(gg, poli([[-L2 * 0.44, -150], [-L2 * 0.36, -172], [-L2 * 0.3, -170], [-L2 * 0.33, -146]]), '#46586e', { sombra: 0, brillo: 0, lw: 3 });
        } });
        forma(g, poli([[-L2 * 0.2, -96], [L2 * 0.06, -100], [L2 * 0.1, -86], [-L2 * 0.22, -80]]), tono(col, -0.12), { sombra: 5 });
        forma(g, rr(-L2 * 0.26, -118, L2 * 0.16, 46, 20), tono(col, 0.05), { sombra: 8, dentro: gg => raya(gg, [[-L2 * 0.24, -100], [-L2 * 0.12, -100]], frio(col, 0.3), 2.5) });
        helice(g, -L2 * 0.27, -95, t);
        if (e.ruedas) { forma(g, poli([[-L2 * 0.17, -74], [-L2 * 0.15, -20], [-L2 * 0.13, -74]]), '#5a5f68', { sombra: 0, brillo: 0, lw: 3 }); forma(g, elip(-L2 * 0.15, -14, 18, 18), '#2b2b30', { sombra: 4, lw: 3.5 }); forma(g, elip(L2 * 0.44, -100, 8, 8), '#2b2b30', { sombra: 0, lw: 3 }); }
        forma(g, poli([[L2 * 0.38, -126], [L2 * 0.5, -132], [L2 * 0.5, -118], [L2 * 0.4, -114]]), tono(col, -0.1), { sombra: 4 });
      },
      frente() {}
    };
  };

  const indicador = (g, R, valor, marcas, etiqueta, col, o = {}) => {
    forma(g, elip(0, -R - 20, R + 22, R + 22), '#2b2a2e', { sombra: 8 });
    forma(g, elip(0, -R - 20, R, R), '#131316', { sombra: 0, brillo: 0, lw: 4, dentro: gg => {
      const a0 = o.a0 ?? -2.3, a1 = o.a1 ?? 2.3, cy = -R - 20;
      marcas.forEach(([u, txt], i) => { const a = a0 + (a1 - a0) * u; raya(gg, [[Math.sin(a) * R * 0.82, cy - Math.cos(a) * R * 0.82], [Math.sin(a) * R * 0.95, cy - Math.cos(a) * R * 0.95]], '#e8e4d8', 5); if (txt) letra(gg, txt, Math.sin(a) * R * 0.62, cy - Math.cos(a) * R * 0.62 + 12, R * 0.15, '#e8e4d8', { fuente: MAQ, peso: 700, al: 'center' }); });
      for (let i = 0; i <= 20; i++) { const a = a0 + (a1 - a0) * i / 20; raya(gg, [[Math.sin(a) * R * 0.88, cy - Math.cos(a) * R * 0.88], [Math.sin(a) * R * 0.95, cy - Math.cos(a) * R * 0.95]], 'rgba(232,228,216,0.6)', 2); }
      if (o.rojo) { gg.beginPath(); gg.arc(0, cy, R * 0.9, -Math.PI / 2 + a0, -Math.PI / 2 + a0 + (a1 - a0) * o.rojo); gg.strokeStyle = 'rgba(220,60,50,0.85)'; gg.lineWidth = R * 0.08; gg.stroke(); }
      letra(gg, etiqueta, 0, cy + R * 0.46, R * 0.13, '#e8e4d8', { fuente: MAQ, peso: 700, al: 'center' });
      const a = a0 + (a1 - a0) * valor; raya(gg, [[-Math.sin(a) * R * 0.15, cy + Math.cos(a) * R * 0.15], [Math.sin(a) * R * 0.86, cy - Math.cos(a) * R * 0.86]], col, R * 0.05);
      forma(gg, elip(0, cy, R * 0.08, R * 0.08), '#555', { sombra: 0, brillo: 0, lw: 2 });
      gg.save(); gg.globalAlpha = 0.12; gg.fillStyle = '#fff'; gg.beginPath(); gg.ellipse(-R * 0.3, cy - R * 0.4, R * 0.5, R * 0.3, -0.6, 0, TAU); gg.fill(); gg.restore();
    } });
  };
  TIPOS.aguja_gasolina = o => ({ ancho: 340, anclas: [], atras(g, e) { indicador(g, 150, C.clamp(e.nivel ?? 0.3), [[0, '0'], [0.5, '½'], [1, '1']], 'GASOLINA', '#ffb43a', { rojo: 0.18 }); }, frente() {} });
  TIPOS.altimetro = o => ({ ancho: 340, anclas: [], atras(g, e) { const m = []; for (let i = 0; i < 10; i++) m.push([i / 10, String(i)]); indicador(g, 150, ((e.metros ?? 300) / 1000) % 1, m, 'ALTITUD', '#f2f2f2', { a0: 0, a1: TAU * 0.999 }); }, frente() {} });

  TIPOS.barco_guardacostas = o => {
    const casco = o.color || '#f1efe8', obra = o.obra || '#e6e1d2', chim = o.chimenea || '#c9a86a', L2 = 1400;
    return {
      ancho: L2, anclas: [],
      chimeneas: [[-60, -560], [90, -560]], lampara: [-380, -720],
      atras(g, e) {
        for (const x of [-380, 380]) forma(g, rr(x - 7, -720, 14, 480, 5), '#6a6560', { sombra: 3, brillo: 0 });
        raya(g, [[-380, -700], [-700, -250]], '#555', 2); raya(g, [[-380, -700], [0, -480]], '#555', 2); raya(g, [[380, -700], [0, -480]], '#555', 2); raya(g, [[380, -700], [690, -260]], '#555', 2);
        forma(g, rr(-400, -742, 40, 30, 6), '#3d3d44', { sombra: 3, lw: 3.5 });
        for (const [x] of [[-60], [90]]) forma(g, rr(x - 42, -560, 84, 230, 10), chim, { sombra: 9, dentro: gg => { forma(gg, rr(x - 42, -560, 84, 30, 6), '#2b2b2e', { sombra: 0, brillo: 0, lw: 3 }); raya(gg, [[x - 26, -510], [x - 26, -340]], tono(chim, 0.2), 3); } });
        forma(g, rr(-340, -380, 560, 150, 10), obra, { sombra: 10, dentro: gg => { for (let i = 0; i < 3; i++) forma(gg, rr(-290 + i * 120, -340, 70, 40, 6), '#46586e', { sombra: 0, brillo: 0, lw: 3 }); } });
        forma(g, rr(-460, -470, 230, 100, 8), obra, { sombra: 8, dentro: gg => { for (let i = 0; i < 4; i++) forma(gg, rr(-440 + i * 52, -450, 36, 30, 5), '#46586e', { sombra: 0, brillo: 0, lw: 3 }); } });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-L2 / 2, -270); gg.lineTo(L2 / 2 - 70, -280); gg.quadraticCurveTo(L2 / 2 + 10, -282, L2 / 2 + 30, -300); gg.lineTo(L2 / 2 - 80, 40); gg.lineTo(-L2 / 2 + 70, 40); gg.quadraticCurveTo(-L2 / 2 - 10, -90, -L2 / 2, -270); gg.closePath(); }, casco, { sombra: 16, dentro: gg => { raya(gg, [[-L2 / 2 + 10, -230], [L2 / 2 - 30, -240]], tono(casco, -0.2), 3); forma(gg, rr(-L2, -50, L2 * 2, 100, 0), '#4a5560', { sombra: 0, brillo: 0, lw: 0 }); } });
        raya(g, [[-L2 / 2 + 6, -286], [L2 / 2 - 60, -296]], '#6a6560', 3);
      },
      frente() {}
    };
  };

  TIPOS.humo_negro = o => {
    const col = o.color || '#2a2a2e';
    return {
      ancho: 400, anclas: [],
      atras(g, e) {
        const t = e.t || 0, k = C.clamp(e.fuerza ?? 1), vx = e.viento ?? 1;
        if (k <= 0.01) return;
        g.save(); g.globalAlpha = 0.92;
        for (let i = 0; i < 16; i++) { const f = (((t * 0.32 + i / 16) % 1) + 1) % 1, y = -f * 900, x = f * f * 600 * vx + Math.sin(t * 1.3 + i * 2.1) * 30 * f, r = (28 + f * 150) * (0.5 + 0.5 * k), a = (1 - f) * k; if (a < 0.03) continue; g.globalAlpha = a * 0.9; masa(g, [[x, y, r], [x + r * 0.5, y - r * 0.3, r * 0.7], [x - r * 0.4, y + r * 0.2, r * 0.6]], f < 0.2 ? col : tono(col, f * 0.25), { lw: 0, sombra: 10 }); }
        g.restore();
      },
      frente() {}
    };
  };

  TIPOS.pulso_morse = o => {
    const col = o.color || '#3d3d44';
    return {
      ancho: 80, anclas: [],
      atras(g, e) {
        const u = e.luz || 0;
        forma(g, rr(-26, -64, 52, 64, 8), col, { sombra: 4 });
        forma(g, elip(0, -34, 18, 18), u > 0.05 ? `rgb(255,${Math.round(230 + 25 * u)},${Math.round(160 + 90 * u)})` : '#a9a89a', { sombra: 0, brillo: 3, lw: 3.5 });
        for (let i = -1; i <= 1; i++) raya(g, [[-24, -34 + i * 12], [-16, -34 + i * 12]], tono(col, 0.2), 3);
      },
      frente() {}
    };
  };

  TIPOS.mapa = o => {
    const pap = o.hoja || '#e9e1c6', W = 900, H = 1200, isla = [0, -600];
    const ob = {
      ancho: W, anclas: [], isla,
      atras(g, e) {
        const k = C.clamp(e.linea ?? 1), br = e.brillo || 0;
        contacto(g, 0, W * 1.1, 0.2);
        papelHoja(g, -W / 2, -H, W, H, pap, { sombra: 6, dentro: gg => {
          for (let x = -W / 2 + 60; x < W / 2; x += 120) raya(gg, [[x, -H + 10], [x, -10]], 'rgba(60,90,130,0.25)', 2);
          for (let y = -H + 60; y < 0; y += 120) raya(gg, [[-W / 2 + 10, y], [W / 2 - 10, y]], 'rgba(60,90,130,0.25)', 2);
          for (let i = 0; i < 40; i++) { const x = -W / 2 + 40 + C.hash(i * 3.7) * (W - 80), y = -H + 60 + C.hash(i * 5.1) * (H - 120); letra(gg, String(Math.floor(C.hash(i) * 3000 + 1000)), x, y, 16, 'rgba(60,90,130,0.35)', { fuente: MAQ, peso: 600 }); }
          gg.save(); gg.translate(W / 2 - 150, -H + 170); for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; raya(gg, [[Math.sin(a) * 80, -Math.cos(a) * 80], [Math.sin(a) * (i % 4 ? 92 : 108), -Math.cos(a) * (i % 4 ? 92 : 108)]], 'rgba(120,50,40,0.5)', 2); } gg.beginPath(); gg.arc(0, 0, 80, 0, TAU); gg.strokeStyle = 'rgba(120,50,40,0.45)'; gg.lineWidth = 2; gg.stroke(); letra(gg, 'N', 0, -116, 26, 'rgba(120,50,40,0.7)', { fuente: MAQ, peso: 800, al: 'center' }); gg.restore();
        } });
        const a = (157 - 90) * Math.PI / 180, L = 560, dx = Math.cos(a) * L, dy = Math.sin(a) * L;
        const p0 = [isla[0] - dx, isla[1] - dy], p1 = [isla[0] - dx + dx * 2 * k, isla[1] - dy + dy * 2 * k];
        if (br > 0) { g.save(); g.globalAlpha = br * 0.5; raya(g, [p0, p1], '#ffd34a', 26); g.restore(); }
        raya(g, [p0, p1], '#b3261e', 7);
        if (k > 0.98) { letra(g, '157°', p0[0] + 30, p0[1] + 10, 34, '#b3261e', { fuente: MAQ, peso: 800 }); letra(g, '337°', p1[0] - 110, p1[1] + 10, 34, '#b3261e', { fuente: MAQ, peso: 800 }); }
        forma(g, elip(isla[0], isla[1], 14, 9), '#d8c27a', { sombra: 3, lw: 4 });
        letra(g, 'ISLA HOWLAND', isla[0] + 26, isla[1] + 44, 28, '#3a3a40', { fuente: MAQ, peso: 700 });
      },
      frente() {}
    };
    ob.punto = u => { const a = (157 - 90) * Math.PI / 180, L = 560; return [isla[0] - Math.cos(a) * L + Math.cos(a) * 2 * L * u, isla[1] - Math.sin(a) * L + Math.sin(a) * 2 * L * u]; };
    return ob;
  };

  TIPOS.icono_mapa = o => {
    const col = o.color || '#2f3b52', forma0 = o.forma || 'barco';
    return {
      ancho: 120, anclas: [],
      atras(g) {
        if (forma0 === 'avion') { forma(g, poli([[0, -40], [8, -16], [44, -6], [44, 4], [8, 0], [6, 24], [16, 32], [-16, 32], [-6, 24], [-8, 0], [-44, 4], [-44, -6], [-8, -16]]), col, { sombra: 3, lw: 3 }); return; }
        const Lb = forma0 === 'portaaviones' ? 120 : forma0 === 'acorazado' ? 110 : 80;
        forma(g, poli([[-Lb / 2, -14], [Lb / 2 - 12, -14], [Lb / 2 + 8, 0], [Lb / 2 - 12, 14], [-Lb / 2, 14]]), col, { sombra: 3, lw: 3.5 });
        if (forma0 === 'portaaviones') { forma(g, rr(-Lb / 2 - 4, -18, Lb + 4, 10, 2), tono(col, 0.25), { sombra: 0, lw: 2.5 }); forma(g, rr(10, -32, 18, 16, 3), tono(col, -0.2), { sombra: 0, lw: 2.5 }); }
        else if (forma0 === 'acorazado') { for (const x of [-30, 20]) forma(g, rr(x, -26, 24, 14, 3), tono(col, -0.2), { sombra: 0, lw: 2.5 }); raya(g, [[-6, -26], [-6, -44]], col, 3); }
        else forma(g, rr(-14, -26, 26, 14, 3), tono(col, -0.2), { sombra: 0, lw: 2.5 });
      },
      frente() {}
    };
  };

  TIPOS.hidroavion_biplano = o => {
    const col = o.color || '#bfc4ca', ala = o.ala || '#e7b53a', L2 = 720;
    return {
      ancho: L2, anclas: [{ x: -40, y: -250, escala: 0.55 }],
      interior(g) { g.beginPath(); g.rect(-130, -900, 175, 532); },
      atras(g, e) {
        const t = e.t || 0;
        forma(g, rr(-L2 * 0.3, -470, L2 * 0.62, 30, 14), ala, { sombra: 6, dentro: gg => raya(gg, [[-L2 * 0.28, -456], [L2 * 0.3, -456]], tono(ala, 0.25), 3) });
        for (const x of [-170, 150]) { raya(g, [[x, -440], [x + 20, -300]], '#4a4a50', 6); raya(g, [[x + 40, -440], [x + 60, -300]], '#4a4a50', 6); }
        forma(g, poli([[L2 * 0.42, -280], [L2 * 0.5, -410], [L2 * 0.55, -410], [L2 * 0.54, -270]]), ala, { sombra: 6 });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-L2 * 0.38, -330); gg.quadraticCurveTo(-L2 * 0.36, -390, -L2 * 0.24, -388); gg.lineTo(L2 * 0.1, -350); gg.lineTo(L2 * 0.54, -290); gg.lineTo(L2 * 0.54, -270); gg.lineTo(L2 * 0.1, -255); gg.lineTo(-L2 * 0.24, -262); gg.quadraticCurveTo(-L2 * 0.38, -270, -L2 * 0.38, -330); gg.closePath(); }, col, { sombra: 12, dentro: gg => { for (const x of [-0.1, 0.12, 0.3]) raya(gg, [[L2 * x, -356], [L2 * x, -258]], frio(col, 0.2), 2); forma(gg, rr(-L2 * 0.17, -392, 150, 24, 8), '#2d2d33', { sombra: 0, brillo: 0, lw: 3 }); } });
        forma(g, elip(-L2 * 0.39, -325, 18, 46), tono(col, -0.15), { sombra: 4 });
        g.save(); g.globalAlpha = 0.35; forma(g, elip(-L2 * 0.41, -325, 8, 120), '#9aa2ad', { sombra: 0, brillo: 0, lw: 2 }); g.restore();
        raya(g, [[-L2 * 0.41, -325], [-L2 * 0.41, -325 + Math.sin(t * 40) * 110]], 'rgba(60,60,70,0.55)', 7);
        forma(g, rr(-L2 * 0.28, -300, L2 * 0.5, 26, 12), ala, { sombra: 5 });
      },
      frente(g) {
        forma(g, rr(-L2 * 0.17, -366, 150, 20, 8), tono(col, -0.06), { sombra: 3, lw: 3.5 });
        for (const x of [-120, 90]) raya(g, [[x, -260], [x - 10, -140]], '#4a4a50', 7);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-L2 * 0.32, -120); gg.quadraticCurveTo(-L2 * 0.3, -150, -L2 * 0.2, -150); gg.lineTo(L2 * 0.3, -146); gg.quadraticCurveTo(L2 * 0.36, -140, L2 * 0.38, -110); gg.lineTo(-L2 * 0.26, -96); gg.closePath(); }, '#d9dde2', { sombra: 8, dentro: gg => raya(gg, [[-L2 * 0.28, -128], [L2 * 0.34, -124]], tono('#d9dde2', -0.2), 2.5) });
      }
    };
  };

  TIPOS.naufragio_oxidado = o => {
    const col = o.color || '#8a4a2a', L2 = 900;
    return {
      ancho: L2, anclas: [],
      atras(g) {
        g.save(); g.rotate(-0.08);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-L2 / 2, -150); gg.lineTo(L2 * 0.1, -170); gg.lineTo(L2 * 0.16, -120); gg.lineTo(L2 * 0.22, -190); gg.lineTo(L2 / 2, -200); gg.quadraticCurveTo(L2 / 2 + 30, -190, L2 / 2 + 40, -220); gg.lineTo(L2 / 2 - 60, 20); gg.lineTo(-L2 / 2 + 50, 20); gg.closePath(); }, col, { sombra: 14, dentro: gg => { for (let i = 0; i < 18; i++) { const x = -L2 / 2 + 30 + C.hash(i * 2.3) * L2 * 0.9, y = -160 + C.hash(i * 4.1) * 150; gg.fillStyle = i % 3 ? 'rgba(60,25,10,0.35)' : 'rgba(200,120,60,0.3)'; gg.beginPath(); gg.ellipse(x, y, 12 + C.hash(i) * 30, 6 + C.hash(i * 7) * 10, 0, 0, TAU); gg.fill(); } for (let i = 0; i < 8; i++) forma(gg, elip(-L2 * 0.4 + i * 90, -110, 10, 10), '#2a1a12', { sombra: 0, brillo: 0, lw: 2.5 }); } });
        forma(g, rr(-120, -300, 160, 110, 6), tono(col, -0.1), { sombra: 8 });
        forma(g, rr(-60, -420, 50, 130, 6), tono(col, -0.2), { sombra: 6 });
        raya(g, [[200, -200], [230, -470]], tono(col, -0.3), 9);
        g.restore();
      },
      frente() {}
    };
  };

  TIPOS.sello_informe = o => {
    const pap = o.hoja || '#f2eddc', W = 640, H = 840, txt = o.texto || 'CAYÓ AL MAR';
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const s = C.clamp(e.sello || 0);
        contacto(g, 0, W * 1.1, 0.2);
        papelHoja(g, -W / 2, -H, W, H, pap, { sombra: 6, dentro: gg => {
          letra(gg, 'INFORME DE BÚSQUEDA', 0, -H + 90, 38, '#222', { fuente: MAQ, peso: 800, al: 'center' });
          letra(gg, 'JULIO DE 1937', 0, -H + 130, 24, '#444', { fuente: MAQ, peso: 600, al: 'center' });
          for (let j = 0; j < 16; j++) raya(gg, [[-W / 2 + 60, -H + 200 + j * 34], [W / 2 - 60 - (j % 4 === 3 ? 160 : C.hash(j) * 60), -H + 200 + j * 34]], 'rgba(40,40,40,0.45)', 5);
        } });
        if (s > 0.55) { const k = Math.min(1, (s - 0.55) / 0.1); g.save(); g.translate(0, -H * 0.42); g.rotate(-0.12); g.scale(1 + (1 - k) * 0.2, 1 + (1 - k) * 0.2); g.globalAlpha = 0.85 * k; g.strokeStyle = '#c0251c'; g.lineWidth = 10; C.rr(g, -260, -70, 520, 140, 18); g.stroke(); letra(g, txt, 0, 26, 76, '#c0251c', { fuente: MAQ, peso: 900, al: 'center' }); g.restore(); }
        if (s > 0 && s < 0.98) { const u = s < 0.55 ? s / 0.55 : 1 - (s - 0.55) / 0.43, y = -H * 0.42 - 40 - (1 - C.suave(u)) * 900; g.save(); g.translate(0, y); g.rotate(-0.12); forma(g, rr(-230, -60, 460, 60, 10), '#6b3a22', { sombra: 6 }); forma(g, rr(-50, -230, 100, 180, 30), '#3b2a20', { sombra: 8 }); forma(g, elip(0, -250, 80, 50), '#3b2a20', { sombra: 8 }); g.restore(); }
      },
      frente() {}
    };
  };

  TIPOS.carpeta = o => {
    const col = o.color || '#c9a35c', W = 600, H = 440;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const c = C.clamp(e.cerrada || 0);
        contacto(g, 0, W * 1.1, 0.2);
        forma(g, rr(-W / 2, -H, W, H, 10), tono(col, -0.08), { sombra: 6 });
        for (let i = 0; i < 6; i++) papelHoja(g, -W / 2 + 30 + i * 14, -H + 20 + i * 10 - (1 - c) * 40, W - 80, H - 60, i % 2 ? '#f2ecd8' : '#ebe2c8', { sombra: 2, lw: 2.5, dentro: gg => { for (let j = 0; j < 6; j++) raya(gg, [[-W / 2 + 60 + i * 14, -H + 60 + i * 10 + j * 30 - (1 - c) * 40], [W / 2 - 100, -H + 60 + i * 10 + j * 30 - (1 - c) * 40]], 'rgba(40,40,40,0.3)', 3); } });
        if (c > 0.01) { g.save(); g.translate(0, -H); g.scale(1, c); forma(g, gg => { gg.beginPath(); gg.moveTo(-W / 2, 0); gg.lineTo(-W / 2 + 160, -20); gg.lineTo(W / 2, -20); gg.lineTo(W / 2, H); gg.lineTo(-W / 2, H); gg.closePath(); }, col, { sombra: 8, dentro: gg => { forma(gg, rr(-120, H * 0.4, 240, 70, 6), '#f2ecd8', { sombra: 0, brillo: 0, lw: 3 }); letra(gg, 'MENSAJES', 0, H * 0.4 + 48, 36, '#333', { fuente: MAQ, peso: 800, al: 'center' }); } }); g.restore(); }
      },
      frente() {}
    };
  };

  TIPOS.pala = o => {
    const mango = o.color || '#8a6a44', hoja = o.hoja || '#7b7f86';
    return {
      ancho: 120, anclas: [],
      atras(g) {
        contacto(g, 0, 120, 0.3);
        forma(g, rr(-8, -380, 16, 330, 7), mango, { sombra: 4, dentro: gg => raya(gg, [[-2, -370], [-2, -60]], tono(mango, 0.2), 2) });
        forma(g, rr(-40, -400, 80, 22, 10), mango, { sombra: 3 });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-46, -70); gg.lineTo(46, -70); gg.quadraticCurveTo(48, 20, 0, 40); gg.quadraticCurveTo(-48, 20, -46, -70); gg.closePath(); }, hoja, { sombra: 6, dentro: gg => raya(gg, [[0, -66], [0, 20]], tono(hoja, 0.25), 3) });
      },
      frente(g) { forma(g, gg => { gg.beginPath(); gg.moveTo(-70, 10); gg.quadraticCurveTo(0, -28, 70, 10); gg.lineTo(70, 30); gg.lineTo(-70, 30); gg.closePath(); }, '#e6d3a6', { sombra: 4, lw: 0, brillo: 0 }); }
    };
  };

  TIPOS.tierra_removida = o => {
    const col = o.color || '#cbb28a';
    return {
      ancho: 420, anclas: [],
      atras(g) {
        contacto(g, 0, 460, 0.3);
        masa(g, [[-130, -18, 60], [-40, -38, 80], [60, -30, 72], [150, -14, 50]], col, { lw: 3.5, sombra: 16, dentro: gg => { for (let i = 0; i < 26; i++) { const x = -180 + C.hash(i * 3.3) * 360, y = -70 + C.hash(i * 1.7) * 70; gg.fillStyle = i % 3 ? 'rgba(90,70,40,0.35)' : 'rgba(255,250,235,0.45)'; gg.beginPath(); gg.ellipse(x, y, 5 + C.hash(i) * 9, 3 + C.hash(i * 2) * 5, 0, 0, TAU); gg.fill(); } } });
        forma(g, elip(0, 4, 210, 18), tono(col, -0.3), { sombra: 0, brillo: 0, lw: 0 });
      },
      frente() {}
    };
  };

  TIPOS.caja_sextante = o => {
    const col = o.color || '#9a6a3a', nums = o.numeros || ['3500', '1542'], W = 360, H = 200;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const s = C.clamp(e.sello || 0);
        contacto(g, 0, W * 1.15, 0.3);
        forma(g, rr(-W / 2, -H, W, H, 10), col, { sombra: 12, dentro: gg => { raya(gg, [[-W / 2, -H + 60], [W / 2, -H + 60]], tono(col, -0.3), 4); for (let i = 0; i < 6; i++) raya(gg, [[-W / 2 + 10, -H + 90 + i * 18], [W / 2 - 10, -H + 92 + i * 18]], frio(col, 0.15), 2); for (const x of [-W / 2 + 8, W / 2 - 22]) for (let j = 0; j < 4; j++) forma(gg, rr(x, -H + 70 + j * 30, 14, 14, 2), tono(col, -0.15), { sombra: 0, brillo: 0, lw: 2 }); } });
        for (const x of [-100, 100]) forma(g, rr(x - 22, -H + 46, 44, 26, 4), '#c9a24a', { sombra: 3, lw: 3 });
        forma(g, rr(-16, -H + 80, 32, 36, 5), '#c9a24a', { sombra: 3, lw: 3 });
        letra(g, nums[0], -W / 2 + 26, -H + 170, 34, '#efe3c4', { fuente: MAQ, peso: 800 });
        letra(g, nums[1] || '', W / 2 - 26, -H + 170, 34, '#efe3c4', { fuente: MAQ, peso: 800, al: 'right' });
        if (s > 0.01) { g.save(); g.translate(0, -H * 0.5); g.rotate(0.1); g.globalAlpha = 0.9 * s; g.scale(1 + (1 - s) * 0.3, 1 + (1 - s) * 0.3); g.strokeStyle = '#d33a2c'; g.lineWidth = 7; C.rr(g, -150, -40, 300, 80, 12); g.stroke(); letra(g, o.sello || '1939 · MARINA', 0, 16, 40, '#d33a2c', { fuente: MAQ, peso: 900, al: 'center' }); g.restore(); }
      },
      frente() {}
    };
  };

  TIPOS.suela_zapato = o => {
    const col = o.color || '#5e4230';
    return {
      ancho: 220, anclas: [],
      atras(g) {
        contacto(g, 0, 220, 0.3);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-100, -14); gg.quadraticCurveTo(-110, -46, -70, -50); gg.lineTo(30, -44); gg.lineTo(44, -30); gg.lineTo(60, -48); gg.lineTo(96, -40); gg.quadraticCurveTo(112, -20, 90, -6); gg.lineTo(-80, 0); gg.closePath(); }, col, { sombra: 6, dentro: gg => { for (let i = 0; i < 9; i++) { gg.fillStyle = 'rgba(30,20,10,0.4)'; gg.beginPath(); gg.arc(-86 + i * 20, -24, 3, 0, TAU); gg.fill(); } raya(gg, [[-60, -40], [-62, -8]], tono(col, -0.3), 3); } });
        forma(g, rr(-104, -46, 40, 42, 8), tono(col, -0.15), { sombra: 3, lw: 3.5 });
      },
      frente() {}
    };
  };

  TIPOS.fogata_apagada = o => {
    const piedra = o.color || '#9a958c';
    return {
      ancho: 280, anclas: [],
      atras(g, e) {
        contacto(g, 0, 300, 0.3);
        forma(g, elip(0, -8, 110, 24), '#4a4440', { sombra: 0, brillo: 0, lw: 0 });
        for (const [x, a] of [[-40, -0.3], [10, 0.4], [30, -0.1]]) { g.save(); g.translate(x, -20); g.rotate(a); forma(g, rr(-50, -9, 100, 18, 8), '#2a2420', { sombra: 3, lw: 3.5, dentro: gg => { gg.fillStyle = 'rgba(120,110,100,0.5)'; gg.fillRect(-50, -2, 100, 4); } }); g.restore(); }
        g.save(); g.globalAlpha = 0.6; for (let i = 0; i < 14; i++) { g.fillStyle = '#bdb6ad'; g.beginPath(); g.arc(-70 + C.hash(i * 3) * 140, -14 + C.hash(i * 5) * 14, 4 + C.hash(i) * 5, 0, TAU); g.fill(); } g.restore();
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = Math.cos(a) * 122, y = -10 + Math.sin(a) * 26; forma(g, elip(x, y, 22 + C.hash(i) * 8, 16), i % 2 ? piedra : tono(piedra, -0.1), { sombra: 4, lw: 3.5 }); }
      },
      frente() {}
    };
  };

  TIPOS.telegrama = o => {
    const pap = o.hoja || '#efe5c4', W = 760, H = 540;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const k = C.clamp(e.prog ?? 1), txt = (e.texto || '').toUpperCase();
        contacto(g, 0, W * 1.1, 0.2);
        papelHoja(g, -W / 2, -H, W, H, pap, { sombra: 6, dentro: gg => {
          forma(gg, rr(-W / 2, -H, W, 90, 0), '#c7b07a', { sombra: 0, brillo: 0, lw: 0 });
          letra(gg, 'TELEGRAMA', 0, -H + 62, 50, '#3a2a18', { fuente: 'Georgia, serif', peso: 900, al: 'center' });
          letra(gg, 'ISLA GARDNER · 1940', 0, -H + 130, 24, '#5a4a30', { fuente: MAQ, peso: 700, al: 'center' });
          for (let j = 0; j < 6; j++) raya(gg, [[-W / 2 + 50, -H + 200 + j * 56], [W / 2 - 50, -H + 200 + j * 56]], 'rgba(90,70,40,0.3)', 2);
        } });
        const pal = txt.split(' '), rs = []; let r = ''; g.save(); g.font = `800 40px ${MAQ}`; for (const w of pal) { if (g.measureText(r ? r + ' ' + w : w).width > W - 120) { rs.push(r); r = w; } else r = r ? r + ' ' + w : w; } if (r) rs.push(r); g.restore();
        const total = rs.reduce((a, s) => a + s.length, 0); let usado = 0;
        rs.forEach((s, i) => { const u = C.clamp((k * total - usado) / s.length); usado += s.length; parcial(g, s, -W / 2 + 60, -H + 250 + i * 56, 40, '#1d1b22', u, { fuente: MAQ, peso: 800 }); });
      },
      frente() {}
    };
  };

  TIPOS.telegrafo = o => {
    const base = o.color || '#5e3b22', metal = o.metal || '#b08a3a';
    return {
      ancho: 260, anclas: [],
      atras(g, e) {
        const p = C.clamp(e.pulsa || 0);
        contacto(g, 0, 260, 0.25);
        forma(g, rr(-120, -36, 240, 36, 6), base, { sombra: 6 });
        forma(g, rr(-70, -58, 30, 24, 4), metal, { sombra: 3, lw: 3 });
        g.save(); g.translate(-55, -58); g.rotate(-0.12 + p * 0.1); forma(g, rr(0, -10, 150, 12, 4), metal, { sombra: 3, lw: 3 }); forma(g, elip(150, -16, 22, 10), '#1d1b22', { sombra: 0, lw: 3 }); g.restore();
        for (const x of [60, 90]) forma(g, elip(x, -40, 9, 6), metal, { sombra: 0, lw: 2.5 });
      },
      frente() {}
    };
  };

  TIPOS.equipo_radio = o => {
    const col = o.color || '#3b4148', W = o.ancho || 520, H = 560;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const t = e.t || 0, ag = e.aguja ?? (0.4 + 0.1 * Math.sin(t * 3)), luz = e.luz ?? 1;
        contacto(g, 0, W * 1.1);
        forma(g, rr(-W / 2, -H, W, H, 8), col, { sombra: 12, dentro: gg => { for (const y of [-H + 180, -H + 360]) raya(gg, [[-W / 2, y], [W / 2, y]], tono(col, -0.35), 4); for (const [x, y] of [[-W / 2 + 14, -H + 14], [W / 2 - 14, -H + 14], [-W / 2 + 14, -14], [W / 2 - 14, -14]]) { gg.fillStyle = tono(col, 0.25); gg.beginPath(); gg.arc(x, y, 5, 0, TAU); gg.fill(); } } });
        for (const [x, y] of [[-W / 4, -H + 90], [W / 4, -H + 90]]) forma(g, rr(x - 80, y - 54, 160, 100, 8), '#e9e2c8', { sombra: 0, brillo: 0, lw: 4, dentro: gg => { gg.beginPath(); gg.arc(x, y + 40, 80, -Math.PI * 0.8, -Math.PI * 0.2); gg.strokeStyle = '#555'; gg.lineWidth = 2; gg.stroke(); for (let i = 0; i <= 8; i++) { const a = -Math.PI * 0.8 + i / 8 * Math.PI * 0.6; raya(gg, [[x + Math.cos(a) * 72, y + 40 + Math.sin(a) * 72], [x + Math.cos(a) * 82, y + 40 + Math.sin(a) * 82]], '#555', 2); } const a = -Math.PI * 0.8 + C.clamp(x < 0 ? ag : 0.3 + 0.02 * Math.sin(t * 5)) * Math.PI * 0.6; raya(gg, [[x, y + 40], [x + Math.cos(a) * 80, y + 40 + Math.sin(a) * 80]], '#b3261e', 3); } });
        for (let i = 0; i < 4; i++) forma(g, elip(-W / 2 + 80 + i * (W - 160) / 3, -H + 270, 28, 28), '#22252a', { sombra: 5, lw: 3.5, dentro: gg => raya(gg, [[-W / 2 + 80 + i * (W - 160) / 3, -H + 270], [-W / 2 + 80 + i * (W - 160) / 3 + 18, -H + 254]], '#ddd', 3) });
        for (let i = 0; i < 6; i++) { const x = -W / 2 + 60 + i * (W - 120) / 5, on = luz > 0.5 && (i < 2 || Math.floor(t * 1.5 + i) % 3 === 0); forma(g, elip(x, -H + 440, 12, 12), on ? (i % 2 ? '#ffcf5a' : '#7ae07a') : '#55534a', { sombra: 0, brillo: 2, lw: 3 }); }
        for (let i = 0; i < 5; i++) forma(g, rr(-W / 2 + 50 + i * 90, -100, 26, 46, 6), '#d9d3bf', { sombra: 3, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.microfono_aviacion = o => {
    const col = o.color || '#2a2a2e';
    return {
      ancho: 80, anclas: [],
      atras(g) {
        forma(g, rr(-14, -60, 28, 60, 10), col, { sombra: 4, lw: 3.5 });
        forma(g, elip(0, -84, 34, 34), tono(col, 0.1), { sombra: 5, lw: 3.5, dentro: gg => { for (let i = -2; i <= 2; i++) raya(gg, [[-24, -84 + i * 10], [24, -84 + i * 10]], tono(col, 0.35), 2); } });
        raya(g, [[0, 0], [10, 40, -20, 90]], '#1d1b22', 6);
      },
      frente() {}
    };
  };

  TIPOS.caja_madera = o => {
    const col = o.color || '#b08452', W = 420, H = 190;
    return {
      ancho: W, anclas: [],
      atras(g) {
        contacto(g, 0, W * 1.15, 0.3);
        forma(g, rr(-W / 2, -H, W, H, 6), col, { sombra: 12, dentro: gg => { for (let i = 1; i < 4; i++) raya(gg, [[-W / 2, -H + i * H / 4], [W / 2, -H + i * H / 4]], tono(col, -0.25), 3); for (let i = 0; i < 10; i++) raya(gg, [[-W / 2 + 20 + i * 40, -H + 10], [-W / 2 + 30 + i * 40, -H + 30]], frio(col, 0.15), 1.5); for (const x of [-W / 2 + 16, W / 2 - 16]) for (const y of [-H + 20, -24]) { gg.fillStyle = '#444'; gg.beginPath(); gg.arc(x, y, 4, 0, TAU); gg.fill(); } } });
        forma(g, rr(-W / 2 - 8, -H - 14, W + 16, 24, 6), tono(col, 0.06), { sombra: 5 });
        forma(g, rr(60, -H + 60, 120, 70, 4), '#efe6cc', { sombra: 2, brillo: 0, lw: 3, dentro: gg => { raya(gg, [[74, -H + 84], [166, -H + 84]], 'rgba(40,40,60,0.45)', 2); raya(gg, [[74, -H + 104], [140, -H + 104]], 'rgba(40,40,60,0.45)', 2); } });
      },
      frente() {}
    };
  };

  TIPOS.regla = o => {
    const col = o.color || '#e3cf94';
    return { ancho: 320, anclas: [], atras(g) { forma(g, rr(-160, -30, 320, 30, 3), col, { sombra: 3, lw: 3, dentro: gg => { for (let i = 0; i <= 30; i++) raya(gg, [[-150 + i * 10, -30], [-150 + i * 10, -30 + (i % 5 ? 8 : 16)]], '#3a3020', 1.5); } }); }, frente() {} };
  };

  TIPOS.pantalla_grafica = o => {
    const marco = o.color || '#2b2d33', W = 760, H = 480, pts = 40;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const k = C.clamp(e.prog ?? 1), d = C.clamp(e.duda || 0);
        contacto(g, 0, W * 0.6, 0.25);
        forma(g, poli([[-60, -40], [60, -40], [90, 0], [-90, 0]]), marco, { sombra: 4 });
        forma(g, rr(-18, -120, 36, 90, 6), marco, { sombra: 3 });
        forma(g, rr(-W / 2, -H - 110, W, H, 18), marco, { sombra: 8 });
        forma(g, rr(-W / 2 + 22, -H - 90, W - 44, H - 40, 6), '#0f1a24', { sombra: 0, brillo: 0, lw: 3, dentro: gg => {
          const x0 = -W / 2 + 90, y0 = -150, w = W - 330, h = H - 160;
          raya(gg, [[x0, y0 - h], [x0, y0], [x0 + w, y0]], '#7f93a8', 3);
          for (let i = 1; i < 5; i++) raya(gg, [[x0, y0 - h * i / 5], [x0 + w, y0 - h * i / 5]], 'rgba(127,147,168,0.18)', 1.5);
          for (let i = 0; i < pts * k; i++) { const u = C.hash(i * 3.3), v = C.clamp(0.15 + u * 0.7 + (C.hash(i * 7.1) - 0.5) * 0.35); gg.fillStyle = 'rgba(120,190,255,0.8)'; gg.beginPath(); gg.arc(x0 + 10 + u * (w - 20), y0 - v * h, 6, 0, TAU); gg.fill(); }
          if (k > 0.9) { const a = (k - 0.9) / 0.1; gg.save(); gg.globalAlpha = a; gg.fillStyle = '#ffcf3a'; gg.beginPath(); gg.arc(x0 + w * 0.82, y0 - h * 0.86, 13, 0, TAU); gg.fill(); gg.strokeStyle = '#ffcf3a'; gg.lineWidth = 3; gg.beginPath(); gg.arc(x0 + w * 0.82, y0 - h * 0.86, 26, 0, TAU); gg.stroke(); gg.restore(); }
          const nums = ['HÚMERO 32.4', 'RADIO 24.3', 'TIBIA 37.2'];
          nums.forEach((s, i) => letra(gg, s, W / 2 - 220, -H - 30 + i * 46, 24, i < k * 5 ? '#cfe3f5' : 'rgba(207,227,245,0.15)', { fuente: MAQ, peso: 700 }));
          if (d > 0) { gg.save(); gg.globalAlpha = d; letra(gg, '?', x0 + w * 0.5, y0 - h * 0.25, 160, '#ff7a5a', { fuente: C.FUENTE, peso: 800, al: 'center' }); gg.restore(); }
        } });
      },
      frente(g, e) {
        if (e.teclado === false) return;
        forma(g, poli([[-W * 0.45, 150], [W * 0.45, 150], [W * 0.4, 60], [-W * 0.4, 60]]), '#3a3d44', { sombra: 6, dentro: gg => { for (let j = 0; j < 4; j++) for (let i = 0; i < 14; i++) { const x = -W * 0.38 + i * W * 0.055 - j * 6, y = 72 + j * 19; gg.fillStyle = '#585c64'; C.rr(gg, x, y, W * 0.045, 14, 3); gg.fill(); } } });
      }
    };
  };

  TIPOS.hoja_nota = o => {
    const pap = o.hoja || '#f3ebd3', W = 700, H = 900, lineas = o.lineas || [];
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const k = C.clamp(e.prog ?? 1);
        contacto(g, 0, W * 1.1, 0.2);
        papelHoja(g, -W / 2, -H, W, H, pap, { sombra: 6, dobleces: true, dentro: gg => { raya(gg, [[-W / 2, -H * 0.66], [W / 2, -H * 0.66 + 4]], 'rgba(120,100,60,0.25)', 3); raya(gg, [[-W / 2, -H * 0.33], [W / 2, -H * 0.33 - 3]], 'rgba(120,100,60,0.25)', 3); } });
        const total = lineas.reduce((a, s) => a + s.length, 0); let usado = 0;
        lineas.forEach((s, i) => { const u = C.clamp((k * total - usado) / Math.max(1, s.length)); usado += s.length; parcial(g, s, -W / 2 + 56, -H + 120 + i * 62, 46, '#1f2a55', u, { rot: -0.015 }); });
      },
      frente() {}
    };
  };

  TIPOS.guantes_vuelo = o => {
    const col = o.color || '#7a5234';
    const guante = (g, x, a) => { g.save(); g.translate(x, -20); g.rotate(a); forma(g, gg => { gg.beginPath(); gg.moveTo(-80, -40); gg.lineTo(20, -34); gg.quadraticCurveTo(60, -40, 96, -28); gg.quadraticCurveTo(110, -18, 96, -8); gg.lineTo(60, -6); gg.quadraticCurveTo(70, 10, 50, 18); gg.lineTo(20, 14); gg.lineTo(-90, 34); gg.closePath(); }, col, { sombra: 7, dentro: gg => { raya(gg, [[22, -32], [22, 12]], tono(col, -0.25), 3); for (const y of [-22, -12]) raya(gg, [[60, y], [96, y + 2]], tono(col, -0.25), 2.5); } }); g.restore(); };
    return { ancho: 320, anclas: [], atras(g) { contacto(g, 0, 330, 0.25); guante(g, -40, 0.12); guante(g, 40, -0.2); }, frente() {} };
  };

  TIPOS.asiento_cabina = o => {
    const col = o.color || '#4a3a30';
    return {
      ancho: 240, anclas: [{ x: 0, y: 0, escala: 1 }],
      interior(g) { g.beginPath(); g.rect(-400, -1200, 800, 1200); },
      atras(g) { contacto(g, 0, 260, 0.2); },
      frente(g) {
        forma(g, rr(-118, -236, 236, 236, 40), col, { sombra: 12, dentro: gg => { for (const x of [-50, 0, 50]) raya(gg, [[x, -214], [x, -20]], frio(col, 0.3), 3); raya(gg, [[-100, -180], [100, -180]], tono(col, 0.2), 3); } });
        forma(g, rr(-124, -248, 248, 30, 14), tono(col, 0.1), { sombra: 5 });
      }
    };
  };

  C.TIPOS_UTILERIA = TIPOS;
  const PROHIBIDO = ['color', 'cojin', 'maceta', 'borde', 'plazas', 'largo', 'ancho', 'alto', 'tela', 'hoja', 'tapa', 'lineas', 'titular', 'numeros', 'ala', 'chimenea', 'obra', 'marco'];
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
