(() => {
  const dos = n => String(n).padStart(2, '0');
  const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const ROT = [-3, 2, -2, 3, 2, -3, 3, -2, -3, 2, -2, 3];
  const PAPELES = ['#8ec9e8', '#a6d96a', '#f7e08a', '#f5b5c8', '#d9d2f5', '#ffffff', '#9fe0d0', '#ffd3a8'];
  const CUADROS = ['#7fa8cf', '#e58fae', '#a993d6', '#82b98f', '#e6b94f'];
  const hoy = new Date();
  const hoyISO = `${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;
  const anioBase = Math.max(2027, hoy.getFullYear());

  document.querySelectorAll('#peWrap, .pe-wrap').forEach(el => el.remove());

  const sec = $('perfil');
  if (!sec) return;

  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  let tarro = leer('tarrito', {});
  if (!tarro || typeof tarro !== 'object' || Array.isArray(tarro)) tarro = {};
  let extras = leer('perfilAnios', []);
  if (!Array.isArray(extras)) extras = [];

  const listaAnios = () => {
    const s = new Set([anioBase, ...extras.map(Number), ...Object.keys(tarro).map(Number)]);
    Object.keys((window.nube && nube.cache) || {}).forEach(k => {
      const m = k.match(/^(?:fotoMes|evRec|carta|cartaFondo)_(\d{4})_/);
      if (m) s.add(Number(m[1]));
    });
    return [...s].filter(a => a > 1999 && a < 2200).sort((a, b) => a - b);
  };
  const anioInicial = () => listaAnios().includes(hoy.getFullYear()) ? hoy.getFullYear() : listaAnios()[0];
  let aT = anioInicial(), aF = anioInicial(), evAnio = anioInicial();
  const opciones = a => listaAnios().map(x => `<option value="${x}"${x === a ? ' selected' : ''}>${x}</option>`).join('');
  const masAnio = () => {
    const n = Math.max(...listaAnios()) + 1;
    if (!extras.includes(n)) extras.push(n);
    guardar('perfilAnios', extras);
    return n;
  };

  // ---------- Estilos ----------
  const st = document.createElement('style');
  st.textContent = `
#perfil .portada{position:relative;height:215px;border-radius:0;overflow:hidden}
#perfil .portada .btn-portada,#perfil .portada button{opacity:0;transition:opacity .18s ease}
#perfil .portada:hover .btn-portada,#perfil .portada:hover button{opacity:1}
#perfil .cabecera{display:flex;align-items:flex-start;gap:22px;margin:-64px 0 12px;padding:0 18px;background:transparent;border:none;box-shadow:none}
#perfil .foto{width:142px;height:142px;flex-shrink:0;border:none;border-radius:50%;background:transparent;box-shadow:none;overflow:hidden}
#perfil .foto img{width:100%;height:100%;object-fit:cover;display:block}
#perfil .datos{padding-top:72px;background:transparent;border:none;box-shadow:none}
#perfil .datos input,#perfil .datos textarea,#perfil .datos .bio,#perfil .datos .nombre{background:transparent!important;border:none!important;box-shadow:none!important;padding-left:0;padding-right:0;resize:none;overflow:visible}

.p2-linea{border:none;height:2px;background:#181818;margin:10px 0 18px;border-radius:2px}
.p2-tabs{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px}
.p2-tab{border:none;border-radius:999px;padding:7px 15px;background:#e6e6e6;color:#222;font-size:11.5px;font-weight:700;letter-spacing:1px;text-transform:uppercase;cursor:pointer;transition:.15s}
.p2-tab:hover{background:#d4d4d4}
.p2-tab.on{background:#181818;color:#fff}
.p2-pane{display:none}
.p2-pane.on{display:block}
.p2-card{background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:16px;padding:22px;box-shadow:0 4px 16px rgba(0,0,0,.05)}
.p2-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.p2-head h2{margin:0;font-size:20px;color:#111}
.p2-anio{display:flex;align-items:center;gap:8px}
.p2-anio select{padding:5px 9px;border:1px solid var(--celeste);border-radius:8px;background:#fff;color:#111;font-size:12.5px}
.p2-anio button,.p2-link{border:none;background:none;color:var(--turquesa);font-size:12.5px;cursor:pointer;padding:2px 4px}
.p2-anio button:hover,.p2-link:hover{text-decoration:underline}

/* Tarrito uniforme */
.p2-jar-wrap{max-width:520px;margin:0 auto;display:flex;flex-direction:column;align-items:center;gap:16px}
.p2-jar-box{width:100%;display:flex;flex-direction:column;align-items:center;padding:24px 16px 18px;border-radius:16px;background:radial-gradient(circle at 50% 60%,rgba(142,201,232,.18),transparent 72%)}
.p2-jar-box svg{width:190px;height:auto;filter:drop-shadow(0 10px 18px rgba(0,0,0,.14))}
.p2-jar-cnt{margin-top:8px;font-size:12.5px;font-weight:700;color:#444}
.p2-jar-form{width:100%;display:flex;gap:10px}
.p2-jar-form input{flex:1;min-width:0;padding:11px 14px;border:1px solid var(--celeste);border-radius:10px;font:14px inherit;background:#fff;color:#111}
.p2-btn{border:none;border-radius:10px;padding:11px 18px;background:var(--turquesa);color:#fff;font-size:13.5px;font-weight:600;cursor:pointer;flex-shrink:0}
.p2-btn:hover{opacity:.92}
.p2-jar-estado{text-align:center;font-size:13px;color:#555;line-height:1.5}

/* Guirnalda (Recordatorio y Eventos) */
.p2-fila{position:relative;margin-bottom:14px}
.p2-cuerda{position:absolute;left:0;top:0;width:100%;height:30px;pointer-events:none}
.p2-pols{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;position:relative}
.p2-pol{position:relative;justify-self:center;width:90%;max-width:165px;box-sizing:border-box;padding:8px 8px 8px;background:#fff;border-radius:3px;box-shadow:0 3px 10px rgba(0,0,0,.18);transform-origin:50% 0;text-align:center;cursor:pointer;transition:transform .2s}
.p2-pol:hover{transform:rotate(0deg) scale(1.04)!important;z-index:2}
.p2-pinza{position:absolute;top:-9px;left:50%;width:9px;height:18px;margin-left:-4.5px;background:#b9824f;border-radius:2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}
.p2-img{aspect-ratio:1;background:#eef2f4 center/cover no-repeat;display:flex;align-items:center;justify-content:center;color:#8a97a0}
.p2-img .ic{width:24px;height:24px}
.p2-mes{display:block;margin-top:6px;font:13.5px 'Pacifico',cursive;color:#333}
.p2-fecha{width:100%;box-sizing:border-box;margin-top:6px;border:none;border-bottom:1px dashed rgba(0,0,0,.25);background:transparent;font:600 11.5px inherit;color:#222;text-align:center;padding:2px 0;outline:none}
.p2-fecha:focus{border-bottom-color:var(--turquesa)}
.p2-fecha-script{font-family:'Pacifico',cursive;font-size:13px;letter-spacing:.6px;border-bottom:none}
.p2-nota{display:block;margin-top:3px;font-size:10.5px;color:var(--turquesa);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.p2-x{position:absolute;top:3px;right:3px;width:20px;height:20px;padding:0;border:none;border-radius:50%;background:rgba(0,0,0,.58);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:3}
.p2-x .ic{width:12px;height:12px;stroke-width:2.4}

/* Modales */
.p2-modal{width:min(560px,94vw)}
.p2-papeles{display:flex;flex-direction:column;gap:10px;margin-top:14px}
.p2-papel{position:relative;padding:14px 40px 14px 16px;border-radius:6px;box-shadow:0 2px 6px rgba(0,0,0,.14);color:#222}
.p2-papel small{display:block;font-size:11px;opacity:.65;margin-bottom:4px}
.p2-papel p{margin:0;font-size:15px;line-height:1.5;overflow-wrap:anywhere}
.p2-papel-del{position:absolute;top:10px;right:10px;width:24px;height:24px;border:none;border-radius:50%;background:rgba(0,0,0,.14);color:#222;font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center}
.p2-ev-form{display:flex;flex-direction:column;gap:12px;margin-top:10px}
.p2-ev-form label{display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:700;color:#333}
.p2-ev-form input,.p2-ev-form textarea{border:1px solid var(--celeste);border-radius:10px;padding:10px 12px;font:14px inherit;color:#111;background:#fff}
.p2-ev-form textarea{min-height:140px;resize:vertical}
.p2-ev-act{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
.p2-btn-sec{border:1px solid var(--celeste);background:#fff;color:#222;border-radius:10px;padding:9px 14px;font-size:13px;cursor:pointer}
@media(max-width:760px){
  #perfil .cabecera{flex-direction:column;align-items:center;margin-top:-56px}
  #perfil .datos{padding-top:0;width:100%}
  .p2-pols{grid-template-columns:repeat(2,1fr);gap:18px 8px}
}`;
  document.head.append(st);

  // ---------- Estructura de pestañas (Metas primero) ----------
  const metasTarjeta = sec.querySelector('.tarjeta');
  let shell = sec.querySelector('#p2Shell');
  if (!shell) {
    shell = document.createElement('div');
    shell.id = 'p2Shell';
    shell.innerHTML = `
      <hr class="p2-linea">
      <div class="p2-tabs" role="tablist">
        <button type="button" class="p2-tab on" data-t="metas">Metas</button>
        <button type="button" class="p2-tab" data-t="recordatorio">Recordatorio</button>
        <button type="button" class="p2-tab" data-t="frases">Frases</button>
        <button type="button" class="p2-tab" data-t="eventos">Eventos</button>
        <button type="button" class="p2-tab" data-t="carta">Carta</button>
      </div>
      <div class="p2-pane on" data-p="metas"></div>
      <div class="p2-pane" data-p="recordatorio">
        <div class="p2-card">
          <div class="p2-head">
            <h2 id="p2RecAnio">${aF}</h2>
            <div class="p2-anio">
              <select id="p2RecSel"></select>
              <button type="button" id="p2RecMas">+ Año</button>
            </div>
          </div>
          <div id="p2RecGuirs"></div>
          <button type="button" class="p2-subir" id="p2RecSubir">+ Subir foto en un marco nuevo</button>
          <input type="file" id="p2RecNuevo" accept="image/*" hidden>
          <input type="file" id="p2RecFile" accept="image/*" hidden>
        </div>
      </div>
      <div class="p2-pane" data-p="frases">
        <div class="p2-card">
          <div class="p2-head">
            <h2 id="p2JarAnio">${aT}</h2>
            <div class="p2-anio">
              <select id="p2JarSel"></select>
              <button type="button" id="p2JarMas">+ Año</button>
            </div>
          </div>
          <div class="fr-mesa">
            <div class="p2-jar-box" id="p2JarBox"></div>
            <div class="fr-lado">
              <div class="fr-nota">
                <textarea id="p2JarIn" maxlength="300" rows="4" placeholder="Hoy quiero acordarme de..."></textarea>
                <button type="button" id="p2JarAdd">doblar y guardar →</button>
              </div>
              <div class="p2-jar-estado" id="p2JarEstado"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="p2-pane" data-p="eventos">
        <div class="p2-card">
          <div class="p2-head">
            <h2 id="p2EvAnio">${evAnio}</h2>
            <div class="p2-anio">
              <select id="p2EvSel"></select>
              <button type="button" id="p2EvMas">+ Año</button>
            </div>
          </div>
          <div id="p2EvGuirs"></div>
          <button type="button" class="p2-subir" id="p2EvSubir">+ Subir foto en un marco nuevo</button>
          <input type="file" id="p2EvNuevo" accept="image/*" hidden>
          <input type="file" id="p2EvFile" accept="image/*" hidden>
        </div>
      </div>
      <div class="p2-pane" data-p="carta"><div class="p2-card" id="crtCard"></div></div>`;
    sec.append(shell);
  }

  const paneMetas = shell.querySelector('[data-p="metas"]');
  if (metasTarjeta && metasTarjeta.parentElement !== paneMetas) {
    paneMetas.append(metasTarjeta);
  }

  [...sec.children].forEach(el => {
    if (el !== shell && !el.classList.contains('portada') && !el.classList.contains('cabecera') && el.tagName !== 'INPUT') {
      el.style.display = 'none';
    }
  });

  const activarTab = t => {
    shell.querySelectorAll('.p2-tab').forEach(b => b.classList.toggle('on', b.dataset.t === t));
    shell.querySelectorAll('.p2-pane').forEach(p => p.classList.toggle('on', p.dataset.p === t));
    if (t === 'carta') pintarCarta();
  };
  shell.querySelectorAll('.p2-tab').forEach(b => { b.onclick = () => activarTab(b.dataset.t); });

  // ---------- 1. Recordatorio ----------
  let marcos = leer('marcosExtra', null) || {};
  marcos.rec = marcos.rec || {};
  marcos.ev = marcos.ev || {};
  const guardarMarcos = () => guardar('marcosExtra', marcos);
  const botonX = (titulo, accion) => {
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'p2-x'; x.title = titulo; x.innerHTML = ICONOS.x;
    x.onclick = e => { e.stopPropagation(); accion(); };
    return x;
  };
  const recSel = $('p2RecSel'), recFile = $('p2RecFile');
  let mesSel = null;

  function pintarRecordatorio() {
    $('p2RecAnio').textContent = String(aF);
    recSel.innerHTML = opciones(aF);
    const C = $('p2RecGuirs');
    C.innerHTML = '';
    const extrasRec = marcos.rec[aF] || [], total = 12 + extrasRec.length;
    for (let fila = 0; fila < Math.ceil(total / 4); fila++) {
      const row = document.createElement('div');
      row.className = 'p2-fila';
      row.innerHTML = '<svg class="p2-cuerda" viewBox="0 0 400 30" preserveAspectRatio="none"><path d="M0 4Q200 28 400 4" fill="none" stroke="#6b4a2b" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="p2-pols"></div>';
      const pols = row.querySelector('.p2-pols');
      for (let k = 0; k < 4 && fila * 4 + k < total; k++) {
        const m = fila * 4 + k, t = (k + 0.5) / 4, extra = extrasRec[m - 12];
        const y = (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * 28 + t * t * 4;
        const key = extra ? `fotoMes_${aF}_x${extra.id}` : `fotoMes_${aF}_${dos(m + 1)}`, url = leer(key, '');
        const p = document.createElement('div');
        p.className = 'p2-pol';
        p.style.setProperty('--c', CUADROS[m % CUADROS.length]);
        p.style.marginTop = (y - 3) + 'px';
        p.style.transform = `rotate(${ROT[m % 12]}deg)`;
        p.innerHTML = `<i class="p2-pinza"></i><div class="p2-img">${url ? '' : ICONOS.camara}</div>${extra ? '<input class="p2-mes p2-pie" maxlength="18" placeholder="Escribe">' : `<span class="p2-mes">${CORTOS[m]}</span>`}`;
        if (extra) {
          const pie = p.querySelector('.p2-pie');
          pie.value = extra.txt || '';
          pie.onclick = e => e.stopPropagation();
          pie.oninput = () => { extra.txt = pie.value; guardarMarcos(); };
        }
        if (url) p.querySelector('.p2-img').style.backgroundImage = `url(${url})`;
        if (extra) p.append(botonX('Quitar marco', () => {
          if (!confirm('¿Quitar este marco y su foto?')) return;
          marcos.rec[aF] = extrasRec.filter(x => x !== extra);
          guardar(key, null); guardarMarcos(); pintarRecordatorio();
        }));
        else if (url) p.append(botonX('Quitar foto', () => {
          if (confirm(`¿Quitar la foto de ${MESES[m]}?`)) { guardar(key, null); pintarRecordatorio(); }
        }));
        p.onclick = () => { mesSel = key; recFile.click(); };
        pols.append(p);
      }
      C.append(row);
    }
  }
  recFile.onchange = e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f || mesSel === null) return;
    const key = mesSel;
    leerImagen(f, 600, 0.8, url => { guardar(key, url); pintarRecordatorio(); });
  };
  $('p2RecSubir').onclick = () => $('p2RecNuevo').click();
  $('p2RecNuevo').onchange = e => {
    const f = e.target.files[0]; e.target.value = '';
    if (f) leerImagen(f, 600, 0.8, url => {
      const id = nid();
      (marcos.rec[aF] = marcos.rec[aF] || []).push({ id, txt: '' });
      guardar(`fotoMes_${aF}_x${id}`, url); guardarMarcos(); pintarRecordatorio();
    });
  };
  recSel.onchange = () => { aF = Number(recSel.value); pintarRecordatorio(); };
  $('p2RecMas').onclick = () => { aF = masAnio(); aT = evAnio = aF; pintarRecordatorio(); pintarTarro(); pintarEventos(); };

  // ---------- 2. Frases (Tarrito) ----------
  const jarSel = $('p2JarSel'), jarIn = $('p2JarIn');
  const puedeAbrir = a => hoyISO >= `${a}-12-31`;

  function svgTarro(lista) {
    // Cada papelito cae siempre en el mismo sitio
    const azar = n => { const x = Math.sin(n * 91.7) * 4375.5; return x - Math.floor(x); };
    let tiras = '';
    const max = Math.min(lista.length, 60);
    for (let i = 0; i < max; i++) {
      const x = (52 + azar(i + 1) * 82).toFixed(1);
      const y = (212 - Math.floor(i / 5) * 11 - azar(i + 7) * 8).toFixed(1);
      const giro = (azar(i + 13) * 70 - 35).toFixed(0);
      tiras += `<g transform="translate(${x} ${y}) rotate(${giro})"><path d="M-11-6 11-7 12 6-10 7Z" fill="${PAPELES[lista[i].c % PAPELES.length]}" stroke="#4a4038" stroke-width=".7"/><path d="M-11-6 1 0 11-7" fill="none" stroke="#4a4038" stroke-width=".5" opacity=".5"/></g>`;
    }
    return `<svg viewBox="0 0 200 250" role="img" aria-label="Frasco con ${lista.length} papelitos">
      <ellipse cx="100" cy="234" rx="72" ry="6" fill="#0001"/>
      ${tiras}
      <g fill="none" stroke="#3d3530" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M62 52C61 62 36 66 35 90L36 212C37 226 46 231 60 231L141 230C155 230 164 224 164 211L165 90C164 67 139 63 138 52" fill="#fff" fill-opacity=".22"/>
        <path d="M58 30Q100 25 142 30L141 52Q100 56 59 52Z" fill="#c9a36b"/>
        <path d="M60 38Q100 35 140 38M60 45Q100 42 140 45" stroke-width=".9"/>
        <path d="M47 96C45 130 46 170 48 200" stroke="#fff" stroke-width="5"/>
        <path d="M61 57Q100 63 139 57M134 59Q150 72 146 88M134 59Q141 78 136 86" stroke="#9b6b43" stroke-width="1.4"/>
      </g>
      <g transform="translate(140 106) rotate(9)"><path d="M-17-16 0-27 17-16V20H-17Z" fill="#f6ecd9" stroke="#3d3530" stroke-width="1.2"/><circle cy="-17" r="2.4" fill="none" stroke="#3d3530"/>
        <text y="1" text-anchor="middle" font-family="Caveat,cursive" font-size="15" fill="#3d3530">${aT}</text><text y="15" text-anchor="middle" font-family="Caveat,cursive" font-size="13" fill="#3d3530">${lista.length}</text></g>
    </svg>`;
  }

  const VT = ventana(`${cabModal('Tarrito')}<div class="p2-papeles"></div>`, 'p2-modal');
  let anioAbierto = aT;

  function abrirTarro(a) {
    anioAbierto = a;
    VT.el.querySelector('h2').textContent = 'Tarrito ' + a;
    const L = VT.el.querySelector('.p2-papeles'), lista = tarro[a] || [];
    L.innerHTML = lista.length ? '' : '<div class="vacio-msg">Este año no guardaste papelitos.</div>';
    lista.forEach((p, idx) => {
      if (!p.id) p.id = nid() + idx;
      const d = document.createElement('div');
      d.className = 'p2-papel';
      d.style.background = PAPELES[p.c % PAPELES.length];
      d.innerHTML = `<small>${esc(p.f || '')}</small><p>${esc(p.t)}</p><button type="button" class="p2-papel-del" title="Borrar">×</button>`;
      d.querySelector('.p2-papel-del').onclick = () => {
        if (!confirm('¿Borrar esta frase?')) return;
        tarro[anioAbierto] = tarro[anioAbierto].filter(x => x.id !== p.id);
        if (!tarro[anioAbierto].length) delete tarro[anioAbierto];
        guardar('tarrito', tarro);
        pintarTarro();
        abrirTarro(anioAbierto);
      };
      L.append(d);
    });
    VT.abrir();
  }

  function pintarTarro() {
    const lista = tarro[aT] || [];
    $('p2JarAnio').textContent = String(aT);
    jarSel.innerHTML = opciones(aT);
    $('p2JarBox').innerHTML = svgTarro(lista);
    const E = $('p2JarEstado');
    E.innerHTML = '';
    if (puedeAbrir(aT)) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'p2-btn'; b.style.width = '100%';
      b.textContent = 'Abrir tarrito ' + aT;
      b.onclick = () => abrirTarro(aT);
      E.append(b);
    } else {
      E.append(`Se abre el 31 de diciembre de ${aT}. `);
      if (lista.length) {
        const l = document.createElement('button');
        l.type = 'button'; l.className = 'p2-link'; l.textContent = 'Abrir antes';
        l.onclick = () => { if (confirm('Si lo abres ahora se pierde la sorpresa. ¿Seguro?')) abrirTarro(aT); };
        E.append(l);
      }
    }
  }
  function guardarFrase() {
    const t = jarIn.value.trim();
    if (!t) return;
    (tarro[aT] = tarro[aT] || []).push({ id: nid(), t, f: hoyISO, c: Math.floor(Math.random() * PAPELES.length) });
    guardar('tarrito', tarro);
    jarIn.value = '';
    pintarTarro();
  }
  $('p2JarAdd').onclick = guardarFrase;
  jarIn.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); guardarFrase(); } });
  jarSel.onchange = () => { aT = Number(jarSel.value); pintarTarro(); };
  $('p2JarMas').onclick = () => { aT = masAnio(); aF = evAnio = aT; pintarRecordatorio(); pintarTarro(); pintarEventos(); };

  // ---------- 3. Eventos (3 cuerdas x 4 polaroids, fecha estilo Pacifico + modal) ----------
  const evSel = $('p2EvSel'), evFile = $('p2EvFile');
  let evSelSlot = null, evModalSlot = null;

  const evKey = (a, i) => `evRec_${a}_${dos(i + 1)}`;
  const leerEv = (a, i) => {
    const d = leer(evKey(a, i), null);
    if (!d || typeof d !== 'object') return { fecha: '', titulo: '', nota: '', foto: '' };
    return { fecha: d.fecha || '', titulo: d.titulo || '', nota: d.nota || '', foto: d.foto || '' };
  };

  const VE = ventana(`${cabModal('Recuerdo del evento')}
    <div class="p2-ev-form">
      <label>Fecha<input id="p2EvFechaModal" placeholder="Ej. 20-04-26"></label>
      <label>Título corto (opcional)<input id="p2EvTitModal" placeholder="Ej. Graduación / Concierto"></label>
      <label>Escribe sobre ese momento<textarea id="p2EvNotaModal" placeholder="¿Qué pasó ese día?"></textarea></label>
      <div class="p2-ev-act">
        <button type="button" class="p2-btn-sec" id="p2EvCambiarFoto">Cambiar foto</button>
        <button type="button" class="p2-btn-sec" id="p2EvQuitarFoto">Quitar foto</button>
        <button type="button" class="p2-btn" id="p2EvGuardar">Guardar</button>
      </div>
    </div>`, 'p2-modal');

  function abrirModalEvento(idx) {
    evModalSlot = idx;
    const d = leerEv(evAnio, idx);
    VE.el.querySelector('h2').textContent = `Evento · ${evAnio}`;
    $('p2EvFechaModal').value = d.fecha;
    $('p2EvTitModal').value = d.titulo;
    $('p2EvNotaModal').value = d.nota;
    VE.abrir();
  }

  $('p2EvGuardar').onclick = () => {
    if (evModalSlot === null) return;
    const actual = leerEv(evAnio, evModalSlot);
    guardar(evKey(evAnio, evModalSlot), {
      ...actual,
      fecha: $('p2EvFechaModal').value.trim(),
      titulo: $('p2EvTitModal').value.trim(),
      nota: $('p2EvNotaModal').value
    });
    pintarEventos();
    VE.cerrar();
  };
  $('p2EvCambiarFoto').onclick = () => {
    if (evModalSlot === null) return;
    evSelSlot = evModalSlot;
    evFile.click();
  };
  $('p2EvQuitarFoto').onclick = () => {
    if (evModalSlot === null) return;
    const actual = leerEv(evAnio, evModalSlot);
    guardar(evKey(evAnio, evModalSlot), { ...actual, foto: '' });
    pintarEventos();
  };
  evFile.onchange = e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f || evSelSlot === null) return;
    const slot = evSelSlot;
    leerImagen(f, 600, 0.8, url => {
      const actual = leerEv(evAnio, slot);
      guardar(evKey(evAnio, slot), { ...actual, foto: url });
      pintarEventos();
    });
  };

  function pintarEventos() {
    $('p2EvAnio').textContent = String(evAnio);
    evSel.innerHTML = opciones(evAnio);
    const C = $('p2EvGuirs');
    C.innerHTML = '';
    const extrasEv = marcos.ev[evAnio] || [];
    const huecos = [...Array(12).keys(), ...extrasEv];
    for (let fila = 0; fila < Math.ceil(huecos.length / 4); fila++) {
      const row = document.createElement('div');
      row.className = 'p2-fila';
      row.innerHTML = '<svg class="p2-cuerda" viewBox="0 0 400 30" preserveAspectRatio="none"><path d="M0 4Q200 28 400 4" fill="none" stroke="#6b4a2b" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="p2-pols"></div>';
      const pols = row.querySelector('.p2-pols');
      for (let k = 0; k < 4 && fila * 4 + k < huecos.length; k++) {
        const idx = huecos[fila * 4 + k];
        const ev = leerEv(evAnio, idx);
        const t = (k + 0.5) / 4;
        const y = (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * 28 + t * t * 4;
        const p = document.createElement('div');
        p.className = 'p2-pol';
        p.style.setProperty('--c', CUADROS[idx % CUADROS.length]);
        p.style.marginTop = (y - 3) + 'px';
        p.style.transform = `rotate(${ROT[idx % 12]}deg)`;
        p.title = ev.titulo ? `${ev.titulo} — toca para leer/escribir` : 'Toca para escribir sobre este momento';
        p.innerHTML = `
          <i class="p2-pinza"></i>
          <div class="p2-img">${ev.foto ? '' : ICONOS.camara}</div>
          <input type="text" class="p2-fecha p2-fecha-script" placeholder="DD-MM-AA" maxlength="14">
          <span class="p2-nota">${esc(ev.nota || ev.titulo || '')}</span>`;
        if (ev.foto) {
          p.querySelector('.p2-img').style.backgroundImage = `url(${ev.foto})`;
          const x = document.createElement('button');
          x.type = 'button'; x.className = 'p2-x'; x.title = 'Quitar foto'; x.innerHTML = ICONOS.x;
          x.onclick = e => {
            e.stopPropagation();
            if (!confirm('¿Quitar la foto de este recuerdo?')) return;
            guardar(evKey(evAnio, idx), { ...ev, foto: '' });
            pintarEventos();
          };
          p.append(x);
        }
        if (idx >= 12) {
          p.querySelector('.p2-x')?.remove();
          p.append(botonX('Quitar marco', () => {
            if (!confirm('¿Quitar este marco con su foto y texto?')) return;
            marcos.ev[evAnio] = extrasEv.filter(x => x !== idx);
            guardar(evKey(evAnio, idx), null); guardarMarcos(); pintarEventos();
          }));
        }
        const fechaIn = p.querySelector('.p2-fecha');
        fechaIn.value = ev.fecha;
        fechaIn.onclick = e => e.stopPropagation();
        fechaIn.oninput = e => {
          guardar(evKey(evAnio, idx), { ...leerEv(evAnio, idx), fecha: e.target.value });
        };
        p.onclick = () => abrirModalEvento(idx);
        pols.append(p);
      }
      C.append(row);
    }
  }
  $('p2EvSubir').onclick = () => $('p2EvNuevo').click();
  $('p2EvNuevo').onchange = e => {
    const f = e.target.files[0]; e.target.value = '';
    if (f) leerImagen(f, 600, 0.8, url => {
      const usados = marcos.ev[evAnio] || [], idx = Math.max(11, ...usados) + 1;
      marcos.ev[evAnio] = [...usados, idx];
      guardar(evKey(evAnio, idx), { fecha: '', titulo: '', nota: '', foto: url });
      guardarMarcos(); pintarEventos();
    });
  };
  evSel.onchange = () => { evAnio = Number(evSel.value); pintarEventos(); };
  $('p2EvMas').onclick = () => { evAnio = masAnio(); aF = aT = evAnio; pintarRecordatorio(); pintarTarro(); pintarEventos(); };

  // ---------- 4. Carta: un recuerdo por año ----------
  // Los márgenes van en % de la hoja y el renglón en % de su ancho, para que el texto no se mueva en el celular
  const CRT_BASE = { titulo: '', paginas: [''], arriba: 11.4, abajo: 15, izq: 13, der: 11, renglon: 3.5, lineas: null, letra: 'Caveat', tinta: '#23305c', sello: '' };
  const LETRAS = { Caveat: 'A mano', 'Dancing Script': 'Cursiva', Fraunces: 'Clásica', Manrope: 'Sencilla' };
  let cAnio = anioInicial(), cPag = 0;

  document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat&family=Dancing+Script&family=Fraunces:wght@400;600&family=Manrope&display=swap"><style>
.crt-barra{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin-bottom:14px}
.crt-barra :is(button,select,input){font:600 13px Manrope,sans-serif;padding:8px 14px;border-radius:99px;border:1px solid #0002;background:#fff;color:#222;cursor:pointer}
.crt-tit{display:block;width:100%;max-width:700px;margin:0 auto 12px;border:0;background:transparent;text-align:center;font:600 22px Fraunces,Georgia,serif}
.crt-hoja{position:relative;container-type:inline-size;max-width:700px;margin:0 auto;border-radius:10px;overflow:hidden;box-shadow:0 14px 34px -14px #0007}
.crt-hoja>img{display:block;width:100%}
.crt-base{aspect-ratio:1103/1426;box-sizing:border-box;border:7.5cqw solid transparent;background:linear-gradient(#fcfaf5,#fcfaf5) padding-box,radial-gradient(circle at 92% 5%,#f6cf5a 0 3%,#fff3 3.2% 7%,transparent 7.5%),repeating-radial-gradient(circle at 20% 0,#27468f 0 9px,#3c66ad 11px 16px,#1d3270 18px 26px) border-box}
.crt-texto{position:absolute;margin:0;padding:0;border:0;outline:0;resize:none;background:transparent;overflow:auto;scrollbar-width:none}
.crt-texto.lineas{background:repeating-linear-gradient(transparent 0 calc(var(--lh) - 1px),#0003 0 var(--lh)) local}
.crt-ajustes{max-width:700px;margin:14px auto 0}
.crt-ajustes summary{cursor:pointer;font-weight:700}
.crt-ajustes label{display:grid;grid-template-columns:150px 1fr;gap:10px;align-items:center;margin-top:8px;font-size:13px}
.crt-sobre{max-width:460px;margin:20px auto;padding:46px 20px;text-align:center;border-radius:18px;background:#fff;box-shadow:0 14px 34px -14px #0006}
.crt-sobre b{display:block;font-size:54px}
</style>`);

  function pintarCarta() {
    const C = $('crtCard'), key = `carta_${cAnio}`, fKey = `cartaFondo_${cAnio}`;
    const d = { ...CRT_BASE, ...(leer(key, null) || {}) };
    d.paginas = Array.isArray(d.paginas) && d.paginas.length ? [...d.paginas] : [''];
    cPag = Math.min(cPag, d.paginas.length - 1);
    const fondo = leer(fKey, ''), salvar = () => guardar(key, d);
    const previo = listaAnios().filter(a => a < cAnio && leer(`cartaFondo_${a}`, '')).pop();
    const sellada = d.sello && d.sello > hoyISO;
    const conLineas = d.lineas ?? !fondo;
    C.innerHTML = `
      <div class="p2-head"><h2>Carta ${cAnio}</h2>
        <div class="p2-anio"><select id="crtSel">${opciones(cAnio)}</select><button type="button" id="crtMas">+ Año</button></div></div>
      ${sellada ? `<div class="crt-sobre"><b>✉</b><p>Esta carta está sellada hasta el ${esc(d.sello)}.</p><div class="crt-barra"><button type="button" id="crtAbrir">Abrir antes</button></div></div>` : `
      <div class="crt-barra">
        <button type="button" id="crtSubir">${fondo ? 'Cambiar hoja' : 'Subir mi hoja'}</button>
        ${!fondo && previo ? `<button type="button" id="crtPrevia">Usar la hoja de ${previo}</button>` : ''}
        ${fondo ? '<button type="button" id="crtQuitar">Quitar hoja</button>' : ''}
        <select id="crtLetra" aria-label="Tipo de letra">${Object.entries(LETRAS).map(([k, n]) => `<option value="${k}"${d.letra === k ? ' selected' : ''}>${n}</option>`).join('')}</select>
        <input type="color" id="crtTinta" value="${esc(d.tinta)}" aria-label="Color de tinta">
        <button type="button" id="crtSellar">Sellar carta</button>
        <input type="date" id="crtFecha" min="${hoyISO}" aria-label="Sellar hasta" hidden>
        <input type="file" id="crtFile" accept="image/*" hidden>
      </div>
      <input class="crt-tit" id="crtTit" placeholder="Querida yo del futuro...">
      <div class="crt-hoja" id="crtHoja">${fondo ? '<img alt="Hoja decorada">' : '<div class="crt-base"></div>'}<textarea class="crt-texto" id="crtTexto" placeholder="Escribe aquí tu carta..."></textarea></div>
      <div class="crt-barra" style="margin-top:12px">
        <button type="button" id="crtAnt">‹</button><span>Página ${cPag + 1} de ${d.paginas.length}</span><button type="button" id="crtSig">›</button>
        <button type="button" id="crtNueva">+ Página</button>${d.paginas.length > 1 ? '<button type="button" id="crtBorrar">Borrar página</button>' : ''}
        <span id="crtAviso" role="status"></span>
      </div>
      <details class="crt-ajustes"><summary>Acomodar la escritura en la hoja</summary>
        ${[['arriba', 'Margen de arriba', 3, 45], ['abajo', 'Margen de abajo', 3, 45], ['izq', 'Margen izquierdo', 3, 35], ['der', 'Margen derecho', 3, 35], ['renglon', 'Alto del renglón', 2.4, 7]].map(([k, n, a, b]) => `<label>${n}<input type="range" data-k="${k}" min="${a}" max="${b}" step="0.1" value="${+d[k]}"></label>`).join('')}
        <label>Dibujar renglones<input type="checkbox" id="crtLineas"${conLineas ? ' checked' : ''} style="justify-self:start"></label>
      </details>`}`;

    $('crtSel').onchange = e => { cAnio = Number(e.target.value); cPag = 0; pintarCarta(); };
    $('crtMas').onclick = () => { cAnio = masAnio(); cPag = 0; pintarRecordatorio(); pintarTarro(); pintarEventos(); pintarCarta(); };
    if (sellada) {
      $('crtAbrir').onclick = () => { if (confirm('¿Segura que quieres abrirla antes de la fecha?')) { d.sello = ''; salvar(); pintarCarta(); } };
      return;
    }

    const T = $('crtTexto'), H = $('crtHoja');
    const acomodar = () => {
      const lh = `${d.renglon}cqw`;
      T.style.cssText = `top:${d.arriba}%;left:${d.izq}%;width:${100 - d.izq - d.der}%;height:${100 - d.arriba - d.abajo}%;--lh:${lh};line-height:${lh};font-size:${d.renglon * (d.letra === 'Caveat' ? 0.86 : 0.64)}cqw;font-family:'${d.letra}',cursive;color:${d.tinta}`;
      T.style.setProperty('color', d.tinta, 'important');
    };
    if (fondo) H.querySelector('img').src = fondo;
    T.value = d.paginas[cPag];
    T.classList.toggle('lineas', conLineas);
    $('crtTit').value = d.titulo;
    acomodar();

    let antes = T.value;
    T.oninput = () => {
      // No deja escribir por fuera de la hoja
      if (T.clientHeight && T.scrollHeight > T.clientHeight + 2 && T.value.length > antes.length) {
        T.value = antes;
        $('crtAviso').textContent = 'La hoja está llena: agrega otra página.';
        return;
      }
      $('crtAviso').textContent = '';
      antes = d.paginas[cPag] = T.value;
      salvar();
    };
    $('crtTit').oninput = e => { d.titulo = e.target.value; salvar(); };
    C.querySelectorAll('[data-k]').forEach(i => { i.oninput = () => { d[i.dataset.k] = +i.value; acomodar(); salvar(); }; });
    $('crtLineas').onchange = e => { d.lineas = e.target.checked; T.classList.toggle('lineas', d.lineas); salvar(); };
    $('crtLetra').onchange = e => { d.letra = e.target.value; acomodar(); salvar(); };
    $('crtTinta').oninput = e => { d.tinta = e.target.value; acomodar(); salvar(); };
    $('crtSubir').onclick = () => $('crtFile').click();
    $('crtFile').onchange = e => {
      const f = e.target.files[0];
      if (f) leerImagen(f, 1100, 0.85, url => { guardar(fKey, url); pintarCarta(); });
    };
    if ($('crtPrevia')) $('crtPrevia').onclick = () => { guardar(fKey, leer(`cartaFondo_${previo}`, '')); pintarCarta(); };
    if ($('crtQuitar')) $('crtQuitar').onclick = () => { if (confirm('¿Quitar esta hoja? El texto se conserva.')) { guardar(fKey, null); pintarCarta(); } };
    $('crtSellar').onclick = () => { $('crtFecha').hidden = false; };
    $('crtFecha').onchange = e => {
      if (e.target.value > hoyISO && confirm(`¿Sellar la carta hasta el ${e.target.value}?`)) { d.sello = e.target.value; salvar(); pintarCarta(); }
    };
    $('crtAnt').onclick = () => { if (cPag > 0) { cPag--; pintarCarta(); } };
    $('crtSig').onclick = () => { if (cPag < d.paginas.length - 1) { cPag++; pintarCarta(); } };
    $('crtNueva').onclick = () => { d.paginas.splice(++cPag, 0, ''); salvar(); pintarCarta(); };
    if ($('crtBorrar')) $('crtBorrar').onclick = () => {
      if (!confirm('¿Borrar esta página?')) return;
      d.paginas.splice(cPag, 1);
      cPag = Math.max(0, cPag - 1);
      salvar(); pintarCarta();
    };
  }

  // ---------- Estilos nuevos y fondo propio ----------
  document.head.insertAdjacentHTML('beforeend', `<style>
.p2-subir{display:block;margin:10px auto 0;padding:10px 20px;border:1.5px dashed currentColor;border-radius:99px;background:transparent;font:600 13px Manrope,sans-serif;color:#5a5563;cursor:pointer}
.p2-pie{width:100%;box-sizing:border-box;border:0;border-bottom:1px dashed #0004;background:#fff;text-align:center;border-radius:6px}
.fr-mesa{display:flex;flex-wrap:wrap;gap:34px;align-items:center;justify-content:center;padding:10px 0}
#perfil .fr-mesa .p2-jar-box{width:min(260px,80vw);padding:0;background:none}
#perfil .fr-mesa .p2-jar-box svg{width:100%;filter:none}
.fr-lado{flex:1;min-width:240px;max-width:380px}
.fr-nota{position:relative;padding:28px 22px 14px;background:#fffdf6;box-shadow:0 10px 22px -12px #0007;transform:rotate(-1.2deg)}
.fr-nota::before{content:"";position:absolute;top:-11px;left:50%;width:90px;height:22px;margin-left:-45px;background:#e8cf9acc;transform:rotate(2deg)}
.fr-nota textarea{width:100%;box-sizing:border-box;border:0;outline:0;resize:none;padding:0;font:22px/32px Caveat,cursive;background:repeating-linear-gradient(transparent 0 31px,#9bb3d666 0 32px) local}
.fr-nota button{display:block;margin-left:auto;border:0;background:none;padding:8px 0 0;font:700 20px Caveat,cursive;color:#8a4b3a;cursor:pointer}
.fr-lado .p2-jar-estado{margin-top:18px;font:19px Caveat,cursive;text-align:left}
#btnFondo{position:fixed;top:56px;right:14px;z-index:90;width:36px;height:36px;border:0;border-radius:50%;background:#ffffffeb;color:#111;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px #0003;cursor:pointer}
#menuFondo{position:fixed;top:56px;right:58px;z-index:91;width:220px;padding:14px;border-radius:16px;background:#fff;color:#222;box-shadow:0 12px 34px #0004;display:flex;flex-direction:column;gap:10px;font:13px Manrope,sans-serif}
#menuFondo[hidden]{display:none}
#menuFondo button{padding:9px;border:1px solid #0002;border-radius:10px;background:#fff;color:#222;cursor:pointer}
#fondoMio{position:fixed;inset:0;z-index:-1;background-size:cover;background-position:center;pointer-events:none}
html body.con-fondo{background:transparent!important}
html body.con-fondo #estMontes{display:none!important}
</style>`);

  document.querySelectorAll('#btnFondo,#menuFondo,#fondoMio').forEach(el => el.remove());
  document.body.insertAdjacentHTML('beforeend', `<div id="fondoMio" hidden></div>
    <button type="button" id="btnFondo" title="Cambiar el fondo" aria-label="Cambiar el fondo">${svg('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-9 9"/>')}</button>
    <div id="menuFondo" hidden><b>Fondo de la app</b><button type="button" id="fondoSubir">Subir imagen</button>
      <label>Aclarar la imagen<input type="range" id="fondoVelo" min="0" max="0.85" step="0.05" style="width:100%"></label>
      <button type="button" id="fondoQuitar">Volver al paisaje</button><input type="file" id="fondoFile" accept="image/*" hidden></div>`);

  function ponerFondo() {
    const url = leer('fondoApp', ''), velo = Number(leer('fondoVelo', 0.25)), F = $('fondoMio');
    F.hidden = !url;
    F.style.backgroundImage = url ? `linear-gradient(rgba(255,255,255,${velo}),rgba(255,255,255,${velo})),url("${url}")` : '';
    document.body.classList.toggle('con-fondo', !!url);
    $('fondoVelo').value = velo;
  }
  $('btnFondo').onclick = () => { $('menuFondo').hidden = !$('menuFondo').hidden; };
  $('fondoSubir').onclick = () => $('fondoFile').click();
  $('fondoFile').onchange = e => {
    const f = e.target.files[0]; e.target.value = '';
    if (f) leerImagen(f, 1600, 0.8, url => { guardar('fondoApp', url); ponerFondo(); });
  };
  $('fondoVelo').oninput = e => { guardar('fondoVelo', Number(e.target.value)); ponerFondo(); };
  $('fondoQuitar').onclick = () => { guardar('fondoApp', null); ponerFondo(); };
  ponerFondo();

  activarTab('metas');
  pintarRecordatorio();
  pintarTarro();
  pintarEventos();
  // ---------- Diseño nuevo: suave, del color del lápiz y marcos de cuadritos ----------
  const nuevo = document.createElement('style');
  nuevo.textContent = `
#perfil.seccion{--pf:var(--acento,var(--turquesa));--pf-suave:color-mix(in srgb,var(--pf) 7%,#fff);--pf-linea:color-mix(in srgb,var(--pf) 20%,#fff);max-width:980px;margin:0 auto}
#perfil.seccion .portada{display:block;height:230px;border-radius:32px}
#perfil.seccion .portada img{width:100%;height:100%;object-fit:cover}
#perfil.seccion .cabecera{flex-direction:column;align-items:center;text-align:center;gap:10px;margin:-75px 0 22px;padding:0 18px;position:relative}
#perfil.seccion .foto{width:150px;height:150px;border:6px solid #fff;box-shadow:0 8px 24px -10px rgba(0,0,0,.3)}
#perfil.seccion .datos{width:100%;max-width:640px;padding:0}
#perfil.seccion #nombre{width:100%;text-align:center;font:600 30px Fraunces,Georgia,serif;color:#34303d}
#perfil.seccion #descripcion{width:100%;text-align:center;line-height:1.7;font-size:15px;color:#5a5563;overflow:hidden!important;field-sizing:content}
#perfil.seccion .p2-linea{display:none}
#perfil.seccion .p2-tabs{justify-content:center;gap:6px;width:fit-content;max-width:100%;margin:0 auto 22px;padding:6px;background:#fff;border:1px solid var(--pf-linea);border-radius:999px}
#perfil.seccion .p2-tab{background:transparent;color:#5a5563;text-transform:none;letter-spacing:0;font-size:14px;padding:9px 20px}
#perfil.seccion .p2-tab:hover{background:var(--pf-suave)}
#perfil.seccion .p2-tab.on{background:var(--pf);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.4)}
#perfil.seccion .p2-card,#perfil.seccion .tarjeta{background:var(--pf-suave);border:1px solid var(--pf-linea);border-radius:28px;box-shadow:none;padding:26px}
#perfil.seccion .p2-head h2{font:600 24px Fraunces,Georgia,serif;color:#34303d}
#perfil.seccion .lista li{background:#fff;border:1px solid var(--pf-linea);border-radius:16px}
#perfil.seccion .p2-pols{gap:16px}
#perfil.seccion .p2-pol{width:94%;max-width:200px;padding:11px 11px 10px;border-radius:6px;background-color:#fff;
  background-image:repeating-linear-gradient(0deg,color-mix(in srgb,var(--c) 38%,transparent) 0 9px,transparent 9px 18px),repeating-linear-gradient(90deg,color-mix(in srgb,var(--c) 38%,transparent) 0 9px,transparent 9px 18px);
  box-shadow:0 8px 18px -8px rgba(0,0,0,.35)}
#perfil.seccion .p2-pinza{width:46px;height:16px;top:-9px;margin-left:-23px;background:rgba(205,165,115,.85);box-shadow:none}
#perfil.seccion .p2-img{border:5px solid #fff;background-color:var(--pf-suave);color:var(--c)}
#perfil.seccion .p2-mes,#perfil.seccion .p2-fecha,#perfil.seccion .p2-nota{background:rgba(255,255,255,.94);border-radius:8px;padding:3px 6px}
#perfil.seccion .p2-nota:empty{display:none}
@media(max-width:760px){
  #perfil.seccion .portada{height:160px;border-radius:22px}
  #perfil.seccion .p2-card,#perfil.seccion .tarjeta{padding:16px}
  #perfil.seccion .p2-tab{padding:8px 11px;font-size:13px}
  #perfil.seccion .p2-pols{gap:18px 8px}
}`;
  document.head.append(nuevo);

  // La descripción crece para verse completa, sin barra de desplazamiento
  const desc = $('descripcion');
  if (desc) {
    const ajustar = () => { desc.style.height = 'auto'; if (desc.scrollHeight) desc.style.height = desc.scrollHeight + 'px'; };
    desc.addEventListener('input', ajustar);
    alMostrar.perfil = ajustar;
    ajustar();
  }
})();

// ---------- Botones de las esquinas y menú del teléfono ----------
(() => {
  if (document.getElementById('btnMenu')) return;
  document.head.insertAdjacentHTML('beforeend', `<style>
#barraMovil,#menuVelo{display:none}
html body #btnFondo{top:12px;right:58px}
html body #menuFondo{top:56px;right:14px}
html body main.contenido{padding-top:60px!important}
@media (max-width:800px){
  #barraMovil{display:flex;position:fixed;top:0;left:0;right:0;z-index:19;height:56px;align-items:center;gap:10px;padding:0 10px;background:var(--papel,#fff);color:var(--tinta,#2d2438);border-bottom:1px solid #0001}
  #btnMenu{width:42px;height:42px;border:0;background:transparent;color:inherit;font-size:24px;cursor:pointer}
  #tituloMovil{font:600 19px Fraunces,Georgia,serif}
  html body .btn-salir-top{top:10px;right:10px}
  html body #btnFondo{top:10px;right:54px}
  html body main.contenido{width:100%;box-sizing:border-box;padding:68px 12px 24px!important}
  html body .flotante{bottom:18px!important}
  html body nav.menu{position:fixed!important;top:0;bottom:0;left:0;z-index:1000!important;width:min(290px,82vw)!important;height:100dvh!important;margin:0!important;flex-direction:column!important;align-items:stretch;gap:4px;padding:16px 12px!important;overflow-x:hidden!important;overflow-y:auto!important;box-sizing:border-box;border-radius:0 24px 24px 0!important;background:var(--papel,#fff)!important;transform:translateX(-105%);visibility:hidden;transition:transform .25s,visibility .25s}
  html.menu-abierto body nav.menu{transform:none;visibility:visible}
  html.menu-abierto body #menuVelo{display:block;position:fixed;inset:0;z-index:999;background:#0006}
  html body nav.menu>button{flex:0 0 auto;width:100%;min-width:0;flex-direction:row;justify-content:flex-start;gap:14px;margin:0;padding:12px 16px;font-size:15px;border-radius:14px;color:var(--tinta,#2d2438)}
  html body nav.menu>button.activo{background:color-mix(in srgb,var(--acento,#9b7fd1) 22%,transparent)!important;color:var(--tinta,#2d2438)!important}
  html body nav.menu .menu-anio-top{display:block}
  html body nav.menu .menu-pie{order:0;margin:auto 0 0;padding:10px 0 0;flex-shrink:0}
  html body nav.menu .logo{display:inline}
  html body nav.menu .colores{margin:8px 0 0;flex-wrap:wrap;justify-content:center}
}
</style>`);
  const raiz = document.documentElement, nav = document.querySelector('nav.menu');
  document.body.insertAdjacentHTML('beforeend', '<header id="barraMovil"><button type="button" id="btnMenu" aria-label="Abrir menú" aria-expanded="false">☰</button><span id="tituloMovil"></span></header><div id="menuVelo"></div>');
  const boton = document.getElementById('btnMenu');
  const abrir = si => { raiz.classList.toggle('menu-abierto', si); boton.setAttribute('aria-expanded', si); };
  boton.onclick = () => abrir(true);
  document.getElementById('menuVelo').onclick = () => abrir(false);
  nav?.addEventListener('click', e => { if (e.target.closest('[data-id]')) abrir(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') abrir(false); });

  // La barra muestra el nombre del panel abierto
  const titular = () => {
    const id = document.querySelector('.seccion.activa')?.id;
    const b = id && nav?.querySelector(`[data-id="${id}"]`);
    document.getElementById('tituloMovil').textContent = id === 'perfil' ? 'Perfil' : b?.querySelector('.texto')?.textContent || '';
  };
  const vigia = new MutationObserver(titular);
  document.querySelectorAll('.seccion').forEach(s => vigia.observe(s, { attributes: true, attributeFilter: ['class'] }));
  titular();
})();