// ============================================================
// APARECER AL BAJAR · los títulos (y lo que los acompaña) suben y
// aparecen cuando llegan a la pantalla. Si vuelves a subir, se
// esconden otra vez para repetir la transición al bajar.
// Para añadir más elementos, ponlos en SELECTORES.
// Estilos: «aparecer al bajar» en css/estilos.css
// ============================================================
(() => {
  const SELECTORES = [
    '.presenta-foto', '.presenta-texto .subtitulo', '.presenta-tit', '.presenta-texto p', '.presenta-mas',
    'h2.titulo', 'h2.titulo + .subtitulo', '.herr-escena .subtitulo',
    '.final-gracias', '.final-contacto a',
  ];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  const elementos = [...new Set(SELECTORES.flatMap(s => [...document.querySelectorAll(s)]))];
  // los que van seguidos dentro del mismo bloque salen uno detrás de otro
  elementos.forEach(el => {
    const hermanos = elementos.filter(o => o.parentElement === el.parentElement);
    el.style.setProperty('--retraso', hermanos.indexOf(el) * 0.09 + 's');
    el.classList.add('al-bajar');
  });

  const obs = new IntersectionObserver(entradas => {
    for (const e of entradas) {
      if (e.isIntersecting) e.target.classList.add('visible');
      else if (e.boundingClientRect.top > 0) e.target.classList.remove('visible');   // solo si ha salido por abajo
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  elementos.forEach(el => obs.observe(el));
})();
