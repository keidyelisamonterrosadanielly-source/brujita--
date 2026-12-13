(async () => {
  const COL = ['#e4572e', '#f3a712', '#4caf7d', '#2f7fa8', '#8e5fc4', '#d9528a', '#2b8a8a', '#7a5c3e'];
  let temas = await bdGet('temas', []), tl = leer('tlibros', []), sel = null, filtro = '', rango = null, tmr, reemplazarDe = null;

  const st = document.createElement('style');
  st.textContent = `
.portada-l{width:120px;height:170px}
.libro-card{position:relative}
.libro-card .upd{position:absolute;top:-8px;left:-8px;width:24px;height:24px;border-radius:50%;border:none;background:#111;color:#fff;cursor:pointer;display:none;align-items:center;justify-content:center;padding:0;font-size:12px}
.libro-card:hover .upd{display:flex}`;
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
  const tema = () => temas.find(t => t.id === sel);
  const etiquetas = txt => txt.split(',').map(s => s.trim()).filter(Boolean);

  // ----- Portada automática de un PDF (primera página) -----
  let pdfLib;
  const cargarPdf = () => pdfLib ??= new Promise((ok, mal) => {
    if (window.pdfjsLib) return ok(window.pdfjsLib);
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; ok(pdfjsLib); };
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

  // ----- Libros de arriba -----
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
      p.onclick = () => abrirGuardado(claveLibro);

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

  // ----- Lista de temas -----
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

  // ----- Pizarra: páginas como un libro -----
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

  // ----- Agregar tema y buscar -----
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