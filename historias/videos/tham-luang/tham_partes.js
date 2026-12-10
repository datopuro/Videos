const T = {
  todas: cuando('Todas son de padres'), doce: cuando('Y es que doce chicos'), solo: cuando('Solo iban a quedarse'), porEso: cuando('y por eso dejaron'), uno: cuando('A uno de ellos lo esperaban'),
  llover: cuando('Pero esa tarde empezó a llover'), contaron: cuando('Ellos mismos contaron'), mientras: cuando('Mientras tanto, el entrenador principal'), corre: cuando('Entonces corre hasta la cueva'), ni: cuando('pero de los niños'), grito: cuando('Según contó él'),
  noche: cuando('Esa misma noche empieza'), tambores: cuando('Algunos familiares tocan'), tercer: cuando('Y al tercer día'), buzos: cuando('Así que los buzos de la Marina'), avanzan: cuando('Pero mientras ellos avanzan'),
  p2: cuando('Los buzos que los buscan'), cadaVez: cuando('Y cada vez que logran'), suspender: cuando('Así que tienen que suspender'), adentro: cuando('Mientras tanto, adentro'), monasterio: cuando('Y el entrenador, que había pasado'),
  quietos: cuando('Pero tampoco se quedaron quietos'), segunEnt: cuando('Según contó el entrenador'), pausa: cuando('Afuera, por fin, la lluvia'), expertos: cuando('y llegan expertos'), nueve: cuando('Entonces, nueve días después'), manda: cuando('Y adentro, el entrenador manda'),
  ahi: cuando('Y ahí están'), cuenta: cuando('Uno de los buzos los cuenta'), trece: cuando('los trece', { fin: true }),
  p3: cuando('Después de nueve días'), pregunta: cuando('Pero ahora viene la pregunta'), techo: cuando('y con el techo tan bajo'), marina: cuando('La Marina llegó a plantear'), llevarles: cuando('y los buzos empezaron a llevarles'),
  saman: cuando('Uno de esos buzos se llamaba Saman'), supo: cuando('Pero cuando supo de los chicos'), tarea: cuando('Su tarea era llevar'), logro: cuando('y lo logró'), regreso: cuando('Pero en el camino de regreso'),
  companero: cuando('Su compañero lo encontró'), noPudo: cuando('Pero no pudo', { fin: true }), otra: cuando('Y entonces la pregunta fue otra'),
  p4: cuando('El cielo no iba a esperar'), operacion: cuando('La operación duró tres días'), ultimo: cuando('El último salió'), aislaron: cuando('porque los aislaron'), verse: cuando('Y después de varios días'), familias: cuando('Pero sus familias todavía'),
  promesa: cuando('Mientras duraba el rescate'), semanas: cuando('Semanas después'), habitos: cuando('Antes de ponerse los hábitos'), esposa: cuando('Y entre los invitados')
};
T.fin = D.total;

const KIDS = ['chico1', 'chico2', 'chico3', 'chico4'];
const SUELO = { suelo: true };
const bicis = (t, y, k, x0 = 120, paso = 260, candado = true) => ['bici1', 'bici2', 'bici3', 'bici4'].forEach((b, i) => H.obj(b).dibujar(g, { x: x0 + i * paso, y: y + (i % 2) * 14, escala: k, t, candado }));
const lluvia = (t, k, n = 260) => C.lluvia(g, t, { k: k * 1.8, n, vel: 1700, ang: 10, grosor: 3 });
const sentados = (t, piso, k, xs, o = {}) => xs.forEach((x, i) => { const id = KIDS[i % 4]; H.per(id).dibujar(g, { t: t + i, x, y: piso + (i % 3) * 8, escala: k * (0.92 + (i % 3) * 0.05), giro: (i % 2 ? 0.2 : -0.2), pose: { ...SUELO, cab: 4 }, cara: 'tranquila', vivo: false, sombra: false }); });
const familia = (t, piso, k, lista) => lista.forEach(([id, x, extra]) => H.per(id).dibujar(g, { t, x, y: piso, escala: k, espalda: true, ...(extra || {}) }));

const A01 = (t, u) => {
  if (t < T.todas) {
    L.casa.dibujar(g, { t, x: 0 });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(12,10,16,0.55)'; g.fillRect(0, 0, W, HH); g.restore();
    const n = Math.max(1, Math.round(1 + 19 * su(cl(u / 2))));
    H.obj('celular').dibujar(g, { x: 540, y: 1260, escala: 2.35, rot: -4 + Math.sin(t * 1.5) * 0.6, t, n });
    L.casa.luz(g, { t, x: 0 });
  } else {
    const y = L.casa.piso + 360, k = 1.95, n = 20;
    L.casa.dibujar(g, { t, x: 20 });
    H.obj('lampara').dibujar(g, { x: 900, y: L.casa.piso + 60, escala: 1.0, t });
    H.per('entrenador').dibujar(g, { t, x: 430, y, escala: k, giro: 0.35, cara: 'triste', mira: [0.6, 0.9], manoD: [70, -205], manoI: [10, -190], pose: { cab: 7 } });
    H.obj('celular').dibujar(g, { x: 430 + 92 * k, y: y - 180 * k, escala: 0.38, rot: -12, t, n });
    L.casa.luz(g, { t, x: 20, focos: [luzFoco(900, L.casa.piso - 260, 520, 0.8)] });
  }
  cartel('20 llamadas perdidas. Ningún niño volvió.', 1 - su(cl((u - 3.4) / 0.4)), { y: 360, tam: 64 });
  tag('23 DE JUNIO DE 2018 · TAILANDIA', su(cl((u - 3.6) / 0.3)), { y: 300 });
  tag(FIJO, aparece(u, 3.6, 7.5, 0.3) * 0.9, { y: 380, tam: 28 });
};

