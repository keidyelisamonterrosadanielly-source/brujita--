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

  // ---------- Estilos ----------
  const st = document.createElement('style');
  st.textContent = `
.ct-in{padding:9px 12px;border:1px solid var(--celeste);border-radius:8px;background:#fff;font-size:14px;min-width:0;box-sizing:border-box}
.ct-num{width:80px}
.ct-lab{display:flex;align-items:center;gap:8px;font-size:13px}
.ct-card{background:#fff;border-radius:14px;padding:18px 20px;margin-bottom:20px;box-shadow:0 2px 8px rgba(0,0,0,.08)}
.ct-card h3{margin:0 0 12px;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:var(--turquesa)}
.ct-goal{display:flex;align-items:center;gap:22px}
.ct-goal h3{margin-bottom:6px}
.ct-goal p{margin:0;font-size:15px}
.ct-ring{width:110px;height:110px;flex-shrink:0}
.ct-form{display:grid;grid-template-columns:2fr 1fr 1.2fr;gap:10px;margin-bottom:10px}
.ct-form2{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.ct-nav{display:flex;align-items:center;gap:16px;margin-bottom:14px;flex-wrap:wrap}
.ct-nav h2{margin:0;font-size:30px;letter-spacing:1px;color:#111;min-width:190px}
.ct-flecha{width:38px;height:38px;border:none;border-radius:50%;background:#fff;color:var(--turquesa);cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.1)}
.ct-flecha:disabled{opacity:.3;cursor:default}
.ct-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;margin-bottom:20px}
.ct-stat{background:#fff;border-radius:14px;padding:16px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.08)}
.ct-stat small{display:block;font-size:13px;opacity:.7}
.ct-stat b{display:block;margin-top:6px;font-size:24px;color:var(--turquesa)}
.ct-stat b.ct-fav{font-size:17px;line-height:1.25}
.ct-stat b+small{margin-top:4px;font-size:11px}
.ct-fila{display:flex;align-items:center;gap:12px;padding:10px;margin-bottom:6px;border-radius:8px;background:var(--fondo);border-left:5px solid var(--celeste);font-size:14px}
.ct-fila span{flex:1;min-width:0}
.ct-fila button{border:none;background:none;cursor:pointer;color:#111;opacity:.5;display:flex;padding:4px}
.ct-fila button:hover{opacity:1}
.ct-pg{width:78px;padding:6px;border:1px solid var(--celeste);border-radius:6px;text-align:center;background:#fff;font-size:13px}

/* Calendario del mes */
.ct-cal-sem,.ct-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.ct-cal-sem span{text-align:center;font-size:11px;opacity:.55;margin-bottom:2px}
.ct-d{position:relative;aspect-ratio:1/1.1;border:none;border-radius:10px;background:#eef2f4;color:#111;font-family:inherit;cursor:pointer;padding:0;overflow:hidden;background-size:cover;background-position:center;transition:transform .12s}
.ct-d:hover{transform:scale(1.05)}
.ct-d span{position:absolute;top:4px;left:6px;font-size:11px;font-weight:bold}
.ct-d.leido{background-color:var(--turquesa);color:#fff}
.ct-d.fin{background-color:#f2b134;color:#fff;box-shadow:inset 0 0 0 2px #e08a00}
.ct-d.cover,.ct-d.cover:disabled{opacity:1 !important;background-size:cover !important;background-position:center !important}
.ct-d.cover span{background:rgba(0,0,0,.68);color:#fff;padding:1px 5px;border-radius:6px}
.ct-d.hoy{outline:2px solid #111;outline-offset:1px}
.ct-d:disabled:not(.cover){opacity:.35;cursor:default}
.ct-d:disabled:hover{transform:none}
.ct-n{position:absolute;right:4px;bottom:3px;font-style:normal;font-size:10px;background:rgba(0,0,0,.65);color:#fff;border-radius:8px;padding:0 5px}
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
    $('ctMeta').innerHTML = `<div class="ct-card ct-goal">
      <svg viewBox="0 0 100 100" class="ct-ring"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--celeste)" stroke-width="12"/><circle cx="50" cy="50" r="42" fill="none" stroke="var(--turquesa)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(p * 263.9).toFixed(1)} 263.9" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" font-size="22" font-weight="bold" fill="#111">${t}/${m}</text></svg>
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
    else if (acc === 'findel') { A().terminados = A().terminados.filter(t => t.id !== id); sv(); pintarMeta(); }
    pintarMes();
  };

  const refrescar = () => { sv(); pintarMeta(); pintarMes(); if (dia) pintarDia(); };

  function agregarFin(libro, pag, fecha) {
    const a = A();
    if (a.terminados.some(t => t.libro.toLowerCase() === libro.toLowerCase())) { alert('Ese libro ya está marcado como terminado este año.'); return false; }
    a.terminados.push({ id: nid(), libro, fecha, pag: Number(pag) || 0 });
    return true;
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

  function pintar() { pintarAnio(); pintarMeta(); pintarMes(); }
  alMostrar.control = pintar;
  pintar();
})();