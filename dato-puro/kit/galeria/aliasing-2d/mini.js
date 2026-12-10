window.renderAt = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, K.W, K.H); fondo();
  const cx = 540, cy = 1010, R = 380;
  salpicadera(cx, cy, R); camino(cy + R - 2, 0.4); rin(cx, cy, R, 0.5);
  arco(cx, cy, R + 60, -0.15, -1.45, RJ, 1, 22);
  flecha(300, 1500, 780, 1500, CY, 1, 16);
  tx('el coche va hacia adelante', 540, 1580, 44, CY, 1, 'center', 800);
  tx('¿Por qué en video', 540, 230, 92, '#ffffff', 1);
  tx('las llantas giran', 540, 340, 92, '#ffffff', 1);
  pastilla('AL REVÉS?', 540, 480, 1, RJ, '#ffffff', 110);
};
