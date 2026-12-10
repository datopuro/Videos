(function () {
// Motor de gasolina de un cilindro en corte (4 tiempos) con moléculas de aire, gasolina y escape. Opcional: turbo.
// Uso: const M = K.motorCorte({ padre, semilla, turbo }); en renderAt: M.upd(theta, aire0a1, t, { afRunner, boost, giro, vel }).
// theta: ángulo del cigüeñal (0 = PMS al inicio de admisión, 4π = un ciclo). Devuelve { c, car (0..3 tiempo), top, power }.
// M.mundoP('admision'|'escape'|'inyector'|'bujia'|'comp'|'turb'|'turbB'|'tubo'|'cilindro') → punto en mundo para rótulos.
const T = window.THREE, K = window.K, PI = Math.PI, TAU = PI * 2;
const ss = (a, b, x) => { const u = K.clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
const V = (x, y, z) => new T.Vector3(x, y, z);
const MM = {
  metal: new T.MeshStandardMaterial({ color: 0xc8ced6, metalness: 0.9, roughness: 0.3 }),
  acero: new T.MeshStandardMaterial({ color: 0x8e969f, metalness: 0.85, roughness: 0.38 }),
  oscuro: new T.MeshStandardMaterial({ color: 0x4b525c, metalness: 0.7, roughness: 0.45 }),
  bloque: new T.MeshStandardMaterial({ color: 0x7f8894, metalness: 0.4, roughness: 0.62 }),
  corte: new T.MeshStandardMaterial({ color: 0xc9553a, metalness: 0.15, roughness: 0.7 }),
  camisa: new T.MeshStandardMaterial({ color: 0xa9b0b9, metalness: 0.8, roughness: 0.28, side: T.DoubleSide }),
  vAdm: new T.MeshStandardMaterial({ color: 0xb5c3d1, metalness: 0.9, roughness: 0.3 }),
  vEsc: new T.MeshStandardMaterial({ color: 0xb08c74, metalness: 0.85, roughness: 0.35 }),
  resorte: new T.MeshStandardMaterial({ color: 0x2f6fd6, metalness: 0.5, roughness: 0.4 }),
  porcelana: new T.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.35 }),
  negro: new T.MeshStandardMaterial({ color: 0x1d2128, metalness: 0.2, roughness: 0.6 }),
  conector: new T.MeshStandardMaterial({ color: 0x2f5fa0, roughness: 0.5 }),
  vidrioA: new T.MeshStandardMaterial({ color: 0x6fb8ff, roughness: 0.15, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }),
  vidrioE: new T.MeshStandardMaterial({ color: 0xff9a5a, roughness: 0.15, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }),
  vidrioG: new T.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.15, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }),
  aire: new T.MeshStandardMaterial({ color: 0x2e8bff, emissive: 0x1c5fd6, emissiveIntensity: 0.55, roughness: 0.35 }),
  gas: new T.MeshStandardMaterial({ color: 0xffa21c, emissive: 0xff7a00, emissiveIntensity: 0.7, roughness: 0.4 }),
  humo: new T.MeshStandardMaterial({ color: 0x80838b, roughness: 0.6 }),
};
const caja = (w, h, d, mat = MM.bloque, mc = MM.corte) => new T.Mesh(new T.BoxGeometry(w, h, d), [mat, mat, mat, mat, mc, mat]);
const cyl = (r, h, n = 32) => new T.CylinderGeometry(r, r, h, n).rotateX(PI / 2);
class Helice extends T.Curve { getPoint(t, o = new T.Vector3()) { const a = t * TAU * 6; return o.set(0.17 * Math.cos(a), t, 0.17 * Math.sin(a)); } }
const geoResorte = new T.TubeGeometry(new Helice(), 180, 0.03, 6, false);
const levaL = a => { a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) < PI / 4 ? 0.35 * Math.cos(2 * a) ** 2 : 0; };
const geoLeva = (() => { const sh = new T.Shape(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, r = 0.3 + levaL(a); i ? sh.lineTo(r * Math.cos(a), r * Math.sin(a)) : sh.moveTo(r * Math.cos(a), r * Math.sin(a)); } return new T.ExtrudeGeometry(sh, { depth: 0.34, bevelEnabled: false }).translate(0, 0, -0.17); })();
const geoMol = new T.IcosahedronGeometry(0.085, 1), geoGota = new T.IcosahedronGeometry(0.06, 1);
const fr1 = x => ((x % 1) + 1) % 1;
const flujoV = (th, a0) => { const k = Math.floor(th / (4 * PI)), c = th - k * 4 * PI, m = K.clamp(c - a0, 0, PI); return k * 0.35 * PI / 2 + 0.35 * (m / 2 - Math.sin(2 * m) / 4); };