const A02 = (t, u) => {
  const L1 = L.entT, piso = L1.piso, cam = u * 6;
  L1.dibujar(g, { t, x: cam });
  H.obj('cerca').dibujar(g, { x: 260 - cam, y: piso + 40, escala: 0.62, t });
  bicis(t, piso + 70, 0.55, 60 - cam, 140, false);
  for (let i = 0; i < 7; i++) {
    const s = cl((u - i * 0.35) / 4.6), p = su(s), x0 = 300 + (i % 4) * 160 + (i > 3 ? 70 : 0), y0 = 1340 + (i % 2) * 20;
    const x = lerp(x0, 540 + (i - 3) * 28, p) - cam, y = lerp(y0, piso + 4, p), k = lerp(0.8, 0.36, p);
    const a = 1 - cl((s - 0.86) / 0.14);
    if (a <= 0) continue;
    g.save(); g.globalAlpha = a; H.per(KIDS[i % 4]).dibujar(g, { t: t * 1.3 + i, x, y: y + Math.abs(Math.sin(t * 6 + i)) * -8 * k, escala: k, espalda: true, pose: { pi: [Math.sin(t * 6 + i) * 10, 0], pd: [-Math.sin(t * 6 + i) * 10, 0] } }); g.restore();
  }
  L1.frente(g, { t, x: cam }); L1.luz(g, { t, x: cam });
  tag('Solo iban a quedarse una hora', aparece(t - T.solo, 0, 3.4, 0.3), { y: 330 });
};

const A03 = (t, u) => {
  const L1 = L.entT, piso = L1.piso;
  L1.dibujar(g, { t, x: 60 });
  H.obj('cerca').dibujar(g, { x: 540, y: piso + 110, escala: 0.95, t });
  bicis(t, piso + 210, 1.0, 150, 260, true);
  L1.frente(g, { t, x: 60 }); L1.luz(g, { t, x: 60 });
  tag('Con candado', su(u / 0.3), { y: 330 });
};

const A04 = (t, u) => {
  const L1 = L.casa, piso = L1.piso, k = 1.45, my = piso + 300;
  L1.dibujar(g, { t, x: u * 8 });
  H.obj('ventana').dibujar(g, { x: 760 - u * 7, y: piso - 260, escala: 1.15, t });
  H.obj('mesa').dibujar(g, { x: 540, y: my, escala: k, t });
  H.obj('pastel').dibujar(g, { x: 540, y: my - 150 * k, escala: 1.15, t });
  L1.luz(g, { t, x: u * 8 });
  tag('Iba a cumplir 16 años', su(u / 0.3), { y: 330 });
};

const A05 = (t, u) => {
  const L1 = L.entNub, piso = L1.piso, ll = su(cl(u / 3)), ag = su(cl((u - 1.5) / 5));
  const [sx, sy] = [Math.sin(t * 2.1) * 2, 0];
  L1.dibujar(g, { t, x: sx, agua: ag * 0.9 });
  H.obj('cerca').dibujar(g, { x: 140, y: piso + 60, escala: 0.6, t });
  bicis(t, piso + 90, 0.5, -40, 120, true);
  L1.frente(g, { t, x: sx }); L1.luz(g, { t, x: sx });
  lluvia(t, 0.5 + ll, 380);
};

const A06 = (t, u) => {
  const L1 = L.tunel, nv = lerp(1520, 960, su(cl(u / 7)));
  L1.dibujar(g, { t, x: u * 4, nivel: nv });
  for (let k = 0; k < 6; k++) { const ph = ((t * 0.9 + k / 6) % 1); g.save(); g.globalAlpha = (1 - ph) * 0.6; g.strokeStyle = '#efe4c8'; g.lineWidth = 4; g.beginPath(); g.ellipse(200 + k * 140, nv, 30 + ph * 60, 6 + ph * 8, 0, 0, TAU); g.stroke(); g.restore(); }
  L1.frente(g, { t, x: u * 4 }); L1.luz(g, { t, x: u * 4, oscuro: 0.62, claros: [{ x: 980, y: 420, r: 700, fuerza: 0.9 }, { x: 540, y: nv, r: 620, fuerza: 0.7 }] });
  tag('Según contaron ellos', su(u / 0.3), { y: 330 });
};

const A07 = (t, u) => {
  const L1 = L.casaN, y = L1.piso + 360, k = 1.95;
  L1.dibujar(g, { t, x: 0 });
  H.obj('lampara').dibujar(g, { x: 170, y: L1.piso + 60, escala: 1.0, t });
  H.per('entrenador').dibujar(g, { t, x: 560, y, escala: k, giro: -0.35, cara: 'triste', mira: [-0.4, 0.1], manoI: [-50, -310], pose: { cab: -4 } });
  H.obj('celular').dibujar(g, { x: 560 - 78 * k, y: y - 268 * k, escala: 0.32, rot: 14, t, n: 20 });
  L1.luz(g, { t, x: 0, focos: [luzFoco(170, L1.piso - 260, 560, 0.9)] });
};

