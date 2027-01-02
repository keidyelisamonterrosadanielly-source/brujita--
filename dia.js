/* dia.js — Pantalla del día.
   Uso: <section id="dia" class="seccion activa"></section><script src="dia.js"></script> */
(() => {
const CLAVES = { calendario:'calendario', racha:'racha', lectura:'ultimaLectura' };
const LINKS = { notas:'#notas', calendario:'#calendario', convocatorias:'#convocatorias' };
const NOMBRE = 'keidy';

const PALETAS = ['#222222','#3b9fd8','#9b7fd1','#ee8bb0','#555555','#f5d442',
  '#f4a287','#f5bd55','#6fc48a','#62bcd8','#a98fe0','#f09cc0',
  '#dd8f7b','#f0a030','#5cb574','#3cb3bd','#5b8def','#d9689c',
  '#a8175b','#b3261e','#2e7d32','#00796b','#1c5fb0','#6b3fa0'];
const PALABRAS = ['Serendipity','Resilience','Bloom','Wander','Luminous','Courage','Gentle','Thrive','Stillness','Spark'];

const leer = (k, def) => { try { const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch { return def; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const lista = k => { const v = leer(k, []); return Array.isArray(v) ? v : []; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

let fecha = new Date();
let tema = leer('dia-tema', { modo:'auto', color:'#ee8bb0' });
let panel = null;
let pickerAbierto = false;
let raiz;
let apuntes = null;

const refrescar = async () => {
  if (typeof bdGet === 'function') apuntes = await bdGet('notasU', null);
  pintar();
};

const modoReal = () => {
  if (tema.modo !== 'auto') return tema.modo;
  const h = new Date().getHours();
  return h >= 6 && h < 15 ? 'claro' : h >= 15 && h < 19 ? 'calido' : 'oscuro';
};

const trazo = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONOS = {
  claro: trazo('<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5m-3-2 3-3 3 3M4 13l2 1M20 13l-2 1"/>'),
  calido: trazo('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'),
  oscuro: trazo('<path d="M20 14.5A8.5 8.5 0 0 1 9.500 4a8.500 8.5 0 1 0 10.500 10.500Z"/>'),
  lapiz: trazo('<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>')
};

function paisaje(noche) {
  const pino = (x,y,s) => `<path class="pino" transform="translate(${x} ${y}) scale(${s})" d="M0-42 12-20H5L17-4H3V6h-6V-4h-14L-5-20h-7Z"/>`;
  const nube = (x,y,s) => `<path class="nube" transform="translate(${x} ${y}) scale(${s})" d="M0 0a22 22 0 0 1 35-18 30 30 0 0 1 55 4 18 18 0 0 1 20 14Z"/>`;
  const astro = noche
    ? '<path fill="#fdf3c4" d="M880 50a34 34 0 1 0 34 52 40 40 0 0 1-34-52Z"/>' +
      Array.from({length:40},(_,i)=>`<circle cx="${(i*137)%1200}" cy="${(i*71)%180+10}" r="${i%3?1.2:2}" fill="#fff"/>`).join('')
    : '<circle cx="890" cy="95" r="62" fill="#fff3c9" opacity=".35"/><circle cx="890" cy="95" r="34" fill="#fff0b8"/>';
  return `<svg class="paisaje" viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" style="stop-color:var(--c1)"/><stop offset="1" style="stop-color:var(--c2)"/></linearGradient></defs>
  <rect width="1200" height="440" fill="url(#cielo)"/>${astro}
  ${nube(150,110,1)}${nube(760,160,.8)}${nube(1040,70,.7)}
  <path class="m1" d="M0 300 140 170 260 270 380 160 520 300 800 180 940 290 1070 150 1200 250V440H0Z"/>
  <path class="m2" d="M270 370 470 180 510 215 610 75 720 230 770 190 960 370Z"/>
  <path class="nieve" d="M610 75 563 141 590 130 606 152 627 132 658 142ZM470 180 438 210 468 202 490 215 506 212Z"/>
  <path class="m3" d="M0 370 130 240 300 370ZM850 370 1060 220 1200 340V370Z"/>
  <path class="suelo" d="M0 345Q250 310 520 360T1200 335V440H0Z"/>
  <path id="sendero" d="M400 390C520 410 720 380 700 340S520 310 560 270s150-30 110-70-90-25-70-60 30-35 10-65"/>
  <g transform="translate(610 75)"><path d="M0 0v-38" class="asta"/><path class="bandera" d="M0-38 24-30 0-22Z"/></g>
  <g transform="translate(850 355)"><path fill="#a9505f" d="M0 0h70v42H0z"/><path fill="#5d3045" d="M-9 3 35-32 79 3Z"/><path fill="${noche?'#ffd66b':'#fbe9cf'}" d="M12 12h16v16H12zM44 14h15v28H44z"/></g>
  ${[[60,400,1.4],[105,385,1],[210,395,1.1],[960,385,1.2],[1000,400,1.6],[1120,390,1.1],[800,392,.8]].map(p=>pino(...p)).join('')}
  <g id="caminante"><g transform="translate(0 -6) scale(1.25)">
    <ellipse cy="9" rx="15" ry="3" fill="#000" opacity=".18"/>
    <path d="M14-19 17 8" stroke="#6b4a3a" stroke-width="2" stroke-linecap="round"/>
    <path d="M-3-10-6 5M3-10 6 5" stroke="#3b2b40" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M-8 7h5M5 7h5" stroke="#5a3b2e" stroke-width="4" stroke-linecap="round"/>
    <rect x="-15" y="-29" width="10" height="18" rx="5" fill="#7a5060"/>
    <path d="M-8-23q0-8 8-8t8 8L9-9q-9 4-18 0Z" fill="var(--acento)"/>
    <path d="M-6-29-4-14" stroke="#5d3045" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path d="M4-26 9-17 15-17" stroke="var(--acento)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="15" cy="-17" r="2.3" fill="#e8b08c"/>
    <circle cx="1" cy="-39" r="8" fill="#eeb996"/>
    <path d="M-7-38q-1-11 9-10 8 1 7 9-6 0-9-5-1 5-7 6Z" fill="#4a2c26"/>
    <circle cx="-8" cy="-43" r="4" fill="#4a2c26"/>
    <circle cx="5" cy="-38" r="1.1" fill="#3b2b40"/>
  </g></g>
  </svg>`;
}

const dias = f => Math.round((new Date(f+'T00:00') - new Date(iso(new Date())+'T00:00')) / 864e5);
const plazo = f => { if (!f) return 'Sin fecha'; const n = dias(f);
  return n < 0 ? `Venció hace ${-n} d` : n === 0 ? 'Vence hoy' : n === 1 ? 'Vence mañana' : `Faltan ${n} días`; };
const porFecha = campo => (a,b) => (a[campo]||'9999').localeCompare(b[campo]||'9999');

function tarjeta(titulo, link, texto, filas, vacio, clase='') {
  return `<section class="card ${clase}"><header><h2>${titulo}</h2><a href="${link}">${texto}</a></header>
    ${filas.length ? `<ul>${filas.join('')}</ul>` : `<p class="vacio">${vacio}</p>`}</section>`;
}
const fila = (titulo, detalle, f) => `<li class="${f && dias(f) <= 2 ? 'urgente' : ''}"><span>${esc(titulo)}</span><small>${esc(detalle)}</small></li>`;

function aplicarTema() {
  const real = modoReal();
  document.documentElement.dataset.tema = real;
  document.documentElement.style.setProperty('--acento', tema.color);
  document.body.dataset.modo = real;
  document.body.style.setProperty('--cielo', tema.color);
  document.body.style.setProperty('--turquesa', tema.color);
  document.body.style.setProperty('--azul', tema.color);
  document.body.style.setProperty('--celeste', `color-mix(in srgb, ${tema.color} 28%, #ffffff)`);
  // El color del lápiz manda en todos los paneles, sin importar lo que pongan otros archivos
  const c = tema.color;
  let global = document.getElementById('color-global');
  if (!global) {
    global = document.createElement('style');
    global.id = 'color-global';
    document.head.append(global);
  }
  global.textContent = `
html:root, html:root body{
  --acento:${c} !important;
  --turquesa:${c} !important;
  --azul:${c} !important;
  --cielo:${c} !important;
  --tema:${c} !important;
  --celeste:color-mix(in srgb, ${c} 28%, #ffffff) !important;
}
html:root body :is(#control, .ct-modal){
  --ct-fuerte:${c} !important;
  --ct-pastel:color-mix(in srgb, ${c} 30%, #ffffff) !important;
  --ct-borde:color-mix(in srgb, ${c} 25%, #ffffff) !important;
}
html:root body .menu button.activo{
  background:color-mix(in srgb, ${c} 70%, #1d1826) !important;
  color:#fff !important;
}`;
}

// Convocatorias: se leen de la nube, donde las guarda la app
function convocatorias() {
  const cache = window.nube?.cache || {};
  const claves = Object.keys(cache).filter(k => /convoc/i.test(k));
  const datos = claves.length ? claves.map(k => cache[k]) : [leer('convocatoriasData', {})];
  const salida = [];
  const buscar = v => {
    if (!v || typeof v !== 'object') return;
    if (!Array.isArray(v) && 'nombre' in v && ('estado' in v || 'fin' in v || 'limite' in v)) return salida.push(v);
    Object.values(v).forEach(buscar);
  };
  datos.forEach(buscar);
  return salida;
}

// Las mismas tareas que muestra el Calendario (variable de app.js)
function datosCalendario() {
  return (typeof tareas === 'object' && tareas) || window.nube?.cache?.tareas || {};
}

function filaConv(c) {
  const href = !c.url ? '' : /^https?:\/\//i.test(c.url) ? c.url : 'https://' + c.url;
  return `<li class="${c.fechaVence && dias(c.fechaVence) <= 2 ? 'urgente' : ''}">
    <span>${esc(c.titulo)}</span>
    <span><em>${esc(c.estado)}</em><small>${plazo(c.fechaVence)}</small></span>
    ${href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" title="${esc(href)}">${esc(c.url.replace(/^https?:\/\/(www\.)?/i, ''))}</a>` : '<small>Sin enlace</small>'}</li>`;
}

function pintar() {
  const hoy = iso(fecha), modo = modoReal(), h = new Date().getHours();
  // Tareas y cumpleaños que se escriben en el Calendario (guardados en la nube)
  const tareasDia = datosCalendario()[hoy] || [];
  const cumplesDia = (typeof cumples === 'object' ? cumples : window.nube?.cache?.cumples)?.[hoy.slice(5)] || [];
  const delDia = tareasDia.map((t,i) => ({ i, titulo: t.texto, hecho: t.estado === 'cumplida', no: t.estado === 'no' }));
  const hechas = delDia.filter(e => e.hecho).length;
  const pct = delDia.length ? Math.round(hechas / delDia.length * 100) : 0;
  const palabra = leer('dia-palabra-'+hoy, PALABRAS[Math.floor(Date.parse(hoy)/864e5) % PALABRAS.length]);
  const sems = Array.isArray(apuntes?.sems) ? apuntes.sems : [];
  const sem = sems.find(s => s.id === apuntes.actual) || sems[0] || {};
  const notas = [['tareas','tarea'],['proyectos','proyecto'],['examenes','examen']]
    .flatMap(([k,tipo]) => (sem[k] || []).map(n => ({ titulo: n.nombre || 'Sin nombre', tipo, fechaFin: n.fecha, estado: n.estado })))
    .filter(n => n.tipo === 'examen' ? !n.fechaFin || dias(n.fechaFin) >= 0 : n.estado !== 'listo')
    .sort(porFecha('fechaFin'));
  const convs = convocatorias().filter(c => c.estado !== 'Completado')
    .map(c => ({ titulo: c.nombre || 'Sin nombre', fechaVence: c.fin || c.limite, estado: c.estado || 'Sin empezar', url: (c.url || '').trim() }))
    .sort(porFecha('fechaVence'));

  aplicarTema();

  raiz.innerHTML = `
  <div class="hero d-hero">${paisaje(modo === 'oscuro')}
    <nav class="fecha vidrio"><button data-mover="-1" aria-label="Día anterior">‹</button>
      <span>${fecha.toLocaleDateString('es-CO',{weekday:'long',month:'long',day:'numeric',year:'numeric'}).replace(/^./, x => x.toUpperCase())}</span>
      <button data-mover="1" aria-label="Día siguiente">›</button></nav>
    <div class="saludo"><h1>Good ${h<12?'morning':h<19?'afternoon':'evening'},<br>${esc(NOMBRE)}</h1>
      <label>Dan’s word for today: <input id="palabra" value="${esc(palabra)}"></label></div>
    <aside>
      <div class="chips"><span class="vidrio">Streak: ${esc(leer(CLAVES.racha,0))}d</span>
        <span class="vidrio">Last read: ${esc(leer(CLAVES.lectura,'Sin registro'))}</span></div>
      <div class="avance vidrio"><b style="--p:${pct}">${pct}%</b><span>${hechas} of ${delDia.length} done<br>in calendar</span></div>
      <div class="modos vidrio">
        <button data-modo="auto" aria-pressed="${tema.modo==='auto'}">Auto</button>
        ${[['claro','Modo claro'],['calido','Modo cálido'],['oscuro','Modo oscuro']].map(([m,t])=>
          `<button data-modo="${m}" title="${t}" aria-label="${t}" aria-pressed="${tema.modo===m}">${ICONOS[m]}</button>`).join('')}
        <button data-lapiz aria-expanded="${Boolean(panel)}" title="Personalizar" aria-label="Personalizar">${ICONOS.lapiz}</button>
      </div>
      ${panel ? `<div class="dia-panel" role="dialog" aria-label="Personalizar esta página">
        <h2>Personalizar esta página</h2><p class="vacio">Color y tema</p>
        <div class="tabs">${[['claro','Claro'],['oscuro','Oscuro'],['calido','Cálido'],['auto','Automático']].map(([m,t])=>
          `<button data-modo="${m}" aria-pressed="${tema.modo===m}">${t}</button>`).join('')}</div>
        <div class="colores">
          ${PALETAS.map(c=>`<button data-color="${c}" style="--s:${c}" aria-label="Color ${c}" aria-pressed="${tema.color.toLowerCase()===c}">${tema.color.toLowerCase()===c?'✓':''}</button>`).join('')}
          <button type="button" class="mas-color" data-mas aria-expanded="${pickerAbierto}" aria-label="Más colores" title="Más colores">+</button>
        </div>
        ${pickerAbierto ? `<div class="picker-libre">
          <div class="sv"><i></i></div><input type="range" class="tono" max="359" aria-label="Tono">
          <div class="hexa"><b></b><input id="hex" maxlength="7" aria-label="Código del color">${window.EyeDropper?`<button data-gotero aria-label="Gotero">${trazo('<path d="m4 20 1-4 9-9 3 3-9 9zM13 6l5 5M15 8l3-4a1.5 1.5 0 0 1 2 2l-4 3"/>')}</button>`:''}</div>
        </div>` : ''}
        <div class="acciones"><button data-cerrar="cancelar">Cancelar</button><button class="listo" data-cerrar="listo">Listo</button></div></div>` : ''}
    </aside>
  </div>
  <main>
    ${tarjeta('Notas pendientes: tareas, proyectos y exámenes', LINKS.notas, 'Ver notas',
      notas.map(n=>fila(n.titulo, `${n.tipo||'tarea'}, ${plazo(n.fechaFin).toLowerCase()}`, n.fechaFin)),
      'No tienes tareas, proyectos ni exámenes pendientes.', 'ancha d-card')}
    ${tarjeta('Prioridades del día', LINKS.calendario, 'Calendario',
      delDia.map(e=>`<li class="${e.hecho?'hecha':''}"><label><input type="checkbox" data-hecho="${e.i}" ${e.hecho?'checked':''}> ${esc(e.titulo)}</label><small>${e.no?'no cumplida':''}</small></li>`)
        .concat(cumplesDia.map(p=>`<li><span>${esc(p)}</span><small>cumpleaños</small></li>`)),
      'No hay actividades en el calendario para este día.', 'd-card')}
    ${tarjeta('Convocatorias', LINKS.convocatorias, 'Ver todas',
      convs.map(filaConv),
      'Aún no tienes convocatorias anotadas.', 'd-card convs')}
  </main>`;

  if (panel && pickerAbierto) mostrar();
  const s = raiz.querySelector('#sendero');
  const cam = raiz.querySelector('#caminante');
  if (s && cam) {
    const p = s.getPointAtLength(s.getTotalLength() * pct / 100);
    cam.setAttribute('transform', `translate(${p.x} ${p.y})`);
  }
}

let hsv = [0, 0, 0];
const aHex = (h,s,v) => '#' + [5,3,1].map(n => { const k = (n + h/60) % 6;
  return Math.round((v - v*s*Math.max(0, Math.min(k, 4-k, 1))) * 255).toString(16).padStart(2,'0'); }).join('');
const aHsv = hex => { const [r,g,b] = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255);
  const v = Math.max(r,g,b), d = v - Math.min(r,g,b);
  const h = !d ? 0 : v === r ? (g-b)/d : v === g ? (b-r)/d + 2 : (r-g)/d + 4;
  return [(h*60 + 360) % 360, v ? d/v : 0, v]; };

function mostrar() {
  const q = x => raiz.querySelector(x);
  if (!q('.sv')) return;
  if (aHex(...hsv).toLowerCase() !== tema.color.toLowerCase()) hsv = aHsv(tema.color);
  const [h,s,v] = hsv;
  q('.sv').style.setProperty('--h', h);
  q('.sv i').style.cssText = `left:${s*100}%;top:${(1-v)*100}%`;
  q('.tono').value = h;
  q('#hex').value = tema.color.toUpperCase();
  q('.hexa b').style.background = tema.color;
}
function usar(color) { tema.color = color; aplicarTema(); mostrar(); }
const elegir = () => { tema.color = aHex(...hsv); aplicarTema(); mostrar(); };
function arrastrar(ev) {
  const c = ev.target.closest('.sv');
  if (!c || (ev.type === 'pointermove' && !ev.buttons)) return;
  if (ev.type === 'pointerdown') c.setPointerCapture(ev.pointerId);
  const b = c.getBoundingClientRect(), lim = n => Math.max(0, Math.min(1, n));
  hsv = [hsv[0], lim((ev.clientX - b.left) / b.width), 1 - lim((ev.clientY - b.top) / b.height)];
  elegir();
}
function escribir(ev) {
  const t = ev.target;
  if (t.className === 'tono') { hsv = [+t.value, hsv[1], hsv[2]]; elegir(); }
  if (t.id === 'hex' && /^#[0-9a-f]{6}$/i.test(t.value)) usar(t.value.toLowerCase());
}

function clic(ev) {
  // "Ver notas", "Calendario" y "Ver todas": abren el panel como si tocaras el menú
  const enlace = ev.target.closest('a[href^="#"]');
  if (enlace) {
    ev.preventDefault();
    document.querySelector(`.menu [data-id="${enlace.getAttribute('href').slice(1)}"]`)?.click();
    window.scrollTo(0, 0);
    return;
  }
  const b = ev.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if ('gotero' in d) return new EyeDropper().open().then(x => usar(x.sRGBHex.toLowerCase())).catch(() => {});
  if (d.mover) fecha.setDate(fecha.getDate() + +d.mover);
  else if (d.modo) { tema.modo = d.modo; if (!panel) guardar('dia-tema', tema); }
  else if (d.color) tema.color = d.color;
  else if ('mas' in d) { pickerAbierto = !pickerAbierto; }
  else if ('lapiz' in d) {
    if (panel) { tema = panel; panel = null; pickerAbierto = false; }
    else { panel = {...tema}; pickerAbierto = false; }
  }
  else if (d.cerrar) {
    if (d.cerrar === 'cancelar') tema = panel;
    else guardar('dia-tema', tema);
    panel = null;
    pickerAbierto = false;
  }
  pintar();
}
function cambio(ev) {
  const t = ev.target;
  if (t.id === 'palabra') guardar('dia-palabra-'+iso(fecha), t.value);
  if (t.dataset.hecho !== undefined) {
    const datos = datosCalendario();
    const t2 = datos[iso(fecha)][+t.dataset.hecho];
    t2.estado = t.checked ? 'cumplida' : 'pendiente';
    window.nube.set('tareas', datos);
    if (typeof pintarCalendario === 'function') pintarCalendario();
    pintar();
  }
}

const GLOBAL = `
html[data-tema] body .menu{background:var(--acento)!important;color:var(--menu-texto,#fff)!important}
html[data-tema] body :is(#rachas,#control,#biblioteca,#libreta,#temas,#convocatorias) :is(h1,h2,.rc-record-val,.bib-cab h1){color:var(--acento)}
html[data-tema] body :is(#rachas,#control,#biblioteca,#libreta,#temas,#convocatorias) :is(.rc-hoy,.rc-anual,.rc-record-card,.rc-cal-card,.rc-pill,.tarjeta,.tema-fila.sel){border-color:color-mix(in srgb,var(--acento) 45%,transparent)}
html[data-tema] body #rachas .rc-nav button:hover:not(:disabled),
html[data-tema] body #temas .pg{background:var(--acento);color:#fff}
html[data-tema=oscuro] body #calendario{background:var(--papel)!important;border-radius:24px;padding:18px}
html[data-tema=oscuro] body #calendario :is(h1,.cal-semana,.cal-semana span,.cal-num){color:#f1ecf8!important}
html[data-tema=oscuro] body #calendario .cal-dia{background:#2c263f!important}
html[data-tema] body #calendario .cal-dia :is(.cal-tarea,.cal-cumple,.cal-tarea *,.cal-cumple *){color:#231d33!important}
html[data-tema=oscuro] body #calendario .cal-tarea{background:#ece8f6!important}
html[data-tema=oscuro] body #calendario .cal-tarea.cumplida{background:#c9ecd3!important}
html[data-tema=oscuro] body #calendario .cal-tarea.no{background:#f6cccc!important}`;

const CSS = `
:root{--acento:#ee8bb0;--papel:#fff;--tinta:#2d2438;--c1:color-mix(in srgb,var(--acento) 55%,#b9c8f0);--c2:#ffe3d6;--base:color-mix(in srgb,var(--acento) 60%,#6f6688);--campo:#a9bd7e}
:root[data-tema=calido]{--papel:#fffaf3;--tinta:#43291f;--c1:color-mix(in srgb,var(--acento) 45%,#f39a62);--c2:#ffe2a8;--base:color-mix(in srgb,var(--acento) 55%,#8a5560);--campo:#b3a35c}
:root[data-tema=oscuro]{--papel:#221d31;--tinta:#f1ecf8;--c1:#14153a;--c2:color-mix(in srgb,var(--acento) 35%,#2c2a5c);--base:color-mix(in srgb,var(--acento) 40%,#2c2648);--campo:#273f3c}
.dia{color:var(--tinta);font-family:Manrope,system-ui,sans-serif;box-sizing:border-box}
.dia *{box-sizing:border-box}.dia button,.dia input{font:inherit;color:inherit}
.dia button{background:none;border:0;cursor:pointer;border-radius:99px;padding:6px 12px}
.dia :focus-visible{outline:2px solid var(--acento);outline-offset:2px}
.hero{position:relative;z-index:30;min-height:440px;border-radius:28px;padding:24px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-content:flex-start}
.paisaje{position:absolute;inset:0;width:100%;height:100%;border-radius:28px}
.m1{fill:color-mix(in srgb,var(--base) 45%,var(--c2))}.m2{fill:var(--base)}.m3{fill:color-mix(in srgb,var(--base) 55%,var(--campo))}
.nieve,.nube{fill:#fff;opacity:.85}:root[data-tema=oscuro] .nube{opacity:.15}
.suelo{fill:var(--campo)}.pino{fill:color-mix(in srgb,var(--campo) 40%,#172e2a)}
#sendero{fill:none;stroke:#fff;stroke-width:4;stroke-dasharray:1 11;stroke-linecap:round}
.asta{stroke:#fff;stroke-width:3}.bandera{fill:var(--acento)}
.hero>nav,.saludo,.hero>aside{position:relative}
.vidrio{background:color-mix(in srgb,var(--papel) 72%,transparent);backdrop-filter:blur(8px);border-radius:18px;padding:8px 14px}
.fecha{display:flex;align-items:center;gap:8px;font-weight:700;align-self:flex-start;border-radius:99px}
.saludo{order:3;width:100%}
.saludo h1{font:600 clamp(2.2rem,5vw,3.6rem)/1.05 Fraunces,Georgia,serif;margin:0 0 10px}
.saludo input{background:none;border:0;width:14ch;font:italic 1.25rem Fraunces,Georgia,serif;max-width:100%}
.hero>aside{display:flex;flex-direction:column;align-items:flex-end;gap:10px;z-index:35}
.chips{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;font-weight:600;font-size:.85rem}
.avance{display:flex;align-items:center;gap:10px;font-size:.85rem}
.avance b{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(var(--papel) 58%,transparent 60%),conic-gradient(var(--acento) calc(var(--p)*1%),#8883 0)}
.modos{display:flex;gap:2px;border-radius:99px;padding:5px}
.dia .modos [aria-pressed=true],.dia .tabs [aria-pressed=true],.dia .listo{background:var(--tinta);color:var(--papel)}
.ic{width:20px;height:20px;display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.dia-panel{box-sizing:border-box;max-height:calc(100vh - 140px);overflow-y:auto;position:absolute;top:100%;right:0;margin-top:8px;width:min(370px,85vw);background:color-mix(in srgb,var(--papel) 96%,transparent);backdrop-filter:blur(14px);border-radius:20px;padding:20px;box-shadow:0 18px 50px #0005;z-index:999}
.dia-panel h2{margin:0;font-size:1.05rem}
.tabs{display:flex;justify-content:space-between;gap:4px;font-size:.85rem;margin-bottom:14px}
.colores{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}
.dia .colores button{aspect-ratio:1;padding:0;display:grid;place-items:center;color:#fff;text-shadow:0 0 4px #000;background:linear-gradient(90deg,color-mix(in srgb,var(--s) 40%,#fff) 50%,var(--s) 50%)}
.dia .colores .mas-color{background:conic-gradient(#ff4d4d,#ffb84d,#ffe64d,#5cd65c,#4da6ff,#b84dff,#ff4d4d);color:#fff;font-size:1.35rem;font-weight:700;text-shadow:0 1px 4px #000a}
.dia .colores [aria-pressed=true]{outline:2px solid var(--tinta);outline-offset:2px}
.picker-libre{margin-top:12px;padding-top:12px;border-top:1px solid #8883}
.sv{position:relative;height:120px;border-radius:12px;cursor:crosshair;touch-action:none;background:linear-gradient(transparent,#000),linear-gradient(90deg,#fff,hsl(var(--h) 100% 50%))}
.sv i{position:absolute;width:14px;height:14px;margin:-9px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 3px #000}
.dia .tono{width:100%;height:14px;margin:12px 0;appearance:none;border-radius:99px;background:linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red)}
.tono::-webkit-slider-thumb{appearance:none;width:18px;height:18px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 3px #000}
.hexa{display:flex;align-items:center;gap:8px}.hexa b{width:28px;height:28px;border-radius:50%;flex-shrink:0}
.dia #hex{flex:1;min-width:0;background:transparent;border:1px solid #8886;border-radius:10px;padding:8px}
.acciones{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}
.dia main{position:relative;z-index:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-top:16px}
.card{background:var(--papel);border-radius:20px;padding:18px 22px;border-top:4px solid var(--acento)}
.ancha{grid-column:1/-1}
.card header{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
.card h2{margin:0;font-size:1.1rem}.card a{color:inherit;font-weight:700}
.card ul{list-style:none;margin:10px 0 0;padding:0}
.card li{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #8883}
.urgente small{color:var(--acento);font-weight:800}
.hecha label{text-decoration:line-through;opacity:.55}
.vacio{opacity:.7}
@media (min-width:801px){#dia main{grid-template-columns:minmax(260px,1fr) minmax(0,2.4fr)}}
#dia .convs li{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) minmax(0,1.4fr);align-items:center}
.convs li>*{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.convs li small{display:block}
.convs em{font-style:normal;font-weight:700;font-size:.85rem;padding:3px 10px;border-radius:99px;background:color-mix(in srgb,var(--acento) 22%,transparent)}
.convs em+small{margin-top:4px}
@media (max-width:700px){#dia .convs li{grid-template-columns:1fr auto}.convs li>:last-child{grid-column:1/-1}}`;

function iniciar() {
  document.head.insertAdjacentHTML('beforeend',
    `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,600;1,500&family=Manrope:wght@400;600;700;800&display=swap"><style>${CSS}${GLOBAL}</style>`);
  aplicarTema();
  window.addEventListener('storage', () => { tema = leer('dia-tema', tema); raiz ? pintar() : aplicarTema(); });
  raiz = document.getElementById('dia');
  if (!raiz) return;
  raiz.classList.add('dia');
  raiz.addEventListener('click', clic);
  raiz.addEventListener('change', cambio);
  raiz.addEventListener('input', escribir);
  raiz.addEventListener('pointerdown', arrastrar);
  raiz.addEventListener('pointermove', arrastrar);
  new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) refrescar(); }).observe(raiz);
  window.addEventListener('focus', refrescar);
  pintar();
  refrescar();
  if (typeof alMostrar === 'object') alMostrar.dia = refrescar;
}
// Botones negros o cafés de Control y Convocatorias: pasan al color del lápiz
function pintarBotonesOscuros() {
  document.querySelectorAll(':is(#control, #convocatorias, .ct-modal) button:not([data-acento])').forEach(b => {
    // Solo los botones de texto: las tarjetas con foto no se tocan
    if (!/^\s*(\+\s*(Nueva|Nuevo|Año)|Marcar como)/.test(b.textContent)) return;
    const [r, g, bl, alfa = 1] = (getComputedStyle(b).backgroundColor.match(/[\d.]+/g) || []).map(Number);
    if (bl === undefined || alfa < 0.9 || Math.max(r, g, bl) > 90) return;
    b.dataset.acento = '';
    b.style.setProperty('background-color', 'var(--acento)', 'important');
    b.style.setProperty('border-color', 'var(--acento)', 'important');
    b.style.setProperty('color', '#fff', 'important');
    b.style.setProperty('text-shadow', '0 1px 2px rgba(0,0,0,.45)');
  });
}
setInterval(pintarBotonesOscuros, 600);

window.Dia = { actualizar: () => raiz && pintar() };
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', iniciar) : iniciar();
})();