function crearMotor(op = {}) {
  const g = new T.Group(); (op.padre || K.scene).add(g);
  const R = 0.8, L = 2.6, ROOF = 4.1, ANG = 0.18;
  const yPin = th => R * Math.cos(th) + Math.sqrt(L * L - (R * Math.sin(th)) ** 2);
  const add = (m, pos, padre = g) => { if (pos) m.position.set(...pos); padre.add(m); return m; };
  const M = (geo, mat, pos, padre) => add(new T.Mesh(geo, mat), pos, padre);
  M(new T.CylinderGeometry(1.0, 1.0, 2.8, 48, 1, true, PI / 2, PI), MM.camisa, [0, ROOF - 1.4, 0]);
  for (const s of [-1, 1]) { add(caja(0.7, 2.8, 1.4), [s * 1.35, 2.7, -0.7]); add(caja(0.5, 3.2, 1.4), [s * 1.6, -0.3, -0.7]); }
  add(caja(3.7, 6.2, 0.4, MM.bloque, MM.bloque), [0, 1.0, -1.2]);
  add(caja(3.7, 0.3, 1.4), [0, -2.05, -0.7]);
  add(caja(3.6, 0.9, 0.9), [0, ROOF + 0.45, -0.95]);
  add(caja(2.0, 0.14, 1.0), [0, ROOF + 0.07, -0.5]);
  add(caja(3.6, 2.1, 0.5), [0, ROOF + 1.95, -1.15]);
  const cig = add(new T.Group());
  M(cyl(0.34, 2.6), MM.acero, [0, 0, -0.4], cig);
  for (const z of [-0.32, 0.32]) { M(new T.BoxGeometry(0.62, 1.15, 0.2), MM.acero, [0, 0.28, z], cig); const cw = new T.CylinderGeometry(0.98, 0.98, 0.2, 32, 1, false, -PI / 2, PI).rotateX(PI / 2); M(cw, MM.acero, [0, 0, z], cig); }
  M(cyl(0.3, 0.46), MM.metal, [0, R, 0], cig);
  M(cyl(0.5, 0.18, 40), MM.oscuro, [0, 0, 0.95], cig);
  M(new T.BoxGeometry(0.12, 0.42, 0.05), MM.metal, [0, 0.26, 1.06], cig);
  const biela = add(new T.Group());
  M(cyl(0.44, 0.26), MM.acero, null, biela); M(new T.BoxGeometry(0.3, L - 0.6, 0.18), MM.acero, [0, L / 2, 0], biela); M(cyl(0.27, 0.24), MM.acero, [0, L, 0], biela);
  const piston = add(new T.Group());
  M(new T.CylinderGeometry(0.96, 0.96, 1.0, 48), MM.metal, null, piston);
  for (const y of [0.4, 0.3, 0.2]) M(new T.TorusGeometry(0.962, 0.022, 6, 48).rotateX(PI / 2), MM.oscuro, [0, y, 0], piston);
  const valv = s => {
    const u = V(s * Math.sin(ANG), Math.cos(ANG), 0), seat = V(s * 0.48, ROOF, 0), rz = -Math.atan2(u.x, u.y), mat = s < 0 ? MM.vAdm : MM.vEsc;
    const vg = add(new T.Group()); vg.rotation.z = rz;
    M(new T.CylinderGeometry(0.2, 0.38, 0.12, 32), mat, [0, 0.06, 0], vg); M(new T.CylinderGeometry(0.055, 0.055, 2.0, 12), mat, [0, 1.1, 0], vg);
    M(new T.CylinderGeometry(0.2, 0.15, 0.08, 24), MM.oscuro, [0, 1.78, 0], vg); M(new T.CylinderGeometry(0.23, 0.23, 0.2, 24), MM.metal, [0, 2.0, 0], vg);
    const sg = add(new T.Group(), seat.clone().addScaledVector(u, 0.92).toArray()); sg.rotation.z = rz; M(geoResorte, MM.resorte, null, sg);
    const cg = add(new T.Group(), seat.clone().addScaledVector(u, 2.4).toArray()); M(geoLeva, MM.acero, null, cg); M(cyl(0.12, 2.0), MM.acero, [0, 0, -0.5], cg);
    return { u, seat, vg, sg, cg, base: Math.atan2(-u.y, -u.x) };
  };
  const VA = valv(-1), VE = valv(1);
  const bj = add(new T.Group(), [0, ROOF, 0]);
  M(new T.CylinderGeometry(0.025, 0.025, 0.14, 8), MM.metal, [0, -0.03, 0], bj); M(new T.BoxGeometry(0.03, 0.14, 0.04), MM.metal, [0.11, -0.06, 0], bj); M(new T.BoxGeometry(0.12, 0.03, 0.04), MM.metal, [0.06, -0.125, 0], bj);
  M(new T.CylinderGeometry(0.13, 0.13, 0.5, 20), MM.acero, [0, 0.25, 0], bj); M(new T.CylinderGeometry(0.21, 0.21, 0.22, 6), MM.metal, [0, 0.61, 0], bj);
  M(new T.CylinderGeometry(0.11, 0.14, 0.85, 24), MM.porcelana, [0, 1.15, 0], bj); M(new T.CylinderGeometry(0.12, 0.12, 0.6, 16), MM.negro, [0, 1.85, 0], bj);
  const NZ = V(-1.32, 5.05, 0), VB = V(-0.62, 4.38, 0), dN = VB.clone().sub(NZ).normalize();
  const iny = add(new T.Group(), NZ.toArray()); iny.quaternion.setFromUnitVectors(V(0, 1, 0), dN.clone().negate());
  M(new T.CylinderGeometry(0.05, 0.035, 0.12, 12), MM.metal, [0, 0.06, 0], iny); M(new T.CylinderGeometry(0.11, 0.09, 0.6, 16), MM.negro, [0, 0.42, 0], iny); M(new T.BoxGeometry(0.22, 0.24, 0.26), MM.conector, [0, 0.8, 0], iny);
  const cAdm = new T.CatmullRomCurve3([V(-3.7, 5.0, 0), V(-2.6, 5.0, 0), V(-1.55, 4.88, 0), V(-0.9, 4.55, 0), V(-0.55, 4.24, 0)]);
  const cEsc = new T.CatmullRomCurve3(op.turbo ? [V(0.55, 4.24, 0), V(0.95, 4.55, 0), V(1.9, 4.82, 0), V(3.1, 4.95, 0), V(4.0, 5.3, 0), V(4.5, 5.7, 0)] : [V(0.55, 4.24, 0), V(0.9, 4.55, 0), V(1.55, 4.88, 0), V(2.6, 5.0, 0), V(3.7, 5.0, 0)]);
  M(new T.TubeGeometry(cAdm, 64, 0.32, 20, false), MM.vidrioA); M(new T.TubeGeometry(cEsc, 64, 0.32, 20, false), MM.vidrioE);
  const fuego = M(new T.CylinderGeometry(0.93, 0.93, 1, 40), new T.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
  const frente = M(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
  const chispa = M(new T.SphereGeometry(0.1, 12, 8), new T.MeshBasicMaterial({ color: 0xd8f0ff }), [0, ROOF - 0.115, 0]);
  const luz = new T.PointLight(0xff8a30, 0, 9, 1.5); g.add(luz);
  const IM = (geo, mat, cap) => { const m = new T.InstancedMesh(geo, mat, cap); m.frustumCulled = false; m.count = 0; g.add(m); return m; };
  const imA = IM(geoMol, MM.aire, 240), imG = IM(geoGota, MM.gas, 40), imH = IM(geoMol, MM.humo, 140);
  const _m = new T.Matrix4(), _p = V(0, 0, 0), _q = new T.Quaternion(), _s = V(1, 1, 1);
  const put = (im, x, y, z, s = 1) => { if (s <= 0.01 || im.count >= im.instanceMatrix.count) return; _p.set(x, y, z); _s.setScalar(s); _m.compose(_p, _q, _s); im.setMatrixAt(im.count++, _m); };
  const r = rng(op.semilla || 3);
  const CM = Array.from({ length: 60 }, () => { const a = PI + r() * PI; const rr = Math.sqrt(r()) * 0.82; return [rr * Math.cos(a), r(), rr * Math.sin(a), r() * TAU, r()]; });
  const CG = Array.from({ length: 14 }, () => { const a = PI + r() * PI; const rr = Math.sqrt(r()) * 0.75; return [rr * Math.cos(a), r(), rr * Math.sin(a), r() * TAU]; });
  const RA = Array.from({ length: 30 }, () => [r(), (r() - 0.5) * 0.34, (r() - 0.5) * 0.34, r() * TAU]);
  const RE = Array.from({ length: 30 }, () => [r(), (r() - 0.5) * 0.34, (r() - 0.5) * 0.34, r() * TAU]);
  const sVA = VA.seat.clone().add(V(-0.05, -0.1, -0.1)), sVE = VE.seat.clone().add(V(0.05, -0.1, -0.1));
  const T_ = {};
  if (op.turbo) {
    const rueda = (mat, x) => { const w = add(new T.Group(), [x, 6.4, 0]); M(new T.CylinderGeometry(0.1, 0.24, 0.42, 24).rotateZ(PI / 2), mat, null, w); for (let k = 0; k < 9; k++) { const b = M(new T.BoxGeometry(0.34, 0.36, 0.03), mat, null, w); const ph = k * TAU / 9; b.position.set(0, 0.32 * Math.cos(ph), 0.32 * Math.sin(ph)); b.rotation.set(ph, 0.5, 0); } return w; };
    T_.comp = rueda(MM.metal, 3.2); T_.turb = rueda(MM.vEsc, 4.6);
    M(new T.TorusGeometry(0.72, 0.3, 14, 48).rotateY(PI / 2), MM.vidrioG, [3.2, 6.4, 0]);
    M(new T.TorusGeometry(0.72, 0.3, 14, 48).rotateY(PI / 2), MM.vidrioE, [4.6, 6.4, 0]);
    M(new T.CylinderGeometry(0.3, 0.3, 0.7, 24).rotateZ(PI / 2), MM.acero, [3.9, 6.4, 0]);
    M(new T.CylinderGeometry(0.06, 0.06, 1.6, 12).rotateZ(PI / 2), MM.metal, [3.9, 6.4, 0]);
    T_.cIn = new T.CatmullRomCurve3([V(2.3, 8.9, 0), V(2.3, 7.7, 0), V(2.45, 6.8, 0), V(2.8, 6.4, 0)]);
    T_.cOut = new T.CatmullRomCurve3([V(3.2, 7.42, 0), V(3.2, 8.2, 0), V(2.5, 8.6, 0), V(0, 8.65, 0), V(-3.2, 8.6, 0), V(-4.1, 7.8, 0), V(-4.15, 5.9, 0), V(-3.7, 5.0, 0)]);
    T_.cDown = new T.CatmullRomCurve3([V(5.0, 6.4, 0), V(5.45, 6.35, 0), V(5.75, 5.6, 0), V(5.8, 3.0, 0)]);
    M(new T.TubeGeometry(T_.cIn, 32, 0.3, 16), MM.vidrioA); M(new T.TubeGeometry(T_.cOut, 120, 0.3, 16), MM.vidrioA); M(new T.TubeGeometry(T_.cDown, 40, 0.3, 16), MM.vidrioG);
    T_.R1 = Array.from({ length: 16 }, () => [r(), (r() - 0.5) * 0.3, (r() - 0.5) * 0.3]);
    T_.R2 = Array.from({ length: 80 }, () => [r(), (r() - 0.5) * 0.36, (r() - 0.5) * 0.36]);
    T_.R3 = Array.from({ length: 22 }, () => [r(), (r() - 0.5) * 0.3, (r() - 0.5) * 0.3]);
  }
  const pistonTop = th => yPin(th) + 0.5;
  const upd = (th, af, t, o = {}) => {
    const c = ((th % (4 * PI)) + 4 * PI) % (4 * PI), car = Math.floor(c / PI);
    cig.rotation.z = -th;
    const yp = yPin(th), top = yp + 0.5, gH = ROOF - top, cpx = R * Math.sin(th), cpy = R * Math.cos(th);
    piston.position.y = yp; biela.position.set(cpx, cpy, 0); biela.rotation.z = Math.atan2(cpx, yp - cpy);
    const lA = levaL(th / 2 - PI / 4), lE = levaL(th / 2 - 7 * PI / 4);
    for (const [Vv, l, f] of [[VA, lA, th / 2 - PI / 4], [VE, lE, th / 2 - 7 * PI / 4]]) { Vv.vg.position.copy(Vv.seat).addScaledVector(Vv.u, -l); Vv.sg.scale.y = 0.82 - l; Vv.cg.rotation.z = Vv.base + f; }
    // combustión
    const uF = (c - TAU) / (0.9 * PI), ch = c > TAU - 0.22 && c < TAU + 0.06;
    chispa.visible = ch; chispa.scale.setScalar(ch ? 0.8 + 0.6 * Math.abs(Math.sin(t * 90)) : 1);
    const fa = uF >= 0 && uF <= 1 ? (0.1 + 0.9 * af) * Math.pow(1 - uF, 1.3) : 0;
    fuego.material.opacity = 0.55 * fa; fuego.scale.y = gH; fuego.position.y = top + gH / 2;
    const uf = K.clamp(uF / 0.3); frente.material.opacity = uF >= 0 && uF <= 1 ? 0.7 * (0.3 + 0.7 * af) * (1 - uf) : 0; frente.scale.setScalar(0.15 + 0.8 * uf * Math.min(1, 0.5 + gH)); frente.scale.y *= Math.min(1, gH * 1.2); frente.position.set(0, ROOF - 0.2 - 0.2 * uf, -0.1);
    luz.intensity = 30 * fa; luz.position.set(0, top + gH / 2, 1.2);
    // moléculas
    imA.count = imG.count = imH.count = 0;
    const n = Math.round(60 * af), ng = Math.round(14 * af);
    const posC = (p, i, j) => [p[0] + 0.03 * Math.sin(t * 6 + p[3]), top + 0.06 + p[1] * Math.max(0.02, gH - 0.12) + 0.02 * Math.cos(t * 5 + p[3]), p[2]];
    for (let i = 0; i < n; i++) {
      const p = posC(CM[i]);
      if (car === 0) { const s = c / PI, e = 0.04 + 0.72 * i / n; if (s < e) continue; const u = K.ease((s - e) / 0.2); put(imA, K.lerp(sVA.x, p[0], u), K.lerp(sVA.y, p[1], u), K.lerp(sVA.z, p[2], u)); }
      else if (car === 1) put(imA, ...p);
      else if (car === 2) put(c < TAU + 0.05 ? imA : imH, ...p);
      else { const s = (c - 3 * PI) / PI, e = 0.04 + 0.72 * ((i * 37) % n) / n; if (s < e) put(imH, ...p); else { const u = (s - e) / 0.2; if (u < 1) { const k = K.ease(u); put(imH, K.lerp(p[0], sVE.x, k), K.lerp(p[1], sVE.y, k), K.lerp(p[2], sVE.z, k)); } } }
    }
    for (let i = 0; i < ng; i++) {
      const q = CG[i], p = [q[0] + 0.04 * Math.sin(t * 7 + q[3]), top + 0.08 + q[1] * Math.max(0.02, gH - 0.16), q[2]];
      if (car === 0) { const s = c / PI, e = 0.1 + 0.65 * i / ng; if (s < e) continue; const u = K.ease((s - e) / 0.2); put(imG, K.lerp(sVA.x, p[0], u), K.lerp(sVA.y, p[1], u), K.lerp(sVA.z, p[2], u)); }
      else if (car === 1 || (car === 2 && c < TAU + 0.05)) put(imG, ...p);
    }
    const afR = o.afRunner ?? af, fA = flujoV(th, 0) * 1.25, fE = flujoV(th, 3 * PI) * 1.25, q3 = V(0, 0, 0);
    const nr = Math.round(30 * afR);
    for (let j = 0; j < nr; j++) { const R0 = RA[j], s = fr1(R0[0] + fA); cAdm.getPointAt(s, q3); put(imA, q3.x, q3.y + R0[1], q3.z + R0[2], ss(0, 0.06, s) * ss(1, 0.94, s)); }
    if (car === 0) { const nn = Math.round(10 * af); for (let j = 0; j < nn; j++) { const s = (j / nn + c * 0.9) % 1, sp = 0.05 + s * 0.12; put(imG, K.lerp(NZ.x, VB.x, s) + Math.sin(j * 2.3) * sp, K.lerp(NZ.y, VB.y, s) + Math.cos(j * 1.7) * sp, Math.sin(j * 3.1) * sp, ss(0, 0.1, s) * ss(1, 0.85, s) * ss(0.05, 0.3, c) * ss(PI - 0.1, PI - 0.5, c)); } }
    const ne = Math.round(30 * Math.max(0.35, af));
    for (let j = 0; j < ne; j++) { const R0 = RE[j], s = fr1(R0[0] + fE); cEsc.getPointAt(s, q3); put(imH, q3.x, q3.y + R0[1], q3.z + R0[2], ss(0, 0.06, s) * ss(1, 0.94, s)); }
    if (op.turbo) {
      const sp = o.giro || 0, b = o.boost || 0;
      T_.comp.rotation.x = sp; T_.turb.rotation.x = sp;
      const v = (o.vel || 0);
      const n1 = Math.round(16 * 0.49); for (let j = 0; j < n1; j++) { const R0 = T_.R1[j], s = (R0[0] + v * 0.35) % 1; T_.cIn.getPointAt(s, q3); put(imA, q3.x + R0[1], q3.y, q3.z + R0[2], ss(0, 0.08, s) * ss(1, 0.9, s)); }
      const n2 = Math.round(80 * (0.3 + 0.7 * b)); for (let j = 0; j < n2; j++) { const R0 = T_.R2[j], s = (R0[0] + v * 0.12) % 1; T_.cOut.getPointAt(s, q3); put(imA, q3.x, q3.y + R0[1], q3.z + R0[2], ss(0, 0.03, s) * ss(1, 0.97, s)); }
      const n3 = Math.round(22 * Math.max(0.35, af)); for (let j = 0; j < n3; j++) { const R0 = T_.R3[j], s = (R0[0] + v * 0.3) % 1; T_.cDown.getPointAt(s, q3); put(imH, q3.x + R0[1], q3.y, q3.z + R0[2], ss(0, 0.08, s) * ss(1, 0.85, s)); }
    }
    for (const im of [imA, imG, imH]) im.instanceMatrix.needsUpdate = true;
    return { c, car, top, yp, power: uF >= 0 && uF <= 1 ? (1 - uF) : 0 };
  };
  const P = { admision: V(-2.7, 5.0, 0), escape: op.turbo ? V(3.4, 4.98, 0) : V(2.7, 5.0, 0), inyector: NZ.clone().addScaledVector(dN, -0.75), bujia: V(0, ROOF + 1.2, 0), comp: V(3.2, 7.1, 0), turb: V(4.6, 7.1, 0), turbB: V(4.6, 5.75, 0.2), tubo: V(-0.5, 8.65, 0), baja: V(5.8, 3.6, 0), entrada: V(2.3, 8.5, 0), cilindro: V(0, 3.0, 0.4) };
  const mundoP = k => g.localToWorld(P[k].clone());
  return { g, upd, mundoP, pistonTop, ROOF };
}
K.motorCorte = crearMotor;
K.motorLeva = levaL;
})();
