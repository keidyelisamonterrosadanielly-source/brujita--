// ===== BASE: atajos, iconos, menú, guardado =====
const $ = id => document.getElementById(id);
const svg = d => `<svg class="ic" viewBox="0 0 24 24">${d}</svg>`;
const ICONOS = {
  check: svg('<path d="M4 12l5 5L20 6"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  borrar: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'),
  pastel: svg('<path d="M4 20h16M5 20v-7h14v7M5 16c2.3 1.6 4.3 1.6 7 0s4.7-1.6 7 0M12 13V9.5M12 8.5c-1-1 0-2.3 0-3 1 .8 1 2 0 3z"/>'),
  estrella: svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  lupa: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>'),
  izq: svg('<path d="M15 5l-7 7 7 7"/>'),
  der: svg('<path d="M9 5l7 7-7 7"/>'),
  camara: svg('<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  agregarDoc: svg('<path d="M6 3h8l4 4v6M6 3v18h7M14 3v4h4M9 11h6M9 15h3"/><circle cx="17.5" cy="18" r="4.2" fill="currentColor"/><path d="M17.5 16v4M15.5 18h4" stroke="#fff"/>')
};

// Menú de la izquierda en el orden de tu referencia
const MENU = [
  ['dia', 'Día', '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>'],
  ['calendario', 'Calendario', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>'],
  ['ensayos', 'Ensayos', '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/>'],
  ['notas', 'Notas', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 9v11"/>'],
  ['temas', 'Temas', '<path d="M6 3h12v18l-6-4-6 4z"/>'],
  ['libreta', 'Libreta', '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2v4M15 2v4M9 11h6M9 15h6"/>'],
  ['biblioteca', 'Biblioteca', '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h18M7 7v2M11 7v2M15.5 6.5l1 2.5M7 16v2M11 16v2M15.5 15.5l1 2.5"/>'],
  ['convocatorias', 'Convocatorias', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 2v4M16 2v4M3 10h18M8 14h5M8 17h3"/>']
];

const menuEl = document.querySelector('.menu');
const anclaColores = document.querySelector('.colores');

MENU.forEach(([id, texto, dibujo]) => {
  if (menuEl && menuEl.querySelector(`button[data-id="${id}"]`)) return;
  const b = document.createElement('button');
  b.dataset.id = id;
  b.className = '';
  b.innerHTML = `<span class="icono">${svg(dibujo)}</span><span class="texto">${texto}</span><span class="punto"></span>`;
  b.onclick = () => mostrar(id);
  if (anclaColores) anclaColores.before(b);
  else if (menuEl) menuEl.append(b);
});

// Cabecera superior del menú: año centrado + línea fina
if (menuEl && !menuEl.querySelector('.menu-anio-top')) {
  const anioTop = document.createElement('div');
  anioTop.className = 'menu-anio-top';
  anioTop.textContent = String(Math.max(2027, new Date().getFullYear()));
  anioTop.style.cssText = 'font-size:24px;font-weight:700;text-align:center;padding:14px 12px 12px;margin:0 14px 8px;color:var(--menu-texto);border-bottom:1px solid rgba(255,255,255,.22);letter-spacing:.5px';
  menuEl.prepend(anioTop);
}

// Cambiar de sección (cada panel puede avisar qué hacer al abrirse)
const alMostrar = {};
function mostrar(id) {
  document.querySelectorAll('.seccion').forEach(s => s.classList.toggle('activa', s.id === id));
  document.querySelectorAll('.menu > button').forEach(b => b.classList.toggle('activo', b.dataset.id === id));
  document.querySelectorAll('.menu-perfil-btn').forEach(b => b.classList.toggle('activo', b.dataset.id === id));
  if (alMostrar[id]) alMostrar[id]();
}

// Limpia duplicados de CONTROL si control.js inyecta el suyo
function deduplicarControlMenu() {
  const btns = [...document.querySelectorAll('.menu button')].filter(b =>
    b.dataset.id === 'control' || /^control$/i.test((b.textContent || '').trim())
  );
  btns.slice(1).forEach(b => b.remove());
}
setTimeout(deduplicarControlMenu, 0);

// Botón del pie (ícono de perfil + Brujita)
const btnPerfilPie = $('btnPerfilPie');
if (btnPerfilPie) btnPerfilPie.onclick = () => mostrar('perfil');

// Guardado en la nube (Supabase), lo maneja nube.js
function guardar(clave, valor) { nube.set(clave, valor); }
function leer(clave, porDefecto) { return nube.cache[clave] ?? porDefecto; }
const bdGet = (k, def) => nube.get(k, def);
const bdSet = (k, v) => nube.set(k, v);
const bdDel = k => nube.del(k);

async function abrirGuardado(clave) {
  const f = await bdGet(clave, null);
  if (!f) return alert('No encontré el archivo.');
  window.open(URL.createObjectURL(f), '_blank');
}

// Ayudas para los paneles
const cabModal = t => `<div class="modal-cabecera"><h2>${t}</h2><button class="cerrar" data-cerrar>${ICONOS.x}</button></div>`;
function ventana(html, clase = '') {
  const f = document.createElement('div');
  f.className = 'modal-fondo';
  f.innerHTML = `<div class="modal ${clase}">${html}</div>`;
  document.body.append(f);
  const v = {
    el: f,
    abrir: () => f.classList.add('abierto'),
    cerrar: () => { f.classList.remove('abierto'); if (v.alCerrar) v.alCerrar(); }
  };
  f.onclick = e => { if (e.target === f) v.cerrar(); };
  f.querySelectorAll('[data-cerrar]').forEach(b => b.onclick = v.cerrar);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && f.classList.contains('abierto')) v.cerrar(); });
  return v;
}

function leerImagen(archivo, maxLado, calidad, alTerminar) {
  const lector = new FileReader();
  lector.onload = () => {
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
      const lienzo = document.createElement('canvas');
      lienzo.width = img.width * escala;
      lienzo.height = img.height * escala;
      lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height);
      alTerminar(lienzo.toDataURL('image/jpeg', calidad));
    };
    img.src = lector.result;
  };
  lector.readAsDataURL(archivo);
}

