window.renderAt = t => {
  const tt = 2.0;
  ocultar(cR, cN, cM, cR2, cN2, cE1, cE2, cQ1, cQ2); chispas(V(0, -50, 0), tt, 0); humos.forEach(h => h.visible = false);
  MESA.updateMatrixWorld(true);
  cableEntre(cR, termMundo(BT, 0), termMundo(BC, 0), 1.2, 1, 0.3, 1, 0.4); cableEntre(cN, termMundo(BT, 1), termMundo(BC, 1), 1.0, 1, 0.6, 1, -0.4);
  camA(V(-4.0, 9.0, 14.0), V(0.1, 3.4, 0.2)); cam.updateProjectionMatrix();
  sol.position.set(-5, 18, 10); sol.target.position.set(1, 4, 0);
  OV.limpiar(); composer.render();
  tx('¿Batería de', 540, 230, 88, TIN, 1, 'center', 900);
  tx('TALADRO', 540, 350, 130, NAR, 1, 'center', 900);
  tx('para tu coche?', 540, 450, 80, TIN, 1, 'center', 900);
  pild('18 V vs 12 V', 540, 1320, 1, TIN, '#fff', 58);
};
