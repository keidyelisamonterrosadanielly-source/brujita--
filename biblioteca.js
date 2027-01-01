(() => {
  const iniciar = () => {
    if (!$('biblioteca')) return;

    const PAL = [
      ['#b5483f', '#f7e9bd'], ['#d9822b', '#fff3d6'], ['#3f8f5b', '#f2f7e6'], ['#2f7fa8', '#eaf6ff'],
      ['#6f4fa8', '#f1eaff'], ['#c2547f', '#ffeaf2'], ['#2b6f6a', '#e6f7f4'], ['#8a5a3c', '#f7e9bd'],
      ['#4a5fa8', '#eaf0ff'], ['#a8913f', '#2b2208'], ['#5a8a3f', '#f2f7e6'], ['#8e3f6a', '#ffeaf4'],
      ['#1d1d1d', '#e8c766'], ['#e9dfc8', '#3b2a1a'], ['#f2c230', '#2b2208'], ['#1f3a5f', '#f0e6c8'],
      ['#7a1f2b', '#f5dfb0'], ['#e8e6df', '#222222']
    ];
    const PLANTA = `<svg class="bb-planta" viewBox="0 0 100 160"><path d="M50 108V56" stroke="#3f8f5b" stroke-width="3" fill="none"/><path d="M50 96c-18-2-26-12-26-22 16 0 26 8 26 22zM50 84c16-2 24-12 24-22-15 0-24 8-24 22z" fill="#4caf7d"/><g fill="#f08cb4"><circle cx="50" cy="36" r="8"/><circle cx="61" cy="44" r="8"/><circle cx="57" cy="57" r="8"/><circle cx="43" cy="57" r="8"/><circle cx="39" cy="44" r="8"/></g><circle cx="50" cy="48" r="6" fill="#ffd54f"/><path d="M28 112h44l-6 44H34z" fill="#c8693f"/><rect x="24" y="104" width="52" height="11" rx="3" fill="#b5572f"/></svg>`;
    const LUPA = `<svg class="bb-lupa-ic" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;

    let libros = leer('libros', []), deco = leer('deco', {}), abierto = null, filtro = '';
    let dragState = null;
    let estadoF = '', orden = '';
    const ESTADOS = { porleer: 'Por leer', leyendo: 'Leyendo', leido: 'Leído' };
    const avance = l => Number(l.paginas) > 0 ? Math.min(100, Math.round((Number(l.pagina) || 0) / l.paginas * 100)) : 0;
    // Carga los estilos si la página todavía no los enlaza
    if (!document.querySelector('link[href*="biblioteca.css"]')) {
      document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="biblioteca.css">');
    }

    const st = document.createElement('style');
    st.textContent = `
#biblioteca.activa{display:flex;flex-direction:column;min-height:calc(100vh - 60px)}
.bb-cab{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:16px;flex-wrap:wrap}
.bb-cab p{margin:0}
.bb-der{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.bb-busq{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 10px;border:1px solid var(--celeste);border-radius:16px;background:#fff;color:#444;transition:border-color .15s,box-shadow .15s}
.bb-busq:focus-within{border-color:var(--turquesa);box-shadow:0 0 0 2px rgba(47,127,168,.15)}
.bb-busq .bb-lupa-ic{flex-shrink:0;opacity:.75}
.bb-busq input{width:120px;border:none;outline:none;background:transparent;font-size:12px;color:#111;padding:0;margin:0}
.bb-busq input::placeholder{color:#888}

/* Mueble */
.bb-mueble{flex:1;min-height:640px;display:flex;flex-direction:column;background:#2a180d;border:14px solid #8a5a35;border-radius:6px;box-shadow:inset 0 0 40px rgba(0,0,0,.6),0 8px 22px rgba(0,0,0,.3)}
.bb-fila{flex:1;min-height:200px;display:flex;border-bottom:14px solid #a9784a}
.bb-comp{position:relative;flex:1;min-width:0;display:flex;align-items:flex-end;gap:1px;padding:0 10px;border-right:12px solid #8a5a35;transition:background-color .12s,box-shadow .12s}
.bb-comp:last-child{border-right:none}
.bb-comp>*{flex-shrink:0}
.bb-comp.drag-over{background:rgba(247,233,189,.12);box-shadow:inset 0 0 0 2px rgba(247,233,189,.65)}

/* Lomos estilizados y firmes */
.bb-lomo{position:relative;display:flex;align-items:center;justify-content:center;padding:18px 0;border:none;border-radius:1px;-webkit-appearance:none;appearance:none;overflow:hidden;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .15s,opacity .15s;box-shadow:inset 2px 0 0 rgba(255,255,255,.16),inset -3px 0 0 rgba(0,0,0,.3),0 0 0 1px rgba(0,0,0,.4)}
.bb-lomo:hover{transform:translateY(-8px)}
.bb-lomo.dragging{opacity:.28;transform:none}
.bb-lomo.drop-before{box-shadow:inset 3px 0 0 #f7e9bd,0 0 0 1px rgba(0,0,0,.4)}
.bb-lomo.drop-after{box-shadow:inset -3px 0 0 #f7e9bd,0 0 0 1px rgba(0,0,0,.4)}
.bb-lomo::before,.bb-lomo::after{content:"";position:absolute;left:0;right:0;height:3px;background:currentColor;opacity:.55}
.bb-lomo::before{top:8px}
.bb-lomo::after{bottom:8px}
.bb-lomo[data-v="2"]::before,.bb-lomo[data-v="2"]::after{height:1px}
.bb-lomo[data-v="2"]::before{box-shadow:0 4px 0 currentColor}
.bb-lomo[data-v="2"]::after{box-shadow:0 -4px 0 currentColor}
.bb-lomo.img{padding:0;background-repeat:no-repeat;background-size:cover;background-position:center}
.bb-lomo.img::before,.bb-lomo.img::after,.bb-lomo.img .bb-txt{display:none}
.bb-txt{writing-mode:vertical-rl;box-sizing:border-box;text-align:center;line-height:1.15;overflow-wrap:anywhere;text-wrap:balance;font-family:Georgia,serif}
.bb-t{display:block;font-weight:bold;letter-spacing:.3px}
.bb-a{display:block;font-size:9px;opacity:.8;letter-spacing:.6px;text-transform:uppercase;margin-right:3px}
.bb-lomo[data-v="1"] .bb-txt{background:#f4ead0;color:#3b2a1a;padding:3px}

/* Clon flotante al arrastrar */
.bb-drag-ghost{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%) scale(1.06) rotate(-2deg);box-shadow:0 16px 32px rgba(0,0,0,.55);opacity:.96;cursor:grabbing}

/* Póster y planta */
.bb-arte{display:flex;align-items:flex-end;margin-left:10px}
.bb-poster{width:118px;height:168px;padding:0;border:6px solid #1b1b1b;border-radius:0;-webkit-appearance:none;appearance:none;background:center/cover #f3ead2;box-shadow:0 4px 10px rgba(0,0,0,.5);cursor:pointer;color:#6b5a3a;font-size:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.bb-poster .ic{width:26px;height:26px}
.bb-planta{height:150px;width:auto;margin-right:10px}

/* Ventanita del libro */
.modal.bb-modal{width:min(600px,94vw)}
.bb-form{display:flex;gap:20px;margin:18px 0 6px}
.bb-foto{width:150px;height:210px;flex-shrink:0;position:relative;display:flex;align-items:center;justify-content:center;text-align:center;border:2px dashed var(--celeste);border-radius:12px;background:var(--fondo);color:var(--turquesa);font-size:13px;cursor:pointer;overflow:hidden}
.bb-foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none}
.bb-datos{flex:1;min-width:0}
.bb-estrellas{display:flex;gap:6px;margin-top:8px}
.bb-estrella{border:none;background:none;cursor:pointer;color:var(--turquesa);padding:2px}
.bb-estrella .ic{width:34px;height:34px}
.bb-estrella.llena .ic{fill:var(--turquesa)}
.bb-lab{margin:10px 0 6px;font-size:12px;font-weight:bold;letter-spacing:.5px;text-transform:uppercase;color:var(--turquesa)}
.bb-zona{display:flex;gap:18px;align-items:flex-start}
.bb-ctrl{flex:1;min-width:0}
.bb-vista{flex-shrink:0;width:110px;height:220px;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:center;background:#2a180d;border:8px solid #8a5a35;border-bottom:14px solid #a9784a;border-radius:4px;overflow:hidden}
.bb-rng{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:12px;color:#111}
.bb-rng span{width:54px}
.bb-rng input{flex:1;width:auto;margin:0;padding:0;border:none;accent-color:var(--turquesa)}
.bb-rng output{min-width:42px;opacity:.7}

@media(max-width:800px){
  .bb-mueble{border-width:8px;overflow-x:auto;min-height:520px}
  .bb-fila{min-width:640px}
  .bb-form,.bb-zona{flex-direction:column;align-items:center}
  .bb-datos,.bb-ctrl,.bb-vista{width:100%}
}`;
    document.head.append(st);

    $('biblioteca').innerHTML = `
      <div class="bb-cab">
        <p id="bibN" class="resumen"></p>
        <div class="bb-der">
          <label class="bb-busq" title="Buscar libro por título, autor o género">${LUPA}<input type="search" id="bibBusq" placeholder="Buscar..." autocomplete="off"></label>
          <button id="bibNuevo" class="btn-principal">+ Agregar libro</button>
        </div>
      </div>
      <div class="bb-barra">
        <div class="bb-chips" id="bibEstados">${[['', 'Todos'], ...Object.entries(ESTADOS), ['fav', '♥ Favoritos']].map(([k, n]) => `<button type="button" data-e="${k}" class="${k ? '' : 'on'}">${n}</button>`).join('')}</div>
        <div class="bb-der">
          <select id="bibOrden" aria-label="Ordenar"><option value="">Mi orden</option><option value="titulo">Por título</option><option value="autor">Por autor</option><option value="estrellas">Mejor calificados</option></select>
          <button type="button" id="bibAzar">✦ ¿Qué leo?</button>
        </div>
      </div>
      <div id="bibLeyendo" class="bb-leyendo"></div>
      <div id="mueble" class="bb-mueble"></div>
      <div id="bibFicha" class="bb-ficha" hidden></div>
      <input type="file" id="dFile" accept="image/*" hidden>`;

    const V = ventana(`${cabModal('Mi libro')}
      <div class="bb-form">
        <label class="bb-foto"><img id="bImg"><span id="bImgT">${ICONOS.camara}<br>Foto del libro</span><input type="file" id="bFile" accept="image/*" hidden></label>
        <div class="bb-datos">
          <label class="campo">Título<input data-c="titulo"></label>
          <label class="campo">Autor(a)<input data-c="autor"></label>
          <label class="campo">Género<input data-c="genero"></label>
        </div>
      </div>
      <div class="bb-lectura">
        <label class="campo">Estado<select data-c="estado"><option value="">Sin estado</option>${Object.entries(ESTADOS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
        <label class="campo">Voy en la página<input type="number" min="0" data-c="pagina"></label>
        <label class="campo">Total de páginas<input type="number" min="0" data-c="paginas"></label>
        <button type="button" id="bFav" class="bb-fav"></button>
      </div>
      <label class="campo">Mi frase favorita<textarea data-c="frase" placeholder="La frase que más te marcó..."></textarea></label>
      <div class="campo">Mi calificación<div id="bStars" class="bb-estrellas"></div></div>
      <div class="bb-lab">Tamaño en el estante</div>
      <div class="bb-zona">
        <div class="bb-ctrl">
          <label class="bb-rng"><span>Alto</span><input type="range" id="bAlto" min="85" max="130" step="5"><output id="bAltoV"></output></label>
          <label class="bb-rng"><span>Grosor</span><input type="range" id="bGros" min="75" max="135" step="5"><output id="bGrosV"></output></label>
        </div>
        <div class="bb-vista" id="bVista" title="Así se verá en el estante"></div>
      </div>
      <button id="bDel" class="btn-borrar" style="margin-top:16px">Borrar libro</button>`, 'bb-modal');

    const libro = () => libros.find(l => l.id === abierto);
    const guardarLibros = () => guardar('libros', libros);

    function limpiarMarcasDrag() {
      document.querySelectorAll('.bb-comp.drag-over').forEach(el => el.classList.remove('drag-over'));
      document.querySelectorAll('.bb-lomo.drop-before, .bb-lomo.drop-after').forEach(el => {
        el.classList.remove('drop-before', 'drop-after');
      });
    }

    function reordenarLibro(sourceId, targetId, placeAfter = false, targetCompIndex = null) {
      const fromIdx = libros.findIndex(l => l.id === sourceId);
      if (fromIdx === -1) return;
      const [moved] = libros.splice(fromIdx, 1);

      if (targetId != null && targetId !== sourceId) {
        const toIdx = libros.findIndex(l => l.id === targetId);
        if (toIdx !== -1) {
          libros.splice(placeAfter ? toIdx + 1 : toIdx, 0, moved);
          guardarLibros();
          return;
        }
      }

      if (targetCompIndex != null) {
        const comps = [...$('mueble').querySelectorAll('.bb-comp')];
        const comp = comps[targetCompIndex];
        if (comp) {
          const idsEnComp = [...comp.querySelectorAll('.bb-lomo')]
            .map(el => Number(el.dataset.id))
            .filter(id => id !== sourceId);
          if (idsEnComp.length) {
            const lastId = idsEnComp[idsEnComp.length - 1];
            const idx = libros.findIndex(l => l.id === lastId);
            if (idx !== -1) {
              libros.splice(idx + 1, 0, moved);
              guardarLibros();
              return;
            }
          }
        }
      }

      libros.push(moved);
      guardarLibros();
    }

    function iniciarArrastrePointer(e, l, origenBtn) {
      if (e.button !== undefined && e.button !== 0) return;

      const rect = origenBtn.getBoundingClientRect();
      dragState = {
        pointerId: e.pointerId,
        id: l.id,
        origenBtn,
        startX: e.clientX,
        startY: e.clientY,
        rect,
        active: false,
        ghost: null,
        targetId: null,
        placeAfter: false,
        targetCompIndex: null
      };

      origenBtn.setPointerCapture?.(e.pointerId);
    }

    function actualizarArrastrePointer(e) {
      if (!dragState || dragState.pointerId !== e.pointerId) return;

      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;

      if (!dragState.active && Math.hypot(dx, dy) < 8) return;

      if (!dragState.active) {
        dragState.active = true;
        dragState.origenBtn.classList.add('dragging');

        const ghost = dragState.origenBtn.cloneNode(true);
        ghost.classList.remove('dragging');
        ghost.classList.add('bb-drag-ghost');
        ghost.style.width = dragState.rect.width + 'px';
        ghost.style.height = dragState.rect.height + 'px';
        document.body.append(ghost);
        dragState.ghost = ghost;
      }

      dragState.ghost.style.left = e.clientX + 'px';
      dragState.ghost.style.top = e.clientY + 'px';

      limpiarMarcasDrag();
      dragState.targetId = null;
      dragState.placeAfter = false;
      dragState.targetCompIndex = null;

      dragState.ghost.style.display = 'none';
      const bajo = document.elementFromPoint(e.clientX, e.clientY);
      dragState.ghost.style.display = '';

      const lomoDestino = bajo?.closest('.bb-lomo');
      const compDestino = bajo?.closest('.bb-comp');

      if (lomoDestino && Number(lomoDestino.dataset.id) !== dragState.id) {
        const r = lomoDestino.getBoundingClientRect();
        const after = e.clientX > r.left + r.width / 2;
        lomoDestino.classList.add(after ? 'drop-after' : 'drop-before');
        dragState.targetId = Number(lomoDestino.dataset.id);
        dragState.placeAfter = after;
        compDestino?.classList.add('drag-over');
      } else if (compDestino) {
        compDestino.classList.add('drag-over');
        const comps = [...$('mueble').querySelectorAll('.bb-comp')];
        dragState.targetCompIndex = comps.indexOf(compDestino);
      }
    }

    function finalizarArrastrePointer(e) {
      if (!dragState || dragState.pointerId !== e.pointerId) return;

      const state = dragState;
      dragState = null;

      state.ghost?.remove();
      state.origenBtn.classList.remove('dragging');
      limpiarMarcasDrag();

      if (!state.active) {
        abrir(state.id);
        return;
      }

      if (orden) return; // con un orden automático no se reacomoda a mano
      reordenarLibro(state.id, state.targetId, state.placeAfter, state.targetCompIndex);
      pintar();
    }

    function lomo(l) {
      const [bg, fg] = PAL[l.color % PAL.length];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bb-lomo';
      b.dataset.id = l.id;
      b.dataset.v = l.v ?? l.id % 3;
      b.style.backgroundColor = bg;
      b.style.color = fg;
      b.setAttribute('aria-label', (l.titulo || 'Sin título') + (l.autor ? ' — ' + l.autor : ''));
      if (l.modo === 'imagen' && l.lomoImg) {
        b.classList.add('img');
        b.style.backgroundImage = `url("${l.lomoImg}")`;
      }
      const t = document.createElement('div');
      t.className = 'bb-txt';
      const a = document.createElement('span');
      a.className = 'bb-t';
      a.textContent = l.titulo || 'Sin título';
      t.append(a);
      if (l.autor) {
        const x = document.createElement('span');
        x.className = 'bb-a';
        x.textContent = l.autor;
        t.append(x);
      }
      b.append(t);
      if (l.estado === 'leyendo' || l.fav) {
        const m = document.createElement('i');
        m.className = l.estado === 'leyendo' ? 'bb-cinta' : 'bb-cor';
        b.append(m);
      }
      b.addEventListener('mouseenter', () => verFicha(l, b));
      b.addEventListener('mouseleave', () => { $('bibFicha').hidden = true; });

      b.addEventListener('pointerdown', ev => iniciarArrastrePointer(ev, l, b));
      b.addEventListener('pointermove', actualizarArrastrePointer);
      b.addEventListener('pointerup', finalizarArrastrePointer);
      b.addEventListener('pointercancel', finalizarArrastrePointer);

      return b;
    }

    function ajustar(b, l) {
      const base = (l.alto || 155) * (deco.escala || 100) / 100 * (l.escala || 100) / 100;
      const ancho = Math.round((l.ancho || 26) * (l.grosor || 100) / 100);
      if (b.classList.contains('img')) {
        b.style.height = Math.min(192, Math.max(115, Math.round(base))) + 'px';
        b.style.width = Math.max(22, Math.min(54, ancho)) + 'px';
        return;
      }
      const txt = b.firstChild, n = (l.titulo || 'Sin título').length;
      const fs = n > 42 ? 9.5 : n > 24 ? 10.5 : 11.5;
      const minimo = Math.min(186, Math.ceil(n / 2.2) * fs * 0.6 + 52);
      const h = Math.min(192, Math.round(Math.max(base, minimo)));
      b.style.height = h + 'px';
      txt.firstChild.style.fontSize = fs + 'px';
      txt.style.height = (h - 36) + 'px';
      b.style.width = Math.max(22, Math.min(56, Math.max(ancho, Math.ceil(txt.offsetWidth) + 10))) + 'px';
    }

    function arte() {
      const w = document.createElement('div');
      w.className = 'bb-arte';
      const p = document.createElement('button');
      p.type = 'button';
      p.className = 'bb-poster';
      p.title = 'Toca para poner tu póster';
      if (deco.poster) p.style.backgroundImage = `url("${deco.poster}")`;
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

    // Tarjeta que aparece al pasar el cursor sobre un libro
    function verFicha(l, b) {
      if (dragState || b.closest('.bb-vista')) return;
      const F = $('bibFicha');
      F.innerHTML = '';
      if (l.foto) F.append(Object.assign(new Image(), { src: l.foto, alt: '' }));
      const add = (tag, txt) => { if (txt) F.append(Object.assign(document.createElement(tag), { textContent: txt })); };
      add('b', l.titulo || 'Sin título');
      add('span', l.autor);
      add('span', '★'.repeat(l.estrellas || 0));
      add('small', [ESTADOS[l.estado], avance(l) && `${avance(l)}%`].filter(Boolean).join(' · '));
      F.hidden = false;
      const r = b.getBoundingClientRect();
      F.style.left = Math.max(8, Math.min(innerWidth - F.offsetWidth - 8, r.left + r.width / 2 - F.offsetWidth / 2)) + 'px';
      F.style.top = Math.max(8, r.top - F.offsetHeight - 14) + 'px';
    }

    function pintarLeyendo() {
      const C = $('bibLeyendo');
      C.innerHTML = '';
      libros.filter(l => l.estado === 'leyendo').forEach(l => {
        const b = document.createElement('button');
        b.type = 'button';
        b.innerHTML = '<span class="bb-mini"></span><span class="bb-info"><small>Leyendo ahora</small><b></b><progress max="100"></progress><small></small></span>';
        if (l.foto) b.firstChild.style.backgroundImage = `url("${l.foto}")`;
        b.querySelector('b').textContent = l.titulo || 'Sin título';
        b.querySelector('progress').value = avance(l);
        b.querySelector('small:last-child').textContent = avance(l) ? `${avance(l)}% · página ${l.pagina} de ${l.paginas}` : 'Anota tus páginas para ver el avance';
        b.onclick = () => abrir(l.id);
        C.append(b);
      });
    }

    function librosFiltrados() {
      const q = filtro.trim().toLowerCase();
      const lista = libros.filter(l =>
        (!estadoF || (estadoF === 'fav' ? l.fav : l.estado === estadoF)) &&
        (!q || [l.titulo, l.autor, l.genero].some(x => (x || '').toLowerCase().includes(q)))
      );
      if (orden === 'estrellas') lista.sort((a, b) => (b.estrellas || 0) - (a.estrellas || 0));
      else if (orden) lista.sort((a, b) => (a[orden] || '').localeCompare(b[orden] || '', 'es'));
      return lista;
    }

    function pintar() {
      const M = $('mueble');
      M.innerHTML = '';
      const comps = [];
      const fila = () => {
        const f = document.createElement('div');
        f.className = 'bb-fila';
        for (let c = 0; c < 3; c++) {
          const k = document.createElement('div');
          k.className = 'bb-comp';
          f.append(k);
          comps.push(k);
        }
        M.append(f);
      };
      for (let i = 0; i < 4; i++) fila();

      const poster = arte();
      comps[2].append(poster);
      comps[2]._der = poster;
      comps[2]._deco = true;
      const pl = document.createElement('div');
      pl.innerHTML = PLANTA;
      comps[3].append(pl.firstElementChild);
      comps[3]._deco = true;

      const lista = librosFiltrados();
      let ci = 0;
      lista.forEach(l => {
        for (;;) {
          if (ci >= comps.length) fila();
          const k = comps[ci], b = lomo(l);
          k._der ? k.insertBefore(b, k._der) : k.append(b);
          ajustar(b, l);
          const fin = k.lastElementChild;
          const cabe = fin.offsetLeft + fin.offsetWidth <= k.clientWidth - 12;
          const solo = k.querySelectorAll('.bb-lomo').length === 1 && !k._deco;
          if (cabe || solo) break;
          b.remove();
          ci++;
        }
      });

      const leidos = libros.filter(l => l.estado === 'leido').length;
      const notas = libros.filter(l => l.estrellas);
      const media = notas.length ? (notas.reduce((t, l) => t + l.estrellas, 0) / notas.length).toFixed(1) : '—';
      $('bibN').innerHTML = [[libros.length, 'libros'], [leidos, 'leídos'], [media, '★ promedio']]
        .map(([n, t]) => `<span class="bb-dato"><b>${n}</b> ${t}</span>`).join('') +
        (filtro.trim() || estadoF ? `<span class="bb-dato">${lista.length} a la vista</span>` : '');
      $('bibFicha').hidden = true;
      pintarLeyendo();
    }

    $('bibEstados').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      estadoF = b.dataset.e;
      [...$('bibEstados').children].forEach(x => x.classList.toggle('on', x === b));
      pintar();
    };
    $('bibOrden').onchange = e => { orden = e.target.value; pintar(); };
    $('bibAzar').onclick = () => {
      const pend = libros.filter(l => l.estado === 'porleer');
      if (!pend.length) return alert('Marca algunos libros como "Por leer" y elijo uno por ti.');
      abrir(pend[Math.floor(Math.random() * pend.length)].id);
    };
    const pintarFav = () => {
      $('bFav').textContent = libro().fav ? '♥ Es favorito' : '♡ Favorito';
      $('bFav').classList.toggle('on', !!libro().fav);
    };
    $('bFav').onclick = () => { libro().fav = !libro().fav; guardarLibros(); pintarFav(); actualizarVista(); pintar(); };

    alMostrar.biblioteca = pintar;
    window.addEventListener('resize', () => { if ($('biblioteca').classList.contains('activa')) pintar(); });

    $('bibBusq').oninput = e => {
      filtro = e.target.value;
      pintar();
    };

    const vista = $('bVista');
    function actualizarVista() {
      vista.innerHTML = '';
      const l = libro();
      if (!l) return;
      const b = lomo(l);
      b.style.pointerEvents = 'none';
      vista.append(b);
      ajustar(b, l);
    }

    function estrellas() {
      const cont = $('bStars');
      cont.innerHTML = '';
      for (let i = 1; i <= 5; i++) {
        const s = document.createElement('button');
        s.type = 'button';
        s.className = 'bb-estrella' + (i <= libro().estrellas ? ' llena' : '');
        s.innerHTML = ICONOS.estrella;
        s.onclick = () => { libro().estrellas = libro().estrellas === i ? 0 : i; guardarLibros(); estrellas(); };
        cont.append(s);
      }
    }
    function verFoto(url) {
      if (url) $('bImg').src = url; else $('bImg').removeAttribute('src');
      $('bImg').style.display = url ? 'block' : 'none';
      $('bImgT').style.display = url ? 'none' : 'block';
    }

    const rAlto = $('bAlto'), rGros = $('bGros');
    rAlto.oninput = () => {
      $('bAltoV').textContent = rAlto.value + '%';
      libro().escala = Number(rAlto.value);
      guardarLibros();
      actualizarVista();
      pintar();
    };
    rGros.oninput = () => {
      $('bGrosV').textContent = rGros.value + '%';
      libro().grosor = Number(rGros.value);
      guardarLibros();
      actualizarVista();
      pintar();
    };

    const campos = V.el.querySelectorAll('[data-c]');
    function abrir(id) {
      abierto = id;
      campos.forEach(c => c.value = libro()[c.dataset.c] || '');
      verFoto(libro().foto);
      estrellas();
      pintarFav();
      rAlto.value = libro().escala || 100;
      rGros.value = libro().grosor || 100;
      $('bAltoV').textContent = rAlto.value + '%';
      $('bGrosV').textContent = rGros.value + '%';
      V.abrir();
      actualizarVista();
    }
    campos.forEach(c => c.oninput = () => { libro()[c.dataset.c] = c.value; guardarLibros(); actualizarVista(); pintar(); });

    $('bibNuevo').onclick = () => {
      libros.push({
        id: Date.now(), titulo: '', autor: '', genero: '', frase: '', estrellas: 0, foto: '',
        color: Math.floor(Math.random() * PAL.length), v: Math.floor(Math.random() * 3),
        alto: 145 + Math.floor(Math.random() * 35), ancho: 24 + Math.floor(Math.random() * 8)
      });
      guardarLibros();
      abrir(libros[libros.length - 1].id);
    };
    $('bFile').onchange = e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (f) leerImagen(f, 400, 0.8, url => {
        libro().foto = url;
        guardarLibros();
        verFoto(url);
      });
    };
    $('bDel').onclick = () => {
      if (!confirm('¿Seguro que quieres borrar este libro?')) return;
      libros = libros.filter(l => l.id !== abierto);
      guardarLibros();
      V.cerrar();
    };
    V.alCerrar = () => { abierto = null; pintar(); };
    pintar();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();