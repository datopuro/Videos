C.datos(D);
const X = { c1: cuando('Las huellas llevan'), q1: cuando('Entonces, ¿quién llega primero'), e2: cuando('Doce chicos de un equipo'), e2b: cuando('Llovió, y el agua'), c2: cuando('Están vivos, pero a cuatro'), q2: cuando('¿Cómo se saca'),
  e3: cuando('En Tailandia, doce chicos y su entrenador llevan'), e3b: cuando('Acaban de encontrarlos'), c3: cuando('Con más lluvias en camino'), e4: cuando('En Tailandia, doce chicos y su entrenador están'), e4b: cuando('Un buzo acaba de morir') };
const pregunta = (t, t0, y = 620) => { const k = su(cl((t - t0) / 0.4)); if (k > 0.01) texto('?', W / 2, y, 300 * k, '#ffd54a', { borde: 18, a: k, peso: 900 }); };
const sinTag = fn => { const tg = tag; return fn; };
const EX = [
  [X.c1, (t, u) => { A11(T.buzos + 1 + u * 0.9, 2 + u * 0.9); pregunta(t, X.q1, 600); }],
  [X.e2, (t, u) => A02(T.doce + 0.5 + u, 0.5 + u)],
  [X.e2b, (t, u) => A05(T.llover + 2 + u, 2 + u)],
  [X.c2, (t, u) => { B10(T.trece + u, T.trece - T.ahi + u); pregunta(t, X.q2, 760); }],
  [X.e3, (t, u) => B04(T.adentro + 1 + u, 1 + u)],
  [X.e3b, (t, u) => B10(T.cuenta + u * 1.2, T.cuenta - T.ahi + u * 1.2)],
  [X.c3, (t, u) => { C07(T.otra + 1.5 + u, 1.5 + u); pregunta(t, X.c3 + 2.2, 640); }],
  [X.e4, (t, u) => B04(T.adentro + 1 + u, 1 + u)],
  [X.e4b, (t, u) => C06(T.companero + u * 0.5, u * 0.5)]
];
const SIG = n => {
  fondoNegro('#0b1224', '#1c2a4a');
  const s = n === 1000 ? ['Sígueme para no', 'perderte las siguientes', 'partes y nuevas historias'] : ['Sígueme para no', 'perderte nuevas', 'historias'];
  s.forEach((l, i) => texto(l, 540, 760 + i * 110, 70, i === 0 ? '#ffd54a' : '#f4efe2', { peso: 800, borde: 8 }));
  texto('➜', 540, 1160, 200, '#ffd54a', { borde: 10 });
};
const titulo = (ls, y0, tam) => ls.forEach((l, i) => texto(l, W / 2, y0 + i * tam * 1.12, tam, i === 0 ? '#ffd54a' : '#f4efe2', { peso: 900, borde: Math.round(tam * 0.13) }));
const pie = s => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(8,8,14,0.72)'; g.fillRect(0, HH - 250, W, 250); g.restore(); texto('CUEVA THAM LUANG', W / 2, HH - 165, 60, '#ffd54a', { peso: 900 }); texto(s, W / 2, HH - 85, 38, '#f4efe2', { peso: 700 }); };
const PORT = n => {
  if (n === 1) {
    L.entNub.dibujar(g, { t: 3, x: 0, agua: 0.6 }); L.entNub.luz(g, { t: 3, x: 0 });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'blur(10px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none'; g.fillStyle = 'rgba(10,10,16,0.45)'; g.fillRect(0, 0, W, HH); g.restore();
    H.obj('celular').dibujar(g, { x: 540, y: 1520, escala: 2.7, rot: -5, t: 0.9, n: 20 });
    gotasLente(4, 0.9);
    titulo(['20 LLAMADAS PERDIDAS', 'NINGÚN NIÑO VOLVIÓ'], 230, 84); pie('Historia real · Parte 1');
  }
  if (n === 2) {
    L.bajo.dibujar(g, { t: 2, x: 0 });
    g.save(); g.translate(540, 1050); H.obj('casco').dibujar(g, { x: 0, y: 0, escala: 3.6, giro: 0.35 }); g.restore();
    L.bajo.luz(g, { t: 2, x: 0, bajo: true, oscuro: 0.5, claros: [{ x: 540, y: 1050, r: 600, fuerza: 0.8 }], linternas: [{ x: 600, y: 790, ang: -30, largo: 700, ancho: 18 }] });
    titulo(['BUSCABAN', 'A CIEGAS'], 250, 120); pie('Parte 2 · Día 5');
  }
  if (n === 3) {
    L.tunel.dibujar(g, { t: 2, x: 0, nivel: 1450 });
    buzo('buzo', 'tanque_saman', 470, 1520, 2.3, { t: 2, giro: 1, manoD: [120, -170] });
    H.obj('tanque_saman').dibujar(g, { x: 470 + 140 * 2.3, y: 1520 - 60 * 2.3, escala: 1.3, rot: 0 });
    L.tunel.luz(g, { t: 2, x: 0, nivel: 1450, oscuro: 0.55, claros: [{ x: 520, y: 1000, r: 700, fuerza: 0.9 }] });
    titulo(['EL BUZO', 'QUE VOLVIÓ'], 250, 120); pie('Parte 3 · Saman');
  }
  if (n === 4) {
    L.bajo.dibujar(g, { t: 2, x: 0 });
    H.obj('cuerda').dibujar(g, { x: -200, y: 940, escala: 1, t: 2, comba: 25 });
    const lins = [];
    [['buzo', 'tanque', 540, 1.45], ['chico_buzo', 'tanque', 50, 1.25]].forEach(([id, tq, x, k], i) => { const y = 1100 + (i ? 30 : 0); buzo(id, tq, x, y, k, { t: 2 + i, rot: 90, giro: 1, pose: nadar(2 + i, 2), manoD: [110, -300], manoI: [120, -330] }); const q = linternaDe(x, y, k, 90, 1); lins.push({ x: q.x, y: q.y, ang: 0, largo: 600, ancho: 18 }); });
    L.bajo.luz(g, { t: 2, x: 0, bajo: true, oscuro: 0.62, claros: [{ x: 540, y: 1000, r: 700, fuerza: 0.6 }], linternas: lins });
    titulo(['UNO', 'POR UNO'], 250, 130); pie('Parte 4 · El rescate');
  }
};
const YT = () => {
  const w = W, h = HH;
  const LY = C.lugar('cueva', { hora: 'nublado', piso: 640, boca: 0.8 }); LY.dibujar(g, { t: 3, x: 260, agua: 0.6 }); LY.frente(g, { t: 3, x: 260 }); LY.luz(g, { t: 3, x: 260 }); C.lluvia(g, 3, { k: 1.5, n: 200 });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'blur(6px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none'; g.fillStyle = 'rgba(10,10,16,0.5)'; g.fillRect(0, 0, w, h); g.restore();
  H.obj('celular').dibujar(g, { x: w * 0.76, y: h * 0.97, escala: 2.0, rot: -7, t: 0.9, n: 20 });
  gotasLente(4, 0.8);
  texto('20 LLAMADAS', w * 0.34, h * 0.3, 104, '#ffd54a', { peso: 900, borde: 14 });
  texto('PERDIDAS', w * 0.34, h * 0.47, 104, '#ffd54a', { peso: 900, borde: 14 });
  texto('NINGÚN NIÑO VOLVIÓ', w * 0.34, h * 0.68, 64, '#f4efe2', { peso: 900, borde: 10 });
  texto('Historia real · Tailandia, 2018', w * 0.34, h * 0.84, 34, '#cfd2dc', { peso: 700, borde: 6 });
};
window.renderAt = t => {
  g.limpiar();
  if (t >= 3000) { YT(); return; }
  if (t >= 2000) { PORT(Math.round(t - 2000)); return; }
  if (t >= 1000) { SIG(t < 1000.5 ? 1000 : 1001); return; }
  let k = 0; for (let i = 0; i < EX.length; i++) if (EX[i][0] <= t + 1e-6) k = i;
  C.datos(DM); EX[k][1](t, t - EX[k][0]); C.datos(D);
  C.subtitulos(g, t, {});
};
window.listo = true;
