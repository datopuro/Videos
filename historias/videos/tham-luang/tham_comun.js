const D = __DATA__; C.datos(D); const G0 = C.lienzo(); let g = G0;
C.probarVoz();
const W = C.W, HH = C.H, cl = C.clamp, su = C.suave, lerp = C.lerp, TAU = Math.PI * 2;
const cuando = (f, o) => C.cuando(f, o);
const sac = (t, t0, t1, amp) => { if (t < t0 || t > t1) return [0, 0]; const k = 1 - (t - t0) / (t1 - t0), n = Math.floor(t * 28); return [(C.hash(n * 3.1) - 0.5) * amp * k * 2, (C.hash(n * 7.7) - 0.5) * amp * k * 2]; };
const zoom = (cx, cy, z, fn) => { g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); fn(); g.restore(); };
const texto = (s, x, y, tam, color = '#fff', o = {}) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = o.a ?? 1; g.font = `${o.peso || 800} ${tam}px ${C.FUENTE}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; if (o.borde) { g.lineWidth = o.borde; g.strokeStyle = '#15131a'; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = color; g.fillText(s, x, y); g.restore(); };
const cartel = (s, a, o = {}) => {
  if (a <= 0.01) return;
  const tam = o.tam || 74, y = o.y ?? 380;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = cl(a); g.font = `800 ${tam}px ${C.FUENTE}`;
  const pal = s.split(' '), lines = []; let cur = '';
  for (const p of pal) { const tst = cur ? cur + ' ' + p : p; if (g.measureText(tst).width > W * 0.84 && cur) { lines.push(cur); cur = p; } else cur = tst; } lines.push(cur);
  const lh = tam * 1.16, h = lines.length * lh + tam * 0.5, wm = Math.max(...lines.map(l => g.measureText(l).width)) + tam * 0.9, sc = 0.92 + 0.08 * C.rebote(cl(a));
  g.translate(W / 2, y); g.scale(sc, sc); g.fillStyle = `rgba(12,13,18,${o.fondo ?? 0.74})`; g.beginPath(); g.roundRect(-wm / 2, -h / 2, wm, h, tam * 0.3); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.color || '#fff'; lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * lh)); g.restore();
};
const tag = (s, a, o = {}) => {
  if (a <= 0.01) return;
  const tam = o.tam || 36, y = o.y ?? 300;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = cl(a); g.font = `700 ${tam}px ${C.FUENTE}`; const w = g.measureText(s).width + tam * 1.2;
  g.fillStyle = o.fondo || 'rgba(255,255,255,0.88)'; g.beginPath(); g.roundRect(W / 2 - w / 2, y - tam * 0.85, w, tam * 1.7, tam * 0.85); g.fill();
  g.fillStyle = o.color || '#1d1b22'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, W / 2, y + 2); g.restore();
};
const aparece = (u, ini, fin, rampa = 0.3) => cl((u - ini) / rampa) * cl((fin - u) / rampa);
const fondoNegro = (c1 = '#0c0d14', c2 = '#1b1d2a') => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createLinearGradient(0, 0, 0, HH); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, HH); g.restore(); };
const bob = (t, k = 1, f = 1.3) => ({ y: Math.sin(t * f) * 6 * k, rot: Math.sin(t * f + 1) * 1.2 * k });
const luzFoco = (x, y, r = 520, fuerza = 1) => ({ x, y, r, fuerza, color: 'rgba(255,200,120,A)' });
const SENT = { sentado: true, pi: [10, 0], pd: [10, 0] };
const PT = '#c99a72', PT2 = '#b9875e', NEG = '#1f2128';
const rop = (a, ab, p = '#26252c') => ({ arriba: a, abajo: ab, pies: { color: p } });
const nino = (c, pelo = '#1d1a1c') => ({ cuerpo: { edad: 'nino', complexion: 'delgado' }, piel: PT, pelo: { estilo: 'corto', color: pelo }, ropa: rop({ tipo: 'playera', color: c }, { tipo: 'short', color: '#2e3440' }, '#e8e8ea') });
const traje = (piel, edad) => ({ cuerpo: edad ? { edad, complexion: 'delgado' } : { complexion: 'medio' }, piel, pelo: { estilo: 'calvo', color: '#111' }, ropa: rop({ tipo: 'sudadera', color: NEG }, { tipo: 'pants', color: NEG }, '#15161a') });
const H = C.historia({
  personajes: {
    entrenador: { cuerpo: { complexion: 'medio' }, piel: PT2, pelo: { estilo: 'corto', color: '#141214' }, ropa: rop({ tipo: 'playera', color: '#2f5f9a' }, { tipo: 'pantalon', color: '#2b2e38' }) },
    asistente: { cuerpo: { complexion: 'delgado' }, piel: PT, pelo: { estilo: 'corto', color: '#141214' }, ropa: rop({ tipo: 'playera', color: '#8d9198' }, { tipo: 'short', color: '#2e3440' }, '#e8e8ea') },
    chico1: nino('#4f6d8a'), chico2: nino('#7a5a4a'), chico3: nino('#5f7a5a'), chico4: nino('#8a6a3a'),
    buzo: traje('#b98a66'), medico: traje('#c99a72'), chico_buzo: traje(PT, 'nino'),
    saman_civil: { cuerpo: { complexion: 'medio' }, piel: PT2, pelo: { estilo: 'corto', color: '#141214' }, ropa: rop({ tipo: 'camisa', color: '#cfdcea' }, { tipo: 'pantalon', color: '#23252c' }) },
    fam1: { cuerpo: { complexion: 'medio' }, piel: PT2, pelo: { estilo: 'corto', color: '#141214' }, ropa: rop({ tipo: 'chamarra', color: '#e8c33a' }, { tipo: 'pantalon', color: '#2b2e38' }) },
    fam2: { cuerpo: { complexion: 'medio' }, piel: PT, pelo: { estilo: 'coleta', color: '#141214' }, ropa: rop({ tipo: 'chamarra', color: '#4f9a6a' }, { tipo: 'pantalon', color: '#3a3440' }) },
    fam3: { cuerpo: { complexion: 'robusto' }, piel: PT2, pelo: { estilo: 'corto', color: '#2a2224' }, ropa: rop({ tipo: 'chamarra', color: '#3f7ab8' }, { tipo: 'pantalon', color: '#2b2e38' }) },
    fam4: { cuerpo: { complexion: 'delgado' }, piel: PT, pelo: { estilo: 'largo', color: '#141214' }, ropa: rop({ tipo: 'chamarra', color: '#d8653a' }, { tipo: 'pantalon', color: '#2b2e38' }) },
    monje: { cuerpo: { edad: 'nino', complexion: 'delgado' }, piel: PT, pelo: { estilo: 'calvo', color: '#111' }, ropa: rop({ tipo: 'vestido', color: '#e0892a' }, { tipo: 'falda', color: '#e0892a' }, PT) },
    monje_ad: { cuerpo: { complexion: 'medio' }, piel: PT2, pelo: { estilo: 'calvo', color: '#111' }, ropa: rop({ tipo: 'vestido', color: '#d97f22' }, { tipo: 'falda', color: '#d97f22' }, PT2) },
    viuda: { cuerpo: { complexion: 'delgado' }, piel: PT, pelo: { estilo: 'largo', color: '#141214' }, ropa: rop({ tipo: 'saco', color: '#24232a' }, { tipo: 'falda', color: '#24232a' }) }
  },
  objetos: {
    celular: { tipo: 'celular' }, bici1: { tipo: 'bicicleta', color: '#3f6fb0' }, bici2: { tipo: 'bicicleta', color: '#b0453f' }, bici3: { tipo: 'bicicleta', color: '#3f9a6a' }, bici4: { tipo: 'bicicleta', color: '#d0a23a' },
    cerca: { tipo: 'cerca', largo: 1300 }, mochila1: { tipo: 'mochila', color: '#c05a3a' }, mochila2: { tipo: 'mochila', color: '#3a6a9a' }, botines: { tipo: 'botines' },
    tambor: { tipo: 'tambor' }, red: { tipo: 'red' }, linterna: { tipo: 'linterna' }, tanque: { tipo: 'tanque' }, tanque_ext: { tipo: 'tanque', color: '#e8c33a' }, tanque_saman: { tipo: 'tanque', franja: '#f08a24' },
    casco: { tipo: 'casco' }, cuerda: { tipo: 'cuerda_guia', largo: 1500 }, bomba: { tipo: 'bomba' }, perforadora: { tipo: 'perforadora' }, camilla: { tipo: 'camilla' }, pastel: { tipo: 'pastel' },
    foto: { tipo: 'foto' }, habito: { tipo: 'habito' }, huellas: { tipo: 'huellas' }, mesa: { tipo: 'mesa' }, tienda1: { tipo: 'tienda', color: '#3f7ab8' }, tienda2: { tipo: 'tienda', color: '#d0a23a' }, tienda3: { tipo: 'tienda', color: '#4f9a6a' },
    lampara: { tipo: 'lampara' }, ventana: { tipo: 'ventana' }
  }
});
const L = {
  casa: C.lugar('interior', { hora: 'tarde', pared: '#d8c6a8', ventanaX: 760 }), casaN: C.lugar('interior', { hora: 'noche', pared: '#b8a888' }),
  entT: C.lugar('cueva', { hora: 'tarde' }), entN: C.lugar('cueva', { hora: 'noche' }), entD: C.lugar('cueva', { hora: 'dia' }), entNub: C.lugar('cueva', { hora: 'nublado' }),
  camp: C.lugar('cueva', { hora: 'noche', boca: 0.5 }), tunel: C.lugar('cueva', { parte: 'tunel' }), bajo: C.lugar('cueva', { parte: 'tunel', bajo: true }),
  orilla: C.lugar('cueva', { parte: 'orilla' }), orillaAlta: C.lugar('cueva', { parte: 'orilla', piso: 880, aguaFrente: 800 }), orillaLej: C.lugar('cueva', { parte: 'orilla', aguaFrente: 620 }),
  ladera: C.lugar('ladera', { hora: 'nublado' }), aero: C.lugar('aeropuerto'), hosp: C.lugar('hospital', { vidrio: true }), hospA: C.lugar('hospital'), templo: C.lugar('templo')
};
const SIL = document.createElement('canvas'); SIL.width = W; SIL.height = HH; const GS = SIL.getContext('2d');
const silueta = (fn, col = '#0d0e14', borde = 0) => { const prev = g; GS.setTransform(1, 0, 0, 1, 0, 0); GS.globalCompositeOperation = 'source-over'; GS.clearRect(0, 0, W, HH); GS.setTransform(prev.getTransform()); g = GS; try { fn(); } finally { g = prev; } GS.setTransform(1, 0, 0, 1, 0, 0); GS.globalCompositeOperation = 'source-in'; GS.fillStyle = col; GS.fillRect(0, 0, W, HH); GS.globalCompositeOperation = 'source-over'; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (borde) { g.globalAlpha = borde; g.drawImage(SIL, -3, -3); } g.globalAlpha = 1; g.drawImage(SIL, 0, 0); g.restore(); };
const buzo = (id, tq, x, y, k, o = {}) => {
  const gi = o.giro ?? 0.3, t = o.t || 0;
  g.save(); g.translate(x, y); g.rotate((o.rot || 0) * Math.PI / 180);
  if (Math.abs(gi) > 0.2) H.obj(tq).dibujar(g, { x: -Math.sign(gi) * 50 * k, y: -120 * k, escala: k * 0.95 });
  else H.obj(tq).dibujar(g, { x: 0, y: -125 * k, escala: k * 0.9 });
  H.per(id).dibujar(g, { t, x: 0, y: 0, escala: k, giro: gi, pose: o.pose || {}, manoI: o.manoI, manoD: o.manoD, sombra: o.sombra ?? false, cara: 'neutral' });
  const cy = id === 'chico_buzo' ? -268 : -291;
  H.obj('casco').dibujar(g, { x: gi * 6 * k, y: cy * k, escala: k * (id === 'chico_buzo' ? 0.92 : 0.95), giro: gi, apagada: o.apagada });
  g.restore();
};
const nadar = (t, f = 3) => ({ pi: [Math.sin(t * f) * 14, 0], pd: [-Math.sin(t * f) * 14, 0] });
const linternaDe = (x, y, k, rot, gi = 1) => { const a = rot * Math.PI / 180, hx = gi * 30 * k, hy = -291 * k - 70 * k; return { x: x + hx * Math.cos(a) - hy * Math.sin(a), y: y + hx * Math.sin(a) + hy * Math.cos(a) }; };
const gotasLente = (t, k) => { if (k <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 26; i++) { const s = C.hash(i * 3.7), x = C.hash(i * 1.9) * W, y = (C.hash(i * 5.3) * HH + t * (20 + s * 60)) % HH, r = 10 + s * 26, a = cl(k * 1.6 - C.hash(i * 7.7)); if (a <= 0) continue; g.globalAlpha = a * 0.5; const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.6, 'rgba(200,220,235,0.25)'); gr.addColorStop(1, 'rgba(120,140,160,0.5)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 0.8, r, 0, 0, TAU); g.fill(); } g.restore(); };
const contador = (n, a, y = 520, etiqueta = '') => { if (a <= 0.01) return; texto(String(n), W / 2, y, 210, '#ffd54a', { a, borde: 14, peso: 900 }); if (etiqueta) texto(etiqueta, W / 2, y + 140, 44, '#f4efe2', { a, borde: 8, peso: 800 }); };
const FIJO = 'Historia real · reconstrucción animada';