const A08 = (t, u) => {
  const L1 = L.entN, piso = L1.piso, v = t - T.ni, para = v > 0;
  L1.dibujar(g, { t, x: 0 });
  H.obj('cerca').dibujar(g, { x: 540, y: piso + 90, escala: 0.85, t });
  bicis(t, piso + 180, 0.8, 170, 250, true);
  H.obj('mochila1').dibujar(g, { x: 220, y: piso + 250, escala: 0.9, t }); H.obj('mochila2').dibujar(g, { x: 870, y: piso + 245, escala: 0.9, t, espejo: true }); H.obj('botines').dibujar(g, { x: 700, y: piso + 262, escala: 0.8, t });
  const x = para ? 540 : lerp(-180, 540, su(cl(u / Math.max(1, T.ni - T.corre)))), k = 1.25;
  H.per('entrenador').dibujar(g, { t, x, y: piso + 270, escala: k, giro: para ? Math.sin(v * 1.6) * 0.6 : 1, pose: para ? {} : C.caminar(t * 1.9, { dir: 1, amp: 1.4 }), cara: para ? 'miedo' : 'apretada', mira: para ? [Math.sin(v * 1.6), 0] : [1, 0] });
  L1.frente(g, { t, x: 0 }); L1.luz(g, { t, x: 0 });
};

const A09 = (t, u) => {
  const L1 = L.entN, piso = L1.piso, z = 1 + 0.05 * u;
  zoom(540, piso, z, () => { L1.dibujar(g, { t, x: 0 }); H.per('entrenador').dibujar(g, { t, x: 540, y: piso + 230, escala: 0.95, espalda: true, manoI: [-60, -300], manoD: [60, -300] }); L1.frente(g, { t, x: 0 }); });
  L1.luz(g, { t, x: 0 });
  tag('Según contó él', su(u / 0.3), { y: 330 });
};

const A10 = (t, u) => {
  const L1 = L.camp, piso = L1.piso, cerca = t > T.tambores, z = cerca ? 1 + 0.25 * su(cl((t - T.tambores) / 1.2)) : 1;
  zoom(540, piso + 200, z, () => {
    L1.dibujar(g, { t, x: 0 });
    H.obj('tienda1').dibujar(g, { x: 150, y: piso + 120, escala: 0.9, t }); H.obj('tienda2').dibujar(g, { x: 930, y: piso + 140, escala: 0.95, t }); H.obj('tienda3').dibujar(g, { x: 760, y: piso + 60, escala: 0.6, t });
    H.obj('tambor').dibujar(g, { x: 640, y: piso + 250, escala: 0.95, t, toca: true });
    familia(t, piso + 262, 1.05, [['fam3', 760, { manoI: [-60, -150], manoD: [-20, -150 + Math.max(0, Math.sin(t * 9)) * -30] }], ['fam1', 310, { manoD: [70, -230] }], ['fam2', 470, { manoI: [-60, -240] }]]);
    H.obj('red').dibujar(g, { x: 310 + 66 * 1.05, y: piso + 262 - 230 * 1.05, escala: 1.0, t }); H.obj('red').dibujar(g, { x: 470 - 60 * 1.05, y: piso + 262 - 240 * 1.05, escala: 0.95, t: t + 1, espejo: true });
    L1.frente(g, { t, x: 0 });
  });
  L1.luz(g, { t, x: 0, focos: [luzFoco(150, piso + 40, 360, 0.8), luzFoco(930, piso + 60, 380, 0.8), luzFoco(760, piso + 20, 220, 0.6)] });
  lluvia(t, 0.75, 300);
};

const A11 = (t, u) => {
  const L1 = L.tunel, entra = t > T.buzos, nv = t > T.avanzan ? lerp(1260, 1060, su(cl((t - T.avanzan) / 3))) : 1260;
  L1.dibujar(g, { t, x: u * 6, nivel: nv });
  H.obj('huellas').dibujar(g, { x: 560, y: 980, escala: 1.15, t, aparece: su(cl(u / 1.2)) });
  const lins = [];
  if (!entra) lins.push({ x: 1000, y: 300, ang: 140 - 20 * Math.sin(u * 0.8), largo: 1100, ancho: 16 });
  else {
    const bx = lerp(-200, 420, su(cl((t - T.buzos) / 3.5))), by = nv + 250, k = 1.25;
    buzo('buzo', 'tanque', bx, by, k, { t, giro: 0.8, pose: C.caminar(t * 0.7, { dir: 1 }) });
    const p = linternaDe(bx, by, k, 0, 0.8); lins.push({ x: p.x, y: p.y, ang: -8, largo: 1100, ancho: 16 });
    g.save(); g.fillStyle = 'rgba(138,118,80,0.85)'; g.fillRect(0, nv, W, HH - nv); g.restore();
  }
  L1.frente(g, { t, x: u * 6 }); L1.luz(g, { t, x: u * 6, nivel: nv, linternas: lins, oscuro: 0.66, claros: [{ x: 560, y: 900, r: 560, fuerza: 0.6 }] });
  tag('25 DE JUNIO · DÍA 3', su(u / 0.3), { y: 330 });
};

const B01 = (t, u) => {
  const L1 = L.bajo, k = 1.6, x = lerp(60, 300, u / 6), y = 1000 + Math.sin(t * 1.2) * 14;
  L1.dibujar(g, { t, x: u * 20 });
  buzo('buzo', 'tanque', x, y, k, { t, rot: 90, giro: 1, pose: nadar(t, 2.2), manoD: [120, -330], manoI: [100, -300] });
  const p = linternaDe(x, y, k, 90, 1);
  L1.frente(g, { t, x: u * 20 }); L1.luz(g, { t, x: u * 20, bajo: true, oscuro: 0.74, claros: [{ x: x + 280, y: y - 20, r: 420, fuerza: 0.55 }], linternas: [{ x: p.x, y: p.y, ang: 2, largo: 420, ancho: 22 }] });
  cartel('No veían por dónde iban.', 1 - su(cl((u - 3.2) / 0.4)), { y: 360, tam: 72 });
  tag('27 DE JUNIO · DÍA 5', su(cl((u - 3.4) / 0.3)), { y: 300 });
};

