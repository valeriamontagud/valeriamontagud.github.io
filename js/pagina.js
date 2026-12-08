// ============================================================
// COMÚN A LAS PÁGINAS DE PROYECTO (y «Sobre mí»)
// Pulsar el fondo crema que rodea la hoja vuelve a la estantería,
// igual que «← LA COLECCIÓN». No actúa si hay una hoja abierta encima.
// ============================================================
(() => {
  addEventListener('click', e => {
    const fondo = e.target === document.body || e.target === document.documentElement ||
                  e.target.classList.contains('mesa') || e.target.classList.contains('top') || e.target.classList.contains('arriba');
    if (!fondo || document.querySelector('.panel.open')) return;
    const volver = document.getElementById('volver');
    if (volver) volver.click();
  });
  // pista visual: sobre el fondo, el cursor indica que se puede salir
  const css = document.createElement('style');
  css.textContent = 'body{cursor:zoom-out}main,.panel,.top>*,.arriba>*{cursor:auto}';
  document.head.appendChild(css);
})();
