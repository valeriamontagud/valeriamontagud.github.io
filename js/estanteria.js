/* ============================================================
   ESTANTERÍA 3D · portfolio de Valeria Montagud
   Cada proyecto es una caja con dos texturas: el lomo (de frente)
   y la tapa (en el lateral). Al pasar el ratón el objeto sale de la
   balda y gira 90° para enseñar la tapa. Al pulsarlo se abre su página.
   Los datos de cada objeto están en datos/proyectos.json.
   ============================================================ */
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

/* ---------- AJUSTES (cámbialos aquí) ---------- */
const AJUSTES = {
  separacion: 0.42,        // espacio entre objetos
  velocidadGiro: 3.0,      // más alto = gira más rápido (3 ≈ 1 segundo)
  salidaAlPasar: 1.1,      // cuánto sale el objeto hacia delante al pasar el ratón
  salidaAlAbrir: 7.5,      // cuánto se acerca a la cámara al pulsarlo
  esperaAntesDeAbrir: 650, // ms entre el clic y que aparezca la página del proyecto
  movimientoCamara: 1.0,   // cuánto sigue la cámara al ratón (0 = quieta)
  // el fondo de la estantería es el mismo de la web: variable --papel de css/estilos.css
  colorFondo: getComputedStyle(document.documentElement).getPropertyValue('--papel').trim() || '#F8F4EA',
  colorBalda: '#3E2A1F',
};

const escena = document.getElementById('escena');
const info = document.getElementById('info');
// en pantallas táctiles no hay «pasar el ratón»: primer toque = ver la tapa, segundo toque = abrir
const TACTIL = matchMedia('(hover: none)').matches;
if (TACTIL) info.querySelector('.pista-texto').textContent = 'Toca un objeto para verlo y tócalo otra vez para abrirlo';
const TEXTO_INICIAL = info.innerHTML;
const sonar = (n) => { if (window.Sonido) window.Sonido[n](); };

/* ---------- renderizador, escena, cámara y luces ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
escena.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(AJUSTES.colorFondo);
const camera = new THREE.PerspectiveCamera(15, 1, 0.1, 100);

scene.add(new THREE.HemisphereLight('#ffffff', '#d8c6ae', 2.1));
const sol = new THREE.DirectionalLight('#fff3e2', 1.3);
sol.position.set(-3, 8, 12);
scene.add(sol);

const balda = new THREE.Mesh(
  new RoundedBoxGeometry(30, 0.34, 4.2, 3, 0.04),
  new THREE.MeshStandardMaterial({ color: AJUSTES.colorBalda, roughness: 0.8 })
);
balda.position.set(0, -0.19, -1.85);
scene.add(balda);

// sombra suave de contacto bajo cada objeto (un degradado dibujado en un canvas)
const texturaSombra = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 32, 4, 128, 32, 120);
  g.addColorStop(0, 'rgba(40,26,18,0.45)'); g.addColorStop(1, 'rgba(40,26,18,0)');
  x.scale(1, 0.5); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  return new THREE.CanvasTexture(c);
})();

const loader = new THREE.TextureLoader();
let hayQueDibujar = true;
function cargarTextura(ruta) {
  const t = loader.load(ruta, () => (hayQueDibujar = true));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/* ---------- crear cada objeto ---------- */
