window.renderAt = t => {
  const tt = 1.6; mundo(false); cam.up.set(0, 1, 0); cam.fov = 36; rayosX(1);
  const c = MA(tt), ps = pose(c); colocar(CO, ps, c);
  const f = fw3(ps.h), n = nIn(ps.h);
  cam.position.copy(ps.p).addScaledVector(f, 12).addScaledVector(n, -10.5).add(V(0, 2.0, 0)); cam.lookAt(ps.p.clone().add(V(0, 0.9, 0)).addScaledVector(f, -1.2));
  cam.updateProjectionMatrix(); focoSigue(ps.p); efectos(MA, tt, -3, 1.4);
  ESC = { sec: 9, ps, c, vista: 'mini' }; OV.limpiar(); composer.render();
  OV.save(); const gr = OV.createLinearGradient(0, 0, 0, 700); gr.addColorStop(0, 'rgba(7,9,21,0.85)'); gr.addColorStop(1, 'rgba(7,9,21,0)'); OV.fillStyle = gr; OV.fillRect(0, 0, K.W, 700); OV.restore();
  neon('La FÍSICA', 540, 230, 120, '#ffffff', 1);
  neon('del DRIFT', 540, 370, 120, '#ffffff', 1);
  balanza(540, 1560, 460, 0.05, 1);
  pild('no es caos', 540, 1760, 1, MG, '#fff', 56);
};
