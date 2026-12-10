/* ciudad3d: mundo 3D low-poly para videos de coches (calle de bloques + coche con frenos que se calientan).
   Requiere __THREE__ y K.tres. Uso:
     const CI = K.ciudad3d({ semilla: 7 });                 calle, banquetas, edificios, árboles (eje -z = adelante)
     const CO = K.coche3d({ color: 0x2f7bff });              coche con pasos de rueda, cabina, faros, defensas, espejos
     en renderAt: CO.g.position.set(0.9, 0, -dist); CO.rodar(dist); CO.frenar(calor, pisado); CI.sol(CO.g.position)
   CO.ruedas[i].mundo() da el centro de cada rueda en el mundo (0 delantera derecha, 1 delantera izquierda, 2 y 3 traseras).
   Referencias:
   https://threejs.org/docs/#api/en/geometries/ExtrudeGeometry : carrocería y cabina desde un perfil lateral con los pasos de rueda recortados.
   https://threejs.org/docs/#api/en/geometries/LatheGeometry : llanta por revolución de su perfil (banda plana y hombros redondos).
   https://threejs.org/docs/#api/en/materials/MeshPhysicalMaterial : laca (clearcoat) de la pintura y emissiveMap para el disco al rojo.
   https://threejs.org/docs/#api/en/lights/shadows/DirectionalLightShadow : sombra del sol que sigue al coche. */