function crearObjeto(p) {
  const fondo = p.anchoTapa * p.fraccionTapa;   // profundidad de la caja
  const g = new THREE.Group();

  // cuerpo (caja con cantos redondeados)
  const cuerpo = new THREE.Mesh(
    new RoundedBoxGeometry(p.grosor, p.alto, fondo, 4, Math.min(0.05, p.grosor * 0.18)),
    new THREE.MeshStandardMaterial({ color: p.colorCanto, roughness: 0.75 })
  );
  cuerpo.position.set(0, p.alto / 2, -fondo / 2);   // el lomo queda a ras del borde delantero
  g.add(cuerpo);

  // lomo (cara frontal)
  const lomo = new THREE.Mesh(
    new THREE.PlaneGeometry(p.grosor, p.alto),
    new THREE.MeshStandardMaterial({ map: cargarTextura(p.lomo), roughness: 0.75, alphaTest: 0.5 })
  );
  lomo.position.set(0, p.alto / 2, 0.003);
  g.add(lomo);

  // tapa (cara lateral): invisible en reposo, aparece al girar
  const tapa = new THREE.Mesh(
    new THREE.PlaneGeometry(p.anchoTapa, p.alto),
    new THREE.MeshStandardMaterial({ map: cargarTextura(p.tapa), roughness: 0.6, transparent: true, opacity: 0, alphaTest: 0.02, depthWrite: false, side: THREE.DoubleSide })
  );
  tapa.rotation.y = Math.PI / 2;
  tapa.position.set(p.grosor / 2 + 0.003, p.alto / 2, -p.anchoTapa / 2);
  g.add(tapa);

  // sombra de contacto
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texturaSombra, transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.scale.set(p.grosor * 1.6 + 0.3, fondo * 1.15, 1);
  sombra.position.set(0, 0.004, -fondo / 2);
  g.add(sombra);

  // estado de la animación: valores actuales (x, z, giro) y objetivos (tx, tz, tgiro)
  g.userData = { p, tapa, fondo, x: 0, z: 0, giro: 0, tx: 0, tz: 0, tgiro: 0 };
  scene.add(g);
  return g;
}

/* ---------- colocación en la balda ---------- */
let objetos = [], activo = -1, bloqueado = false;

function colocar() {
  const anchos = objetos.map((g, i) => (i === activo ? g.userData.p.anchoTapa : g.userData.p.grosor));
  const total = anchos.reduce((a, b) => a + b, 0) + AJUSTES.separacion * (objetos.length - 1);
  let x = -total / 2;
  objetos.forEach((g, i) => {
    const u = g.userData;
    u.tx = x + anchos[i] / 2;
    u.tz = i === activo ? AJUSTES.salidaAlPasar : 0;
    u.tgiro = i === activo ? -Math.PI / 2 : 0;
    x += anchos[i] + AJUSTES.separacion;
  });
  hayQueDibujar = true;
}

/* ---------- ratón ---------- */
const rayo = new THREE.Raycaster(), raton = new THREE.Vector2(-9, -9);
let rx = 0.5, ry = 0.5;

// qué objeto hay bajo el ratón o el dedo (-1 si ninguno)
function objetoEn() {
  rayo.setFromCamera(raton, camera);
  const toque = rayo.intersectObjects(objetos, true)[0];
  if (!toque) return -1;
  let o = toque.object; while (o.parent && !objetos.includes(o)) o = o.parent;
  return objetos.indexOf(o);
}
let interactuado = false;   // en cuanto alguien toca la estantería, se para la animación de invitación
function elegir() {
  if (bloqueado) return;
  const i = objetoEn();
  if (i !== activo) {
    if (i >= 0) { sonar('toc'); interactuado = true; }
    activo = i; colocar();
    renderer.domElement.style.cursor = i >= 0 ? 'pointer' : 'default';
    if (i >= 0) {
      const p = objetos[i].userData.p;
      info.innerHTML = `<span class="num">Nº${p.id}</span><b>${p.titulo}</b>${p.descripcion.toUpperCase()}<span class="abrir">${TACTIL ? 'toca otra vez para abrirlo' : 'pulsa para abrirlo'} →</span>`;
      // reinicia la animación de entrada cada vez que cambia el objeto
      info.classList.remove('aparece'); void info.offsetWidth; info.classList.add('aparece');
    } else info.innerHTML = TEXTO_INICIAL;
  }
}