function crearBotones(alOk, alNo, alBorrar) {
  const mk = (clase, icono, tip, fn) => {
    const b = document.createElement('button');
    b.className = clase; b.innerHTML = icono; b.title = tip; b.onclick = fn;
    return b;
  };
  return [
    mk('btn-ok', ICONOS.check, 'Cumplida', alOk),
    mk('btn-no', ICONOS.x, 'No cumplida', alNo),
    mk('', ICONOS.borrar, 'Borrar', alBorrar)
  ];
}

// Colores de la app (legado)
const PALETAS = ['cielo', 'lila', 'rosita', 'negro', 'amarillo'];
function aplicarTema(t) {
  if (!PALETAS.includes(t)) t = 'cielo';
  document.body.dataset.tema = t;
  document.querySelectorAll('.tema-btn').forEach(b => b.classList.toggle('activo', b.dataset.tema === t));
}
document.querySelectorAll('.tema-btn').forEach(b => b.addEventListener('click', () => {
  aplicarTema(b.dataset.tema);
  guardar('tema', b.dataset.tema);
}));
aplicarTema(leer('tema', 'cielo'));

// ===== PERFIL =====
const nombre = $('nombre'), descripcion = $('descripcion');
if (nombre) {
  nombre.value = leer('nombre', '');
  nombre.addEventListener('input', () => guardar('nombre', nombre.value));
}
if (descripcion) {
  descripcion.value = leer('descripcion', '');
  descripcion.addEventListener('input', () => guardar('descripcion', descripcion.value));
}

function fotoEn(imgId, inputId, clave, maxLado, calidad, textoId) {
  const img = $(imgId), inp = $(inputId);
  if (!img || !inp) return;
  const mostrarImg = url => {
    if (!url) return;
    img.src = url;
    img.style.display = 'block';
    if (textoId && $(textoId)) $(textoId).style.display = 'none';
  };
  mostrarImg(leer(clave, ''));
  inp.addEventListener('change', e => {
    const f = e.target.files[0];
    if (f) leerImagen(f, maxLado, calidad, url => { guardar(clave, url); mostrarImg(url); });
  });
}
fotoEn('fotoPerfil', 'fotoInput', 'foto', 300, 0.8, 'fotoTexto');
fotoEn('fotoPortada', 'portadaInput', 'portada', 1000, 0.75);

// Metas del año
let metas = leer('metas', []);
function pintarMetas() {
  const ul = $('listaMetas');
  if (!ul) return;
  ul.innerHTML = '';
  metas.forEach((m, i) => {
    const li = document.createElement('li');
    li.className = m.estado;
    const t = document.createElement('span');
    t.textContent = m.texto;
    li.append(t, ...crearBotones(
      () => estadoMeta(i, 'cumplida'),
      () => estadoMeta(i, 'no'),
      () => { metas.splice(i, 1); guardar('metas', metas); pintarMetas(); }
    ));
    ul.append(li);
  });
}
function estadoMeta(i, e) {
  metas[i].estado = metas[i].estado === e ? 'pendiente' : e;
  guardar('metas', metas);
  pintarMetas();
}
function agregarMeta() {
  const inp = $('metaInput');
  if (!inp) return;
  const texto = inp.value.trim();
  if (!texto) return;
  metas.push({ texto, estado: 'pendiente' });
  guardar('metas', metas);
  inp.value = '';
  pintarMetas();
}
if ($('metaBtn')) $('metaBtn').onclick = agregarMeta;
if ($('metaInput')) $('metaInput').addEventListener('keydown', e => { if (e.key === 'Enter') agregarMeta(); });
pintarMetas();