const B02 = (t, u) => {
  const L1 = L.entNub, piso = L1.piso;
  L1.dibujar(g, { t, x: 0, agua: 1 });
  H.obj('bomba').dibujar(g, { x: 230, y: piso + 230, escala: 1.25, t });
  L1.frente(g, { t, x: 0 }); L1.luz(g, { t, x: 0 });
  lluvia(t, 1.4, 420);
};

const B03 = (t, u) => {
  const L1 = L.ladera, piso = L1.piso;
  L1.dibujar(g, { t, x: u * 6 });
  H.obj('perforadora').dibujar(g, { x: 620 - u * 6, y: piso + 140, escala: 1.4, t });
  H.obj('bomba').dibujar(g, { x: 230 - u * 6, y: piso + 120, escala: 0.8, t });
  L1.frente(g, { t, x: u * 6 }); L1.luz(g, { t, x: u * 6 });
  tag('28 DE JUNIO · DÍA 6', su(u / 0.3), { y: 330 });
};

const B04 = (t, u) => {
  const L1 = L.orilla, piso = L1.piso, med = t > T.monasterio, z = med ? 1 + 0.45 * su(cl((t - T.monasterio) / 1.4)) : 1;
  zoom(560, piso + 40, z, () => {
    L1.dibujar(g, { t, x: 0 });
    silueta(() => sentados(t, piso + 70, 0.95, [120, 250, 380, 760, 880, 1000]));
    H.per('asistente').dibujar(g, { t, x: 560, y: piso + 80, escala: 1.05, giro: 0, pose: { ...SUELO }, manoI: [-40, -120], manoD: [40, -120], cara: 'dormida', sombra: false });
    silueta(() => sentados(t, piso + 110, 1.0, [330, 790]));
    L1.frente(g, { t, x: 0 });
  });
  L1.luz(g, { t, x: 0, claros: [{ x: 560, y: piso - 120, r: 520, fuerza: 0.95 }, { x: 200, y: 200, r: 420, fuerza: 0.5 }] });
  tag('Según contaron después', su(u / 0.3) * cl((T.monasterio - 0.3 - t) / 0.3), { y: 330 });
  tag('Meditaban para gastar menos aire', su((t - T.monasterio - 0.6) / 0.3), { y: 330 });
};

const B05 = (t, u) => {
  const L1 = L.orilla, piso = L1.piso + 300, ras = Math.sin(t * 7);
  L1.dibujar(g, { t, x: 160 });
  g.save(); g.strokeStyle = 'rgba(40,28,16,0.75)'; g.lineWidth = 6; g.lineCap = 'round'; const n = Math.floor(4 + u * 3); for (let i = 0; i < n; i++) { const x = 420 + (C.hash(i * 3.3) - 0.5) * 300, y = 640 + C.hash(i * 7.1) * 260; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y + 70); g.stroke(); } g.restore();
  H.per('chico2').dibujar(g, { t, x: 380, y: piso + 160, escala: 1.9, espalda: true, manoD: [70 + ras * 20, -330 + ras * 26], manoI: [-60, -300] });
  H.per('chico3').dibujar(g, { t, x: 760, y: piso + 190, escala: 1.95, espalda: true, manoI: [-80 + ras * 16, -320 - ras * 20], manoD: [60, -250] });
  L1.luz(g, { t, x: 160, oscuro: 0.62, claros: [{ x: 540, y: 760, r: 700, fuerza: 0.95 }] });
};

const B06 = (t, u) => {
  const L1 = L.entN, piso = L1.piso;
  L1.dibujar(g, { t, x: u * 10 });
  H.obj('cerca').dibujar(g, { x: 540, y: piso + 110, escala: 0.95, t });
  bicis(t, piso + 210, 1.0, 150, 260, true);
  L1.frente(g, { t, x: u * 10 }); L1.luz(g, { t, x: u * 10 });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = '#7a6a50'; g.globalAlpha = 0.55; g.fillRect(0, 0, W, HH); g.restore();
  C.vineta(g, 0.6);
  tag('Según el entrenador', su(u / 0.3), { y: 330 });
};

const B07 = (t, u) => {
  const L1 = L.camp, piso = L1.piso, exp = t > T.expertos;
  L1.dibujar(g, { t, x: 0 });
  H.obj('tienda1').dibujar(g, { x: 150, y: piso + 120, escala: 0.9, t }); H.obj('tienda2').dibujar(g, { x: 930, y: piso + 140, escala: 0.95, t });
  if (exp) { const a = su(cl((t - T.expertos) / 0.6)); g.save(); g.globalAlpha = a; buzo('buzo', 'tanque_ext', 420, piso + 260, 1.25, { t, giro: 0.15, sombra: true }); buzo('buzo', 'tanque_ext', 680, piso + 270, 1.25, { t, giro: -0.15, sombra: true }); g.restore(); }
  L1.frente(g, { t, x: 0 }); L1.luz(g, { t, x: 0, focos: [luzFoco(150, piso + 40, 360, 0.8), luzFoco(930, piso + 60, 380, 0.8)] });
  if (exp) tag('Llegan buzos de otros países', su((t - T.expertos) / 0.3), { y: 330 });
};

