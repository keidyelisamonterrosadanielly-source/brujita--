(() => {
  const iniciar = () => {
    const sec = $('convocatorias');
    if (!sec) return;

    const dos = n => String(n).padStart(2, '0');
    const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const hoy = new Date();
    const hoyISO = `${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;
    const anioBase = Math.max(2027, hoy.getFullYear());
    const esc = s => String(s || '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

    let data = leer('convocatoriasData', { anio: anioBase, extras: [], posters: {}, items: [] });
    if (!data || typeof data !== 'object') data = {};
    data.extras = Array.isArray(data.extras) ? data.extras : [];
    data.posters = data.posters && typeof data.posters === 'object' ? data.posters : {};
    data.items = Array.isArray(data.items) ? data.items : [];

    let anioActual = Number(data.anio) || anioBase;
    let filtro = '';
    let posterFileId = null;
    let posterEditId = null;

    const guardarTodo = () => {
      data.anio = anioActual;
      guardar('convocatoriasData', data);
    };

    const listaAnios = () => {
      const s = new Set([anioBase, anioActual, ...data.extras.map(Number)]);
      Object.keys(data.posters).forEach(a => s.add(Number(a)));
      data.items.forEach(it => { if (it.anio) s.add(Number(it.anio)); });
      return [...s].filter(a => a > 1999 && a < 2200).sort((a, b) => a - b);
    };

    const st = document.createElement('style');
    st.textContent = `
#convocatorias,.cv-modal{--p:var(--papel,#fff);--t:var(--tinta,#232326);--a:var(--acento,#2a9d9a);--l:color-mix(in srgb,var(--t) 16%,transparent);--s:color-mix(in srgb,var(--a) 20%,var(--p));color:var(--t)}
:root[data-tema=oscuro] :is(#convocatorias,.cv-modal){color-scheme:dark}
#convocatorias.activa{display:flex;flex-direction:column;gap:18px}
#convocatorias :is(input,select,button),.cv-modal :is(input,textarea,button){font-family:inherit;color:var(--t)}
.cv-top-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding-right:56px}
.cv-top-bar h2{margin:0 auto 0 0;font-size:28px;color:var(--t)}
.cv-anio-sel,.cv-mas-anio{padding:8px 14px;border:1px solid var(--l);border-radius:999px;background:var(--p);cursor:pointer;font-weight:600}
.cv-galeria{display:flex;gap:16px;overflow-x:auto;padding:8px 2px 14px;border-bottom:1px solid var(--l)}
.cv-add-box,.cv-poster{width:112px;height:152px;border-radius:14px;flex-shrink:0;cursor:pointer;transition:transform .18s}
.cv-add-box{border:2px dashed var(--a);background:var(--s);font-size:32px}
.cv-poster{position:relative;overflow:hidden;background:var(--s) center/cover no-repeat;box-shadow:0 6px 16px #0003;border:0;padding:0}
.cv-add-box:hover,.cv-poster:hover{transform:translateY(-4px)}
.cv-poster-badge{position:absolute;left:0;right:0;bottom:0;padding:6px 8px;background:#000b;color:#fff;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#convocatorias .cv-panel{background:var(--p);border:1px solid var(--l);border-radius:20px;padding:18px;box-shadow:0 8px 24px #0000000d}
.cv-toolbar{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.cv-toolbar-izq{display:flex;align-items:center;gap:10px}
.cv-cnt{min-width:30px;padding:4px 8px;border-radius:999px;background:var(--s);text-align:center;font-weight:700}
#convocatorias .cv-btn-nueva,.cv-modal .cv-btn-pri{border:0;border-radius:999px;background:var(--t);color:var(--p);padding:9px 18px;font-weight:700;cursor:pointer}
.cv-buscar{display:flex;align-items:center;gap:8px;border:1px solid var(--l);border-radius:999px;padding:7px 14px}
#convocatorias .cv-buscar input{border:0;outline:0;background:transparent;width:180px}
.cv-buscar:focus-within{border-color:var(--a)}
.cv-tabla-wrap{overflow-x:auto}
.cv-tabla{width:100%;min-width:860px;border-collapse:separate;border-spacing:0}
#convocatorias .cv-tabla th{background:var(--s);color:var(--t)!important;font-size:13px;text-align:left;padding:12px}
.cv-tabla th:first-child{border-radius:12px 0 0 12px}.cv-tabla th:last-child{border-radius:0 12px 12px 0}
.cv-tabla td{padding:10px 6px;border-bottom:1px solid var(--l)}
.cv-tabla tr.vence-pronto td:first-child{box-shadow:inset 4px 0 #e67e22}
.cv-tabla tr.vencida td:first-child{box-shadow:inset 4px 0 #d64535}
#convocatorias .cv-tabla :is(.cv-in,.cv-sel){width:100%;box-sizing:border-box;border:1px solid transparent;border-radius:8px;padding:7px 8px;background:transparent}
#convocatorias .cv-tabla :is(.cv-in,.cv-sel):is(:hover,:focus){border-color:var(--a)}
#convocatorias .cv-tabla .cv-sel{border-radius:999px;background:var(--s);font-weight:600}
.cv-sel option{background:var(--p);color:var(--t)}
.cv-tabla tr[data-estado="Completado"] .cv-in{opacity:.55}
.cv-acciones{display:flex;gap:4px;justify-content:flex-end}
.cv-ic-btn{border:0;background:transparent;cursor:pointer;padding:6px;border-radius:8px;display:flex}
.cv-ic-btn:hover{background:var(--s)}
.cv-vacio{text-align:center;padding:26px!important;opacity:.65}
.cv-modal{width:min(540px,94vw);background:var(--p)}
.cv-form{display:flex;flex-direction:column;gap:12px;margin-top:10px}
.cv-form label{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:700}
.cv-form :is(input,textarea){border:1px solid var(--l);border-radius:10px;padding:10px 12px;font-size:14px;background:var(--p)}
.cv-form textarea{min-height:140px;resize:vertical}
.cv-form-act{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
.cv-btn-sec{border:1px solid var(--l);background:var(--p);border-radius:999px;padding:9px 14px;cursor:pointer}`;
    document.head.append(st);

    sec.innerHTML = `
      <div class="cv-top-bar">
        <h2>Convocatorias</h2>
        <select id="cvAnioSel" class="cv-anio-sel" aria-label="Año"></select>
        <button type="button" id="cvMasAnio" class="cv-mas-anio">+ Año</button>
      </div>
      <div id="cvGaleria" class="cv-galeria"></div>
      <div class="cv-panel">
        <div class="cv-toolbar">
          <div class="cv-toolbar-izq">
            <button type="button" id="cvNueva" class="cv-btn-nueva">+ Nueva</button>
            <span id="cvCnt" class="cv-cnt">0</span>
          </div>
          <label class="cv-buscar">${ICONOS.lupa}<input type="search" id="cvBuscar" placeholder="Buscar..."></label>
        </div>
        <div class="cv-tabla-wrap">
          <table class="cv-tabla">
            <thead><tr><th>Nombre</th><th>Fecha de inicio</th><th>Fecha de fin</th><th>Estado</th><th>Fecha límite</th><th>URL</th><th></th></tr></thead>
            <tbody id="cvCuerpo"></tbody>
          </table>
        </div>
      </div>
      <input type="file" id="cvPosterFile" accept="image/*" hidden>`;

    const posterFile = $('cvPosterFile');
    const VP = ventana(`${cabModal('Detalle de convocatoria')}
      <div class="cv-form">
        <label>Título<input id="vpTit" placeholder="Ej. Beca / Curso / Hackathon"></label>
        <label>Notas sobre esta convocatoria<textarea id="vpNota" placeholder="Requisitos, fechas clave, links, ideas..."></textarea></label>
        <div class="cv-form-act">
          <button type="button" class="cv-btn-sec" id="vpCambiar">Cambiar imagen</button>
          <button type="button" class="cv-btn-sec" id="vpBorrar">Borrar</button>
          <button type="button" class="cv-btn-pri" id="vpGuardar">Guardar</button>
        </div>
      </div>`, 'cv-modal');

    const posterActual = () => (data.posters[anioActual] || []).find(x => x.id === posterEditId);

    const abrirPoster = id => {
      posterEditId = id;
      const p = posterActual();
      if (!p) return;
      $('vpTit').value = p.titulo || '';
      $('vpNota').value = p.nota || '';
      VP.abrir();
    };

    $('vpGuardar').onclick = () => {
      const p = posterActual();
      if (!p) return;
      p.titulo = $('vpTit').value.trim();
      p.nota = $('vpNota').value;
      guardarTodo();
      pintarGaleria();
      VP.cerrar();
    };
    $('vpCambiar').onclick = () => { posterFileId = posterEditId; posterFile.click(); };
    $('vpBorrar').onclick = () => {
      if (!confirm('¿Borrar esta imagen de convocatoria?')) return;
      data.posters[anioActual] = (data.posters[anioActual] || []).filter(x => x.id !== posterEditId);
      guardarTodo();
      pintarGaleria();
      VP.cerrar();
    };

    posterFile.onchange = e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      leerImagen(f, 700, 0.82, url => {
        const lista = data.posters[anioActual] = data.posters[anioActual] || [];
        if (posterFileId) {
          const p = lista.find(x => x.id === posterFileId);
          if (p) p.img = url;
          posterFileId = null;
        } else {
          lista.push({ id: nid(), img: url, titulo: '', nota: '', fecha: hoyISO });
        }
        guardarTodo();
        pintarGaleria();
      });
    };

    function pintarGaleria() {
      const g = $('cvGaleria');
      g.innerHTML = '<button type="button" class="cv-add-box" title="Agregar imagen de convocatoria">+</button>';
      g.firstChild.onclick = () => { posterFileId = null; posterFile.click(); };
      (data.posters[anioActual] || []).forEach(p => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'cv-poster';
        card.style.backgroundImage = `url("${p.img}")`;
        card.title = p.titulo || 'Toca para escribir sobre esta convocatoria';
        if (p.titulo || p.nota) card.innerHTML = `<div class="cv-poster-badge">${esc(p.titulo || p.nota)}</div>`;
        card.onclick = () => abrirPoster(p.id);
        g.append(card);
      });
    }

    const vence = it => it.fin || it.limite || '9999-12-31';

    function pintarTabla() {
      const q = filtro.trim().toLowerCase();
      const filas = data.items
        .filter(it => (it.anio || anioBase) === anioActual)
        .filter(it => !q || (it.nombre || '').toLowerCase().includes(q) || (it.estado || '').toLowerCase().includes(q))
        .sort((a, b) => vence(a).localeCompare(vence(b)));

      $('cvCnt').textContent = String(filas.length);
      const tbody = $('cvCuerpo');
      tbody.innerHTML = filas.length ? '' : '<tr><td colspan="7" class="cv-vacio">Nada por aquí todavía.</td></tr>';

      filas.forEach(it => {
        const v = vence(it);
        const tr = document.createElement('tr');
        tr.dataset.estado = it.estado || 'Sin empezar';
        if (v !== '9999-12-31' && it.estado !== 'Completado') {
          if (v < hoyISO) tr.classList.add('vencida');
          else if ((new Date(v + 'T00:00:00') - new Date(hoyISO + 'T00:00:00')) / 86400000 <= 7) tr.classList.add('vence-pronto');
        }
        const campo = (k, tipo, extra = '') => `<td><input type="${tipo}" class="cv-in" data-k="${k}" aria-label="${k}" ${extra}></td>`;
        tr.innerHTML = `
          ${campo('nombre', 'text', 'placeholder="Nombre de la convocatoria"')}
          ${campo('inicio', 'date')}
          ${campo('fin', 'date')}
          <td><select class="cv-sel" data-k="estado" aria-label="Estado">
            ${['Sin empezar', 'En curso', 'Postulado', 'Completado'].map(o => `<option>${o}</option>`).join('')}
          </select></td>
          ${campo('limite', 'date')}
          ${campo('url', 'url', 'placeholder="https://..."')}
          <td><div class="cv-acciones">
            <button type="button" class="cv-ic-btn open" title="Abrir enlace">${ICONOS.der}</button>
            <button type="button" class="cv-ic-btn del" title="Borrar fila">${ICONOS.x}</button>
          </div></td>`;

        const el = k => tr.querySelector(`[data-k="${k}"]`);
        el('nombre').value = it.nombre || '';
        el('inicio').value = it.inicio || '';
        el('fin').value = it.fin || '';
        el('estado').value = it.estado || 'Sin empezar';
        el('limite').value = it.limite || it.fin || '';
        el('url').value = it.url || '';

        el('nombre').oninput = e => { it.nombre = e.target.value; guardarTodo(); };
        el('url').oninput = e => { it.url = e.target.value.trim(); guardarTodo(); };
        el('inicio').onchange = e => { it.inicio = e.target.value; guardarTodo(); };
        el('estado').onchange = e => { it.estado = e.target.value; guardarTodo(); pintarTabla(); };
        el('fin').onchange = e => {
          it.fin = e.target.value;
          if (!it.limite) it.limite = e.target.value;
          guardarTodo();
          pintarTabla();
        };
        el('limite').onchange = e => { it.limite = e.target.value; guardarTodo(); pintarTabla(); };

        tr.querySelector('.open').onclick = () => {
          if (!it.url) return;
          const href = /^https?:\/\//i.test(it.url) ? it.url : 'https://' + it.url;
          window.open(href, '_blank', 'noopener,noreferrer');
        };
        tr.querySelector('.del').onclick = () => {
          if (!confirm('¿Borrar esta convocatoria?')) return;
          data.items = data.items.filter(x => x.id !== it.id);
          guardarTodo();
          pintarTabla();
        };
        tbody.append(tr);
      });
    }

    function pintarTodo() {
      $('cvAnioSel').innerHTML = listaAnios()
        .map(a => `<option value="${a}"${a === anioActual ? ' selected' : ''}>${a}</option>`).join('');
      pintarGaleria();
      pintarTabla();
    }

    $('cvAnioSel').onchange = e => { anioActual = Number(e.target.value); guardarTodo(); pintarTodo(); };
    $('cvMasAnio').onclick = () => {
      const n = Math.max(...listaAnios()) + 1;
      if (!data.extras.includes(n)) data.extras.push(n);
      anioActual = n;
      guardarTodo();
      pintarTodo();
    };
    $('cvNueva').onclick = () => {
      data.items.push({ id: nid(), anio: anioActual, nombre: '', inicio: '', fin: '', estado: 'Sin empezar', limite: '', url: '' });
      guardarTodo();
      pintarTabla();
    };
    $('cvBuscar').oninput = e => { filtro = e.target.value; pintarTabla(); };

    alMostrar.convocatorias = pintarTodo;
    pintarTodo();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();