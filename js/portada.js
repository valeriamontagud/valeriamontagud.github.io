// ============================================================
// PORTADA · al bajar, «Portfolio» y el nombre se encogen y viajan
// a la cabecera: el nombre a la izquierda y «Portfolio» al centro.
// Va ligado al scroll: si subes, vuelven a su sitio.
// ============================================================
(() => {
  const cabecera = document.querySelector('.cabecera');
  const bajar = document.querySelector('.portada-bajar');
  // destino de cada uno en la cabecera: tamaño de letra (px), dónde queda y prisa
  // (prisa > 1 = llega antes; «Portfolio» sube primero para no cruzarse con el nombre)
  const viajeros = [
    { el: document.getElementById('titulo'), tam: 24, destino: 'centro', prisa: 1.7 },
    { el: document.getElementById('nombre'), tam: 24, destino: 'izquierda', prisa: 1 },
  ];
  const MARGEN = 32, ALTO_CABECERA = 64;
  let recorrido;

  function medir() {
    recorrido = innerHeight * 0.6;   // cuánto hay que bajar para que lleguen a la cabecera
    const estrecha = innerWidth < 700;   // móvil: no caben los dos en la cabecera
    for (const v of viajeros) {
      v.el.style.transform = 'none';
      v.ocultar = estrecha && v.destino === 'centro';   // «Portfolio» se desvanece al subir
      const tam = estrecha ? Math.min(v.tam, 19) : v.tam;
      const r = v.el.getBoundingClientRect();
      const hueco = document.querySelector(`.portada-hueco[data-para="${v.el.id}"]`);
      hueco.style.setProperty('--alto', r.height + 'px');
      const h = hueco.getBoundingClientRect();
      v.escala = tam / parseFloat(getComputedStyle(v.el).fontSize);
      v.inicio = { x: (innerWidth - r.width) / 2, y: h.top + scrollY };
      const ancho = r.width * v.escala, alto = r.height * v.escala;
      v.fin = { x: v.destino === 'centro' ? (innerWidth - ancho) / 2 : MARGEN, y: (ALTO_CABECERA - alto) / 2 };
    }
    colocar();
  }

  function colocar() {
    const p = Math.min(Math.max(scrollY / recorrido, 0), 1);
    const suave = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;   // suave al empezar y al acabar
    for (const v of viajeros) {
      const e = suave(Math.min(p * v.prisa, 1));
      const x = v.inicio.x + (v.fin.x - v.inicio.x) * e;
      const y = v.inicio.y + (v.fin.y - v.inicio.y) * e;
      const s = 1 + (v.escala - 1) * e;
      v.el.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
      v.el.style.opacity = v.ocultar ? 1 - e : '';
      v.el.style.pointerEvents = v.ocultar && e > 0.9 ? 'none' : '';
      v.el.classList.toggle('en-cabecera', p >= 1);
    }
    bajar.style.opacity = 1 - Math.min(p * 2, 1);
    cabecera.classList.toggle('fija', p >= 1);
  }

  // pulsar el nombre o «Portfolio» en la cabecera vuelve arriba
  for (const v of viajeros) v.el.addEventListener('click', () => { if (v.el.classList.contains('en-cabecera')) scrollTo({ top: 0, behavior: 'smooth' }); });
  addEventListener('scroll', colocar, { passive: true });
  addEventListener('resize', medir);
  document.fonts.ready.then(medir);   // medir cuando la tipografía ya ha cargado
  medir();
})();