const B08 = (t, u) => {
  const L1 = L.tunel, nv = 1080;
  L1.dibujar(g, { t, x: u * 12, nivel: nv });
  H.obj('cuerda').dibujar(g, { x: -200, y: nv - 20, escala: 1, t, comba: 30 });
  const lins = [];
  [[0, 0.9], [1, 0.8]].forEach(([i, k]) => { const x = lerp(-300 - i * 260, 520 - i * 300, su(cl(u / 5))), y = nv + 60 + i * 50 + Math.sin(t * 1.4 + i) * 8; buzo('buzo', 'tanque_ext', x, y, k, { t: t + i, rot: 90, giro: 1, pose: nadar(t + i), manoD: [120, -330], manoI: [100, -300] }); const p = linternaDe(x, y, k, 90, 1); lins.push({ x: p.x, y: p.y, ang: -4, largo: 1000, ancho: 16 }); });
  g.save(); g.fillStyle = 'rgba(138,118,80,0.55)'; g.fillRect(0, nv + 30, W, HH - nv); g.restore();
  L1.frente(g, { t, x: u * 12 }); L1.luz(g, { t, x: u * 12, linternas: lins, oscuro: 0.62, claros: [{ x: 380, y: 900, r: 600, fuerza: 0.6 }] });
  tag('2 DE JULIO · 9 DÍAS DESPUÉS', su((t - T.nueve) / 0.3), { y: 330 });
};

const B09 = (t, u) => {
  const L1 = L.orilla, piso = L1.piso, p = su(cl(u / 3.5)), x = lerp(820, 520, p), y = lerp(piso + 40, piso + 330, p), k = 1.2;
  L1.dibujar(g, { t, x: 0 });
  silueta(() => { sentados(t, piso + 50, 0.85, [150, 280, 900, 1010]); H.per('chico4').dibujar(g, { t, x, y, escala: k, giro: -0.6, pose: p < 1 ? C.caminar(t * 0.8, { dir: -1 }) : {}, manoI: [-110, -170] }); });
  const lx = x - 110 * k - 10, ly = y - 170 * k;
  H.obj('linterna').dibujar(g, { x: lx, y: ly, escala: 0.8, rot: 150, t });
  L1.frente(g, { t, x: 0 }); L1.luz(g, { t, x: 0, linternas: [{ x: lx - 30, y: ly + 10, ang: 120, largo: 900, ancho: 18 }] });
};

const B10 = (t, u) => {
  const L1 = L.orillaAlta, piso = L1.piso, s = su(cl(u / 1.6)), hy = lerp(1300, 1140, s);
  const xs = [110, 200, 290, 380, 470, 560, 650, 740, 830, 920, 1010], n = t < T.cuenta ? 0 : Math.min(13, Math.max(1, Math.ceil(13 * cl((t - T.cuenta) / Math.max(0.5, T.trece - T.cuenta - 0.5)))));
  L1.dibujar(g, { t, x: 0 });
  silueta(() => { sentados(t, piso + 40, 0.75, xs); H.per('asistente').dibujar(g, { t, x: 540, y: piso + 120, escala: 0.82, pose: SUELO, sombra: false }); H.per('chico1').dibujar(g, { t, x: 860, y: piso + 140, escala: 0.8, pose: SUELO, sombra: false }); });
  L1.frente(g, { t, x: 0 });
  const barre = n ? 140 + (n / 13) * 800 : 540;
  [[360, 0], [720, 1]].forEach(([x, i]) => { g.save(); g.translate(x, hy + Math.sin(t * 1.3 + i) * 10); H.obj('casco').dibujar(g, { x: 0, y: 0, escala: 1.2, giro: 0 }); g.restore(); });
  L1.luz(g, { t, x: 0, linternas: [{ x: 360, y: hy - 100, ang: Math.atan2(piso - hy, barre - 360) * 180 / Math.PI, largo: 1000, ancho: 16 }, { x: 720, y: hy - 100, ang: Math.atan2(piso - hy, barre - 720 + 60) * 180 / Math.PI, largo: 1000, ancho: 16 }] });
  contador(n, n ? 1 : 0, 470, n === 13 ? 'los trece' : '');
};

const C01 = (t, u) => {
  const L1 = L.camp, piso = L1.piso, k = 1.5;
  L1.dibujar(g, { t, x: 0 });
  H.obj('tienda1').dibujar(g, { x: 150, y: piso + 120, escala: 0.9, t }); H.obj('tienda2').dibujar(g, { x: 930, y: piso + 140, escala: 0.95, t });
  familia(t, piso + 290, k, [['fam2', 260, { pose: { cab: -6 } }], ['fam1', 540, { manoD: [50, -400] }], ['fam4', 820, { manoI: [-60, -230] }]]);
  H.obj('celular').dibujar(g, { x: 540 + 50 * k, y: piso + 290 - 380 * k, escala: 0.34, t, n: 0 });
  L1.frente(g, { t, x: 0 }); L1.luz(g, { t, x: 0, focos: [luzFoco(150, piso + 40, 460, 1.1), luzFoco(930, piso + 60, 480, 1.1), luzFoco(560, piso - 300, 380, 0.5)] });
  cartel('Los encontraron vivos. Faltaba sacarlos.', 1 - su(cl((u - 3.4) / 0.4)), { y: 360, tam: 64 });
};

