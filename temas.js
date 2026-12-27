(async () => {
  const COL = ['#e4572e', '#f3a712', '#4caf7d', '#2f7fa8', '#8e5fc4', '#d9528a', '#2b8a8a', '#7a5c3e'];
  const PALETA = [
    '#0ea5e9', '#16a34a', '#eab308', '#f97316', '#e07a5f', '#a855f7', '#818cf8',
    '#2dd4bf', '#bef264', '#fef08a', '#fed7aa', '#fbcfe8', '#e9d5ff', '#ddd6fe',
    '#f3f4f6', '#d1d5db', '#9ca3af', '#6b7280', '#4b5563', '#374151', '#111827'
  ];

  const leerNotasLocal = () => {
    try { return JSON.parse(localStorage.getItem('brujita_pdfNotas') || '{}'); }
    catch { return {}; }
  };
  const guardarNotasLocal = obj => {
    try { localStorage.setItem('brujita_pdfNotas', JSON.stringify(obj)); } catch {}
  };

  let temas = await bdGet('temas', []);
  if (!Array.isArray(temas)) temas = [];
  let tl = leer('tlibros', []);
  if (!Array.isArray(tl)) tl = [];

  let pdfNotas = leerNotasLocal();
  try {
    const nubeNotas = typeof bdGet === 'function'
      ? await bdGet('pdfNotas', null)
      : (window.nube ? await nube.get('pdfNotas', null) : null);
    if (nubeNotas && typeof nubeNotas === 'object' && !Array.isArray(nubeNotas)) {
      pdfNotas = { ...nubeNotas, ...pdfNotas };
    }
  } catch {}
  if (!pdfNotas || typeof pdfNotas !== 'object' || Array.isArray(pdfNotas)) pdfNotas = {};

  let sel = null, filtro = '', rango = null, tmr, reemplazarDe = null;

  const st = document.createElement('style');
  st.textContent = `
.portada-l{width:120px;height:170px}
.libro-card{position:relative}
.libro-card .upd{position:absolute;top:-8px;left:-8px;width:24px;height:24px;border-radius:50%;border:none;background:#111;color:#fff;cursor:pointer;display:none;align-items:center;justify-content:center;padding:0;font-size:12px}
.libro-card:hover .upd{display:flex}

/* Visor PDF pantalla completa */
.pdf-modal{position:fixed;inset:0;z-index:9999;background:#14161a;color:#f3f4f6;display:grid;grid-template-rows:48px 1fr;overflow:hidden}
.pdf-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 14px;background:#1d2026;border-bottom:1px solid rgba(255,255,255,.08)}
.pdf-top-g{display:flex;align-items:center;gap:8px;min-width:0}
.pdf-titulo{font-size:13px;font-weight:600;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.9}
.pdf-estado{font-size:11px;opacity:.7;white-space:nowrap}
.pdf-btn{border:1px solid rgba(255,255,255,.14);background:#282c34;color:#f3f4f6;border-radius:8px;padding:5px 9px;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.pdf-btn:hover{background:#343944}
.pdf-btn.prim{background:var(--turquesa,#0d9488);border-color:transparent;color:#fff;font-weight:600}
.pdf-ir-in{width:118px;padding:4px 8px;border-radius:7px;border:1px solid rgba(255,255,255,.18);background:#14161a;color:#fff;font-size:12px}
.pdf-ir-in::placeholder{color:rgba(255,255,255,.45)}

.pdf-body{position:relative;display:grid;grid-template-columns:52px 1fr 52px;height:100%;overflow:hidden}
.pdf-rail{background:#1d2026;border-right:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;align-items:center;padding:10px 4px;gap:8px;z-index:2}
.pdf-rail.der{border-right:none;border-left:1px solid rgba(255,255,255,.08)}
.pdf-tool{width:38px;height:38px;border-radius:9px;border:1px solid transparent;background:transparent;color:#e5e7eb;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.pdf-tool:hover{background:rgba(255,255,255,.08)}
.pdf-tool.on{background:#2563eb;color:#fff}
.pdf-tool.borrador.on{background:#db2777;color:#fff}
.pdf-dot{width:18px;height:18px;border-radius:50%;border:2px solid rgba(255,255,255,.65)}
.pdf-sep{width:24px;height:1px;background:rgba(255,255,255,.12);margin:2px 0}

.pdf-pop{position:fixed;top:64px;left:62px;z-index:10002;background:#24272e;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:10px;box-shadow:0 12px 28px rgba(0,0,0,.45);display:none;width:214px}
.pdf-pop.open{display:block}
.pdf-pop-t{font-size:11px;opacity:.8;margin-bottom:8px;font-weight:600}
.pdf-grid-col{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}
.pdf-sw{width:24px;height:24px;border-radius:5px;border:1px solid rgba(255,255,255,.15);cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px}
.pdf-sw.on{outline:2px solid #fff;outline-offset:1px}

.pdf-menu{position:fixed;top:64px;right:62px;z-index:10002;background:#24272e;border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:6px;min-width:215px;box-shadow:0 12px 28px rgba(0,0,0,.45);display:none;flex-direction:column;gap:2px}
.pdf-menu.open{display:flex}
.pdf-menu button{border:none;background:transparent;color:#f3f4f6;padding:8px 10px;border-radius:7px;text-align:left;font-size:12px;cursor:pointer;display:flex;justify-content:space-between;align-items:center}
.pdf-menu button:hover{background:rgba(255,255,255,.08)}

.pdf-stage{overflow:auto;padding:18px;display:flex;justify-content:center;align-items:flex-start;gap:18px;background:#14161a}
.pdf-stage.oscuro-pag .pdf-wrap-pag canvas:first-child{filter:invert(.9) hue-rotate(180deg)}
.pdf-pages{display:flex;gap:18px;align-items:flex-start;flex-wrap:nowrap}
.pdf-wrap-pag{position:relative;display:inline-block;box-shadow:0 10px 30px rgba(0,0,0,.45);background:#fff}
.pdf-wrap-pag canvas:first-child{display:block}
.pdf-layer{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair;touch-action:none}
.pdf-layer.borrador{cursor:cell}

/* Pin limpio: solo ícono, sin texto tapando la hoja */
.pdf-nota-pin{position:absolute;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;border:2px solid #111;background:#fef08a;color:#111;font-size:12px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,.35);cursor:pointer;z-index:3;padding:0}
.pdf-nota-pin:hover{transform:translate(-50%,-50%) scale(1.12)}

/* Burbuja de lectura/edición al presionar el pin */
.pdf-nota-box{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10003;width:min(420px,92vw);background:#232730;color:#f3f4f6;border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:12px 14px;box-shadow:0 14px 36px rgba(0,0,0,.55);display:none;flex-direction:column;gap:8px}
.pdf-nota-box.open{display:flex}
.pdf-nota-box textarea{width:100%;min-height:74px;box-sizing:border-box;border-radius:8px;border:1px solid rgba(255,255,255,.18);background:#14161a;color:#fff;padding:8px 10px;font:13px/1.45 inherit;resize:vertical}
.pdf-nota-act{display:flex;justify-content:flex-end;gap:8px}`;
  document.head.append(st);

  $('temas').innerHTML = `
    <div class="libros-fila" id="tLibros"></div>
    <div class="linea"></div>
    <div class="secc-titulo"><label class="buscador">${ICONOS.lupa}<input id="tBus" placeholder="Buscar por tema o etiqueta..."></label></div>
    <div class="temas-zona">
      <div class="temas-lista">
        <div class="tema-nuevo">
          <input id="tNom" placeholder="Escribir tema">
          <input id="tEti" placeholder="Etiquetas: materia cálculo, repasar...">
          <button id="tAdd" class="btn-principal">+ Agregar tema</button>
        </div>
        <div id="tLista"></div>
      </div>
      <div class="pizarra" id="tPizarra"></div>
    </div>
    <input type="file" id="tFile" hidden>
    <input type="file" id="tReemplazar" hidden>
    <input type="file" id="tImg" accept="image/*" hidden>`;

  const salvar = () => bdSet('temas', temas);
  const salvarLento = () => { clearTimeout(tmr); tmr = setTimeout(salvar, 400); };
  const salvarNotasPdf = async () => {
    guardarNotasLocal(pdfNotas);
    try { if (typeof guardar === 'function') guardar('pdfNotas', pdfNotas); } catch {}
    try {
      if (window.nube && typeof nube.set === 'function') nube.set('pdfNotas', pdfNotas);
      if (typeof bdSet === 'function') await bdSet('pdfNotas', pdfNotas);
    } catch {}
  };
  const tema = () => temas.find(t => t.id === sel);
  const etiquetas = txt => txt.split(',').map(s => s.trim()).filter(Boolean);

  let pdfLib;
  const cargarPdf = () => pdfLib ??= new Promise((ok, mal) => {
    if (window.pdfjsLib) return ok(window.pdfjsLib);
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.onload = () => {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      ok(pdfjsLib);
    };
    s.onerror = mal;
    document.head.append(s);
  });

  async function portadaPdf(f) {
    try {
      const lib = await cargarPdf();
      const pdf = await lib.getDocument({ data: await f.arrayBuffer() }).promise;
      const pg = await pdf.getPage(1);
      const vp = pg.getViewport({ scale: 300 / pg.getViewport({ scale: 1 }).width });
      const cv = document.createElement('canvas');
      cv.width = vp.width; cv.height = vp.height;
      await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      return cv.toDataURL('image/jpeg', 0.8);
    } catch { return ''; }
  }

  async function aplicarPortada(f, reg) {
    const poner = url => {
      if (url) {
        reg.portada = url;
        guardar('tlibros', tl);
        pintarLibros();
      }
    };
    if (f.type.startsWith('image/')) leerImagen(f, 300, 0.8, poner);
    else if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) poner(await portadaPdf(f));
  }

  const hexRgba = (hex, alpha) => {
    const n = parseInt(hex.replace('#', ''), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  };

  async function abrirVisorPdf(libro, claveLibro) {
    const blob = await bdGet(claveLibro, null);
    if (!blob) return abrirGuardado(claveLibro);
    const esPdf = blob.type === 'application/pdf' || /\.pdf$/i.test(libro.nombre || '');
    if (!esPdf) return abrirGuardado(claveLibro);

    const lib = await cargarPdf();
    const doc = await lib.getDocument({ data: await blob.arrayBuffer() }).promise;
    const key = String(libro.id);

    const localActual = leerNotasLocal();
    if (localActual[key] && (!pdfNotas[key] || !Object.keys(pdfNotas[key].marcas || {}).length)) {
      pdfNotas[key] = localActual[key];
    }
    if (!pdfNotas[key] || typeof pdfNotas[key] !== 'object') {
      pdfNotas[key] = { pag: 1, marcas: {}, notas: {} };
    }
    const estado = pdfNotas[key];
    if (!estado.marcas || typeof estado.marcas !== 'object') estado.marcas = {};
    if (!estado.notas || typeof estado.notas !== 'object') estado.notas = {};

    let pagActual = Math.min(Math.max(1, Number(estado.pag) || 1), doc.numPages);
    let herramienta = 'resaltar'; // resaltar | subrayar | tachar | lapiz | nota | borrador
    let colorHex = '#eab308';
    let zoom = 1.25;
    let rotacion = 0;
    let dosPaginas = false;
    let pagOscura = false;
    let notaActiva = null; // { numPag, idx, ly, pinesEl }

    const modal = document.createElement('div');
    modal.className = 'pdf-modal';
    modal.innerHTML = `
      <div class="pdf-top">
        <div class="pdf-top-g">
          <span class="pdf-titulo" title="${libro.nombre}">${libro.nombre}</span>
          <button type="button" class="pdf-btn" id="pdfPrev">◀</button>
          <input type="text" class="pdf-ir-in" id="pdfIr" placeholder="Ej: pagina 40" title="Escribe el número o 'pagina 40'">
          <span class="pdf-estado" id="pdfNum">${pagActual} / ${doc.numPages}</span>
          <button type="button" class="pdf-btn" id="pdfNext">▶</button>
          <span class="pdf-estado" id="pdfEstado"></span>
        </div>
        <div class="pdf-top-g">
          <button type="button" class="pdf-btn" id="pdfFs">Pantalla completa</button>
          <button type="button" class="pdf-btn prim" id="pdfClose">Guardar y salir</button>
        </div>
      </div>

      <div class="pdf-body">
        <aside class="pdf-rail">
          <button type="button" class="pdf-tool on" data-t="resaltar" title="Resaltar">🖍</button>
          <button type="button" class="pdf-tool" data-t="subrayar" title="Subrayar">U̲</button>
          <button type="button" class="pdf-tool" data-t="tachar" title="Tachar">S̶</button>
          <button type="button" class="pdf-tool" data-t="lapiz" title="Dibujo libre">✎</button>
          <button type="button" class="pdf-tool" data-t="nota" title="Poner pin de nota">📌</button>
          <button type="button" class="pdf-tool borrador" data-t="borrador" title="Borrador">🧽</button>
          <div class="pdf-sep"></div>
          <button type="button" class="pdf-tool" id="pdfColorBtn" title="Color"><span class="pdf-dot" id="pdfColorDot"></span></button>
        </aside>

        <main class="pdf-stage" id="pdfStage">
          <div class="pdf-pages" id="pdfPages"></div>
        </main>

        <aside class="pdf-rail der">
          <button type="button" class="pdf-tool" id="pdfZoomIn" title="Acercar">+</button>
          <button type="button" class="pdf-tool" id="pdfZoomOut" title="Alejar">−</button>
          <button type="button" class="pdf-tool" id="pdfRot" title="Rotar">↻</button>
          <div class="pdf-sep"></div>
          <button type="button" class="pdf-tool" id="pdfVistaBtn" title="Vista y tema">⚙</button>
        </aside>
      </div>

      <div class="pdf-pop" id="pdfPop">
        <div class="pdf-pop-t">Color de marcado</div>
        <div class="pdf-grid-col" id="pdfGridCol"></div>
      </div>

      <div class="pdf-menu" id="pdfMenu">
        <button type="button" id="optDosPag">Vista de dos páginas <span id="chkDos"></span></button>
        <button type="button" id="optPagOsc">Tema de página oscuro <span id="chkOsc"></span></button>
        <button type="button" id="optAncho">Ajustar zoom base</button>
      </div>

      <div class="pdf-nota-box" id="pdfNotaBox">
        <strong style="font-size:12px">Nota del PDF</strong>
        <textarea id="pdfNotaTxt" placeholder="Escribe tu nota..."></textarea>
        <div class="pdf-nota-act">
          <button type="button" class="pdf-btn" id="pdfNotaDel">Borrar nota</button>
          <button type="button" class="pdf-btn" id="pdfNotaCancel">Cerrar</button>
          <button type="button" class="pdf-btn prim" id="pdfNotaSave">Guardar</button>
        </div>
      </div>`;
    document.body.append(modal);

    const pagesEl = modal.querySelector('#pdfPages');
    const stageEl = modal.querySelector('#pdfStage');
    const estTxt = modal.querySelector('#pdfEstado');
    const irIn = modal.querySelector('#pdfIr');
    const popCol = modal.querySelector('#pdfPop');
    const menuVista = modal.querySelector('#pdfMenu');
    const dotCol = modal.querySelector('#pdfColorDot');
    const notaBox = modal.querySelector('#pdfNotaBox');
    const notaTxt = modal.querySelector('#pdfNotaTxt');

    const pintarPaleta = () => {
      dotCol.style.background = colorHex;
      const g = modal.querySelector('#pdfGridCol');
      g.innerHTML = PALETA.map(c =>
        `<button type="button" class="pdf-sw ${c === colorHex ? 'on' : ''}" data-c="${c}" style="background:${c}">${c === colorHex ? '✓' : ''}</button>`
      ).join('');
      g.querySelectorAll('.pdf-sw').forEach(b => {
        b.onclick = () => {
          colorHex = b.dataset.c;
          pintarPaleta();
          popCol.classList.remove('open');
        };
      });
    };
    pintarPaleta();

    const guardarSilencioso = async () => {
      estado.pag = pagActual;
      pdfNotas[key] = estado;
      estTxt.textContent = 'Guardando…';
      await salvarNotasPdf();
      estTxt.textContent = 'Guardado';
    };

    const abrirCajaNota = (numPag, idx, ly, pinesEl) => {
      const lista = estado.notas[numPag] || [];
      const n = lista[idx];
      if (!n) return;
      notaActiva = { numPag, idx, ly, pinesEl };
      notaTxt.value = n.txt || '';
      notaBox.classList.add('open');
      notaTxt.focus();
    };

    const cerrarCajaNota = () => {
      notaActiva = null;
      notaBox.classList.remove('open');
    };

    let trazoActivo = null;
    let borrandoArrastre = false;

    const borrarEnPunto = (numPag, x, y, ly, pinesEl) => {
      let cambio = false;
      const lista = estado.marcas[numPag] || [];
      for (let i = lista.length - 1; i >= 0; i--) {
        const m = lista[i];
        const toca = m.pts
          ? m.pts.some(p => Math.hypot(p.x - x, p.y - y) < 0.035)
          : (x >= m.x - 0.015 && x <= m.x + m.w + 0.015 && y >= m.y - 0.015 && y <= m.y + m.h + 0.015);
        if (toca) {
          lista.splice(i, 1);
          cambio = true;
        }
      }
      if (!lista.length) delete estado.marcas[numPag];

      const notasPag = estado.notas[numPag] || [];
      for (let i = notasPag.length - 1; i >= 0; i--) {
        if (Math.hypot(notasPag[i].x - x, notasPag[i].y - y) < 0.035) {
          notasPag.splice(i, 1);
          cambio = true;
        }
      }
      if (!notasPag.length) delete estado.notas[numPag];

      if (cambio) pintarCapaPag(ly, pinesEl, numPag);
      return cambio;
    };

    const pintarCapaPag = (ly, pinesEl, numPag) => {
      const lctx = ly.getContext('2d');
      lctx.clearRect(0, 0, ly.width, ly.height);
      const lista = estado.marcas[numPag] || [];
      lista.forEach(m => {
        if (m.tipo === 'lapiz' && Array.isArray(m.pts) && m.pts.length > 1) {
          lctx.beginPath();
          lctx.strokeStyle = hexRgba(m.c || colorHex, 0.78);
          lctx.lineWidth = Math.max(2, (m.g || 3) * (ly.width / 800));
          lctx.lineCap = 'round';
          lctx.lineJoin = 'round';
          m.pts.forEach((pt, idx) => {
            const x = pt.x * ly.width, y = pt.y * ly.height;
            if (idx === 0) lctx.moveTo(x, y);
            else lctx.lineTo(x, y);
          });
          lctx.stroke();
          return;
        }
        const x = m.x * ly.width, y = m.y * ly.height, w = m.w * ly.width, h = m.h * ly.height;
        if (m.tipo === 'subrayar') {
          lctx.fillStyle = hexRgba(m.c || colorHex, 0.85);
          lctx.fillRect(x, y + h - 3, w, 3);
        } else if (m.tipo === 'tachar') {
          lctx.fillStyle = hexRgba(m.c || colorHex, 0.85);
          lctx.fillRect(x, y + h * 0.5 - 1.5, w, 3);
        } else {
          lctx.fillStyle = hexRgba(m.c || colorHex, 0.38);
          lctx.fillRect(x, y, w, h);
        }
      });

      pinesEl.innerHTML = '';
      const notasPag = estado.notas[numPag] || [];
      notasPag.forEach((n, idx) => {
        const pin = document.createElement('button');
        pin.type = 'button';
        pin.className = 'pdf-nota-pin';
        pin.style.left = (n.x * 100) + '%';
        pin.style.top = (n.y * 100) + '%';
        pin.textContent = '📌';
        pin.title = 'Toca para ver o editar nota';
        pin.onclick = async e => {
          e.stopPropagation();
          if (herramienta === 'borrador') {
            notasPag.splice(idx, 1);
            if (!notasPag.length) delete estado.notas[numPag];
            pintarCapaPag(ly, pinesEl, numPag);
            await guardarSilencioso();
            return;
          }
          abrirCajaNota(numPag, idx, ly, pinesEl);
        };
        pinesEl.append(pin);
      });
    };

    const crearHoja = async numPag => {
      const pg = await doc.getPage(numPag);
      const vp = pg.getViewport({ scale: zoom, rotation: rotacion });
      const wrap = document.createElement('div');
      wrap.className = 'pdf-wrap-pag';
      const cv = document.createElement('canvas');
      const ly = document.createElement('canvas');
      const pinesEl = document.createElement('div');
      cv.width = ly.width = vp.width;
      cv.height = ly.height = vp.height;
      ly.className = 'pdf-layer' + (herramienta === 'borrador' ? ' borrador' : '');
      await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      wrap.append(cv, ly, pinesEl);
      pintarCapaPag(ly, pinesEl, numPag);

      ly.onmousedown = async e => {
        if (e.button !== 0) return;
        cerrarCajaNota();
        const rect = ly.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        if (herramienta === 'nota') {
          estado.notas[numPag] = estado.notas[numPag] || [];
          estado.notas[numPag].push({ x, y, txt: '' });
          const idx = estado.notas[numPag].length - 1;
          pintarCapaPag(ly, pinesEl, numPag);
          abrirCajaNota(numPag, idx, ly, pinesEl);
          return;
        }

        if (herramienta === 'borrador') {
          borrandoArrastre = true;
          if (borrarEnPunto(numPag, x, y, ly, pinesEl)) {
            await guardarSilencioso();
          }
          return;
        }

        trazoActivo = {
          numPag, ly, pinesEl, rect,
          tipo: herramienta,
          x0: x, y0: y,
          pts: herramienta === 'lapiz' ? [{ x, y }] : null,
          m: null
        };
      };

      ly.onmousemove = async e => {
        if (borrandoArrastre && herramienta === 'borrador') {
          const rect = ly.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width;
          const y = (e.clientY - rect.top) / rect.height;
          borrarEnPunto(numPag, x, y, ly, pinesEl);
          return;
        }
        if (!trazoActivo || trazoActivo.numPag !== numPag) return;
        const rect = trazoActivo.rect;
        const x1 = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const y1 = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        if (trazoActivo.tipo === 'lapiz') {
          trazoActivo.pts.push({ x: x1, y: y1 });
          trazoActivo.m = { tipo: 'lapiz', pts: trazoActivo.pts, c: colorHex, g: 3 };
        } else {
          trazoActivo.m = {
            tipo: trazoActivo.tipo,
            x: Math.min(trazoActivo.x0, x1),
            y: Math.min(trazoActivo.y0, y1),
            w: Math.abs(x1 - trazoActivo.x0),
            h: Math.abs(y1 - trazoActivo.y0),
            c: colorHex
          };
        }
        pintarCapaPag(ly, pinesEl, numPag);
        const lctx = ly.getContext('2d');
        const m = trazoActivo.m;
        if (m.tipo === 'lapiz') {
          lctx.beginPath();
          lctx.strokeStyle = hexRgba(m.c, 0.78);
          lctx.lineWidth = Math.max(2, 3 * (ly.width / 800));
          m.pts.forEach((pt, i) => i ? lctx.lineTo(pt.x * ly.width, pt.y * ly.height) : lctx.moveTo(pt.x * ly.width, pt.y * ly.height));
          lctx.stroke();
        } else if (m.tipo === 'subrayar') {
          lctx.fillStyle = hexRgba(m.c, 0.85);
          lctx.fillRect(m.x * ly.width, (m.y + m.h) * ly.height - 3, m.w * ly.width, 3);
        } else if (m.tipo === 'tachar') {
          lctx.fillStyle = hexRgba(m.c, 0.85);
          lctx.fillRect(m.x * ly.width, (m.y + m.h * 0.5) * ly.height - 1.5, m.w * ly.width, 3);
        } else {
          lctx.fillStyle = hexRgba(m.c, 0.38);
          lctx.fillRect(m.x * ly.width, m.y * ly.height, m.w * ly.width, m.h * ly.height);
        }
      };

      return wrap;
    };

    const onUp = async () => {
      if (borrandoArrastre) {
        borrandoArrastre = false;
        await guardarSilencioso();
      }
      if (!trazoActivo) return;
      const { numPag, ly, pinesEl, tipo, m } = trazoActivo;
      trazoActivo = null;
      const valido = m && (tipo === 'lapiz' ? m.pts.length > 2 : (m.w > 0.01 && (tipo === 'subrayar' || tipo === 'tachar' || m.h > 0.004)));
      if (valido) {
        estado.marcas[numPag] = estado.marcas[numPag] || [];
        estado.marcas[numPag].push(m);
        await guardarSilencioso();
      }
      pintarCapaPag(ly, pinesEl, numPag);
    };
    window.addEventListener('mouseup', onUp);

    const renderVista = async () => {
      stageEl.classList.toggle('oscuro-pag', pagOscura);
      modal.querySelector('#chkDos').textContent = dosPaginas ? '✓' : '';
      modal.querySelector('#chkOsc').textContent = pagOscura ? '✓' : '';
      modal.querySelector('#pdfNum').textContent = `${pagActual} / ${doc.numPages}`;
      pagesEl.innerHTML = '';
      pagesEl.append(await crearHoja(pagActual));
      if (dosPaginas && pagActual < doc.numPages) {
        pagesEl.append(await crearHoja(pagActual + 1));
      }
    };

    const irPag = async n => {
      const destino = Math.min(Math.max(1, Number(n) || 1), doc.numPages);
      cerrarCajaNota();
      if (destino === pagActual) return;
      pagActual = destino;
      await renderVista();
      await guardarSilencioso();
    };

    const parsearPagina = txt => {
      const match = String(txt || '').match(/\d+/);
      return match ? Number(match[0]) : null;
    };

    irIn.addEventListener('keydown', async e => {
      if (e.key !== 'Enter') return;
      const num = parsearPagina(irIn.value);
      if (!num) return;
      await irPag(num);
      irIn.value = '';
    });

    modal.querySelectorAll('.pdf-tool[data-t]').forEach(b => {
      b.onclick = () => {
        herramienta = b.dataset.t;
        modal.querySelectorAll('.pdf-tool[data-t]').forEach(x => x.classList.toggle('on', x === b));
        modal.querySelectorAll('.pdf-layer').forEach(ly => ly.classList.toggle('borrador', herramienta === 'borrador'));
      };
    });

    modal.querySelector('#pdfColorBtn').onclick = e => {
      e.stopPropagation();
      menuVista.classList.remove('open');
      popCol.classList.toggle('open');
    };
    modal.querySelector('#pdfVistaBtn').onclick = e => {
      e.stopPropagation();
      popCol.classList.remove('open');
      menuVista.classList.toggle('open');
    };
    modal.onclick = () => { popCol.classList.remove('open'); menuVista.classList.remove('open'); };

    modal.querySelector('#pdfPrev').onclick = () => irPag(pagActual - (dosPaginas ? 2 : 1));
    modal.querySelector('#pdfNext').onclick = () => irPag(pagActual + (dosPaginas ? 2 : 1));

    modal.querySelector('#pdfZoomIn').onclick = async () => { zoom = Math.min(2.4, +(zoom + 0.15).toFixed(2)); await renderVista(); };
    modal.querySelector('#pdfZoomOut').onclick = async () => { zoom = Math.max(0.7, +(zoom - 0.15).toFixed(2)); await renderVista(); };
    modal.querySelector('#pdfRot').onclick = async () => { rotacion = (rotacion + 90) % 360; await renderVista(); };

    modal.querySelector('#optDosPag').onclick = async () => { dosPaginas = !dosPaginas; await renderVista(); };
    modal.querySelector('#optPagOsc').onclick = () => { pagOscura = !pagOscura; stageEl.classList.toggle('oscuro-pag', pagOscura); modal.querySelector('#chkOsc').textContent = pagOscura ? '✓' : ''; };
    modal.querySelector('#optAncho').onclick = async () => { zoom = 1.25; rotacion = 0; await renderVista(); };

    modal.querySelector('#pdfNotaSave').onclick = async () => {
      if (!notaActiva) return;
      const { numPag, idx, ly, pinesEl } = notaActiva;
      const lista = estado.notas[numPag] || [];
      const txt = notaTxt.value.trim();
      if (!txt) lista.splice(idx, 1);
      else lista[idx].txt = txt;
      if (!lista.length) delete estado.notas[numPag];
      cerrarCajaNota();
      pintarCapaPag(ly, pinesEl, numPag);
      await guardarSilencioso();
    };

    modal.querySelector('#pdfNotaDel').onclick = async () => {
      if (!notaActiva) return;
      const { numPag, idx, ly, pinesEl } = notaActiva;
      const lista = estado.notas[numPag] || [];
      lista.splice(idx, 1);
      if (!lista.length) delete estado.notas[numPag];
      cerrarCajaNota();
      pintarCapaPag(ly, pinesEl, numPag);
      await guardarSilencioso();
    };

    modal.querySelector('#pdfNotaCancel').onclick = () => {
      if (notaActiva) {
        const { numPag, idx, ly, pinesEl } = notaActiva;
        const lista = estado.notas[numPag] || [];
        if (lista[idx] && !lista[idx].txt) {
          lista.splice(idx, 1);
          if (!lista.length) delete estado.notas[numPag];
          pintarCapaPag(ly, pinesEl, numPag);
        }
      }
      cerrarCajaNota();
    };

    modal.querySelector('#pdfFs').onclick = async () => {
      try {
        if (!document.fullscreenElement) await modal.requestFullscreen();
        else await document.exitFullscreen();
      } catch {}
    };

    modal.querySelector('#pdfClose').onclick = async () => {
      window.removeEventListener('mouseup', onUp);
      await guardarSilencioso();
      try { if (document.fullscreenElement) await document.exitFullscreen(); } catch {}
      modal.remove();
    };

    await renderVista();
  }

  function pintarLibros() {
    const L = $('tLibros');
    L.innerHTML = '';
    const add = document.createElement('button');
    add.className = 'libro-add';
    add.title = 'Agregar libro (PDF, Word o imagen)';
    add.innerHTML = ICONOS.agregarDoc;
    add.onclick = () => $('tFile').click();
    L.append(add);
    tl.forEach(l => {
      const claveLibro = 'tl' + l.id;
      const c = document.createElement('div');
      c.className = 'libro-card';
      c.title = l.nombre;
      const p = document.createElement('div');
      p.className = 'portada-l';
      if (l.portada) p.style.backgroundImage = `url(${l.portada})`;
      else { p.style.backgroundColor = l.color; p.textContent = l.nombre.replace(/\.[^.]+$/, ''); }
      p.onclick = () => abrirVisorPdf(l, claveLibro);

      const upd = document.createElement('button');
      upd.className = 'upd';
      upd.title = 'Subir versión editada';
      upd.textContent = '↻';
      upd.onclick = ev => {
        ev.stopPropagation();
        reemplazarDe = l;
        $('tReemplazar').click();
      };

      const x = document.createElement('button');
      x.className = 'x'; x.title = 'Quitar'; x.innerHTML = ICONOS.x;
      x.onclick = async () => {
        if (!confirm('¿Quitar este libro?')) return;
        tl = tl.filter(k => k.id !== l.id);
        guardar('tlibros', tl);
        delete pdfNotas[String(l.id)];
        await salvarNotasPdf();
        await bdDel(claveLibro);
        pintarLibros();
      };
      c.append(p, upd, x);
      L.append(c);
    });
  }

  $('tFile').onchange = async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const id = Date.now();
    const claveLibro = 'tl' + id;
    await bdSet(claveLibro, f);
    const reg = { id, nombre: f.name, color: COL[tl.length % COL.length], portada: '' };
    tl.push(reg); guardar('tlibros', tl); pintarLibros();
    await aplicarPortada(f, reg);
  };

  $('tReemplazar').onchange = async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f || !reemplazarDe) return;
    const reg = reemplazarDe;
    reemplazarDe = null;
    await bdSet('tl' + reg.id, f);
    reg.nombre = f.name;
    guardar('tlibros', tl);
    pintarLibros();
    await aplicarPortada(f, reg);
  };

  function pintarLista() {
    const q = filtro.toLowerCase(), C = $('tLista');
    C.innerHTML = '';
    temas.filter(t => (t.nombre + ' ' + t.etiquetas.join(' ')).toLowerCase().includes(q)).forEach(t => {
      const r = document.createElement('div');
      r.className = `tema-fila ${t.estado}${t.id === sel ? ' sel' : ''}`;
      r.innerHTML = `<div class="tema-marcas"><button class="btn-ok" title="Ya lo domino">${ICONOS.check}</button><button class="btn-no" title="Por repasar">${ICONOS.x}</button></div><div class="tema-info"><div class="tema-nombre"></div><div class="tema-etiq"></div></div><button class="btn-del" title="Borrar">${ICONOS.borrar}</button>`;
      r.querySelector('.tema-nombre').textContent = t.nombre;
      t.etiquetas.forEach(et => {
        const s = document.createElement('span');
        s.className = 'etiq'; s.textContent = et;
        r.querySelector('.tema-etiq').append(s);
      });
      const marcar = (btn, e) => btn.onclick = ev => { ev.stopPropagation(); t.estado = t.estado === e ? 'pendiente' : e; salvar(); pintarLista(); };
      marcar(r.querySelector('.btn-ok'), 'ok');
      marcar(r.querySelector('.btn-no'), 'no');
      r.querySelector('.btn-del').onclick = ev => {
        ev.stopPropagation();
        if (!confirm('¿Borrar este tema y todas sus páginas?')) return;
        temas = temas.filter(x => x.id !== t.id);
        if (sel === t.id) sel = null;
        salvar(); pintarLista(); pintarPizarra();
      };
      r.onclick = () => { sel = t.id; pintarLista(); pintarPizarra(); };
      C.append(r);
    });
  }

  function pintarPizarra() {
    const P = $('tPizarra'), t = tema();
    rango = null;
    if (!t) { P.innerHTML = '<div class="pizarra-vacia">Toca un tema de la lista para abrirlo aquí.</div>'; return; }
    P.innerHTML = `<input class="tema-titulo" placeholder="Tema"><input class="tema-etiquetas" placeholder="Etiquetas separadas por coma"><div class="barra"></div><div class="hoja" contenteditable></div>
      <div class="paginas"><button class="pg" id="pAnt" title="Página anterior">${ICONOS.izq}</button><span id="pInfo"></span><button class="pg" id="pSig" title="Página siguiente">${ICONOS.der}</button><button class="btn-principal" id="pNueva">+ Página</button><button class="btn-borrar" id="pQuitar">Quitar página</button></div>`;
    const [ti, et] = P.querySelectorAll('input'), hoja = P.querySelector('.hoja'), barra = P.querySelector('.barra');
    ti.value = t.nombre;
    et.value = t.etiquetas.join(', ');
    ti.oninput = () => { t.nombre = ti.value; salvarLento(); pintarLista(); };
    et.oninput = () => { t.etiquetas = etiquetas(et.value); salvarLento(); pintarLista(); };

    const cambio = () => hoja.dispatchEvent(new Event('input'));
    [['<b>B</b>', 'bold', 'Negrita'], ['<i>I</i>', 'italic', 'Cursiva'], ['<u>U</u>', 'underline', 'Subrayado'], ['Título', 'h2', 'Título'], ['• Lista', 'insertUnorderedList', 'Lista']].forEach(([html, cmd, tip]) => {
      const b = document.createElement('button');
      b.innerHTML = html; b.title = tip;
      b.onmousedown = e => e.preventDefault();
      b.onclick = () => {
        if (cmd === 'h2') document.execCommand('formatBlock', false, document.queryCommandValue('formatBlock').toLowerCase() === 'h2' ? 'p' : 'h2');
        else document.execCommand(cmd);
        cambio();
      };
      barra.append(b);
    });
    const bi = document.createElement('button');
    bi.innerHTML = ICONOS.camara; bi.title = 'Insertar imagen';
    bi.onmousedown = e => e.preventDefault();
    bi.onclick = () => $('tImg').click();
    barra.append(bi);

    const cargar = dir => {
      hoja.innerHTML = t.paginas[t.p] || '';
      hoja.className = 'hoja';
      void hoja.offsetWidth;
      if (dir) hoja.classList.add(dir);
      $('pInfo').textContent = `Página ${t.p + 1} de ${t.paginas.length}`;
      $('pAnt').disabled = t.p === 0;
      $('pSig').disabled = t.p === t.paginas.length - 1;
      $('pQuitar').disabled = t.paginas.length === 1;
    };
    hoja.oninput = () => { t.paginas[t.p] = hoja.innerHTML; salvarLento(); };
    $('pAnt').onclick = () => { t.p--; cargar('izq'); salvar(); };
    $('pSig').onclick = () => { t.p++; cargar('der'); salvar(); };
    $('pNueva').onclick = () => { t.paginas.splice(t.p + 1, 0, ''); t.p++; cargar('der'); salvar(); hoja.focus(); };
    $('pQuitar').onclick = () => {
      if (!confirm('¿Quitar esta página?')) return;
      t.paginas.splice(t.p, 1);
      t.p = Math.min(t.p, t.paginas.length - 1);
      cargar(); salvar();
    };

    hoja.onkeyup = hoja.onmouseup = () => {
      const s = getSelection();
      if (s.rangeCount && hoja.contains(s.anchorNode)) rango = s.getRangeAt(0).cloneRange();
    };
    $('tImg').onchange = e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      leerImagen(f, 700, 0.75, url => {
        hoja.focus();
        if (rango) { const s = getSelection(); s.removeAllRanges(); s.addRange(rango); }
        document.execCommand('insertImage', false, url);
        cambio();
      });
    };
    cargar();
  }

  function agregarTema() {
    const n = $('tNom').value.trim();
    if (!n) return;
    const t = { id: Date.now(), nombre: n, etiquetas: etiquetas($('tEti').value), estado: 'pendiente', paginas: [''], p: 0 };
    temas.unshift(t);
    sel = t.id;
    $('tNom').value = $('tEti').value = '';
    salvar(); pintarLista(); pintarPizarra();
  }
  $('tAdd').onclick = agregarTema;
  $('tNom').addEventListener('keydown', e => { if (e.key === 'Enter') agregarTema(); });
  $('tBus').oninput = e => { filtro = e.target.value; pintarLista(); };

  pintarLibros(); pintarLista(); pintarPizarra();
})();s