function posicionRaton(e) {
  const r = renderer.domElement.getBoundingClientRect();
  rx = (e.clientX - r.left) / r.width; ry = (e.clientY - r.top) / r.height;
  raton.set(rx * 2 - 1, -(ry * 2 - 1));
}
renderer.domElement.addEventListener('pointermove', (e) => { posicionRaton(e); if (e.pointerType === 'mouse') elegir(); hayQueDibujar = true; });
renderer.domElement.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; raton.set(-9, -9); elegir(); });
let ultimoPuntero = 'mouse';
renderer.domElement.addEventListener('pointerdown', (e) => {
  ultimoPuntero = e.pointerType; posicionRaton(e); interactuado = true;
  if (e.pointerType === 'mouse') { elegir(); return; }
  // táctil: si ya estaba sacado ese objeto, se abre; si no, se saca
  const i = objetoEn();
  if (i >= 0 && i === activo && !bloqueado) abrirProyecto(i); else elegir();
});
renderer.domElement.addEventListener('click', () => { if (ultimoPuntero === 'mouse' && activo >= 0 && !bloqueado) abrirProyecto(activo); });

/* ---------- abrir y cerrar la página de un proyecto ---------- */
const capa = document.getElementById('proyecto');
const marco = capa.querySelector('iframe');
const aviso = document.getElementById('aviso');

function abrirProyecto(i) {
  const p = objetos[i].userData.p;
  if (!p.pagina) {   // todavía sin página
    aviso.classList.add('visible'); clearTimeout(aviso._t);
    aviso._t = setTimeout(() => aviso.classList.remove('visible'), 1600);
    return;
  }
  activo = i; colocar();
  const u = objetos[i].userData;
  u.tz = AJUSTES.salidaAlAbrir; u.tx = p.anchoTapa / 2;   // sale hacia la cámara, centrado
  abrirPagina(p.pagina, AJUSTES.esperaAntesDeAbrir);       // espera a que el objeto se acerque
}

// abre cualquier página en la capa #proyecto (proyectos y «Sobre mí»):
// bloquea la estantería, carga el iframe y muestra la capa tras `espera` ms
function abrirPagina(url, espera = 0) {
  bloqueado = true;
  renderer.domElement.style.cursor = 'default';
  if (!marco.src.endsWith(url)) marco.src = url;
  sonar('abrir');
  // mientras hay una página abierta, la de fondo no hace scroll (solo una barra a la vez)
  setTimeout(() => { capa.classList.add('abierto'); capa.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('capa-abierta'); marco.focus(); }, espera);
}

// «SOBRE MÍ» de la cabecera: se abre en la misma capa, sin mover ningún objeto
// (sin JavaScript, el enlace lleva a sobre-mi.html como una página normal)
// «Sobre mí»: la foto y el enlace de la presentación (el índice de la cabecera solo baja a la sección)
['presentacion-foto', 'presentacion-sobre-mi'].forEach(id => document.getElementById(id)?.addEventListener('click', (e) => {
  e.preventDefault();
  if (!bloqueado) abrirPagina('sobre-mi.html');
}));

function cerrarProyecto() {
  capa.classList.remove('abierto'); capa.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('capa-abierta');
  sonar('cerrar');
  try { marco.contentWindow.document.querySelectorAll('video').forEach((v) => v.pause()); } catch (_) {}
  setTimeout(() => { bloqueado = false; activo = -1; colocar(); info.innerHTML = TEXTO_INICIAL; }, 250);
}
// la página del proyecto avisa con postMessage('volver') al pulsar «La colección» o Esc
addEventListener('message', (e) => { if (e.data === 'volver') cerrarProyecto(); });

/* ---------- tamaño y cámara ---------- */
let anchoMaximo = 10;
function distanciaCamara() {
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  return Math.max(22, (anchoMaximo / 2 + 0.9) / (t * camera.aspect));   // que siempre quepa entera
}
function ajustarTamano() {
  const w = escena.clientWidth, h = escena.clientHeight;
  renderer.setSize(w, h); camera.aspect = w / h;
  camera.fov = w / h < 1 ? 26 : 15;
  camera.updateProjectionMatrix(); hayQueDibujar = true;
}
addEventListener('resize', ajustarTamano);

