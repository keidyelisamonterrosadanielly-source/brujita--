(() => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dos = n => String(n).padStart(2, '0');
  const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const hoy = new Date();
  const iso = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  const nuevo = meta => ({ meta, sesiones: [], terminados: [] });

  let C = leer('control', null);
  if (!C || !C.anios) C = { actual: '2027', anios: { '2027': nuevo(20) } };
  const A = () => C.anios[C.actual];
  const sv = () => guardar('control', C);
  const mesInicial = () => Number(C.actual) === hoy.getFullYear() ? hoy.getMonth() : 0;
  let mes = mesInicial();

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
.ct-chk{display:flex;align-items:center;gap:6px;font-size:14px;cursor:pointer}
.ct-nav{display:flex;align-items:center;gap:16px;margin-bottom:14px;flex-wrap:wrap}
.ct-nav h2{margin:0;font-size:30px;letter-spacing:1px;color:#111;min-width:190px}
.ct-flecha{width:38px;height:38px;border:none;border-radius:50%;background:#fff;color:var(--turquesa);cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.1)}
.ct-flecha:disabled{opacity:.3;cursor:default}
.ct-chart{display:flex;gap:2px;align-items:flex-end}
.ct-col{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center}
.ct-barw{height:150px;width:100%;display:flex;align-items:flex-end}
.ct-bar{width:70%;margin:0 auto;background:var(--turquesa);border-radius:4px 4px 0 0}
.ct-col span{font-size:10px;opacity:.6;margin-top:4px}
.ct-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;margin-bottom:20px}
.ct-stat{background:#fff;border-radius:14px;padding:16px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.08)}
.ct-stat small{display:block;font-size:13px;opacity:.7}
.ct-stat b{display:block;margin-top:6px;font-size:24px;color:var(--turquesa)}
.ct-fila{display:flex;align-items:center;gap:12px;padding:10px;margin-bottom:6px;border-radius:8px;background:var(--fondo);border-left:5px solid var(--celeste);font-size:14px}
.ct-fila span{flex:1;min-width:0}
.ct-fila button{border:none;background:none;cursor:pointer;color:#111;opacity:.5;display:flex;padding:4px}
.ct-fila button:hover{opacity:1}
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
      <h3>Registrar lectura</h3>
      <div class="ct-form">
        <input id="ctLibro" list="ctLibros" class="ct-in" placeholder="¿Qué libro leíste?">
        <input id="ctPag" type="number" min="0" class="ct-in" placeholder="Páginas">
        <input id="ctFecha" type="date" class="ct-in">
      </div>
      <div class="ct-form2">
        <label class="ct-chk"><input id="ctFin" type="checkbox"> Terminé este libro</label>
        <button id="ctGuardar" class="btn-principal">Guardar lectura</button>
      </div>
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

  // ---------- Estadísticas del mes ----------
  function pintarMes() {
    const a = A(), pre = `${C.actual}-${dos(mes + 1)}`;
    const dias = new Date(Number(C.actual), mes + 1, 0).getDate();
    const ses = a.sesiones.filter(s => s.fecha.startsWith(pre));
    const pg = Array(dias).fill(0);
    ses.forEach(s => { const d = Number(s.fecha.slice(8, 10)) - 1; if (d >= 0 && d < dias) pg[d] += s.pag; });
    const mx = Math.max(1, ...pg), totP = pg.reduce((x, y) => x + y, 0), dl = pg.filter(v => v > 0).length;
    const leidos = a.terminados.filter(t => t.fecha.startsWith(pre));
    const barras = pg.map((v, i) => `<div class="ct-col" title="${i + 1} de ${MESES[mes]}: ${v} págs"><div class="ct-barw"><div class="ct-bar" style="height:${v ? Math.max(4, v / mx * 100) : 1}%"></div></div><span>${i + 1}</span></div>`).join('');
    const listaSes = [...ses].sort((x, y) => y.fecha.localeCompare(x.fecha)).map(s => `<div class="ct-fila"><span>${s.fecha.slice(8)}/${s.fecha.slice(5, 7)} · ${esc(s.libro)} · ${s.pag} págs</span><button data-a="sesdel" data-id="${s.id}" title="Borrar">${ICONOS.borrar}</button></div>`).join('');

    $('ctMes').innerHTML = `
      <div class="ct-nav">
        <button class="ct-flecha" data-a="prev" ${mes === 0 ? 'disabled' : ''} title="Mes anterior">${ICONOS.izq}</button>
        <h2>${MESES[mes]} ${C.actual}</h2>
        <button class="ct-flecha" data-a="next" ${mes === 11 ? 'disabled' : ''} title="Mes siguiente">${ICONOS.der}</button>
      </div>
      <div class="ct-card"><h3>Lectura diaria (páginas)</h3><div class="ct-chart">${barras}</div></div>
      <div class="ct-stats">
        <div class="ct-stat"><small>Páginas leídas</small><b>${totP}</b></div>
        <div class="ct-stat"><small>Días de lectura</small><b>${dl} / ${dias}</b></div>
        <div class="ct-stat"><small>Promedio diario</small><b>${Math.round(totP / dias)} págs</b></div>
      </div>
      <div class="ct-card"><h3>Libros leídos este mes</h3>
        ${leidos.map(t => `<div class="ct-fila"><span>${esc(t.libro)} · terminado el ${t.fecha.slice(8)}/${t.fecha.slice(5, 7)}</span><button data-a="findel" data-id="${t.id}" title="Quitar">${ICONOS.borrar}</button></div>`).join('') || '<div class="vacio-msg">No hay libros terminados este mes.</div>'}</div>
      <div class="ct-card"><h3>Lecturas de ${MESES[mes]}</h3>${listaSes || '<div class="vacio-msg">No hay lecturas registradas este mes.</div>'}</div>`;
  }

  $('ctMes').onclick = e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = A(), { a: acc, id } = b.dataset;
    if (acc === 'prev' && mes > 0) mes--;
    else if (acc === 'next' && mes < 11) mes++;
    else if (acc === 'sesdel') { a.sesiones = a.sesiones.filter(s => s.id !== id); sv(); }
    else if (acc === 'findel') { a.terminados = a.terminados.filter(t => t.id !== id); sv(); pintarMeta(); }
    pintarMes();
  };

  // ---------- Registrar lectura ----------
  $('ctGuardar').onclick = () => {
    const libro = $('ctLibro').value.trim(), pag = Number($('ctPag').value) || 0, fecha = $('ctFecha').value, fin = $('ctFin').checked;
    if (!libro || !fecha || (!pag && !fin)) return alert('Escribe el libro y las páginas que leíste.');
    const a = A();
    if (pag) a.sesiones.push({ id: nid(), fecha, libro, pag });
    if (fin && !a.terminados.some(t => t.libro.toLowerCase() === libro.toLowerCase())) a.terminados.push({ id: nid(), libro, fecha });
    sv();
    $('ctLibro').value = $('ctPag').value = '';
    $('ctFin').checked = false;
    mes = Number(fecha.slice(5, 7)) - 1;
    pintarMeta(); pintarMes();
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