const C02 = (t, u) => {
  if (t < T.techo) {
    fondoNegro('#0e1220', '#1b2234');
    const p = su(cl(u / 3)), y0 = 820;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#4a5a48'; g.beginPath(); g.moveTo(-20, y0 + 40); g.quadraticCurveTo(300, y0 - 420, 560, y0 - 380); g.quadraticCurveTo(820, y0 - 340, 1100, y0 + 40); g.lineTo(1100, 1250); g.lineTo(-20, 1250); g.closePath(); g.fill();
    const pts = [[80, 980], [200, 1010], [330, 970], [460, 1030], [600, 990], [740, 1040], [880, 1000], [990, 1020]];
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#2a2620'; g.lineWidth = 64; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke();
    const seg = Math.floor(p * (pts.length - 1));
    for (let i = 0; i < pts.length - 1; i++) { if (i > seg) break; if (i === 0 || i === 7) continue; g.strokeStyle = '#8a7650'; g.lineWidth = 44; g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke(); }
    g.fillStyle = '#ffd54a'; g.beginPath(); g.arc(80, 980, 18, 0, TAU); g.fill(); g.fillStyle = '#ff6b6b'; g.beginPath(); g.arc(990, 1020, 18, 0, TAU); g.fill();
    g.restore();
    texto('Entrada', 110, 1100, 40, '#ffd54a', { a: p, peso: 800, borde: 6 }); texto('Chicos', 960, 1110, 40, '#ff8b8b', { a: p, peso: 800, borde: 6 });
    texto('~4 km', 540, 880, 72, '#f4efe2', { a: su(cl((u - 1) / 0.5)), peso: 900, borde: 10 }); texto('tramos bajo el agua', 540, 1180, 40, '#cdb98a', { a: su(cl((u - 1.6) / 0.5)), peso: 700, borde: 6 });
    return;
  }
  const L1 = L.bajo, k = 1.9, x = lerp(-100, 260, su(cl((t - T.techo) / 4))), y = 640 + Math.sin(t * 1.4) * 8;
  L1.dibujar(g, { t, x: u * 16 });
  g.save(); g.fillStyle = '#3a3226'; g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 12; i++) g.lineTo(i * 100, 330 + C.hash(i * 3.1 + Math.floor(u * 16 / 100)) * 70); g.lineTo(W, 0); g.closePath(); g.fill(); g.restore();
  buzo('buzo', 'tanque', x, y, k, { t, rot: 90, giro: 1, pose: nadar(t, 2), manoD: [120, -330], manoI: [100, -300] });
  const q = linternaDe(x, y, k, 90, 1);
  L1.luz(g, { t, x: u * 16, bajo: true, oscuro: 0.8, linternas: [{ x: q.x, y: q.y, ang: 0, largo: 700, ancho: 18 }] });
};

const C03 = (t, u) => {
  const L1 = L.orilla, piso = L1.piso, lleg = t > T.llevarles;
  L1.dibujar(g, { t, x: 0 });
  silueta(() => sentados(t, piso + 60, 0.9, [130, 260, 820, 950]));
  buzo('medico', 'tanque', 520, piso + 110, 1.0, { t, giro: 0.2, pose: SUELO });
  if (lleg) { const p = su(cl((t - T.llevarles) / 2)); H.obj('tanque').dibujar(g, { x: 700, y: piso + 140, escala: 0.6, rot: 82, t }); H.obj('mochila2').dibujar(g, { x: 380, y: piso + 150, escala: 0.75, t }); g.save(); g.globalAlpha = p; buzo('buzo', 'tanque', lerp(1200, 900, p), piso + 330, 1.15, { t, giro: -0.5 }); g.restore(); }
  L1.frente(g, { t, x: 0 });
  const p = { x: 520 + 6, y: piso + 110 - 291 - 70 };
  L1.luz(g, { t, x: 0, claros: [{ x: 540, y: piso - 40, r: 560, fuerza: 0.95 }], linternas: [{ x: p.x, y: p.y, ang: 60, largo: 600, ancho: 26, fuerza: 0.6 }] });
  texto('4 MESES', 540, 520, 120, '#ffd54a', { a: aparece(u, 0.6, T.llevarles - T.marina, 0.3), borde: 12, peso: 900 });
  tag('Hasta que terminaran las lluvias', aparece(u, 1.0, T.llevarles - T.marina, 0.3), { y: 330 });
};

const C04 = (t, u) => {
  if (t < T.supo) {
    const L1 = L.aero, piso = L1.piso;
    L1.dibujar(g, { t, x: u * 6 });
    H.per('saman_civil').dibujar(g, { t, x: 560, y: piso + 160, escala: 1.65, espalda: true, manoI: [-50, -120], manoD: [50, -120] });
    L1.luz(g, { t, x: u * 6 });
    tag('Saman', su(u / 0.3), { y: 330, tam: 44 });
    tag('Exbuzo de la Marina', su((u - 0.6) / 0.3), { y: 420, tam: 30 });
    return;
  }
  const L1 = L.tunel, nv = 1000, v = t - T.supo, x = lerp(200, 560, su(cl(v / 2.5))), y = nv + 200 + su(cl(v / 2.5)) * 160;
  L1.dibujar(g, { t, x: v * 6, nivel: nv });
  buzo('buzo', 'tanque_saman', x, y, 1.3, { t, giro: 1, pose: C.caminar(t * 0.6, { dir: 1 }) });
  g.save(); g.fillStyle = 'rgba(138,118,80,0.85)'; g.fillRect(0, nv, W, HH - nv); g.restore();
  const q = linternaDe(x, y, 1.3, 0, 1);
  L1.frente(g, { t, x: v * 6 }); L1.luz(g, { t, x: v * 6, nivel: nv, linternas: [{ x: q.x, y: q.y, ang: 0, largo: 900, ancho: 16 }] });
  tag('Volvió como voluntario', su(v / 0.3), { y: 330 });
};

