window.renderAt = t => {
  const tt = 1.3; setMundo(false); cam.up.set(0, 1, 0); cam.fov = 34;
  const c = clipHook(tt), ps = ponerCoche(c.s, c.b, c.d, 0.035);
  const w = ruedaMundo(ps, 1), f = fw3(ps.h), rt = V(-Math.cos(ps.h), 0, Math.sin(ps.h));
  cam.position.copy(ps.p).addScaledVector(f, 11).addScaledVector(rt, 6.5).add(V(0, 3.2, 0)); cam.lookAt(ps.p.clone().add(V(0, 0.2, 0)).addScaledVector(f, 1.2));
  cam.updateProjectionMatrix(); sombraSigue(ps.p); efectos(clipHook, tt, -1.2, 1.4);
  ESC = { sec: 9, ps, c }; OV.limpiar(); composer.render();
  OV.save(); const gr = OV.createLinearGradient(0, 0, 0, 620); gr.addColorStop(0, 'rgba(20,14,10,0.8)'); gr.addColorStop(1, 'rgba(20,14,10,0)'); OV.fillStyle = gr; OV.fillRect(0, 0, K.W, 620); OV.restore();
  tx('¿Girar AL REVÉS', 540, 200, 100, '#ffffff', 1, 'center', 900); tx('para no derrapar?', 540, 320, 84, AM, 1, 'center', 900);
  flecha3(w.clone().add(V(0, 0.5, 0)), fw3(ps.yaw + c.d), 2.6, AM, 1, 16);
  pild('CONTRAVOLANTE', 540, 1560, 1, AM, '#16110c', 76);
};