// ===== CALENDARIO (varios años) =====
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
let tareas = leer('tareas', {});
let cumples = leer('cumples', {});
let aniosExtra = leer('calAnios', []);
if (!Array.isArray(aniosExtra)) aniosExtra = [];
let mesActual = 0, diaAbierto = null;
const hoy = new Date();
const dos = n => String(n).padStart(2, '0');

const listaAnios = () => {
  const s = new Set([Math.max(2027, hoy.getFullYear()), ...aniosExtra.map(Number)]);
  Object.keys(tareas).forEach(k => s.add(Number(k.slice(0, 4))));
  return [...s].filter(a => a > 1999 && a < 2200).sort((a, b) => a - b);
};
let anio = listaAnios().includes(hoy.getFullYear()) ? hoy.getFullYear() : listaAnios()[0];
if (hoy.getFullYear() === anio) mesActual = hoy.getMonth();
const claveDia = (m, d) => `${anio}-${dos(m + 1)}-${dos(d)}`;
const claveCumple = (m, d) => `${dos(m + 1)}-${dos(d)}`;

const estiloAnios = document.createElement('style');
estiloAnios.textContent = `
.cal-anios{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-bottom:6px}
.cal-anios select{padding:5px 8px;border:1px solid var(--celeste);border-radius:8px;background:#fff;color:#111;font-size:13px}
.cal-anios button{border:none;background:none;color:var(--turquesa);font-size:13px;cursor:pointer;padding:4px}
.cal-anios button:hover{text-decoration:underline}`;
document.head.append(estiloAnios);

const secCal = $('calendario');
if (secCal) {
  const barraAnios = document.createElement('div');
  barraAnios.className = 'cal-anios';
  barraAnios.innerHTML = '<select id="calAnio" title="Año"></select><button id="calMas" title="Agregar el año siguiente">+ Año</button>';
  secCal.prepend(barraAnios);
}

// Quita prefijos viejos tipo "Cumple de " si ya estaban guardados y conserva el emoji
const limpiarNombreCumple = p => String(p || '').replace(/^cumple\s+de\s+/i, '').trim();

function pintarCalendario() {
  const selAnio = $('calAnio'), grid = $('calGrid');
  if (!selAnio || !grid) return;
  const lista = listaAnios();
  selAnio.innerHTML = lista.map(a => `<option value="${a}">${a}</option>`).join('');
  selAnio.value = anio;
  $('mesTitulo').textContent = MESES[mesActual] + ' ' + anio;
  $('mesAnterior').disabled = mesActual === 0 && !lista.includes(anio - 1);
  $('mesSiguiente').disabled = mesActual === 11 && !lista.includes(anio + 1);
  grid.innerHTML = '';
  const espacios = (new Date(anio, mesActual, 1).getDay() + 6) % 7;
  const totalDias = new Date(anio, mesActual + 1, 0).getDate();
  for (let i = 0; i < espacios; i++) {
    const v = document.createElement('div');
    v.className = 'cal-dia cal-vacio';
    grid.append(v);
  }
  for (let dia = 1; dia <= totalDias; dia++) {
    const celda = document.createElement('div');
    celda.className = 'cal-dia';
    if (hoy.getFullYear() === anio && hoy.getMonth() === mesActual && hoy.getDate() === dia) celda.classList.add('cal-hoy');

    const top = document.createElement('div');
    top.className = 'cal-top';
    const num = document.createElement('div');
    num.className = 'cal-num';
    num.textContent = dia;
    top.append(num);

    const losCumples = (cumples[claveCumple(mesActual, dia)] || []).map(limpiarNombreCumple).filter(Boolean);
    const verCumples = losCumples.slice(0, 2);
    verCumples.forEach(p => {
      const chip = document.createElement('span');
      chip.className = 'cal-cumple';
      chip.title = p;
      chip.textContent = p;
      top.append(chip);
    });
    celda.append(top);

    const lista2 = tareas[claveDia(mesActual, dia)] || [];
    const cupo = 3;
    lista2.slice(0, cupo).forEach(t => {
      const f = document.createElement('div');
      f.className = 'cal-tarea ' + t.estado;
      f.textContent = t.texto;
      celda.append(f);
    });
    const extras = Math.max(0, losCumples.length - 2) + Math.max(0, lista2.length - cupo);
    if (extras > 0) {
      const mas = document.createElement('div');
      mas.className = 'cal-mas';
      mas.textContent = '+' + extras + ' más';
      celda.append(mas);
    }
    celda.onclick = () => abrirDia(dia);
    grid.append(celda);
  }
}