(() => {
  const T = window.THREE, PI = Math.PI, TAU = PI * 2;
  const mat = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o));
  const caja = (w, h, d, m, x, y, z, padre, r = 0) => { const g = r ? new T.RoundedBoxGeometry(w, h, d, 4, r) : new T.BoxGeometry(w, h, d); const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
  const lateral = (forma, ancho, m, padre, bisel = 0.08) => { const g = new T.ExtrudeGeometry(forma, { depth: ancho - bisel * 2, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 4, curveSegments: 24 }); g.translate(0, 0, -(ancho - bisel * 2) / 2); const o = new T.Mesh(g, m); o.rotation.y = -PI / 2; o.castShadow = o.receiveShadow = true; padre.add(o); return o; };

  K.ciudad3d = (o = {}) => {
    const S = K.scene, G = new T.Group(); S.add(G);
    let sem = o.semilla ?? 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    const largo = o.largo ?? 340, z0 = 40, zc = z0 - largo / 2;
    S.background = new T.Color(o.cielo ?? 0x9fd0f0); S.fog = new T.Fog(o.cielo ?? 0x9fd0f0, 60, 190);
    K.renderer.shadowMap.enabled = true; K.renderer.shadowMap.type = T.PCFSoftShadowMap;
    S.add(new T.HemisphereLight(0xcfe6ff, 0x6b5a48, 1.1));
    const sol = new T.DirectionalLight(0xfff1dc, 3.2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 80 }); S.add(sol, sol.target);
    caja(9, 0.1, largo, mat(0x2d3139, { roughness: 0.95 }), 0, -0.05, zc, G);
    for (let z = z0; z > z0 - largo; z -= 6) caja(0.18, 0.02, 2.8, mat(0xf2f2ea, { roughness: 0.6 }), 0, 0.01, z, G);
    [-1, 1].forEach(s => { caja(2.4, 0.22, largo, mat(0xc9c4ba), s * 5.7, 0.06, zc, G); caja(0.2, 0.25, largo, mat(0x9c978e), s * 4.55, 0.08, zc, G); caja(40, 0.1, largo, mat(0x7fae6a), s * 27, -0.06, zc, G); });
    const COLS = o.colores || [0xf2a65a, 0x6fb3d2, 0xe76f51, 0xf4d35e, 0x8ac926, 0xc77dff, 0x5fa8d3, 0xf28482, 0xb8c0c8];
    const ventana = mat(0x2a3d52, { roughness: 0.15, metalness: 0.3, emissive: 0x111a24 });
    [-1, 1].forEach(s => { for (let z = z0 - 10; z > z0 - largo + 10;) {
      const w = 6 + rnd() * 6, h = 5 + rnd() * 16, d = 7 + rnd() * 5, x = s * (8.5 + d / 2), c = COLS[Math.floor(rnd() * COLS.length)];
      const b = caja(d, h, w, mat(c, { roughness: 0.7 }), x, h / 2, z - w / 2, G);
      caja(d + 0.3, 0.35, w + 0.3, mat(new T.Color(c).multiplyScalar(0.8)), 0, h / 2 + 0.17, 0, b);
      for (let fy = 2; fy < h - 1; fy += 2.6) for (let fz = -w / 2 + 1.4; fz < w / 2 - 1; fz += 2.2) { const v = new T.Mesh(new T.BoxGeometry(0.05, 1.3, 1.1), ventana); v.position.set(-s * (d / 2 + 0.03), fy - h / 2, fz); b.add(v); }
      if (rnd() < 0.5) { const tr = new T.Group(); caja(0.25, 1.6, 0.25, mat(0x6b4a2f), 0, 0.8, 0, tr); const copa = new T.Mesh(new T.IcosahedronGeometry(1.1, 0), mat(0x4f9d4a, { flatShading: true })); copa.position.y = 2.3; copa.castShadow = true; tr.add(copa); tr.position.set(s * 6.2, 0.15, z - w - 0.5); G.add(tr); }
      z -= w + 1 + rnd() * 2; } });
    return { G, sol: p => { sol.position.set(p.x + 10, 16, p.z + 6); sol.target.position.copy(p); } };
  };

  const llantaTex = () => { const c = K.lienzo(2048, 128), g = c.getContext('2d'); g.fillStyle = '#121214'; g.fillRect(0, 0, 2048, 128); for (let i = 0; i < 96; i++) { g.fillStyle = '#060607'; g.fillRect(i * 2048 / 96, 44, 9, 40); } return K.texDe(c); };
  const discoTex = () => { const c = K.lienzo(512, 512), g = c.getContext('2d'), cg = g.createConicGradient(0, 256, 256); ['#9aa1ab', '#dfe3e9', '#7c838d', '#c9ced5', '#9aa1ab'].forEach((x, i, a) => cg.addColorStop(i / (a.length - 1), x)); g.fillStyle = cg; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 5; k++) for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + k * 0.1, r = 256 * (0.62 + k * 0.07); g.fillStyle = '#25282e'; g.beginPath(); g.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 6, 0, TAU); g.fill(); } return K.texDe(c); };
  const calorTex = () => { const c = K.lienzo(256, 256), g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 60, 128, 128, 128); r.addColorStop(0, '#000'); r.addColorStop(0.55, '#000'); r.addColorStop(0.8, '#ff5a14'); r.addColorStop(1, '#ffb040'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return K.texDe(c); };
  const placaTex = s => { const c = K.lienzo(256, 96), g = c.getContext('2d'); g.fillStyle = '#f4f4ef'; g.fillRect(0, 0, 256, 96); g.strokeStyle = '#2a3a6b'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 90); g.fillStyle = '#1b2440'; g.font = '800 52px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 52); return K.texDe(c); };

  K.coche3d = (o = {}) => {
    const g = new T.Group(); (o.padre || K.scene).add(g);
    const pintura = new T.MeshPhysicalMaterial({ color: o.color ?? 0x2f7bff, metalness: 0.3, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 });
    const negro = mat(0x1b1d22, { roughness: 0.6 }), cromo = mat(0xd0d5dc, { metalness: 1, roughness: 0.2 });
    const vidrio = new T.MeshPhysicalMaterial({ color: 0x1a2635, roughness: 0.05, metalness: 0.2, clearcoat: 1 });
    const P = new T.Shape(); P.moveTo(2.05, 0.38); P.lineTo(1.92, 0.38); P.absarc(1.35, 0.44, 0.57, 0, PI, false); P.lineTo(-0.78, 0.38); P.absarc(-1.35, 0.44, 0.57, 0, PI, false); P.lineTo(-2.05, 0.38);
    P.lineTo(-2.16, 0.62); P.quadraticCurveTo(-2.15, 0.86, -1.95, 0.9); P.lineTo(-0.95, 1.02); P.lineTo(1.75, 1.04); P.quadraticCurveTo(2.1, 1.02, 2.12, 0.78); P.closePath();
    lateral(P, 1.84, pintura, g);
    const C = new T.Shape(); C.moveTo(-0.92, 1.0); C.lineTo(-0.28, 1.58); C.quadraticCurveTo(-0.2, 1.62, 0, 1.63); C.lineTo(1.0, 1.62); C.quadraticCurveTo(1.12, 1.6, 1.18, 1.52); C.lineTo(1.62, 1.02); C.closePath();
    lateral(C, 1.62, vidrio, g, 0.06);
    const techo = new T.Shape(); techo.moveTo(-0.34, 1.56); techo.quadraticCurveTo(-0.2, 1.66, 0, 1.67); techo.lineTo(1.0, 1.66); techo.quadraticCurveTo(1.14, 1.64, 1.22, 1.54); techo.lineTo(1.18, 1.52); techo.quadraticCurveTo(1.1, 1.6, 1.0, 1.61); techo.lineTo(0, 1.62); techo.quadraticCurveTo(-0.2, 1.61, -0.3, 1.54); techo.closePath();
    lateral(techo, 1.66, pintura, g, 0.04);
    [-1, 1].forEach(s => {
      caja(0.05, 0.6, 0.09, pintura, s * 0.79, 1.31, 0.42, g, 0.02);
      caja(0.05, 0.86, 0.08, pintura, s * 0.8, 1.29, -0.6, g, 0.02).rotation.x = 0.83;
      caja(0.05, 0.66, 0.08, pintura, s * 0.8, 1.27, 1.4, g, 0.02).rotation.x = -0.72;
      caja(0.012, 0.6, 0.012, negro, s * 0.935, 0.72, 0.42, g); caja(0.012, 0.6, 0.012, negro, s * 0.935, 0.72, -0.7, g);
      caja(0.04, 0.05, 0.2, cromo, s * 0.95, 0.88, 0.25, g, 0.02); caja(0.04, 0.05, 0.2, cromo, s * 0.95, 0.88, -0.92, g, 0.02);
      const esp = new T.Group(); esp.position.set(s * 0.98, 1.05, -0.78); g.add(esp); caja(0.18, 0.04, 0.06, negro, -s * 0.07, 0, 0, esp); caja(0.08, 0.16, 0.22, pintura, s * 0.04, 0.02, 0, esp, 0.04);
      caja(0.06, 0.12, 1.4, negro, s * 0.93, 0.42, 0, g, 0.03);
    });
    caja(1.9, 0.24, 0.22, negro, 0, 0.5, -2.14, g, 0.08); caja(1.9, 0.24, 0.22, negro, 0, 0.5, 2.14, g, 0.08);
    caja(0.8, 0.18, 0.06, negro, 0, 0.74, -2.15, g, 0.03); for (let i = 0; i < 3; i++) caja(0.72, 0.015, 0.02, cromo, 0, 0.69 + i * 0.05, -2.19, g);
    const faroF = mat(0xffffff, { emissive: 0xfff4d0, emissiveIntensity: 1.2, roughness: 0.2 }), faroT = mat(0x7a0d0d, { emissive: 0xff2020, emissiveIntensity: 0.4, roughness: 0.3 });
    [-1, 1].forEach(s => { caja(0.42, 0.13, 0.08, faroF, s * 0.66, 0.78, -2.13, g, 0.04); caja(0.44, 0.13, 0.08, faroT, s * 0.6, 0.84, 2.12, g, 0.04); });
    const placa = new T.Mesh(new T.PlaneGeometry(0.46, 0.17), new T.MeshStandardMaterial({ map: placaTex(o.placa || 'DPR-100'), roughness: 0.5 })); placa.position.set(0, 0.5, 2.26); g.add(placa);
    [1.35, -1.35].forEach(zz => { const f = new T.Mesh(new T.CylinderGeometry(0.58, 0.58, 1.66, 32, 1, true, -PI / 2, PI), new T.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.9, side: T.DoubleSide })); f.rotation.z = PI / 2; f.position.set(0, 0.44, zz); g.add(f); });

    const perfil = [[0.98, -0.34], [1.18, -0.37], [1.36, -0.35], [1.43, -0.27], [1.45, -0.15], [1.45, 0.15], [1.43, 0.27], [1.36, 0.35], [1.18, 0.37], [0.98, 0.34]].map(([r, y]) => new T.Vector2(r, y));
    const mLl = mat(0xffffff, { map: llantaTex(), roughness: 0.82 }), mD = discoTex(), mC = calorTex();
    const discos = [], ruedas = [];
    [[1, -1.35], [-1, -1.35], [1, 1.35], [-1, 1.35]].forEach(([s, z], i) => {
      const r = new T.Group(); r.position.set(s * 0.8, 0.43, z); r.rotation.y = s * PI / 2; r.scale.setScalar(0.295); g.add(r);
      const ll = new T.Mesh(new T.LatheGeometry(perfil, 96), mLl); ll.rotation.x = PI / 2; ll.castShadow = true; r.add(ll);
      const rin = new T.Mesh(new T.TorusGeometry(0.97, 0.05, 12, 96), cromo); rin.position.z = 0.3; r.add(rin);
      const giro = new T.Group(); r.add(giro);
      const md = new T.MeshPhysicalMaterial({ map: mD, metalness: 0.85, roughness: 0.3, emissiveMap: mC, emissive: 0xffffff, emissiveIntensity: 0 }); discos.push(md);
      const d = new T.Mesh(new T.CylinderGeometry(0.82, 0.82, 0.12, 64), [mat(0x8a9099, { metalness: 0.9 }), md, md]); d.rotation.x = PI / 2; giro.add(d);
      const hub = new T.Mesh(new T.CylinderGeometry(0.34, 0.36, 0.3, 32), mat(0x3d4248, { metalness: 0.7, roughness: 0.4 })); hub.rotation.x = PI / 2; hub.position.z = 0.14; giro.add(hub);
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5, n = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.1, 6), cromo); n.rotation.x = PI / 2; n.position.set(Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0.32); giro.add(n);
        if (o.rayos !== false) { const ry = new T.Mesh(new T.BoxGeometry(0.62, 0.1, 0.06), cromo); ry.position.set(Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0.3); ry.rotation.z = a; giro.add(ry); } }
      const pz = new T.Mesh(new T.TorusGeometry(0.92, 0.17, 16, 32, 0.85), new T.MeshPhysicalMaterial({ color: o.pinza ?? 0xd42c1f, roughness: 0.35, clearcoat: 1 })); pz.scale.z = 2.2; pz.rotation.z = 0.26; r.add(pz);
      const fondo = new T.Mesh(new T.CircleGeometry(0.97, 48), mat(0x15171b)); fondo.position.z = -0.32; r.add(fondo);
      ruedas.push({ r, giro, s, mundo: () => r.getWorldPosition(new T.Vector3()) });
    });
    const brasa = new T.PointLight(0xff6a20, 0, 2.5, 2); brasa.position.set(1.25, 0.5, -1.35); g.add(brasa);
    const radio = 0.43;
    return {
      g, ruedas, faroT, faroF,
      rodar: d => ruedas.forEach(w => { w.giro.rotation.z = -d / radio * w.s; }),
      frenar: (calor, pisado) => { discos.forEach(m => { m.emissiveIntensity = (o.calor ?? 1.0) * calor; }); brasa.intensity = 0.6 * calor; faroT.emissiveIntensity = pisado ? 3.5 : 0.4; }
    };
  };
})();
