(() => {
  const COL = ['#f9a8c0', '#ffd27f', '#a8e0b5', '#9ccff2', '#c7b2f0', '#ffb59a', '#8fdcd6', '#e3c9a0'];
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFW = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const MAMMOTH = 'https://cdn.jsdelivr.net/npm/mammoth@1.9.0/mammoth.browser.min.js';
  let lista = leer('ensayos', []), abierto = null, filtro = '', cat = '';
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
.en-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:26px 18px;padding:14px 0 130px}
.en-vacio{grid-column:1/-1;text-align:center;opacity:.55;padding:40px 10px;line-height:1.6}
.en-carp{border:none;background:none;cursor:pointer;text-align:center;padding:8px;border-radius:12px;color:#111;transition:.15s}
.en-carp:hover{transform:translateY(-4px);background:rgba(0,0,0,.05)}
.en-carp svg{width:120px;height:100px}
.en-carp b{display:block;margin-top:6px;font-size:13px;letter-spacing:1px;text-transform:uppercase;word-break:break-word}
.en-carp small{display:block;font-size:11px;opacity:.6;margin-top:2px}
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
@media(max-width:800px){.vs-cuerpo{padding:8px}.vs-doc{padding:20px 18px}}`;
  document.head.append(st);

  const carpeta = c => `<svg viewBox="0 0 90 76"><path d="M6 12q0-5 5-5h18q3 0 5 3l3 4h42q5 0 5 5v44q0 5-5 5H11q-5 0-5-5z" fill="${c}" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M6 26h78v37q0 5-5 5H11q-5 0-5-5z" fill="${c}" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M6 26h78v37q0 5-5 5H11q-5 0-5-5z" fill="rgba(255,255,255,.55)"/><path d="M14 60h62" stroke="#111" stroke-width="3" stroke-linecap="round"/></svg>`;

  $('ensayos').innerHTML = `
    <div class="panel-cab en-cab">
      <div id="eCats" class="en-cats"></div>
      <label class="buscador">${ICONOS.lupa}<input id="eBus" placeholder="Buscar ensayo..."></label></div>
    <div id="eGrid" class="en-grid"></div>
    <input type="file" id="eFile" multiple hidden>
    <button class="flotante" id="eNuevo" title="Agregar archivo">${ICONOS.agregarDoc}</button>`;

  const V = ventana(`${cabModal('Mi ensayo')}
    <label class="campo">Título<input id="eTit"></label>
    <label class="campo">Categoría<input id="eCat" list="eCatsLista" placeholder="Biografías, Temas... (separa con comas)"></label>
    <datalist id="eCatsLista"></datalist>
    <button type="button" id="eAbrir" class="btn-principal">Abrir archivo</button>
    <p><button type="button" id="eDel" class="btn-borrar">Borrar ensayo</button></p>`);
  const ens = () => lista.find(a => a.id === abierto);

  const etiquetas = a => (a.cat || '').split(',').map(s => s.trim()).filter(Boolean);
  function todasCats() {
    const m = new Map();
    lista.forEach(a => etiquetas(a).forEach(t => { if (!m.has(t.toLowerCase())) m.set(t.toLowerCase(), t); }));
    return [...m.values()].sort((x, y) => x.localeCompare(y, 'es'));
  }
  function pintarCats() {
    const cs = todasCats(), C = $('eCats');
    if (cat && !cs.some(c => c.toLowerCase() === cat.toLowerCase())) cat = '';
    C.innerHTML = '';
    $('eCatsLista').innerHTML = cs.map(c => `<option value="${c.replace(/"/g, '&quot;')}">`).join('');
    if (!cs.length) return;
    ['', ...cs].forEach(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c || 'Todos';
      b.className = c.toLowerCase() === cat.toLowerCase() ? 'on' : '';
      b.onclick = () => { cat = c; pintarCats(); pintar(); };
      C.append(b);
    });
  }

  function pintar() {
    const G = $('eGrid'), q = filtro.toLowerCase();
    G.innerHTML = '';
    const vis = lista.filter(a => (a.titulo + ' ' + a.cat).toLowerCase().includes(q) && (!cat || etiquetas(a).some(t => t.toLowerCase() === cat.toLowerCase())));
    vis.forEach(a => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'en-carp';
      b.innerHTML = carpeta(a.color) + '<b></b><small></small>';
      b.querySelector('b').textContent = a.titulo || 'Sin título';
      b.querySelector('small').textContent = etiquetas(a).join(' · ');
      b.onclick = () => { abierto = a.id; $('eTit').value = a.titulo; $('eCat').value = a.cat; V.abrir(); };
      G.append(b);
    });
    if (!vis.length) G.innerHTML = `<div class="en-vacio">${lista.length ? 'No encontré ningún ensayo con eso.' : 'Aquí aparecerán tus ensayos como carpetas de colores.<br>Toca el icono de abajo a la derecha para agregar el primero.'}</div>`;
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

  $('eBus').oninput = e => { filtro = e.target.value; pintar(); };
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
  $('eTit').oninput = e => { ens().titulo = e.target.value; guardar('ensayos', lista); };
  $('eCat').oninput = e => { ens().cat = e.target.value; guardar('ensayos', lista); };
  $('eAbrir').onclick = () => { const a = ens(); V.cerrar(); abrirVisor(a); };
  $('eDel').onclick = async () => {
    if (!confirm('¿Seguro que quieres borrar este ensayo?')) return;
    await bdDel('e' + abierto);
    guardados.delete(abierto);
    lista = lista.filter(a => a.id !== abierto);
    guardar('ensayos', lista);
    V.cerrar();
  };
  V.alCerrar = () => { abierto = null; pintarCats(); pintar(); };
  pintarCats();
  pintar();
})();