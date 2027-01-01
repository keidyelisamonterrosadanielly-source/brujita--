(async () => {
  let notas = await bdGet('libreta', []), filtro = '', abierta = null, tmr;

  // Vista elegida (lista o mosaico), se recuerda en este navegador
  let mosaico = false;
  try { mosaico = localStorage.getItem('libretaVista') === 'mosaico'; } catch {}

  const ICO_MOSAICO = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/></svg>`;
  const ICO_LISTA = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h14"/></svg>`;

  const st = document.createElement('style');
  st.textContent = `
#libreta{--lb-fuerte:var(--tema,var(--turquesa));--lb-suave:color-mix(in srgb,var(--lb-fuerte) 18%,#fff)}
.lb-cab{display:flex;align-items:center;justify-content:space-between;gap:14px}
.lb-busq{display:inline-flex;align-items:center;gap:10px;width:260px;max-width:100%;height:44px;box-sizing:border-box;padding:0 16px;border:1px solid var(--lb-suave);border-radius:999px;background:#fff;color:#666;transition:.15s}
.lb-busq:focus-within{border-color:var(--lb-fuerte);box-shadow:0 0 0 3px var(--lb-suave)}
.lb-busq .ic{width:18px;height:18px;flex-shrink:0}
#libreta .lb-busq input{flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:14px;color:#111;padding:0;margin:0}
#libreta .lb-vista{width:44px;height:44px;flex-shrink:0;display:flex;align-items:center;justify-content:center;border:1px solid var(--lb-suave);border-radius:50%;background:#fff;color:var(--lb-fuerte);cursor:pointer}

/* Vista mosaico */
.lb-lista.mosaico{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));align-items:start}
.mosaico .lb-card{flex-direction:column;gap:14px;padding:12px;height:100%}
.mosaico .lb-img{width:100%;height:250px}
.mosaico .lb-cuerpo{width:100%}
.mosaico .lb-tit{font-size:15px}
.mosaico .lb-prev{-webkit-line-clamp:3}
.mosaico .vacio-msg{grid-column:1/-1}

.flotante{right:44px;bottom:36px;width:78px;height:78px;border-radius:50%;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center}
.flotante .ic{width:46px;height:46px}
.lb-lista{display:flex;flex-direction:column;gap:18px;padding:10px 0 130px}
.lb-card{display:flex;gap:24px;align-items:flex-start;width:100%;padding:16px;border:1px solid var(--celeste);border-radius:16px;background:var(--blanco);text-align:left;cursor:pointer;color:#111;box-shadow:0 3px 10px rgba(0,0,0,.05);transition:.18s;box-sizing:border-box}
.lb-card:hover{transform:translateY(-2px);box-shadow:0 6px 18px rgba(0,0,0,.09)}
.lb-img{width:136px;height:180px;flex-shrink:0;border-radius:10px;background:center/cover #e8f4fc;box-shadow:0 2px 8px rgba(0,0,0,.1)}
.lb-sin{position:relative;background:radial-gradient(ellipse 130% 45% at 30% 105%,#8ba500 60%,transparent 61%),radial-gradient(ellipse 90% 30% at 95% 100%,#c5de7c 60%,transparent 61%),linear-gradient(#c9e8fb,#f2fbff)}
.lb-sin::after{content:"";position:absolute;left:26%;top:12%;width:56%;height:16%;border-radius:20px;background:#fff;opacity:.9}
.lb-cuerpo{display:flex;flex-direction:column;gap:10px;min-width:0;flex:1}
.lb-tit{font-size:20px;letter-spacing:1.2px;text-transform:uppercase;color:var(--lb-fuerte,var(--turquesa))}
.lb-prev{display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line;line-height:1.55;font-size:14px;color:#333;overflow-wrap:anywhere}
.lb-meta{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:2px}
.lb-chip{font-size:12px;padding:3px 10px;border-radius:999px;background:var(--fondo);border:1px solid var(--celeste);color:#222;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lb-fila{display:flex;gap:22px;margin:14px 0}
.lb-subir{width:200px;height:266px;flex-shrink:0;box-sizing:border-box;display:flex;align-items:center;justify-content:center;text-align:center;font-size:13px;color:var(--turquesa);border:2px dashed var(--celeste);border-radius:12px;background:center/cover #f2fafd;cursor:pointer}
.lb-subir span{display:flex;flex-direction:column;align-items:center;gap:6px}
.lb-der{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}
.lb-tit-in{width:100%;box-sizing:border-box;padding:8px 4px;border:none;border-bottom:2px solid var(--celeste);background:transparent;outline:none;font-size:24px;font-weight:bold;letter-spacing:.6px}
.lb-texto{height:310px;overflow-y:auto;padding:18px 22px;border:1px solid var(--celeste);border-radius:12px;line-height:1.68;overflow-wrap:anywhere}
.lb-texto p,.lb-texto div{margin:0 0 8px}
@media(max-width:720px){.lb-card{flex-direction:column;gap:14px}.lb-img{width:100%;height:170px}.lb-fila{flex-direction:column}.lb-subir{width:100%;height:190px}}`;
  document.head.append(st);

  $('libreta').innerHTML = `
    <div class="panel-cab lb-cab">
      <label class="lb-busq">${ICONOS.lupa}<input id="lBus" placeholder="Buscar..." autocomplete="off"></label>
      <button id="lVista" class="lb-vista" type="button"></button>
    </div>
    <div id="lLista" class="lb-lista"></div>
    <button class="flotante" id="lNueva" title="Nueva nota">${ICONOS.agregarDoc}</button>`;

  const V = ventana(`${cabModal('Mi nota')}
    <div class="lb-fila">
      <label class="lb-subir" id="lImg" title="Agregar imagen"><span id="lImgT">${ICONOS.camara}<small>Agregar imagen</small></span><input type="file" id="lFile" accept="image/*" hidden></label>
      <div class="lb-der">
        <input id="lTit" class="lb-tit-in" placeholder="Escribir tema">
        <div class="colores-escribir"><button data-c="#111111" style="background:#111111" title="Negro"></button><button data-c="#c0392b" style="background:#c0392b" title="Rojo"></button></div>
        <div id="lTexto" class="hoja lb-texto" contenteditable></div>
      </div>
    </div>
    <button id="lDel" class="btn-borrar">Borrar nota</button>`, 'modal-ancho');

  const nota = () => notas.find(n => n.id === abierta);
  const salvar = () => bdSet('libreta', notas);
  const lento = () => { clearTimeout(tmr); tmr = setTimeout(salvar, 400); };

  function textoPlano(h = '') {
    const preparado = String(h)
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h[1-6]|blockquote)>/gi, '\n');
    const doc = new DOMParser().parseFromString(preparado, 'text/html');
    return (doc.body.textContent || '')
      .replace(/\u00a0/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function extraerLinks(texto) {
    const matches = texto.match(/https?:\/\/[^\s)]+/gi) || [];
    return [...new Set(matches)];
  }

  function nueva() {
    const n = { id: Date.now(), titulo: '', html: '', img: '' };
    notas.unshift(n);
    salvar();
    abrir(n.id);
    $('lTit').focus();
  }

  function pintarVista() {
    $('lLista').classList.toggle('mosaico', mosaico);
    $('lVista').innerHTML = mosaico ? ICO_LISTA : ICO_MOSAICO;
    $('lVista').title = mosaico ? 'Ver como lista' : 'Ver como mosaico';
  }

  function pintar() {
    const q = filtro.toLowerCase(), L = $('lLista');
    L.innerHTML = '';
    if (!notas.length) {
      L.innerHTML = '<button class="lb-card"><span class="lb-img lb-sin"></span><span class="lb-cuerpo"><b class="lb-tit">Escribir tema</b><span class="lb-prev">Toca aquí o el icono de abajo a la derecha para escribir tu primera nota.</span></span></button>';
      L.firstChild.onclick = nueva;
      return;
    }
    const vis = notas.filter(n => (n.titulo + ' ' + textoPlano(n.html)).toLowerCase().includes(q));
    if (!vis.length) L.innerHTML = '<div class="vacio-msg">No encontré ninguna nota con eso.</div>';
    vis.forEach(n => {
      const limpio = textoPlano(n.html);
      const links = extraerLinks(limpio);
      const sinLinks = limpio.replace(/https?:\/\/[^\s)]+/gi, '').replace(/\n{3,}/g, '\n\n').trim();

      const c = document.createElement('button');
      c.className = 'lb-card';
      c.innerHTML = '<span class="lb-img"></span><span class="lb-cuerpo"><b class="lb-tit"></b><span class="lb-prev"></span><span class="lb-meta"></span></span>';
      const m = c.querySelector('.lb-img');
      if (n.img) m.style.backgroundImage = `url(${n.img})`; else m.classList.add('lb-sin');
      c.querySelector('.lb-tit').textContent = n.titulo || 'Escribir tema';
      c.querySelector('.lb-prev').textContent = sinLinks || limpio;

      const meta = c.querySelector('.lb-meta');
      links.slice(0, 2).forEach(url => {
        const chip = document.createElement('span');
        chip.className = 'lb-chip';
        try {
          const u = new URL(url);
          chip.textContent = u.hostname.replace(/^www\./, '');
        } catch {
          chip.textContent = 'Enlace';
        }
        chip.title = url;
        meta.append(chip);
      });

      c.onclick = () => abrir(n.id);
      L.append(c);
    });
  }

  function verImg(url) {
    $('lImg').style.backgroundImage = url ? `url(${url})` : '';
    $('lImgT').style.display = url ? 'none' : 'flex';
  }
  function abrir(id) {
    abierta = id;
    const n = nota();
    $('lTit').value = n.titulo;
    $('lTexto').innerHTML = n.html;
    verImg(n.img);
    V.abrir();
  }

  $('lNueva').onclick = nueva;
  $('lVista').onclick = () => {
    mosaico = !mosaico;
    try { localStorage.setItem('libretaVista', mosaico ? 'mosaico' : 'lista'); } catch {}
    pintarVista();
  };
  $('lBus').oninput = e => { filtro = e.target.value; pintar(); };
  $('lTit').oninput = e => { nota().titulo = e.target.value; lento(); };
  $('lTexto').oninput = e => { nota().html = e.target.innerHTML; lento(); };
  $('lFile').onchange = e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (f) leerImagen(f, 500, 0.8, url => { nota().img = url; verImg(url); lento(); });
  };
  V.el.querySelectorAll('.colores-escribir button').forEach(b => {
    b.onmousedown = e => e.preventDefault();
    b.onclick = () => { $('lTexto').focus(); document.execCommand('foreColor', false, b.dataset.c); $('lTexto').dispatchEvent(new Event('input')); };
  });
  $('lDel').onclick = () => {
    if (!confirm('¿Seguro que quieres borrar esta nota?')) return;
    notas = notas.filter(n => n.id !== abierta);
    salvar();
    V.cerrar();
  };
  V.alCerrar = () => { abierta = null; pintar(); };
  pintarVista();
  pintar();
})();