/* Actuar: que el personaje haga lo que la voz dice que hizo. Para C.personaje3 (rig3.js).
   Tres piezas que se combinan:
   1. Estados y acciones con nombre (C.ESTADOS3): poses quietas (cansado, susto, taparCara…) y acciones en ciclo con
      objeto en la mano (sacarAgua, remar, jalarCuerda, cavar…). Lista completa: Object.keys(C.ESTADOS3).
   2. C.actuar(t, claves, o): pasa de un estado a otro a tiempo, con cada parte del cuerpo llegando a su ritmo (el torso
      primero, la cabeza y los codos después, la cara al final) y con un pequeño rebote al llegar. Los pies se quedan
      plantados en el piso aunque el cuerpo baje, se incline o se balancee: las rodillas absorben.
   3. Capas que se suman encima: C.vivo (estar de pie sin quedarse clavado), gestos con hora (asentir, negar, sobresalto,
      golpe, encogerse) y C.enfasis (la cabeza marca las sílabas fuertes cuando ese personaje habla).
   Uso (las horas salen de la voz, nunca a mano):
     const est = C.actuar(t, [
       [0, 'parado'],
       [C.cuando('empieza a sacar el agua'), 'sacarAgua', { en: 0.5 }],
       [C.cuando('el barco aguanta'), 'cansado', { en: 0.8, curva: 'suave' }]
     ], { per: H.per('tami'), dir: 1, objeto: H.obj('cubeta'), gestos: [[C.cuando('dios mío'), 'sobresalto']] });
     H.per('tami').dibujar(g, { t, x, y, escala, cara: 'miedo', ...est });
   est trae pose, manoI, manoD, giro, mira, objeto (dibuja lo que lleva en la mano) y eventos (horas exactas en que cae
   el agua o la tierra, para C.salpicadura / C.polvo). dir: 1 mira a la derecha, -1 a la izquierda.
   Coordenadas: las de C.personaje3 (piso en y = 0, hombros en y ≈ -210, cadera en -100, x al centro del cuerpo).
   Referencias:
   https://github.com/frankhart2018/animdsl (src/procedural/mod.rs, lerp_state_staggered y apply_idle; sin licencia
     declarada: solo se tomó la idea) : retraso escalonado por parte del cuerpo al cambiar de pose y balanceo de peso,
     deriva de cabeza con tres ondas y brazos desfasados al estar de pie.
   https://github.com/ZALPRO/toonflow (assets/engine/stick.tsx, MIT) : poses clave con duración de llegada y pausa
     implícita entre claves, curva de llegada con rebote (SNAP) y catálogo de poses (agacharse, cargar, susto, triste).
   https://github.com/sero-labs/ink-and-bones (src/motion.ts, MIT) : pies plantados en el piso con IK mientras la cadera
     sube y baja (gait/plant): las rodillas absorben el movimiento.
   https://github.com/artemnovitckii/claude-animation-skills (skills/stick-figure, MIT) : mano que agarra un objeto con
     IK y el objeto dibujado entre el cuerpo y la mano.
   https://github.com/reeleehq/cutan (cutan/motion.py, MIT) : gestos con anticipación, sostén y regreso (nod, point,
     trip) y pulso de habla por sílaba.
   https://github.com/K-ulucay/spine_anim_mcp (anim/generators.py, gen_hit, MIT) : reacción a un golpe (retroceso de
     raíz, torso y cabeza y vuelta).
   https://github.com/broening/idle-web-animation (docs/principles.md, MIT) : periodos distintos para movimientos
     independientes (si comparten periodo se ven mecánicos) y retraso por profundidad en la cadena.
   https://easings.net/#easeOutBack : curva de llegada con rebote.
   https://en.wikipedia.org/wiki/Law_of_cosines : IK de dos huesos (C.ik2) para rodillas y codos. */
