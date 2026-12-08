(async () => {
  let notas = await bdGet('libreta', []), filtro = '', abierta = null, tmr;

  const st = document.createElement('style');
  st.textContent = `
.flotante{right:44px;bottom:36px;width:78px;height:78px;border-radius:50%;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center}
.flotante .ic{width:46px;height:46px}
.lb-lista{display:flex;flex-direction:column;gap:22px;padding:10px 0 130px}
.lb-card{display:flex;gap:26px;align-items:flex-start;width:100%;padding:10px;border:none;border-radius:12px;background:none;text-align:left;cursor:pointer;color:#111;transition:.15s}
.lb-card:hover{background:rgba(0,0,0,.05)}
.lb-img{width:140px;height:186px;flex-shrink:0;border-radius:4px;background:center/cover #e8f4fc}
.lb-sin{position:relative;background:radial-gradient(ellipse 130% 45% at 30% 105%,#8ba500 60%,transparent 61%),radial-gradient(ellipse 90% 30% at 95% 100%,#c5de7c 60%,transparent 61%),linear-gradient(#c9e8fb,#f2fbff)}
.lb-sin::after{content:"";position:absolute;left:26%;top:12%;width:56%;height:16%;border-radius:20px;background:#fff;opacity:.9}
.lb-cuerpo{display:flex;flex-direction:column;gap:8px;min-width:0}
.lb-tit{font-size:22px;letter-spacing:2px;text-transform:uppercase}
.lb-prev{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;line-height:1.5;opacity:.75}
.lb-fila{display:flex;gap:22px;margin:14px 0}
.lb-subir{width:200px;height:266px;flex-shrink:0;box-sizing:border-box;display:flex;align-items:center;justify-content:center;text-align:center;font-size:13px;color:var(--turquesa);border:2px dashed var(--celeste);border-radius:10px;background:center/cover #f2fafd;cursor:pointer}
.lb-subir span{display:flex;flex-direction:column;align-items:center;gap:6px}
.lb-der{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}
.lb-tit-in{width:100%;box-sizing:border-box;padding:8px 4px;border:none;border-bottom:2px solid var(--celeste);background:transparent;outline:none;font-size:24px;font-weight:bold;letter-spacing:1px}
.lb-texto{height:310px;overflow-y:scroll;padding:16px 20px;border:1px solid var(--celeste)}`;
  document.head.append(st);

  $('libreta').innerHTML = `
    <div class="panel-cab"><label class="buscador">${ICONOS.lupa}<input id="lBus" placeholder="Buscar..."></label></div>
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
  const soloTexto = h => new DOMParser().parseFromString(h, 'text/html').body.textContent;

  function nueva() {
    const n = { id: Date.now(), titulo: '', html: '', img: '' };
    notas.unshift(n);
    salvar();
    abrir(n.id);
    $('lTit').focus();
  }

  function pintar() {
    const q = filtro.toLowerCase(), L = $('lLista');
    L.innerHTML = '';
    if (!notas.length) {
      L.innerHTML = '<button class="lb-card"><span class="lb-img lb-sin"></span><span class="lb-cuerpo"><b class="lb-tit">Escribir tema</b><span class="lb-prev">Toca aquí o el icono de abajo a la derecha para escribir tu primera nota.</span></span></button>';
      L.firstChild.onclick = nueva;
      return;
    }
    const vis = notas.filter(n => (n.titulo + ' ' + soloTexto(n.html)).toLowerCase().includes(q));
    if (!vis.length) L.innerHTML = '<div class="vacio-msg">No encontré ninguna nota con eso.</div>';
    vis.forEach(n => {
      const c = document.createElement('button');
      c.className = 'lb-card';
      c.innerHTML = '<span class="lb-img"></span><span class="lb-cuerpo"><b class="lb-tit"></b><span class="lb-prev"></span><small></small></span>';
      const m = c.querySelector('.lb-img');
      if (n.img) m.style.backgroundImage = `url(${n.img})`; else m.classList.add('lb-sin');
      c.querySelector('.lb-tit').textContent = n.titulo || 'Escribir tema';
      c.querySelector('.lb-prev').textContent = soloTexto(n.html);
      c.querySelector('small').textContent = new Date(n.id).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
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
  pintar();
})();