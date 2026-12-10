window.renderAt = t => {
  cu.cuadro(0.3); g.limpiar(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cu.papel, 0, 0);
  mano('¿Por qué bajan', 540, 250, 118, TI, 1, { rot: -0.03 });
  mano('tus luces', 540, 380, 118, TI, 1, { rot: -0.03 });
  mano('al arrancar?', 540, 510, 118, RJ, 1, { rot: -0.03, res: CC.amarillo, resp: 1 });
  coche(455, 820, 1.08, 0.4, 1);
  mano('rrr-rrr-rrr', 300, 620, 72, TI, 1, { rot: -0.08 });
  medidor(540, 1180, 150, 0.9, 1, null);
  mano('¡cientos de amperes!', 540, 1290, 84, RJ, 1, { res: CC.rosa, resp: 1 });
};
