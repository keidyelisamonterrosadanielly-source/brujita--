(async () => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const IC = {
    cerrar: svg('<path d="M6 6l6 6-6 6M12 6l6 6-6 6"/>'),
    ampliar: svg('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>'),
    abrir: svg('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'),
    archivo: svg('<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>')
  };

  const EST = {
    materia: [['cursando', 'Cursando', '#e3d9f7'], ['aprobado', 'Aprobado', '#cdeed8'], ['examen', 'A examen', '#f9cccc'], ['porcursar', 'Por cursar', '#cfe6f8']],
    tarea: [['sin', 'Sin empezar', '#e2e2e2'], ['prog', 'En progreso', '#cfe6f8'], ['listo', 'Listo', '#cdeed8']],
    estudio: [['sin', 'Sin empezar', '#f9cccc'], ['est', 'Estudiando', '#fff0a3'], ['listo', 'Listo', '#cdeed8']]
  };
  const PLURAL = ['Cursando', 'Aprobadas', 'A examen', 'Por cursar'];
  const COL = ['#b8e6cf', '#dccdf5', '#ffd9a0', '#ffc2c2', '#bfe0f7', '#f7c6dc', '#d5ecb0', '#cfd8dc'];

  // Columnas: [campo, título, tipo, estados]  (t=texto, m=materia, d=fecha, s=estado, n=número)
  const ACT = [['nombre', 'Actividad', 't'], ['materia', 'Materia', 'm'], ['fecha', 'Fecha de entrega', 'd'], ['estado', 'Estado', 's', 'tarea'], ['pct', 'Valor %', 'n'], ['url', 'URL', 't']];
  const T = {
    materias: ['Materias', [['nombre', 'Materia', 't'], ['estado', 'Estado', 's', 'materia'], ['horario', 'Horario', 't'], ['salon', 'Salón', 't'], ['contacto', 'Contacto del profesor', 't'], ['carpeta', 'Carpeta de drive', 't']]],
    tareas: ['Tareas', ACT],
    proyectos: ['Proyectos', ACT],
    examenes: ['Exámenes', [['nombre', 'Nombre', 't'], ['materia', 'Materia', 'm'], ['fecha', 'Fecha del examen', 'd'], ['estado', 'Estudió', 's', 'estudio'], ['nota', 'Calificación', 'n'], ['pct', 'Valor %', 'n']]]
  };
  const DEF = {
    materias: { estado: 'cursando', horario: '', salon: '', contacto: '', carpeta: '', c1: '', c2: '', c3: '' },
    tareas: { materia: '', fecha: '', estado: 'sin', pct: '', url: '' },
    proyectos: { materia: '', fecha: '', estado: 'sin', pct: '', url: '' },
    examenes: { materia: '', fecha: '', estado: 'sin', nota: '', pct: '' }
  };

  const nuevoSem = (id, nombre) => ({ id, nombre, materias: [], tareas: [], proyectos: [], examenes: [] });
  let D = await bdGet('notasU', null);
  if (!D) D = { actual: 's1', sems: [nuevoSem('s1', 'Semestre 2027-1')] };
  let vista = null, vq = '', vf = '', vo = '', vd = 1, peek = null, tmr;

  const sem = () => D.sems.find(s => s.id === D.actual) || D.sems[0];
  const mat = id => sem().materias.find(m => m.id === id);
  const estInfo = (k, v) => EST[k].find(e => e[0] === v) || EST[k][0];
  const salvar = () => bdSet('notasU', D);
  const lento = () => { clearTimeout(tmr); tmr = setTimeout(salvar, 400); };
  const tag = (txt, color) => `<span class="nt-tag" style="background:${color}">${esc(txt)}</span>`;

  // ---------- Estilos de este panel ----------
  const st = document.createElement('style');
  st.textContent = `
.nt-sel,.nt-nom{padding:9px 12px;border:1px solid var(--celeste);border-radius:8px;background:#fff;font-size:14px}
.nt-res{display:flex;gap:20px;flex-wrap:wrap;margin-bottom:28px}
.nt-card{background:#fff;border-radius:12px;padding:16px;box-shadow:0 2px 8px rgba(0,0,0,.1)}
.nt-card.c1{width:290px}
.nt-card.c2{flex:1;min-width:340px}
.nt-card h3{margin:0 0 10px;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:var(--turquesa)}
.nt-rf{display:flex;justify-content:space-between;padding:10px 12px;margin-bottom:6px;border-radius:6px;font-size:13px;font-weight:bold;text-transform:uppercase}
.nt-rf.prom{background:#e8b3d1}
.nt-corte{display:grid;grid-template-columns:minmax(120px,1.4fr) repeat(3,minmax(64px,1fr));gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--celeste);font-size:13px}
.nt-corte.cab{font-weight:bold;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:var(--turquesa)}
.nt-corte input{width:100%;box-sizing:border-box;padding:7px;border:1px solid var(--celeste);border-radius:6px;text-align:center;background:#fff}
.nt-tag{display:inline-block;justify-self:start;padding:2px 10px;border-radius:5px;font-size:13px;font-weight:600;color:#111}
.nt-bloque{margin-bottom:34px}
.nt-tit{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.nt-nombre-t{border:none;background:none;padding:2px 6px;font-size:24px;font-weight:bold;color:#111;cursor:pointer;border-radius:6px}
.nt-nombre-t:hover{background:rgba(0,0,0,.07)}
.nt-cnt{opacity:.5;font-size:14px}
.nt-tabla{overflow-x:auto;background:#fff;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.08);margin-bottom:10px}
.nt-fila{display:grid;align-items:center;border-bottom:1px solid var(--celeste)}
.nt-fila.cab{background:var(--turquesa);color:#fff;font-size:12px;letter-spacing:1px;text-transform:uppercase}
.nt-fila.cab .nt-c{padding:10px 8px}
.nt-c{padding:4px 6px;min-width:0}
.nt-c input,.nt-c select{width:100%;box-sizing:border-box;padding:7px;border:1px solid transparent;border-radius:6px;background:transparent;font-size:14px}
.nt-c input:hover,.nt-c input:focus{border-color:var(--celeste);outline:none;background:#fff}
.nt-c select.nt-pill{width:auto;max-width:100%;border-radius:12px;padding:5px 10px;font-weight:600;cursor:pointer}
.nt-primera{display:flex;align-items:center;gap:4px}
.nt-primera input{flex:1;font-weight:bold}
.nt-doc{display:flex;opacity:.5}
.nt-acc{display:flex;justify-content:center}
.nt-acc button,.nt-ir{border:none;background:none;cursor:pointer;opacity:.5;color:#111;display:flex;padding:4px}
.nt-acc button:hover,.nt-ir:hover{opacity:1}
.nt-ruta{display:flex;align-items:center;gap:14px;font-size:14px}
.nt-h{font-size:34px;margin:10px 0 16px;color:#111}
.nt-herr{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:16px}
.nt-peek{position:fixed;top:0;right:0;height:100vh;width:min(560px,100vw);background:#fff;box-shadow:-8px 0 30px rgba(0,0,0,.25);transform:translateX(105%);transition:.25s;z-index:20;overflow-y:auto;padding:20px 28px;box-sizing:border-box}
.nt-peek.abierto{transform:none}
.nt-peek.ancho{width:min(900px,100vw)}
.nt-peek-cab{display:flex;gap:6px;margin-bottom:10px}
.nt-peek-cab button{border:none;background:none;cursor:pointer;color:#111;opacity:.6;padding:6px;border-radius:6px;display:flex}
.nt-peek-cab button:hover{opacity:1;background:rgba(0,0,0,.07)}
.nt-ptit{width:100%;box-sizing:border-box;border:none;outline:none;font-size:34px;font-weight:bold;margin:6px 0 18px;padding:0;background:transparent}
.nt-prop{display:grid;grid-template-columns:170px 1fr auto;gap:10px;align-items:center;margin-bottom:8px;font-size:14px}
.nt-prop label{opacity:.7}
.nt-peek h3{margin:24px 0 10px;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:var(--turquesa)}
.nt-apuntes{min-height:260px}`;
  document.head.append(st);

  // ---------- Estructura ----------
  $('notas').innerHTML = `
    <div class="panel-cab">
      <select id="ntSem" class="nt-sel"></select>
      <input id="ntNom" class="nt-nom" placeholder="Nombre del semestre">
      <button id="ntNuevo" class="btn-principal">+ Semestre</button>
      <button id="ntDelSem" class="btn-borrar">Borrar semestre</button></div>
    <div id="ntCuerpo"></div>
    <aside id="ntPeek" class="nt-peek"></aside>`;

  // ---------- Resumen y notas de corte (las escribes tú) ----------
  const num = v => (v === '' || v == null || isNaN(Number(v))) ? null : Number(v);
  function promedio() {
    const v = sem().materias.flatMap(m => [m.c1, m.c2, m.c3]).map(num).filter(x => x !== null);
    return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(2) : '—';
  }
  const pintarProm = () => { const e = $('ntProm'); if (e) e.textContent = promedio(); };

  function pintarResumen() {
    const R = $('ntRes');
    if (!R) return;
    const ms = sem().materias;
    R.innerHTML = `<div class="nt-card c1"><h3>Resumen</h3>
        ${EST.materia.map((e, i) => `<div class="nt-rf" style="background:${e[2]}"><span>${PLURAL[i]}</span><b>${ms.filter(m => m.estado === e[0]).length}</b></div>`).join('')}
        <div class="nt-rf prom"><span>Promedio nota</span><b id="ntProm"></b></div></div>
      <div class="nt-card c2"><h3>Cuánto me falta</h3>
        <div class="nt-corte cab"><span>Materia</span><span>Corte 1</span><span>Corte 2</span><span>Corte 3</span></div>
        <div id="ntCortes"></div></div>`;
    pintarProm();
    const C = $('ntCortes');
    if (!ms.length) C.innerHTML = '<div class="vacio-msg">Agrega tus materias abajo.</div>';
    ms.forEach(m => {
      const r = document.createElement('div');
      r.className = 'nt-corte';
      r.innerHTML = tag(m.nombre || 'Sin nombre', m.color) + ['c1', 'c2', 'c3'].map(k => `<input type="number" step="any" min="0" placeholder="—" data-k="${k}">`).join('');
      r.querySelectorAll('input').forEach(i => {
        i.value = m[i.dataset.k] ?? '';
        i.oninput = () => { m[i.dataset.k] = i.value; lento(); pintarProm(); };
      });
      C.append(r);
    });
  }

  function renombrar(it) {
    document.querySelectorAll(`#ntCuerpo option[value="${it.id}"]`).forEach(o => o.textContent = it.nombre || 'Sin nombre');
    pintarResumen();
  }

  // ---------- Celdas editables ----------
  function celda(tk, it, [campo, , tipo, est], dePeek) {
    let el;
    const cambio = () => { lento(); if (tk === 'materias') pintarResumen(); if (dePeek) cuerpo(); };
    if (tipo === 's') {
      el = document.createElement('select');
      el.className = 'nt-pill';
      el.innerHTML = EST[est].map(e => `<option value="${e[0]}">${e[1]}</option>`).join('');
      el.value = it[campo];
      const col = () => el.style.background = estInfo(est, el.value)[2];
      col();
      el.onchange = () => { it[campo] = el.value; col(); cambio(); };
    } else if (tipo === 'm') {
      el = document.createElement('select');
      el.className = 'nt-pill';
      el.innerHTML = '<option value="">—</option>' + sem().materias.map(m => `<option value="${m.id}">${esc(m.nombre || 'Sin nombre')}</option>`).join('');
      el.value = it[campo] ?? '';
      const col = () => el.style.background = mat(el.value)?.color || 'transparent';
      col();
      el.onchange = () => { it[campo] = el.value; col(); cambio(); };
    } else {
      el = document.createElement('input');
      el.type = tipo === 'd' ? 'date' : tipo === 'n' ? 'number' : 'text';
      if (tipo === 'n') el.step = 'any';
      el.value = it[campo] ?? '';
      el.oninput = () => { it[campo] = el.value; if (tk === 'materias' && campo === 'nombre') renombrar(it); cambio(); };
    }
    return el;
  }

  // ---------- Tabla ----------
  function tabla(tk, lista) {
    const cols = T[tk][1];
    const g = `grid-template-columns:repeat(${cols.length},minmax(140px,1fr)) 76px;min-width:${cols.length * 140 + 76}px`;
    const w = document.createElement('div');
    w.className = 'nt-tabla';
    const cab = document.createElement('div');
    cab.className = 'nt-fila cab';
    cab.style.cssText = g;
    cab.innerHTML = cols.map(c => `<div class="nt-c">${c[1]}</div>`).join('') + '<div></div>';
    w.append(cab);
    if (!lista.length) w.insertAdjacentHTML('beforeend', '<div class="vacio-msg">Nada por aquí todavía.</div>');
    lista.forEach(it => {
      const r = document.createElement('div');
      r.className = 'nt-fila';
      r.style.cssText = g;
      cols.forEach((c, i) => {
        const d = document.createElement('div');
        d.className = 'nt-c' + (i === 0 ? ' nt-primera' : '');
        if (i === 0) d.innerHTML = `<span class="nt-doc">${IC.archivo}</span>`;
        d.append(celda(tk, it, c, false));
        r.append(d);
      });
      const a = document.createElement('div');
      a.className = 'nt-acc';
      a.innerHTML = `<button title="Abrir">${IC.abrir}</button><button title="Borrar">${ICONOS.borrar}</button>`;
      a.children[0].onclick = () => { peek = { t: tk, id: it.id }; pintarPeek(); };
      a.children[1].onclick = () => borrar(tk, it);
      r.append(a);
      w.append(r);
    });
    return w;
  }

  function nuevo(tk) {
    const it = { id: nid(), nombre: '', apuntes: '', ...DEF[tk] };
    if (tk === 'materias') it.color = COL[sem().materias.length % COL.length];
    sem()[tk].push(it);
    salvar();
    peek = { t: tk, id: it.id };
    pintar();
    $('pkT').focus();
  }
  function borrar(tk, it) {
    if (!confirm('¿Seguro que quieres borrar esto?')) return;
    sem()[tk] = sem()[tk].filter(x => x !== it);
    if (peek && peek.id === it.id) peek = null;
    salvar();
    pintar();
  }

  // ---------- Vista normal: resumen + 4 tablas ----------
  function bloque(tk) {
    const b = document.createElement('section');
    b.className = 'nt-bloque';
    b.innerHTML = `<div class="nt-tit"><button class="nt-nombre-t" title="Ver todo">${T[tk][0]}</button><span class="nt-cnt">${sem()[tk].length}</span><button class="btn-principal">+ Nueva</button></div>`;
    b.querySelector('.nt-nombre-t').onclick = () => { vista = tk; vq = vf = vo = ''; vd = 1; cuerpo(); };
    b.querySelector('.btn-principal').onclick = () => nuevo(tk);
    b.append(tabla(tk, sem()[tk]));
    return b;
  }

  // ---------- Vista general de una tabla (buscar, filtrar, ordenar) ----------
  function vistaCompleta(tk) {
    const [titulo, cols] = T[tk], est = cols.find(c => c[2] === 's');
    const c = document.createElement('div');
    c.innerHTML = `<div class="nt-ruta"><button class="btn-principal" id="vV">← Volver</button><span>Notas / ${titulo}</span></div>
      <h2 class="nt-h">${titulo}</h2>
      <div class="nt-herr">
        <label class="buscador">${ICONOS.lupa}<input id="vQ" placeholder="Buscar..."></label>
        <select id="vF" class="nt-sel"><option value="">Todos los estados</option>${EST[est[3]].map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select>
        <select id="vO" class="nt-sel"><option value="">Orden original</option>${cols.map(x => `<option value="${x[0]}">Ordenar por ${x[1]}</option>`).join('')}</select>
        <button class="btn-principal" id="vD"></button>
        <button class="btn-principal" id="vN">+ Nueva</button>
      </div><div id="ntTab"></div>`;
    const q = c.querySelector('#vQ'), f = c.querySelector('#vF'), o = c.querySelector('#vO'), d = c.querySelector('#vD');
    q.value = vq; f.value = vf; o.value = vo;
    const val = (it, [k, , t, e]) => t === 'm' ? (mat(it[k])?.nombre || '') : t === 's' ? estInfo(e, it[k])[1] : t === 'n' ? (parseFloat(it[k]) || 0) : String(it[k] || '').toLowerCase();
    const pintarTab = () => {
      d.textContent = vd > 0 ? '↑ Ascendente' : '↓ Descendente';
      let L = sem()[tk].filter(x => cols.map(cc => String(val(x, cc))).join(' ').toLowerCase().includes(vq.toLowerCase()) && (!vf || x.estado === vf));
      const col = cols.find(cc => cc[0] === vo);
      if (col) L = [...L].sort((a, b) => { const x = val(a, col), y = val(b, col); return (x > y ? 1 : x < y ? -1 : 0) * vd; });
      const z = c.querySelector('#ntTab');
      z.innerHTML = '';
      z.append(tabla(tk, L));
    };
    q.oninput = () => { vq = q.value; pintarTab(); };
    f.onchange = () => { vf = f.value; pintarTab(); };
    o.onchange = () => { vo = o.value; pintarTab(); };
    d.onclick = () => { vd *= -1; pintarTab(); };
    c.querySelector('#vV').onclick = () => { vista = null; cuerpo(); };
    c.querySelector('#vN').onclick = () => { vq = vf = ''; nuevo(tk); };
    pintarTab();
    return c;
  }

  function cuerpo() {
    const C = $('ntCuerpo');
    C.innerHTML = '';
    if (vista) { C.append(vistaCompleta(vista)); return; }
    const r = document.createElement('div');
    r.id = 'ntRes';
    r.className = 'nt-res';
    C.append(r);
    pintarResumen();
    ['materias', 'tareas', 'proyectos', 'examenes'].forEach(k => C.append(bloque(k)));
  }

  // ---------- Panel lateral (se abre al tocar una fila) ----------
  function pintarPeek() {
    const P = $('ntPeek'), it = peek && sem()[peek.t].find(x => x.id === peek.id);
    P.classList.toggle('abierto', !!it);
    if (!it) { P.innerHTML = ''; return; }
    const cols = T[peek.t][1];
    P.innerHTML = `<div class="nt-peek-cab"><button id="pkX" title="Cerrar">${IC.cerrar}</button><button id="pkW" title="Ampliar">${IC.ampliar}</button></div>
      <input id="pkT" class="nt-ptit" placeholder="Sin título">
      <div id="pkP"></div>
      <h3>Apuntes</h3><div class="barra" id="pkB"></div>
      <div id="pkA" class="hoja nt-apuntes" contenteditable></div>`;
    $('pkX').onclick = () => { peek = null; pintarPeek(); };
    $('pkW').onclick = () => P.classList.toggle('ancho');
    const t = $('pkT');
    t.value = it.nombre;
    t.oninput = () => { it.nombre = t.value; if (peek.t === 'materias') renombrar(it); lento(); cuerpo(); };
    cols.slice(1).forEach(c => {
      const f = document.createElement('div');
      f.className = 'nt-prop';
      f.innerHTML = `<label>${c[1]}</label>`;
      f.append(celda(peek.t, it, c, true));
      if (c[0] === 'url' || c[0] === 'carpeta') {
        const b = document.createElement('button');
        b.className = 'nt-ir'; b.title = 'Abrir enlace'; b.innerHTML = IC.abrir;
        b.onclick = () => { const v = (it[c[0]] || '').trim(); if (v) window.open(/^https?:/.test(v) ? v : 'https://' + v, '_blank'); };
        f.append(b);
      }
      $('pkP').append(f);
    });
    const A = $('pkA');
    A.innerHTML = it.apuntes;
    A.oninput = () => { it.apuntes = A.innerHTML; lento(); };
    [['<b>B</b>', 'bold'], ['<i>I</i>', 'italic'], ['<u>U</u>', 'underline'], ['• Lista', 'insertUnorderedList']].forEach(([h, cmd]) => {
      const b = document.createElement('button');
      b.innerHTML = h;
      b.onmousedown = e => e.preventDefault();
      b.onclick = () => { document.execCommand(cmd); A.dispatchEvent(new Event('input')); };
      $('pkB').append(b);
    });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && peek) { peek = null; pintarPeek(); } });

  // ---------- Semestres ----------
  function pintar() {
    $('ntSem').innerHTML = D.sems.map(s => `<option value="${s.id}">${esc(s.nombre)}</option>`).join('');
    $('ntSem').value = sem().id;
    $('ntNom').value = sem().nombre;
    $('ntDelSem').disabled = D.sems.length < 2;
    cuerpo();
    pintarPeek();
  }
  $('ntSem').onchange = e => { D.actual = e.target.value; vista = null; peek = null; salvar(); pintar(); };
  $('ntNom').oninput = e => { sem().nombre = e.target.value; lento(); $('ntSem').selectedOptions[0].textContent = e.target.value; };
  $('ntNuevo').onclick = () => {
    const s = nuevoSem(nid(), 'Semestre nuevo');
    D.sems.push(s); D.actual = s.id; vista = null; peek = null;
    salvar(); pintar();
    $('ntNom').focus(); $('ntNom').select();
  };
  $('ntDelSem').onclick = () => {
    if (!confirm('¿Borrar este semestre con todas sus materias, tareas, proyectos y exámenes?')) return;
    D.sems = D.sems.filter(s => s.id !== sem().id);
    D.actual = D.sems[0].id; vista = null; peek = null;
    salvar(); pintar();
  };

  pintar();
})();