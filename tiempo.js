/* tiempo.js: cronómetro de estudio. Guarda en 'tiempoEstudio' */
(() => {
  if (document.getElementById('btnTiempo')) return;
  let sec = $('tiempo');
  if (!sec) {
    sec = Object.assign(document.createElement('section'), { id: 'tiempo', className: 'seccion' });
    document.querySelector('main.contenido').append(sec);
  }

  const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const D = leer('tiempoEstudio', null) || {
    materias: [{ id: 'calc', nombre: 'Cálculo', meta: 120 }, { id: 'ing', nombre: 'Inglés', meta: 60 }, { id: 'cur', nombre: 'Curso', meta: 60 }],
    log: {},      // { 'AAAA-MM-DD': { idMateria: segundos } }
    activa: null, // { id, desde } mientras está corriendo
    sel: 'calc'
  };
  const salvar = () => guardar('tiempoEstudio', D);
  const dia = (f = new Date()) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
  const materia = () => D.materias.find(m => m.id === D.sel) || D.materias[0];

  // Reparte un tramo de tiempo entre los días que toca (por si pasa la medianoche)
  function tramos(desde, hasta) {
    const t = [];
    while (desde < hasta) {
      const medianoche = new Date(desde).setHours(24, 0, 0, 0), fin = Math.min(hasta, medianoche);
      t.push([dia(new Date(desde)), (fin - desde) / 1000]);
      desde = fin;
    }
    return t;
  }
  const sumar = (f, id, seg) => {
    D.log[f] = D.log[f] || {};
    D.log[f][id] = Math.max(0, (D.log[f][id] || 0) + seg);
  };
  // Segundos de un día, contando lo que está corriendo ahora
  const segundos = (f, id) => (D.log[f]?.[id] || 0) +
    (D.activa?.id === id ? tramos(D.activa.desde, Date.now()).filter(x => x[0] === f).reduce((a, x) => a + x[1], 0) : 0);

  // El tiempo se calcula con la hora de inicio, así que sigue aunque cierres la página
  function cortar() {
    if (!D.activa) return;
    const ahora = Date.now();
    tramos(D.activa.desde, ahora).forEach(([f, s]) => sumar(f, D.activa.id, s));
    D.activa.desde = ahora;
  }

  // ---------- Sonido y aviso ----------
  let audio = null, notas = [], pantalla = null;
  function silenciar() {
    notas.forEach(o => { try { o.stop(); } catch {} });
    notas = [];
  }
  // La campanita se programa por adelantado para que suene aunque estés en otra pestaña
  function campana(enSegundos) {
    silenciar();
    if (!audio) return;
    [660, 880, 1046, 880, 1046].forEach((hz, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + enSegundos + i * 0.35;
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g).connect(audio.destination);
      o.start(t); o.stop(t + 1);
      notas.push(o);
    });
  }
  const falta = () => materia().meta * 60 - segundos(dia(), D.sel);
  function prepararAviso() {
    if (D.activa && falta() > 0) campana(falta()); else silenciar();
  }
  async function mantenerPantalla() {
    try {
      if (D.activa && !pantalla && document.visibilityState === 'visible') {
        pantalla = await navigator.wakeLock?.request('screen');
        pantalla?.addEventListener('release', () => { pantalla = null; });
      } else if (!D.activa && pantalla) await pantalla.release();
    } catch {}
  }
  function desbloquearAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!audio && AC) audio = new AC();
    audio?.resume();
  }

  // ---------- Pantalla ----------
  document.head.insertAdjacentHTML('beforeend', `<style>
#tiempo{--a:var(--acento,var(--turquesa,#9b7fd1));--p:var(--papel,#fff);--t:var(--tinta,#2d2438);color:var(--t)}
#tiempo button{font:600 13px Manrope,sans-serif;border:1px solid color-mix(in srgb,var(--a) 35%,transparent);border-radius:99px;padding:9px 15px;background:var(--p);color:var(--t);cursor:pointer}
.tm-cab{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
.tm-cab h1{margin:0;font:600 32px Fraunces,Georgia,serif}
.tm-fila{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0}
#tiempo .tm-fila button.on{background:var(--a);color:#fff;text-shadow:0 1px 2px #0008}
.tm-caja,.tm-card{background:color-mix(in srgb,var(--p) 75%,transparent);border:1px solid #fff8;border-radius:28px;padding:22px;box-shadow:0 14px 34px -20px #0007}
.tm-caja{max-width:560px;margin:0 auto;text-align:center}
.tm-aro{width:min(320px,76vw);aspect-ratio:1;margin:0 auto;border-radius:50%;display:grid;place-items:center;background:radial-gradient(closest-side,var(--p) 90%,transparent 91%),conic-gradient(var(--a) calc(var(--v,0)*1%),color-mix(in srgb,var(--t) 10%,transparent) 0)}
.tm-reloj{font:600 clamp(44px,13vw,66px) Fraunces,Georgia,serif;font-variant-numeric:tabular-nums}
.tm-aro small{display:block;font-size:13px;opacity:.75}
#tiempo #tmPlay{font-size:17px;padding:14px 40px;background:var(--t);color:var(--p)}
.tm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:18px}
.tm-card h3{margin:0 0 14px;font:600 18px Fraunces,Georgia,serif}
.tm-barras{display:flex;gap:8px;align-items:flex-end;height:140px;text-align:center;font-size:11px}
.tm-barras div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%;gap:4px}
.tm-barras i{display:block;min-height:3px;border-radius:8px 8px 3px 3px;background:var(--a)}
.tm-total{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid color-mix(in srgb,var(--t) 12%,transparent)}
#tmMini{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:18;border:0;border-radius:99px;padding:10px 18px;background:#2d2438;color:#fff;font:700 14px Manrope,sans-serif;box-shadow:0 8px 24px #0006;cursor:pointer;white-space:nowrap}
#tmMini[hidden]{display:none}
</style>`);

  sec.innerHTML = `
    <div class="tm-cab"><h1>Tiempo</h1><span id="tmHora"></span></div>
    <div class="tm-fila" id="tmMaterias"></div>
    <div class="tm-caja">
      <div class="tm-aro" id="tmAro"><div><small id="tmNombre"></small><div class="tm-reloj" id="tmReloj" role="timer"></div><small id="tmDetalle"></small></div></div>
      <div class="tm-fila"><button type="button" id="tmPlay"></button></div>
      <div class="tm-fila">
        <button type="button" data-aj="-15">−15 min</button><button type="button" data-aj="-5">−5 min</button><button type="button" data-aj="-1">−1 min</button><button type="button" data-aj="5">+5 min</button>
      </div>
      <div class="tm-fila">
        <button type="button" id="tmCorregir">Corregir</button><button type="button" id="tmCero">Reiniciar hoy</button>
        <button type="button" id="tmEditar">Editar materia</button><button type="button" id="tmBorrar">Borrar materia</button>
      </div>
    </div>
    <div class="tm-grid">
      <div class="tm-card"><h3>Últimos 7 días</h3><div class="tm-barras" id="tmBarras"></div></div>
      <div class="tm-card"><h3>Horas acumuladas</h3><div id="tmTotales"></div></div>
    </div>`;

  document.body.insertAdjacentHTML('beforeend', '<button type="button" id="tmMini" hidden></button>');

  const reloj = s => {
    s = Math.max(0, Math.round(s));
    return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':');
  };
  const horas = s => `${Math.floor(s / 3600)} h ${Math.floor(s / 60) % 60} min`;

  // Lo que cambia cada segundo
  function latido() {
    const m = materia(), hecho = segundos(dia(), m.id), meta = m.meta * 60, resta = meta - hecho, corre = D.activa?.id === m.id;
    $('tmHora').textContent = new Date().toLocaleString('es-CO', { weekday: 'long', hour: 'numeric', minute: '2-digit' });
    $('tmNombre').textContent = m.nombre;
    $('tmReloj').textContent = resta > 0 ? reloj(resta) : '+' + reloj(-resta);
    $('tmDetalle').textContent = resta > 0 ? `Llevas ${horas(hecho)} de ${horas(meta)}` : '¡Meta de hoy cumplida!';
    $('tmAro').style.setProperty('--v', Math.min(100, hecho / meta * 100));
    $('tmPlay').textContent = corre ? 'Pausar' : hecho > 0 ? 'Continuar' : 'Iniciar';

    const a = D.activa && D.materias.find(x => x.id === D.activa.id);
    const mini = $('tmMini');
    mini.hidden = !a || sec.classList.contains('activa');
    if (a) {
      const r = a.meta * 60 - segundos(dia(), a.id);
      mini.textContent = `⏱ ${a.nombre} ${r > 0 ? reloj(r) : '✓ cumplido'}`;
      if (r <= 0 && D.avisado !== `${dia()} ${a.id}`) {
        D.avisado = `${dia()} ${a.id}`;
        salvar();
        if (window.Notification?.permission === 'granted') {
          try { new Notification(`¡Completaste ${a.nombre}!`); } catch {}
        }
        navigator.vibrate?.([300, 150, 300]);
        pintar();
      }
    }
  }

  // Lo que cambia al tocar un botón
  function pintar() {
    const C = $('tmMaterias');
    C.innerHTML = '';
    D.materias.forEach(m => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = m.id === materia().id ? 'on' : '';
      b.textContent = `${D.activa?.id === m.id ? '▶ ' : ''}${m.nombre}${segundos(dia(), m.id) >= m.meta * 60 ? ' ✓' : ''}`;
      b.onclick = () => { D.sel = m.id; salvar(); prepararAviso(); pintar(); };
      C.append(b);
    });
    const mas = Object.assign(document.createElement('button'), { type: 'button', textContent: '+ Agregar' });
    mas.onclick = () => formulario();
    C.append(mas);

    const dias = [...Array(7)].map((_, i) => { const f = new Date(); f.setDate(f.getDate() - 6 + i); return f; });
    const porDia = dias.map(f => D.materias.reduce((a, m) => a + segundos(dia(f), m.id), 0));
    const tope = Math.max(3600, ...porDia);
    $('tmBarras').innerHTML = dias.map((f, i) => `<div><span>${porDia[i] >= 60 ? (porDia[i] / 3600).toFixed(1) + ' h' : ''}</span><i style="height:${porDia[i] / tope * 70}%"></i><span>${f.toLocaleDateString('es-CO', { weekday: 'short' })}</span></div>`).join('');

    const T = $('tmTotales');
    T.innerHTML = '';
    let suma = 0;
    const fila = (nombre, s) => {
      const d = document.createElement('div');
      d.className = 'tm-total';
      d.append(Object.assign(document.createElement('span'), { textContent: nombre }), Object.assign(document.createElement('b'), { textContent: horas(s) }));
      T.append(d);
    };
    const fechas = new Set([...Object.keys(D.log), dia()]);
    D.materias.forEach(m => {
      const s = [...fechas].reduce((a, f) => a + segundos(f, m.id), 0);
      suma += s;
      fila(m.nombre, s);
    });
    fila('Total', suma);
    latido();
  }

  function formulario(m) {
    const nombre = (prompt('¿Qué vas a estudiar?', m?.nombre || '') || '').trim();
    if (!nombre) return;
    const meta = Number(prompt('¿Cuántos minutos al día? (2 horas = 120)', m?.meta || 60));
    if (!(meta > 0)) return alert('Escribe un número de minutos mayor que cero.');
    if (m) Object.assign(m, { nombre, meta });
    else { const n = { id: nid(), nombre, meta }; D.materias.push(n); D.sel = n.id; }
    salvar(); prepararAviso(); pintar();
  }

  function cambiar(accion) {
    cortar(); accion(); salvar(); prepararAviso(); mantenerPantalla(); pintar();
  }
  $('tmPlay').onclick = () => {
    desbloquearAudio();
    if (window.Notification?.permission === 'default') Notification.requestPermission();
    const id = materia().id;
    // Solo corre una materia a la vez
    cambiar(() => { D.activa = D.activa?.id === id ? null : { id, desde: Date.now() }; });
  };
  sec.querySelectorAll('[data-aj]').forEach(b => {
    b.onclick = () => cambiar(() => sumar(dia(), materia().id, Number(b.dataset.aj) * 60));
  });
  const fijar = min => cambiar(() => { D.log[dia()] = D.log[dia()] || {}; D.log[dia()][materia().id] = min * 60; D.avisado = ''; });
  $('tmCorregir').onclick = () => {
    const v = prompt('¿Cuántos minutos llevas hoy en realidad?', Math.round(segundos(dia(), materia().id) / 60));
    if (v !== null && v.trim() !== '' && Number(v) >= 0) fijar(Number(v));
  };
  $('tmCero').onclick = () => { if (confirm('¿Reiniciar el tiempo de hoy de esta materia?')) fijar(0); };
  $('tmEditar').onclick = () => formulario(materia());
  $('tmBorrar').onclick = () => {
    const m = materia();
    if (D.materias.length < 2) return alert('Deja al menos una materia.');
    if (!confirm(`¿Borrar ${m.nombre}?`)) return;
    cambiar(() => {
      if (D.activa?.id === m.id) D.activa = null;
      D.materias = D.materias.filter(x => x !== m);
      D.sel = D.materias[0].id;
    });
  };

  // ---------- Menú ----------
  const btn = document.createElement('button');
  btn.id = 'btnTiempo';
  btn.dataset.id = 'tiempo';
  btn.innerHTML = `<span class="icono">${svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>')}</span><span class="texto">Tiempo</span><span class="punto"></span>`;
  btn.onclick = () => mostrar('tiempo');
  document.querySelector('.menu-pie').before(btn);
  $('tmMini').onclick = () => mostrar('tiempo');

  // Si la página se recargó con el tiempo corriendo, el primer toque vuelve a activar el sonido
  document.addEventListener('pointerdown', () => {
    if (D.activa && !audio) { desbloquearAudio(); prepararAviso(); mantenerPantalla(); }
  });
  document.addEventListener('visibilitychange', () => { mantenerPantalla(); latido(); });
  alMostrar.tiempo = pintar;
  setInterval(latido, 1000);
  pintar();
})();