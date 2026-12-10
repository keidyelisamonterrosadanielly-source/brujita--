(() => {
  const COLORES = ['#b5483f', '#d9822b', '#3f8f5b', '#2f7fa8', '#6f4fa8', '#c2547f', '#2b6f6a', '#8a5a3c', '#4a5fa8', '#a8913f', '#5a8a3f', '#8e3f6a'];
  const PLANTA = `<svg class="planta" viewBox="0 0 100 160"><path d="M50 108V56" stroke="#3f8f5b" stroke-width="3" fill="none"/><path d="M50 96c-18-2-26-12-26-22 16 0 26 8 26 22zM50 84c16-2 24-12 24-22-15 0-24 8-24 22z" fill="#4caf7d"/><g fill="#f08cb4"><circle cx="50" cy="36" r="8"/><circle cx="61" cy="44" r="8"/><circle cx="57" cy="57" r="8"/><circle cx="43" cy="57" r="8"/><circle cx="39" cy="44" r="8"/></g><circle cx="50" cy="48" r="6" fill="#ffd54f"/><path d="M28 112h44l-6 44H34z" fill="#c8693f"/><rect x="24" y="104" width="52" height="11" rx="3" fill="#b5572f"/></svg>`;
  let libros = leer('libros', []), deco = leer('deco', {}), abierto = null;

  // Estilos propios de esta versión
  const st = document.createElement('style');
  st.textContent = `
.comp{position:relative;justify-content:flex-start}
.comp>*{flex-shrink:0}
.arte{width:auto;justify-content:flex-start}
.lomo span{white-space:normal;overflow:visible;max-height:none;box-sizing:border-box;text-align:center;line-height:1.2;overflow-wrap:anywhere;text-wrap:balance}
.lomo[data-v="1"] span{padding:3px}
.bib-der{display:flex;align-items:center;gap:18px}
.bib-tam{display:flex;align-items:center;gap:6px;font-size:11px;opacity:.7}
.bib-tam input{width:90px;accent-color:var(--turquesa)}
.tam-fila{display:flex;align-items:center;gap:10px}
.tam-fila input{flex:1;margin:0!important;padding:0!important;border:none!important;accent-color:var(--turquesa)}
.tam-fila output{min-width:44px;font-size:12px;opacity:.7}`;
  document.head.append(st);

  $('biblioteca').innerHTML = `
    <div class="bib-cab"><p id="bibN" class="resumen"></p>
      <div class="bib-der">
        <label class="bib-tam" title="Tamaño de todos los lomos">Lomos <input type="range" id="bibEsc" min="80" max="125" step="5"></label>
        <button id="bibNuevo" class="btn-principal">+ Agregar libro</button>
      </div></div>
    <div id="mueble" class="mueble"></div>
    <input type="file" id="dFile" accept="image/*" hidden>`;
  $('bibEsc').value = deco.escala || 100;

  const V = ventana(`${cabModal('Mi libro')}
    <div class="libro-form">
      <label class="libro-foto"><img id="bImg"><span id="bImgT">${ICONOS.camara}<br>Foto del libro</span><input type="file" id="bFile" accept="image/*" hidden></label>
      <div class="libro-datos">
        <label class="campo">Título<input data-c="titulo"></label>
        <label class="campo">Autor(a)<input data-c="autor"></label>
        <label class="campo">Género<input data-c="genero"></label>
      </div>
    </div>
    <label class="campo">Mi frase favorita<textarea data-c="frase" placeholder="La frase que más te marcó..."></textarea></label>
    <div class="campo">Mi calificación<div id="bStars" class="estrellas"></div></div>
    <label class="campo">Tamaño del lomo<div class="tam-fila"><input type="range" id="bEsc" min="80" max="130" step="5"><output id="bEscV"></output></div></label>
    <button id="bDel" class="btn-borrar">Borrar libro</button>`, 'modal-libro');

  const libro = () => libros.find(l => l.id === abierto);

  // Un libro de pie en el estante
  function lomo(l) {
    const b = document.createElement('button');
    b.className = 'lomo';
    b.dataset.v = l.v ?? l.id % 3;
    b.style.backgroundColor = COLORES[l.color % COLORES.length];
    b.title = l.titulo || 'Sin título';
    const s = document.createElement('span');
    s.textContent = l.titulo || 'Sin título';
    b.append(s);
    b.onclick = () => abrir(l.id);
    return b;
  }

  // Tamaño del lomo: depende del título, de tu control y de la escala general.
  // Los títulos largos se parten en columnas y el lomo se ensancha para que se lean completos.
  function ajustar(b, l) {
    const s = b.firstChild, t = s.textContent.length;
    const fs = t > 40 ? 10 : t > 24 ? 11 : 12;
    const minimo = Math.min(185, Math.ceil(t / 2) * fs * 0.62 + 56);
    const h = Math.round(Math.max(l.alto * (deco.escala || 100) / 100 * (l.escala || 100) / 100, minimo));
    b.style.height = h + 'px';
    s.style.fontSize = fs + 'px';
    s.style.height = (h - 40) + 'px';
    b.style.width = Math.max(l.ancho || 32, Math.ceil(s.offsetWidth) + 14) + 'px';
  }

  // Póster: tú pones tu propia imagen
  function arte() {
    const w = document.createElement('div');
    w.className = 'arte';
    const p = document.createElement('button');
    p.className = 'poster';
    p.title = 'Toca para poner tu póster';
    if (deco.poster) p.style.backgroundImage = `url(${deco.poster})`;
    else p.innerHTML = `${ICONOS.camara}<small>Tu póster</small>`;
    p.onclick = () => $('dFile').click();
    w.append(p);
    return w;
  }
  $('dFile').onchange = e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (f) leerImagen(f, 500, 0.8, url => { deco.poster = url; guardar('deco', deco); pintar(); });
  };

  // La estantería: el póster y la planta ocupan solo su lugar y los libros se acomodan alrededor
  function pintar() {
    const M = $('mueble');
    M.innerHTML = '';
    const comps = [];
    const fila = () => {
      const f = document.createElement('div');
      f.className = 'estante-f';
      for (let c = 0; c < 3; c++) {
        const k = document.createElement('div');
        k.className = 'comp';
        f.append(k);
        comps.push(k);
      }
      M.append(f);
    };
    for (let i = 0; i < 4; i++) fila();

    const poster = arte();
    comps[2].append(poster);
    comps[2]._der = poster;     // el póster queda al final del compartimento
    comps[2]._deco = true;
    const pl = document.createElement('div');
    pl.innerHTML = PLANTA;
    comps[3].append(pl.firstElementChild);   // la planta queda al inicio
    comps[3]._deco = true;

    let ci = 0;
    libros.forEach(l => {
      for (;;) {
        if (ci >= comps.length) fila();
        const k = comps[ci], b = lomo(l);
        k._der ? k.insertBefore(b, k._der) : k.append(b);
        ajustar(b, l);
        const fin = k.lastElementChild;
        const cabe = fin.offsetLeft + fin.offsetWidth <= k.clientWidth - 12;
        const solo = k.querySelectorAll('.lomo').length === 1 && !k._deco;
        if (cabe || solo) break;
        b.remove();
        ci++;
      }
    });

    const n = libros.length;
    $('bibN').textContent = n ? n + (n === 1 ? ' libro' : ' libros') : 'Tu estante está vacío. Agrega tu primer libro.';
  }
  alMostrar.biblioteca = pintar;
  window.addEventListener('resize', () => { if ($('biblioteca').classList.contains('activa')) pintar(); });

  // Tamaño general de los lomos
  $('bibEsc').oninput = e => { deco.escala = Number(e.target.value); guardar('deco', deco); pintar(); };

  // Panel del libro
  const esc = $('bEsc'), escV = $('bEscV');
  esc.oninput = () => {
    escV.textContent = esc.value + '%';
    libro().escala = Number(esc.value);
    guardar('libros', libros);
  };
  function estrellas() {
    const cont = $('bStars');
    cont.innerHTML = '';
    for (let i = 1; i <= 5; i++) {
      const s = document.createElement('button');
      s.className = 'estrella' + (i <= libro().estrellas ? ' llena' : '');
      s.innerHTML = ICONOS.estrella;
      s.onclick = () => { libro().estrellas = libro().estrellas === i ? 0 : i; guardar('libros', libros); estrellas(); };
      cont.append(s);
    }
  }
  function verFoto(url) {
    if (url) $('bImg').src = url; else $('bImg').removeAttribute('src');
    $('bImg').style.display = url ? 'block' : 'none';
    $('bImgT').style.display = url ? 'none' : 'block';
  }
  const campos = V.el.querySelectorAll('[data-c]');
  function abrir(id) {
    abierto = id;
    campos.forEach(c => c.value = libro()[c.dataset.c] || '');
    verFoto(libro().foto);
    estrellas();
    esc.value = libro().escala || 100;
    escV.textContent = esc.value + '%';
    V.abrir();
  }
  campos.forEach(c => c.oninput = () => { libro()[c.dataset.c] = c.value; guardar('libros', libros); });

  $('bibNuevo').onclick = () => {
    libros.push({ id: Date.now(), titulo: '', autor: '', genero: '', frase: '', estrellas: 0, foto: '',
      color: Math.floor(Math.random() * COLORES.length), v: Math.floor(Math.random() * 3),
      alto: 105 + Math.floor(Math.random() * 60), ancho: 28 + Math.floor(Math.random() * 13) });
    guardar('libros', libros);
    abrir(libros[libros.length - 1].id);
  };
  $('bFile').onchange = e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (f) leerImagen(f, 400, 0.8, url => { libro().foto = url; guardar('libros', libros); verFoto(url); });
  };
  $('bDel').onclick = () => {
    if (!confirm('¿Seguro que quieres borrar este libro?')) return;
    libros = libros.filter(l => l.id !== abierto);
    guardar('libros', libros);
    V.cerrar();
  };
  V.alCerrar = () => { abierto = null; pintar(); };
})();s