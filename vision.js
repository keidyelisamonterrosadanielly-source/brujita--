/* vision.js: tablero de visión. Guarda en 'visionBoard' y cada foto en 'visionImg_<id>' */
(() => {
  const sec = $('vision');
  if (!sec) return;
  const D = leer('visionBoard', null) || { cats: ['Estudio', 'Viajes', 'Bienestar'], items: [] };
  const salvar = () => guardar('visionBoard', D);
  const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const NOMBRES = { img: 'Imagen', texto: 'Texto', frase: 'Afirmación', link: 'Enlace' };
  let filtro = '', editando = null;
  // El tablero empieza fijo: nada se mueve hasta tocar "Acomodar"
  let acomodando = false, selId = '', escala = 1, lienzo = 1100;

  const st = document.createElement('style');
  st.textContent = `
.vb-barra{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px;padding-right:44px}
.vb-barra h1{margin:0 auto 0 0;font:600 32px Fraunces,Georgia,serif}
#vision button,.vb-modal button{font:inherit;cursor:pointer;border:1px solid color-mix(in srgb,var(--acento) 35%,transparent);border-radius:99px;padding:8px 14px;background:var(--papel,#fff);color:var(--tinta,#2d2438)}
#vision button.on,.vb-modal .vb-ok{background:var(--acento);color:#fff;text-shadow:0 1px 2px #0007}
.vb-tablero{position:relative;min-height:600px;margin-top:12px;border-radius:26px;border:1px solid #fff8;background:color-mix(in srgb,var(--papel,#fff) 45%,transparent)}
.vb-vacio{position:absolute;inset:40px 20px;text-align:center;opacity:.7}
.vb-item{position:absolute;box-sizing:border-box;padding:10px;border-radius:18px;background:color-mix(in srgb,var(--papel,#fff) 82%,transparent);border:1px solid #fff9;box-shadow:0 14px 30px -18px #0008;cursor:grab;touch-action:none;user-select:none;overflow-wrap:anywhere}
.vb-item img{display:block;width:100%;border-radius:12px;pointer-events:none}
.vb-item p{margin:6px 2px;white-space:pre-wrap}
.vb-item.frase p{font:italic 1.35rem/1.3 Fraunces,Georgia,serif;text-align:center}
.vb-item a{display:block;margin:6px 2px;font-weight:700;color:inherit}
.vb-pie{display:flex;gap:6px;align-items:center;font-size:12px}
.vb-pie span{margin-right:auto;opacity:.65}
#vision .vb-pie button{padding:3px 9px;font-size:12px}
.vb-esq{position:absolute;right:-4px;bottom:-4px;width:20px;height:20px;border-radius:50%;background:var(--acento);cursor:nwse-resize}
.vb-form{display:flex;flex-direction:column;gap:10px;margin-top:12px}
.vb-form :is(textarea,input,select){font:inherit;padding:10px;border-radius:12px;border:1px solid color-mix(in srgb,var(--acento) 35%,transparent);background:var(--papel,#fff);color:var(--tinta,#222)}`;
  st.textContent += `
#vision .vb-item{cursor:default;touch-action:auto}
.vb-item .vb-pie,.vb-item .vb-esq{display:none}
#vision .vb-item a{position:relative}
#vision .acomodando .vb-item{cursor:grab;touch-action:none}
.acomodando .vb-item:is(:hover,.sel){z-index:6;outline:2px solid var(--acento)}
.acomodando .vb-item:is(:hover,.sel) .vb-pie{display:flex;position:absolute;left:8px;right:8px;bottom:8px;padding:5px 8px;border-radius:99px;background:var(--papel,#fff);box-shadow:0 4px 12px #0004}
.acomodando .vb-item:is(:hover,.sel) .vb-esq{display:block}
#vision .vb-pie button{white-space:nowrap}`;
  document.head.append(st);

  const btn = document.createElement('button');
  btn.dataset.id = 'vision';
  btn.innerHTML = `<span class="icono">${svg('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-9 9"/>')}</span><span class="texto">Vision board</span><span class="punto"></span>`;
  btn.onclick = () => mostrar('vision');
  document.querySelector('.menu-pie').before(btn);

  sec.innerHTML = `
    <div class="vb-barra"><h1>Vision board</h1>
      <button data-add="img">+ Imagen</button><button data-add="texto">+ Texto</button>
      <button data-add="frase">+ Afirmación</button><button data-add="link">+ Enlace</button>
      <button id="vbFijar" aria-pressed="false">✎ Acomodar</button></div>
    <div class="vb-barra" id="vbCats"></div>
    <div class="vb-tablero" id="vbTab"></div>
    <input type="file" id="vbFile" accept="image/*" hidden>`;

  const V = ventana(`${cabModal('Editar')}
    <div class="vb-form">
      <textarea id="vbTxt" rows="4" placeholder="Escribe aquí"></textarea>
      <input id="vbUrl" placeholder="https://...">
      <select id="vbCat" aria-label="Categoría"></select>
      <button class="vb-ok" id="vbOk">Guardar</button>
    </div>`, 'vb-modal');

  function editar(it) {
    editando = it;
    $('vbTxt').value = it.texto || '';
    $('vbUrl').value = it.url || '';
    $('vbUrl').style.display = it.tipo === 'link' ? '' : 'none';
    $('vbCat').innerHTML = '<option value="">Sin categoría</option>';
    D.cats.forEach(c => $('vbCat').add(new Option(c, c)));
    $('vbCat').value = it.cat || '';
    V.abrir();
  }
  $('vbOk').onclick = () => {
    let url = $('vbUrl').value.trim();
    if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
    Object.assign(editando, { texto: $('vbTxt').value.trim(), url, cat: $('vbCat').value });
    if (!D.items.includes(editando)) D.items.push(editando);
    salvar(); V.cerrar(); pintar();
  };

  function nuevo(tipo, id = nid()) {
    const n = D.items.length;
    return { id, tipo, texto: '', url: '', cat: filtro, x: (n % 4) * 0.3, y: 24 + Math.floor(n / 4) * 240, w: 220 };
  }

  // En el teléfono se muestra el mismo tablero del computador, reducido
  function medir() {
    const disponible = sec.clientWidth || 900;
    const telefono = window.matchMedia('(max-width: 800px)').matches;
    if (!telefono && sec.clientWidth && D.base !== disponible) { D.base = disponible; salvar(); }
    lienzo = telefono ? Math.max(D.base || 1100, disponible) : disponible;
    escala = disponible / lienzo;
    const T = $('vbTab');
    T.style.width = telefono ? lienzo + 'px' : '';
    T.style.zoom = telefono ? escala : '';
  }

  function colocar(el, it) {
    const ancho = lienzo;
    const w = Math.min(it.w, ancho - 16);
    el.style.width = w + 'px';
    el.style.left = Math.min(1, it.x) * Math.max(0, ancho - w) + 'px';
    el.style.top = it.y + 'px';
  }

  function arrastrar(el, it, e) {
    if (!acomodando || e.target.closest('button,a')) return;
    e.preventDefault();
    const redimensiona = e.target.classList.contains('vb-esq');
    const x0 = e.clientX, y0 = e.clientY, l0 = el.offsetLeft, t0 = el.offsetTop, w0 = el.offsetWidth;
    el.setPointerCapture(e.pointerId);
    el.style.zIndex = 5;
    el.onpointermove = m => {
      const ancho = lienzo, dx = (m.clientX - x0) / escala, dy = (m.clientY - y0) / escala;
      if (redimensiona) {
        it.w = Math.max(140, Math.min(ancho - 16, w0 + dx));
        el.style.width = it.w + 'px';
        return;
      }
      const libre = Math.max(1, ancho - el.offsetWidth);
      it.x = Math.max(0, Math.min(1, (l0 + dx) / libre));
      it.y = Math.max(0, t0 + dy);
      colocar(el, it);
    };
    el.onpointerup = el.onpointercancel = () => {
      el.onpointermove = el.onpointerup = el.onpointercancel = null;
      D.items.splice(D.items.indexOf(it), 1);
      D.items.push(it);
      selId = it.id;
      salvar(); pintar();
    };
  }

  function ajustarAlto() {
    const T = $('vbTab');
    const fondo = Math.max(0, ...[...T.querySelectorAll('.vb-item')].map(el => el.offsetTop + el.offsetHeight));
    T.style.height = Math.max(600, fondo + 160) + 'px';
  }

  function pintar() {
    const C = $('vbCats');
    C.innerHTML = '';
    const boton = (texto, on, accion) => {
      const b = document.createElement('button');
      b.textContent = texto;
      b.className = on ? 'on' : '';
      b.onclick = accion;
      C.append(b);
    };
    boton('Todo', !filtro, () => { filtro = ''; pintar(); });
    D.cats.forEach(c => boton(c, filtro === c, () => { filtro = c; pintar(); }));
    boton('+ Categoría', false, () => {
      const n = (prompt('Nombre de la categoría') || '').trim();
      if (n && !D.cats.includes(n)) { D.cats.push(n); salvar(); pintar(); }
    });
    if (filtro) boton('Borrar categoría', false, () => {
      if (!confirm('¿Borrar la categoría? Sus elementos no se borran.')) return;
      D.cats = D.cats.filter(c => c !== filtro);
      D.items.forEach(i => { if (i.cat === filtro) i.cat = ''; });
      filtro = ''; salvar(); pintar();
    });

    const T = $('vbTab');
    medir();
    T.classList.toggle('acomodando', acomodando);
    T.innerHTML = '';
    const vis = D.items.filter(i => !filtro || i.cat === filtro);
    if (!vis.length) T.innerHTML = '<p class="vb-vacio">Agrega una imagen, una afirmación o un enlace y arrástralo donde quieras.</p>';
    vis.forEach(it => {
      const el = document.createElement('div');
      el.className = 'vb-item ' + it.tipo + (it.id === selId ? ' sel' : '');
      if (it.tipo === 'img') {
        const img = document.createElement('img');
        img.src = leer('visionImg_' + it.id, '');
        img.alt = it.texto || 'Imagen del tablero';
        img.onload = ajustarAlto;
        el.append(img);
      }
      if (it.texto) el.append(Object.assign(document.createElement('p'), { textContent: it.texto }));
      if (it.url) el.append(Object.assign(document.createElement('a'), { textContent: it.url.replace(/^https?:\/\//, ''), href: it.url, target: '_blank', rel: 'noopener noreferrer' }));
      el.insertAdjacentHTML('beforeend', `<div class="vb-pie"><span></span><button>Editar</button><button>Borrar</button></div><i class="vb-esq"></i>`);
      el.querySelector('.vb-pie span').textContent = it.cat || NOMBRES[it.tipo];
      const [bEditar, bBorrar] = el.querySelectorAll('.vb-pie button');
      bEditar.onclick = () => editar(it);
      bBorrar.onclick = () => {
        if (!confirm('¿Borrar este elemento?')) return;
        D.items = D.items.filter(x => x !== it);
        if (it.tipo === 'img') nube.del('visionImg_' + it.id);
        salvar(); pintar();
      };
      el.onpointerdown = e => arrastrar(el, it, e);
      T.append(el);
      colocar(el, it);
    });
    ajustarAlto();
  }

  $('vbFijar').onclick = () => {
    acomodando = !acomodando;
    selId = '';
    $('vbFijar').textContent = acomodando ? '✓ Fijar' : '✎ Acomodar';
    $('vbFijar').className = acomodando ? 'on' : '';
    $('vbFijar').setAttribute('aria-pressed', acomodando);
    pintar();
  };
  sec.querySelectorAll('[data-add]').forEach(b => {
    b.onclick = () => b.dataset.add === 'img' ? $('vbFile').click() : editar(nuevo(b.dataset.add));
  });
  $('vbFile').onchange = e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (f) leerImagen(f, 700, 0.8, url => {
      const it = nuevo('img');
      guardar('visionImg_' + it.id, url);
      D.items.push(it);
      salvar(); pintar();
    });
  };

  alMostrar.vision = pintar;
  window.addEventListener('resize', () => { if (sec.classList.contains('activa')) pintar(); });
  pintar();
})();