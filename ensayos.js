(() => {
  const COL = ['#f9a8c0', '#ffd27f', '#a8e0b5', '#9ccff2', '#c7b2f0', '#ffb59a', '#8fdcd6', '#e3c9a0'];
  let lista = leer('ensayos', []), abierto = null, filtro = '';

  const st = document.createElement('style');
  st.textContent = `
.flotante{right:44px;bottom:36px;width:78px;height:78px;border-radius:50%;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center}
.flotante .ic{width:46px;height:46px}
.en-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:26px 18px;padding:14px 0 130px}
.en-vacio{grid-column:1/-1;text-align:center;opacity:.55;padding:40px 10px;line-height:1.6}
.en-carp{border:none;background:none;cursor:pointer;text-align:center;padding:8px;border-radius:12px;color:#111;transition:.15s}
.en-carp:hover{transform:translateY(-4px);background:rgba(0,0,0,.05)}
.en-carp svg{width:120px;height:100px}
.en-carp b{display:block;margin-top:6px;font-size:13px;letter-spacing:1px;text-transform:uppercase;word-break:break-word}
.en-carp small{display:block;font-size:11px;opacity:.6;margin-top:2px}`;
  document.head.append(st);

  const carpeta = c => `<svg viewBox="0 0 90 76"><path d="M6 12q0-5 5-5h18q3 0 5 3l3 4h42q5 0 5 5v44q0 5-5 5H11q-5 0-5-5z" fill="${c}" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M6 26h78v37q0 5-5 5H11q-5 0-5-5z" fill="${c}" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M6 26h78v37q0 5-5 5H11q-5 0-5-5z" fill="rgba(255,255,255,.55)"/><path d="M14 60h62" stroke="#111" stroke-width="3" stroke-linecap="round"/></svg>`;

  $('ensayos').innerHTML = `
    <div class="panel-cab" style="justify-content:flex-end">
      <label class="buscador">${ICONOS.lupa}<input id="eBus" placeholder="Buscar ensayo..."></label></div>
    <div id="eGrid" class="en-grid"></div>
    <input type="file" id="eFile" multiple hidden>
    <button class="flotante" id="eNuevo" title="Agregar archivo">${ICONOS.agregarDoc}</button>`;

  const V = ventana(`${cabModal('Mi ensayo')}
    <label class="campo">Título<input id="eTit"></label>
    <label class="campo">Categoría<input id="eCat" placeholder="Libros, temas que me gustan..."></label>
    <button id="eAbrir" class="btn-principal">Abrir archivo</button>
    <p><button id="eDel" class="btn-borrar">Borrar ensayo</button></p>`);
  const ens = () => lista.find(a => a.id === abierto);

  function pintar() {
    const G = $('eGrid'), q = filtro.toLowerCase();
    G.innerHTML = '';
    const vis = lista.filter(a => (a.titulo + ' ' + a.cat).toLowerCase().includes(q));
    vis.forEach(a => {
      const b = document.createElement('button');
      b.className = 'en-carp';
      b.innerHTML = carpeta(a.color) + '<b></b><small></small>';
      b.querySelector('b').textContent = a.titulo || 'Sin título';
      b.querySelector('small').textContent = a.cat;
      b.onclick = () => { abierto = a.id; $('eTit').value = a.titulo; $('eCat').value = a.cat; V.abrir(); };
      G.append(b);
    });
    if (!vis.length) G.innerHTML = `<div class="en-vacio">${lista.length ? 'No encontré ningún ensayo con eso.' : 'Aquí aparecerán tus ensayos como carpetas de colores.<br>Toca el icono de abajo a la derecha para agregar el primero.'}</div>`;
  }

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
    pintar();
  };
  $('eTit').oninput = e => { ens().titulo = e.target.value; guardar('ensayos', lista); };
  $('eCat').oninput = e => { ens().cat = e.target.value; guardar('ensayos', lista); };
  $('eAbrir').onclick = () => abrirGuardado('e' + abierto);
  $('eDel').onclick = async () => {
    if (!confirm('¿Seguro que quieres borrar este ensayo?')) return;
    await bdDel('e' + abierto);
    lista = lista.filter(a => a.id !== abierto);
    guardar('ensayos', lista);
    V.cerrar();
  };
  V.alCerrar = () => { abierto = null; pintar(); };
  pintar();
})();