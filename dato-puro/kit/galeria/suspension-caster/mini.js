window.renderAt = t => {
  const tt = W('03', 'detrás') + 0.6;
  A.visible = false; B.visible = true; E.visible = false; F.visible = false; ejeLinea.visible = vert.visible = true;
  escB(tt); carrito.visible = ejeCarr.visible = false;
  cam.position.set(3.4, 0.55, 0.5); cam.lookAt(0, 0.62, -0.05);
  OV.limpiar(); composer.render();
  OV.save(); const gr = OV.createLinearGradient(0, 0, 0, 560); gr.addColorStop(0, 'rgba(233,228,219,0.97)'); gr.addColorStop(1, 'rgba(233,228,219,0)'); OV.fillStyle = gr; OV.fillRect(0, 0, K.W, 560); OV.restore();
  tx('¿Quién endereza', 540, 190, 104, TI, 1, 'center', 900);
  tx('tu volante?', 540, 310, 104, NA, 1, 'center', 900);
  volanteInset(830, 1450, 120, 0.9, 1);
  punto(G0, 22, AM, 1); punto(V(0, 0, 0), 22, NA, 1);

};
