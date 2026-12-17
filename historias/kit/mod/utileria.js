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


  TIPOS.cubeta = o => {
    const col = o.color || '#7d8b96', asa = o.asa || '#4a4652', agua = o.agua || 'rgba(70,130,160,0.9)';
    return {
      ancho: 110, anclas: [], agarres: [[0, -128]],
      atras(g, e) {
        if (!e.enMano) contacto(g, 0, 120, 0.22);
        raya(g, [[-44, -78], [0, -152, 44, -78]], asa, 7);
        raya(g, [[-44, -78], [0, -152, 44, -78]], tono(asa, 0.25), 2.5);
        forma(g, poli([[-48, -84], [48, -84], [38, 0], [-38, 0]]), col, { sombra: 8, dentro: gg => { for (const y of [-58, -24]) raya(gg, [[-50, y], [50, y]], frio(col, 0.32), 3); } });
        const ll = e.lleno ?? 0;
        if (ll > 0.02) forma(g, elip(0, -84, 44, 9), agua, { sombra: 0, brillo: 3, lw: 3 });
        else forma(g, elip(0, -84, 46, 10), frio(col, 0.45), { sombra: 0, brillo: 0, lw: 3.5 });
        for (const s of [-1, 1]) forma(g, elip(s * 45, -80, 6, 6), asa, { sombra: 0, brillo: 2, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.remo = o => {
    const col = o.color || '#c9955b', L = 340;
    return {
      ancho: 70, anclas: [], agarres: [[0, -L + 18], [0, -L + 90]],
      atras(g, e) {
        if (!e.enMano) contacto(g, 0, 90, 0.2);
        forma(g, rr(-8, -L, 16, L - 70, 7), col, { sombra: 4, brillo: 3, dentro: gg => raya(gg, [[-2, -L + 40], [-2, -110]], tono(col, -0.18), 2) });
        forma(g, rr(-11, -L, 22, 46, 9), tono(col, -0.22), { sombra: 4, lw: 4 });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-8, -96); gg.quadraticCurveTo(-30, -60, -26, -8); gg.quadraticCurveTo(0, 6, 26, -8); gg.quadraticCurveTo(30, -60, 8, -96); gg.closePath(); }, tono(col, 0.06), { sombra: 7, dentro: gg => raya(gg, [[0, -88], [0, -10]], frio(col, 0.3), 3) });
      },
      frente() {}
    };
  };

  TIPOS.pala = o => {
    const mango = o.color || '#a8743e', metal = o.metal || '#8f979e', L = 290;
    return {
      ancho: 90, anclas: [], agarres: [[0, -L + 6], [0, -L + 118]],
      atras(g, e) {
        if (!e.enMano) contacto(g, 0, 100, 0.2);
        forma(g, rr(-7, -L + 10, 14, L - 70, 6), mango, { sombra: 4, brillo: 3, dentro: gg => raya(gg, [[-2, -L + 30], [-2, -90]], tono(mango, -0.2), 2) });
        forma(g, rr(-26, -L - 6, 52, 18, 8), mango, { sombra: 4, lw: 4 });
        forma(g, rr(-10, -92, 20, 30, 5), frio(metal, 0.15), { sombra: 3, lw: 3.5 });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-30, -68); gg.lineTo(30, -68); gg.quadraticCurveTo(34, -24, 0, 4); gg.quadraticCurveTo(-34, -24, -30, -68); gg.closePath(); }, metal, { sombra: 7, dentro: gg => raya(gg, [[-18, -58], [-6, -16]], tono(metal, 0.35), 3) });
        const ti = e.tierra ?? 0;
        if (ti > 0.02) forma(g, gg => { gg.beginPath(); gg.ellipse(0, -66, 28 * ti + 6, 16 * ti + 3, 0, Math.PI, 0); gg.closePath(); }, o.tierraColor || '#6b4a2f', { sombra: 4, brillo: 0, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.cuerda = o => {
    const col = o.color || '#c8a96a';
    const camino = pts => gg => { gg.beginPath(); pts.forEach((p, i) => (i ? gg.lineTo(p[0], p[1]) : gg.moveTo(p[0], p[1]))); };
    return {
      ancho: 160, anclas: [],
      atras(g, e) {
        const pts = e.tramo;
        g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
        if (pts && pts.length > 1) {
          const lw = C.grosor ? C.grosor(g) : 1;
          camino(pts)(g); g.strokeStyle = C.LINEA; g.lineWidth = 15 + 4 * lw; g.stroke();
          camino(pts)(g); g.strokeStyle = col; g.lineWidth = 15; g.stroke();
          camino(pts)(g); g.strokeStyle = frio(col, 0.3); g.lineWidth = 5; g.setLineDash([9, 12]); g.stroke();
        } else {
          contacto(g, 0, 170, 0.22);
          for (let i = 0; i < 4; i++) forma(g, gg => { gg.beginPath(); gg.ellipse(0, -18 - i * 9, 74 - i * 6, 20, 0, 0, TAU); gg.ellipse(0, -18 - i * 9, 44 - i * 6, 10, 0, 0, TAU, true); }, i % 2 ? col : tono(col, -0.06), { sombra: 4, brillo: 2, lw: 3.5, regla: 'evenodd' });
        }
        g.restore();
      },
      frente() {}
    };
  };

  TIPOS.cascoEspacial = o => {
    const col = o.color || '#f2f1ec', visor = o.visor || '#1d2230', aro = o.aro || '#a6adb6';
    return {
      ancho: 170, anclas: [], agarres: [[-70, -78]],
      atras(g, e) {
        if (!e.enMano) contacto(g, 0, 150, 0.22);
        forma(g, elip(0, -84, 84, 84), col, { sombra: 10, dentro: gg => { raya(gg, [[-70, -40], [0, -14, 70, -40]], frio(col, 0.25), 3); raya(gg, [[-20, -162], [-40, -150, -56, -130]], tono(col, 0.2), 4); } });
        forma(g, rr(-58, -20, 116, 22, 8), aro, { sombra: 4, dentro: gg => raya(gg, [[-50, -10], [50, -10]], frio(aro, 0.3), 2.5) });
        forma(g, gg => { gg.beginPath(); gg.ellipse(12, -92, 56, 46, -0.1, 0, Math.PI * 2); }, visor, { sombra: 0, brillo: 0, lw: 4.5, dentro: gg => { raya(gg, [[-24, -116], [-4, -132, 22, -128]], 'rgba(255,255,255,0.55)', 6); raya(gg, [[34, -76], [44, -86]], 'rgba(255,255,255,0.35)', 4); } });
      },
      frente() {}
    };
  };
  /* Utilería agregada para "Helen Klaben" (dic 2026): avioneta, avion_estrellado, refugio_ramas, lata, trineo, raquetas,
     cabana, sos_nieve.
     Referencias:
     https://en.wikipedia.org/wiki/High_wing : piezas que hacen reconocible una avioneta de ala alta (ala sobre la cabina,
       montante diagonal, tren fijo, hélice al frente); de aquí salen la silueta y las proporciones.
     https://en.wikipedia.org/wiki/Snowshoe : raqueta tradicional (marco ovalado de madera con cola y tejido en rejilla).
     https://en.wikipedia.org/wiki/Log_cabin : cabaña de troncos (troncos horizontales con extremos redondos cruzados en
       las esquinas, techo a dos aguas y chimenea), para cabana.
     https://en.wikipedia.org/wiki/Lean-to : refugio de ramas inclinadas con una lona encima, para refugio_ramas.
     https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/clip : el ocupante solo se ve por la ventana
       de la avioneta o por la boca del refugio. */
  const cuerpoAvioneta = (g, o, e, roto) => {
    const col = o.color || '#d9d2c3', fr = o.franja || '#b23a2e', t = e.t || 0;
    const fus = poli([[-380, -232], [-150, -262], [-40, -300], [190, -300], [262, -262], [318, -222], [336, -176], [316, -132], [240, -112], [60, -100], [-150, -150], [-380, -208]]);
    forma(g, poli([[-372, -228], [-404, -352], [-332, -346], [-276, -250]]), col, { sombra: 8, dentro: gg => { gg.fillStyle = fr; gg.beginPath(); gg.moveTo(-420, -352); gg.lineTo(-320, -346); gg.lineTo(-312, -322); gg.lineTo(-414, -326); gg.fill(); } });
    forma(g, poli([[-386, -214], [-462, -206], [-452, -188], [-330, -196]]), tono(col, -0.12), { sombra: 4, lw: 4 });
    forma(g, fus, col, { sombra: 16, dentro: gg => { gg.fillStyle = fr; gg.beginPath(); gg.moveTo(-400, -214); gg.lineTo(340, -186); gg.lineTo(340, -166); gg.lineTo(-400, -196); gg.fill(); gg.fillStyle = frio(col, 0.14); gg.fillRect(-500, -140, 1000, 60); raya(gg, [[-60, -300], [-60, -112]], frio(col, 0.32), 2.5); raya(gg, [[220, -296], [232, -116]], frio(col, 0.32), 2.5); } });
    if (o.matricula) { g.save(); g.font = `800 34px ${C.FUENTE || 'Arial'}`; g.fillStyle = C.LINEA; g.textAlign = 'center'; g.fillText(o.matricula, -122, -158); g.restore(); }
    forma(g, poli([[-52, -288], [176, -290], [212, -196], [-52, -186]]), '#2f3b52', { sombra: 0, brillo: 0, lw: 4 });
    raya(g, [[66, -290], [70, -190]], C.LINEA, 4);
    raya(g, [[-30, -270], [20, -282]], 'rgba(255,255,255,0.45)', 5); raya(g, [[96, -276], [150, -284]], 'rgba(255,255,255,0.45)', 5);
    forma(g, rr(250, -238, 96, 112, 30), tono(col, -0.22), { sombra: 8, dentro: gg => { for (const y of [-214, -194, -174]) raya(gg, [[262, y], [330, y]], frio(col, 0.5), 2.5); } });
    const ala = roto ? poli([[-92, -300], [160, -304], [300, -330], [392, -258], [300, -318], [-70, -322]]) : poli([[-92, -300], [300, -306], [318, -326], [-70, -322]]);
    forma(g, ala, tono(col, -0.06), { sombra: 7, dentro: gg => { gg.fillStyle = fr; gg.fillRect(230, -340, 120, 60); } });
    raya(g, [[30, -112], [150, -300]], C.LINEA, 9); raya(g, [[30, -112], [150, -300]], tono(col, -0.3), 4);
    if (o.esquis) { for (const [x, y] of [[40, -20], [-360, -150]]) { const s = x > 0 ? 1 : 0.45; raya(g, [[x, -110 * (x > 0) + y * (x < 0) + (x > 0 ? 0 : -40)], [x, y]], C.LINEA, 7 * s); forma(g, gg => { gg.beginPath(); gg.moveTo(x - 90 * s, y); gg.lineTo(x + 80 * s, y); gg.quadraticCurveTo(x + 120 * s, y, x + 118 * s, y - 26 * s); gg.lineTo(x + 104 * s, y - 24 * s); gg.quadraticCurveTo(x + 100 * s, y - 12 * s, x + 76 * s, y - 12 * s); gg.lineTo(x - 90 * s, y - 12 * s); gg.closePath(); }, '#a8b4c2', { sombra: 3, lw: 4 }); } }
    else if (!roto) { raya(g, [[60, -112], [40, -36]], C.LINEA, 8); forma(g, elip(40, -30, 30, 30), '#2b2930', { sombra: 0, brillo: 3, lw: 4 }); forma(g, elip(40, -30, 11, 11), '#8d8a92', { sombra: 0, brillo: 0, lw: 3 }); forma(g, elip(-368, -186, 13, 13), '#2b2930', { sombra: 0, brillo: 0, lw: 3 }); }
    if (roto) { for (const [a, l] of [[-0.9, 70], [0.5, 54]]) { g.save(); g.translate(346, -182); g.rotate(a); forma(g, gg => { gg.beginPath(); gg.moveTo(0, -8); gg.quadraticCurveTo(l * 0.6, -14, l, 10); gg.lineTo(l - 8, 18); gg.quadraticCurveTo(l * 0.5, 4, 0, 8); gg.closePath(); }, '#5a5560', { sombra: 0, brillo: 0, lw: 3.5 }); g.restore(); } }
    else { const k = Math.abs(Math.cos(t * 37)); forma(g, elip(352, -182, 10, 20 + 90 * k), 'rgba(70,66,80,0.55)', { sombra: 0, brillo: 0, lw: 2 }); g.save(); g.globalAlpha *= 0.25; g.fillStyle = '#cfd6e0'; g.beginPath(); g.ellipse(352, -182, 12, 112, 0, 0, TAU); g.fill(); g.restore(); }
    forma(g, elip(346, -182, 13, 15), '#3b3640', { sombra: 0, brillo: 3, lw: 3.5 });
  };

  TIPOS.avioneta = o => ({
    ancho: 820, anclas: [],
    atras(g, e) { if (!e.vuela) contacto(g, 0, 720, 0.24); },
    frente(g, e) { cuerpoAvioneta(g, o, e, false); }
  });

  TIPOS.avion_estrellado = o => {
    const ventana = gg => { gg.beginPath(); gg.moveTo(-52, -288); gg.lineTo(176, -290); gg.lineTo(212, -196); gg.lineTo(-52, -186); gg.closePath(); };
    return {
      ancho: 860, anclas: [{ x: 20, y: -150, escala: 0.34 }, { x: 136, y: -150, escala: 0.34 }],
      interior(g) { ventana(g); },
      atras(g, e) {
        contacto(g, 0, 820, 0.3);
        cuerpoAvioneta(g, o, e, true);
        g.save(); ventana(g); g.clip(); const gr = g.createLinearGradient(0, -290, 0, -186); gr.addColorStop(0, '#3a3f52'); gr.addColorStop(1, '#1f2230'); g.fillStyle = gr; g.fillRect(-60, -300, 280, 120); forma(g, rr(-40, -250, 60, 90, 14), '#5b4a3c', { sombra: 4, lw: 3 }); forma(g, rr(90, -250, 60, 90, 14), '#5b4a3c', { sombra: 4, lw: 3 }); g.restore();
      },
      frente(g, e) {
        g.save(); ventana(g); g.lineWidth = 7; g.strokeStyle = C.LINEA; g.stroke(); g.restore();
        raya(g, [[66, -290], [70, -190]], C.LINEA, 6);
        raya(g, [[150, -286], [176, -252], [168, -230]], 'rgba(255,255,255,0.75)', 3); raya(g, [[176, -252], [200, -262]], 'rgba(255,255,255,0.75)', 3);
        const nv = '#f4f7fc';
        masa(g, [[-330, -236, 22], [-280, -246, 28], [-225, -256, 30], [-170, -266, 32], [-115, -284, 34], [-60, -304, 34], [-5, -312, 34], [50, -316, 34], [105, -318, 34], [160, -318, 34], [215, -322, 32], [270, -326, 30], [320, -326, 26], [365, -300, 20]], nv, { sombra: 10, lw: 4 });
        const c = Math.max(0, Math.min(1, e.cubierto ?? 0));
        if (c > 0) {
          const drift = [[-300, -40, 80], [-120, -30, 100], [60, -30, 110], [250, -40, 90], [380, -30, 60], [-260, -90, 90], [-60, -110, 110], [150, -100, 120], [300, -80, 90], [-330, -170, 70], [-220, -180, 90], [-90, -200, 110], [60, -210, 120], [200, -190, 110], [320, -170, 80]];
          masa(g, drift.slice(0, Math.max(2, Math.round(c * drift.length))), nv, { sombra: 14, lw: 4 });
          if (c > 0.45) for (let i = 0; i < 7; i++) { const x = -320 + i * 105, y = -300 + C.hash(i * 7.1) * 60, a = -0.6 + C.hash(i * 3.3) * 1.2; g.save(); g.translate(x, y); g.rotate(a); raya(g, [[-90, 0], [90, 0]], '#5a3f2a', 7); for (let k = -3; k <= 3; k++) { forma(g, poli([[k * 24, 0], [k * 24 + 22, -26], [k * 24 + 30, -4]]), '#2f5a40', { sombra: 0, brillo: 0, lw: 2.5 }); forma(g, poli([[k * 24, 0], [k * 24 + 22, 26], [k * 24 + 30, 4]]), '#2a5039', { sombra: 0, brillo: 0, lw: 2.5 }); } g.restore(); }
        }
      }
    };
  };

  TIPOS.refugio_ramas = o => {
    const lona = o.color || '#8a8f6a', W = 760, H = 430;
    const boca = gg => { gg.moveTo(-250, 0); gg.lineTo(-210, -300); gg.quadraticCurveTo(0, -350, 210, -300); gg.lineTo(250, 0); gg.closePath(); };
    return {
      ancho: W, anclas: [{ x: -110, y: -10, escala: 0.8 }, { x: 115, y: -10, escala: 0.8 }],
      interior(g) { g.beginPath(); boca(g); },
      atras(g) {
        contacto(g, 0, W * 1.1, 0.3);
        g.beginPath(); boca(g); const gr = g.createLinearGradient(0, -340, 0, 0); gr.addColorStop(0, '#20211f'); gr.addColorStop(1, '#3a332b'); g.fillStyle = gr; g.fill();
        for (const [x, c] of [[-120, '#9a4a3a'], [10, '#4a6a8a'], [130, '#9a7a3a']]) forma(g, rr(x - 70, -40, 140, 40, 14), c, { sombra: 6, lw: 4, dentro: gg => raya(gg, [[x - 56, -22], [x + 56, -22]], frio(c, 0.3), 2) });
      },
      frente(g) {
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x0 = s * (250 + i * 26), x1 = s * (170 - i * 10), y1 = -H + i * 22; raya(g, [[x0, 6], [x1, y1]], i % 2 ? '#5a3f2a' : '#6b4a30', 8 - i * 0.6); for (let k = 1; k < 6; k++) { const u = k / 6, x = x0 + (x1 - x0) * u, y = 6 + (y1 - 6) * u; forma(g, poli([[x, y], [x + s * 40, y - 30], [x + s * 26, y + 4]]), i % 2 ? '#2f5a40' : '#386a48', { sombra: 0, brillo: 0, lw: 2.5 }); } }
        forma(g, gg => { gg.beginPath(); gg.moveTo(-W / 2, 8); gg.lineTo(-200, -H); gg.quadraticCurveTo(0, -H - 50, 200, -H); gg.lineTo(W / 2, 8); gg.lineTo(250, 8); gg.lineTo(210, -300); gg.quadraticCurveTo(0, -350, -210, -300); gg.lineTo(-250, 8); gg.closePath(); }, lona, { sombra: 18, dentro: gg => { for (const x of [-120, 0, 120]) raya(gg, [[x * 0.5, -H - 20], [x * 2.6, 8]], frio(lona, 0.3), 3); raya(gg, [[-200, -H + 40], [200, -H + 40]], tono(lona, 0.2), 3); } });
        masa(g, Array.from({ length: 11 }, (_, i) => { const u = i / 10, x = -200 + u * 400; return [x, -H + 4 - Math.sin(Math.PI * u) * 34, 30]; }), '#f4f7fc', { sombra: 8, lw: 4 });
        for (const s of [-1, 1]) masa(g, [[s * 330, -10, 44], [s * 390, 0, 36], [s * 270, 0, 30]], '#f4f7fc', { sombra: 8, lw: 4 });
      }
    };
  };

  TIPOS.lata = o => {
    const col = o.color || '#9aa3ad';
    return {
      ancho: 96, anclas: [], agarres: [[-46, -60], [46, -60]],
      atras(g, e) {
        if (!e.enMano) contacto(g, 0, 110, 0.22);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-46, -118); gg.lineTo(-46, -8); gg.quadraticCurveTo(0, 10, 46, -8); gg.lineTo(46, -118); gg.closePath(); }, col, { sombra: 10, dentro: gg => { for (const y of [-96, -62, -28]) raya(gg, [[-48, y], [0, y + 8, 48, y]], frio(col, 0.3), 2.5); gg.fillStyle = 'rgba(255,255,255,0.35)'; gg.fillRect(-30, -114, 10, 100); } });
        const ll = e.lleno ?? 0;
        forma(g, elip(0, -118, 46, 12), ll > 0.02 ? '#b9cfdf' : frio(col, 0.45), { sombra: 0, brillo: ll > 0.02 ? 3 : 0, lw: 4 });
        if (ll > 0.02) forma(g, elip(0, -118, 34, 7), 'rgba(220,236,246,0.9)', { sombra: 0, brillo: 0, lw: 0 });
        const v = e.vapor ?? 0, t = e.t || 0;
        if (v > 0) { g.save(); g.globalAlpha *= v * 0.7; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const ph = (t * 0.45 + i / 3) % 1, x = -20 + i * 20; g.globalAlpha = v * 0.6 * Math.sin(Math.PI * ph); g.strokeStyle = '#ffffff'; g.lineWidth = 7 - ph * 3; g.beginPath(); g.moveTo(x, -130 - ph * 40); g.bezierCurveTo(x + 18, -150 - ph * 60, x - 18, -175 - ph * 70, x + 6, -200 - ph * 90); g.stroke(); } g.restore(); }
      },
      frente() {}
    };
  };

  TIPOS.trineo = o => {
    const col = o.color || '#c9c3b6', W = 420;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        contacto(g, 0, W, 0.24);
        if (e.carga !== false) { forma(g, rr(-150, -96, 150, 70, 20), '#5b6b8a', { sombra: 8, dentro: gg => raya(gg, [[-140, -62], [-10, -62]], frio('#5b6b8a', 0.3), 2.5) }); forma(g, rr(-20, -84, 130, 58, 18), '#9a4a3a', { sombra: 8 }); raya(g, [[-150, -70], [110, -50]], '#7a5a3a', 5); }
        forma(g, gg => { gg.beginPath(); gg.moveTo(-W / 2, -32); gg.lineTo(W / 2 - 60, -32); gg.quadraticCurveTo(W / 2 + 20, -36, W / 2 + 10, -96); gg.lineTo(W / 2 - 10, -92); gg.quadraticCurveTo(W / 2 - 10, -54, W / 2 - 70, -50); gg.lineTo(-W / 2, -50); gg.closePath(); }, col, { sombra: 6, lw: 4 });
        forma(g, rr(-W / 2, -36, W - 50, 30, 10), tono(col, -0.08), { sombra: 8, dentro: gg => { for (let x = -W / 2 + 30; x < W / 2 - 60; x += 46) forma(gg, elip(x, -21, 5, 5), frio(col, 0.4), { sombra: 0, brillo: 0, lw: 0 }); raya(gg, [[-W / 2, -26], [W / 2 - 50, -26]], tono(col, 0.3), 2); } });
        const tramo = e.tramo || [[W / 2 + 10, -90], [W / 2 + 160, -150]];
        raya(g, tramo, '#7a5a3a', 6); raya(g, tramo, '#b08a5a', 2.5);
      },
      frente() {}
    };
  };

  TIPOS.raquetas = o => {
    const col = o.color || '#8a6a44';
    const una = (g, x, rot, k) => {
      g.save(); g.translate(x, 0); g.rotate(rot); g.scale(k, k);
      forma(g, gg => { gg.beginPath(); gg.moveTo(0, -230); gg.bezierCurveTo(70, -230, 70, -80, 30, -30); gg.lineTo(0, 30); gg.lineTo(-30, -30); gg.bezierCurveTo(-70, -80, -70, -230, 0, -230); gg.closePath(); }, '#e9e2cf', { sombra: 6, lw: 9, dentro: gg => { gg.strokeStyle = '#a58a5f'; gg.lineWidth = 2.5; for (let y = -210; y < 0; y += 20) { gg.beginPath(); gg.moveTo(-60, y); gg.lineTo(60, y + 30); gg.stroke(); gg.beginPath(); gg.moveTo(60, y); gg.lineTo(-60, y + 30); gg.stroke(); } } });
      g.save(); g.beginPath(); g.moveTo(0, -230); g.bezierCurveTo(70, -230, 70, -80, 30, -30); g.lineTo(0, 30); g.lineTo(-30, -30); g.bezierCurveTo(-70, -80, -70, -230, 0, -230); g.closePath(); g.lineWidth = 7; g.strokeStyle = col; g.stroke(); g.restore();
      raya(g, [[-46, -150], [46, -150]], col, 6); raya(g, [[-40, -80], [40, -80]], col, 6);
      g.restore();
    };
    return {
      ancho: 260, anclas: [],
      atras(g, e) {
        if (e.enPie) { for (const s of [-1, 1]) { g.save(); g.translate(s * (e.sep ?? 40), s * 6); g.scale(1, 0.3); una(g, 100, -Math.PI / 2, 0.85); g.restore(); } return; }
        contacto(g, 0, 220, 0.22); una(g, -46, -0.12, 1); una(g, 50, 0.14, 1);
      },
      frente() {}
    };
  };

  TIPOS.cabana = o => {
    const col = o.color || '#8a5a3a', W = 760, H = 360;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const t = e.t || 0;
        contacto(g, 0, W * 1.1, 0.3);
        forma(g, rr(190, -H - 250, 64, 230, 6), '#6f6a72', { sombra: 8, dentro: gg => { for (let y = -H - 230; y < -H; y += 30) raya(gg, [[190, y], [254, y]], frio('#6f6a72', 0.3), 2); } });
        if (e.humo !== false) { g.save(); for (let i = 0; i < 5; i++) { const ph = (t * 0.18 + i / 5) % 1; g.globalAlpha = 0.5 * (1 - ph); masa(g, [[222 + Math.sin(ph * 6 + i) * 30, -H - 270 - ph * 260, 26 + ph * 40]], '#d9dde4', { sombra: 0, lw: 0 }); } g.restore(); }
        forma(g, rr(-W / 2 + 30, -H, W - 60, H, 8), col, { sombra: 16, dentro: gg => { for (let y = -H + 36; y < 0; y += 42) { raya(gg, [[-W / 2, y], [W / 2, y]], frio(col, 0.4), 4); raya(gg, [[-W / 2, y - 14], [W / 2, y - 14]], tono(col, 0.18), 2.5); } } });
        for (let y = -H + 22; y < 0; y += 42) for (const s of [-1, 1]) forma(g, elip(s * (W / 2 - 24), y, 22, 20), tono(col, 0.25), { sombra: 0, brillo: 0, lw: 3.5, dentro: gg => { gg.strokeStyle = frio(col, 0.3); gg.lineWidth = 2; gg.beginPath(); gg.arc(s * (W / 2 - 24), y, 10, 0, TAU); gg.stroke(); } });
        forma(g, rr(-60, -250, 120, 250, 8), '#5a3a26', { sombra: 8, dentro: gg => { for (const x of [-30, 0, 30]) raya(gg, [[x, -244], [x, -4]], frio('#5a3a26', 0.3), 2.5); } }); forma(g, elip(38, -124, 7, 7), '#c9a24a', { sombra: 0, brillo: 0, lw: 2.5 });
        forma(g, rr(-260, -250, 130, 100, 6), '#f0c870', { sombra: 0, brillo: 0, lw: 5, dentro: gg => { raya(gg, [[-195, -250], [-195, -150]], C.LINEA, 4); raya(gg, [[-260, -200], [-130, -200]], C.LINEA, 4); } });
      },
      frente(g) {
        forma(g, poli([[-W / 2 - 40, -H + 6], [0, -H - 220], [W / 2 + 40, -H + 6]]), '#4a3a30', { sombra: 14, dentro: gg => { for (let k = 1; k < 5; k++) raya(gg, [[-W / 2 - 40 + k * 40, -H + 6 - k * 40], [W / 2 + 40 - k * 40, -H + 6 - k * 40]], frio('#4a3a30', 0.3), 3); } });
        masa(g, Array.from({ length: 15 }, (_, i) => { const u = i / 14, x = -W / 2 - 30 + u * (W + 60); return [x, -H + 6 - (1 - Math.abs(u * 2 - 1)) * 214 - 10, 34]; }), '#f4f7fc', { sombra: 10, lw: 4 });
        masa(g, [[-W / 2 + 20, 0, 40], [-W / 2 + 90, 6, 30], [W / 2 - 20, 0, 40], [W / 2 - 90, 6, 30]], '#f4f7fc', { sombra: 8, lw: 4 });
      }
    };
  };

  TIPOS.sos_nieve = o => {
    const W = 900, h = 260, huella = (g, x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(130,150,190,0.55)'; g.beginPath(); g.ellipse(0, 0, 22, 9, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(90,110,160,0.35)'; g.beginPath(); g.ellipse(2, 1, 14, 5, 0, 0, TAU); g.fill(); g.restore(); };
    const curvaS = cx => { const p = []; for (let i = 0; i <= 48; i++) { const u = i / 48, y = -h + u * h, x = cx - 80 * Math.sin(Math.PI * 2 * u); p.push([x, y]); } return p; };
    const curvaO = cx => { const p = []; for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU; p.push([cx + 95 * Math.sin(a), -h / 2 - (h / 2) * Math.cos(a)]); } return p; };
    const letras = [curvaS(-300), curvaO(0), curvaS(300)];
    return {
      ancho: W, anclas: [], letras,
      atras(g, e) {
        const pr = e.progreso ?? 1;
        const lista = e.flecha ? [[[-380, -130], [-200, -128], [0, -134], [200, -130], [300, -130]], [[300, -130], [210, -210]], [[300, -130], [210, -50]]] : letras;
        lista.forEach((pts0, li) => {
          const pts = e.flecha ? pts0.flatMap((q, i) => i ? Array.from({ length: 8 }, (_, k) => [pts0[i - 1][0] + (q[0] - pts0[i - 1][0]) * (k + 1) / 8, pts0[i - 1][1] + (q[1] - pts0[i - 1][1]) * (k + 1) / 8]) : [q]) : pts0;
          const k = Math.max(0, Math.min(1, pr * lista.length - li)), n = Math.floor(k * (pts.length - 1));
          if (n < 1) return;
          g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= n; i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[0][0], pts[0][1]);
          g.strokeStyle = 'rgba(160,180,215,0.55)'; g.lineWidth = 58; g.stroke(); g.strokeStyle = 'rgba(205,218,240,0.9)'; g.lineWidth = 34; g.stroke(); g.restore();
          for (let i = 1; i <= n; i += 2) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], a = Math.atan2(y1 - y0, x1 - x0); huella(g, x1 + Math.cos(a + Math.PI / 2) * (i % 4 ? 10 : -10), y1 + Math.sin(a + Math.PI / 2) * (i % 4 ? 10 : -10), a); }
        });
      },
      frente() {}
    };
  };


  TIPOS.libro = o => {
    const col = o.color || '#7a2f2f';
    return {
      ancho: 170, anclas: [], agarres: [[-74, -40], [74, -40]],
      atras(g, e) {
        if (!e.enMano) contacto(g, 0, 170, 0.2);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-86, -98); gg.lineTo(0, -88); gg.lineTo(86, -98); gg.lineTo(86, 4); gg.lineTo(0, 12); gg.lineTo(-86, 4); gg.closePath(); }, col, { sombra: 6, lw: 4.5 });
        for (const s of [-1, 1]) forma(g, gg => { gg.beginPath(); gg.moveTo(0, -84); gg.quadraticCurveTo(s * 40, -100, s * 80, -92); gg.lineTo(s * 80, -4); gg.quadraticCurveTo(s * 40, -12, 0, 4); gg.closePath(); }, s < 0 ? '#f3ead6' : '#ebe1ca', { sombra: 4, brillo: 0, lw: 3.5, dentro: gg => { for (let y = -74; y < -10; y += 12) raya(gg, [[s * 12, y + 4], [s * 68, y - 2]], 'rgba(60,50,40,0.35)', 2); } });
        raya(g, [[0, -86], [0, 6]], C.LINEA, 3.5);
      },
      frente() {}
    };
  };

  TIPOS.tubo = o => {
    const col = o.color || '#e9eef4', fr = o.franja || '#c8262b';
    return {
      ancho: 60, anclas: [], agarres: [[0, -60]],
      atras(g, e) {
        if (!e.enMano) contacto(g, 0, 70, 0.2);
        forma(g, rr(-12, -24, 24, 24, 4), '#f2f2f2', { sombra: 3, lw: 3.5 });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-22, -24); gg.lineTo(22, -24); gg.lineTo(30, -126); gg.lineTo(-30, -126); gg.closePath(); }, col, { sombra: 6, lw: 4, dentro: gg => { gg.fillStyle = fr; gg.fillRect(-40, -96, 80, 30); raya(gg, [[-30, -118], [30, -118]], frio(col, 0.3), 2); } });
        forma(g, rr(-32, -136, 64, 12, 3), tono(col, -0.12), { sombra: 0, brillo: 0, lw: 3.5 });
      },
      frente() {}
    };
  };


  /* Objetos agregados para Harriet Jacobs (dic 2026): carta, casa_corte, costura, dinero, goleta, rata, reja, tintero,
     trampilla, vapor.
     Referencias:
     https://docsouth.unc.edu/fpn/jacobs/jacobs.html : "Incidents in the Life of a Slave Girl" (1861): el escondite bajo el
       techo de la casa de su abuela, las cartas, la costura y la huida por barco; de ahí la lista de objetos.
     https://en.wikipedia.org/wiki/Harriet_Jacobs : goleta y vapor de la huida al norte; trampilla y reja del escondite.
     https://en.wikipedia.org/wiki/Schooner : velas de cuchillo y dos mástiles que hacen leer "goleta" y no velero.
     https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/clip : casa_corte dibuja la casa en corte
       (fachada abierta) recortando el interior. */

  TIPOS.carta = o => {
    const papel = o.color || '#f1e7cf', tinta = o.tinta || '#3a2f4a', sello = o.sello || '#9c2f2a', W = 240, H = 300;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const u = C.clamp(e.escrita ?? 1), dob = C.clamp(e.doblada ?? 0);
        contacto(g, 0, W * 1.1, 0.18);
        if (dob > 0.5) {
          forma(g, rr(-W / 2, -H * 0.52, W, H * 0.52, 6), tono(papel, -0.04), { sombra: 6, dentro: gg => { raya(gg, [[-W / 2, -H * 0.52], [0, -H * 0.24], [W / 2, -H * 0.52]], frio(papel, 0.22), 2.4); for (let k = 0; k < 3; k++) raya(gg, [[-60, -70 + k * 18], [60 - k * 20, -70 + k * 18]], tinta, 2.6); } });
          forma(g, elip(0, -H * 0.26, 22, 20), sello, { sombra: 5, lw: 3.5, dentro: gg => raya(gg, [[-8, -H * 0.26 - 4], [8, -H * 0.26 + 4]], tono(sello, 0.3), 2.5) });
          return;
        }
        forma(g, rr(-W / 2, -H, W, H, 4), papel, { sombra: 8, dentro: gg => { raya(gg, [[-W / 2, -H * 0.5], [W / 2, -H * 0.5]], frio(papel, 0.14), 2); const n = 11; for (let k = 0; k < n; k++) { const vis = C.clamp(u * n - k); if (vis <= 0) break; const y = -H + 34 + k * 23, x0 = -W / 2 + 24, L = (W - 48 - (k === n - 1 ? 80 : (C.hash(k) * 30))) * vis; gg.beginPath(); gg.moveTo(x0, y); for (let x = 0; x <= L; x += 9) gg.lineTo(x0 + x, y + Math.sin(x * 0.45 + k) * 2.6); gg.strokeStyle = tinta; gg.lineWidth = 2.4; gg.stroke(); } } });
      },
      frente() {}
    };
  };

  TIPOS.casa_corte = o => {
    const madera = o.color || '#b98d62', papel = o.pared || '#d8c6a4', techo = o.techo || '#5a4a48', W = 1040, HC = 540, CI = -HC - 24, PICO = 230;
    const yTecho = x => CI - PICO * (1 - Math.abs(x) / (W / 2 + 60));
    const hueco = g => { g.beginPath(); g.moveTo(-W / 2 + 30, CI); g.lineTo(W / 2 - 30, CI); for (let x = W / 2 - 30; x >= -W / 2 + 30; x -= 40) g.lineTo(x, yTecho(x) + 22); g.closePath(); };
    return {
      ancho: W + 160,
      anclas: [{ x: 200, y: CI - 70, escala: 0.82, rot: -90 }, { x: -260, y: 0, escala: 1 }, { x: 250, y: 0, escala: 1 }],
      interior(g, i) { if (i === 0) hueco(g); else { g.beginPath(); g.rect(i === 1 ? -W / 2 + 34 : 40, -HC, i === 1 ? W / 2 - 74 : W / 2 - 74, HC); } },
      atras(g, e) {
        const t = e.t || 0, luz = C.clamp(e.luz ?? 1);
        contacto(g, 0, W * 1.15, 0.3);
        forma(g, rr(-W / 2 - 20, -18, W + 40, 34, 4), '#8d6a58', { sombra: 4, dentro: gg => { for (let x = -W / 2; x < W / 2; x += 60) raya(gg, [[x, -18], [x, 16]], frio('#8d6a58', 0.3), 2); } });
        forma(g, rr(-W / 2, -HC, W, HC, 2), papel, { sombra: 0, brillo: 0, lw: 0, dentro: gg => { gg.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = -W / 2; x < W / 2; x += 70) gg.fillRect(x, -HC, 30, HC); gg.fillStyle = tono(papel, -0.18); gg.fillRect(-W / 2, -120, W, 120); } });
        forma(g, rr(-W / 2 + 70, -HC + 120, 160, 200, 4), '#8fb2cc', { sombra: 0, brillo: 0, lw: 4, dentro: gg => { raya(gg, [[-W / 2 + 150, -HC + 120], [-W / 2 + 150, -HC + 320]], '#f2ead8', 8); raya(gg, [[-W / 2 + 70, -HC + 220], [-W / 2 + 230, -HC + 220]], '#f2ead8', 8); } });
        forma(g, rr(-130, -300, 150, 300, 6), '#8d6a58', { sombra: 8, dentro: gg => { gg.fillStyle = '#2a1d18'; gg.fillRect(-100, -170, 90, 170); } });
        forma(g, rr(-150, -320, 190, 24, 4), tono('#8d6a58', -0.1), { sombra: 3, lw: 3.5 });
        forma(g, rr(20, -HC, 24, HC, 2), tono(madera, -0.1), { sombra: 4 });
        forma(g, hueco, '#2a201c', { sombra: 0, brillo: 0, lw: 0, dentro: gg => { gg.strokeStyle = 'rgba(120,90,60,0.35)'; gg.lineWidth = 3; for (let x = -W / 2 + 80; x < W / 2; x += 90) { gg.beginPath(); gg.moveTo(x, CI); gg.lineTo(x * 0.6, yTecho(x * 0.6)); gg.stroke(); } if (luz > 0) { const rx = W / 2 - 70, ry = CI - 46; gg.save(); gg.globalCompositeOperation = 'screen'; const gr = gg.createRadialGradient(rx, ry, 4, rx, ry, 360); gr.addColorStop(0, `rgba(255,220,160,${0.5 * luz})`); gr.addColorStop(1, 'rgba(255,220,160,0)'); gg.fillStyle = gr; gg.fillRect(rx - 380, ry - 300, 760, 500); gg.restore(); } } });
      },
      frente(g, e) {
        const u = C.clamp(e.trampilla ?? 0), luz = C.clamp(e.luz ?? 1);
        forma(g, rr(-W / 2, CI, W, 26, 3), tono(madera, -0.2), { sombra: 4, dentro: gg => { for (let x = -W / 2 + 60; x < W / 2; x += 120) raya(gg, [[x, CI + 2], [x, CI + 24]], frio(madera, 0.35), 2); } });
        g.save(); g.translate(W / 2 - 260, CI + 26); g.rotate(-u * 1.3); forma(g, rr(0, -26, 150, 26, 3), tono(madera, 0.08), { sombra: 3, lw: 4 }); g.restore();
        for (const s of [-1, 1]) forma(g, rr(s > 0 ? W / 2 - 34 : -W / 2 - 10, -HC - 30, 44, HC + 30, 3), madera, { sombra: 6, dentro: gg => { for (let y = -HC; y < 0; y += 46) raya(gg, [[s > 0 ? W / 2 - 34 : -W / 2 - 10, y], [s > 0 ? W / 2 + 10 : -W / 2 + 34, y]], frio(madera, 0.3), 2); } });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-W / 2 - 90, CI + 30); gg.lineTo(0, CI - PICO - 70); gg.lineTo(W / 2 + 90, CI + 30); gg.lineTo(W / 2 + 60, CI + 48); gg.lineTo(0, CI - PICO - 30); gg.lineTo(-W / 2 - 60, CI + 48); gg.closePath(); }, techo, { sombra: 8, dentro: gg => { for (let k = 0; k < 6; k++) { const f = k / 6; raya(gg, [[-W / 2 - 70 + f * (W / 2 + 60), CI + 30 - f * (PICO + 90)], [-W / 2 - 40 + f * (W / 2 + 40), CI + 46 - f * (PICO + 70)]], frio(techo, 0.3), 2); } } });
        forma(g, rr(-W / 2 + 180, CI - PICO - 120, 70, 150, 4), '#9c5b4a', { sombra: 6, dentro: gg => { for (let y = CI - PICO - 110; y < CI; y += 22) raya(gg, [[-W / 2 + 180, y], [-W / 2 + 250, y]], frio('#9c5b4a', 0.3), 1.8); } });
        if (luz > 0) { const rx = W / 2 + 4, ry = CI - 46; g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = `rgba(255,236,190,${0.9 * luz})`; g.beginPath(); g.ellipse(rx, ry, 6, 9, 0, 0, TAU); g.fill(); g.restore(); }
      }
    };
  };

  TIPOS.costura = o => {
    const tela = o.color || '#c9b99a', hilo = o.hilo || '#9c3b34';
    return {
      ancho: 280, anclas: [],
      atras(g, e) {
        const t = e.t || 0, pun = C.clamp(e.puntadas ?? 1);
        contacto(g, 0, 260, 0.2);
        forma(g, poli([[-70, -170], [-30, -186], [30, -186], [70, -170], [124, -128], [100, -96], [70, -114], [66, 0], [-66, 0], [-70, -114], [-100, -96], [-124, -128]]), tela, { sombra: 8, dentro: gg => { raya(gg, [[-30, -186], [0, -160], [30, -186]], frio(tela, 0.3), 2.4); const n = Math.floor(10 * pun); for (let k = 0; k < n; k++) raya(gg, [[-58 + k * 12, -20], [-52 + k * 12, -20]], hilo, 3); } });
        const yA = -40 + Math.sin(t * 3) * 10;
        raya(g, [[-58 + Math.floor(10 * pun) * 12, -20], [40, yA - 40, 96, yA - 60]], hilo, 2.2);
        g.save(); g.translate(96, yA - 60); g.rotate(-0.7 + Math.sin(t * 3) * 0.15); forma(g, rr(-3, -46, 6, 50, 3), '#c9ccd4', { sombra: 0, brillo: 2, lw: 2.5 }); g.restore();
      },
      frente() {}
    };
  };

  TIPOS.dinero = o => {
    const bil = o.color || '#c9d1b0', moneda = o.moneda || '#d9b45c';
    return {
      ancho: 300, anclas: [],
      atras(g) {
        contacto(g, 0, 300, 0.24);
        for (let k = 0; k < 5; k++) forma(g, rr(-120 + k * 3, -24 - k * 16, 200, 26, 4), k % 2 ? bil : tono(bil, -0.06), { sombra: 3, brillo: 0, lw: 3, dentro: gg => { raya(gg, [[-100 + k * 3, -12 - k * 16], [60 + k * 3, -12 - k * 16]], frio(bil, 0.25), 1.6); } });
        forma(g, rr(-40, -110, 34, 92, 4), '#8a5a3b', { sombra: 3, brillo: 0, lw: 3 });
        for (let k = 0; k < 4; k++) forma(g, elip(110, -14 - k * 13, 40, 14), k % 2 ? moneda : tono(moneda, -0.1), { sombra: 3, brillo: 2, lw: 3, dentro: gg => raya(gg, [[90, -14 - k * 13], [128, -14 - k * 13]], frio(moneda, 0.3), 2) });
      },
      frente() {}
    };
  };

  TIPOS.goleta = o => {
    const casco = o.color || '#2b2830', vela = o.vela || '#d9cfb8', L = 1200, agua = o.agua;
    return {
      ancho: L, anclas: [],
      atras(g, e) {
        const t = e.t || 0;
        for (const [x, h] of [[-200, 1000], [220, 900]]) {
          forma(g, rr(x - 11, -150 - h, 22, h, 6), '#4a3526', { sombra: 4, brillo: 2 });
          forma(g, rr(x - 160, -150 - h * 0.72, 320, 16, 6), '#4a3526', { sombra: 2, lw: 3 });
          forma(g, gg => { gg.beginPath(); gg.moveTo(x - 150, -150 - h * 0.72 + 14); for (let k = 0; k <= 6; k++) gg.quadraticCurveTo(x - 150 + k * 50 - 25, -150 - h * 0.72 + 50, x - 150 + k * 50, -150 - h * 0.72 + 14); gg.closePath(); }, vela, { sombra: 5, lw: 3 });
          raya(g, [[x, -150 - h], [x + (x < 0 ? -1 : 1) * 520, -150]], 'rgba(30,26,36,0.7)', 2.5);
        }
        g.save(); g.translate(430, -260); const k = 0.85 + 0.15 * Math.sin(t * 2.3);
        g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(0, 0, 6, 0, 0, 260); gr.addColorStop(0, `rgba(255,200,110,${0.55 * k})`); gr.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gr; g.fillRect(-260, -260, 520, 520); g.restore();
        forma(g, rr(-22, -36, 44, 56, 6), '#ffd27a', { sombra: 4, lw: 3.5, dentro: gg => { raya(gg, [[-22, -8], [22, -8]], '#3d3b45', 3); } });
        g.restore();
      },
      frente(g, e) {
        const t = e.t || 0;
        forma(g, gg => { gg.beginPath(); gg.moveTo(-L / 2 - 40, -190); gg.lineTo(L / 2 + 120, -210); gg.quadraticCurveTo(L / 2, 30, L / 2 - 180, 40); gg.lineTo(-L / 2 + 80, 40); gg.quadraticCurveTo(-L / 2 - 30, 0, -L / 2 - 40, -190); gg.closePath(); }, casco, { sombra: 18, dentro: gg => { raya(gg, [[-L / 2 - 40, -150], [L / 2 + 100, -170]], tono(casco, 0.3), 5); for (let y = -110; y < 30; y += 40) raya(gg, [[-L / 2, y], [L / 2, y - 14]], frio(casco, 0.3), 2.2); } });
        raya(g, [[L / 2 + 110, -205], [L / 2 + 420, -330]], '#4a3526', 12);
        if (agua) { g.save(); g.beginPath(); g.moveTo(-L, 90); for (let x = -L; x <= L; x += 24) g.lineTo(x, 8 + Math.sin(x * 0.017 + t * 1.6) * 6); g.lineTo(L, 90); g.closePath(); aguaSuave(g, agua, L, 90); g.restore(); }
      }
    };
  };

  TIPOS.rata = o => {
    const col = o.color || '#6e6670';
    return {
      ancho: 200, anclas: [],
      atras(g, e) {
        const t = e.t || 0, c = Math.sin(t * 22);
        contacto(g, 0, 150, 0.3);
        raya(g, [[-60, -26], [-120, -20 + c * 8, -150, -50]], tono(col, 0.15), 6);
        for (const [x, f] of [[-34, 0], [-18, Math.PI], [36, Math.PI * 0.5], [50, Math.PI * 1.5]]) raya(g, [[x, -14], [x + Math.sin(t * 22 + f) * 10, 0]], '#d9a5a0', 5);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-64, -20); gg.quadraticCurveTo(-60, -72, 10, -64); gg.quadraticCurveTo(62, -58, 84, -24); gg.quadraticCurveTo(64, -6, -50, -8); gg.closePath(); }, col, { sombra: 6, lw: 3.5 });
        forma(g, elip(42, -62, 14, 12), '#d9a5a0', { sombra: 2, brillo: 0, lw: 3 });
        forma(g, elip(84, -24, 6, 6), '#d9a5a0', { sombra: 0, brillo: 0, lw: 2.5 });
        g.fillStyle = C.LINEA; g.beginPath(); g.arc(62, -38, 4.5, 0, TAU); g.fill();
      },
      frente() {}
    };
  };

     https://en.wikipedia.org/wiki/Schooner : goleta de dos mástiles, para el barco de la fuga (distinto del velero del video anterior). */
  TIPOS.reja = o => {
    const col = o.color || '#ece4d2', W = o.ancho || 760, H = 196, puertaW = 190;
    const estaca = (g, x, h, c) => forma(g, poli([[x - 15, 0], [x + 15, 0], [x + 15, -h + 22], [x, -h], [x - 15, -h + 22]]), c, { sombra: 5, brillo: 2, lw: 3.5 });
    return {
      ancho: W, anclas: [],
      atras(g) {
        contacto(g, 0, W * 1.02, 0.2);
        for (const y of [-H * 0.72, -H * 0.3]) forma(g, rr(-W / 2, y, W, 18, 4), tono(col, -0.12), { sombra: 3, brillo: 0, lw: 3.5 });
        for (let x = -W / 2 + 20; x <= W / 2 - 10; x += 46) if (Math.abs(x) > puertaW / 2 + 16) estaca(g, x, H, col);
      },
      frente(g, e) {
        const u = C.clamp(e.abierta ?? 0), w = puertaW * (1 - 0.75 * u);
        for (const s of [-1, 1]) forma(g, rr(s * (puertaW / 2 + 12) - 13, -H - 30, 26, H + 30, 5), tono(col, -0.18), { sombra: 5, dentro: gg => raya(gg, [[s * (puertaW / 2 + 12), -H], [s * (puertaW / 2 + 12), -10]], frio(col, 0.25), 2) });
        g.save(); g.translate(-puertaW / 2, 0);
        for (const y of [-H * 0.72, -H * 0.3]) forma(g, rr(4, y, w - 8, 16, 4), tono(col, -0.08), { sombra: 3, brillo: 0, lw: 3 });
        forma(g, poli([[8, -H * 0.3], [w - 12, -H * 0.72 + 14], [w - 4, -H * 0.72 + 22], [14, -H * 0.3 + 10]]), tono(col, -0.1), { sombra: 2, brillo: 0, lw: 3 });
        for (let k = 0; k < 4; k++) { const x = 22 + k * (w - 44) / 3; g.save(); g.translate(x, 0); g.scale(1 - 0.6 * u, 1); estaca(g, 0, H - 14, col); g.restore(); }
        forma(g, elip(w - 18, -H * 0.5, 7, 7), '#3d3b45', { sombra: 0, brillo: 0, lw: 2.5 });
        g.restore();
      }
    };
  };

  TIPOS.tintero = o => {
    const vid = o.color || '#2d3a4a', pluma = o.pluma || '#efe9dc';
    return {
      ancho: 180, anclas: [],
      atras(g, e) {
        const t = e.t || 0;
        contacto(g, 0, 150, 0.24);
        forma(g, poli([[-46, 0], [46, 0], [38, -62], [16, -74], [-16, -74], [-38, -62]]), vid, { sombra: 8, dentro: gg => { gg.fillStyle = 'rgba(255,255,255,0.22)'; gg.fillRect(-30, -60, 10, 50); } });
        forma(g, rr(-18, -88, 36, 16, 5), tono(vid, -0.2), { sombra: 2, lw: 3 });
        g.save(); g.translate(6, -84); g.rotate(0.42 + Math.sin(t * 0.8) * 0.02);
        forma(g, gg => { gg.beginPath(); gg.moveTo(0, 0); gg.quadraticCurveTo(-36, -120, 6, -250); gg.quadraticCurveTo(34, -120, 8, 0); gg.closePath(); }, pluma, { sombra: 6, dentro: gg => { raya(gg, [[3, -10], [8, -240]], frio(pluma, 0.3), 2.2); for (let k = 1; k < 7; k++) raya(gg, [[6, -30 * k], [-18, -30 * k + 18]], frio(pluma, 0.2), 1.6); } });
        g.restore();
      },
      frente() {}
    };
  };

  TIPOS.trampilla = o => {
    const col = o.color || '#8a6142', W = 300, D = 210;
    return {
      ancho: W + 60, anclas: [],
      atras(g, e) {
        const u = C.clamp(e.abierta ?? 0);
        forma(g, rr(-W / 2 - 22, -D - 22, W + 44, D + 44, 6), tono(col, -0.18), { sombra: 6, dentro: gg => { for (let y = -D - 22; y < 22; y += 46) raya(gg, [[-W / 2 - 22, y], [W / 2 + 22, y]], frio(col, 0.4), 2.4); } });
        forma(g, rr(-W / 2, -D, W, D, 3), '#120d0c', { sombra: 0, brillo: 0, lw: 4 });
        if (u > 0) { g.save(); g.globalAlpha = 0.5 * u; const gr = g.createLinearGradient(0, -D, 0, 0); gr.addColorStop(0, 'rgba(255,220,150,0.5)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(-W / 2, -D, W, D); g.restore(); }
      },
      frente(g, e) {
        const u = C.clamp(e.abierta ?? 0), h = D * (1 - u * 1.65);
        g.save(); g.translate(0, -D);
        const ys = [Math.min(0, h), Math.max(0, h)], alto = Math.max(8, Math.abs(h));
        forma(g, rr(-W / 2 + 2, h < 0 ? h : 0, W - 4, alto, 3), h < 0 ? tono(col, 0.12) : col, { sombra: 8, dentro: gg => { for (let k = 1; k < 5; k++) raya(gg, [[-W / 2 + k * W / 5, ys[0]], [-W / 2 + k * W / 5, ys[0] + alto]], frio(col, 0.32), 2.4); } });
        if (alto > 30) for (const x of [-W / 2 + 46, W / 2 - 46]) forma(g, rr(x - 22, (h < 0 ? h : 0) + alto * 0.06, 44, 14, 4), '#3d3b45', { sombra: 0, brillo: 2, lw: 2.5 });
        if (alto > 60) forma(g, elip(0, (h < 0 ? h : 0) + alto * 0.62, 16, 16 * alto / D), 'rgba(0,0,0,0)', { sombra: 0, brillo: 0, lw: 4 });
        g.restore();
      }
    };
  };

  TIPOS.vapor = o => {
    const casco = o.color || '#2f2b33', cab = o.camarote || '#e6dcc4', rueda = o.rueda || '#9c3b34', L = 1400, agua = o.agua;
    return {
      ancho: L, anclas: [],
      atras(g, e) {
        const t = e.t || 0;
        for (const [x, s] of [[-120, 0], [80, 1.7]]) {
          for (let k = 0; k < 6; k++) { const ph = (t * 0.35 + k / 6 + s * 0.1) % 1; g.save(); g.globalAlpha = 0.7 * (1 - ph); masa(g, [[x - ph * 260, -560 - ph * 380, 40 + ph * 70]], '#7c7682', { lw: 0, sombra: 8 }); g.restore(); }
          forma(g, rr(x - 26, -560, 52, 320, 6), '#1d1b22', { sombra: 4, brillo: 3, dentro: gg => { gg.fillStyle = rueda; gg.fillRect(x - 30, -540, 60, 22); } });
          forma(g, rr(x - 36, -580, 72, 26, 6), tono('#1d1b22', 0.2), { sombra: 2, lw: 3.5 });
        }
        forma(g, rr(-L / 2 + 140, -250, L - 320, 110, 6), cab, { sombra: 10, dentro: gg => { for (let x = -L / 2 + 180; x < L / 2 - 200; x += 70) forma(gg, rr(x, -226, 34, 46, 4), '#3b4a5f', { sombra: 0, brillo: 0, lw: 3 }); } });
        forma(g, rr(-L / 2 + 120, -268, L - 280, 22, 4), tono(cab, -0.2), { sombra: 3, lw: 3.5 });
      },
      frente(g, e) {
        const t = e.t || 0;
        forma(g, gg => { gg.beginPath(); gg.moveTo(-L / 2, -150); gg.lineTo(L / 2 + 80, -160); gg.quadraticCurveTo(L / 2, 20, L / 2 - 160, 30); gg.lineTo(-L / 2 + 60, 30); gg.quadraticCurveTo(-L / 2 - 10, 0, -L / 2, -150); gg.closePath(); }, casco, { sombra: 16, dentro: gg => { raya(gg, [[-L / 2, -120], [L / 2 + 60, -130]], tono(cab, -0.1), 6); } });
        g.save(); g.translate(-20, -90);
        forma(g, gg => { gg.beginPath(); gg.arc(0, 0, 190, Math.PI, 0); gg.lineTo(190, 70); gg.lineTo(-190, 70); gg.closePath(); }, rueda, { sombra: 10, dentro: gg => { for (let k = 0; k < 9; k++) { const a = Math.PI + k * Math.PI / 8 + (t * 0.8) % (Math.PI / 8); raya(gg, [[0, 0], [Math.cos(a) * 180, Math.sin(a) * 180]], tono(rueda, -0.3), 5); } gg.beginPath(); gg.arc(0, 0, 150, Math.PI, 0); gg.strokeStyle = tono(rueda, 0.25); gg.lineWidth = 5; gg.stroke(); } });
        g.restore();
        if (agua) { g.save(); g.beginPath(); g.moveTo(-L, 90); for (let x = -L; x <= L; x += 24) g.lineTo(x, 8 + Math.sin(x * 0.015 + t * 2) * 7); g.lineTo(L, 90); g.closePath(); aguaSuave(g, agua, L, 90); g.restore(); }
      }
    };
  };

  /* Objetos agregados para Las hermanas Mirabal (dic 2026): casa_campo, reja_carcel, camion, garita, mariposa.
     Referencias:
     https://es.wikipedia.org/wiki/Casa_Museo_Hermanas_Mirabal : casa de campo de una planta con portal al frente, que es lo
       que identifica una casa rural dominicana (fachada de tablas pintadas, techo de zinc, persianas de madera).
     https://en.wikipedia.org/wiki/Corrugated_galvanised_iron : el techo de zinc se reconoce por sus canales paralelos;
       por eso el techo lleva rayas verticales repetidas y un tono plateado.
     https://en.wikipedia.org/wiki/Prison_cell : frente de celda con barrotes verticales, travesaño y puerta corrediza con candado.
     https://en.wikipedia.org/wiki/Stake_truck : camión de redilas de los años 50 (cabina con cofre, caja de carga con estacas
       de madera, faros redondos).
     https://en.wikipedia.org/wiki/Sentry_box : garita de guardia (caseta angosta con techo a dos aguas y ventanilla) junto a
       una pluma de paso pintada a rayas, lo que hace leer "entrada de base militar".
     https://en.wikipedia.org/wiki/Monarch_butterfly : alas anaranjadas con borde negro y puntos blancos; el aleteo se dibuja
       encogiendo las alas en x (vista de frente), a menos de 6 ciclos por segundo. */

  TIPOS.casa_campo = o => {
    const col = o.color || '#7fb3a8', marco = o.marco || '#f1ead8', zinc = o.techo || '#a3a8ad', pta = o.puerta || '#8a5a3a', W = 1300;
    const vent = [150, -500, 300, 280], door = [-330, -490, 210, 490];
    const hueco = (g, r) => { g.beginPath(); g.rect(r[0], r[1], r[2], r[3]); };
    return {
      ancho: 1560, anclas: [{ x: vent[0] + vent[2] / 2, y: -10, escala: 1 }, { x: door[0] + door[2] / 2, y: 0, escala: 1 }],
      interior(g, i) { hueco(g, i === 1 ? door : vent); },
      atras(g, e) {
        contacto(g, 0, 1700, 0.3);
        forma(g, poli([[-700, -640], [700, -640], [560, -900], [-560, -900]]), zinc, { sombra: 12, dentro: gg => { for (let x = -680; x <= 680; x += 30) raya(gg, [[x, -642], [x * 0.8, -898]], frio(zinc, 0.3), 2.5); } });
        forma(g, rr(-W / 2, -640, W, 640, 4), col, { sombra: 14, dentro: gg => { for (let y = -590; y < 0; y += 52) raya(gg, [[-W / 2 + 6, y], [W / 2 - 6, y]], frio(col, 0.28), 2.4); for (const x of [-560, 40, 560]) raya(gg, [[x, -636], [x, -4]], frio(col, 0.2), 2); } });
        forma(g, rr(-W / 2 - 10, -24, W + 20, 24, 3), tono(col, -0.25), { sombra: 4 });
        const luz = C.clamp(e.luz ?? 0), adentro = luz > 0 ? `rgb(${Math.round(42 + 213 * luz)},${Math.round(36 + 181 * luz)},${Math.round(32 + 106 * luz)})` : '#2a2420';
        for (const r of [vent, door]) forma(g, rr(r[0], r[1], r[2], r[3], 2), adentro, { sombra: 0, brillo: 0, lw: 3 });
      },
      frente(g, e) {
        const ab = C.clamp(e.abierta ?? 0);
        const [vx, vy, vw, vh] = vent;
        forma(g, rr(vx - 14, vy - 14, vw + 28, 22, 4), marco, { sombra: 4 }); forma(g, rr(vx - 22, vy + vh - 6, vw + 44, 24, 4), marco, { sombra: 5 });
        for (const s of [0, 1]) { const x0 = s ? vx + vw + 8 : vx - 8 - 118; forma(g, rr(x0, vy, 118, vh, 4), tono(pta, 0.12), { sombra: 6, dentro: gg => { for (let y = vy + 22; y < vy + vh - 10; y += 26) raya(gg, [[x0 + 12, y], [x0 + 106, y + 8]], frio(pta, 0.35), 3); } }); }
        raya(g, [[vx + vw / 2, vy + 4], [vx + vw / 2, vy + vh - 4]], marco, 8);
        const [dx, dy, dw, dh] = door;
        forma(g, rr(dx - 16, dy - 16, dw + 32, 22, 4), marco, { sombra: 4 });
        for (const x of [dx - 16, dx + dw]) forma(g, rr(x, dy, 16, dh, 2), marco, { sombra: 3, brillo: 0 });
        const hw = dw * (1 - ab * 0.82);
        forma(g, rr(dx, dy, hw, dh, 3), pta, { sombra: 8, dentro: gg => { raya(gg, [[dx + 20, dy + 30], [dx + hw - 20, dy + 30]], frio(pta, 0.3), 3); for (const y of [dy + 60, dy + 270]) gg.strokeRect && forma(gg, rr(dx + 24, y, Math.max(8, hw - 48), 170, 6), tono(pta, -0.08), { sombra: 3, brillo: 2, lw: 2.5 }); } });
        forma(g, elip(dx + hw - 24, dy + dh * 0.52, 9, 9), '#c9a640', { sombra: 2, brillo: 2, lw: 2.5 });
        forma(g, poli([[-760, -560], [760, -560], [700, -660], [-700, -660]]), tono(zinc, 0.06), { sombra: 9, dentro: gg => { for (let x = -740; x <= 740; x += 30) raya(gg, [[x, -562], [x * 0.93, -658]], frio(zinc, 0.3), 2.2); } });
        for (const x of [-730, -10, 730]) forma(g, rr(x - 13, -560, 26, 560, 4), '#7a5a3e', { sombra: 5, dentro: gg => raya(gg, [[x - 4, -540], [x - 4, -20]], frio('#7a5a3e', 0.3), 2) });
      }
    };
  };

  TIPOS.reja_carcel = o => {
    const fierro = o.color || '#7d838d', muro = o.muro || '#3e3a37', W = 560, Hh = 560, xs = [-210, -158, -105, -52, 0, 52, 105, 158, 210];
    const barra = (g, x, y0, y1) => forma(g, rr(x - 8, y0, 16, y1 - y0, 7), fierro, { sombra: 4, brillo: 3, lw: 3.5 });
    return {
      ancho: W + 60, anclas: [{ x: -120, y: -14, escala: 1 }, { x: 120, y: -14, escala: 1 }],
      interior(g) { g.beginPath(); g.rect(-W / 2 + 24, -Hh + 30, W - 48, Hh - 30); },
      atras(g) {
        contacto(g, 0, W * 1.15, 0.32);
        forma(g, rr(-W / 2, -Hh, W, Hh, 2), muro, { sombra: 0, brillo: 0, lw: 3, dentro: gg => { for (let y = -Hh + 70, f = 0; y < 0; y += 72, f++) { raya(gg, [[-W / 2, y], [W / 2, y]], frio(muro, 0.35), 3); for (let x = -W / 2 + (f % 2 ? 60 : 0); x < W / 2; x += 120) raya(gg, [[x, y], [x, y - 72]], frio(muro, 0.35), 3); } const gr = gg.createLinearGradient(0, -Hh, 0, 0); gr.addColorStop(0, 'rgba(10,8,8,0.55)'); gr.addColorStop(1, 'rgba(10,8,8,0.1)'); gg.fillStyle = gr; gg.fillRect(-W / 2, -Hh, W, Hh); } });
      },
      frente(g, e) {
        const ab = C.clamp(e.abierta ?? 0), dx = ab * 230;
        forma(g, rr(-W / 2 - 30, -Hh - 30, 34, Hh + 30, 3), tono(muro, 0.12), { sombra: 6 });
        forma(g, rr(W / 2 - 4, -Hh - 30, 34, Hh + 30, 3), tono(muro, 0.12), { sombra: 6 });
        forma(g, rr(-W / 2 - 30, -Hh - 40, W + 60, 40, 3), tono(muro, 0.18), { sombra: 7 });
        for (const x of xs) if (x < -110 || x > 110) barra(g, x, -Hh, 0);
        g.save(); g.beginPath(); g.rect(-W / 2 + 4, -Hh - 10, W - 8, Hh + 20); g.clip(); g.translate(dx, 0);
        for (const x of xs) if (x >= -110 && x <= 110) barra(g, x, -Hh + 6, -6);
        for (const y of [-Hh + 40, -290, -40]) forma(g, rr(-122, y - 9, 244, 18, 6), tono(fierro, 0.08), { sombra: 3, brillo: 2, lw: 3 });
        g.restore();
        for (const y of [-Hh + 40, -40]) { forma(g, rr(-W / 2 + 4, y - 9, 140, 18, 6), tono(fierro, 0.08), { sombra: 3, brillo: 2, lw: 3 }); forma(g, rr(W / 2 - 144, y - 9, 140, 18, 6), tono(fierro, 0.08), { sombra: 3, brillo: 2, lw: 3 }); }
        if (ab < 0.05) { raya(g, [[124, -316], [124, -340, 146, -340], [168, -340, 168, -316]], '#8a8f98', 7); forma(g, rr(110, -318, 72, 62, 10), '#c9a640', { sombra: 5, brillo: 3, lw: 3.5, dentro: gg => forma(gg, elip(146, -290, 6, 9), '#4a3a1a', { sombra: 0, brillo: 0, lw: 0 }) }); }
      }
    };
  };

  TIPOS.camion = o => {
    const col = o.color || '#5b6f4a', mad = o.madera || '#9a7a52', llanta = '#2b2930', vidrio = '#2f3b52';
    const ven = [[96, -330], [236, -330], [236, -220], [96, -220]];
    const rueda = (g, x, giro) => {
      forma(g, elip(x, -60, 60, 60), llanta, { sombra: 6, brillo: 0 });
      forma(g, elip(x, -60, 32, 32), '#a9aeb6', { sombra: 4, lw: 3.5 });
      g.save(); g.translate(x, -60); g.rotate(giro); for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); raya(g, [[0, 8], [0, 26]], '#7a808c', 4.5); } g.restore();
    };
    return {
      ancho: 860, anclas: [{ x: 168, y: -66, escala: 0.62 }],
      interior(g) { poli(ven)(g); },
      atras(g) {
        contacto(g, 0, 920, 0.3);
        forma(g, rr(-430, -130, 820, 44, 6), '#3a3a40', { sombra: 4 });
        forma(g, rr(-430, -330, 470, 210, 6), mad, { sombra: 10, dentro: gg => { for (let y = -300; y < -125; y += 44) raya(gg, [[-426, y], [36, y]], frio(mad, 0.35), 3); } });
        for (const x of [-420, -270, -120, 26]) forma(g, rr(x - 4, -380, 22, 260, 4), tono(mad, -0.18), { sombra: 4 });
        forma(g, poli([[60, -120], [60, -344], [240, -344], [262, -300], [262, -120]]), col, { sombra: 12, brillo: 5 });
        forma(g, poli(ven), vidrio, { sombra: 0, brillo: 0, lw: 4 });
      },
      frente(g, e) {
        const giro = e.giro ?? 0, fa = C.clamp(e.faros ?? 0);
        g.save(); poli(ven)(g); g.clip(); g.fillStyle = 'rgba(190,220,255,0.14)'; g.fillRect(90, -340, 160, 130); raya(g, [[130, -226], [170, -326]], 'rgba(255,255,255,0.35)', 12); g.restore();
        forma(g, poli([[262, -120], [262, -236], [400, -226], [418, -200], [418, -120]]), col, { sombra: 10, brillo: 5, dentro: gg => { for (let y = -214; y < -130; y += 18) raya(gg, [[372, y], [412, y]], frio(col, 0.4), 3); } });
        forma(g, rr(70, -300, 8, 60, 3), '#2a2a30', { sombra: 0, brillo: 0, lw: 2.5 });
        forma(g, elip(392, -196, 20, 20), fa > 0 ? `rgb(255,${Math.round(233 + 20 * fa)},${Math.round(166 + 80 * fa)})` : '#d9d2b0', { sombra: 3, brillo: 2, lw: 3.5 });
        forma(g, rr(250, -110, 186, 24, 9), '#8f96a3', { sombra: 4, brillo: 3, lw: 3.5 });
        for (const x of [-290, 300]) { g.save(); g.beginPath(); g.arc(x, -60, 74, Math.PI, 0); g.closePath(); g.fillStyle = frio(col, 0.55); g.fill(); g.restore(); rueda(g, x, giro); }
      }
    };
  };

  TIPOS.garita = o => {
    const col = o.color || '#d6cfbd', techo = o.techo || '#8a4a3a', ven = [-86, -400, 172, 140];
    return {
      ancho: 900, anclas: [{ x: 0, y: -40, escala: 0.9 }],
      interior(g) { g.beginPath(); g.rect(ven[0], ven[1], ven[2], ven[3]); },
      atras(g) {
        contacto(g, 160, 980, 0.28);
        forma(g, rr(680, -760, 14, 760, 5), '#8a8f98', { sombra: 3, brillo: 2, lw: 3 });
        forma(g, rr(694, -744, 150, 50, 2), '#2b4c8c', { sombra: 3, brillo: 0, lw: 3, dentro: gg => { gg.fillStyle = '#c8262b'; gg.fillRect(769, -744, 75, 25); gg.fillRect(694, -719, 75, 25); gg.fillStyle = '#f2f2f2'; gg.fillRect(694, -723, 150, 8); gg.fillRect(765, -744, 8, 50); } });
        forma(g, rr(190, -250, 40, 250, 4), '#5a5e66', { sombra: 5 });
        forma(g, rr(210, -222, 440, 30, 12), '#f2f2f2', { sombra: 5, dentro: gg => { gg.fillStyle = '#c8262b'; for (let x = 250; x < 650; x += 120) gg.fillRect(x, -222, 60, 30); } });
        forma(g, rr(-140, -540, 280, 540, 4), col, { sombra: 12, dentro: gg => { for (let x = -110; x < 140; x += 48) raya(gg, [[x, -536], [x, -6]], frio(col, 0.22), 2.4); } });
        forma(g, rr(ven[0], ven[1], ven[2], ven[3], 2), '#2a2622', { sombra: 0, brillo: 0, lw: 3 });
      },
      frente(g) {
        forma(g, rr(ven[0] - 14, ven[1] + ven[3] - 4, ven[2] + 28, 22, 4), tono(col, -0.15), { sombra: 4 });
        forma(g, rr(ven[0] - 10, ven[1] - 12, ven[2] + 20, 16, 4), tono(col, -0.15), { sombra: 3 });
        forma(g, poli([[-196, -520], [196, -520], [0, -690]]), techo, { sombra: 10, dentro: gg => { for (let k = 1; k < 5; k++) raya(gg, [[-196 + k * 39, -520 - k * 34], [196 - k * 39, -520 - k * 34]], frio(techo, 0.3), 2.5); } });
        forma(g, rr(-150, -20, 300, 20, 3), tono(col, -0.25), { sombra: 3 });
      }
    };
  };

  TIPOS.mariposa = o => {
    const col = o.color || '#e8902a', borde = '#1f1a1a';
    const ala = (g, s, k, sup) => {
      const p = sup ? [[0, -4], [s * 34 * k, -46], [s * 62 * k, -40], [s * 58 * k, -6], [0, 2]] : [[0, 2], [s * 46 * k, 6], [s * 40 * k, 34], [s * 14 * k, 30]];
      forma(g, poli(p), col, { sombra: 3, brillo: 2, lw: 2.5, dentro: gg => { raya(gg, p.slice(1, -1), borde, 6); for (const [px, py] of sup ? [[50, -38], [56, -16]] : [[38, 24]]) { gg.fillStyle = '#ffffff'; gg.beginPath(); gg.arc(s * px * k, py, 3, 0, TAU); gg.fill(); } } });
    };
    return {
      ancho: 130, anclas: [],
      atras(g, e) {
        const t = e.t || 0, k = e.quieta ? 0.25 + 0.15 * Math.abs(Math.sin(t * 1.1)) : 0.2 + 0.8 * Math.abs(Math.cos(t * Math.PI * 2.6));
        for (const s of [-1, 1]) { ala(g, s, k, true); ala(g, s, k, false); }
      },
      frente(g) {
        forma(g, rr(-5, -28, 10, 58, 5), borde, { sombra: 0, brillo: 0, lw: 2 });
        raya(g, [[-2, -28], [-14, -48]], borde, 2.5); raya(g, [[2, -28], [14, -48]], borde, 2.5);
      }
    };
  };


  /* Objetos de primer plano para Las hermanas Mirabal (dic 2026): dobladillo (tela, aguja, hilo y papel enrollado) y papel.
     Referencias:
     https://elnuevodiario.com.do/patria-y-pedrito-la-pareja-que-dio-hogar-a-la-resistencia-contra-trujillo/ : según el museo
       de la resistencia, Patria descosía el dobladillo de su ropa, metía papeles enrollados y lo volvía a coser.
     https://en.wikipedia.org/wiki/Hem_(sewing) : el dobladillo es el borde de la tela doblado y cosido con puntadas; las
       puntadas visibles en línea punteada son lo que hace leer "costura".
     https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/setLineDash : puntadas como trazo discontinuo que
       crece con la opción "cosido". */
  TIPOS.dobladillo = o => {
    const tela = o.color || '#6b7a8f', W = 720, flor = o.flor || '#e8dcc0';
    const borde = g => { g.beginPath(); g.moveTo(-W / 2, -250); for (let x = -W / 2; x <= W / 2; x += 40) g.quadraticCurveTo(x + 20, -268 + (Math.abs(x / 40) % 2) * 10, x + 40, -250); g.lineTo(W / 2 - 8, -10); g.lineTo(-W / 2 + 6, 0); g.closePath(); };
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const pap = C.clamp(e.papel ?? 0);
        contacto(g, 0, W, 0.2);
        forma(g, borde, tela, { sombra: 10, dentro: gg => { for (let x = -300; x < W / 2; x += 90) raya(gg, [[x, -250], [x + 12, -150, x + 30, -40]], frio(tela, 0.3), 4); gg.fillStyle = flor; for (let i = 0; i < 26; i++) { const fx = -W / 2 + 30 + C.hash(i) * (W - 60), fy = -235 + C.hash(i * 3.1) * 90; for (let k = 0; k < 5; k++) { gg.beginPath(); gg.arc(fx + Math.cos(k * 1.26) * 7, fy + Math.sin(k * 1.26) * 7, 4, 0, TAU); gg.fill(); } } } });
        if (pap > 0) { const x0 = -W / 2 - 250 + pap * 330; forma(g, rr(x0, -112, 300, 40, 20), '#f4ecd6', { sombra: 5, brillo: 2, lw: 3.5, dentro: gg => { for (let k = 1; k < 5; k++) raya(gg, [[x0 + k * 60, -110], [x0 + k * 60 - 8, -74]], 'rgba(120,90,50,0.4)', 2.5); } }); }
      },
      frente(g, e) {
        const cos = C.clamp(e.cosido ?? 1);
        forma(g, poli([[-W / 2 + 6, -150], [W / 2 - 4, -144], [W / 2 - 10, -10], [-W / 2 + 6, 0]]), tono(tela, -0.12), { sombra: 7, dentro: gg => raya(gg, [[-W / 2 + 8, -146], [W / 2 - 6, -140]], tono(tela, 0.25), 5) });
        g.save(); g.setLineDash([22, 14]); g.strokeStyle = '#f4ecd6'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-W / 2 + 30, -122); g.lineTo(-W / 2 + 30 + (W - 70) * cos, -122 + 5 * cos); g.stroke(); g.restore();
        const nx = -W / 2 + 30 + (W - 70) * cos;
        raya(g, [[nx, -122], [nx + 60, -200, nx + 150, -184]], '#f4ecd6', 4);
        forma(g, rr(nx + 140, -192, 130, 11, 5), '#c9ced6', { sombra: 2, brillo: 2, lw: 3 });
        forma(g, elip(nx + 255, -186, 7, 4), '#2a2622', { sombra: 0, brillo: 0, lw: 0 });
      }
    };
  };

  TIPOS.papel = o => {
    const col = o.color || '#efe6cf';
    return {
      ancho: 120, anclas: [],
      atras(g) { forma(g, poli([[-46, -130], [46, -126], [44, 0], [-44, -4]]), col, { sombra: 4, brillo: 2, lw: 3, dentro: gg => { for (let y = -104; y < -16; y += 18) raya(gg, [[-30, y], [30, y + 2]], 'rgba(60,50,40,0.45)', 3); } }); },
      frente() {}
    };
  };


  TIPOS.furgoneta = o => {
    const col = o.color || '#eceeea', llanta = '#2b2930', rin = '#c9ced6', vidrio = '#2f3b52';
    const VC = [[176, -298], [212, -298], [284, -200], [176, -200]];
    const cuerpo = g => { g.beginPath(); g.moveTo(-336, -66); g.lineTo(-336, -298); g.quadraticCurveTo(-336, -322, -312, -322); g.lineTo(196, -322); g.quadraticCurveTo(224, -322, 240, -300); g.lineTo(306, -196); g.quadraticCurveTo(348, -186, 350, -140); g.lineTo(352, -66); g.closePath(); };
    const rueda = (g, x, giro) => {
      forma(g, elip(x, -50, 50, 50), llanta, { sombra: 6, brillo: 0 });
      forma(g, elip(x, -50, 28, 28), rin, { sombra: 4, lw: 3.5 });
      g.save(); g.translate(x, -50); g.rotate(giro); for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); raya(g, [[0, 6], [0, 24]], '#8a909c', 4.5); } g.restore();
      forma(g, elip(x, -50, 7, 7), '#55505c', { sombra: 0, brillo: 0, lw: 3 });
    };
    return {
      ancho: 720, anclas: [{ x: 232, y: -96, escala: 0.5 }],
      interior(g) { poli(VC)(g); },
      atras(g, e) {
        const ab = C.clamp(e.abierta ?? 0, 0, 1);
        contacto(g, 0, 780, 0.3);
        forma(g, cuerpo, col, { sombra: 14, brillo: 6, dentro: gg => { raya(gg, [[-320, -120], [340, -120]], frio(col, 0.18), 2.4); raya(gg, [[-318, -300], [-318, -80]], frio(col, 0.25), 2.4); raya(gg, [[160, -300], [160, -80]], frio(col, 0.3), 2.6); } });
        forma(g, poli(VC), vidrio, { sombra: 0, brillo: 0, lw: 4 });
        if (ab > 0.01) forma(g, rr(-70, -292, 196, 216, 6), '#15131c', { sombra: 0, brillo: 0, lw: 4, dentro: gg => { gg.fillStyle = 'rgba(80,80,100,0.35)'; gg.fillRect(-70, -110, 196, 34); } });
        const dx = -168 * ab;
        forma(g, rr(-70 + dx, -294, 200, 220, 6), tono(col, -0.04), { sombra: 8, brillo: 4, dentro: gg => { raya(gg, [[-60 + dx, -248], [120 + dx, -248]], frio(col, 0.2), 2.2); raya(gg, [[-60 + dx, -200], [120 + dx, -200]], frio(col, 0.2), 2.2); } });
        forma(g, rr(90 + dx, -196, 30, 10, 4), '#6a6f78', { sombra: 0, brillo: 0, lw: 2.5 });
        raya(g, [[-70, -300], [140, -300]], frio(col, 0.4), 3);
      },
      frente(g, e) {
        const giro = e.giro ?? 0;
        g.save(); this.interior(g); g.clip(); g.fillStyle = 'rgba(190,220,255,0.16)'; g.fillRect(170, -310, 130, 120); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(230, -300); g.lineTo(270, -230); g.stroke(); g.restore();
        poli(VC)(g); g.lineWidth = 4; g.strokeStyle = C.LINEA; g.lineJoin = 'round'; g.stroke();
        forma(g, rr(290, -232, 20, 40, 6), '#3d3b45', { sombra: 2, brillo: 0, lw: 3 });
        forma(g, rr(318, -150, 32, 24, 8), '#ffe9a6', { sombra: 3, brillo: 0, lw: 3.5 });
        forma(g, rr(-342, -170, 16, 40, 5), '#e2574c', { sombra: 3, brillo: 0, lw: 3.5 });
        forma(g, rr(-346, -80, 702, 22, 9), '#8f96a3', { sombra: 4, brillo: 3, lw: 3.5 });
        for (const x of [-220, 226]) { g.save(); g.beginPath(); g.arc(x, -50, 62, Math.PI, 0); g.closePath(); g.fillStyle = frio(col, 0.55); g.fill(); g.restore(); rueda(g, x, giro); }
      }
    };
  };

  TIPOS.casa_garaje = o => {
    const col = o.color || '#e8dcc2', techo = o.techo || '#a8483a', portonCol = o.porton || '#b9b4aa', tierra = '#6b5240', muro = '#8c8a86';
    const CU = [128, 48, 236, 226];
    return {
      ancho: 900, anclas: [{ x: 246, y: 268, escala: 0.52 }],
      interior(g) { g.beginPath(); g.rect(CU[0], CU[1], CU[2], CU[3]); },
      atras(g, e) {
        const k = C.clamp(e.corte ?? 0, 0, 1), luz = e.luz ?? 0;
        contacto(g, -40, 980, 0.26);
        forma(g, rr(60, -300, 360, 300, 4), col, { sombra: 12, dentro: gg => raya(gg, [[70, -250], [410, -250]], frio(col, 0.2), 2.4) });
        forma(g, rr(48, -318, 384, 26, 4), tono(col, -0.18), { sombra: 4, brillo: 0 });
        forma(g, rr(98, -236, 284, 236, 4), portonCol, { sombra: 10, dentro: gg => { for (let y = -206; y < 0; y += 30) raya(gg, [[100, y], [380, y]], frio(portonCol, 0.3), 2.5); } });
        forma(g, rr(220, -60, 40, 10, 4), '#5d5a60', { sombra: 0, brillo: 0, lw: 2.5 });
        forma(g, rr(-450, -430, 480, 430, 4), col, { sombra: 14, dentro: gg => { raya(gg, [[-440, -40], [20, -40]], frio(col, 0.18), 2.4); } });
        forma(g, poli([[-488, -424], [-210, -612], [68, -424]]), techo, { sombra: 12, dentro: gg => { for (let i = 1; i < 6; i++) { const y = -612 + i * 32; raya(gg, [[-210 - (y + 612) * 1.48, y], [-210 + (y + 612) * 1.48, y]], frio(techo, 0.25), 2.4); } } });
        forma(g, rr(-150, -250, 110, 250, 6), '#7a4e34', { sombra: 8, dentro: gg => { raya(gg, [[-140, -200], [-50, -200]], frio('#7a4e34', 0.3), 2.4); raya(gg, [[-140, -110], [-50, -110]], frio('#7a4e34', 0.3), 2.4); } });
        forma(g, elip(-60, -124, 7, 7), '#e2c170', { sombra: 0, brillo: 0, lw: 2.5 });
        forma(g, rr(-400, -340, 190, 140, 6), luz > 0 ? '#ffe2a0' : '#9fc0d8', { sombra: 0, brillo: 0, lw: 5, dentro: gg => { raya(gg, [[-305, -340], [-305, -200]], C.LINEA, 4); raya(gg, [[-400, -270], [-210, -270]], C.LINEA, 4); } });
        forma(g, rr(-414, -206, 218, 16, 4), tono(col, -0.2), { sombra: 3, brillo: 0 });
        forma(g, rr(-260, -560, 40, 70, 3), '#7a6a62', { sombra: 4 });
        if (k > 0.01) {
          g.save(); g.globalAlpha *= k;
          forma(g, rr(-500, 4, 1000, 340, 0), tierra, { sombra: 0, brillo: 0, lw: 0, dentro: gg => { gg.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 40; i++) { gg.beginPath(); gg.arc(-490 + C.hash(i * 3.3) * 980, 20 + C.hash(i * 7.1) * 310, 4 + C.hash(i) * 7, 0, TAU); gg.fill(); } } });
          forma(g, rr(78, 4, 44, 150, 0), '#4a4440', { sombra: 0, brillo: 0, lw: 3, dentro: gg => { for (let y = 26; y < 150; y += 24) raya(gg, [[82, y], [118, y]], '#8a8278', 4); } });
          forma(g, rr(CU[0], CU[1], CU[2], CU[3], 0), muro, { sombra: 0, brillo: 0, lw: 4, dentro: gg => { gg.strokeStyle = 'rgba(40,40,46,0.22)'; gg.lineWidth = 2.5; for (let r = 0; r < 9; r++) { const y = CU[1] + r * 26; gg.beginPath(); gg.moveTo(CU[0], y); gg.lineTo(CU[0] + CU[2], y); gg.stroke(); for (let c = 0; c < 6; c++) { const x = CU[0] + c * 48 + (r % 2) * 24; gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x, y + 26); gg.stroke(); } } } });
          g.restore();
        }
      },
      frente(g, e) {
        const k = C.clamp(e.corte ?? 0, 0, 1);
        raya(g, [[-520, 2], [520, 2]], C.LINEA, 5);
        if (k > 0.01) {
          g.save(); g.globalAlpha *= k;
          g.strokeStyle = C.LINEA; g.lineWidth = 6; g.strokeRect(CU[0], CU[1], CU[2], CU[3]);
          forma(g, rr(CU[0] - 4, CU[1] + 70, 26, 110, 2), '#6f747c', { sombra: 4, brillo: 2, lw: 3, dentro: gg => { for (const y of [CU[1] + 86, CU[1] + 164]) { gg.fillStyle = '#3d4048'; gg.beginPath(); gg.arc(CU[0] + 9, y, 3.5, 0, TAU); gg.fill(); } } });
          raya(g, [[CU[0] + CU[2] / 2, CU[1]], [CU[0] + CU[2] / 2, CU[1] + 26]], '#2a2830', 2.5);
          forma(g, elip(CU[0] + CU[2] / 2, CU[1] + 34, 9, 11), e.foco === false ? '#8a8578' : '#fff2b0', { sombra: 0, brillo: 0, lw: 2.5 });
          g.restore();
        }
      }
    };
  };

  TIPOS.armario = o => {
    const col = o.color || '#8a5a3a', W = 280, H = 440;
    return {
      ancho: W + 60, anclas: [],
      atras(g, e) {
        const c = C.clamp(e.corrido ?? 0, 0, 1);
        if (c > 0.01) {
          forma(g, rr(-112, -300, 224, 300, 4), '#1a1820', { sombra: 0, brillo: 0, lw: 4 });
          forma(g, rr(-94, -284, 188, 280, 4), '#7c828c', { sombra: 8, brillo: 4, lw: 4, dentro: gg => { for (const [x, y] of [[-80, -270], [80, -270], [-80, -20], [80, -20], [-80, -145], [80, -145]]) { gg.fillStyle = '#4a4e58'; gg.beginPath(); gg.arc(x, y, 5, 0, TAU); gg.fill(); } raya(gg, [[-60, -140], [60, -140]], '#5a5f6a', 3); } });
          forma(g, rr(50, -160, 16, 36, 5), '#3d4048', { sombra: 0, brillo: 0, lw: 2.5 });
        }
        g.save(); g.translate(c * (W + 30), 0);
        contacto(g, 0, W * 1.1, 0.26);
        forma(g, rr(-W / 2 + 8, -18, 26, 18, 3), tono(col, -0.3), { sombra: 0, brillo: 0, lw: 3 }); forma(g, rr(W / 2 - 34, -18, 26, 18, 3), tono(col, -0.3), { sombra: 0, brillo: 0, lw: 3 });
        forma(g, rr(-W / 2, -H, W, H - 16, 6), col, { sombra: 14, dentro: gg => { raya(gg, [[0, -H + 40], [0, -36]], frio(col, 0.4), 3); for (const x of [-100, 40]) { raya(gg, [[x, -H + 70], [x + 30, -H + 160]], frio(col, 0.18), 2); raya(gg, [[x + 20, -200], [x + 50, -120]], frio(col, 0.18), 2); } } });
        forma(g, rr(-W / 2 - 12, -H - 22, W + 24, 30, 6), tono(col, -0.15), { sombra: 5 });
        forma(g, rr(-W / 2 + 18, -H + 26, W / 2 - 30, H - 76, 4), tono(col, 0.06), { sombra: 6, brillo: 3, lw: 3 });
        forma(g, rr(12, -H + 26, W / 2 - 30, H - 76, 4), tono(col, 0.06), { sombra: 6, brillo: 3, lw: 3 });
        forma(g, rr(-26, -250, 12, 46, 5), '#d9b45a', { sombra: 2, brillo: 2, lw: 2.5 }); forma(g, rr(14, -250, 12, 46, 5), '#d9b45a', { sombra: 2, brillo: 2, lw: 2.5 });
        g.restore();
      },
      frente() {}
    };
  };

  TIPOS.tele = o => {
    const col = o.color || '#3f3c44', mueble = o.mueble || '#8a6446';
    return {
      ancho: 270, anclas: [],
      atras(g, e) {
        const on = e.encendida ?? 0, t = e.t || 0;
        contacto(g, 0, 270, 0.24);
        forma(g, rr(-120, -190, 240, 190, 6), mueble, { sombra: 10, dentro: gg => { raya(gg, [[-108, -96], [108, -96]], frio(mueble, 0.35), 3); } });
        forma(g, rr(-100, -84, 200, 70, 4), tono(mueble, -0.25), { sombra: 0, brillo: 0, lw: 3 });
        forma(g, rr(-128, -398, 256, 210, 18), col, { sombra: 12, dentro: gg => { for (let i = 0; i < 4; i++) raya(gg, [[78, -260 + i * 14], [114, -260 + i * 14]], frio(col, 0.4), 3); } });
        const sc = on > 0 ? `rgb(${Math.round(120 + 60 * on + 20 * Math.sin(t * 3))},${Math.round(150 + 60 * on)},${Math.round(190 + 50 * on)})` : '#2c3440';
        forma(g, rr(-110, -380, 172, 170, 22), sc, { sombra: 0, brillo: on > 0 ? 6 : 3, lw: 5 });
        if (on > 0) { g.save(); rr(-110, -380, 172, 170, 22)(g); g.clip(); g.fillStyle = 'rgba(255,255,255,0.12)'; for (let y = -380; y < -210; y += 8) g.fillRect(-110, y, 172, 3); g.restore(); }
        for (const y of [-350, -306]) forma(g, elip(96, y, 12, 12), '#8a8690', { sombra: 2, lw: 3 });
        raya(g, [[-10, -398], [-70, -470]], '#55525c', 4); raya(g, [[10, -398], [70, -476]], '#55525c', 4);
        forma(g, elip(0, -402, 22, 10), '#55525c', { sombra: 0, brillo: 0, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.radio = o => {
    const col = o.color || '#4a4f5a';
    return {
      ancho: 200, anclas: [],
      atras(g, e) {
        const t = e.t || 0, on = e.encendida ?? 0;
        contacto(g, 0, 200, 0.22);
        raya(g, [[-60, -96], [-60, -130], [60, -130], [60, -96]], '#2f3138', 8);
        raya(g, [[70, -96], [116, -196]], '#8a8f98', 3);
        forma(g, rr(-96, -100, 192, 100, 14), col, { sombra: 10, dentro: gg => raya(gg, [[-86, -70], [86, -70]], frio(col, 0.3), 2) });
        for (const x of [-52, 52]) { forma(g, elip(x, -40, 30, 30), '#2a2c33', { sombra: 0, brillo: 0, lw: 3.5 }); forma(g, elip(x, -40, 12 + (on ? 2 * Math.sin(t * 9 + x) : 0), 12 + (on ? 2 * Math.sin(t * 9 + x) : 0)), '#55585f', { sombra: 0, brillo: 2, lw: 3 }); }
        forma(g, rr(-24, -90, 48, 22, 4), on ? '#bfe7c4' : '#9aa0a8', { sombra: 0, brillo: 0, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.interfono = o => {
    const col = o.color || '#d8d2c2';
    return {
      ancho: 110, anclas: [],
      atras(g, e) {
        const h = C.clamp(e.habla ?? 0, 0, 1);
        forma(g, rr(-46, -150, 92, 150, 12), col, { sombra: 10, dentro: gg => { for (let y = -128; y < -60; y += 12) raya(gg, [[-28, y], [28, y]], frio(col, 0.45), 4); } });
        forma(g, elip(0, -34, 14, 14), '#8a8478', { sombra: 3, brillo: 2, lw: 3 });
        forma(g, elip(30, -138, 6, 6), h > 0.05 ? '#ff4a3a' : '#7a3a34', { sombra: 0, brillo: 0, lw: 2 });
        if (h > 0.05) { g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(30, -138, 2, 30, -138, 30); gr.addColorStop(0, `rgba(255,80,60,${0.7 * h})`); gr.addColorStop(1, 'rgba(255,80,60,0)'); g.fillStyle = gr; g.fillRect(0, -168, 60, 60); g.restore(); for (let i = 0; i < 3; i++) raya(g, [[56 + i * 14, -120 + i * 2], [62 + i * 16, -94, 56 + i * 14, -68 - i * 2]], `rgba(255,240,200,${0.8 * h})`, 4); }
      },
      frente() {}
    };
  };

  TIPOS.aspiradora = o => {
    const col = o.color || '#c8453a';
    return {
      ancho: 330, anclas: [],
      atras(g, e) {
        const on = e.encendida ?? 0, t = e.t || 0, v = on ? Math.sin(t * 40) * 1.5 : 0;
        contacto(g, 40, 260, 0.26);
        raya(g, [[30, -100], [-60, -40, -140, -150], [-150, -186]], '#2f3138', 13);
        raya(g, [[30, -100], [-60, -40, -140, -150], [-150, -186]], '#55585f', 7);
        forma(g, rr(-170, -226, 34, 50, 10), '#3d3f46', { sombra: 3, brillo: 2, lw: 3 });
        g.save(); g.translate(v, 0);
        forma(g, rr(10, -150, 170, 120, 40), col, { sombra: 12, dentro: gg => { raya(gg, [[24, -96], [166, -96]], frio(col, 0.3), 2.5); raya(gg, [[60, -144], [60, -34]], frio(col, 0.25), 2.2); } });
        forma(g, rr(60, -176, 70, 30, 12), '#3d3f46', { sombra: 3, lw: 3 });
        forma(g, elip(150, -74, 12, 12), on ? '#9fe08a' : '#5a6a50', { sombra: 0, brillo: 0, lw: 2.5 });
        g.restore();
        for (const x of [36, 156]) forma(g, elip(x, -18, 18, 18), '#2b2930', { sombra: 0, brillo: 2, lw: 3 });
        if (on) for (let i = 0; i < 3; i++) { const a = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); raya(g, [[196 + i * 16, -130], [204 + i * 16, -96, 196 + i * 16, -60]], `rgba(255,255,255,${0.75 * a})`, 4); }
      },
      frente() {}
    };
  };

  TIPOS.botella = o => {
    const col = o.color || '#8fc6e6';
    return {
      ancho: 50, anclas: [], agarres: [[0, -46]],
      atras(g, e) {
        if (!e.enMano) contacto(g, 0, 50, 0.2);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-17, -4); gg.lineTo(-17, -66); gg.quadraticCurveTo(-17, -82, -8, -90); gg.lineTo(-8, -98); gg.lineTo(8, -98); gg.lineTo(8, -90); gg.quadraticCurveTo(17, -82, 17, -66); gg.lineTo(17, -4); gg.closePath(); }, col, { sombra: 6, brillo: 4, lw: 3.5, dentro: gg => { gg.fillStyle = 'rgba(60,120,180,0.35)'; gg.fillRect(-17, -46, 34, 46); raya(gg, [[-17, -46], [17, -46]], 'rgba(255,255,255,0.7)', 2); } });
        forma(g, rr(-10, -110, 20, 14, 3), o.tapa || '#2f6aa8', { sombra: 0, brillo: 0, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.telefono_fijo = o => {
    const col = o.color || '#ece4d2';
    return {
      ancho: 170, anclas: [],
      atras(g, e) {
        const s = e.suena ?? 0, t = e.t || 0, sac = s > 0 ? Math.sin(t * 38) * 4 * s : 0;
        contacto(g, 0, 170, 0.22);
        forma(g, poli([[-70, 0], [70, 0], [52, -70], [-52, -70]]), col, { sombra: 8, dentro: gg => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { gg.fillStyle = frio(col, 0.4); gg.beginPath(); gg.arc(-22 + j * 22, -48 + i * 15, 4.5, 0, TAU); gg.fill(); } } });
        g.save(); g.translate(0, sac);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-84, -82); gg.quadraticCurveTo(-84, -104, -64, -104); gg.lineTo(64, -104); gg.quadraticCurveTo(84, -104, 84, -82); gg.lineTo(60, -72); gg.lineTo(40, -88); gg.lineTo(-40, -88); gg.lineTo(-60, -72); gg.closePath(); }, tono(col, -0.06), { sombra: 6, lw: 4 });
        g.restore();
        raya(g, [[70, -10], [100, -6, 96, 12], [90, 26, 110, 30]], '#6a665e', 3);
        if (s > 0) for (const sg of [-1, 1]) for (let i = 0; i < 2; i++) { const a = 0.5 + 0.5 * Math.sin(t * 8 + i * 2.5); raya(g, [[sg * (100 + i * 20), -120 - i * 6], [sg * (118 + i * 24), -84, sg * (100 + i * 20), -48 + i * 6]], `rgba(255,214,74,${a * s})`, 6); }
      },
      frente() {}
    };
  };

  TIPOS.porton = o => {
    const col = o.color || '#c9b28a', W = o.ancho || 760, H = 230;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const ab = C.clamp(e.abierta ?? 0, 0, 1), gw = 240, x0 = -gw / 2;
        contacto(g, 0, W, 0.16);
        const tramo = (a, b) => { forma(g, rr(a, -H * 0.62, b - a, 16, 3), tono(col, -0.12), { sombra: 2, brillo: 0, lw: 3 }); forma(g, rr(a, -H * 0.26, b - a, 16, 3), tono(col, -0.12), { sombra: 2, brillo: 0, lw: 3 }); for (let x = a + 6; x < b - 20; x += 38) forma(g, poli([[x, -6], [x, -H + 22], [x + 12, -H], [x + 24, -H + 22], [x + 24, -6]]), col, { sombra: 4, brillo: 2, lw: 3 }); };
        tramo(-W / 2, x0 - 18); tramo(-x0 + 18, W / 2);
        for (const x of [-W / 2 - 10, x0 - 26, -x0 + 10, W / 2 - 6]) forma(g, rr(x, -H - 30, 18, H + 30, 4), tono(col, -0.28), { sombra: 4, brillo: 2, lw: 3.5 });
        g.save(); g.translate(x0 - 8, 0); g.scale(Math.cos(ab * 1.25), 1);
        forma(g, rr(0, -H + 10, gw, 16, 3), tono(col, -0.18), { sombra: 2, brillo: 0, lw: 3 }); forma(g, rr(0, -30, gw, 16, 3), tono(col, -0.18), { sombra: 2, brillo: 0, lw: 3 });
        raya(g, [[6, -24], [gw - 6, -H + 18]], tono(col, -0.3), 9);
        for (let x = 6; x < gw - 20; x += 36) forma(g, rr(x, -H + 4, 22, H - 8, 4), col, { sombra: 4, brillo: 2, lw: 3 });
        forma(g, elip(gw - 22, -H / 2, 7, 7), '#4a4e58', { sombra: 0, brillo: 0, lw: 2.5 });
        g.restore();
      },
      frente() {}
    };
  };


  TIPOS.celular_nat = o => {
    const col = o.color || '#3f434c';
    return {
      ancho: 40, anclas: [], agarres: [[0, -22]],
      atras(g, e) {
        const s = e.suena ?? 0, t = e.t || 0;
        if (!e.enMano) contacto(g, 0, 40, 0.2);
        forma(g, rr(-16, -76, 32, 76, 9), col, { sombra: 5, brillo: 3, lw: 3, dentro: gg => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { gg.fillStyle = frio(col, -0.5); gg.fillRect(-10 + j * 8, -30 + i * 8, 5, 5); } } });
        forma(g, rr(-11, -68, 22, 26, 3), s > 0 ? '#c9f0b4' : '#8fa89a', { sombra: 0, brillo: 0, lw: 2.5 });
        forma(g, rr(6, -88, 7, 14, 3), col, { sombra: 0, brillo: 0, lw: 2.5 });
        if (s > 0) for (const sg of [-1, 1]) for (let i = 0; i < 2; i++) { const a = 0.5 + 0.5 * Math.sin(t * 8 + i * 2.5); raya(g, [[sg * (26 + i * 14), -66], [sg * (36 + i * 16), -42, sg * (26 + i * 14), -18]], `rgba(255,214,74,${a * s})`, 4); }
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

  TIPOS.libro_abierto = o => {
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

  TIPOS.cuerda_guia = o => {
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

  TIPOS.pala_amelia = o => {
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


  /* Objetos agregados para Mary Anning (18 nov 2026): fósiles, papelería, vela, carreta, vitral, vitrina, perro.
     Los objetos de mano (martillo, hoja, sobre, libro chico) tienen el origen donde va la mano o al centro de su base;
     se dibujan después del personaje, en la posición de manoD/manoI. */
  const espina = (g, pts, col, r0, r1, lw) => {
    for (let i = 0; i < pts.length; i++) { const u = i / Math.max(1, pts.length - 1), r = r0 + (r1 - r0) * u; forma(g, elip(pts[i][0], pts[i][1], r * 1.15, r), col, { sombra: Math.max(1, r * 0.35), brillo: Math.min(3, r * 0.3), lw }); }
  };
  const curvaPts = (p0, p1, p2, n) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u; return [a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]]; });
  const parcialPts = (g, pts, k) => { const n = Math.max(0, Math.min(pts.length, Math.round(pts.length * k))); if (n < 2) return; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); };
  const bocetoPlesio = (g, ink, k) => {
    g.save(); g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
    const lado = (p0, p1, p2, w0, w1, n) => { const c = curvaPts(p0, p1, p2, n), A = [], B = []; for (let i = 0; i < n; i++) { const a = c[Math.min(n - 1, i + 1)], b = c[Math.max(0, i - 1)], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * i / (n - 1); A.push([c[i][0] - dy / d * w, c[i][1] + dx / d * w]); B.push([c[i][0] + dy / d * w, c[i][1] - dx / d * w]); } return { c, A, B }; };
    const cu = lado([-10, -6], [-50, -14], [-76, -42], 7, 2.6, 30), co = lado([30, -2], [52, 2], [72, 4], 6, 1, 14);
    const cuerpo = Array.from({ length: 48 }, (_, i) => { const a = i / 47 * TAU; return [10 + Math.cos(a) * 28, -2 + Math.sin(a) * 16]; });
    const aleta = (x, y, ang, L) => Array.from({ length: 24 }, (_, i) => { const a = i / 23 * TAU, px = (Math.cos(a) + 1) * 0.5 * L, py = Math.sin(a) * L * 0.18 * (1 - Math.cos(a) * 0.2); return [x + px * Math.cos(ang) - py * Math.sin(ang), y + px * Math.sin(ang) + py * Math.cos(ang)]; });
    const ales = [aleta(-4, 8, 2.2, 34), aleta(26, 9, 0.75, 32), aleta(-4, -10, -2.3, 30), aleta(26, -10, -0.8, 28)];
    const secs = [cuerpo, cu.A, cu.B, co.A, co.B, ...ales], tot = secs.length;
    const wash = C.clamp((k - 0.5) / 0.3);
    if (wash > 0) { g.save(); g.globalAlpha = wash * 0.22; g.fillStyle = ink; for (const s of [cuerpo, ...ales]) { g.beginPath(); s.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); } g.beginPath(); cu.A.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); [...cu.B].reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill(); g.restore(); }
    g.lineWidth = 2.1; secs.forEach((s, i) => parcialPts(g, s, C.clamp(k * tot * 1.1 - i)));
    if (k > 0.35) { const a = C.clamp((k - 0.35) / 0.1); g.globalAlpha = a; g.beginPath(); g.ellipse(-80, -45, 6.5, 4.2, -0.6, 0, TAU); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(-80, -46, 1.4, 0, TAU); g.fill(); g.globalAlpha = 1; }
    if (k > 0.6) { g.lineWidth = 1.2; const n = Math.round(26 * C.clamp((k - 0.6) / 0.3)); for (let i = 0; i < n; i++) { const [x, y] = cu.c[i + 2] || cu.c[29]; g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.stroke(); } for (let i = 0; i < 6 * C.clamp((k - 0.7) / 0.25); i++) { const x = -4 + i * 6.5; g.beginPath(); g.moveTo(x, -14); g.quadraticCurveTo(x + 2, -2, x, 10); g.stroke(); } }
    g.restore();
  };
  C.bocetoPlesio = bocetoPlesio;

  TIPOS.hoja_anning = o => {
    const papel = o.papel || '#efe3c4', ink = o.tinta || '#3b2a20', dib = o.dibujo || 'plesiosaurio', W = dib === 'plesiosaurio' ? 200 : 140, H = dib === 'plesiosaurio' ? 140 : 180;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const k = e.trazo ?? 1;
        forma(g, poli([[-W / 2, -H], [W / 2 - 6, -H - 4], [W / 2, 0], [-W / 2 + 4, 2]]), papel, { sombra: 4, brillo: 2, lw: 3.5, dentro: gg => {
          gg.fillStyle = 'rgba(150,110,60,0.14)'; gg.beginPath(); gg.ellipse(W * 0.3, -H * 0.2, 30, 18, 0.4, 0, TAU); gg.fill();
          if (dib === 'plesiosaurio') { gg.save(); gg.translate(14, -H * 0.42); gg.scale(1.05, 1.05); bocetoPlesio(gg, ink, k); gg.restore(); }
          if (dib === 'hueso') { gg.save(); gg.strokeStyle = ink; gg.lineWidth = 2.4; gg.lineCap = 'round'; const p = curvaPts([-40, -60], [0, -112], [40, -132], 30); parcialPts(gg, p, k * 1.4); if (k > 0.6) { for (const [x, y] of [p[0], p[29]]) { gg.beginPath(); gg.arc(x, y, 7, 0, TAU); gg.stroke(); } } gg.restore(); }
          const filas = dib === 'carta' ? 9 : dib === 'articulo' ? 6 : 2, y0 = dib === 'carta' ? -H + 26 : dib === 'articulo' ? -H + 50 : -26;
          gg.strokeStyle = 'rgba(59,42,32,0.55)'; gg.lineWidth = 2;
          for (let i = 0; i < filas; i++) { const w = (dib === 'carta' ? 96 : 84) * (0.6 + 0.4 * C.hash(i * 3.1 + filas)), kk = C.clamp(k * filas - i); if (kk <= 0) continue; gg.beginPath(); for (let x = 0; x < w * kk; x += 4) gg.lineTo(-W / 2 + 22 + x, y0 + i * 14 + Math.sin(x * 0.4 + i) * 1.3); gg.stroke(); }
          if (dib === 'articulo') { gg.fillStyle = 'rgba(59,42,32,0.75)'; gg.fillRect(-W / 2 + 22, -H + 22, 96, 9); gg.save(); gg.translate(4, -46); gg.scale(0.55, 0.55); bocetoPlesio(gg, ink, 1); gg.restore(); }
          if (dib === 'carta' && k > 0.9) { gg.strokeStyle = ink; gg.lineWidth = 2.2; gg.beginPath(); gg.moveTo(10, -18); gg.bezierCurveTo(22, -34, 30, -6, 42, -22); gg.bezierCurveTo(48, -30, 50, -16, 56, -20); gg.stroke(); }
        } });
      },
      frente() {}
    };
  };

  TIPOS.libro_anning = o => {
    const tapa = o.color || '#6b2f2a', papel = '#f1e6c8', W = o.chico ? 120 : 220;
    return {
      ancho: W * 2, anclas: [],
      atras(g, e) {
        contacto(g, 0, W * 2.1, 0.2);
        if (!(e.abierto ?? 1)) { forma(g, rr(-W / 2, -26, W, 26, 6), tapa, { sombra: 5, dentro: gg => raya(gg, [[-W / 2 + 14, -14], [W / 2 - 14, -14]], tono(tapa, 0.3), 2.5) }); forma(g, rr(-W / 2 + 6, -20, W - 12, 8, 3), papel, { sombra: 0, brillo: 0, lw: 2.5 }); return; }
        forma(g, poli([[-W, -10], [0, 0], [W, -10], [W, 4], [0, 12], [-W, 4]]), tapa, { sombra: 4 });
        for (const s of [-1, 1]) forma(g, gg => { gg.beginPath(); gg.moveTo(0, -4); gg.quadraticCurveTo(s * W * 0.5, -40, s * (W - 6), -30); gg.lineTo(s * (W - 6), -8); gg.quadraticCurveTo(s * W * 0.5, -18, 0, 4); gg.closePath(); }, papel, { sombra: 4, lw: 3, dentro: gg => { gg.strokeStyle = 'rgba(60,44,30,0.4)'; gg.lineWidth = 2; for (let i = 0; i < 4; i++) { gg.beginPath(); gg.moveTo(s * 18, -10 - i * 5 - 6); gg.quadraticCurveTo(s * W * 0.5, -34 - i * 4 + 12, s * (W - 22), -24 - i * 4 + 6); gg.stroke(); } } });
      },
      frente() {}
    };
  };

  TIPOS.canasta = o => {
    const col = o.color || '#b58a4e';
    return {
      ancho: 150, anclas: [],
      atras(g, e) {
        contacto(g, 0, 160, 0.2);
        raya(g, [[-60, -70], [0, -170, 60, -70]], C.LINEA, 14); raya(g, [[-60, -70], [0, -170, 60, -70]], tono(col, -0.1), 8);
        const ll = e.lleno ?? 0;
        if (ll > 0) for (let i = 0; i < Math.round(5 * ll); i++) { const x = -44 + i * 22, y = -80 - C.hash(i) * 10; forma(g, elip(x, y, 16, 13), i % 2 ? '#8e8a84' : '#b9a98a', { sombra: 4, lw: 3, dentro: gg => { gg.strokeStyle = 'rgba(40,30,20,0.4)'; gg.lineWidth = 1.6; gg.beginPath(); for (let a = 0; a < 9; a += 0.4) gg.lineTo(x + Math.cos(a) * a * 1.4, y + Math.sin(a) * a * 1.2); gg.stroke(); } }); }
      },
      frente(g) {
        forma(g, poli([[-74, -82], [74, -82], [56, 0], [-56, 0]]), col, { sombra: 10, dentro: gg => { for (let y = -70; y < 0; y += 14) raya(gg, [[-74, y], [74, y]], frio(col, 0.28), 2.4); for (let x = -60; x <= 60; x += 20) raya(gg, [[x, -82], [x * 0.78, 0]], tono(col, 0.18), 2.2); } });
        forma(g, rr(-80, -92, 160, 16, 8), tono(col, -0.12), { sombra: 4, lw: 3.5 });
      }
    };
  };

  TIPOS.martillo = o => {
    const mango = o.mango || '#9b6b3e', metal = o.metal || '#6f7480';
    return {
      ancho: 120, anclas: [],
      atras(g) {
        forma(g, rr(-7, -70, 14, 130, 6), mango, { sombra: 3, brillo: 2, lw: 3.5 });
        forma(g, poli([[-44, -94], [30, -94], [52, -84], [30, -72], [-44, -72], [-50, -83]]), metal, { sombra: 5, brillo: 3, lw: 3.5, dentro: gg => raya(gg, [[-30, -80], [20, -80]], tono(metal, 0.3), 2) });
      },
      frente() {}
    };
  };

  TIPOS.amonita = o => {
    const col = o.color || '#a99a82', R = o.radio || 34;
    return {
      ancho: R * 2, anclas: [],
      atras(g) {
        contacto(g, 0, R * 2.2, 0.22);
        forma(g, elip(0, -R, R, R * 0.92), col, { sombra: R * 0.25, dentro: gg => { gg.strokeStyle = frio(col, 0.35); gg.lineWidth = 2.4; gg.beginPath(); for (let a = 0; a < 15; a += 0.15) { const r = R * 0.95 * Math.exp(-a * 0.17); gg.lineTo(Math.cos(a) * r, -R + Math.sin(a) * r * 0.92); } gg.stroke(); gg.lineWidth = 1.5; for (let a = 0; a < 12; a += 0.42) { const r = R * 0.95 * Math.exp(-a * 0.17), r2 = r * Math.exp(-TAU * 0.17); gg.beginPath(); gg.moveTo(Math.cos(a) * r, -R + Math.sin(a) * r * 0.92); gg.lineTo(Math.cos(a) * r2, -R + Math.sin(a) * r2 * 0.92); gg.stroke(); } } });
      },
      frente() {}
    };
  };

  TIPOS.craneo = o => {
    const hueso = o.color || '#c8b48f', L = o.largo_px || 300;
    return {
      ancho: L, anclas: [],
      atras(g) {
        contacto(g, 20, L * 1.1, 0.24);
        forma(g, gg => { gg.beginPath(); gg.moveTo(L * 0.5, -40); gg.quadraticCurveTo(L * 0.5, -96, L * 0.3, -104); gg.quadraticCurveTo(L * 0.1, -108, -L * 0.05, -70); gg.lineTo(-L * 0.5, -34); gg.quadraticCurveTo(-L * 0.53, -24, -L * 0.48, -20); gg.lineTo(-L * 0.05, -20); gg.quadraticCurveTo(L * 0.3, -6, L * 0.5, -40); gg.closePath(); }, hueso, { sombra: 12, dentro: gg => {
          gg.fillStyle = frio(hueso, 0.45); gg.beginPath(); gg.ellipse(L * 0.27, -64, 30, 26, 0, 0, TAU); gg.fill();
          gg.strokeStyle = tono(hueso, 0.2); gg.lineWidth = 4; for (let a = 0; a < TAU; a += TAU / 12) { gg.beginPath(); gg.arc(L * 0.27, -64, 22, a, a + 0.4); gg.stroke(); }
          gg.strokeStyle = frio(hueso, 0.4); gg.lineWidth = 2.5; gg.beginPath(); gg.moveTo(-L * 0.47, -27); gg.lineTo(L * 0.05, -38); gg.stroke();
          gg.fillStyle = '#f2ead6'; for (let x = -L * 0.44; x < 0; x += 11) { gg.beginPath(); gg.moveTo(x, -31 + (x + L * 0.47) * 0.02); gg.lineTo(x + 4, -22 + (x + L * 0.47) * 0.02); gg.lineTo(x + 8, -31 + (x + L * 0.47) * 0.02); gg.fill(); }
          raya(gg, [[L * 0.38, -96], [L * 0.46, -60]], frio(hueso, 0.3), 2.2);
        } });
      },
      frente() {}
    };
  };

  TIPOS.plesiosaurio = o => {
    const hueso = o.color || '#d2bf98', roca = o.roca || '#7d8592', losa = o.losa !== false;
    const cuello = curvaPts([-120, -60], [-330, -120], [-420, -250], 30), cola = curvaPts([150, -50], [260, -40], [360, -70], 14);
    return {
      ancho: 900, anclas: [],
      atras(g, e) {
        const k = e.revela ?? 1, lim = -460 + 900 * k;
        if (losa) forma(g, poli([[-470, -300], [-60, -330], [420, -270], [450, 0], [-460, 0]]), roca, { sombra: 14, dentro: gg => { for (let i = 0; i < 7; i++) raya(gg, [[-470, -270 + i * 40], [450, -250 + i * 38]], frio(roca, 0.18 + (i % 2) * 0.1), 3); } });
        g.save(); g.beginPath(); g.rect(-600, -500, lim + 600, 600); g.clip();
        const sobre = o.hundido ? 'rgba(40,40,50,0.18)' : null;
        g.save(); g.translate(0, 0);
        const ale = (x, y, s, r) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, 1); forma(g, gg => { gg.beginPath(); gg.moveTo(0, -12); gg.quadraticCurveTo(70, -14, 120, 6); gg.quadraticCurveTo(70, 18, 0, 12); gg.closePath(); }, hueso, { sombra: 4, lw: 3, dentro: gg => { for (let i = 1; i < 6; i++) raya(gg, [[i * 20, -12], [i * 20, 12]], frio(hueso, 0.35), 2); } }); g.restore(); };
        ale(-40, -100, -1, 0.5); ale(80, -100, 1, -0.5); ale(-40, -20, -1, -0.45); ale(90, -20, 1, 0.45);
        forma(g, elip(30, -60, 150, 62), tono(hueso, -0.05), { sombra: 6, lw: 3.5, dentro: gg => { gg.fillStyle = 'rgba(70,60,50,0.18)'; gg.fillRect(-140, -130, 340, 140); } });
        for (let i = 0; i < 11; i++) { const x = -90 + i * 22; raya(g, [[x, -110], [x + 6, -60, x, -12]], C.LINEA, 6); raya(g, [[x, -110], [x + 6, -60, x, -12]], hueso, 3.2); }
        espina(g, [...curvaPts([-130, -62], [30, -66], [160, -52], 14)], hueso, 9, 9, 2.5);
        espina(g, cuello, hueso, 9, 6.5, 2.5); espina(g, cola, hueso, 8, 4, 2.5);
        forma(g, gg => { gg.beginPath(); gg.ellipse(-432, -262, 26, 14, -0.7, 0, TAU); }, hueso, { sombra: 4, lw: 3, dentro: gg => { gg.fillStyle = frio(hueso, 0.5); gg.beginPath(); gg.arc(-428, -268, 5, 0, TAU); gg.fill(); } });
        g.restore();
        if (sobre) { g.fillStyle = sobre; g.fillRect(-600, -500, 1200, 600); }
        g.restore();
        if (losa && k < 1) { g.save(); g.beginPath(); g.rect(lim, -500, 1200, 600); g.clip(); for (let i = 0; i < 5; i++) forma(g, elip(lim + 40 + i * 120, -140 + C.hash(i) * 80, 90, 70), tono(roca, 0.06 + C.hash(i * 2) * 0.08), { sombra: 8, brillo: 0, lw: 3 }); g.restore(); }
      },
      frente() {}
    };
  };

  TIPOS.vela = o => {
    const cera = o.color || '#efe6cf', metal = o.metal || '#b08d4a';
    return {
      ancho: 80, anclas: [],
      atras(g, e) {
        const t = e.t || 0, on = (e.encendida ?? 1) > 0, fl = 1 + 0.08 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 5.3 + 1);
        if (on) { g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(0, -128, 4, 0, -128, 240 * fl); gr.addColorStop(0, 'rgba(255,214,140,0.5)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gr; g.fillRect(-260, -380, 520, 520); g.restore(); }
        contacto(g, 0, 90, 0.2);
        forma(g, elip(0, -8, 38, 9), metal, { sombra: 3, lw: 3.5 }); forma(g, rr(-26, -18, 52, 12, 5), metal, { sombra: 3, lw: 3.5 });
        forma(g, rr(-12, -104, 24, 90, 4), cera, { sombra: 5, dentro: gg => raya(gg, [[6, -100], [7, -70]], tono(cera, 0.3), 3) });
        raya(g, [[0, -104], [0, -112]], C.LINEA, 3);
        if (on) { g.save(); g.translate(0, -112); g.scale(fl * 0.9, fl); forma(g, gg => { gg.beginPath(); gg.moveTo(0, -36); gg.quadraticCurveTo(13, -10, 9, 0); gg.quadraticCurveTo(0, 8, -9, 0); gg.quadraticCurveTo(-13, -10, 0, -36); gg.closePath(); }, '#ffcf5a', { sombra: 0, brillo: 0, lw: 2.5, dentro: gg => { gg.fillStyle = '#fff5cc'; gg.beginPath(); gg.ellipse(0, -6, 4, 8, 0, 0, TAU); gg.fill(); } }); g.restore(); }
      },
      frente() {}
    };
  };

  TIPOS.bulto_anning = o => {
    const manta = o.color || '#e9dcc0';
    return {
      ancho: 120, anclas: [],
      atras(g) {
        forma(g, gg => { gg.beginPath(); gg.ellipse(0, -40, 62, 36, -0.12, 0, TAU); }, manta, { sombra: 8, dentro: gg => { raya(gg, [[-40, -60], [-10, -40, 20, -66]], frio(manta, 0.25), 2.5); raya(gg, [[-30, -20], [10, -10, 40, -30]], frio(manta, 0.25), 2.5); } });
        forma(g, gg => { gg.beginPath(); gg.ellipse(-46, -58, 26, 24, 0, 0, TAU); }, tono(manta, -0.05), { sombra: 5, lw: 3.5, dentro: gg => { gg.fillStyle = 'rgba(80,60,40,0.12)'; gg.beginPath(); gg.ellipse(-44, -56, 15, 13, 0, 0, TAU); gg.fill(); } });
      },
      frente() {}
    };
  };

  TIPOS.caja = o => {
    const col = o.color || '#a07848', W = o.ancho || 520, H = o.alto || 110;
    return {
      ancho: W, anclas: [],
      atras(g) {
        contacto(g, 0, W * 1.05, 0.22);
        forma(g, rr(-W / 2, -H, W, H, 6), col, { sombra: 8, dentro: gg => { for (let y = -H + H / 3; y < 0; y += H / 3) raya(gg, [[-W / 2, y], [W / 2, y]], frio(col, 0.3), 2.5); for (const x of [-W / 2 + 18, W / 2 - 18]) raya(gg, [[x, -H], [x, 0]], tono(col, -0.25), 6); } });
      },
      frente() {}
    };
  };

  TIPOS.carreta = o => {
    const col = o.color || '#8a5f3a', W = 560, rueda = o.rueda || '#5a3b24';
    const RU = (g, x, giro) => { g.save(); g.translate(x, -70); forma(g, elip(0, 0, 70, 70), rueda, { sombra: 6, lw: 4.5, dentro: gg => { gg.fillStyle = tono(rueda, 0.2); gg.beginPath(); gg.arc(0, 0, 54, 0, TAU); gg.fill(); } }); g.rotate(giro); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); raya(g, [[0, 0], [0, 54]], C.LINEA, 7); raya(g, [[0, 0], [0, 54]], tono(rueda, -0.2), 4); } forma(g, elip(0, 0, 14, 14), '#6f7480', { sombra: 2, lw: 3 }); g.restore(); };
    return {
      ancho: W, anclas: [{ x: 0, y: -150, escala: 1 }],
      interior(g) { g.beginPath(); g.rect(-W, -2000, W * 2, 1930); },
      atras(g, e) {
        contacto(g, 0, W * 1.1, 0.25);
        raya(g, [[W / 2 - 10, -150], [W / 2 + 190, -120]], C.LINEA, 14); raya(g, [[W / 2 - 10, -150], [W / 2 + 190, -120]], tono(col, -0.1), 8);
        RU(g, -W * 0.28, (e.giro || 0) * 0.8);
      },
      frente(g, e) {
        forma(g, rr(-W / 2, -230, W, 96, 6), col, { sombra: 8, dentro: gg => { for (let x = -W / 2 + 70; x < W / 2; x += 70) raya(gg, [[x, -230], [x, -134]], frio(col, 0.3), 2.5); } });
        forma(g, rr(-W / 2 - 10, -144, W + 20, 18, 5), tono(col, -0.2), { sombra: 3, lw: 3.5 });
        RU(g, W * 0.28, e.giro || 0);
      }
    };
  };

  TIPOS.sobre = o => {
    const col = o.color || '#e8dcbc', sello = o.sello || '#a3322a';
    return {
      ancho: 150, anclas: [],
      atras(g) {
        forma(g, rr(-75, -96, 150, 96, 6), col, { sombra: 5, lw: 3.5, dentro: gg => { raya(gg, [[-75, -96], [0, -40], [75, -96]], frio(col, 0.3), 2.5); raya(gg, [[-75, 0], [-20, -48]], frio(col, 0.22), 2); raya(gg, [[75, 0], [20, -48]], frio(col, 0.22), 2); } });
        forma(g, elip(0, -42, 14, 13), sello, { sombra: 3, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.monedas = o => {
    const oro = o.color || '#d9b24c';
    return {
      ancho: 120, anclas: [],
      atras(g, e) {
        const n = Math.round(e.cuantas ?? 6); contacto(g, 0, 130, 0.2);
        for (let i = 0; i < n; i++) { const x = (i % 3 - 1) * 34 + (C.hash(i) - 0.5) * 8, y = -Math.floor(i / 3) * 10; forma(g, elip(x, y - 8, 22, 8), oro, { sombra: 2, lw: 3, dentro: gg => raya(gg, [[x - 10, y - 9], [x + 8, y - 11]], tono(oro, 0.35), 2) }); }
      },
      frente() {}
    };
  };

  TIPOS.vitral = o => {
    const W = 300, H = 640, plomo = '#2a2630', COL = o.colores || ['#3f6fb0', '#c7463a', '#e2b84a', '#4f9a6a', '#7a4fa0', '#e8e2cf'];
    const arco = gg => { gg.beginPath(); gg.moveTo(-W / 2, 0); gg.lineTo(-W / 2, -H + W / 2); gg.arc(0, -H + W / 2, W / 2, Math.PI, 0); gg.lineTo(W / 2, 0); gg.closePath(); };
    return {
      ancho: W + 80, anclas: [],
      atras(g, e) {
        const t = e.t || 0;
        forma(g, gg => { gg.beginPath(); gg.moveTo(-W / 2 - 40, 30); gg.lineTo(-W / 2 - 40, -H + W / 2); gg.arc(0, -H + W / 2, W / 2 + 40, Math.PI, 0); gg.lineTo(W / 2 + 40, 30); gg.closePath(); }, '#b9b0a2', { sombra: 10 });
        forma(g, arco, '#e8e2cf', { sombra: 0.01, brillo: 0, lw: 5, dentro: gg => {
          for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) { const x = -W / 2 + c * W / 4, y = -H + r * 56 + (c % 2) * 28; gg.fillStyle = COL[(r * 3 + c * 5) % COL.length]; gg.fillRect(x, y, W / 4, 56); }
          gg.fillStyle = '#e2b84a'; gg.beginPath(); gg.arc(0, -H + W / 2, 60, 0, TAU); gg.fill(); gg.fillStyle = '#fff3c4'; gg.beginPath(); gg.arc(0, -H + W / 2, 30, 0, TAU); gg.fill();
          gg.strokeStyle = plomo; gg.lineWidth = 6; for (let c = 1; c < 4; c++) { gg.beginPath(); gg.moveTo(-W / 2 + c * W / 4, -H + W / 2); gg.lineTo(-W / 2 + c * W / 4, 0); gg.stroke(); } for (let r = 0; r < 12; r++) { gg.beginPath(); gg.moveTo(-W / 2, -H + W / 2 + r * 42); gg.lineTo(W / 2, -H + W / 2 + 12 + r * 42); gg.stroke(); }
          gg.beginPath(); gg.arc(0, -H + W / 2, 60, 0, TAU); gg.stroke();
          gg.save(); gg.globalCompositeOperation = 'screen'; gg.fillStyle = `rgba(255,250,220,${0.18 + 0.06 * Math.sin(t * 0.7)})`; gg.fillRect(-W / 2, -H, W, H); gg.restore();
        } });
      },
      frente() {}
    };
  };

  TIPOS.vitrina = o => {
    const madera = o.color || '#4a3a30', W = 420, H = 360;
    return {
      ancho: W, anclas: [{ x: 0, y: -430, escala: 1 }],
      interior(g) { g.beginPath(); g.rect(-W / 2 + 16, -430 - H + 16, W - 32, H - 16); },
      atras(g) {
        contacto(g, 0, W * 1.1, 0.25);
        forma(g, rr(-W / 2 + 40, -430, W - 80, 430, 6), madera, { sombra: 10, dentro: gg => { raya(gg, [[-W / 2 + 70, -380], [W / 2 - 70, -380]], tono(madera, 0.2), 3); raya(gg, [[-W / 2 + 70, -60], [W / 2 - 70, -60]], tono(madera, 0.2), 3); } });
        forma(g, rr(-W / 2, -440, W, 24, 6), tono(madera, 0.1), { sombra: 4 });
        forma(g, rr(-W / 2 + 16, -430 - H + 16, W - 32, H - 16, 2), '#2b3542', { sombra: 0, brillo: 0, lw: 3 });
        g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(0, -430 - H + 40, 10, 0, -600, 300); gr.addColorStop(0, 'rgba(255,240,200,0.45)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(-W / 2, -430 - H, W, H); g.restore();
      },
      frente(g) {
        g.save(); g.fillStyle = 'rgba(200,225,240,0.12)'; g.fillRect(-W / 2, -430 - H, W, H); g.restore();
        raya(g, [[-W / 2 + 40, -430 - H + 30], [-W / 2 + 120, -430 - H + 150]], 'rgba(255,255,255,0.5)', 6); raya(g, [[-W / 2 + 60, -430 - H + 20], [-W / 2 + 100, -430 - H + 80]], 'rgba(255,255,255,0.35)', 4);
        g.save(); g.strokeStyle = C.LINEA; g.lineWidth = 12; g.strokeRect(-W / 2, -430 - H, W, H); g.strokeStyle = '#b08d4a'; g.lineWidth = 6; g.strokeRect(-W / 2, -430 - H, W, H); g.restore();
      }
    };
  };

  TIPOS.perro = o => {
    const blanco = o.color || '#f2efe8', negro = o.mancha || '#2a2528';
    return {
      ancho: 200, anclas: [],
      atras(g, e) {
        const t = e.t || 0, cola = Math.sin(t * 5.5) * 0.35, paso = e.camina ? Math.sin(t * 9) : 0;
        contacto(g, 0, 200, 0.22);
        raya(g, [[-62, -92], [-96, -120 + cola * 30, -90, -150 + cola * 40]], C.LINEA, 12); raya(g, [[-62, -92], [-96, -120 + cola * 30, -90, -150 + cola * 40]], blanco, 6);
        for (const [x, s] of [[-50, 1], [-30, -1], [40, 1], [58, -1]]) forma(g, rr(x - 10 + paso * s * 6, -50, 20, 50, 8), x > 0 ? blanco : tono(blanco, -0.06), { sombra: 3, lw: 3.5 });
        forma(g, poli([[40, -100], [80, -128], [92, -100], [60, -70]]), blanco, { sombra: 4, lw: 4 });
        forma(g, elip(0, -78, 74, 34), blanco, { sombra: 8, dentro: gg => { gg.fillStyle = negro; gg.beginPath(); gg.ellipse(-20, -100, 30, 22, 0.2, 0, TAU); gg.fill(); } });
        g.save(); g.translate(70, -118); g.rotate((e.cabeza || 0) * 0.3);
        forma(g, gg => { gg.beginPath(); gg.ellipse(0, 0, 36, 30, 0, 0, TAU); }, blanco, { sombra: 6, dentro: gg => { gg.fillStyle = negro; gg.beginPath(); gg.ellipse(-8, -6, 24, 24, 0, 0, TAU); gg.fill(); } });
        forma(g, rr(18, -4, 38, 26, 12), blanco, { sombra: 3, lw: 3.5 });
        forma(g, elip(54, 4, 8, 7), negro, { sombra: 0, brillo: 2, lw: 2.5 });
        forma(g, poli([[-26, -20], [-14, -40], [-4, -22]]), negro, { sombra: 2, lw: 3 }); forma(g, poli([[2, -24], [14, -44], [22, -22]]), negro, { sombra: 2, lw: 3 });
        g.fillStyle = C.LINEA; g.beginPath(); g.arc(18, -6, 4.5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(19.5, -7.5, 1.5, 0, TAU); g.fill();
        g.restore();
      },
      frente() {}
    };
  };

  TIPOS.ictiosaurio = o => {
    const hueso = o.color || '#c8b48f', roca = o.roca || '#7d8592', losa = o.losa !== false, cr = TIPOS.craneo({ color: hueso, largo_px: 280 });
    const col = curvaPts([-150, -70], [120, -96], [380, -40], 30);
    return {
      ancho: 900, anclas: [],
      atras(g, e) {
        const k = e.revela ?? 1, lim = -460 + 900 * k;
        if (losa) forma(g, poli([[-470, -230], [-40, -250], [440, -210], [460, 0], [-460, 0]]), roca, { sombra: 14, dentro: gg => { for (let i = 0; i < 6; i++) raya(gg, [[-470, -200 + i * 36], [460, -190 + i * 34]], frio(roca, 0.18 + (i % 2) * 0.1), 3); } });
        g.save(); g.beginPath(); g.rect(-600, -500, lim + 600, 600); g.clip();
        const ale = (x, y, s, r, L) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, 1); forma(g, gg => { gg.beginPath(); gg.moveTo(0, -10); gg.quadraticCurveTo(L * 0.6, -14, L, 4); gg.quadraticCurveTo(L * 0.6, 16, 0, 10); gg.closePath(); }, hueso, { sombra: 4, lw: 3, dentro: gg => { for (let i = 1; i < 5; i++) raya(gg, [[i * L / 5, -10], [i * L / 5, 10]], frio(hueso, 0.35), 2); } }); g.restore(); };
        ale(-60, -60, -1, -0.9, 100); ale(-40, -110, -1, 0.7, 90); ale(180, -70, -1, -0.8, 70); ale(200, -100, -1, 0.6, 60);
        for (let i = 0; i < 14; i++) { const [x, y] = col[2 + i]; raya(g, [[x, y - 2], [x + 6, y + 30, x - 2, y + 54 - i * 2]], C.LINEA, 6); raya(g, [[x, y - 2], [x + 6, y + 30, x - 2, y + 54 - i * 2]], hueso, 3.2); }
        espina(g, col, hueso, 9, 4.5, 2.5);
        forma(g, poli([[380, -40], [430, -110], [440, -96], [400, -34], [440, 10], [426, 18]]), tono(hueso, -0.08), { sombra: 4, lw: 3 });
        g.save(); g.translate(-300, -26); g.scale(0.95, 0.95); cr.atras(g, {}); g.restore();
        g.restore();
        if (losa && k < 1) { g.save(); g.beginPath(); g.rect(lim, -500, 1200, 600); g.clip(); for (let i = 0; i < 5; i++) forma(g, elip(lim + 40 + i * 120, -110 + C.hash(i) * 60, 90, 70), tono(roca, 0.06 + C.hash(i * 2) * 0.08), { sombra: 8, brillo: 0, lw: 3 }); g.restore(); }
      },
      frente() {}
    };
  };

  /* Objetos agregados para Angela Woodruff (21 nov 2026): documentos tecleados, máquina de escribir, teléfono, lupa,
     tubo de ensayo, maletín, reloj de pared, calendario, monitor, carpa, tablero de corcho, taza, manta, lápida,
     carpeta, archivero y estrado. Sin logos ni marcas. */
  TIPOS.documento = o => {
    const est = o.estilo || 'limpio', papel = o.papel || (est === 'certificado' ? '#eef0e6' : '#f4f0e4'), ink = '#2a2730', W = 150, H = 200;
    const filas = est === 'firmas' ? 4 : 10;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const k = e.trazo ?? 1, hu = e.huellas ?? 0, ta = e.tachado ?? 0;
        forma(g, rr(-W / 2, -H, W, H, 3), papel, { sombra: 3, brillo: 2, lw: 3.5, dentro: gg => {
          gg.lineCap = 'round';
          if (est === 'certificado') { gg.fillStyle = '#5a6a5a'; gg.fillRect(-W / 2, -H, W, 26); gg.strokeStyle = 'rgba(42,39,48,0.45)'; gg.lineWidth = 2; for (let i = 0; i < 4; i++) { gg.beginPath(); gg.moveTo(-W / 2 + 16, -H + 48 + i * 14); gg.lineTo(-W / 2 + 16 + 80 + C.hash(i) * 30, -H + 48 + i * 14); gg.stroke(); } gg.strokeRect(-W / 2 + 14, -H + 116, W - 28, 40); gg.fillStyle = ink; gg.font = `800 22px ${C.FUENTE}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(o.texto || 'VEJEZ', 0, -H + 137); if (ta > 0) { gg.strokeStyle = '#c0392b'; gg.lineWidth = 5; gg.beginPath(); gg.moveTo(-W / 2 + 18, -H + 150); gg.lineTo(-W / 2 + 18 + (W - 36) * ta, -H + 124); gg.stroke(); } return; }
          const torpe = est === 'torpe';
          gg.fillStyle = ink; gg.font = `700 11px ${C.FUENTE}`;
          for (let i = 0; i < filas; i++) {
            const n = Math.round((torpe ? 14 : 17) * (0.55 + 0.45 * C.hash(i * 2.3 + (torpe ? 1 : 0))) * C.clamp(k * filas - i));
            const y0 = -H + 24 + i * (est === 'firmas' ? 14 : 13), inc = torpe ? (C.hash(i * 5.1) - 0.5) * 0.06 : 0;
            for (let j = 0; j < n; j++) { const x = -W / 2 + 14 + j * 7, y = y0 + j * 7 * inc + (torpe ? (C.hash(i * 31 + j) - 0.5) * 2.4 : 0); gg.globalAlpha = torpe ? 0.45 + 0.55 * C.hash(j * 7 + i) : 0.85; gg.fillRect(x, y, 5, torpe && C.hash(j + i * 13) > 0.85 ? 7 : 5); }
          }
          gg.globalAlpha = 1;
          if (torpe && k > 0.5) { gg.strokeStyle = ink; gg.lineWidth = 2; gg.beginPath(); gg.moveTo(-20, -H + 66); gg.lineTo(30, -H + 66); gg.stroke(); }
          const fy = est === 'firmas' ? -H + 110 : -36;
          gg.strokeStyle = 'rgba(42,39,48,0.5)'; gg.lineWidth = 1.5; gg.strokeRect(-W / 2 + 14, fy - 18, W - 28, 30);
          if (k > 0.9) { gg.strokeStyle = '#1f2a5a'; gg.lineWidth = torpe ? 2.6 : 2; gg.beginPath(); if (torpe) { gg.moveTo(-40, fy); gg.lineTo(-30, fy - 10); gg.lineTo(-22, fy + 4); gg.lineTo(-6, fy - 8); gg.lineTo(6, fy + 2); gg.lineTo(18, fy - 6); } else { gg.moveTo(-44, fy); gg.bezierCurveTo(-30, fy - 16, -20, fy + 10, -6, fy - 4); gg.bezierCurveTo(6, fy - 14, 16, fy + 6, 30, fy - 6); gg.bezierCurveTo(38, fy - 10, 44, fy - 2, 50, fy - 4); } gg.stroke(); }
          if (est === 'firmas') { for (let i = 0; i < 2; i++) { const yy = -H + 160 + i * 0; gg.strokeStyle = '#1f2a5a'; gg.lineWidth = 2; gg.beginPath(); gg.moveTo(-50, yy); gg.bezierCurveTo(-34, yy - 14, -24, yy + 8, -8, yy - 4); gg.bezierCurveTo(4, yy - 12, 14, yy + 6, 34, yy - 6); gg.stroke(); } }
          if (hu > 0) { gg.fillStyle = `rgba(40,80,200,${0.35 * hu})`; gg.fillRect(-W / 2, -H, W, H); gg.strokeStyle = `rgba(220,240,255,${0.9 * hu})`; gg.lineWidth = 1.4; for (const [cx, cy] of [[-30, -120], [36, -70], [10, -150]]) for (let r = 3; r < 16; r += 3) { gg.beginPath(); gg.ellipse(cx, cy, r, r * 1.3, 0.3, 0.3, TAU - 0.4); gg.stroke(); } }
        } });
      },
      frente() {}
    };
  };

  TIPOS.maquina = o => {
    const col = o.color || '#d9cfb4', osc = tono(col, -0.35);
    return {
      ancho: 260, anclas: [],
      atras(g, e) {
        contacto(g, 0, 280, 0.25);
        const hoja = e.hoja ?? 0;
        if (hoja > 0) forma(g, rr(-70, -150 - 70 * hoja, 140, 70 * hoja + 20, 2), '#f4f0e4', { sombra: 2, lw: 3, dentro: gg => { gg.fillStyle = '#2a2730'; for (let i = 0; i < Math.floor(hoja * 5); i++) gg.fillRect(-56, -140 - 70 * hoja + 10 + i * 12, 70 + C.hash(i) * 40, 4); } });
        forma(g, rr(-120, -150, 240, 24, 10), osc, { sombra: 4, lw: 4 });
        forma(g, elip(-128, -138, 12, 12), '#2a2a2a', { sombra: 2, lw: 3 }); forma(g, elip(128, -138, 12, 12), '#2a2a2a', { sombra: 2, lw: 3 });
        forma(g, poli([[-130, -126], [130, -126], [140, -10], [-140, -10]]), col, { sombra: 10, dentro: gg => raya(gg, [[-120, -112], [120, -112]], tono(col, 0.25), 3) });
        const tecla = (e.t || 0) * 11;
        for (let f = 0; f < 3; f++) for (let c = 0; c < 9 - f; c++) { const x = -96 + f * 12 + c * 24, y = -88 + f * 22, baja = e.teclea && Math.floor(tecla) % 9 === c && f === Math.floor(tecla / 9) % 3 ? 3 : 0; forma(g, elip(x, y + baja, 9, 7), '#2f2f33', { sombra: 1, brillo: 2, lw: 2.5 }); }
        forma(g, rr(-60, -26, 120, 12, 6), '#2f2f33', { sombra: 2, lw: 3 });
        forma(g, rr(-150, -12, 300, 12, 4), osc, { sombra: 3, lw: 3.5 });
      },
      frente() {}
    };
  };

  TIPOS.telefono_anning = o => {
    const col = o.color || '#3a3a40';
    return {
      ancho: 160, anclas: [],
      atras(g, e) {
        const tiembla = e.suena ? Math.sin((e.t || 0) * 60) * 3 : 0, desc = e.descolgado ?? 0;
        contacto(g, 0, 170, 0.22);
        g.save(); g.translate(tiembla, 0);
        forma(g, poli([[-70, -60], [70, -60], [80, 0], [-80, 0]]), col, { sombra: 8, dentro: gg => { gg.fillStyle = '#e8e2d2'; gg.beginPath(); gg.arc(0, -30, 20, 0, TAU); gg.fill(); gg.fillStyle = col; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; gg.beginPath(); gg.arc(Math.cos(a) * 14, -30 + Math.sin(a) * 14, 3, 0, TAU); gg.fill(); } } });
        if (desc < 0.5) forma(g, gg => { gg.beginPath(); gg.moveTo(-84, -66); gg.quadraticCurveTo(0, -98, 84, -66); gg.lineTo(84, -52); gg.lineTo(56, -52); gg.quadraticCurveTo(0, -74, -56, -52); gg.lineTo(-84, -52); gg.closePath(); }, col, { sombra: 5, lw: 4 });
        if (e.suena) { g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 4; for (const s of [-1, 1]) for (let r = 0; r < 2; r++) { g.beginPath(); g.arc(s * 100, -80, 14 + r * 12, s > 0 ? -0.8 : Math.PI - 0.8, s > 0 ? 0.8 : Math.PI + 0.8); g.stroke(); } }
        g.restore();
      },
      frente() {}
    };
  };
  TIPOS.auricular_anning = o => {
    const col = o.color || '#3a3a40';
    return { ancho: 60, anclas: [], atras(g) { forma(g, gg => { gg.beginPath(); gg.moveTo(-14, -90); gg.quadraticCurveTo(-30, -45, -14, 0); gg.lineTo(6, 0); gg.quadraticCurveTo(-6, -45, 6, -90); gg.closePath(); }, col, { sombra: 4, lw: 4 }); forma(g, elip(-4, -92, 16, 9), col, { sombra: 3, lw: 3.5 }); forma(g, elip(-4, 2, 16, 9), col, { sombra: 3, lw: 3.5 }); }, frente() {} };
  };

  TIPOS.lupa = o => {
    const metal = o.color || '#3b3b42';
    return {
      ancho: 160, anclas: [],
      atras(g) { forma(g, rr(-10, -10, 20, 100, 8), '#5a3b26', { sombra: 3, lw: 3.5 }); },
      frente(g) {
        g.save(); g.globalAlpha = 0.25; g.fillStyle = '#cfe8ff'; g.beginPath(); g.arc(0, -70, 58, 0, TAU); g.fill(); g.restore();
        raya(g, [[-30, -108], [-10, -118]], 'rgba(255,255,255,0.8)', 6);
        g.save(); g.lineWidth = 16; g.strokeStyle = C.LINEA; g.beginPath(); g.arc(0, -70, 60, 0, TAU); g.stroke(); g.lineWidth = 9; g.strokeStyle = metal; g.stroke(); g.restore();
      }
    };
  };

  TIPOS.tubo_anning = o => {
    const liq = o.color || '#c9474a';
    return {
      ancho: 120, anclas: [],
      atras(g) {
        contacto(g, 0, 130, 0.2);
        forma(g, rr(-60, -60, 120, 60, 6), '#8a8f98', { sombra: 5, lw: 4 });
        forma(g, rr(-14, -170, 28, 150, 14), 'rgba(230,240,250,0.9)', { sombra: 2, lw: 3.5, dentro: gg => { gg.fillStyle = liq; gg.fillRect(-14, -90, 28, 80); } });
        forma(g, rr(-17, -178, 34, 14, 4), '#4a6a9a', { sombra: 2, lw: 3 });
        forma(g, rr(-13, -150, 26, 34, 2), '#f4f0e4', { sombra: 0.01, lw: 2.5, dentro: gg => { gg.fillStyle = '#2a2730'; gg.fillRect(-9, -144, 18, 3); gg.fillRect(-9, -136, 12, 3); } });
      },
      frente(g) { forma(g, rr(-60, -60, 120, 26, 4), tono('#8a8f98', -0.1), { sombra: 3, lw: 3.5 }); }
    };
  };

  TIPOS.maletin = o => {
    const col = o.color || '#3a2418';
    return {
      ancho: 200, anclas: [],
      atras(g) {
        contacto(g, 0, 210, 0.22);
        raya(g, [[-30, -110], [0, -150, 30, -110]], C.LINEA, 14); raya(g, [[-30, -110], [0, -150, 30, -110]], tono(col, 0.1), 8);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-90, -110); gg.lineTo(90, -110); gg.quadraticCurveTo(104, -60, 96, 0); gg.lineTo(-96, 0); gg.quadraticCurveTo(-104, -60, -90, -110); gg.closePath(); }, col, { sombra: 10, dentro: gg => raya(gg, [[-92, -96], [92, -96]], tono(col, 0.2), 3) });
        forma(g, rr(-14, -104, 28, 14, 3), '#c9a54a', { sombra: 2, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.reloj = o => {
    const marco = o.color || '#5a3b26';
    return {
      ancho: 160, anclas: [],
      atras(g, e) {
        forma(g, elip(0, -80, 80, 80), marco, { sombra: 6 }); forma(g, elip(0, -80, 64, 64), '#f4efe2', { sombra: 2, lw: 3, dentro: gg => { gg.fillStyle = '#2a2730'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; gg.fillRect(Math.cos(a) * 52 - 2, -80 + Math.sin(a) * 52 - 2, 4, 4); } } });
        const t = e.t || 0, h = (e.hora ?? 11.5) / 12 * TAU - Math.PI / 2, m = (e.hora ?? 11.5) % 1 * TAU - Math.PI / 2 + t * 0.05;
        raya(g, [[0, -80], [Math.cos(h) * 32, -80 + Math.sin(h) * 32]], '#2a2730', 6); raya(g, [[0, -80], [Math.cos(m) * 48, -80 + Math.sin(m) * 48]], '#2a2730', 4);
        const s = t * TAU / 60 * 6 - Math.PI / 2; raya(g, [[0, -80], [Math.cos(s) * 50, -80 + Math.sin(s) * 50]], '#c0392b', 2);
      },
      frente() {}
    };
  };

  TIPOS.calendario = o => {
    const col = o.color || '#c0392b';
    return {
      ancho: 200, anclas: [],
      atras(g, e) {
        forma(g, rr(-100, -240, 200, 240, 6), '#f4f0e4', { sombra: 5, dentro: gg => {
          gg.fillStyle = col; gg.fillRect(-100, -240, 200, 46); gg.fillStyle = '#fff'; gg.font = `800 28px ${C.FUENTE}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(o.mes || 'JUNIO', 0, -216);
          gg.fillStyle = '#2a2730'; gg.font = `600 14px ${C.FUENTE}`; for (let i = 0; i < 30; i++) { const c = i % 7, f = Math.floor(i / 7); gg.fillText(String(i + 1), -78 + c * 26, -170 + f * 32); }
          const d = (o.dia || 24) - 1, c = d % 7, f = Math.floor(d / 7), a = e.marca ?? 1;
          if (a > 0) { gg.strokeStyle = col; gg.lineWidth = 4; gg.beginPath(); gg.arc(-78 + c * 26, -170 + f * 32, 14, 0, TAU * a); gg.stroke(); }
        } });
      },
      frente() {}
    };
  };

  TIPOS.monitor = o => {
    const col = o.color || '#d9d2bd';
    return {
      ancho: 300, anclas: [],
      atras(g, e) {
        contacto(g, 0, 300, 0.22);
        forma(g, rr(-130, -40, 260, 40, 6), col, { sombra: 5 });
        forma(g, rr(-140, -280, 280, 230, 18), col, { sombra: 10 });
        forma(g, rr(-116, -258, 232, 180, 10), '#163a2a', { sombra: 0.01, lw: 3.5, dentro: gg => {
          gg.font = `700 15px monospace`; gg.textBaseline = 'middle'; const fil = o.filas || ['12/03/98', '04/05/98', '30/05/98', '15/06/98', '25/06/98', '26/06/98'];
          fil.forEach((f, i) => { const hi = (e.resalta ?? 0) > 0 && i >= fil.length - 2; if (hi) { gg.fillStyle = `rgba(255,213,74,${0.35 * e.resalta})`; gg.fillRect(-110, -244 + i * 26, 220, 22); } gg.fillStyle = hi ? '#ffd54a' : '#6fe38f'; gg.fillText(f, -102, -233 + i * 26); gg.fillRect(0, -236 + i * 26, 60 + C.hash(i) * 40, 4); });
          gg.fillStyle = 'rgba(111,227,143,0.07)'; for (let y = -258; y < -78; y += 6) gg.fillRect(-116, y, 232, 2);
        } });
      },
      frente() {}
    };
  };

  TIPOS.carpa = o => {
    const tela = o.color || '#f2f2ee';
    return {
      ancho: 520, anclas: [],
      atras(g, e) {
        const luz = e.luz ?? 0;
        if (luz > 0) { g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(0, -160, 30, 0, -160, 520); gr.addColorStop(0, `rgba(230,240,255,${0.5 * luz})`); gr.addColorStop(1, 'rgba(230,240,255,0)'); g.fillStyle = gr; g.fillRect(-600, -700, 1200, 800); g.restore(); }
        contacto(g, 0, 560, 0.25);
        forma(g, poli([[-250, 0], [-250, -230], [0, -330], [250, -230], [250, 0]]), tela, { sombra: 12, dentro: gg => { raya(gg, [[0, -330], [0, 0]], frio(tela, 0.2), 4); raya(gg, [[-250, -230], [250, -230]], frio(tela, 0.15), 3); if (luz > 0) { gg.fillStyle = `rgba(255,250,220,${0.35 * luz})`; gg.fillRect(-250, -330, 500, 330); } } });
        forma(g, poli([[-60, 0], [-60, -170], [60, -170], [60, 0]]), frio(tela, 0.25), { sombra: 3, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.tablero = o => {
    const corcho = o.color || '#b98c58', N = o.n || 15;
    return {
      ancho: 640, anclas: [],
      atras(g, e) {
        forma(g, rr(-320, -420, 640, 400, 8), '#6b4a30', { sombra: 6 });
        forma(g, rr(-300, -400, 600, 360, 4), corcho, { sombra: 0.01, lw: 3, dentro: gg => { gg.fillStyle = 'rgba(80,50,20,0.18)'; for (let i = 0; i < 80; i++) gg.fillRect(-300 + C.hash(i) * 600, -400 + C.hash(i * 3) * 360, 3, 3); } });
        const m = e.marcas ?? 0;
        for (let i = 0; i < N; i++) { const c = i % 5, f = Math.floor(i / 5), x = -240 + c * 120, y = -370 + f * 112;
          forma(g, rr(x - 44, y, 88, 90, 4), ['#e9d9a6', '#d8e4ee', '#efe0d0'][i % 3], { sombra: 2, lw: 3, dentro: gg => { gg.fillStyle = '#2a2730'; gg.font = `800 26px ${C.FUENTE}`; gg.textAlign = 'center'; gg.fillText(String(i + 1), x, y + 52); } });
          forma(g, elip(x, y + 4, 7, 7), '#c0392b', { sombra: 1, lw: 2.5 });
          if (m > i) { raya(g, [[x + 14, y + 66], [x + 24, y + 78], [x + 42, y + 52]], '#c0392b', 6); } }
      },
      frente() {}
    };
  };

  TIPOS.taza_anning = o => {
    const col = o.color || '#e8e2d2';
    return { ancho: 80, anclas: [], atras(g) { contacto(g, 0, 90, 0.2); raya(g, [[30, -50], [52, -40, 30, -20]], C.LINEA, 12); raya(g, [[30, -50], [52, -40, 30, -20]], col, 6); forma(g, poli([[-32, -64], [32, -64], [26, 0], [-26, 0]]), col, { sombra: 5, dentro: gg => raya(gg, [[-30, -48], [30, -48]], '#8a5a9a', 4) }); forma(g, elip(0, -64, 32, 7), '#5a3a26', { sombra: 1, lw: 3 }); }, frente() {} };
  };

  TIPOS.manta = o => {
    const col = o.color || '#8aa0b8';
    return { ancho: 220, anclas: [], atras(g) { contacto(g, 0, 230, 0.2); forma(g, rr(-110, -50, 220, 50, 14), col, { sombra: 8, dentro: gg => { for (let x = -90; x < 110; x += 40) raya(gg, [[x, -50], [x, 0]], frio(col, 0.25), 6); raya(gg, [[-110, -26], [110, -26]], tono(col, 0.2), 3); } }); }, frente() {} };
  };

  TIPOS.lapida = o => {
    const piedra = o.color || '#9a9a96';
    return {
      ancho: 220, anclas: [],
      atras(g, e) {
        contacto(g, 0, 260, 0.28);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-90, 0); gg.lineTo(-90, -220); gg.arc(0, -220, 90, Math.PI, 0); gg.lineTo(90, 0); gg.closePath(); }, piedra, { sombra: 12, dentro: gg => { raya(gg, [[-40, -230], [40, -230]], frio(piedra, 0.35), 5); raya(gg, [[-50, -190], [50, -190]], frio(piedra, 0.3), 3); raya(gg, [[-46, -170], [46, -170]], frio(piedra, 0.3), 3); raya(gg, [[-30, -150], [30, -150]], frio(piedra, 0.3), 3); } });
        forma(g, rr(-110, -16, 220, 16, 4), tono(piedra, -0.15), { sombra: 3, lw: 3.5 });
      },
      frente() {}
    };
  };

  TIPOS.carpeta_anning = o => {
    const col = o.color || '#c9a45a';
    return {
      ancho: 220, anclas: [],
      atras(g, e) {
        forma(g, poli([[-110, -150], [-40, -150], [-28, -164], [20, -164], [32, -150], [110, -150], [110, 0], [-110, 0]]), col, { sombra: 6, dentro: gg => { if (o.texto || e.texto) { gg.fillStyle = '#f4f0e4'; gg.fillRect(-70, -110, 140, 40); gg.strokeStyle = '#2a2730'; gg.lineWidth = 2; gg.strokeRect(-70, -110, 140, 40); gg.fillStyle = '#2a2730'; gg.font = `800 16px ${C.FUENTE}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(e.texto || o.texto, 0, -89); } } });
        if (e.grosor) for (let i = 1; i < 4; i++) raya(g, [[-104, -i * 5], [104, -i * 5]], '#f4f0e4', 3);
      },
      frente() {}
    };
  };

  TIPOS.archivero = o => {
    const col = o.color || '#7d848c';
    return {
      ancho: 220, anclas: [],
      atras(g, e) {
        contacto(g, 0, 240, 0.25);
        forma(g, rr(-100, -440, 200, 440, 6), col, { sombra: 10 });
        const ab = e.abierto ?? 0;
        for (let i = 0; i < 4; i++) { const sale = i === 1 ? ab * 40 : 0; forma(g, rr(-88 - sale * 0.2, -428 + i * 106, 176 + sale * 0.4, 96 + sale * 0.3, 4), tono(col, 0.08), { sombra: 4, lw: 3.5, dentro: gg => { gg.fillStyle = '#f4f0e4'; gg.fillRect(-30, -414 + i * 106, 60, 18); } }); forma(g, rr(-26, -380 + i * 106 + sale * 0.15, 52, 10, 5), '#3b3b42', { sombra: 1, lw: 2.5 }); }
      },
      frente() {}
    };
  };

  TIPOS.estrado = o => {
    const madera = o.color || '#6b4528', W = o.ancho || 300;
    return {
      ancho: W, anclas: [{ x: 0, y: -110, escala: 1 }],
      interior(g) { g.beginPath(); g.rect(-W, -2000, W * 2, 1790); },
      atras(g) { contacto(g, 0, W * 1.1, 0.25); forma(g, rr(-W / 2, -260, W, 40, 4), tono(madera, -0.2), { sombra: 4 }); },
      frente(g) {
        forma(g, rr(-W / 2, -230, W, 230, 6), madera, { sombra: 10, dentro: gg => { for (let x = -W / 2 + 30; x < W / 2; x += 60) forma(gg, rr(x, -200, 40, 170, 6), tono(madera, 0.08), { sombra: 3, brillo: 2, lw: 2.5 }); } });
        forma(g, rr(-W / 2 - 10, -244, W + 20, 20, 6), tono(madera, 0.15), { sombra: 3, lw: 3.5 });
      }
    };
  };

  TIPOS.mapa_sendero = o => {
    const pap = o.papel || '#efe5c8', verde = o.verde || '#88ad72', rio = o.rio || '#4f8eb8', ruta = o.ruta || '#c43a2f';
    const W = 380, H = 260;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const ab = C.clamp(e.abierto ?? 1), mk = C.clamp(e.marca ?? 0), t = e.t || 0;
        const w = W * (0.36 + 0.64 * ab), hw = w / 2, pw = w / 3;
        contacto(g, 0, w * 1.06, 0.24);
        forma(g, rr(-hw, -H, w, H, 10), pap, {
          sombra: 8, brillo: 4,
          dentro: gg => {
            forma(gg, poli([[-hw, -H + 10], [-hw + w * 0.45, -H + 34], [-hw + w * 0.25, -50], [-hw, -20]]), tono(verde, 0.22), { sombra: 0, brillo: 0, lw: 0 });
            forma(gg, poli([[hw * 0.12, -H + 45], [hw, -H + 15], [hw, -30], [hw * 0.28, -10]]), tono(verde, 0.1), { sombra: 0, brillo: 0, lw: 0 });
            raya(gg, [[-hw + w * 0.15, -H + 65], [-hw + w * 0.28, -H + 92, -hw + w * 0.14, -H + 135]], frio(verde, 0.28), 2.5);
            raya(gg, [[hw * 0.4, -H + 70], [hw * 0.68, -H + 105, hw * 0.48, -H + 155]], frio(verde, 0.28), 2.5);
            raya(gg, [[hw * 0.08, -H - 8], [-hw * 0.12, -H * 0.62, hw * 0.05, -H * 0.42], [hw * 0.2, -H * 0.2, -hw * 0.06, 8]], rio, 18);
            raya(gg, [[hw * 0.08, -H - 8], [-hw * 0.12, -H * 0.62, hw * 0.05, -H * 0.42], [hw * 0.2, -H * 0.2, -hw * 0.06, 8]], tono(rio, 0.35), 5);
            gg.save(); gg.setLineDash([12, 10]);
            raya(gg, [[-hw * 0.72, -55], [-hw * 0.25, -H * 0.48, hw * 0.02, -H * 0.48], [hw * 0.34, -H * 0.48, hw * 0.7, -H * 0.72]], ruta, 5);
            gg.restore();
            const bx = 0, by = -H * 0.48;
            forma(gg, rr(bx - 22, by - 11, 44, 22, 4), '#8a5a34', { sombra: 3, brillo: 2, lw: 2.5, dentro: g3 => { for (let x = bx - 12; x <= bx + 12; x += 8) raya(g3, [[x, by - 9], [x, by + 9]], '#4a2e18', 2); } });
            if (mk > 0) {
              const r = 30 + Math.sin(t * 4) * 3;
              gg.save(); gg.globalAlpha = mk * 0.85; gg.strokeStyle = ruta; gg.lineWidth = 5;
              gg.beginPath(); gg.arc(bx, by, r, 0, TAU); gg.stroke(); gg.restore();
            }
            for (const x of [-hw + pw, -hw + pw * 2]) {
              raya(gg, [[x, -H + 4], [x, -4]], frio(pap, 0.24), 3);
              raya(gg, [[x + 3, -H + 4], [x + 3, -4]], tono(pap, 0.35), 2);
            }
            const cx = -hw + 42, cy = -H + 44;
            if (ab > 0.55) {
              raya(gg, [[cx, cy - 18], [cx, cy + 18]], '#5b4634', 2.5);
              raya(gg, [[cx - 14, cy], [cx + 14, cy]], '#5b4634', 2.5);
              forma(gg, poli([[cx, cy - 22], [cx + 6, cy - 6], [cx - 6, cy - 6]]), ruta, { sombra: 0, brillo: 0, lw: 1.5 });
            }
          }
        });
      },
      frente() {}
    };
  };

  TIPOS.puente_roto = o => {
    const piedra = o.piedra || '#7b7874', mad = o.color || '#7c5334', agua = o.agua || '#3c7da6', cuerda = o.cuerda || '#bfa372';
    const W = 920;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const roto = C.clamp(e.roto ?? 1), t = e.t || 0, sw = Math.sin(t * 1.8) * 6;
        contacto(g, 0, W * 1.02, 0.26);
        forma(g, poli([[-320, -46], [320, -46], [360, 0], [-360, 0]]), agua, {
          sombra: 6, brillo: 0, lw: 3.5,
          dentro: gg => {
            for (let i = 0; i < 6; i++) {
              const ox = ((i * 115 + t * 48) % 620) - 310, oy = -34 + (i % 3) * 11;
              raya(gg, [[ox, oy], [ox + 48, oy - 3, ox + 92, oy]], tono(agua, 0.42), 3.5);
            }
          }
        });
        for (const s of [-1, 1]) {
          forma(g, poli([[s * 240, -108], [s * 450, -108], [s * 460, 0], [s * 215, 0]]), piedra, {
            sombra: 10, brillo: 4,
            dentro: gg => {
              for (const y of [-74, -38]) raya(gg, [[s * 225, y], [s * 452, y]], frio(piedra, 0.34), 3);
              for (const x of [280, 355, 415]) raya(gg, [[s * x, -106], [s * x, -74]], frio(piedra, 0.3), 2.5);
              for (const x of [255, 325, 395]) raya(gg, [[s * x, -74], [s * x, -38]], frio(piedra, 0.3), 2.5);
            }
          });
          forma(g, rr(s < 0 ? -456 : 234, -124, 222, 20, 6), tono(piedra, 0.14), { sombra: 4, brillo: 3, lw: 3.5 });
          const px = s * 265;
          forma(g, rr(px - 16, -248, 32, 130, 5), mad, {
            sombra: 6, brillo: 3,
            dentro: gg => { raya(gg, [[px - 4, -240], [px - 4, -124]], frio(mad, 0.35), 2.5); raya(gg, [[px + 6, -230], [px + 6, -135]], tono(mad, 0.18), 2); }
          });
          forma(g, rr(px - 20, -256, 40, 14, 4), tono(mad, -0.14), { sombra: 3, brillo: 2, lw: 3 });
        }
        if (roto < 0.5) {
          forma(g, rr(-250, -124, 500, 22, 4), mad, {
            sombra: 6, brillo: 3,
            dentro: gg => { for (let x = -220; x <= 220; x += 36) raya(gg, [[x, -122], [x, -104]], frio(mad, 0.35), 2.5); }
          });
          raya(g, [[-265, -220], [0, -172, 265, -220]], cuerda, 6);
          for (let x = -200; x <= 200; x += 50) raya(gg, [[x, -195 + (x * x) / 1400], [x, -124]], cuerda, 3);
        } else {
          raya(g, [[-265, -220], [-210, -155, -175 + sw, -92]], C.LINEA, 9);
          raya(g, [[-265, -220], [-210, -155, -175 + sw, -92]], cuerda, 5);
          raya(g, [[265, -220], [218, -162, 188 - sw * 0.8, -104]], C.LINEA, 9);
          raya(g, [[265, -220], [218, -162, 188 - sw * 0.8, -104]], cuerda, 5);
          forma(g, poli([[-248, -122], [-186, -110 + sw * 0.4], [-192, -92 + sw * 0.4], [-252, -104]]), mad, { sombra: 5, brillo: 2, lw: 3.5 });
          forma(g, poli([[248, -122], [198, -114 - sw * 0.3], [202, -96 - sw * 0.3], [252, -104]]), tono(mad, -0.08), { sombra: 5, brillo: 2, lw: 3.5 });
          raya(g, [[-250, -118], [-220, -112]], frio(mad, 0.35), 2);
          raya(g, [[250, -118], [224, -114]], frio(mad, 0.35), 2);
        }
      },
      frente() {}
    };
  };


  TIPOS.farol = o => {
    const metal = o.color || '#5b5e66', vidrio = o.vidrio || '#f3dca0';
    return {
      ancho: 90, anclas: [], agarres: [[0, -168]],
      atras(g, e) {
        const t = e.t || 0, on = (e.encendida ?? 1) > 0, fl = 1 + 0.06 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 4.1 + 2);
        if (on) { g.save(); g.globalCompositeOperation = 'screen'; const gr = g.createRadialGradient(0, -72, 6, 0, -72, 300 * fl); gr.addColorStop(0, 'rgba(255,206,120,0.55)'); gr.addColorStop(1, 'rgba(255,206,120,0)'); g.fillStyle = gr; g.fillRect(-320, -390, 640, 640); g.restore(); }
        if (!e.enMano) contacto(g, 0, 110, 0.22);
        raya(g, [[-26, -134], [0, -182, 26, -134]], C.LINEA, 7); raya(g, [[-26, -134], [0, -182, 26, -134]], tono(metal, 0.2), 3);
        forma(g, rr(-40, -18, 80, 18, 6), metal, { sombra: 4, lw: 3.5, dentro: gg => raya(gg, [[-36, -9], [36, -9]], frio(metal, 0.3), 2.5) });
        forma(g, rr(-28, -112, 56, 96, 14), on ? vidrio : tono(vidrio, -0.35), { sombra: 3, brillo: 4, lw: 3.5, dentro: gg => { if (on) { gg.fillStyle = 'rgba(255,250,220,0.85)'; gg.beginPath(); gg.ellipse(0, -58, 10 * fl, 20 * fl, 0, 0, TAU); gg.fill(); } raya(gg, [[-14, -104], [-14, -24]], 'rgba(255,255,255,0.45)', 4); } });
        for (const x of [-30, 30]) forma(g, rr(x - 5, -116, 10, 104, 4), metal, { sombra: 2, brillo: 2, lw: 3 });
        forma(g, poli([[-34, -112], [34, -112], [18, -140], [-18, -140]]), tono(metal, 0.08), { sombra: 5, lw: 3.5 });
        forma(g, elip(0, -142, 10, 6), tono(metal, -0.15), { sombra: 2, lw: 3 });
      },
      frente() {}
    };
  };

  TIPOS.costal = o => {
    const col = o.color || '#c9ad7a', W = 170;
    return {
      ancho: W, anclas: [], agarres: [[0, -196]],
      atras(g, e) {
        if (!e.enMano) contacto(g, 0, W * 1.1, 0.24);
        forma(g, gg => { gg.beginPath(); gg.moveTo(-70, 0); gg.quadraticCurveTo(-92, -90, -54, -168); gg.quadraticCurveTo(0, -150, 54, -168); gg.quadraticCurveTo(92, -90, 70, 0); gg.quadraticCurveTo(0, 12, -70, 0); gg.closePath(); }, col, { sombra: 10, dentro: gg => { raya(gg, [[-46, -120], [-10, -110, 20, -126]], frio(col, 0.28), 2.5); raya(gg, [[-30, -60], [10, -48, 44, -66]], frio(col, 0.28), 2.5); raya(gg, [[-56, -150], [56, -150]], tono(col, -0.12), 2); } });
        forma(g, gg => { gg.beginPath(); gg.moveTo(-26, -160); gg.quadraticCurveTo(-36, -200, -16, -208); gg.lineTo(16, -208); gg.quadraticCurveTo(36, -200, 26, -160); gg.closePath(); }, tono(col, -0.08), { sombra: 4, lw: 3.5 });
        raya(g, [[-30, -168], [30, -168]], '#7a5a34', 7); raya(g, [[-30, -168], [30, -168]], '#a77d4a', 3);
      },
      frente() {}
    };
  };

  TIPOS.troncos = o => {
    const col = o.color || '#7a5536', W = o.ancho || 420, n = o.n || 3;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        contacto(g, 0, W * 1.08, 0.25);
        for (let i = 0; i < n; i++) {
          const y = -38 - i * 62, x = (i % 2 ? 14 : -10), w = W - i * 30;
          forma(g, rr(x - w / 2, y - 34, w, 68, 32), tono(col, i * 0.04), { sombra: 6, dentro: gg => { raya(gg, [[x - w / 2 + 50, y - 12], [x + w / 2 - 60, y - 16]], frio(col, 0.3), 2.5); raya(gg, [[x - w / 2 + 90, y + 12], [x + w / 2 - 40, y + 10]], frio(col, 0.25), 2); } });
          forma(g, elip(x + w / 2 - 20, y, 22, 34), '#c99a63', { sombra: 0, brillo: 0, lw: 3.5, dentro: gg => { gg.strokeStyle = '#a5763f'; gg.lineWidth = 2; gg.beginPath(); gg.ellipse(x + w / 2 - 20, y, 12, 20, 0, 0, TAU); gg.stroke(); } });
        }
      },
      frente() {}
    };
  };


  TIPOS.sumidero = o => {
    const tierra = o.color || '#7a6a4e', pasto = o.pasto || '#6f8f4a', R = 150, RY = 46;
    return {
      ancho: 560, anclas: [{ x: 0, y: 0, escala: 1 }],
      interior(g) { g.beginPath(); g.moveTo(-R, -2); g.ellipse(0, -2, R - 6, RY - 6, 0, Math.PI, 0, true); g.lineTo(R + 2000, -2); g.lineTo(R + 2000, -4000); g.lineTo(-R - 2000, -4000); g.lineTo(-R - 2000, -2); g.closePath(); },
      atras(g, e) {
        contacto(g, 0, 620, 0.2);
        forma(g, elip(0, 0, 270, 74), pasto, { sombra: 4, lw: 3.5, dentro: gg => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = Math.cos(a) * 236, y = Math.sin(a) * 60; raya(gg, [[x, y], [x + 6, y - 16]], tono(pasto, -0.25), 3); } } });
        forma(g, elip(0, -2, R + 34, RY + 16), tierra, { sombra: 3, lw: 3.5, dentro: gg => { raya(gg, [[-150, 6], [-60, 22, 40, 18]], frio(tierra, 0.3), 2.5); } });
        forma(g, elip(0, -2, R, RY), '#0d0b0a', { sombra: 0, brillo: 0, lw: 3.5, dentro: gg => { const gr = gg.createLinearGradient(0, -RY, 0, RY); gr.addColorStop(0, 'rgba(80,66,52,0.85)'); gr.addColorStop(0.45, 'rgba(20,16,14,0)'); gg.fillStyle = gr; gg.fillRect(-R, -RY - 4, R * 2, RY * 2); } });
        for (const [x, y, r] of [[-170, 10, 26], [150, 18, 22], [60, -44, 18], [-90, -42, 16], [190, -10, 14]]) forma(g, elip(x, y, r * 1.4, r), '#8d8578', { sombra: 4, lw: 3 });
        const tap = C.clamp(e.tapado ?? 0);
        if (tap > 0) {
          const pie = [[-110, -10, 40], [-30, -6, 46], [60, -12, 42], [120, 0, 34], [-60, 14, 36], [20, 16, 40], [100, 22, 30], [-130, 20, 28]];
          pie.slice(0, Math.ceil(tap * pie.length)).forEach(([x, y, r], i) => forma(g, elip(x, y - 8, r * 1.3, r * 0.8), tono('#8d8578', (i % 3) * 0.06 - 0.06), { sombra: 5, lw: 3 }));
          if (tap > 0.6) { forma(g, rr(-180, -40, 360, 30, 14), '#7a5536', { sombra: 5, lw: 3.5, dentro: gg => raya(gg, [[-160, -26], [150, -28]], frio('#7a5536', 0.3), 2) }); }
        }
      },
      frente(g, e) {
        forma(g, gg => { gg.beginPath(); gg.ellipse(0, -2, R + 34, RY + 16, 0, 0, Math.PI); gg.ellipse(0, -2, R, RY, 0, Math.PI, 0, true); gg.closePath(); }, tierra, { sombra: 3, lw: 3.5 });
        for (const [x, y, r] of [[-170, 10, 26], [150, 18, 22], [-40, 40, 20]]) forma(g, elip(x, y, r * 1.4, r), '#8d8578', { sombra: 4, lw: 3 });
      }
    };
  };


  // ---- Lisa McVey (dic 2026): revolver, cajero, escalera, tablero_magnum, alfombra, huella_mano ----
  TIPOS.revolver = o => {
    const col = o.color || '#2a2a31', cach = o.cacha || '#5a3a26';
    return {
      ancho: 150, anclas: [], agarres: [[-44, 24]],
      atras(g) {
        forma(g, poli([[-60, -4], [-36, -6], [-22, 56], [-46, 62], [-66, 30]]), cach, { sombra: 4, brillo: 2, lw: 3.5, dentro: gg => { raya(gg, [[-54, 14], [-40, 46]], tono(cach, -0.3), 2.5); raya(gg, [[-46, 10], [-32, 44]], tono(cach, -0.3), 2.5); } });
        forma(g, rr(-30, -20, 56, 40, 12), tono(col, 0.08), { sombra: 5, brillo: 3, lw: 3.5, dentro: gg => { for (const y of [-8, 6]) raya(gg, [[-24, y], [20, y]], tono(col, -0.4), 2.5); } });
        forma(g, rr(20, -14, 92, 16, 5), col, { sombra: 3, brillo: 3, lw: 3.5 });
        forma(g, rr(104, -22, 8, 10, 2), col, { sombra: 0, brillo: 0, lw: 2.5 });
        forma(g, rr(-62, -16, 40, 14, 6), col, { sombra: 3, brillo: 2, lw: 3.5 });
        raya(g, [[-20, 18], [-12, 40, 8, 22]], C.LINEA, 4); raya(g, [[-6, 20], [-8, 32]], C.LINEA, 4);
      },
      frente() {}
    };
  };

  TIPOS.cajero = o => {
    const col = o.color || '#9a9ea8', muro = o.muro || '#b88a6a', W = 340;
    return {
      ancho: W, anclas: [],
      atras(g, e) {
        const luz = e.luz ?? 1;
        contacto(g, 0, W * 1.2, 0.3);
        forma(g, rr(-W / 2, -560, W, 560, 4), muro, { sombra: 12, brillo: 3, dentro: gg => { for (let y = -540; y < 0; y += 38) raya(gg, [[-W / 2, y], [W / 2, y]], tono(muro, -0.22), 2.5); for (let y = -540, i = 0; y < 0; y += 38, i++) for (let x = -W / 2 + (i % 2 ? 40 : 0); x < W / 2; x += 80) raya(gg, [[x, y], [x, y + 38]], tono(muro, -0.22), 2.5); } });
        forma(g, rr(-150, -520, 300, 64, 10), luz > 0.2 ? '#2f6fb3' : '#3a4a5c', { sombra: 4, brillo: 3, dentro: gg => { gg.fillStyle = `rgba(255,255,255,${0.45 + 0.5 * luz})`; gg.font = '800 34px Historias, Arial'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('CAJERO 24 H', 0, -487); } });
        forma(g, rr(-140, -430, 280, 360, 16), col, { sombra: 10, brillo: 5, dentro: gg => raya(gg, [[-120, -110], [120, -110]], frio(col, 0.3), 2.5) });
        forma(g, rr(-104, -400, 208, 120, 8), '#1d2a22', { sombra: 0, brillo: 0, lw: 4, dentro: gg => { gg.fillStyle = `rgba(110,255,150,${0.25 + 0.6 * luz})`; gg.fillRect(-104, -400, 208, 120); gg.fillStyle = `rgba(20,60,30,${0.6 * luz})`; gg.font = '700 24px "Courier New", monospace'; gg.textAlign = 'center'; gg.fillText('INSERTE', 0, -350); gg.fillText('SU TARJETA', 0, -318); } });
        for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) forma(g, rr(-62 + c * 40, -262 + r * 32, 32, 24, 5), r === 3 && c !== 1 ? (c ? '#5aa05a' : '#c8504a') : '#d9dce2', { sombra: 2, brillo: 1, lw: 2.5 });
        forma(g, rr(70, -250, 44, 14, 4), '#26272c', { sombra: 0, brillo: 0, lw: 2.5 });
        forma(g, rr(-80, -116, 160, 22, 6), '#26272c', { sombra: 0, brillo: 0, lw: 3 });
        if (luz > 0.05) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, -340, 20, 0, -340, 260); gr.addColorStop(0, `rgba(90,220,140,${0.28 * luz})`); gr.addColorStop(1, 'rgba(90,220,140,0)'); g.fillStyle = gr; g.fillRect(-260, -600, 520, 520); g.restore(); }
      },
      frente() {}
    };
  };

  TIPOS.escalera = o => {
    const n = o.n || 19, run = o.paso || 64, rise = o.alto || 38, col = o.color || '#b9b2a6', bar = o.baranda || '#3d3f46';
    return {
      ancho: n * run + 80, anclas: [], paso: run, subida: rise, n,
      atras(g) {
        contacto(g, n * run / 2, n * run + 120, 0.22);
        forma(g, poli([[0, 0], ...Array.from({ length: n }, (_, i) => [[i * run, -(i + 1) * rise], [(i + 1) * run, -(i + 1) * rise]]).flat(), [n * run + 40, -n * rise], [n * run + 40, -n * rise + 60], [60, 40], [0, 40]]), tono(col, -0.18), { sombra: 10, brillo: 2 });
        for (let i = 0; i < n; i++) {
          forma(g, rr(i * run - 4, -(i + 1) * rise, run + 8, rise, 3), col, { sombra: 4, brillo: 4, lw: 3, dentro: gg => raya(gg, [[i * run, -(i + 1) * rise + 6], [i * run + run, -(i + 1) * rise + 6]], tono(col, 0.25), 3) });
        }
        for (let i = 0; i <= n; i += 3) raya(g, [[i * run + 20, -i * rise - 8], [i * run + 20, -i * rise - 190]], bar, 7);
        raya(g, [[20, -190], [n * run + 20, -n * rise - 190]], C.LINEA, 14); raya(g, [[20, -190], [n * run + 20, -n * rise - 190]], bar, 9);
      },
      frente() {}
    };
  };

  TIPOS.tablero_magnum = o => {
    const das = o.color || '#4a3a34', asiento = o.asiento || '#efeae0', alf = o.alfombra || '#6e1f22';
    return {
      ancho: 1100, anclas: [],
      atras(g) {
        forma(g, rr(-560, 60, 1120, 340, 10), alf, { sombra: 6, brillo: 0, dentro: gg => { gg.save(); gg.globalAlpha = 0.25; for (let i = 0; i < 260; i++) { const x = -560 + C.hash(i * 1.7) * 1120, y = 70 + C.hash(i * 2.3) * 320; gg.fillStyle = i % 2 ? '#2a0a0c' : '#a03034'; gg.fillRect(x, y, 3, 9); } gg.restore(); } });
        forma(g, g => { g.beginPath(); g.moveTo(-560, -120); g.quadraticCurveTo(0, -200, 560, -120); g.lineTo(560, 80); g.quadraticCurveTo(0, 40, -560, 80); g.closePath(); }, das, { sombra: 14, brillo: 6, dentro: gg => raya(gg, [[-560, -60], [0, -126, 560, -60]], tono(das, 0.18), 3) });
        forma(g, rr(-300, -110, 280, 120, 16), '#22201f', { sombra: 4, brillo: 2, dentro: gg => { for (const [x, r] of [[-230, 44], [-90, 44]]) { gg.beginPath(); gg.arc(x, -50, r, 0, TAU); gg.fillStyle = '#0f0e0e'; gg.fill(); gg.strokeStyle = '#d9d2c2'; gg.lineWidth = 3; gg.stroke(); for (let k = 0; k < 7; k++) { const a = Math.PI * (0.8 + k * 0.23); raya(gg, [[x + Math.cos(a) * r * 0.75, -50 + Math.sin(a) * r * 0.75], [x + Math.cos(a) * r * 0.92, -50 + Math.sin(a) * r * 0.92]], '#d9d2c2', 2); } raya(gg, [[x, -50], [x + r * 0.6, -50 - r * 0.45]], '#ff6a3a', 3.5); } } });
        forma(g, rr(60, -96, 300, 70, 12), tono(das, 0.12), { sombra: 5, brillo: 3, dentro: gg => { gg.fillStyle = '#c9ced6'; gg.font = 'italic 800 52px Historias, Arial'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('MAGNUM', 210, -60); } });
        raya(g, [[-160, 20], [-160, 220]], C.LINEA, 30); raya(g, [[-160, 20], [-160, 220]], '#2a2828', 22);
        g.save(); g.beginPath(); g.ellipse(-160, 20, 230, 230, 0, 0, TAU); g.ellipse(-160, 20, 196, 196, 0, 0, TAU); g.fillStyle = '#1e1c1c'; g.fill('evenodd'); g.lineWidth = 4; g.strokeStyle = C.LINEA; g.stroke(); g.restore();
        forma(g, rr(-200, -10, 80, 60, 16), '#2a2828', { sombra: 3, brillo: 2, lw: 3 });
        forma(g, g => { g.beginPath(); g.moveTo(380, 400); g.quadraticCurveTo(400, 120, 560, 60); g.lineTo(560, 400); g.closePath(); }, asiento, { sombra: 12, brillo: 6, dentro: gg => { for (const x of [430, 490]) raya(gg, [[x, 400], [x + 30, 140, x + 80, 90]], tono(asiento, -0.15), 3); } });
        forma(g, g => { g.beginPath(); g.moveTo(-560, 120); g.quadraticCurveTo(-420, 160, -380, 400); g.lineTo(-560, 400); g.closePath(); }, asiento, { sombra: 12, brillo: 6, dentro: gg => raya(gg, [[-520, 160], [-440, 200, -420, 400]], tono(asiento, -0.15), 3) });
      },
      frente() {}
    };
  };

  TIPOS.alfombra = o => {
    const col = o.color || '#4f7a3e', man = o.manchas || ['#e3c440', '#c0392f'], W = o.ancho || 700;
    return {
      ancho: W, anclas: [],
      atras(g) {
        g.save(); g.scale(1, 0.32);
        forma(g, elip(0, -W * 0.3, W / 2, W * 0.3), col, { sombra: 6, brillo: 3, dentro: gg => { for (let i = 0; i < 26; i++) { gg.fillStyle = man[i % man.length]; gg.beginPath(); gg.ellipse(-W * 0.42 + C.hash(i * 3.1) * W * 0.84, -W * 0.55 + C.hash(i * 5.3) * W * 0.5, 14 + C.hash(i) * 20, 10 + C.hash(i * 7) * 14, C.hash(i * 9) * 3, 0, TAU); gg.fill(); } gg.strokeStyle = tono(col, 0.3); gg.lineWidth = 8; gg.beginPath(); gg.ellipse(0, -W * 0.3, W / 2 - 24, W * 0.3 - 24, 0, 0, TAU); gg.stroke(); } });
        g.restore();
      },
      frente() {}
    };
  };

  TIPOS.huella_mano = o => {
    const col = o.color || '#7a5a4a';
    return {
      ancho: 80, anclas: [],
      atras(g, e) {
        const a = e.aparece ?? 1; if (a <= 0) return;
        g.save(); g.globalAlpha *= 0.55 * a; g.fillStyle = col;
        g.beginPath(); g.ellipse(0, 0, 26, 30, 0, 0, TAU); g.fill();
        for (const [dx, dy, r, l] of [[-24, -34, -0.55, 26], [-9, -46, -0.15, 32], [7, -47, 0.1, 33], [22, -38, 0.4, 28], [34, 2, 1.1, 22]]) { g.save(); g.translate(dx, dy); g.rotate(r); g.beginPath(); g.ellipse(0, -l * 0.4, 8, l * 0.6, 0, 0, TAU); g.fill(); g.restore(); }
        g.restore();
      },
      frente() {}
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