if ($('mesAnterior')) $('mesAnterior').onclick = () => {
  if (mesActual > 0) mesActual--;
  else if (listaAnios().includes(anio - 1)) { anio--; mesActual = 11; }
  pintarCalendario();
};
if ($('mesSiguiente')) $('mesSiguiente').onclick = () => {
  if (mesActual < 11) mesActual++;
  else if (listaAnios().includes(anio + 1)) { anio++; mesActual = 0; }
  pintarCalendario();
};
if ($('calAnio')) $('calAnio').onchange = e => {
  anio = Number(e.target.value);
  mesActual = hoy.getFullYear() === anio ? hoy.getMonth() : 0;
  pintarCalendario();
};
if ($('calMas')) $('calMas').onclick = () => {
  const n = Math.max(...listaAnios()) + 1;
  aniosExtra.push(n);
  guardar('calAnios', aniosExtra);
  anio = n;
  mesActual = 0;
  pintarCalendario();
};

// Panel del día
const modal = $('modalDia'), tareaInput = $('tareaInput'), cumpleInput = $('cumpleInput');
function abrirDia(dia) {
  diaAbierto = dia;
  $('modalTitulo').textContent = new Date(anio, mesActual, dia).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  modal.classList.add('abierto');
  pintarTareasDia();
  pintarCumplesDia();
  tareaInput.focus();
}
function cerrarDia() {
  modal.classList.remove('abierto');
  diaAbierto = null;
  tareaInput.value = cumpleInput.value = '';
}
function pintarTareasDia() {
  const lista = tareas[claveDia(mesActual, diaAbierto)] || [];
  const ul = $('listaTareas');
  ul.innerHTML = '';
  if (!lista.length) {
    $('modalResumen').textContent = '';
    return;
  }
  $('modalResumen').textContent = lista.filter(t => t.estado === 'cumplida').length + ' de ' + lista.length + ' cumplidas';
  lista.forEach((t, i) => {
    const li = document.createElement('li');
    li.className = t.estado;
    const s = document.createElement('span');
    s.textContent = t.texto;
    li.append(s, ...crearBotones(() => estadoTarea(i, 'cumplida'), () => estadoTarea(i, 'no'), () => borrarTarea(i)));
    ul.append(li);
  });
}
function guardarTareas() { guardar('tareas', tareas); pintarTareasDia(); pintarCalendario(); }
function agregarTarea() {
  const texto = tareaInput.value.trim();
  if (!texto || diaAbierto === null) return;
  const c = claveDia(mesActual, diaAbierto);
  (tareas[c] = tareas[c] || []).push({ texto, estado: 'pendiente' });
  tareaInput.value = '';
  guardarTareas();
}
function estadoTarea(i, e) {
  const t = tareas[claveDia(mesActual, diaAbierto)][i];
  t.estado = t.estado === e ? 'pendiente' : e;
  guardarTareas();
}
function borrarTarea(i) {
  const c = claveDia(mesActual, diaAbierto);
  tareas[c].splice(i, 1);
  if (!tareas[c].length) delete tareas[c];
  guardarTareas();
}
if ($('tareaBtn')) $('tareaBtn').onclick = agregarTarea;
if (tareaInput) tareaInput.addEventListener('keydown', e => { if (e.key === 'Enter') agregarTarea(); });

// Cumpleaños del día
function pintarCumplesDia() {
  const ul = $('listaCumples');
  if (!ul) return;
  ul.innerHTML = '';
  (cumples[claveCumple(mesActual, diaAbierto)] || []).forEach((p, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<div class="cumple-ic">${ICONOS.pastel}</div><span></span><button title="Borrar">${ICONOS.borrar}</button>`;
    li.querySelector('span').textContent = limpiarNombreCumple(p);
    li.querySelector('button').onclick = () => borrarCumple(i);
    ul.append(li);
  });
}
function guardarCumples() { guardar('cumples', cumples); pintarCumplesDia(); pintarCalendario(); }
function agregarCumple() {
  const p = cumpleInput.value.trim();
  if (!p || diaAbierto === null) return;
  const c = claveCumple(mesActual, diaAbierto);
  (cumples[c] = cumples[c] || []).push(p);
  cumpleInput.value = '';
  guardarCumples();
}
function borrarCumple(i) {
  const c = claveCumple(mesActual, diaAbierto);
  cumples[c].splice(i, 1);
  if (!cumples[c].length) delete cumples[c];
  guardarCumples();
}
if ($('cumpleBtn')) $('cumpleBtn').onclick = agregarCumple;
if (cumpleInput) cumpleInput.addEventListener('keydown', e => { if (e.key === 'Enter') agregarCumple(); });

if ($('modalCerrar')) $('modalCerrar').onclick = cerrarDia;
if (modal) modal.addEventListener('click', e => { if (e.target === modal) cerrarDia(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && diaAbierto !== null) cerrarDia(); });
pintarCalendario();