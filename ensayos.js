(() => {
  const COL = ['#f9a8c0', '#ffd27f', '#a8e0b5', '#9ccff2', '#c7b2f0', '#ffb59a', '#8fdcd6', '#e3c9a0'];
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFW = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const MAMMOTH = 'https://cdn.jsdelivr.net/npm/mammoth@1.9.0/mammoth.browser.min.js';

  let lista = leer('ensayos', []);
  let articulos = leer('articulosEnsayos', []);
  if (!Array.isArray(lista)) lista = [];
  if (!Array.isArray(articulos)) articulos = [];

  // Compatibilidad: asigna un color pastel estable si algún artículo viejo no lo tiene
  articulos.forEach((a, i) => {
    if (!a.color) a.color = COL[i % COL.length];
  });

  let abierto = null, tipoAbierto = 'ensayo';
  let filtroArch = '', catArch = '';
  let filtroArt = '', catArt = '';
  const guardados = new Map();
  let obsAct = null, urlAct = null, archivoAct = null, nombreAct = '';

  const st = document.createElement('style');
  st.textContent = `
.flotante{right:44px;bottom:36px;width:78px;height:78px;border-radius:50%;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center}
.flotante .ic{width:46px;height:46px}
.en-cab{justify-content:space-between}
.en-cats{display:flex;gap:4px 18px;flex-wrap:wrap;align-items:center}
.en-cats button{border:none;background:none;padding:4px 0;font-size:13px;color:#111;opacity:.5;cursor:pointer;border-bottom:2px solid transparent}
.en-cats button:hover{opacity:.85}
.en-cats button.on{opacity:1;border-bottom-color:var(--turquesa)}
.en-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:26px 18px;padding:14px 0 12px}
.en-vacio{grid-column:1/-1;text-align:center;opacity:.55;padding:32px 10px;line-height:1.6}
.en-carp{border:none;background:none;cursor:pointer;text-align:center;padding:8px;border-radius:12px;color:#111;transition:.15s}
.en-carp:hover{transform:translateY(-4px);background:rgba(0,0,0,.05)}
.en-carp svg{width:120px;height:100px}
.en-carp b{display:block;margin-top:6px;font-size:13px;letter-spacing:1px;text-transform:uppercase;word-break:break-word}
.en-carp small{display:block;font-size:11px;opacity:.6;margin-top:2px}
.en-divisor{border:none;height:2px;background:var(--turquesa);border-radius:2px;margin:18px 0 18px;opacity:.85}
.en-art-cab{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:8px}
.en-art-izq{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.en-art-cab h3{margin:0;font-size:18px;letter-spacing:2px;text-transform:uppercase;color:#111}
.en-art-btn{width:34px;height:34px;border-radius:50%;border:2px solid #111;background:#fff;color:#111;font-size:20px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;transition:.15s}
.en-art-btn:hover{transform:scale(1.08);background:var(--fondo)}
.en-art-cats{margin-bottom:10px}
.en-art-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:22px 18px;padding:8px 0 130px}
.en-art-ic{width:92px;height:96px;margin:0 auto;display:flex;align-items:center;justify-content:center}
.en-art-ic svg{width:82px;height:92px}
.en-fila-url{display:flex;gap:8px;align-items:center}
.en-fila-url input{flex:1}
.en-link-btn{padding:9px 12px;border:1px solid var(--celeste);border-radius:8px;background:#fff;color:var(--turquesa);font-size:12px;cursor:pointer;white-space:nowrap}
.en-link-btn:hover{border-color:var(--turquesa)}
.en-acciones{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:8px}
#visor{position:fixed;inset:0;z-index:50;background:#eef2f4;display:none;flex-direction:column}
#visor.abierto{display:flex}
.vs-barra{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.12)}
.vs-barra b{font-size:15px;color:#111;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vs-acc{display:flex;gap:6px;flex-shrink:0}
.vs-acc button{width:38px;height:38px;border:none;border-radius:50%;background:none;color:#111;cursor:pointer;display:flex;align-items:center;justify-content:center}
.vs-acc button:hover{background:rgba(0,0,0,.08)}
.vs-cuerpo{flex:1;overflow:auto;padding:16px}
.vs-pagina{display:block;margin:0 auto 14px;max-width:100%;height:auto;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.15)}
.vs-doc{max-width:760px;margin:0 auto;background:#fff;padding:36px 42px;line-height:1.7;font-size:16px;color:#111;box-shadow:0 2px 10px rgba(0,0,0,.15);box-sizing:border-box;overflow-wrap:anywhere}
.vs-doc img{max-width:100%;height:auto}
.vs-txt{white-space:pre-wrap;font-family:inherit}
@media(max-width:800px){.vs-cuerpo{padding:8px}.vs-doc{padding:20px 18px}}

/* Soft minimalism */
#ensayos{--en:var(--acento,var(--turquesa));--en-suave:color-mix(in srgb,var(--en) 22%,transparent)}
#ensayos .en-caja{background:var(--vidrio,#ffffffaa);border:1px solid var(--borde,#fff);border-radius:28px;padding:22px 24px;margin-bottom:20px;box-shadow:0 18px 40px -30px #0008}
#ensayos .en-caja:last-of-type{margin-bottom:120px}
#ensayos .en-art-cab{margin-bottom:14px}
#ensayos h3{font:600 26px Fraunces,Georgia,serif;letter-spacing:0;text-transform:none;color:var(--tinta,#2d2438)}
#ensayos .en-num{min-width:30px;padding:3px 9px;border-radius:99px;background:var(--en-suave);text-align:center;font:900 15px Doto,monospace}
#ensayos .buscador{display:flex;align-items:center;gap:10px;width:min(320px,100%);height:48px;box-sizing:border-box;padding:0 16px 0 6px;border:1px solid var(--en-suave);border-radius:99px;background:var(--papel,#fff);box-shadow:0 10px 22px -18px #0009;transition:.2s}
#ensayos .buscador:focus-within{border-color:var(--en);box-shadow:0 0 0 4px var(--en-suave)}
#ensayos .en-lupa{width:36px;height:36px;flex-shrink:0;border-radius:50%;display:grid;place-items:center;background:var(--en-suave);color:var(--tinta,#2d2438)}
#ensayos .en-lupa .ic{width:18px;height:18px}
#ensayos .buscador input{flex:1;min-width:0;border:0;outline:0;margin:0;padding:0;background:transparent!important;font-size:14px;color:var(--tinta,#222)}
#ensayos .en-cats{gap:8px;margin-bottom:6px}
#ensayos .en-cats button{padding:7px 15px;border:1px solid var(--en-suave);border-radius:99px;background:var(--papel,#fff);color:var(--tinta,#222);opacity:1}
#ensayos .en-cats button.on{background:var(--en);border-color:var(--en);color:#fff;text-shadow:0 1px 2px #0007}
#ensayos .en-grid,#ensayos .en-art-grid{grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:14px;padding:12px 0 0}
#ensayos .en-carp{border-radius:22px;padding:14px 10px;color:var(--tinta,#222);background:color-mix(in srgb,var(--papel,#fff) 55%,transparent);border:1px solid transparent}
#ensayos .en-carp:hover{background:var(--papel,#fff);border-color:var(--en-suave);box-shadow:0 16px 28px -20px #0009}
#ensayos .en-carp svg{width:96px;height:82px;filter:drop-shadow(0 8px 8px #0000001f)}
#ensayos .en-carp b{font-size:14px;letter-spacing:0;text-transform:none}
#ensayos .en-hoja{transition:transform .25s}
#ensayos .en-carp:is(:hover,:focus-visible) .en-hoja{transform:translateY(-9px)}
#ensayos .en-mas{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:148px;border:2px dashed var(--en-suave)}
#ensayos .en-mas span{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--en-suave);font-size:26px}
#ensayos .en-art-btn{border:0;background:var(--en-suave);color:var(--tinta,#222)}
#ensayos .flotante{width:66px;height:66px;background:var(--en);color:#fff;box-shadow:0 14px 26px -10px #0007}
#ensayos .flotante .ic{width:34px;height:34px}
@media(max-width:800px){#ensayos .en-caja{padding:16px 14px;border-radius:22px}#ensayos .buscador{width:100%}#ensayos .en-grid,#ensayos .en-art-grid{grid-template-columns:repeat(auto-fill,minmax(110px,1fr))!important;gap:10px!important}}
@media(prefers-reduced-motion:reduce){#ensayos .en-hoja{transition:none}}`;
  document.head.append(st);

  // Carpetas suaves: la hoja se asoma al pasar el mouse
  const carpeta = c => `<svg viewBox="0 0 90 76"><path d="M6 14q0-9 9-9h15q5 0 8 4l3 4h34q9 0 9 9v40q0 9-9 9H15q-9 0-9-9z" fill="${c}"/><g class="en-hoja"><rect x="17" y="17" width="56" height="34" rx="6" fill="#fff"/><path d="M26 25h38M26 31h24" stroke="${c}" stroke-width="3" stroke-linecap="round"/></g><path d="M6 31q0-6 6-6h66q6 0 6 6v31q0 9-9 9H15q-9 0-9-9z" fill="${c}"/><path d="M6 31q0-6 6-6h66q6 0 6 6v31q0 9-9 9H15q-9 0-9-9z" fill="#fff" opacity=".45"/><path d="M45 55c-9-5-10-12-5-13 3-.5 5 2 5 3 0-1 2-3.500 5-3 5 1 4 8-5 13z" fill="#fff"/></svg>`;
  const docPastel = c => `<svg viewBox="0 0 76 92"><path d="M18 4h30l20 20v54q0 10-10 10H18q-10 0-10-10V14q0-10 10-10z" fill="${c}"/><path d="M48 4v12q0 8 8 8h12z" fill="#fff" opacity=".7"/><path d="M22 40h32M22 52h32M22 64h20" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;

  const buscador = (id, texto) => `<label class="buscador"><span class="en-lupa">${ICONOS.lupa}</span><input id="${id}" placeholder="${texto}" autocomplete="off"></label>`;
  $('ensayos').innerHTML = `
    <section class="en-caja">
      <div class="en-art-cab">
        <div class="en-art-izq"><h3>Mis ensayos</h3><span class="en-num" id="eNum"></span></div>
        ${buscador('eBus', 'Buscar archivo...')}
      </div>
      <div id="eCats" class="en-cats"></div>
      <div id="eGrid" class="en-grid"></div>
    </section>
    <section class="en-caja">
      <div class="en-art-cab">
        <div class="en-art-izq"><h3>Artículos</h3><span class="en-num" id="eArtNum"></span>
          <button type="button" class="en-art-btn" id="eNuevoArt" title="Nuevo artículo">+</button></div>
        ${buscador('eArtBus', 'Buscar artículo...')}
      </div>
      <div id="eArtCats" class="en-cats en-art-cats"></div>
      <div id="eArtGrid" class="en-art-grid"></div>
    </section>
    <input type="file" id="eFile" multiple hidden>
    <button class="flotante" id="eNuevo" title="Agregar archivo">${ICONOS.agregarDoc}</button>`;

  const V = ventana(`
    <div class="modal-cabecera"><span></span><button class="cerrar" data-cerrar>${ICONOS.x}</button></div>
    <label class="campo">Título<input id="eTit"></label>
    <label class="campo">Categoría<input id="eCat" list="eCatsLista" placeholder="Biografías, Temas... (separa con comas)"></label>
    <div id="eArtCampos" style="display:none">
      <label class="campo">URL del artículo
        <div class="en-fila-url">
          <input id="eUrl" type="url" placeholder="https://...">
          <button type="button" class="en-link-btn" id="eIrUrl">Abrir enlace</button>
        </div>
      </label>
      <label class="campo">Información / lo que aprendí<textarea id="eInfo" placeholder="Escribe aquí lo que aprendiste o un resumen..."></textarea></label>
    </div>
    <datalist id="eCatsLista"></datalist>
    <div class="en-acciones">
      <button type="button" id="eAbrir" class="btn-principal">Abrir archivo</button>
      <button type="button" id="eDel" class="btn-borrar">Borrar</button>
    </div>`);

  const ens = () => lista.find(a => a.id === abierto);
  const art = () => articulos.find(a => a.id === abierto);
  const actual = () => (tipoAbierto === 'articulo' ? art() : ens());

  const etiquetas = a => (a.cat || '').split(',').map(s => s.trim()).filter(Boolean);

  function recolectarCats(origen) {
    const m = new Map();
    origen.forEach(a => etiquetas(a).forEach(t => {
      if (!m.has(t.toLowerCase())) m.set(t.toLowerCase(), t);
    }));
    return [...m.values()].sort((x, y) => x.localeCompare(y, 'es'));
  }

  function pintarBarraCats(contenedor, origen, catActual, setCat) {
    const cs = recolectarCats(origen);
    let activa = catActual;
    if (activa && !cs.some(c => c.toLowerCase() === activa.toLowerCase())) activa = '';
    setCat(activa);
    contenedor.innerHTML = '';
    if (!cs.length) return;
    ['', ...cs].forEach(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c || 'Todos';
      b.className = c.toLowerCase() === activa.toLowerCase() ? 'on' : '';
      b.onclick = () => {
        setCat(c);
        pintarCats();
        pintar();
      };
      contenedor.append(b);
    });
  }

  function pintarCats() {
    pintarBarraCats($('eCats'), lista, catArch, v => { catArch = v; });
    pintarBarraCats($('eArtCats'), articulos, catArt, v => { catArt = v; });
    const todas = recolectarCats([...lista, ...articulos]);
    $('eCatsLista').innerHTML = todas.map(c => `<option value="${c.replace(/"/g, '&quot;')}">`).join('');
  }

  function abrirModalItem(item, tipo) {
    abierto = item.id;
    tipoAbierto = tipo;
    $('eTit').value = item.titulo || '';
    $('eCat').value = item.cat || '';
    const esArt = tipo === 'articulo';
    $('eArtCampos').style.display = esArt ? 'block' : 'none';
    $('eAbrir').style.display = esArt ? 'none' : 'inline-flex';
    $('eDel').textContent = esArt ? 'Borrar artículo' : 'Borrar ensayo';
    if (esArt) {
      $('eUrl').value = item.url || '';
      $('eInfo').value = item.info || '';
    }
    V.abrir();
  }

  function pintar() {
    const G = $('eGrid'), A = $('eArtGrid');
    G.innerHTML = '';
    A.innerHTML = '';

    const qArch = filtroArch.toLowerCase();
    const visEns = lista.filter(a =>
      ((a.titulo || '') + ' ' + (a.cat || '')).toLowerCase().includes(qArch)
      && (!catArch || etiquetas(a).some(t => t.toLowerCase() === catArch.toLowerCase()))
    );
    visEns.forEach(a => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'en-carp';
      b.innerHTML = carpeta(a.color || COL[0]) + '<b></b><small></small>';
      b.querySelector('b').textContent = a.titulo || 'Sin título';
      b.querySelector('small').textContent = etiquetas(a).join(' · ');
      b.onclick = () => abrirModalItem(a, 'ensayo');
      G.append(b);
    });
    if (!visEns.length) {
      G.innerHTML = `<div class="en-vacio">${lista.length ? 'No encontré ningún ensayo con eso.' : 'Aquí aparecerán tus ensayos como carpetas de colores.<br>Toca el icono de abajo a la derecha para agregar el primero.'}</div>`;
    }

    const qArt = filtroArt.toLowerCase();
    const visArt = articulos.filter(a =>
      ((a.titulo || '') + ' ' + (a.cat || '') + ' ' + (a.url || '') + ' ' + (a.info || '')).toLowerCase().includes(qArt)
      && (!catArt || etiquetas(a).some(t => t.toLowerCase() === catArt.toLowerCase()))
    );
    visArt.forEach((a, i) => {
      const color = a.color || COL[i % COL.length];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'en-carp';
      b.innerHTML = `<div class="en-art-ic">${docPastel(color)}</div><b></b><small></small>`;
      b.querySelector('b').textContent = a.titulo || 'Sin título';
      b.querySelector('small').textContent = etiquetas(a).join(' · ');
      b.onclick = () => abrirModalItem(a, 'articulo');
      A.append(b);
    });
    if (!visArt.length) {
      A.innerHTML = `<div class="en-vacio">${articulos.length ? 'No encontré ningún artículo con eso.' : 'Aún no has guardado artículos. Toca "+" junto a Artículos.'}</div>`;
    }

    const agregar = (grid, texto, accion) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'en-carp en-mas';
      b.innerHTML = `<span>+</span><b>${texto}</b>`;
      b.onclick = accion;
      grid.prepend(b);
    };
    agregar(G, 'Subir ensayo', () => $('eFile').click());
    agregar(A, 'Nuevo artículo', () => $('eNuevoArt').click());
    $('eNum').textContent = lista.length;
    $('eArtNum').textContent = articulos.length;
  }

  // ---------- Visor interno: lectura directa sin descarga automática ----------
  const visor = document.createElement('div');
  visor.id = 'visor';
  visor.innerHTML = `<div class="vs-barra"><b id="vsTit"></b><span class="vs-acc"><button type="button" id="vsBaja" title="Descargar">${svg('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>')}</button><button type="button" id="vsX" title="Cerrar">${ICONOS.x}</button></span></div><div id="vsCuerpo" class="vs-cuerpo"></div>`;
  document.body.append(visor);

  const cargarScript = src => new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = mal;
    document.head.append(s);
  });
  let pdfLib, mamLib;
  const cargarPdf = () => pdfLib ??= (window.pdfjsLib ? Promise.resolve() : cargarScript(PDFJS)).then(() => { pdfjsLib.GlobalWorkerOptions.workerSrc = PDFW; });
  const cargarMammoth = () => mamLib ??= window.mammoth ? Promise.resolve() : cargarScript(MAMMOTH);

  async function obtenerBuffer(f) {
    if (f instanceof ArrayBuffer) return f;
    if (ArrayBuffer.isView(f)) return f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength);
    if (f && typeof f.arrayBuffer === 'function') return await f.arrayBuffer();
    throw new Error('Formato de archivo no compatible con arrayBuffer');
  }

  async function verPdf(f, C) {
    await cargarPdf();
    const pdf = await pdfjsLib.getDocument({ data: await obtenerBuffer(f) }).promise;
    C.innerHTML = '';
    const ancho = Math.min(C.clientWidth - 24, 900);
    const base = (await pdf.getPage(1)).getViewport({ scale: 1 });
    const escala = ancho / base.width;
    obsAct = new IntersectionObserver(es => es.forEach(async e => {
      if (!e.isIntersecting) return;
      const cv = e.target;
      obsAct && obsAct.unobserve(cv);
      const pg = await pdf.getPage(Number(cv.dataset.n));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vp = pg.getViewport({ scale: escala * dpr });
      cv.width = vp.width; cv.height = vp.height;
      cv.style.width = vp.width / dpr + 'px'; cv.style.height = vp.height / dpr + 'px';
      await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
    }), { root: C, rootMargin: '700px' });
    for (let i = 1; i <= pdf.numPages; i++) {
      const cv = document.createElement('canvas');
      cv.className = 'vs-pagina';
      cv.dataset.n = i;
      cv.width = Math.round(ancho); cv.height = Math.round(base.height * escala);
      cv.style.width = ancho + 'px'; cv.style.height = base.height * escala + 'px';
      C.append(cv);
      obsAct.observe(cv);
    }
  }

  async function verDocx(f, C) {
    await cargarMammoth();
    const r = await mammoth.convertToHtml({ arrayBuffer: await obtenerBuffer(f) });
    C.innerHTML = '<div class="vs-doc"></div>';
    C.firstChild.innerHTML = r.value || '<p>El documento está vacío.</p>';
  }

  async function abrirVisor(a) {
    const C = $('vsCuerpo');
    $('vsTit').textContent = a.titulo || a.nombre;
    C.innerHTML = '<div class="vacio-msg">Abriendo…</div>';
    visor.classList.add('abierto');
    let f = guardados.get(a.id);
    if (!f) {
      f = await bdGet('e' + a.id, null);
      if (f) guardados.set(a.id, f);
    }
    if (!f) {
      C.innerHTML = '<div class="vacio-msg">No encontré el archivo guardado.</div>';
      return;
    }
    archivoAct = f;
    nombreAct = a.nombre || 'archivo';
    const ext = (nombreAct.split('.').pop() || '').toLowerCase();
    const tipo = (f && f.type) || '';

    try {
      if (tipo === 'application/pdf' || ext === 'pdf') {
        await verPdf(f, C);
      } else if (tipo.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) {
        if (urlAct) URL.revokeObjectURL(urlAct);
        const blob = f instanceof Blob ? f : new Blob([await obtenerBuffer(f)], { type: tipo || 'image/png' });
        urlAct = URL.createObjectURL(blob);
        C.innerHTML = '';
        const i = new Image();
        i.className = 'vs-pagina';
        i.src = urlAct;
        C.append(i);
      } else if (ext === 'docx') {
        await verDocx(f, C);
      } else if (['txt', 'md', 'csv', 'json'].includes(ext) || tipo.startsWith('text/')) {
        C.innerHTML = '<pre class="vs-doc vs-txt"></pre>';
        if (f && typeof f.text === 'function') {
          C.firstChild.textContent = await f.text();
        } else {
          C.firstChild.textContent = new TextDecoder().decode(await obtenerBuffer(f));
        }
      } else {
        C.innerHTML = '<div class="vacio-msg">Este tipo de archivo no se puede previsualizar aquí. Usa el botón de descarga arriba si deseas guardarlo.</div>';
      }
    } catch {
      C.innerHTML = '<div class="vacio-msg">No se pudo mostrar dentro del visor. Revisa tu conexión o usa el botón de descarga arriba.</div>';
    }
  }

  $('vsBaja').onclick = async () => {
    if (!archivoAct) return;
    const blob = archivoAct instanceof Blob ? archivoAct : new Blob([await obtenerBuffer(archivoAct)]);
    const tmpUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = tmpUrl;
    link.download = nombreAct;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(tmpUrl), 1000);
  };

  function cerrarVisor() {
    visor.classList.remove('abierto');
    if (obsAct) { obsAct.disconnect(); obsAct = null; }
    $('vsCuerpo').innerHTML = '';
    if (urlAct) { URL.revokeObjectURL(urlAct); urlAct = null; }
    archivoAct = null;
    nombreAct = '';
  }

  $('vsX').onclick = cerrarVisor;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && visor.classList.contains('abierto')) cerrarVisor(); });

  $('eBus').oninput = e => { filtroArch = e.target.value; pintar(); };
  $('eArtBus').oninput = e => { filtroArt = e.target.value; pintar(); };
  $('eNuevo').onclick = () => $('eFile').click();
  $('eFile').onchange = async e => {
    const archivos = [...e.target.files];
    e.target.value = '';
    for (const f of archivos) {
      const id = Date.now() + Math.random().toString(36).slice(2, 6);
      await bdSet('e' + id, f);
      lista.push({ id, titulo: f.name.replace(/\.[^.]+$/, ''), nombre: f.name, cat: '', color: COL[lista.length % COL.length] });
    }
    guardar('ensayos', lista);
    pintarCats(); pintar();
  };

  $('eNuevoArt').onclick = () => {
    const id = Date.now() + Math.random().toString(36).slice(2, 6);
    const color = COL[articulos.length % COL.length];
    const nuevo = { id, titulo: '', cat: catArt || '', url: '', info: '', color };
    articulos.unshift(nuevo);
    guardar('articulosEnsayos', articulos);
    pintarCats();
    pintar();
    abrirModalItem(nuevo, 'articulo');
  };

  $('eTit').oninput = e => {
    const it = actual();
    if (!it) return;
    it.titulo = e.target.value;
    guardar(tipoAbierto === 'articulo' ? 'articulosEnsayos' : 'ensayos', tipoAbierto === 'articulo' ? articulos : lista);
  };
  $('eCat').oninput = e => {
    const it = actual();
    if (!it) return;
    it.cat = e.target.value;
    guardar(tipoAbierto === 'articulo' ? 'articulosEnsayos' : 'ensayos', tipoAbierto === 'articulo' ? articulos : lista);
  };
  $('eUrl').oninput = e => {
    const it = art();
    if (!it) return;
    it.url = e.target.value.trim();
    guardar('articulosEnsayos', articulos);
  };
  $('eInfo').oninput = e => {
    const it = art();
    if (!it) return;
    it.info = e.target.value;
    guardar('articulosEnsayos', articulos);
  };
  $('eIrUrl').onclick = () => {
    const u = ($('eUrl').value || '').trim();
    if (!u) return;
    const href = /^https?:\/\//i.test(u) ? u : 'https://' + u;
    window.open(href, '_blank', 'noopener');
  };
  $('eAbrir').onclick = () => { const a = ens(); if (!a) return; V.cerrar(); abrirVisor(a); };
  $('eDel').onclick = async () => {
    const esArt = tipoAbierto === 'articulo';
    if (!confirm(esArt ? '¿Seguro que quieres borrar este artículo?' : '¿Seguro que quieres borrar este ensayo?')) return;
    if (esArt) {
      articulos = articulos.filter(a => a.id !== abierto);
      guardar('articulosEnsayos', articulos);
    } else {
      await bdDel('e' + abierto);
      guardados.delete(abierto);
      lista = lista.filter(a => a.id !== abierto);
      guardar('ensayos', lista);
    }
    V.cerrar();
  };

  V.alCerrar = () => { abierto = null; tipoAbierto = 'ensayo'; pintarCats(); pintar(); };
  pintarCats();
  pintar();
})();