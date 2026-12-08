// ============================================================
// ÍNDICE DE LA CABECERA y FINAL DE LA CINTA
// - Los enlaces del índice bajan a su sección (con scroll suave, por CSS)
//   y se marca en cuál estás. En móvil se abre con el botón «ÍNDICE».
// - «◀◀ REBOBINAR», al final de la web, vuelve arriba del todo.
// ============================================================
(() => {
  const indice = document.getElementById('indice');
  const boton = document.getElementById('indice-boton');
  const enlaces = [...indice.querySelectorAll('.indice-lista a')];
  const secciones = enlaces.map(a => document.querySelector(a.getAttribute('href')));

  // móvil: abrir y cerrar la lista
  boton.addEventListener('click', () => {
    const abierto = indice.classList.toggle('abierto');
    boton.setAttribute('aria-expanded', String(abierto));
  });
  enlaces.forEach(a => a.addEventListener('click', () => { indice.classList.remove('abierto'); boton.setAttribute('aria-expanded', 'false'); }));
  document.addEventListener('click', e => { if (!indice.contains(e.target)) indice.classList.remove('abierto'); });

  // marcar la sección en la que estás: la última cuyo principio ya ha pasado del 45 % de la pantalla
  function marcar() {
    let actual = -1;
    secciones.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.45) actual = i; });
    enlaces.forEach((a, i) => a.classList.toggle('actual', i === actual));
  }
  addEventListener('scroll', marcar, { passive: true });
  marcar();

  // rebobinar: la pantalla hace el efecto de rebobinado y la web vuelve arriba
  const rebobinar = document.getElementById('rebobinar');
  const estado = document.getElementById('osd-estado');
  const final = document.querySelector('.final');
  rebobinar?.addEventListener('click', () => {
    final.classList.add('rebobinando'); estado.textContent = '◀◀ REW';
    setTimeout(() => scrollTo({ top: 0, behavior: 'smooth' }), 450);
    setTimeout(() => { final.classList.remove('rebobinando'); estado.textContent = '■ STOP'; }, 2600);
  });
})();