(() => {
  const C = window.C, R = Math.PI / 180, TAU = Math.PI * 2, cl = C.clamp, lerp = C.lerp;
  if (!C.personaje3) throw new Error('mod/actuar.js necesita rig3.js (C.personaje3)');

  const BASE = { tor: 0, cab: 0, cabDx: 0, cabDy: 0, dx: 0, dy: 0, hombros: 0, bi: [10, 6], bd: [10, 6], pi: [4, 0], pd: [4, 0] };
  const RETRASO = { tor: 0, dx: 0, dy: 0, hombros: 0.05, cab: 0.12, cabDx: 0.12, cabDy: 0.12, bi: [0.08, 0.18], bd: [0.08, 0.18], pi: [0, 0.06], pd: [0, 0.06], mano: 0.12, giro: 0.04, mira: 0, cara: 0.16, rot: 0.1, pies: 0 };
  const CURVAS = { suave: C.suave, llega: u => C.rebote(Math.pow(cl(u), 1.6)), golpe: C.salida, lineal: u => cl(u) };
  const mueve = (u, d, f) => f(cl((u - d) / (1 - d)));
  const lv = (a, b, u) => Array.isArray(a) ? a.map((x, i) => x + ((b[i] ?? x) - x) * u) : a + (b - a) * u;
  const suma = (a, b) => { const o = { ...a }; for (const k in b) { const v = b[k]; if (typeof v === 'number') o[k] = (o[k] ?? BASE[k] ?? 0) + v; else if (Array.isArray(v)) { const w = o[k] ?? BASE[k] ?? v.map(() => 0); o[k] = w.map((x, i) => x + (v[i] ?? 0)); } else o[k] = v; } return o; };
  C.sumarPose = (...ps) => ps.reduce((a, b) => b ? suma(a, b) : a, {});

  const medidas = per => (per && per.medidas) || { esc: 1, ancho: 1, R0: 64 };
  const hombro = (lado, p, giro, ancho) => { const wk = 1 - 0.3 * Math.abs(giro); return [lado * (33 * ancho + 2) * wk + Math.sin((p.tor || 0) * R) * 112, -210 - (p.hombros || 0)]; };
  const ext = (o, ang, len, lado) => [o[0] + Math.sin(ang * R) * len * lado, o[1] + Math.cos(ang * R) * len];
  const manoFK = (lado, p, giro, ancho) => { const a = p[lado < 0 ? 'bi' : 'bd'], h = hombro(lado, p, giro, ancho), c = ext(h, a[0], 66, lado); return ext(c, a[0] + a[1], 58, lado); };
  const cabezaEn = (p, giro, R0) => { const ox = Math.sin((p.tor || 0) * R) * 112, ca = (p.tor || 0) + (p.cab || 0); return [ox * 1.06 + Math.sin(ca * R) * R0 * 0.9 + (p.cabDx || 0) + giro * 6, -236 - R0 * 0.86 + (p.cabDy || 0)]; };
  C.cabezaDe = (per, est) => { const m = medidas(per), p = { ...BASE, ...(est.pose || {}) }, c = cabezaEn(p, est.giro || 0, m.R0); return [c[0] + p.dx, c[1] + p.dy]; };

  let AVISAR = null;
  C.AVISOS_ACTUAR = [];
  const PREVIO = new WeakMap(); let nId = 0;
  C.avisosActuar = () => { const a = C.AVISOS_ACTUAR; C.AVISOS_ACTUAR = []; return a; };
  const plantar = (p, pies, giro, ancho) => {
    if (p.sentado || p.suelo) return p;
    const wk = 1 - 0.3 * Math.abs(giro), sep = 18 * ancho * wk, o = { ...p };
    for (const [n, lado] of [['pi', -1], ['pd', 1]]) {
      const cad = [lado * sep, -100], px = pies && pies[n] != null ? pies[n] : lado * (sep + 7), meta = [px - p.dx, -2 - p.dy];
      if (AVISAR && Math.hypot(meta[0] - cad[0], meta[1] - cad[1]) > 100) AVISAR(`pie ${n === 'pi' ? 'izquierdo' : 'derecho'} se despega del piso (la pierna no alcanza: bajar dy o acercar el pie)`);
      const elige = kd => (j1, j2) => ((j1[0] - cad[0]) * kd >= (j2[0] - cad[0]) * kd ? j1 : j2);
      const [rodF, tob] = C.ik2(cad, meta, 50, 48, elige(Math.sign(giro) || lado)), [rodO] = C.ik2(cad, meta, 50, 48, elige(lado));
      const w = C.suave((Math.abs(giro) - 0.15) / 0.4), rod = [lerp(rodO[0], rodF[0], w), lerp(rodO[1], rodF[1], w)];
      const a0 = Math.atan2((rod[0] - cad[0]) * lado, rod[1] - cad[1]) / R, a1 = Math.atan2((tob[0] - rod[0]) * lado, tob[1] - rod[1]) / R - a0;
      o[n] = [a0, a1];
    }
    return o;
  };
  C.plantarPies = (pose, o = {}) => plantar({ ...BASE, ...pose }, o.pies, o.giro || 0, o.ancho || 1);

  C.enMano = (ob, i, punto, rot = 0) => {
    const a = (ob.agarres || [[0, 0]])[i] || [0, 0], r = rot * R;
    return { x: punto[0] - (a[0] * Math.cos(r) - a[1] * Math.sin(r)), y: punto[1] - (a[0] * Math.sin(r) + a[1] * Math.cos(r)), rot };
  };
  const puntoDe = (ob, i, base, rot) => { const a = (ob.agarres || [[0, 0]])[i] || [0, 0], r = rot * R; return [base.x + a[0] * Math.cos(r) - a[1] * Math.sin(r), base.y + a[0] * Math.sin(r) + a[1] * Math.cos(r)]; };
  const sobre = (punto, off, rot) => { const r = rot * R; return [punto[0] + off[0] * Math.cos(r) - off[1] * Math.sin(r), punto[1] + off[0] * Math.sin(r) + off[1] * Math.cos(r)]; };

  const MARCOS = {};
  C.enMarco = (g, clave, fn) => { const m = MARCOS[clave]; if (!m) return; g.save(); g.setTransform(m); fn(g); g.restore(); };

  const ciclo = (t, o, P) => { const v = (t - (o.t0 || 0)) / P; return { u: v - Math.floor(v), n: Math.floor(v), ini: (o.t0 || 0) + Math.floor(v) * P }; };
  const pista = (u, k) => C.pista(u, k);
  const cerca = f => (f > 0 ? 'manoI' : 'manoD'), lejos = f => (f > 0 ? 'manoD' : 'manoI');

  const E = {};
  E.parado = () => ({});
  E.agachado = (t, o) => ({ pose: { dy: 54, tor: 10 * o.f }, manoI: [-40, -116], manoD: [40, -116], pies: { pi: -30, pd: 30 }, mira: [0.2 * o.f, 0.6] });
  E.cansado = (t, o) => ({ pose: { hombros: -7, cabDy: 10, cab: 6 * o.f, tor: 5 * o.f, bi: [3, 4], bd: [3, 4] }, mira: [0, 0.7] });
  E.triste = () => ({ pose: { hombros: -5, cabDy: 13, bi: [2, 12], bd: [2, 12] }, mira: [0, 1] });
  E.esperanza = (t, o) => ({ pose: { hombros: 3, cabDy: -5, cab: -4 * o.f, tor: -2 * o.f }, mira: [0.35 * o.f, -0.5] });
  E.susto = (t, o) => ({ pose: { hombros: 11, dx: -10 * o.f, tor: -6 * o.f, cab: -6 * o.f }, manoI: [-34, -248], manoD: [34, -248], pies: { pi: -26, pd: 26 }, vivo: 0.4, manoCara: true });
  E.encogido = () => ({ pose: { hombros: 13, cabDy: 11 }, manoI: [18, -186], manoD: [-16, -180], mira: [0, 0.4] });
  E.taparCara = () => ({ pose: { hombros: 7, cabDy: 8 }, manoI: [-22, -296], manoD: [22, -296], vivo: 0.5, manoCara: true });
  E.pensar = (t, o) => ({ pose: { cab: 5 * o.f }, manoD: [12, -246], manoI: [-6, -154], mira: [0.5 * o.f, -0.4], manoCara: true });
  E.brazosArriba = () => ({ pose: { hombros: 7, bi: [168, 8], bd: [168, 8] }, mira: [0, -0.8] });
  E.senalar = (t, o) => ({ pose: { tor: 3 * o.f }, [o.f > 0 ? 'manoD' : 'manoI']: [o.f * 132, -262], mira: [o.f, -0.1] });
  E.enSuelo = () => ({ pose: { suelo: true }, vivo: 0.5 });

  E.buscar = (t, o) => {
    const m = medidas(o.per), gi = o.giro ?? 0.3 * o.f, p = { tor: -3 * o.f, cab: 3 * o.f * Math.sin(t * 0.6) - 2 * o.f, hombros: 2 }, c = cabezaEn({ ...BASE, ...p }, gi, m.R0);
    return { pose: p, giro: gi, [o.f > 0 ? 'manoD' : 'manoI']: [c[0] + m.R0 * 0.95 * o.f, c[1] - m.R0 * 0.32], mira: [o.f * (0.55 + 0.4 * Math.sin(t * 0.47)), -0.25], vivo: 0.6, manoCara: true };
  };

  E.senas = (t, o) => {
    const w = TAU * 1.5 * (t - (o.t0 || 0)), m = medidas(o.per), s = Math.sin(w);
    return { pose: { dy: 6 * Math.abs(s), hombros: 8 + 2 * s }, giro: o.giro ?? 0.25 * o.f, manoI: [-46 * m.ancho - 34 * s, -312 + 8 * Math.cos(w)], manoD: [46 * m.ancho - 34 * s, -312 - 8 * Math.cos(w)], mira: [0.2 * o.f, -0.9], vivo: 0 };
  };

  E.sacarAgua = (t, o) => {
    const f = o.f, P = o.periodo || 2.6, { u, ini } = ciclo(t, o, P);
    const dy = pista(u, [[0, 40], [0.3, 46], [0.55, 12], [0.72, 6], [0.86, 24], [1, 40]]);
    const tor = f * pista(u, [[0, 22], [0.3, 26], [0.55, 8], [0.72, -4], [0.86, 12], [1, 22]]);
    const mano = pista(u, [[0, [f * 70, -112]], [0.3, [f * 80, -96]], [0.55, [f * 40, -214]], [0.72, [f * 84, -230]], [0.86, [f * 82, -190]], [1, [f * 70, -112]]]);
    const rot = f * pista(u, [[0, 8], [0.3, -26], [0.55, 10], [0.72, 66], [0.86, 30], [1, 8]]);
    const lleno = pista(u, [[0, 0], [0.32, 0], [0.38, 1], [0.7, 1], [0.75, 0], [1, 0]]);
    const toma = pista(u, [[0, 0], [0.4, 0], [0.5, 1], [0.84, 1], [0.95, 0], [1, 0]]), libre = [f * 46, -96 + (46 - dy) * 0.3];
    return { pose: { dy, tor }, giro: f, [cerca(f)]: mano, [lejos(f)]: lv(libre, sobre(mano, [0, 92], rot), C.suave(toma)), pies: { pi: -f * 30, pd: f * 32 }, piso: true, prop: { mano: cerca(f), rot, extra: { lleno } }, mira: [0.7 * f, u < 0.5 ? 0.7 : -0.1], vivo: 0.15, eventos: { agua: ini + 0.72 * P } };
  };

  E.remar = (t, o) => {
    const f = o.f, P = o.periodo || 2.2, { u, ini } = ciclo(t, o, P), th = u * TAU;
    const mano = [f * (34 + 46 * Math.cos(th)), -172 - 16 * Math.sin(th)], tol = o.tolete || [f * 128, -150];
    const rot = Math.atan2(-(tol[0] - mano[0]), tol[1] - mano[1]) / R;
    return { pose: { sentado: true, tor: f * (6 + 14 * Math.cos(th)), dx: f * 5 * Math.cos(th), cab: -f * 4 * Math.cos(th), pi: [-32 * f, 0], pd: [32 * f, 0] }, giro: f, [cerca(f)]: mano, [lejos(f)]: sobre(mano, [0, 72], rot), piso: true, prop: { mano: cerca(f), rot, otra: 1 }, mira: [f, 0], vivo: 0, eventos: { entra: ini, sale: ini + 0.5 * P } };
  };

  E.jalarCuerda = (t, o) => {
    const f = o.f, P = o.periodo || 1.5, { u } = ciclo(t, o, P);
    const mano = v => { v = v - Math.floor(v); return v < 0.38 ? lv([f * 30, -140], [f * 76, -198], C.suave(v / 0.38)) : lv([f * 76, -198], [f * 30, -140], C.suave((v - 0.38) / 0.62)); };
    const a = mano(u), b = mano(u + 0.5), tira = Math.max(0, Math.sin(u * TAU * 2));
    const ancla = o.ancla || [f * 900, -230];
    return { pose: { dy: 22, tor: -f * (8 + 3 * tira), cab: -f * 3 }, giro: f, [cerca(f)]: a, [lejos(f)]: b, pies: { pi: -f * 26, pd: f * 46 }, piso: true, prop: { mano: cerca(f), rot: 0, cuerda: ancla }, mira: [f, -0.1], vivo: 0 };
  };

  E.cavar = (t, o) => {
    const f = o.f, P = o.periodo || 2.4, { u, ini } = ciclo(t, o, P);
    const arriba = pista(u, [[0, [f * -30, -120]], [0.25, [f * -15, -105]], [0.45, [f * -35, -95]], [0.65, [f * -30, -115]], [0.78, [f * 30, -125]], [0.9, [f * -25, -112]], [1, [f * -30, -120]]]);
    const rot = f * pista(u, [[0, -63], [0.25, -63], [0.45, -72], [0.65, -80], [0.78, -100], [0.9, -70], [1, -63]]);
    const tierra = pista(u, [[0, 0], [0.42, 0], [0.5, 1], [0.76, 1], [0.8, 0], [1, 0]]);
    const dy = pista(u, [[0, 28], [0.25, 34], [0.45, 40], [0.65, 32], [0.78, 26], [1, 28]]), tor = f * pista(u, [[0, 20], [0.25, 24], [0.45, 28], [0.65, 14], [0.78, 6], [1, 20]]);
    return { pose: { dy, tor }, giro: f, [cerca(f)]: arriba, [lejos(f)]: sobre(arriba, [0, 112], rot), pies: { pi: -f * 24, pd: f * 40 }, piso: true, prop: { mano: cerca(f), rot, hunde: 45, otra: 1, extra: { tierra } }, mira: [f * 0.8, 0.6], vivo: 0, eventos: { tierra: ini + 0.79 * P, golpe: ini + 0.25 * P } };
  };

  E.escribir = (t, o) => {
    const f = o.f, lin = (t * 0.35) % 1;
    return { pose: { sentado: true, tor: f * 10, cab: f * 10, pi: [-20 * f, 0], pd: [20 * f, 0] }, giro: f, [cerca(f)]: [f * (80 + 18 * lin) + 4 * Math.sin(t * 9), -168 + 3 * Math.sin(t * 13)], [lejos(f)]: [f * 70, -160], piso: true, mira: [f * 0.6, 1], vivo: 0 };
  };

  E.cargar = (t, o) => {
    const f = o.f, cam = C.caminar(t, { ritmo: 1.3, amp: 16, dir: f });
    return { pose: { ...cam, bi: undefined, bd: undefined, tor: -f * 5, dy: cam.dy * 1.4 }, giro: f, [cerca(f)]: [f * 46, -176], [lejos(f)]: [f * 60, -170], pies: null, mira: [f, 0.1], vivo: 0 };
  };

  E.caminar = (t, o) => ({ pose: C.caminar(t, { dir: o.f, ...(o.paso || {}) }), giro: o.f, pies: null, vivo: 0, mira: [o.f, 0] });
  C.ESTADOS3 = E;

  const G = {};
  const bache = (u, d) => (u < 0 || u > d ? 0 : Math.sin(Math.PI * u / d));
  G.asentir = (u, o) => { const s = bache(u, 0.32) + 0.7 * bache(u - 0.32, 0.3); return { cabDy: 7 * s, cab: 7 * s * o.f * Math.abs(o.giro || 0) }; };
  G.negar = (u) => { const k = u < 0 || u > 1 ? 0 : 1 - u; return { cabDx: 8 * Math.sin(u * TAU * 2.6) * k }; };
  G.sobresalto = (u, o) => {
    if (u < 0 || u > 1.6) return {};
    const ant = bache(u, 0.1), k = u < 0.1 ? 0 : C.salida(cl((u - 0.1) / 0.24)) * Math.exp(-Math.max(0, u - 0.34) * 2.2);
    return { dy: 5 * ant, dx: -16 * o.f * k, hombros: -2 * ant + 13 * k, tor: -8 * o.f * k, cab: -7 * o.f * k, bi: [25 * k, 110 * k], bd: [25 * k, 110 * k] };
  };
  G.golpe = (u, o) => { if (u < 0 || u > 0.5) return {}; const k = u < 0.09 ? C.salida(u / 0.09) : 1 - C.suave((u - 0.09) / 0.41); return { dx: -14 * o.f * k, tor: -12 * o.f * k, cab: -18 * o.f * k }; };
  G.encogerse = (u) => { const k = u < 0 ? 0 : C.salida(u / 0.3); return { hombros: 10 * k, cabDy: 8 * k, dy: 8 * k }; };
  G.temblar = (u) => (u < 0 ? {} : { dx: 2.2 * C.ruido(u * 13, 3), hombros: 3 + 1.5 * C.ruido(u * 11, 7), cab: 1.2 * C.ruido(u * 9, 5) });
  C.GESTOS3 = G;

  C.vivo = (t, o = {}) => {
    const s = o.semilla || 0, k = o.k ?? 1, w = TAU * t, peso = Math.sin(w / 5.3 + s);
    return {
      dx: 4 * peso * k, tor: 1.1 * peso * k * (o.f || 1),
      cab: k * (1.5 * Math.sin(w * 0.21 + s) + 0.7 * Math.sin(w * 0.53 + 1.3 * s) + 0.25 * Math.sin(w * 1.31 + s)),
      cabDy: 0.9 * k * Math.sin(w * 0.37 + s),
      bi: [k * (2 * Math.sin(w * 0.41 + s) + 0.6 * Math.sin(w * 1.07 + s)), 1.6 * k * Math.sin(w * 0.29 + s)],
      bd: [k * (2 * Math.sin(w * 0.41 + 1.7 + s) + 0.6 * Math.sin(w * 1.07 + 0.8 + s)), 1.6 * k * Math.sin(w * 0.29 + 2.1 + s)]
    };
  };

  C.enfasis = (t, ini = -1e9, fin = 1e9, o = {}) => {
    if (t < ini || t > fin + 0.2) return {};
    const d = Math.max(0, C.rms(t) - C.rms(t - 0.12), 0.7 * (C.rms(t - 1 / C.FPS) - C.rms(t - 0.12 - 1 / C.FPS)));
    const e = Math.min(1, d * 3.2) * (o.k ?? 1);
    return { cabDy: 5 * e, cab: 4 * e * (o.f || 1) * Math.abs(o.giro || 0) };
  };

  const resolver = (nombre, t, o) => {
    if (typeof nombre === 'object') return nombre;
    const fn = E[nombre];
    if (!fn) throw new Error(`C.actuar: no existe el estado "${nombre}". Hay: ${Object.keys(E).join(', ')}. Si falta una acción, se agrega a mod/actuar.js y se prueba en escenas/demo_actuar.`);
    return fn(t, o);
  };

  const preparar = (est, o) => {
    const m = medidas(o.per), giro = est.giro ?? o.giro ?? 0, p = { ...BASE, ...(est.pose || {}) };
    for (const k of ['bi', 'bd']) if (!p[k]) p[k] = BASE[k];
    const r = { p, giro, manoCara: !!est.manoCara, mira: est.mira, cara: est.cara, pies: est.pies === undefined ? {} : est.pies, prop: est.prop, vivo: est.vivo ?? 1, eventos: est.eventos };
    for (const n of ['manoI', 'manoD']) r[n] = est[n] ? (est.piso ? [est[n][0] - p.dx, est[n][1] - p.dy] : est[n].slice()) : null;
    r.fk = n => manoFK(n === 'manoI' ? -1 : 1, p, giro, m.ancho);
    return r;
  };

  C.actuar = (t, claves, o = {}) => {
    const f = o.dir ?? 1, ob = o.objeto, m = medidas(o.per);
    const quien = o.id || (o.per ? (PREVIO.get(o.per)?.id || (PREVIO.set(o.per, { id: 'personaje ' + (++nId) }), PREVIO.get(o.per).id)) : 'personaje');
    AVISAR = o.revisar === false ? null : msg => C.AVISOS_ACTUAR.push({ t: Math.round(t * 1000) / 1000, quien, msg });
    if (!claves.length) throw new Error('C.actuar necesita al menos una clave');
    const K = claves.map(([tk, est, op = {}]) => ({ tk, est, en: op.en ?? 0.45, curva: CURVAS[op.curva || 'llega'] || CURVAS.llega }));
    let i = 0; while (i + 1 < K.length && t >= K[i + 1].tk - K[i + 1].en) i++;
    const enTransicion = i > 0 && t < K[i].tk, A = enTransicion ? K[i - 1] : K[i], B = enTransicion ? K[i] : null;
    const opts = k => ({ ...o, f, per: o.per, t0: k.tk - k.en });
    const apoyo = est => {
      if (!ob || est.prop || !(ob.agarres && ob.agarres.length > 1)) return est;
      const near = f > 0 ? 'manoI' : 'manoD', ia = ob.agarres.reduce((m2, q, k) => (Math.abs(q[1] + 180) < Math.abs(ob.agarres[m2][1] + 180) ? k : m2), 0);
      const p = { ...BASE, ...(est.pose || {}) }, gx = -f * 92 + ob.agarres[ia][0], gy = ob.agarres[ia][1];
      return { ...est, [near]: est.piso ? [gx, gy] : [gx - p.dx, gy - p.dy], prop: { mano: near, rot: 0, agarre: ia } };
    };
    const a = preparar(apoyo(resolver(A.est, t, opts(A))), o), b = B ? preparar(apoyo(resolver(B.est, t, opts(B))), o) : null;
    const u = B ? cl((t - (B.tk - B.en)) / B.en) : 1, ez = B ? B.curva : CURVAS.lineal;
    const mz = (va, vb, d) => (b ? lv(va, vb, mueve(u, d, ez)) : va);
    const pose = {};
    for (const k of Object.keys(BASE)) {
      const d = RETRASO[k];
      if (Array.isArray(BASE[k])) { const va = a.p[k], vb = b ? b.p[k] : va; pose[k] = [mz(va[0], vb[0], d[0]), mz(va[1], vb[1], d[1])]; if (va.length > 2 || vb.length > 2) pose[k].push(b && u > 0.5 ? vb[2] ?? 1 : va[2] ?? 1); }
      else pose[k] = mz(a.p[k], b ? b.p[k] : 0, d);
    }
    for (const k of ['sentado', 'suelo']) { const va = a.p[k], vb = b ? b.p[k] : va; if (va || vb) pose[k] = b ? (u < 0.5 ? va : vb) : va; }
    const giro = mz(a.giro, b ? b.giro : 0, RETRASO.giro);
    const out = { giro };
    const pendientes = [];
    for (const n of ['manoI', 'manoD']) {
      const va = a[n], vb = b ? b[n] : null;
      if (!va && !vb) continue;
      if (b && (!va || !vb)) pendientes.push([n, va, vb]); else out[n] = b ? lv(va, vb, mueve(u, RETRASO.mano, ez)) : va;
    }
    const mira = a.mira || b?.mira ? mz(a.mira || [0, 0], (b ? b.mira : null) || [0, 0], RETRASO.mira) : null;
    if (mira) out.mira = mira;
    if (a.cara || b?.cara) out.cara = b ? C.mezclarCara2(a.cara || 'neutral', b.cara || a.cara || 'neutral', mueve(u, RETRASO.cara, CURVAS.suave)) : a.cara;

    const viveK = (o.vivo === false ? 0 : 1) * mz(a.vivo, b ? b.vivo : 1, 0);
    let fin = pose;
    if (viveK > 0.01) fin = suma(fin, C.vivo(t, { k: viveK, f, semilla: o.semilla || 0 }));
    for (const [tg, nombre] of o.gestos || []) { const gfn = G[nombre]; if (!gfn) throw new Error(`gesto desconocido "${nombre}". Hay: ${Object.keys(G).join(', ')}`); fin = suma(fin, gfn(t - tg, { f, giro })); }
    if (o.habla) fin = suma(fin, C.enfasis(t, o.habla[0], o.habla[1], { f, giro }));

    const pa = a.pies, pb = b ? b.pies : pa;
    if (pa && (pb || !b)) {
      const pz = (n, lado) => { const sep = 18 * m.ancho * (1 - 0.3 * Math.abs(giro)), def = lado * (sep + 7), xa = pa[n] ?? def, xb = pb ? (pb[n] ?? def) : xa; return mz(xa, xb, RETRASO.pies); };
      fin = plantar(fin, { pi: pz('pi', -1), pd: pz('pd', 1) }, giro, m.ancho);
    } else if (pa || pb) {
      const conPies = plantar(fin, pa || pb, giro, m.ancho), w = pa ? 1 - mueve(u, 0, ez) : mueve(u, 0, ez);
      for (const n of ['pi', 'pd']) fin[n] = lv(fin[n], conPies[n], w);
    }
    for (const [n, va, vb] of pendientes) { const lado = n === 'manoI' ? -1 : 1, libre = manoFK(lado, fin, giro, m.ancho); out[n] = lv(va || libre, vb || libre, mueve(u, RETRASO.mano, ez)); }
    out.pose = fin;
    if (fin.dx !== pose.dx || fin.dy !== pose.dy) for (const n of ['manoI', 'manoD']) if (out[n]) { const st = (b && u > 0.5 ? b : a); if (st[n] && st.prop) out[n] = [out[n][0] - (fin.dx - pose.dx), out[n][1] - (fin.dy - pose.dy)]; }

    const ev = (b && u > 0.5 ? b : a).eventos; if (ev) out.eventos = ev;
    if (ob) {
      const lado = o.mano || ((a.prop || b?.prop)?.mano) || (f > 0 ? 'manoI' : 'manoD');
      const pr = { a: a.prop || {}, b: b ? (b.prop || {}) : null };
      const rot = mz(pr.a.rot ?? 0, pr.b ? (pr.b.rot ?? 0) : 0, RETRASO.rot);
      const extra = {}; for (const k of new Set([...Object.keys(pr.a.extra || {}), ...Object.keys(pr.b?.extra || {})])) extra[k] = mz(pr.a.extra?.[k] ?? 0, pr.b?.extra?.[k] ?? 0, 0.1);
      const fk = manoFK(lado === 'manoI' ? -1 : 1, fin, giro, m.ancho), mano = out[lado] || fk;
      const anc = (b && u > 0.5 ? pr.b : pr.a).cuerda || pr.a.cuerda || pr.b?.cuerda, tramo = !!anc || ob.tipo === 'cuerda';
      if (tramo) {
        const hs = [out.manoI || manoFK(-1, fin, giro, m.ancho), out.manoD || manoFK(1, fin, giro, m.ancho)].sort((p, q) => (q[0] - p[0]) * f), [de, at] = hs, piso = -fin.dy;
        const A0 = anc ? [anc[0] - fin.dx, anc[1] - fin.dy] : [de[0] + f * 260, piso + 4];
        extra.tramo = [A0, de, at, [at[0] - f * 40, at[1] + 50], [at[0] - f * 110, piso + 2], [at[0] - f * 240, piso + 6]];
      }
      const ag = (b && u > 0.5 ? pr.b : pr.a).agarre ?? 0, agA = pr.a.agarre ?? 0, agB = pr.b ? (pr.b.agarre ?? 0) : agA;
      const colocar = () => { if (agA === agB) return C.enMano(ob, agA, mano, rot); const p1 = C.enMano(ob, agA, mano, rot), p2 = C.enMano(ob, agB, mano, rot), w = mueve(u, RETRASO.rot, ez); return { x: lerp(p1.x, p2.x, w), y: lerp(p1.y, p2.y, w), rot }; };
      const dib = g2 => ob.dibujar(g2, { ...(tramo ? { x: 0, y: 0 } : colocar()), enMano: true, t, ...extra });
      const otraA = pr.a.otra != null ? 1 : 0, otraB = pr.b ? (pr.b.otra != null ? 1 : 0) : otraA, wO = mz(otraA, otraB, RETRASO.mano);
      if (!tramo && wO > 0.001) {
        const lejana = lado === 'manoI' ? 'manoD' : 'manoI', idx = (otraB && b ? pr.b.otra : pr.a.otra) ?? 1, pos = colocar(), r2 = rot * R, q = ob.agarres[idx] || ob.agarres[0];
        const sobreMango = [pos.x + q[0] * Math.cos(r2) - q[1] * Math.sin(r2), pos.y + q[0] * Math.sin(r2) + q[1] * Math.cos(r2)];
        const actual = out[lejana] || manoFK(lejana === 'manoI' ? -1 : 1, fin, giro, m.ancho);
        out[lejana] = lv(actual, sobreMango, wO);
      }
      if (o.fuera) { out.objeto = g2 => { MARCOS[o.fuera] = g2.getTransform(); }; out.dibujarFuera = g2 => C.enMarco(g2, o.fuera, dib); }
      else out.objeto = dib;
      if (AVISAR && !tramo && ob.agarres) {
        const pos = colocar(), r = rot * R, punto = q => [pos.x + q[0] * Math.cos(r) - q[1] * Math.sin(r), pos.y + q[0] * Math.sin(r) + q[1] * Math.cos(r)];
        const a0 = ob.agarres[0], pts = []; for (let k = 0; k <= 8; k++) pts.push(punto([a0[0] * (1 - k / 8), a0[1] * (1 - k / 8) - 20 * k / 8]));
        const cab = cabezaEn(fin, giro, m.R0), piso = -fin.dy;
        if (pts.some(q => Math.hypot(q[0] - cab[0], q[1] - cab[1]) < m.R0 * 0.8)) AVISAR(`${ob.tipo} tapa la cara`);
        if (!o.bajoPiso && pts.some(q => q[1] > piso + 14 + Math.max(pr.a.hunde || 0, pr.b?.hunde || 0))) AVISAR(`${ob.tipo} atraviesa el piso (si va dentro de un bote o de un hoyo, pasar bajoPiso: true)`);
      }
    }
    if (AVISAR) {
      for (const n of ['manoI', 'manoD']) if (out[n]) { const h = hombro(n === 'manoI' ? -1 : 1, fin, giro, m.ancho), d = Math.hypot(out[n][0] - h[0], out[n][1] - h[1]); const ld = n === 'manoI' ? -1 : 1, [codo] = C.ik2(h, out[n], 66, 58, (q, r2) => (q[1] + q[0] * ld * 0.4 > r2[1] + r2[0] * ld * 0.4 ? q : r2));
        if (d < 60 && codo[1] < h[1] + 38 && !a.manoCara && !b?.manoCara) AVISAR(`${n === 'manoI' ? 'mano izquierda' : 'mano derecha'} demasiado cerca del hombro (a ${Math.round(d)}) con el codo salido de lado o hacia arriba: se ve como un tubo`);
        if (d > 127) AVISAR(`${n === 'manoI' ? 'mano izquierda' : 'mano derecha'} no alcanza su objetivo (le faltan ${Math.round(d - 124)}): ${ob ? 'el objeto queda separado de la mano' : 'el brazo se estira de más'}`); }
      const prev = PREVIO.get(o.per || PREVIO), dt = prev ? t - prev.t : 0;
      if (prev && Math.abs(dt - 1 / C.FPS) < 1e-3) {
        let ang = 0, des = 0, man = 0;
        for (const k of ['bi', 'bd', 'pi', 'pd']) for (const j of [0, 1]) if (!(out[k] && false)) ang = Math.max(ang, Math.abs(fin[k][j] - prev.pose[k][j]));
        for (const k of ['tor', 'cab']) ang = Math.max(ang, Math.abs(fin[k] - prev.pose[k]));
        for (const k of ['dx', 'dy']) des = Math.max(des, Math.abs(fin[k] - prev.pose[k]));
        for (const n of ['manoI', 'manoD']) if (out[n] && prev[n]) man = Math.max(man, Math.hypot(out[n][0] - prev[n][0], out[n][1] - prev[n][1]));
        const usaIK = n => !!out[n];
        const angBrazos = ['bi', 'bd'].filter((k, i) => !usaIK(i ? 'manoD' : 'manoI'));
        let angV = 0; for (const k of [...angBrazos, 'pi', 'pd']) for (const j of [0, 1]) angV = Math.max(angV, Math.abs(fin[k][j] - prev.pose[k][j]));
        for (const k of ['tor', 'cab']) angV = Math.max(angV, Math.abs(fin[k] - prev.pose[k]));
        if (angV > 70 || des > 30 || man > 60) AVISAR(`salto brusco de un cuadro (ángulo ${Math.round(angV)}°, cuerpo ${Math.round(des)}, mano ${Math.round(man)}): falta transición o es un corte`);
        if ((prev.manoI == null) !== (out.manoI == null) || (prev.manoD == null) !== (out.manoD == null)) { const n = (prev.manoI == null) !== (out.manoI == null) ? 'manoI' : 'manoD', vieja = prev[n] || manoFK(n === 'manoI' ? -1 : 1, prev.pose, prev.giro, m.ancho), nueva = out[n] || manoFK(n === 'manoI' ? -1 : 1, fin, giro, m.ancho); if (Math.hypot(nueva[0] - vieja[0], nueva[1] - vieja[1]) > 60) AVISAR('la mano brinca al soltar o tomar un objetivo'); }
      }
      if (o.per) PREVIO.set(o.per, { ...(PREVIO.get(o.per) || {}), t, pose: fin, giro, manoI: out.manoI, manoD: out.manoD });
    }
    AVISAR = null;
    return out;
  };

  C.accion = (nombre, t, o = {}) => C.actuar(t, [[o.t0 ?? 0, nombre, { en: 0.001 }]], o);

  C.probarActuar = per => {
    const fallas = [];
    for (const n of Object.keys(E)) for (const f of [1, -1]) for (const t of [0.3, 1.7]) {
      try { const r = C.actuar(t, [[0, 'parado'], [1, n, { en: 0.8 }]], { per, dir: f }); if (/NaN|Infinity/.test(JSON.stringify([r.pose, r.manoI, r.manoD, r.giro]))) fallas.push(`${n} (dir ${f}, t ${t}): valores inválidos`); }
      catch (e) { fallas.push(`${n}: ${e.message}`); }
    }
    for (const n of Object.keys(G)) if (/NaN/.test(JSON.stringify(G[n](0.2, { f: 1, giro: 0 })))) fallas.push(`gesto ${n} da NaN`);
    if (fallas.length) throw new Error('actuar con fallas:\n' + fallas.join('\n'));
    return Object.keys(E).length;
  };
})();