const C05 = (t, u) => {
  const L1 = L.bajo, vuelta = t > T.regreso, dej = t > T.logro;
  L1.dibujar(g, { t, x: u * 10 });
  const lins = [];
  if (dej) H.obj('tanque').dibujar(g, { x: 760, y: 1180, escala: 0.8, rot: 84, t });
  if (!vuelta) {
    const x = lerp(-100, 380, su(cl(u / 3.5))), y = 1000 + Math.sin(t * 1.3) * 10, k = 1.7;
    if (!dej) H.obj('tanque').dibujar(g, { x: x + 230 * k, y: y + 60, escala: 0.75, rot: 84, t });
    buzo('buzo', 'tanque_saman', x, y, k, { t, rot: 90, giro: 1, pose: nadar(t, 2), manoD: [110, -280], manoI: [90, -300] });
    const q = linternaDe(x, y, k, 90, 1); lins.push({ x: q.x, y: q.y, ang: 0, largo: 700, ancho: 18 });
  } else {
    const v = t - T.regreso, p = su(cl(v / 4.5)), k = lerp(1.5, 0.35, p), x = lerp(520, 140, p), y = lerp(1000, 620, p);
    const a = 1 - cl((v - 3.2) / 1.4);
    if (a > 0) { g.save(); g.globalAlpha = a; buzo('buzo', 'tanque_saman', x, y, k, { t, rot: -90, giro: -1, pose: nadar(t, 2), manoD: [-110, -280], manoI: [-90, -300] }); g.restore(); const q = linternaDe(x, y, k, -90, -1); lins.push({ x: q.x, y: q.y, ang: 180 + 12 * p, largo: 600 * a, ancho: 16, fuerza: a }); }
  }
  L1.luz(g, { t, x: u * 10, bajo: true, oscuro: 0.84, linternas: lins });
  tag('Saman', su(u / 0.3) * cl((T.regreso - 0.3 - t) / 0.3), { y: 330, tam: 44 });
};

const C06 = (t, u) => {
  const L1 = L.tunel, nv = 1060, osc = su(cl((t - (T.noPudo - 1.6)) / 1.6));
  L1.dibujar(g, { t, x: 0, nivel: nv });
  L1.frente(g, { t, x: 0 }); L1.luz(g, { t, x: 0, nivel: nv, linternas: [{ x: 120, y: 520, ang: 52, largo: 1000, ancho: 14, fuerza: 0.9 }] });
  if (osc > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = osc; g.fillStyle = '#000'; g.fillRect(0, 0, W, HH); g.restore(); }
};

const C07 = (t, u) => {
  if (t < T.noPudo + 1.0) { fondoNegro('#000', '#000'); return; }
  const L1 = L.orillaLej, piso = L1.piso - 200, a = su(cl((t - T.noPudo - 1.0) / 0.8));
  L1.dibujar(g, { t, x: 0 });
  silueta(() => sentados(t, piso + 40, 0.5, [300, 370, 440, 510, 580, 650, 720, 790]));
  L1.frente(g, { t, x: 0 }); L1.luz(g, { t, x: 0, claros: [{ x: 540, y: piso - 60, r: 420, fuerza: 0.8 }] });
  if (a < 1) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - a; g.fillStyle = '#000'; g.fillRect(0, 0, W, HH); g.restore(); }
};

const D01 = (t, u) => {
  const L1 = L.ladera, piso = L1.piso;
  L1.dibujar(g, { t, x: u * 4 });
  L1.frente(g, { t, x: u * 4 }); L1.luz(g, { t, x: u * 4 });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6a7080'; g.globalAlpha = 0.45; g.fillRect(0, 0, W, HH); g.restore();
  lluvia(t, 0.4 + 0.6 * su(cl(u / 4)), 300); gotasLente(t, su(cl(u / 3)));
  cartel('Sacarlos, uno por uno.', 1 - su(cl((u - 3.2) / 0.4)), { y: 360, tam: 72 });
};

const D02 = (t, u) => {
  const L1 = L.bajo, dur = T.ultimo - T.operacion, ry = 900;
  L1.dibujar(g, { t, x: u * 14 });
  H.obj('cuerda').dibujar(g, { x: -200, y: ry, escala: 1, t, comba: 25 });
  const lins = [], ciclo = dur / 3, c = Math.min(2, Math.floor(u / ciclo)), v = (u - c * ciclo) / ciclo;
  const base = lerp(-700, 1500, v), y = ry + 120;
  [['buzo', 'tanque', 0, 1.05], ['chico_buzo', 'tanque', -360, 0.85], ['buzo', 'tanque', -720, 1.05]].forEach(([id, tq, dx, k], i) => {
    const x = base + dx, yy = y + Math.sin(t * 1.4 + i) * 10 + (id === 'chico_buzo' ? 20 : 0);
    buzo(id, tq, x, yy, k, { t: t + i, rot: 90, giro: 1, pose: nadar(t + i, 2), manoD: [100, -300 + (i === 1 ? 0 : -20)], manoI: [120, -330] });
    const q = linternaDe(x, yy, k, 90, 1); lins.push({ x: q.x, y: q.y, ang: 0, largo: 520, ancho: 18, fuerza: 0.8 });
  });
  L1.luz(g, { t, x: u * 14, bajo: true, oscuro: 0.68, claros: [{ x: 540, y: ry + 60, r: 700, fuerza: 0.5 }], linternas: lins });
  const n = Math.min(13, Math.round(13 * cl(u / (dur - 0.5))));
  contador(n, n ? 1 : 0, 500, 'de 13');
  tag('8 DE JULIO', su(u / 0.3), { y: 300 });
};