/* ---------- animación ---------- */
let camX = 0, camY = 0, antes = performance.now();
function fotograma(ahora) {
  const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora;
  const k = 1 - Math.exp(-dt * AJUSTES.velocidadGiro);   // suavizado
  let seMueve = false;
  objetos.forEach((g) => {
    const u = g.userData;
    u.x += (u.tx - u.x) * k; u.z += (u.tz - u.z) * k; u.giro += (u.tgiro - u.giro) * k;
    const t = -u.giro / (Math.PI / 2);   // 0 = de lomo, 1 = de tapa
    g.position.set(u.x - t * u.p.anchoTapa / 2, 0, u.z + t * u.p.grosor / 2);
    g.rotation.y = u.giro;
    u.tapa.material.opacity = Math.min(1, Math.max(0, (t - 0.08) / 0.35));
    if (Math.abs(u.tx - u.x) + Math.abs(u.tz - u.z) + Math.abs(u.tgiro - u.giro) > 0.0005) seMueve = true;
  });
  const objX = (rx - 0.5) * AJUSTES.movimientoCamara, objY = (0.5 - ry) * 0.4 * AJUSTES.movimientoCamara;
  camX += (objX - camX) * k; camY += (objY - camY) * k;
  camera.position.set(camX, 2.4 + camY, distanciaCamara());
  camera.lookAt(camX * 0.8, 2.05, 0);
  if (seMueve || hayQueDibujar || Math.abs(objX - camX) > 0.001) { renderer.render(scene, camera); hayQueDibujar = false; }
  requestAnimationFrame(fotograma);
}

/* ---------- arranque: leer los proyectos y montar la estantería ---------- */
fetch('datos/proyectos.json')
  .then((r) => r.json())
  .then((proyectos) => {
    objetos = proyectos.map(crearObjeto);
    const reposo = proyectos.reduce((a, p) => a + p.grosor, 0) + AJUSTES.separacion * (proyectos.length - 1);
    anchoMaximo = reposo + Math.max(...proyectos.map((p) => p.anchoTapa - p.grosor));
    colocar();
    objetos.forEach((g) => { g.userData.x = g.userData.tx; });
    ajustarTamano();
    requestAnimationFrame(fotograma);
    invitar();
  })
  .catch(() => {
    info.textContent = 'NO SE PUDIERON CARGAR LOS PROYECTOS · ABRE LA WEB CON LIVE SERVER (VER LEEME.md)';
  });

/* ---------- invitación: mientras nadie haya tocado la estantería, los objetos asoman en ola ---------- */
function invitar() {
  const ola = () => {
    if (interactuado || bloqueado || activo >= 0) return;
    objetos.forEach((g, i) => setTimeout(() => {
      if (interactuado || activo >= 0) return;
      g.userData.tz = 0.55; hayQueDibujar = true;
      setTimeout(() => { if (activo !== i) { g.userData.tz = 0; hayQueDibujar = true; } }, 380);
    }, i * 110));
  };
  let reloj = null;
  new IntersectionObserver(([e]) => {
    clearInterval(reloj);
    if (e.isIntersecting && !interactuado) { setTimeout(ola, 1200); reloj = setInterval(ola, 5500); }
  }, { threshold: 0.5 }).observe(escena);
}

/* ---------- botón de sonido de la cabecera ---------- */
const botonSonido = document.getElementById('boton-sonido');
if (botonSonido && window.Sonido) {
  const pintar = () => { const off = window.Sonido.silenciado(); botonSonido.title = off ? 'Activar los sonidos' : 'Silenciar los sonidos'; botonSonido.classList.toggle('apagado', off); botonSonido.setAttribute('aria-pressed', String(!off)); };
  botonSonido.addEventListener('click', () => { window.Sonido.alternar(); pintar(); });
  pintar();
}
