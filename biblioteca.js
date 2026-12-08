(() => {
  const COLORES = ['#b5483f', '#d9822b', '#3f8f5b', '#2f7fa8', '#6f4fa8', '#c2547f', '#2b6f6a', '#8a5a3c', '#4a5fa8', '#a8913f', '#5a8a3f', '#8e3f6a'];
  const PLANTA = `<svg class="planta" viewBox="0 0 100 160"><path d="M50 108V56" stroke="#3f8f5b" stroke-width="3" fill="none"/><path d="M50 96c-18-2-26-12-26-22 16 0 26 8 26 22zM50 84c16-2 24-12 24-22-15 0-24 8-24 22z" fill="#4caf7d"/><g fill="#f08cb4"><circle cx="50" cy="36" r="8"/><circle cx="61" cy="44" r="8"/><circle cx="57" cy="57" r="8"/><circle cx="43" cy="57" r="8"/><circle cx="39" cy="44" r="8"/></g><circle cx="50" cy="48" r="6" fill="#ffd54f"/><path d="M28 112h44l-6 44H34z" fill="#c8693f"/><rect x="24" y="104" width="52" height="11" rx="3" fill="#b5572f"/></svg>`;
  let libros = leer('libros', []), deco = leer('deco', {}), abierto = null;

  $('biblioteca').innerHTML = `
    <div class="bib-cab"><p id="bibN" class="resumen"></p>
      <button id="bibNuevo" class="btn-principal">+ Agregar libro</button></div>
    <div id="mueble" class="mueble"></div>
    <input type="file" id="dFile" accept="image/*" hidden>`;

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
    <button id="bDel" class="btn-borrar">Borrar libro</button>`, 'modal-libro');

  const libro = () => libros.find(l => l.id === abierto);

  // Un libro de pie en el estante
  function lomo(l) {
    const b = document.createElement('button');
    b.className = 'lomo';
    b.dataset.v = l.v ?? l.id % 3;
    b.style.cssText = `background-color:${COLORES[l.color % COLORES.length]};height:${l.alto}px;width:${l.ancho || 34}px`;
    b.title = l.titulo || 'Sin título';
    const s = document.createElement('span');
    s.textContent = l.titulo || 'Sin título';
    b.append(s);
    b.onclick = () => abrir(l.id);
    return b;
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

  // La estantería: mínimo 4 estantes, con divisiones, y crece si necesitas más
  function pintar() {
    const M = $('mueble');
    M.innerHTML = '';
    const cap = Math.max(3, Math.floor(((M.clientWidth - 28) / 3 - 26) / 43));
    let i = 0, f = 0;
    while (f < 4 || i < libros.length) {
      const fila = document.createElement('div');
      fila.className = 'estante-f';
      for (let c = 0; c < 3; c++) {
        const comp = document.createElement('div');
        comp.className = 'comp';
        if (f === 0 && c === 2) comp.append(arte());
        else if (f === 1 && c === 0) { comp.classList.add('comp-deco'); comp.innerHTML = PLANTA; }
        else { libros.slice(i, i + cap).forEach(l => comp.append(lomo(l))); i += cap; }
        fila.append(comp);
      }
      M.append(fila);
      f++;
    }
    const n = libros.length;
    $('bibN').textContent = n ? n + (n === 1 ? ' libro' : ' libros') : 'Tu estante está vacío. Agrega tu primer libro.';
  }
  alMostrar.biblioteca = pintar;
  window.addEventListener('resize', () => { if ($('biblioteca').classList.contains('activa')) pintar(); });

  // Panel del libro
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
})();