const D03 = (t, u) => {
  const L1 = L.entD, piso = L1.piso;
  zoom(540, piso - 200, 1.08 - 0.06 * su(cl(u / 4)), () => { L1.dibujar(g, { t, x: 0 }); L1.frente(g, { t, x: 0 }); });
  L1.luz(g, { t, x: 0 });
  tag('10 DE JULIO', su(u / 0.3), { y: 330 });
};

const D04 = (t, u) => {
  const verse = t > T.verse;
  if (!verse) {
    const L1 = L.hosp, piso = L1.piso;
    L1.dibujar(g, { t, x: 0 });
    [[230, 0.9], [560, 0.95], [890, 0.9]].forEach(([x, k]) => H.obj('camilla').dibujar(g, { x, y: piso + 140, escala: k, t, ocupada: true }));
    L1.frente(g, { t, x: 0 });
    familia(t, 1720, 1.35, [['fam2', 220, {}], ['fam3', 560, {}], ['fam4', 880, { manoD: [60, -330] }]]);
    L1.luz(g, { t, x: 0 });
    tag('Aislados en el hospital', su((t - T.aislaron) / 0.3), { y: 300 });
    return;
  }
  const L1 = L.hospA, piso = L1.piso, v = t - T.verse, p = su(cl(v / 3));
  L1.dibujar(g, { t, x: 0 });
  [[230, 0.9], [560, 0.95], [890, 0.9]].forEach(([x, k]) => H.obj('camilla').dibujar(g, { x, y: piso + 140, escala: k, t, ocupada: true }));
  familia(t, lerp(1720, 1420, p), lerp(1.35, 1.1, p), [['fam2', 240, {}], ['fam3', 560, {}], ['fam4', 870, {}]]);
  L1.luz(g, { t, x: 0 });
};

const D05 = (t, u) => {
  const L1 = L.camp, piso = L1.piso;
  L1.dibujar(g, { t, x: 0 });
  H.obj('tienda1').dibujar(g, { x: 150, y: piso + 120, escala: 0.9, t });
  familia(t, piso + 280, 1.45, [['fam2', 330, { pose: { cab: 8 } }], ['fam4', 640, { pose: { cab: 8 } }], ['fam1', 900, { pose: { cab: 6 } }]]);
  L1.frente(g, { t, x: 0 }); L1.luz(g, { t, x: 0, focos: [luzFoco(150, piso + 40, 420, 0.9)] });
  tag('Una promesa', su((t - T.promesa) / 0.3), { y: 330 });
};

const D06 = (t, u) => {
  const L1 = L.templo, piso = L1.piso;
  L1.dibujar(g, { t, x: u * 5 });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const id = r === 0 && i === 2 ? 'monje_ad' : 'monje', x = 160 + i * 190 + r * 60 - u * 5, y = piso + 40 + r * 170; H.per(id).dibujar(g, { t: t + i + r * 5, x, y, escala: 0.85 + r * 0.2, espalda: true, pose: SUELO, manoI: [-20, -120], manoD: [20, -120], sombra: false }); }
  L1.frente(g, { t, x: u * 5 }); L1.luz(g, { t, x: u * 5 });
};

const D07 = (t, u) => {
  const L1 = L.templo, piso = L1.piso, k = 1.4, my = piso + 160;
  L1.dibujar(g, { t, x: 0 });
  H.obj('mesa').dibujar(g, { x: 470, y: my, escala: k, t });
  H.obj('foto').dibujar(g, { x: 400, y: my - 150 * k, escala: 1.05, t });
  H.obj('habito').dibujar(g, { x: 600, y: my - 150 * k, escala: 0.9, t });
  if (t > T.esposa) { const a = su(cl((t - T.esposa) / 0.8)); g.save(); g.globalAlpha = a; H.per('viuda').dibujar(g, { t, x: 870, y: piso + 300, escala: 1.4, espalda: true, manoI: [-14, -200], manoD: [14, -200] }); g.restore(); }
  L1.frente(g, { t, x: 0 }); L1.luz(g, { t, x: 0 });
  tag('En memoria de Saman', su(u / 0.3), { y: 330 });
};

const TOMAS = [[0, A01], [T.doce, A02], [T.porEso, A03], [T.uno, A04], [T.llover, A05], [T.contaron, A06], [T.mientras, A07], [T.corre, A08], [T.grito, A09], [T.noche, A10], [T.tercer, A11],
  [T.p2, B01], [T.cadaVez, B02], [T.suspender, B03], [T.adentro, B04], [T.quietos, B05], [T.segunEnt, B06], [T.pausa, B07], [T.nueve, B08], [T.manda, B09], [T.ahi, B10],
  [T.p3, C01], [T.pregunta, C02], [T.marina, C03], [T.saman, C04], [T.tarea, C05], [T.companero, C06], [T.otra, C07],
  [T.p4, D01], [T.operacion, D02], [T.ultimo, D03], [T.familias, D04], [T.promesa, D05], [T.semanas, D06], [T.habitos, D07]];
const tomaEn = t => { let k = 0; for (let i = 0; i < TOMAS.length; i++) if (TOMAS[i][0] <= t + 1e-6) k = i; return k; };
window.renderAt = t => {
  g.limpiar(); const k = tomaEn(t);
  TOMAS[k][1](t, t - TOMAS[k][0]);
  C.subtitulos(g, t, {});
};
window.listo = true;
