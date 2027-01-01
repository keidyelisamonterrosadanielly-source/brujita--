(async () => {
  const COL = ['#e4572e', '#f3a712', '#4caf7d', '#2f7fa8', '#8e5fc4', '#d9528a', '#2b8a8a', '#7a5c3e'];
  const MARCADORES = [
    { nom: 'Amarillo', hex: '#facc15', tipo: 'resaltar' },
    { nom: 'Celeste',  hex: '#38bdf8', tipo: 'resaltar' },
    { nom: 'Azul',     hex: '#3b82f6', tipo: 'resaltar' },
    { nom: 'Rosa',     hex: '#f472b6', tipo: 'resaltar' },
    { nom: 'Naranja',  hex: '#fb923c', tipo: 'resaltar' },
    { nom: 'Verde',    hex: '#4ade80', tipo: 'resaltar' },
    { nom: 'Lila',     hex: '#c084fc', tipo: 'resaltar' },
    { nom: 'Rojo',     hex: '#f87171', tipo: 'resaltar' }
  ];

  const SVG = {
    resaltar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11-6 6v3h3l6-6"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>`,
    subrayar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 4v7a6 6 0 0 0 12 0V4"/><path d="M4 20h16"/></svg>`,
    tachar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><path d="M4 12h16"/></svg>`,
    lapiz1: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    lapiz2: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>`,
    recorte: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 9v6"/><path d="M9 12h6"/></svg>`,
    clip: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`,
    borrador: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>`,
    rotar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`,
    fullscreen: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`,
    mas: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
    menos: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>`,
    dosPaginas: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="2.5" y="4" width="8.5" height="16" rx="1.5"/><rect x="13" y="4" width="8.5" height="16" rx="1.5"/><path d="M6 8h1.5M16.5 8H18"/></svg>`,
    ajustes: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`
  };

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

  let sel = null, filtro = '', rango = null, tmr, reemplazarDe = null, portadaDe = null;

  const st = document.createElement('style');
  st.textContent = `
.portada-l{width:120px;height:170px}
.libro-card{position:relative}
.libro-card .upd,.libro-card .cov{position:absolute;top:-8px;width:27px;height:27px;border:1px solid rgba(255,255,255,.22);border-radius:50%;background:#20242b;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;font-size:13px;z-index:2;box-shadow:0 2px 8px rgba(0,0,0,.22)}
.libro-card .upd{left:-8px;opacity:0;pointer-events:none;transition:opacity .18s}
.libro-card .cov{left:22px}
.libro-card:hover .upd{opacity:1;pointer-events:auto}
.libro-card .cov:hover,.libro-card .upd:hover{background:var(--turquesa,#0d9488)}

/* Visor PDF pantalla completa */
.pdf-modal{position:fixed;inset:0;z-index:9999;background:#121418;color:#f3f4f6;display:grid;grid-template-rows:48px 44px 1fr;overflow:hidden}
.pdf-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 14px;background:#1b1e24;border-bottom:1px solid rgba(255,255,255,.08)}
.pdf-top-g{display:flex;align-items:center;gap:8px;min-width:0}
.pdf-titulo{font-size:13px;font-weight:600;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.92}
.pdf-estado{font-size:11px;opacity:.72;white-space:nowrap}
.pdf-btn{border:1px solid rgba(255,255,255,.14);background:#262a33;color:#f3f4f6;border-radius:8px;padding:5px 9px;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.pdf-btn:hover{background:#343944}
.pdf-btn.prim{background:var(--turquesa,#0d9488);border-color:transparent;color:#fff;font-weight:600}
.pdf-ir-in{width:124px;padding:4px 8px;border-radius:7px;border:1px solid rgba(255,255,255,.18);background:#121418;color:#fff;font-size:12px}
.pdf-ir-in::placeholder{color:rgba(255,255,255,.45)}

/* Barra estética de marcadores */
.pdf-markers{display:flex;align-items:center;gap:8px;padding:0 14px;background:#16191f;border-bottom:1px solid rgba(255,255,255,.07);overflow-x:auto}
.pdf-mk{position:relative;width:30px;height:34px;border:none;background:transparent;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0;border-radius:6px}
.pdf-mk:hover{background:rgba(255,255,255,.06)}
.pdf-mk.on{transform:translateY(-2px);background:rgba(255,255,255,.12)}
.pdf-mk-cuerpo{width:16px;height:14px;border-radius:3px 3px 0 0;border:1px solid rgba(0,0,0,.25)}
.pdf-mk-punta{width:0;height:0;border-left:8px solid transparent;border-right:8px solid transparent;border-top:8px solid var(--mk,#facc15)}
.pdf-mk-sep{width:1px;height:20px;background:rgba(255,255,255,.12);margin:0 4px}

.pdf-body{position:relative;display:grid;grid-template-columns:52px 1fr 52px;height:100%;overflow:hidden}
.pdf-rail{background:#1b1e24;border-right:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;align-items:center;padding:10px 4px;gap:8px;z-index:2}
.pdf-rail.der{border-right:none;border-left:1px solid rgba(255,255,255,.08)}
.pdf-tool{width:38px;height:38px;border-radius:9px;border:1px solid transparent;background:transparent;color:#e5e7eb;cursor:pointer;display:flex;align-items:center;justify-content:center}
.pdf-tool:hover{background:rgba(255,255,255,.08)}
.pdf-tool.on{background:#2563eb;color:#fff}
.pdf-tool.borrador.on{background:#db2777;color:#fff}
.pdf-tool.recorte.on{background:#0d9488;color:#fff}
.pdf-color-wrap{position:relative;width:38px;height:38px;display:flex;align-items:center;justify-content:center}
.pdf-color-btn{width:23px;height:23px;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:#f97316;box-shadow:0 0 0 2px rgba(0,0,0,.25),0 2px 7px rgba(0,0,0,.35);cursor:pointer;padding:0}
.pdf-color-btn:hover{transform:scale(1.1)}
.pdf-color-input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.pdf-sep{width:24px;height:1px;background:rgba(255,255,255,.12);margin:2px 0}

.pdf-stage{overflow:auto;padding:18px;display:flex;justify-content:center;align-items:flex-start;gap:18px;background:#121418}
.pdf-pages{display:flex;gap:18px;align-items:flex-start;flex-wrap:nowrap}
.pdf-wrap-pag{position:relative;display:inline-block;box-shadow:0 10px 30px rgba(0,0,0,.45);background:#fff}
.pdf-wrap-pag canvas:first-child{display:block}
.pdf-layer{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair;touch-action:none}
.pdf-layer.borrador{cursor:cell}

/* Clip limpio en la página: solo ícono, sin tapar el texto */
.pdf-nota-pin{position:absolute;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;border:1.5px solid rgba(0,0,0,.35);background:#fef08a;color:#111;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,.35);cursor:pointer;z-index:3;padding:0}
.pdf-nota-pin:hover{transform:translate(-50%,-50%) scale(1.12)}

.pdf-nota-box{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10003;width:min(420px,92vw);background:#232730;color:#f3f4f6;border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:12px 14px;box-shadow:0 14px 36px rgba(0,0,0,.55);display:none;flex-direction:column;gap:8px}
.pdf-nota-box.open{display:flex}
.pdf-nota-box textarea{width:100%;min-height:74px;box-sizing:border-box;border-radius:8px;border:1px solid rgba(255,255,255,.22);background:#121418 !important;color:#f9fafb !important;-webkit-text-fill-color:#f9fafb !important;caret-color:#fff;padding:8px 10px;font-family:Arial,sans-serif;font-size:13px;line-height:1.45;resize:vertical;opacity:1}
.pdf-nota-box textarea::placeholder{color:#9ca3af !important;-webkit-text-fill-color:#9ca3af !important;opacity:1}
.pdf-nota-act{display:flex;justify-content:flex-end;gap:8px}
/* Lector renovado */
.pdf-modal{--ac:var(--turquesa,#0d9488);grid-template-rows:56px 54px 1fr;font-family:Manrope,system-ui,sans-serif}
.pdf-top{position:relative;padding:0 16px}
.pdf-prog{position:absolute;left:0;right:0;bottom:-6px;width:100%;height:12px;margin:0;accent-color:var(--ac);cursor:pointer;z-index:3}
.pdf-btn{border-radius:99px;padding:7px 13px;gap:6px;align-items:center}
.pdf-btn.on{background:var(--ac);color:#fff}
.pdf-markers{justify-content:center}
.pdf-mk.on{box-shadow:0 0 0 2px var(--mk) inset;border-radius:10px}
.pdf-body{grid-template-columns:76px 1fr 76px;min-height:0}
.pdf-rail{overflow-y:auto;gap:4px}
.pdf-tool{width:66px;height:auto;min-height:46px;flex-direction:column;justify-content:center;gap:3px;padding:5px 2px;flex-shrink:0;border-radius:14px}
.pdf-tool::after{content:attr(data-l);font-size:10px;line-height:1}
.pdf-tool.on{background:var(--ac)}
.pdf-stage{justify-content:safe center;min-width:0}
.pdf-wrap-pag{border-radius:6px;overflow:hidden}
.pdf-modal.sepia .pdf-wrap-pag canvas:first-child{filter:sepia(.45) brightness(.96)}
.pdf-modal.noche .pdf-wrap-pag canvas:first-child{filter:invert(.9) hue-rotate(180deg)}
.pdf-panel{position:absolute;top:10px;bottom:10px;right:86px;width:min(280px,70vw);z-index:5;display:none;overflow-y:auto;padding:14px;border-radius:18px;background:#232730f2;box-shadow:0 12px 40px #0008}
.pdf-panel.open{display:block}
.pdf-modal.mover .pdf-layer{touch-action:auto;cursor:grab}
/* Versión de teléfono */
.pdf-modal.movil{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);height:100vh;height:100dvh}
.movil .pdf-top{flex-direction:column;align-items:stretch;gap:6px;padding:8px 8px 14px;min-width:0}
.movil .pdf-top-g{gap:6px;justify-content:center}
.movil .pdf-top-g:nth-of-type(2){order:-1;justify-content:flex-end}
.movil .pdf-titulo{display:none}
.movil #pdfFs,.movil .txt,.movil #pdfAyuda,.movil .pdf-mk-sep,.movil #pdfEstado,.movil #pdfDosPag,.movil .pdf-sep{display:none}
.movil .pdf-ir-in{width:90px;min-width:0;font-size:16px}
.movil .pdf-btn{min-height:38px}
.movil .pdf-markers{justify-content:space-around;gap:4px;padding:6px 4px;min-width:0}
.movil .pdf-body{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto;height:auto;min-height:0}
.movil .pdf-rail{grid-row:2;grid-column:1;flex-direction:row;justify-content:flex-start;overflow-x:auto;overflow-y:hidden;padding:4px;min-width:0;border:0;border-top:1px solid #ffffff14;scrollbar-width:none}
.movil .pdf-rail.der{grid-row:3;justify-content:space-around;padding-bottom:calc(4px + env(safe-area-inset-bottom,0px))}
.movil .pdf-tool{width:60px;min-height:46px;flex-shrink:0}
.movil .pdf-color-wrap{flex-shrink:0;align-self:center;margin:0 6px}
.movil .pdf-stage{grid-row:1;grid-column:1;display:block;padding:6px;min-width:0;min-height:0}
.movil .pdf-pages{display:block;width:100%}
.movil .pdf-wrap-pag{display:block;width:var(--an,100%)}
.movil .pdf-wrap-pag canvas:first-child{width:100%!important;height:auto!important}
.movil .pdf-panel{left:8px;right:8px;width:auto;bottom:125px}
.pdf-panel h4{margin:0 0 10px;font-size:14px}
.pdf-panel button{display:block;width:100%;text-align:left;margin-bottom:6px;padding:9px 11px;border:0;border-radius:12px;background:#ffffff12;color:#f3f4f6;cursor:pointer;font-size:12px}
.pdf-panel button.act{outline:2px solid var(--ac)}
.pdf-panel small{display:block;opacity:.7;margin-top:3px}
@media(max-width:700px){.pdf-titulo,.pdf-top .txt{display:none}.pdf-body{grid-template-columns:60px 1fr 60px}.pdf-tool{width:52px}.pdf-panel{right:68px}}`;
  st.textContent += `
#temas{--tm-c:var(--acento,var(--turquesa));--tm-suave:color-mix(in srgb,var(--tm-c) 12%,#fff);--tm-linea:color-mix(in srgb,var(--tm-c) 28%,#fff)}
#temas .linea{height:3px;background:var(--tm-linea)}
#temas .btn-principal,#temas .pg{background:var(--tm-c);border-color:var(--tm-c);color:#fff}
#temas .buscador,#temas .tema-nuevo input{border:1px solid var(--tm-linea)}
#temas .buscador svg,#temas .hoja h2,#temas .tema-titulo{color:var(--tm-c)}
#temas .tema-nuevo,#temas .pizarra{background:var(--tm-suave);border:1px solid var(--tm-linea);border-radius:20px}
#temas .tema-fila{border:1px solid var(--tm-linea);border-radius:14px}
#temas .tema-fila.sel{outline:2px solid var(--tm-c)}
#temas .etiq{background:var(--tm-suave);color:#34303d}
#temas .libro-add{color:var(--tm-c);border-color:var(--tm-c)}`;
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
    <input type="file" id="tPortada" accept="image/*,application/pdf" hidden>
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
      pdfNotas[key] = { pag: 1, zoom: 1.25, rotacion: 0, dosPaginas: false, marcas: {}, notas: {} };
    }
    const estado = pdfNotas[key];
    if (!estado.marcas || typeof estado.marcas !== 'object') estado.marcas = {};
    if (!estado.notas || typeof estado.notas !== 'object') estado.notas = {};

    let pagActual = Math.min(Math.max(1, Number(estado.pag) || 1), doc.numPages);
    let herramienta = 'resaltar'; // resaltar | subrayar | tachar | lapiz1 | lapiz2 | nota | borrador | recorte
    let colorHex = MARCADORES[0].hex; // Color exclusivo de los marcadores y resaltados
    let colorLapiz = '#f97316'; // Color independiente para los dos lápices
    const movil = window.matchMedia('(max-width: 800px), (max-height: 500px) and (pointer: coarse)').matches;
    // En el teléfono la página se dibuja grande (nítida) y se ajusta al ancho con CSS
    let zoom = movil ? 1.6 : Math.min(2.4, Math.max(0.7, Number(estado.zoom) || 1.25));
    let rotacion = ((Number(estado.rotacion) || 0) % 360 + 360) % 360;
    let dosPaginas = !movil && Boolean(estado.dosPaginas);
    let notaActiva = null;

    const modal = document.createElement('div');
    modal.className = 'pdf-modal';
    modal.innerHTML = `
      <div class="pdf-top">
        <div class="pdf-top-g">
          <span class="pdf-titulo" title="${libro.nombre}">${libro.nombre}</span>
          <button type="button" class="pdf-btn" id="pdfPrev">◀</button>
          <input type="text" class="pdf-ir-in" id="pdfIr" placeholder="Ej: pagina 40" title="Escribe 40 o 'pagina 40'">
          <span class="pdf-estado" id="pdfNum">${pagActual} / ${doc.numPages}</span>
          <button type="button" class="pdf-btn" id="pdfNext">▶</button>
          <button type="button" class="pdf-btn" id="pdfFav">☆ <span class="txt">Marcar página</span></button>
          <span class="pdf-estado" id="pdfEstado"></span>
        </div>
        <div class="pdf-top-g">
          <button type="button" class="pdf-btn" id="pdfFs" title="Pantalla completa">${SVG.fullscreen} Pantalla completa</button>
          <button type="button" class="pdf-btn prim" id="pdfClose">Guardar y salir</button>
        </div>
      

      <input type="range" class="pdf-prog" id="pdfProg" min="1" max="${doc.numPages}" aria-label="Avance del libro">
      </div>
      <div class="pdf-markers" id="pdfMarkers">
        ${MARCADORES.map((m, i) => `
          <button type="button" class="pdf-mk ${i === 0 ? 'on' : ''}" data-c="${m.hex}" title="Marcador ${m.nom}" style="--mk:${m.hex}">
            <span class="pdf-mk-cuerpo" style="background:${m.hex}"></span>
            <span class="pdf-mk-punta"></span>
          </button>
        `).join('')}
        <span class="pdf-mk-sep"></span>
        <span class="pdf-estado" id="pdfAyuda">Resaltar: arrastra sobre el texto</span>
      </div>

      <div class="pdf-body">
        <aside class="pdf-rail">
          <button type="button" class="pdf-tool on" data-t="resaltar" title="Resaltar">${SVG.resaltar}</button>
          <button type="button" class="pdf-tool" data-t="subrayar" title="Subrayar">${SVG.subrayar}</button>
          <button type="button" class="pdf-tool" data-t="tachar" title="Tachar">${SVG.tachar}</button>
          <button type="button" class="pdf-tool" data-t="lapiz1" title="Lápiz para escribir">${SVG.lapiz1}</button>
          <button type="button" class="pdf-tool" data-t="lapiz2" title="Lápiz fino para resolver">${SVG.lapiz2}</button>
          <button type="button" class="pdf-tool recorte" data-t="recorte" title="Recortar y copiar imagen">${SVG.recorte}</button>
          <button type="button" class="pdf-tool" data-t="nota" title="Poner clip de nota">${SVG.clip}</button>
          <button type="button" class="pdf-tool borrador" data-t="borrador" title="Borrador">${SVG.borrador}</button>
          <button type="button" class="pdf-tool" data-t="mover" data-l="Mover" title="Mover la página sin marcar">✥</button>
          <button type="button" class="pdf-tool" id="pdfUndo" title="Deshacer la última marca (Ctrl+Z)" data-l="Deshacer">↶</button>
          <div class="pdf-sep"></div>
          <div class="pdf-color-wrap" title="Color de los lápices">
            <button type="button" class="pdf-color-btn" id="pdfColorBtn" aria-label="Elegir color de los lápices"></button>
            <input type="color" class="pdf-color-input" id="pdfColorInput" value="#f97316" aria-label="Color de los lápices">
          </div>
        </aside>

        <main class="pdf-stage" id="pdfStage">
          <div class="pdf-pages" id="pdfPages"></div>
        </main>
        <div class="pdf-panel" id="pdfPanel"></div>

        <aside class="pdf-rail der">
          <button type="button" class="pdf-tool" id="pdfZoomIn" title="Acercar">${SVG.mas}</button>
          <button type="button" class="pdf-tool" id="pdfZoomOut" title="Alejar">${SVG.menos}</button>
          <button type="button" class="pdf-tool" id="pdfRot" title="Girar página">${SVG.rotar}</button>
          <div class="pdf-sep"></div>
          <button type="button" class="pdf-tool" id="pdfDosPag" title="Activar vista de dos páginas">${SVG.dosPaginas}</button>
          <button type="button" class="pdf-tool" id="pdfAjustar" title="Ajustar al ancho" data-l="Ajustar">↔</button>
          <button type="button" class="pdf-tool" id="pdfLuz" title="Día, sepia o noche" data-l="Luz">◐</button>
          <button type="button" class="pdf-tool" id="pdfApuntes" title="Mis apuntes" data-l="Apuntes">☰</button>
        </aside>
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
    const notaBox = modal.querySelector('#pdfNotaBox');
    const notaTxt = modal.querySelector('#pdfNotaTxt');

    const guardarSilencioso = async () => {
      estado.pag = pagActual;
      if (!movil) estado.zoom = zoom;
      estado.rotacion = rotacion;
      if (!movil) estado.dosPaginas = dosPaginas;
      pdfNotas[key] = estado;
      estTxt.textContent = 'Guardando…';
      await salvarNotasPdf();
      estTxt.textContent = 'Guardado';
      refrescarUI();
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

    const copiarRecorte = async (cv, ly, m) => {
      const sx = Math.max(0, m.x * cv.width);
      const sy = Math.max(0, m.y * cv.height);
      const sw = Math.min(cv.width - sx, m.w * cv.width);
      const sh = Math.min(cv.height - sy, m.h * cv.height);
      if (sw < 8 || sh < 8) return;
      const out = document.createElement('canvas');
      out.width = Math.round(sw);
      out.height = Math.round(sh);
      const octx = out.getContext('2d');
      octx.drawImage(cv, sx, sy, sw, sh, 0, 0, out.width, out.height);
      octx.drawImage(ly, sx, sy, sw, sh, 0, 0, out.width, out.height);
      const blobImg = await new Promise(res => out.toBlob(res, 'image/png'));
      if (!blobImg) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobImg })]);
        estTxt.textContent = 'Recorte copiado';
      } catch {
        const url = URL.createObjectURL(blobImg);
        window.open(url, '_blank');
        estTxt.textContent = 'Recorte listo';
      }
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
        if (toca) { lista.splice(i, 1); cambio = true; }
      }
      if (!lista.length) delete estado.marcas[numPag];

      const notasPag = estado.notas[numPag] || [];
      for (let i = notasPag.length - 1; i >= 0; i--) {
        if (Math.hypot(notasPag[i].x - x, notasPag[i].y - y) < 0.035) { notasPag.splice(i, 1); cambio = true; }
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
        if ((m.tipo === 'lapiz1' || m.tipo === 'lapiz2') && Array.isArray(m.pts) && m.pts.length > 1) {
          lctx.beginPath();
          lctx.strokeStyle = hexRgba(m.c || colorLapiz, m.tipo === 'lapiz1' ? 0.9 : 0.72);
          lctx.lineWidth = Math.max(1.5, (m.tipo === 'lapiz1' ? 3.5 : 2) * (ly.width / 800));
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
          lctx.fillStyle = hexRgba(m.c || colorHex, 0.88);
          lctx.fillRect(x, y + h - 3, w, 3);
        } else if (m.tipo === 'tachar') {
          lctx.fillStyle = hexRgba(m.c || colorHex, 0.88);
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
        pin.innerHTML = SVG.clip;
        pin.title = 'Toca para ver o editar Nota del PDF';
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
      wrap.dataset.pag = numPag;
      const cv = document.createElement('canvas');
      const ly = document.createElement('canvas');
      const pinesEl = document.createElement('div');
      cv.width = ly.width = vp.width;
      cv.height = ly.height = vp.height;
      ly.className = 'pdf-layer' + (herramienta === 'borrador' ? ' borrador' : '');
      await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      wrap.append(cv, ly, pinesEl);
      pintarCapaPag(ly, pinesEl, numPag);

      ly.onpointerdown = async e => {
        if (herramienta === 'mover') return;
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
          if (borrarEnPunto(numPag, x, y, ly, pinesEl)) await guardarSilencioso();
          return;
        }

        const esLapiz = herramienta === 'lapiz1' || herramienta === 'lapiz2';
        trazoActivo = {
          numPag, cv, ly, pinesEl, rect,
          tipo: herramienta,
          x0: x, y0: y,
          pts: esLapiz ? [{ x, y }] : null,
          m: null
        };
      };

      ly.onpointermove = e => {
        if (borrandoArrastre && herramienta === 'borrador') {
          const rect = ly.getBoundingClientRect();
          borrarEnPunto(numPag, (e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height, ly, pinesEl);
          return;
        }
        if (!trazoActivo || trazoActivo.numPag !== numPag) return;
        const rect = trazoActivo.rect;
        const x1 = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const y1 = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        const esLapiz = trazoActivo.tipo === 'lapiz1' || trazoActivo.tipo === 'lapiz2';
        if (esLapiz) {
          trazoActivo.pts.push({ x: x1, y: y1 });
          trazoActivo.m = { tipo: trazoActivo.tipo, pts: trazoActivo.pts, c: colorLapiz };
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
        if (esLapiz) {
          lctx.beginPath();
          lctx.strokeStyle = hexRgba(m.c, m.tipo === 'lapiz1' ? 0.9 : 0.72);
          lctx.lineWidth = Math.max(1.5, (m.tipo === 'lapiz1' ? 3.5 : 2) * (ly.width / 800));
          m.pts.forEach((pt, i) => i ? lctx.lineTo(pt.x * ly.width, pt.y * ly.height) : lctx.moveTo(pt.x * ly.width, pt.y * ly.height));
          lctx.stroke();
        } else if (trazoActivo.tipo === 'recorte') {
          lctx.save();
          lctx.setLineDash([6, 4]);
          lctx.strokeStyle = '#0d9488';
          lctx.lineWidth = 2;
          lctx.strokeRect(m.x * ly.width, m.y * ly.height, m.w * ly.width, m.h * ly.height);
          lctx.restore();
        } else if (m.tipo === 'subrayar') {
          lctx.fillStyle = hexRgba(m.c, 0.88);
          lctx.fillRect(m.x * ly.width, (m.y + m.h) * ly.height - 3, m.w * ly.width, 3);
        } else if (m.tipo === 'tachar') {
          lctx.fillStyle = hexRgba(m.c, 0.88);
          lctx.fillRect(m.x * ly.width, (m.y + m.h * 0.5) * ly.height - 1.5, m.w * ly.width, 3);
        } else {
          lctx.fillStyle = hexRgba(m.c, 0.38);
          lctx.fillRect(m.x * ly.width, m.y * ly.height, m.w * ly.width, m.h * ly.height);
        }
      };

      return wrap;
    };

    const onUp = async () => {
      if (borrandoArrastre) { borrandoArrastre = false; await guardarSilencioso(); }
      if (!trazoActivo) return;
      const { numPag, cv, ly, pinesEl, tipo, m } = trazoActivo;
      trazoActivo = null;
      const esLapiz = tipo === 'lapiz1' || tipo === 'lapiz2';
      if (tipo === 'recorte' && m && m.w > 0.015 && m.h > 0.015) {
        pintarCapaPag(ly, pinesEl, numPag);
        await copiarRecorte(cv, ly, m);
        return;
      }
      const valido = m && (esLapiz ? m.pts.length > 2 : (m.w > 0.01 && (tipo === 'subrayar' || tipo === 'tachar' || m.h > 0.004)));
      if (valido) {
        estado.marcas[numPag] = estado.marcas[numPag] || [];
        estado.marcas[numPag].push(m);
        await guardarSilencioso();
      }
      pintarCapaPag(ly, pinesEl, numPag);
    };
    window.addEventListener('pointerup', onUp);

    const renderVista = async () => {
      const btnDosPag = modal.querySelector('#pdfDosPag');
      btnDosPag.classList.toggle('on', dosPaginas);
      btnDosPag.title = dosPaginas ? 'Desactivar vista de dos páginas' : 'Activar vista de dos páginas';
      modal.querySelector('#pdfNum').textContent = `${pagActual} / ${doc.numPages}`;
      pagesEl.innerHTML = '';
      pagesEl.append(await crearHoja(pagActual));
      if (dosPaginas && pagActual < doc.numPages) pagesEl.append(await crearHoja(pagActual + 1));
      refrescarUI();
    };

    const irPag = async n => {
      const destino = Math.min(Math.max(1, Number(n) || 1), doc.numPages);
      cerrarCajaNota();
      if (destino === pagActual) return;
      pagActual = destino;
      await renderVista();
      await guardarSilencioso();
    };

    irIn.addEventListener('keydown', async e => {
      if (e.key !== 'Enter') return;
      const match = String(irIn.value || '').match(/\d+/);
      if (!match) return;
      await irPag(Number(match[0]));
      irIn.value = '';
    });

    modal.querySelectorAll('.pdf-mk').forEach(b => {
      b.onclick = () => {
        colorHex = b.dataset.c;
        herramienta = 'resaltar';
        modal.querySelectorAll('.pdf-mk').forEach(x => x.classList.toggle('on', x === b));
        modal.querySelectorAll('.pdf-tool[data-t]').forEach(x => x.classList.toggle('on', x.dataset.t === 'resaltar'));
        modal.querySelectorAll('.pdf-layer').forEach(l => l.classList.remove('borrador'));
      };
    });

    modal.querySelectorAll('.pdf-tool[data-t]').forEach(b => {
      b.onclick = () => {
        herramienta = b.dataset.t;
        modal.querySelectorAll('.pdf-tool[data-t]').forEach(x => x.classList.toggle('on', x === b));
        modal.querySelectorAll('.pdf-layer').forEach(l => l.classList.toggle('borrador', herramienta === 'borrador'));
      };
    });

    // El selector circular cambia únicamente el color de los lápices, nunca los marcadores.
    const colorInput = modal.querySelector('#pdfColorInput');
    const colorBtn = modal.querySelector('#pdfColorBtn');
    colorBtn.style.backgroundColor = colorLapiz;
    colorBtn.onclick = () => colorInput.click();
    colorInput.oninput = () => {
      colorLapiz = colorInput.value;
      colorBtn.style.backgroundColor = colorLapiz;
      colorBtn.title = `Color de los lápices: ${colorLapiz}`;
    };

    const girar = async () => { rotacion = (rotacion + 90) % 360; await renderVista(); };
    modal.querySelector('#pdfRot').onclick = async () => {
      await girar();
      await guardarSilencioso();
    };
    modal.querySelector('#pdfDosPag').onclick = async () => {
      dosPaginas = !dosPaginas;
      await renderVista();
      await guardarSilencioso();
    };

    modal.querySelector('#pdfPrev').onclick = () => irPag(pagActual - (dosPaginas ? 2 : 1));
    modal.querySelector('#pdfNext').onclick = () => irPag(pagActual + (dosPaginas ? 2 : 1));
    modal.querySelector('#pdfZoomIn').onclick = async () => {
      zoom = Math.min(2.4, +(zoom + 0.15).toFixed(2));
      await renderVista();
      await guardarSilencioso();
    };
    modal.querySelector('#pdfZoomOut').onclick = async () => {
      zoom = Math.max(0.7, +(zoom - 0.15).toFixed(2));
      await renderVista();
      await guardarSilencioso();
    };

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
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('keydown', teclas);
      await guardarSilencioso();
      try { if (document.fullscreenElement) await document.exitFullscreen(); } catch {}
      modal.remove();
    };

    // ---------- Apuntes, marcadores de página, luz y atajos ----------
    const $p = id => modal.querySelector('#' + id);
    let ultimaPag = pagActual;
    estado.fav = Array.isArray(estado.fav) ? estado.fav : [];
    const LUCES = ['', 'sepia', 'noche'];
    if (estado.luz) modal.classList.add(estado.luz);
    const etiquetas = { resaltar: 'Resaltar', subrayar: 'Subrayar', tachar: 'Tachar', lapiz1: 'Escribir', lapiz2: 'Lápiz fino', recorte: 'Recortar', nota: 'Nota', borrador: 'Borrar', mover: 'Mover' };
    modal.querySelectorAll('.pdf-tool[data-t]').forEach(b => { b.dataset.l = etiquetas[b.dataset.t] || b.dataset.l; });
    $p('pdfZoomIn').dataset.l = 'Acercar';
    $p('pdfZoomOut').dataset.l = 'Alejar';
    $p('pdfRot').dataset.l = 'Girar';
    $p('pdfDosPag').dataset.l = '2 páginas';
    const ayudas = { resaltar: 'arrastra sobre el texto', subrayar: 'arrastra sobre el texto', tachar: 'arrastra sobre el texto', lapiz1: 'dibuja sobre la página', lapiz2: 'dibuja sobre la página', recorte: 'encierra lo que quieras copiar', nota: 'toca donde va la nota', borrador: 'pasa sobre lo que quieras borrar', mover: 'desliza para recorrer la página' };
    modal.addEventListener('click', e => {
      modal.classList.toggle('mover', herramienta === 'mover');
      if (e.target.closest('.pdf-tool[data-t], .pdf-mk')) $p('pdfAyuda').textContent = `${etiquetas[herramienta]}: ${ayudas[herramienta]}`;
    });

    function refrescarUI() {
      $p('pdfProg').value = pagActual;
      const fav = estado.fav.includes(pagActual);
      $p('pdfFav').classList.toggle('on', fav);
      $p('pdfFav').firstChild.textContent = fav ? '★ ' : '☆ ';
      const pags = [...new Set([...Object.keys(estado.marcas), ...Object.keys(estado.notas), ...estado.fav].map(Number))].sort((a, b) => a - b);
      const panel = $p('pdfPanel');
      panel.innerHTML = '<h4>Mis apuntes</h4>' + (pags.length ? '' : '<small>Aquí aparecerán tus páginas marcadas, resaltados y notas.</small>');
      pags.forEach(n => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = n === pagActual ? 'act' : '';
        const marcas = (estado.marcas[n] || []).length, notas = estado.notas[n] || [];
        b.textContent = `${estado.fav.includes(n) ? '★ ' : ''}Página ${n}`;
        const d = document.createElement('small');
        d.textContent = [marcas && `${marcas} marca(s)`, ...notas.map(x => x.txt)].filter(Boolean).join(' · ');
        b.append(d);
        b.onclick = () => irPag(n);
        panel.append(b);
      });
    }

    const deshacer = async () => {
      const visibles = [...pagesEl.children].map(w => Number(w.dataset.pag));
      const n = [ultimaPag, ...visibles].find(x => visibles.includes(x) && (estado.marcas[x] || []).length);
      if (!n) return;
      estado.marcas[n].pop();
      if (!estado.marcas[n].length) delete estado.marcas[n];
      await renderVista();
      await guardarSilencioso();
    };
    pagesEl.addEventListener('mousedown', e => { ultimaPag = Number(e.target.closest('.pdf-wrap-pag')?.dataset.pag) || ultimaPag; }, true);
    $p('pdfUndo').onclick = deshacer;
    $p('pdfFav').onclick = () => {
      estado.fav = estado.fav.includes(pagActual) ? estado.fav.filter(x => x !== pagActual) : [...estado.fav, pagActual];
      guardarSilencioso();
    };
    $p('pdfProg').onchange = e => irPag(e.target.value);
    $p('pdfApuntes').onclick = () => $p('pdfApuntes').classList.toggle('on', $p('pdfPanel').classList.toggle('open'));
    $p('pdfLuz').onclick = () => {
      estado.luz = LUCES[(LUCES.indexOf(estado.luz || '') + 1) % LUCES.length];
      modal.classList.remove('sepia', 'noche');
      if (estado.luz) modal.classList.add(estado.luz);
      guardarSilencioso();
    };
    $p('pdfAjustar').onclick = async () => {
      if (!pagesEl.scrollWidth) return;
      zoom = Math.min(2.4, Math.max(0.7, +(zoom * (stageEl.clientWidth - 40) / pagesEl.scrollWidth).toFixed(2)));
      await renderVista();
      await guardarSilencioso();
    };
    function teclas(e) {
      if (e.target.matches('input, textarea')) return;
      if (e.key === 'ArrowRight') $p('pdfNext').click();
      else if (e.key === 'ArrowLeft') $p('pdfPrev').click();
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); deshacer(); }
    }
    document.addEventListener('keydown', teclas);

    if (movil) {
      modal.classList.add('movil');
      let ancho = 100;
      const ajustarAncho = n => { ancho = Math.min(300, Math.max(100, n)); modal.style.setProperty('--an', ancho + '%'); };
      $p('pdfZoomIn').onclick = () => ajustarAncho(ancho + 35);
      $p('pdfZoomOut').onclick = () => ajustarAncho(ancho - 35);
      $p('pdfAjustar').onclick = () => ajustarAncho(100);
      // Se empieza en "Mover" para poder leer sin rayar sin querer
      modal.querySelector('[data-t="mover"]').click();
    }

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

      const cov = document.createElement('button');
      cov.className = 'cov';
      cov.title = 'Cambiar portada del PDF';
      cov.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>';
      cov.onclick = ev => { ev.stopPropagation(); portadaDe = l; $('tPortada').click(); };

      const upd = document.createElement('button');
      upd.className = 'upd';
      upd.title = 'Reemplazar archivo';
      upd.textContent = '↻';
      upd.onclick = ev => { ev.stopPropagation(); reemplazarDe = l; $('tReemplazar').click(); };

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
      c.append(p, upd, cov, x);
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

  $('tPortada').onchange = async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f || !portadaDe) return;
    const reg = portadaDe;
    portadaDe = null;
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
})();