window.renderAt = t => {
  OV.limpiar(); fondo(0);
  const tt = 21.5;
  figura({ x: 300, y: 1190, s: 0.78, t: tt, a: 1, vago: 1, venas: 1, poolK: 1, cer: 0.35, sangreArr: 0.4 });
  g.save(); const gr = g.createRadialGradient(540, 900, 380, 540, 900, 1150); gr.addColorStop(0, 'rgba(15,20,35,0)'); gr.addColorStop(1, 'rgba(15,20,35,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, K.W, K.H); g.restore();
  tx('¿Por qué te', 540, 210, 84, TINTA, 1, 'center', 900);
  tx('DESMAYAS', 540, 320, 118, ROJO, 1, 'center', 900);
  tx('al tatuarte?', 540, 420, 84, TINTA, 1, 'center', 900);
  pild('nervio vago', 790, 760, 1, AMA, TINTA, 48);
  pild('la sangre se queda abajo', 760, 1180, 1, ROJO, '#fff', 40);
  panelPresion(790, 960, 420, 230, 0.15, 1);
};
