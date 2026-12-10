/* Módulo tren3d (Dato Puro): piezas 3D en corte abierto hacia +Z (engranes, llanta, carcasas en corte,
   bomba de aceite hidráulica) y capa 2D para HUD GIRA/QUIETO y recuadro final de advertencia legible en celular. */
(() => {
  const K = window.K, T = window.THREE, PI = Math.PI, TAU = PI * 2, cl = K.clamp;

  const engrane = (rExt, rInt, dientes, grosor, mat) => {
    const sh = new T.Shape(), paso = TAU / dientes;
    for (let i = 0; i < dientes; i++) {
      const a0 = i * paso, a1 = a0 + paso * 0.22, a2 = a0 + paso * 0.35, a3 = a0 + paso * 0.65, a4 = a0 + paso * 0.78;
      [[rInt, a0], [rInt, a1], [rExt, a2], [rExt, a3], [rInt, a4]].forEach(([r, a], k) => {
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        (i === 0 && k === 0) ? sh.moveTo(x, y) : sh.lineTo(x, y);
      });
    }
    sh.closePath();
    const hole = new T.Path(); hole.absarc(0, 0, Math.max(0.08, rInt * 0.3), 0, TAU, true); sh.holes.push(hole);
    const geo = new T.ExtrudeGeometry(sh, { depth: grosor, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2 });
    geo.center();
    const m = new T.Mesh(geo, mat); m.rotation.x = PI / 2;
    return m;
  };

  const llanta = mats => {
    const gr = new T.Group();
    const prof = [new T.Vector2(0.46, -0.26), new T.Vector2(0.78, -0.26), new T.Vector2(0.84, -0.18), new T.Vector2(0.84, 0.18), new T.Vector2(0.78, 0.26), new T.Vector2(0.46, 0.26)];
    const ll = new T.Mesh(new T.LatheGeometry(prof, 36), mats.hule); ll.rotation.z = PI / 2; gr.add(ll);
    const aro = new T.Mesh(new T.CylinderGeometry(0.49, 0.49, 0.44, 28), mats.aluminio); aro.rotation.z = PI / 2; gr.add(aro);
    const centro = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.48, 20), mats.aceroOsc); centro.rotation.z = PI / 2; gr.add(centro);
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5;
      const rayo = new T.Mesh(new T.BoxGeometry(0.47, 0.1, 0.44), mats.acero);
      rayo.position.set(0, Math.sin(a) * 0.24, Math.cos(a) * 0.24); rayo.rotation.x = -a; gr.add(rayo);
    }
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      const taco = new T.Mesh(new T.BoxGeometry(0.5, 0.04, 0.07), mats.aceroOsc);
      taco.position.set(0, Math.sin(a) * 0.84, Math.cos(a) * 0.84); taco.rotation.x = -a; gr.add(taco);
    }
    return gr;
  };

  // Ventana de corte orientada hacia la cámara (+Z): deja abierto ~130° al frente
  const carcasaCorte = (radio, alto, mat, o = {}) => {
    const gr = new T.Group(), segs = o.segs || 28, ini = o.ini ?? PI * 0.36, lar = o.largo ?? PI * 1.28;
    mat.side = T.DoubleSide;
    gr.add(new T.Mesh(new T.CylinderGeometry(radio, radio, alto, segs, 1, true, ini, lar), mat));
    if (o.tapas) {
      const tInf = new T.Mesh(new T.CylinderGeometry(radio, radio, 0.08, segs, 1, false, ini, lar), mat);
      tInf.position.y = -alto / 2; gr.add(tInf);
      const tSup = tInf.clone(); tSup.position.y = alto / 2; gr.add(tSup);
    }
    if (o.vidrio) {
      const v = new T.Mesh(new T.CylinderGeometry(radio - 0.01, radio - 0.01, alto - 0.02, segs, 1, true, -ini, TAU - lar), o.vidrio);
      gr.add(v);
    }
    return gr;
  };

  // Bomba de aceite hidráulica en corte con par de engranes y conductos laterales
  const bombaAceite = mats => {
    const gr = new T.Group();
    gr.add(carcasaCorte(0.72, 0.36, mats.carcasa));
    const eng1 = engrane(0.32, 0.25, 10, 0.22, mats.rojo); eng1.position.x = -0.22; gr.add(eng1);
    const eng2 = engrane(0.32, 0.25, 10, 0.22, mats.aceroOsc); eng2.position.x = 0.26; gr.add(eng2);
    const tubos = [];
    for (const sx of [-0.88, 0.88]) {
      const tubo = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 1.45, 16), mats.aceiteVacio);
      tubo.position.set(sx, -0.7, 0.25); gr.add(tubo); tubos.push(tubo);
    }
    return { gr, eng1, eng2, tubos };
  };

  // Etiqueta HUD GIRA / QUIETO proyectada desde 3D con zona segura
  const badgeEstado = (OV, mundoPos, nombre, gira, o = {}) => {
    const a = o.a ?? 1; if (a <= 0.02) return;
    const [px, py, vis] = K.proy(mundoPos); if (!vis) return;
    const tx = cl(px + (o.ox ?? 180), 170, K.W - 170), ty = cl(py + (o.oy ?? -10), o.yMin ?? 405, o.yMax ?? 1390);
    const col = gira ? '#38e8b0' : '#ff6262', est = gira ? 'GIRA' : 'QUIETO';
    OV.save(); OV.globalAlpha = cl(a);
    OV.strokeStyle = col; OV.lineWidth = 3;
    OV.beginPath(); OV.moveTo(px, py); OV.lineTo(tx, ty); OV.stroke();
    OV.fillStyle = col; OV.beginPath(); OV.arc(px, py, 7, 0, TAU); OV.fill();
    OV.font = '800 28px Inter, Arial';
    const bw = Math.max(OV.measureText(nombre).width, OV.measureText(est).width + 26) + 40, bh = 84;
    OV.fillStyle = 'rgba(10,15,25,0.88)'; OV.strokeStyle = col; OV.lineWidth = 2.5;
    OV.beginPath(); OV.roundRect(tx - bw / 2, ty - bh / 2, bw, bh, 16); OV.fill(); OV.stroke();
    OV.textAlign = 'center'; OV.fillStyle = '#f2f5fa'; OV.font = '800 26px Inter, Arial';
    OV.fillText(nombre, tx, ty - 8);
    OV.fillStyle = col; OV.font = '900 24px Inter, Arial';
    OV.fillText((gira ? '↻ ' : '■ ') + est, tx, ty + 24);
    OV.restore();
  };

  // Recuadro final de advertencia de alto contraste legible en celular
  const avisoFinal = (OV, lineas, a, o = {}) => {
    if (a <= 0.01) return;
    const x = o.x ?? 52, y = o.y ?? 470, w = o.w ?? 976, h = o.h ?? 810, acento = o.acento || '#ffb830';
    OV.save(); OV.globalAlpha = cl(a);
    OV.fillStyle = 'rgba(7,10,17,0.84)'; OV.fillRect(0, 0, K.W, K.H);
    OV.fillStyle = 'rgba(12,18,30,0.97)'; OV.strokeStyle = acento; OV.lineWidth = 5;
    OV.beginPath(); OV.roundRect(x, y, w, h, 28); OV.fill(); OV.stroke();
    OV.fillStyle = acento; OV.beginPath(); OV.roundRect(x, y, w, 24, [28, 28, 0, 0]); OV.fill();
    let cy = y + 110;
    for (const it of lineas) {
      const hL = K.parrafo(OV, it.txt, x + 54, cy, w - 108, it.fs || 42, it.col || '#f5f8fc', 1, 1.3, it.peso || 700, 'left', 'Inter, Arial, sans-serif');
      cy += hL + (it.gap ?? 36);
    }
    OV.restore();
  };

  K.tren3d = { engrane, llanta, carcasaCorte, bombaAceite, badgeEstado, avisoFinal };
})();
