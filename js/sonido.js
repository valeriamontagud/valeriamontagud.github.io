// ============================================================
// SONIDOS · generados con Web Audio, sin archivos de audio.
//   Sonido.toc()    → dos golpecitos de madera, como libros que chocan (hover en la estantería)
//   Sonido.tic()    → toque muy suave al pasar por un botón
//   Sonido.clic()   → clic suave al pulsar
//   Sonido.abrir()  → roce de papel al abrir una página
//   Sonido.cerrar() → roce de papel al cerrar
// Se pueden silenciar con Sonido.alternar(); la preferencia se guarda en el navegador.
// Los navegadores no dejan sonar nada hasta el primer clic o toque en la página.
// ============================================================
(() => {
  let ctx = null, salida = null;
  const leerSilencio = () => { try { return localStorage.getItem('sonido') === 'off'; } catch (_) { return false; } };
  let silencio = leerSilencio();

  function preparar() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); salida = ctx.createGain(); salida.gain.value = 0.55; salida.connect(ctx.destination);
  }
  // el primer gesto de la persona desbloquea el audio
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, preparar, { passive: true }));

  const listo = () => ctx && ctx.state === 'running' && !silencio;

  let ruidoBuf = null;
  function ruido() {
    if (ruidoBuf) return ruidoBuf;
    ruidoBuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
    const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ruidoBuf;
  }
  // un golpe de madera: ruido filtrado muy corto + una nota grave que se apaga rápido
  function golpe(t, volumen, tono) {
    const n = ctx.createBufferSource(); n.buffer = ruido();
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100 * tono; bp.Q.value = 4;
    const gn = ctx.createGain(); gn.gain.setValueAtTime(volumen, t); gn.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    n.connect(bp).connect(gn).connect(salida); n.start(t); n.stop(t + 0.08);
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(230 * tono, t); o.frequency.exponentialRampToValueAtTime(120 * tono, t + 0.09);
    const go = ctx.createGain(); go.gain.setValueAtTime(volumen * 0.9, t); go.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    o.connect(go).connect(salida); o.start(t); o.stop(t + 0.12);
  }
  // roce de papel: ruido con un filtro que barre de grave a agudo (o al revés)
  function roce(subiendo) {
    const t = ctx.currentTime, n = ctx.createBufferSource(); n.buffer = ruido();
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(subiendo ? 500 : 2600, t); f.frequency.exponentialRampToValueAtTime(subiendo ? 2600 : 500, t + 0.35);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    n.connect(f).connect(g).connect(salida); n.start(t); n.stop(t + 0.42);
  }

  window.Sonido = {
    toc() { if (!listo()) return; const t = ctx.currentTime, tono = 0.85 + Math.random() * 0.3; golpe(t, 0.35, tono); golpe(t + 0.055 + Math.random() * 0.03, 0.18, tono * 1.12); },
    tic() { if (!listo()) return; golpe(ctx.currentTime, 0.08, 1.6); },
    clic() { if (!listo()) return; golpe(ctx.currentTime, 0.22, 1.35); },
    abrir() { if (!listo()) return; roce(true); },
    cerrar() { if (!listo()) return; roce(false); },
    silenciado: () => silencio,
    alternar() { silencio = !silencio; try { localStorage.setItem('sonido', silencio ? 'off' : 'on'); } catch (_) {} if (!silencio) { preparar(); setTimeout(() => window.Sonido.clic(), 30); } return silencio; },
  };
  // si se silencia en otra página (la estantería o un proyecto), esta se entera
  addEventListener('storage', e => { if (e.key === 'sonido') silencio = leerSilencio(); });

  // sonidos automáticos para botones y enlaces: toque suave al pasar y clic al pulsar
  const SELECTOR = 'button, a, [data-open], .prop, .ficha[data-nota], .minis button';
  let ultimo = null;
  addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest(SELECTOR);
    if (el && el !== ultimo && !el.disabled && !el.closest('[data-sin-sonido]')) window.Sonido.tic();
    ultimo = el;
  });
  addEventListener('click', e => { const el = e.target.closest(SELECTOR); if (el && !el.closest('[data-sin-sonido]')) window.Sonido.clic(); });
})();
