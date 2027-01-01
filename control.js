(() => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dos = n => String(n).padStart(2, '0');
  const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const hoy = new Date();
  const iso = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  const nuevo = meta => ({ meta, sesiones: [], terminados: [], leidos: {} });

  let C = leer('control', null);
  if (!C || !C.anios) C = { actual: '2027', anios: { '2027': nuevo(20) } };
  Object.values(C.anios).forEach(a => {
    if (!a.sesiones) a.sesiones = [];
    if (!a.terminados) a.terminados = [];
    if (!a.leidos) { a.leidos = {}; a.sesiones.forEach(s => { if (s.fecha) a.leidos[s.fecha] = true; }); }
  });
  const A = () => C.anios[C.actual];
  const sv = () => guardar('control', C);
  const mesInicial = () => Number(C.actual) === hoy.getFullYear() ? hoy.getMonth() : 0;
  let mes = mesInicial(), dia = null;

  // ---------- Estilos (soft minimalism, colores del tema) ----------
  const st = document.createElement('style');
  st.textContent = `
#control,.ct-modal{
  --ct-fuerte:var(--acento,var(--turquesa));
  --ct-pastel:color-mix(in srgb, var(--ct-fuerte) 30%, #fff);
  --ct-borde:color-mix(in srgb, var(--ct-fuerte) 25%, #fff);
  --ct-tinta:#34303d;
  --ct-sombra:0 8px 24px -16px rgba(52,48,61,.2);
}
#control .btn-principal,.ct-modal .btn-principal{background:var(--ct-fuerte);border-color:var(--ct-fuerte);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.45);border-radius:14px}
.ct-in{padding:9px 12px;border:1px solid var(--ct-borde);border-radius:12px;background:#fff;font-size:14px;min-width:0;box-sizing:border-box}
.ct-num{width:80px}
.ct-lab{display:flex;align-items:center;gap:8px;font-size:13px}
.ct-card,.ct-stat{background:#fff;border:1px solid var(--ct-borde);box-shadow:var(--ct-sombra)}
.ct-card{border-radius:20px;padding:18px 20px;margin-bottom:20px}
.ct-card h3{margin:0 0 12px;font-size:13px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:var(--ct-tinta)}
.ct-goal{display:flex;align-items:center;gap:22px}
.ct-goal h3{margin-bottom:6px}
.ct-goal p{margin:0;font-size:15px}
.ct-ring{width:110px;height:110px;flex-shrink:0}
.ct-form{display:grid;grid-template-columns:2fr 1fr 1.2fr;gap:10px;margin-bottom:10px}
.ct-form2{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.ct-nav{display:flex;align-items:center;gap:16px;margin-bottom:14px;flex-wrap:wrap}
.ct-nav h2{margin:0;font-size:30px;font-weight:600;letter-spacing:1px;color:var(--ct-tinta);min-width:190px}
.ct-flecha{width:38px;height:38px;border:none;border-radius:50%;background:var(--ct-pastel);color:var(--ct-tinta);cursor:pointer;display:flex;align-items:center;justify-content:center}
.ct-flecha:disabled{opacity:.3;cursor:default}
.ct-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;margin-bottom:20px}
.ct-stat{border-radius:20px;padding:16px;text-align:center}
.ct-stat small{display:block;font-size:13px;opacity:.7}
.ct-stat b{display:block;margin-top:6px;font-size:24px;font-weight:600;color:var(--ct-fuerte)}
.ct-stat b.ct-fav{font-size:17px;line-height:1.25}
.ct-stat b+small{margin-top:4px;font-size:11px}
.ct-fila{display:flex;align-items:center;gap:12px;padding:10px;margin-bottom:6px;border-radius:12px;background:color-mix(in srgb, var(--ct-fuerte) 8%, #fff);border-left:5px solid var(--ct-fuerte);font-size:14px}
.ct-fila span{flex:1;min-width:0}
.ct-fila button{border:none;background:none;cursor:pointer;color:var(--ct-tinta);opacity:.5;display:flex;padding:4px}
.ct-fila button:hover{opacity:1}
.ct-pg{width:78px;padding:6px;border:1px solid var(--ct-borde);border-radius:10px;text-align:center;background:#fff;font-size:13px}

/* Calendario del mes */
.ct-cal-sem,.ct-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.ct-cal-sem span{text-align:center;font-size:11px;opacity:.55;margin-bottom:2px}
.ct-d{position:relative;aspect-ratio:1/1.1;border:none;border-radius:14px;background:color-mix(in srgb, var(--ct-fuerte) 6%, #fff);color:var(--ct-tinta);font-family:inherit;cursor:pointer;padding:0;overflow:hidden;background-size:cover;background-position:center;transition:transform .12s}
.ct-d:hover{transform:scale(1.03)}
.ct-d span{position:absolute;top:4px;left:6px;font-size:11px;font-weight:600}
.ct-d.leido{background-color:var(--ct-pastel)}
.ct-d.fin{background-color:var(--ct-fuerte);color:#fff}
.ct-d.cover,.ct-d.cover:disabled{opacity:1 !important;background-size:cover !important;background-position:center !important}
.ct-d.cover span{background:rgba(0,0,0,.68);color:#fff;padding:1px 5px;border-radius:6px}
.ct-d.hoy{outline:2px solid var(--ct-tinta);outline-offset:1px}
.ct-d:disabled:not(.cover){opacity:.4;cursor:default}
.ct-d:disabled:hover{transform:none}
.ct-n{position:absolute;right:4px;bottom:3px;font-style:normal;font-size:10px;background:rgba(0,0,0,.65);color:#fff;border-radius:8px;padding:0 5px}
/* Botón Agregar libro de Biblioteca */
#biblioteca #bibNuevo{background:var(--tema,var(--turquesa));border-color:var(--tema,var(--turquesa));color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.45)}
@media(max-width:800px){.ct-form{grid-template-columns:1fr 1fr}}`;
  document.head.append(st);

  // ---------- Botón del menú (debajo de Biblioteca) y panel ----------
  const btn = document.createElement('button');
  btn.dataset.id = 'control';
  btn.innerHTML = `<span class="icono">${svg('<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>')}</span><span class="texto">Control</span><span class="punto"></span>`;
  btn.onclick = () => mostrar('control');
  document.querySelector('.menu [data-id="biblioteca"]').after(btn);

  const sec = document.createElement('section');
  sec.id = 'control';
  sec.className = 'seccion';
  document.querySelector('.contenido').append(sec);
  sec.innerHTML = `
    <div class="panel-cab">
      <select id="ctAnio" class="ct-in"></select>
      <label class="ct-lab">Meta de libros <input id="ctMetaIn" type="number" min="0" class="ct-in ct-num"></label>
      <button id="ctMas" class="btn-principal">+ Año</button>
      <button id="ctDel" class="btn-borrar">Borrar año</button>
    </div>
    <div id="ctMeta"></div>
    <div class="ct-card">
      <h3>Registrar libro terminado</h3>
      <div class="ct-form">
        <input id="ctLibro" list="ctLibros" class="ct-in" placeholder="¿Qué libro terminaste?">
        <input id="ctPag" type="number" min="0" class="ct-in" placeholder="Páginas del libro">
        <input id="ctFecha" type="date" class="ct-in">
      </div>
      <div class="ct-form2"><button id="ctGuardar" class="btn-principal">Marcar como terminado</button></div>
      <datalist id="ctLibros"></datalist>
    </div>
    <div id="ctMes"></div>`;

  // ---------- Año, meta y anillo ----------
  function pintarAnio() {
    const ks = Object.keys(C.anios).sort();
    $('ctAnio').innerHTML = ks.map(k => `<option value="${k}">Año ${k}</option>`).join('');
    $('ctAnio').value = C.actual;
    $('ctMetaIn').value = A().meta;
    $('ctDel').disabled = ks.length < 2;
    $('ctFecha').min = C.actual + '-01-01';
    $('ctFecha').max = C.actual + '-12-31';
    const h = iso(hoy);
    $('ctFecha').value = h.startsWith(C.actual) ? h : C.actual + '-01-01';
    $('ctLibros').innerHTML = leer('libros', []).filter(l => l.titulo).map(l => `<option value="${esc(l.titulo)}">`).join('');
  }
  function pintarMeta() {
    const t = A().terminados.length, m = A().meta || 0, p = m ? Math.min(1, t / m) : 0;
    const msg = !m ? 'Escribe arriba tu meta de libros.' : t >= m ? '¡Meta cumplida!' : `Te faltan ${m - t} ${m - t === 1 ? 'libro' : 'libros'} para tu meta de ${m}.`;
    const avance = p ? `<circle cx="50" cy="50" r="42" fill="none" style="stroke:var(--ct-fuerte)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(p * 263.9).toFixed(1)} 263.9" transform="rotate(-90 50 50)"/>` : '';
    $('ctMeta').innerHTML = `<div class="ct-card ct-goal">
      <svg viewBox="0 0 100 100" class="ct-ring"><circle cx="50" cy="50" r="42" fill="none" style="stroke:var(--ct-pastel)" stroke-width="10"/>${avance}<text x="50" y="57" text-anchor="middle" font-size="22" font-weight="600" fill="#34303d">${t}/${m}</text></svg>
      <div><h3>Meta ${C.actual}</h3><p>${msg}</p></div></div>`;
  }

  function obtenerRatingLibro(titulo, bib) {
    const match = bib.find(l => (l.titulo || '').trim().toLowerCase() === (titulo || '').trim().toLowerCase());
    if (!match) return null;
    const raw = match.estrellas ?? match.rating ?? match.calificacion ?? match.puntuacion ?? null;
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? num : null;
  }

  // ---------- Estadísticas ----------
  function pintarStats() {
    const a = A(), pre = `${C.actual}-${dos(mes + 1)}`;
    const bib = leer('libros', []);
    const pag = a.terminados.reduce((s, t) => s + (Number(t.pag) || 0), 0);
    const sinPag = a.terminados.filter(t => !Number(t.pag)).length;
    const delMes = a.terminados.filter(t => t.fecha.startsWith(pre));
    const lm = delMes.length;

    let favHtml = `<b>—</b><small>Sin libros este mes</small>`;
    if (delMes.length) {
      const conRating = delMes
        .map(t => ({ ...t, rating: obtenerRatingLibro(t.libro, bib) }))
        .sort((x, y) => (y.rating ?? -1) - (x.rating ?? -1));
      const top = conRating[0];
      const estrellasTexto = top.rating ? `${'★'.repeat(Math.round(top.rating))} (${top.rating})` : 'Favorito del mes';
      favHtml = `<b class="ct-fav">${esc(top.libro)}</b><small>${esc(estrellasTexto)}</small>`;
    }

    $('ctStats').innerHTML = `
      <div class="ct-stat"><small>Páginas leídas ${C.actual}</small><b>${pag.toLocaleString('es-CO')}</b>${sinPag ? `<small>${sinPag} ${sinPag === 1 ? 'libro' : 'libros'} sin páginas</small>` : ''}</div>
      <div class="ct-stat"><small>Favorito de ${MESES[mes]}</small>${favHtml}</div>
      <div class="ct-stat"><small>Libros este mes</small><b>${lm}</b></div>`;
  }

  // ---------- Mes: calendario y libros terminados ----------
  function pintarMes() {
    const a = A(), pre = `${C.actual}-${dos(mes + 1)}`, h = iso(hoy);
    const dias = new Date(Number(C.actual), mes + 1, 0).getDate();
    const vacios = (new Date(Number(C.actual), mes, 1).getDay() + 6) % 7;
    const porDia = {};
    a.terminados.forEach(t => (porDia[t.fecha] = porDia[t.fecha] || []).push(t));
    const bib = leer('libros', []);
    const portada = t => (bib.find(l => (l.titulo || '').trim().toLowerCase() === t.libro.trim().toLowerCase()) || {}).foto;
    const delMes = a.terminados.filter(t => t.fecha.startsWith(pre)).sort((x, y) => x.fecha.localeCompare(y.fecha));

    $('ctMes').innerHTML = `
      <div class="ct-nav">
        <button class="ct-flecha" data-a="prev" ${mes === 0 ? 'disabled' : ''} title="Mes anterior">${ICONOS.izq}</button>
        <h2>${MESES[mes]} ${C.actual}</h2>
        <button class="ct-flecha" data-a="next" ${mes === 11 ? 'disabled' : ''} title="Mes siguiente">${ICONOS.der}</button>
      </div>
      <div id="ctStats" class="ct-stats"></div>
      <div class="ct-card">
        <div class="ct-cal-sem"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
        <div id="ctCal" class="ct-cal"></div>
      </div>
      <div class="ct-card"><h3>Libros terminados en ${MESES[mes]}</h3>
        ${delMes.map(t => `<div class="ct-fila"><span>${esc(t.libro)} · ${t.fecha.slice(8)}/${t.fecha.slice(5, 7)}</span><input class="ct-pg" type="number" min="0" placeholder="págs" value="${t.pag || ''}" data-id="${t.id}"><button data-a="findel" data-id="${t.id}" title="Quitar">${ICONOS.borrar}</button></div>`).join('') || '<div class="vacio-msg">No hay libros terminados este mes.</div>'}
      </div>`;

    const G = $('ctCal');
    for (let i = 0; i < vacios; i++) G.append(document.createElement('div'));
    for (let d = 1; d <= dias; d++) {
      const k = `${pre}-${dos(d)}`, fin = porDia[k], b = document.createElement('button');
      const img = fin && fin.map(portada).find(Boolean);
      b.className = 'ct-d' + (fin ? ' fin' + (img ? ' cover' : '') : a.leidos[k] ? ' leido' : '') + (k === h ? ' hoy' : '');
      if (img) b.style.backgroundImage = `url(${img})`;
      b.innerHTML = `<span>${d}</span>` + (fin && fin.length > 1 ? `<em class="ct-n">${fin.length}</em>` : '');
      b.disabled = k > h;
      b.title = fin ? fin.map(t => t.libro).join(', ') : '';
      b.onclick = () => abrirDia(k);
      G.append(b);
    }

    $('ctMes').querySelectorAll('.ct-pg').forEach(i => i.oninput = () => {
      const t = a.terminados.find(x => x.id === i.dataset.id);
      if (!t) return;
      t.pag = Number(i.value) || 0;
      sv();
      pintarStats();
    });
    pintarStats();
  }

  $('ctMes').onclick = e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const { a: acc, id } = b.dataset;
    if (acc === 'prev' && mes > 0) mes--;
    else if (acc === 'next' && mes < 11) mes++;
    else if (acc === 'findel') { A().terminados = A().terminados.filter(t => t.id !== id); sv(); pintarMeta(); pintarUltimo(); }
    pintarMes();
  };

  const refrescar = () => { sv(); pintarMeta(); pintarMes(); pintarUltimo(); if (dia) pintarDia(); };

  function agregarFin(libro, pag, fecha) {
    const a = A();
    if (a.terminados.some(t => t.libro.toLowerCase() === libro.toLowerCase())) { alert('Ese libro ya está marcado como terminado este año.'); return false; }
    a.terminados.push({ id: nid(), libro, fecha, pag: Number(pag) || 0 });
    return true;
  }

  // ---------- Conexión con el panel Día: último libro agregado ----------
  const ES_CHIP = /^\s*(Last read|Último libro):/i;

  function pintarUltimo() {
    let chips = [...document.querySelectorAll('[data-libro-chip]')];
    if (!chips.length) {
      chips = [...document.querySelectorAll('.contenido *')].filter(el =>
        ES_CHIP.test(el.textContent) &&
        ![...el.children].some(hijo => ES_CHIP.test(hijo.textContent))
      );
    }
    // El id empieza con la hora en que se agregó: el mayor es el más reciente
    const ultimo = Object.values(C.anios).flatMap(a => a.terminados)
      .sort((x, y) => y.id.localeCompare(x.id))[0];
    const nombre = ultimo ? ultimo.libro : 'Sin registro';
    const texto = `Último libro: ${nombre.length > 32 ? nombre.slice(0, 31) + '…' : nombre}`;
    chips.forEach(el => {
      el.dataset.libroChip = '';
      el.title = nombre;
      if (el.textContent !== texto) el.textContent = texto;
    });
  }

  // ---------- Ventanita de un día ----------
  const V = ventana(`${cabModal('')}
    <button id="cdLeido" class="btn-principal"></button>
    <h3>Libros que terminé este día</h3>
    <ul id="cdLista" class="lista"></ul>
    <div class="nueva-meta" style="margin-top:12px">
      <input id="cdLibro" list="ctLibros" placeholder="Libro">
      <input id="cdPag" type="number" min="0" placeholder="Páginas" style="max-width:110px">
      <button id="cdAdd">Agregar</button>
    </div>`);
  V.el.classList.add('ct-modal');

  function abrirDia(k) {
    dia = k;
    V.el.querySelector('h2').textContent = new Date(k + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
    pintarDia();
    V.abrir();
  }
  function pintarDia() {
    const a = A();
    $('cdLeido').textContent = a.leidos[dia] ? 'Quitar día de lectura' : 'Leí este día';
    const ul = $('cdLista');
    ul.innerHTML = '';
    const fin = a.terminados.filter(t => t.fecha === dia);
    if (!fin.length) ul.innerHTML = '<div class="vacio-msg">Ningún libro terminado este día.</div>';
    fin.forEach(t => {
      const li = document.createElement('li');
      li.innerHTML = `<span></span><button title="Quitar">${ICONOS.borrar}</button>`;
      li.firstChild.textContent = t.libro + (t.pag ? ` · ${t.pag} págs` : '');
      li.lastChild.onclick = () => { a.terminados = a.terminados.filter(x => x.id !== t.id); refrescar(); };
      ul.append(li);
    });
  }
  $('cdLeido').onclick = () => {
    const a = A();
    if (a.leidos[dia]) delete a.leidos[dia]; else a.leidos[dia] = true;
    refrescar();
  };
  const cdAgregar = () => {
    const libro = $('cdLibro').value.trim();
    if (!libro || !dia) return;
    if (!agregarFin(libro, $('cdPag').value, dia)) return;
    $('cdLibro').value = $('cdPag').value = '';
    refrescar();
  };
  $('cdAdd').onclick = cdAgregar;
  $('cdLibro').addEventListener('keydown', e => { if (e.key === 'Enter') cdAgregar(); });
  V.alCerrar = () => { dia = null; };

  // ---------- Registrar libro terminado (tarjeta de arriba) ----------
  $('ctGuardar').onclick = () => {
    const libro = $('ctLibro').value.trim(), fecha = $('ctFecha').value;
    if (!libro || !fecha) return alert('Escribe el libro y la fecha en que lo terminaste.');
    if (!fecha.startsWith(C.actual)) return alert('Esa fecha no está en el año ' + C.actual + '.');
    if (!agregarFin(libro, $('ctPag').value, fecha)) return;
    $('ctLibro').value = $('ctPag').value = '';
    mes = Number(fecha.slice(5, 7)) - 1;
    refrescar();
  };

  // ---------- Años ----------
  $('ctAnio').onchange = e => { C.actual = e.target.value; mes = mesInicial(); sv(); pintar(); };
  $('ctMetaIn').oninput = e => { A().meta = Number(e.target.value) || 0; sv(); pintarMeta(); };
  $('ctMas').onclick = () => {
    const n = String(Math.max(...Object.keys(C.anios).map(Number)) + 1);
    C.anios[n] = nuevo(20); C.actual = n; mes = mesInicial();
    sv(); pintar();
  };
  $('ctDel').onclick = () => {
    if (!confirm('¿Borrar este año con todas sus lecturas?')) return;
    delete C.anios[C.actual];
    C.actual = Object.keys(C.anios).sort().pop();
    mes = mesInicial();
    sv(); pintar();
  };

  // ---------- Color del tema (igual que en Rachas) ----------
  const muestra = document.createElement('button');
  muestra.hidden = true;
  sec.append(muestra);

  function seguirTema() {
    const color = getComputedStyle(muestra).borderTopColor;
    // --tema queda disponible para toda la página (lo usa biblioteca.css)
    const raiz = document.documentElement;
    if (raiz.style.getPropertyValue('--tema') !== color) raiz.style.setProperty('--tema', color);
    [sec, V.el].forEach(el => {
      if (el.style.getPropertyValue('--ct-fuerte') !== color) el.style.setProperty('--ct-fuerte', color);
    });
  }

  function pintar() { seguirTema(); pintarAnio(); pintarMeta(); pintarMes(); pintarUltimo(); }
  alMostrar.control = pintar;
  pintar();
  setInterval(seguirTema, 500);

  // Si el panel Día se vuelve a dibujar, se repone el último libro
  new MutationObserver(pintarUltimo).observe(document.querySelector('.contenido'), {
    childList: true,
    subtree: true,
    characterData: true
  });

  // ========== Panel Temas: estilo suave, vista mosaico y progreso ==========
  // Va aquí para no tener que editar temas.js
  (() => {
  const suave = document.createElement('style');
  suave.textContent = `
#temas{--tm:var(--tema,var(--turquesa));--tm-pastel:color-mix(in srgb,var(--tm) 18%,#fff);--tm-fondo:color-mix(in srgb,var(--tm) 6%,#fff);--tm-sombra:0 8px 24px -16px rgba(52,48,61,.25)}

/* Libros */
#temas .portada-l{border-radius:14px;box-shadow:0 12px 24px -14px rgba(52,48,61,.5)}
#temas .libro-add{color:var(--tm);background:var(--tm-fondo);border:1px solid var(--tm-pastel);border-radius:18px}
#temas .libro-card .cov,#temas .libro-card .upd{background:#fff;color:var(--tm);border-color:var(--tm-pastel)}

/* Barra de progreso */
#temas .linea{height:8px;border:none;border-radius:99px;background:var(--tm-pastel);overflow:hidden}
#temas .linea::after{content:'';display:block;height:100%;width:var(--avance,0%);border-radius:99px;background:var(--tm);transition:width .4s}
#temas .tm-avance{margin:-4px 0 16px;font-size:13px;color:#77727f;text-align:right}

/* Buscador y botón de vista */
#temas .secc-titulo{display:flex;align-items:center;justify-content:space-between;gap:14px}
#temas .buscador{border:1px solid var(--tm-pastel);border-radius:999px;background:#fff}
#temas .buscador:focus-within{border-color:var(--tm);box-shadow:0 0 0 3px var(--tm-pastel)}
#temas .buscador input{border:none;outline:none;background:transparent}
#temas .tm-vista{width:44px;height:44px;flex-shrink:0;display:flex;align-items:center;justify-content:center;border:1px solid var(--tm-pastel);border-radius:50%;background:#fff;color:var(--tm);cursor:pointer}

/* Formulario y lista */
#temas .tema-nuevo input,#temas .tema-titulo,#temas .tema-etiquetas{border-color:var(--tm-pastel);border-radius:14px}
#temas .btn-principal{background:var(--tm);border-color:var(--tm);border-radius:999px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.45)}
#temas .tema-fila{background:#fff;border:1px solid var(--tm-pastel);border-left:5px solid var(--tm-pastel);border-radius:18px;box-shadow:var(--tm-sombra)}
#temas .tema-fila.ok{border-left-color:var(--tm);background:var(--tm-fondo)}
#temas .tema-fila.no{border-left:5px dashed var(--tm)}
#temas .tema-fila.sel{border-color:var(--tm)}
#temas .tema-fila.ok .btn-ok,#temas .tema-fila.no .btn-no{color:var(--tm)}
#temas .etiq{background:var(--tm-pastel);color:#34303d}
#temas .pizarra{border-color:var(--tm-pastel);border-radius:24px}

/* Vista mosaico: temas en tarjetas y la pizarra debajo */
#temas .temas-zona.mosaico{display:flex;flex-direction:column;align-items:stretch}
#temas .mosaico .temas-lista{width:100%;max-width:none}
#temas .mosaico #tLista{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
#temas .mosaico .tema-fila{margin:0}
#temas .mosaico .pizarra{width:100%;box-sizing:border-box}`;
  document.head.append(suave);

  let mosaico = false;
  try { mosaico = localStorage.getItem('temasVista') === 'mosaico'; } catch {}

  const icono = () => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">${mosaico
    ? '<path d="M5 7h14M5 12h14M5 17h14"/>'
    : '<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>'}</svg>`;

  function pintarVista(boton) {
    $('temas').querySelector('.temas-zona').classList.toggle('mosaico', mosaico);
    boton.title = mosaico ? 'Ver como lista' : 'Ver como mosaico';
    boton.innerHTML = icono();
  }

  // temas.js dibuja su panel después, por eso se espera a que exista
  function prepararTemas() {
    const panel = $('temas');
    const titulo = panel && panel.querySelector('.secc-titulo');
    if (!titulo) return;

    if (!panel.querySelector('.tm-vista')) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'tm-vista';
      titulo.append(boton);
      boton.onclick = () => {
        mosaico = !mosaico;
        try { localStorage.setItem('temasVista', mosaico ? 'mosaico' : 'lista'); } catch {}
        pintarVista(boton);
      };
      pintarVista(boton);
      // En mosaico, al tocar un tema se baja hasta la pizarra
      panel.addEventListener('click', e => {
        if (mosaico && e.target.closest('.tema-fila') && !e.target.closest('button')) $('tPizarra').scrollIntoView({ behavior: 'smooth' });
      });
    }

    let texto = panel.querySelector('.tm-avance');
    if (!texto) {
      texto = document.createElement('p');
      texto.className = 'tm-avance';
      panel.querySelector('.linea').after(texto);
    }
    // Mientras se busca, la lista está filtrada: se conserva el último avance
    if ($('tBus').value.trim()) return;
    const total = panel.querySelectorAll('#tLista .tema-fila').length;
    const listos = panel.querySelectorAll('#tLista .tema-fila.ok').length;
    const pct = total ? Math.round(listos / total * 100) : 0;
    const frase = `${listos} de ${total} temas dominados (${pct}%)`;
    panel.querySelector('.linea').style.setProperty('--avance', pct + '%');
    if (texto.textContent !== frase) texto.textContent = frase;
  }

  new MutationObserver(prepararTemas).observe(document.querySelector('.contenido'), { childList: true, subtree: true });
  prepararTemas();
  })();
})();