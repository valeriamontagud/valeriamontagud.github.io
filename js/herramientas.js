// ============================================================
// CAJA DE HERRAMIENTAS · los programas asoman de una caja abierta
// y, al bajar, salen y se ordenan por categorías. Va ligado al
// scroll: si subes, vuelven a la caja.
// Para añadir o quitar programas, cambia la lista de abajo.
// ============================================================
(() => {
  // categorías: título y color (de la paleta)
  const CATEGORIAS = {
    video:  { titulo: 'vídeo y audio',      color: 'var(--rosa)' },
    tres:   { titulo: '3D y juegos',        color: 'var(--mantequilla)' },
    diseno: { titulo: 'diseño y marketing', color: 'var(--azul)' },
    web:    { titulo: 'web y código',       color: 'var(--pistacho)' },
  };
  // programas: nombre, categoría, icono y, si quieres, una nota con dónde lo usaste (sale al pasar el ratón).
  // icono = nombre del archivo en media/herramientas/web/ (sin la extensión .webp).
  // Los originales están en media/herramientas/; los de web/ están recortados y sin fondo.
  const HERRAMIENTAS = [
    { nombre: 'Premiere Pro', cat: 'video', icono: 'premiere' },
    { nombre: 'CapCut', cat: 'video', icono: 'capcut', nota: 'Nº02 Navidad · Nº05 reels de la clínica · Nº06 vídeo de campaña' },
    { nombre: 'Audacity', cat: 'video', icono: 'audacity', nota: 'audio binaural de Nº02' },
    { nombre: 'Blender', cat: 'tres', icono: 'blender', nota: 'Nº01 corner 3D · Nº03 personaje · Nº04 tracking' },
    { nombre: 'Unity', cat: 'tres', icono: 'unity', nota: 'Nº09 · JATOPO' },
    { nombre: 'GIMP', cat: 'diseno', icono: 'gimp', nota: 'Nº03 · boceto, tinta y color' },
    { nombre: 'Figma', cat: 'diseno', icono: 'figma' },
    { nombre: 'Photoshop', cat: 'diseno', icono: 'photoshop', nota: 'Nº05 · contenido de la clínica' },
    { nombre: 'Canva', cat: 'diseno', icono: 'canva', nota: 'Nº05 · carruseles de la clínica' },
    { nombre: 'Google Analytics', cat: 'diseno', icono: 'google-analytics' },
    { nombre: 'WordPress', cat: 'web', icono: 'wordpress', nota: 'Nº06 · web de la ETSIT' },
    { nombre: 'HTML · CSS', cat: 'web', icono: 'html-css', nota: 'Nº06 · rediseño de la web y web de la campaña' },
    { nombre: 'JavaScript', cat: 'web', icono: 'javascript' },
    { nombre: 'PHP', cat: 'web', icono: 'php' },
    { nombre: 'Python', cat: 'web', icono: 'python' },
    { nombre: 'SQL', cat: 'web', icono: 'sql' },
    { nombre: 'Git · GitHub', cat: 'web', icono: 'git' },
  ];

  const seccion = document.getElementById('herramientas');
  const grid = document.getElementById('herr-grid');
  const caja = document.getElementById('caja');
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // el icono está en media/herramientas/web/<icono>.webp (recortado y con fondo transparente);
  // si no existe, la ficha enseña el nombre dentro del cuadrado
  function ponerIcono(ficha, h) {
    const img = new Image(); img.alt = ""; img.className = "ficha-icono"; img.draggable = false;
    img.onload = () => ficha.classList.add("con-icono");
    img.onerror = () => img.remove();
    img.src = `media/herramientas/web/${h.icono}.webp`;
    ficha.prepend(img);
  }

  // montar las columnas por categoría
  const fichas = [];
  for (const [clave, c] of Object.entries(CATEGORIAS)) {
    const col = document.createElement('div'); col.className = 'herr-cat';
    col.innerHTML = `<h3>${c.titulo}</h3><div class="herr-fichas"></div>`;
    for (const h of HERRAMIENTAS.filter((h) => h.cat === clave)) {
      const f = document.createElement('div');
      f.className = 'ficha'; f.style.setProperty('--c', c.color);
      f.innerHTML = `<span class="ficha-nombre">${h.nombre}</span>`;
      if (h.icono) ponerIcono(f, h);
      if (h.nota) { f.dataset.nota = h.nota; f.tabIndex = 0; }
      col.lastChild.appendChild(f); fichas.push({ el: f });
    }
    grid.appendChild(col);
  }

  // números «aleatorios» fijos, para que la caja quede siempre igual
  const azar = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

  // la caja empieza más arriba (entre el subtítulo y su sitio final) y va bajando mientras salen los iconos
  const subtitulo = seccion.querySelector('.subtitulo');
  const POSICION_INICIAL = 0;     // 0 = pegada al subtítulo, 1 = en su sitio final (abajo)
  let bajada = 0;                 // cuántos px baja la caja en total
  const partesCaja = [caja];   // la cesta entera baja mientras salen las fichas

  // calcula dónde está cada ficha dentro de la caja (asomando) respecto a su sitio final
  function medir() {
    for (const parte of partesCaja) parte.style.transform = 'none';
    const rc = caja.getBoundingClientRect();
    const tope = subtitulo.getBoundingClientRect().bottom + 24;
    bajada = Math.max(0, (rc.top - tope) * (1 - POSICION_INICIAL));
    fichas.forEach((f, i) => {
      f.el.style.transform = 'none';
      const r = f.el.getBoundingClientRect();
      // amontonadas dentro de la cesta (vista desde arriba)
      const x = rc.left + rc.width * (0.22 + 0.56 * azar(i, 1)) - r.width / 2;
      const y = rc.top + rc.height * (0.26 + 0.48 * azar(i, 2)) - r.height / 2;
      f.dx = x - r.left; f.dy = y - r.top; f.giro = (azar(i, 3) - 0.5) * 70;
      f.salida = 0.08 + (i / fichas.length) * 0.4 + azar(i, 4) * 0.08;            // salen escalonadas
    });
    colocar();
  }

  const suave = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);   // con un pequeño rebote al llegar
  function colocar() {
    const r = seccion.getBoundingClientRect();
    const p = sinMovimiento ? 1 : Math.min(Math.max(-r.top / (r.height - innerHeight), 0), 1);
    // la caja baja de forma suave durante la primera parte del recorrido
    const b = Math.min(p / 0.75, 1), eb = b < 0.5 ? 2 * b * b : 1 - Math.pow(-2 * b + 2, 2) / 2;
    const subida = bajada * (1 - eb);   // cuánto está la caja por encima de su sitio final ahora mismo
    // se mueven el fondo y el frente por separado: si se moviera la caja entera, los iconos no quedarían entre los dos
    for (const parte of partesCaja) parte.style.transform = `translateY(${-subida}px)`;
    for (const f of fichas) {
      // las fichas que aún no han salido bajan con la caja
      const t = Math.min(Math.max((p - f.salida) / 0.32, 0), 1), e = suave(t), q = 1 - e;
      f.el.style.transform = `translate(${f.dx * q}px, ${(f.dy - subida) * q}px) rotate(${f.giro * q}deg) scale(${1 - 0.04 * q})`;
    }
    seccion.classList.toggle('ordenadas', p > 0.85);
  }

  addEventListener('scroll', colocar, { passive: true });
  addEventListener('resize', medir);
  document.fonts.ready.then(medir);
  medir();
})();
