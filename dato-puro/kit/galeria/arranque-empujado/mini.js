const _origRender = window.renderAt;
window.renderAt = () => {
  _origRender(27.2);
  K.orbita([0, 0.85, 0], -0.26, 0.14, 9.2, cam);
  composer.render();
  OV.limpiar();
  K.vineta(OV, 0.55);
  OV.save();
  OV.fillStyle = 'rgba(10,15,25,0.72)';
  OV.beginPath(); OV.roundRect(70, 440, 940, 270, 26); OV.fill();
  OV.restore();
  K.txt(OV, '¿CÓMO PRENDE', K.W / 2, 555, 108, '#ffd23f', 1, 900, 'center', 'Inter, Arial', 18);
  K.txt(OV, 'EMPUJADO?', K.W / 2, 668, 120, '#ffffff', 1, 900, 'center', 'Inter, Arial', 18);
  OV.save();
  OV.fillStyle = 'rgba(10,15,25,0.85)'; OV.strokeStyle = '#38e8b0'; OV.lineWidth = 4;
  OV.beginPath(); OV.roundRect(110, 1345, 860, 92, 22); OV.fill(); OV.stroke();
  OV.restore();
  K.txt(OV, '8–16 KM/H  ·  2ª MARCHA  ·  CLUTCH', K.W / 2, 1407, 40, '#38e8b0', 1, 900, 'center', 'Inter, Arial', 8);
};
