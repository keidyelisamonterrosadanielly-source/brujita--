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
    const CAM_IC = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;

    let libros = leer('libros', []), deco = leer('deco', {}), abierto = null, filtro = '';
    let streamCam = null;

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
.bb-tam{display:flex;align-items:center;gap:6px;font-size:11px;opacity:.7}
.bb-tam input{width:90px;accent-color:var(--turquesa)}

/* Mueble */
.bb-mueble{flex:1;min-height:640px;display:flex;flex-direction:column;background:#2a180d;border:14px solid #8a5a35;border-radius:6px;box-shadow:inset 0 0 40px rgba(0,0,0,.6),0 8px 22px rgba(0,0,0,.3)}
.bb-fila{flex:1;min-height:200px;display:flex;border-bottom:14px solid #a9784a}
.bb-comp{position:relative;flex:1;min-width:0;display:flex;align-items:flex-end;gap:1px;padding:0 10px;border-right:12px solid #8a5a35}
.bb-comp:last-child{border-right:none}
.bb-comp>*{flex-shrink:0}

/* Lomos estilizados y firmes */
.bb-lomo{position:relative;display:flex;align-items:center;justify-content:center;padding:18px 0;border:none;border-radius:1px;-webkit-appearance:none;appearance:none;overflow:hidden;cursor:pointer;transition:transform .15s;box-shadow:inset 2px 0 0 rgba(255,255,255,.16),inset -3px 0 0 rgba(0,0,0,.3),0 0 0 1px rgba(0,0,0,.4)}
.bb-lomo:hover{transform:translateY(-8px)}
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
.bb-lab{margin:4px 0 8px;font-size:12px;font-weight:bold;letter-spacing:.5px;text-transform:uppercase;color:var(--turquesa)}
.bb-zona{display:flex;gap:18px;align-items:flex-start}
.bb-ctrl{flex:1;min-width:0}
.bb-vista{flex-shrink:0;width:110px;height:220px;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:center;background:#2a180d;border:8px solid #8a5a35;border-bottom:14px solid #a9784a;border-radius:4px;overflow:hidden}
.bb-modo{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.bb-modo button,.bb-scan-btn{display:inline-flex;align-items:center;gap:5px;padding:6px 13px;border:1px solid var(--celeste);border-radius:14px;background:#fff;color:#111;font-size:12px;cursor:pointer}
.bb-modo button.on{background:var(--celeste);font-weight:bold}
.bb-scan-row{display:none;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center}
.bb-scan-row.ver{display:flex}
.bb-sub-link{font-size:12px;color:var(--turquesa);text-decoration:underline;cursor:pointer}
.bb-rng{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:12px;color:#111}
.bb-rng span{width:54px}
.bb-rng input{flex:1;width:auto;margin:0;padding:0;border:none;accent-color:var(--turquesa)}
.bb-rng output{min-width:42px;opacity:.7}

/* Escáner de lomo con guía vertical */
.bb-cam-box{display:none;margin-top:10px;background:#141414;border-radius:12px;padding:10px;color:#fff}
.bb-cam-box.ver{display:block}
.bb-cam-stage{position:relative;width:100%;height:250px;background:#000;border-radius:8px;overflow:hidden;display:flex;align-items:center;justify-content:center}
.bb-cam-stage video{width:100%;height:100%;object-fit:cover}
.bb-guia{position:absolute;top:14px;bottom:14px;left:50%;transform:translateX(-50%);width:64px;border:2px solid #f7e9bd;border-radius:4px;box-shadow:0 0 0 999px rgba(0,0,0,.52);pointer-events:none}
.bb-guia::after{content:"Lomo";position:absolute;top:-20px;left:50%;transform:translateX(-50%);font-size:10px;letter-spacing:.6px;text-transform:uppercase;color:#f7e9bd;white-space:nowrap}
.bb-cam-acc{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px}
.bb-shutter{padding:7px 16px;border:none;border-radius:16px;background:var(--turquesa);color:#fff;font-weight:bold;font-size:12px;cursor:pointer}
.bb-cam-cancel{padding:6px 12px;border:1px solid rgba(255,255,255,.3);border-radius:14px;background:transparent;color:#eee;font-size:12px;cursor:pointer}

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
          <label class="bb-tam" title="Tamaño de todos los lomos">Lomos <input type="range" id="bibEsc" min="80" max="125" step="5"></label>
          <button id="bibNuevo" class="btn-principal">+ Agregar libro</button>
        </div>
      </div>
      <div id="mueble" class="bb-mueble"></div>
      <input type="file" id="dFile" accept="image/*" hidden>`;
    $('bibEsc').value = deco.escala || 100;

    const V = ventana(`${cabModal('Mi libro')}
      <div class="bb-form">
        <label class="bb-foto"><img id="bImg"><span id="bImgT">${ICONOS.camara}<br>Foto del libro</span><input type="file" id="bFile" accept="image/*" hidden></label>
        <div class="bb-datos">
          <label class="campo">Título<input data-c="titulo"></label>
          <label class="campo">Autor(a)<input data-c="autor"></label>
          <label class="campo">Género<input data-c="genero"></label>
        </div>
      </div>
      <label class="campo">Mi frase favorita<textarea data-c="frase" placeholder="La frase que más te marcó..."></textarea></label>
      <div class="campo">Mi calificación<div id="bStars" class="bb-estrellas"></div></div>
      <div class="bb-lab">Lomo en el estante</div>
      <div class="bb-zona">
        <div class="bb-ctrl">
          <div class="bb-modo" id="bModo">
            <button type="button" data-m="color">Color</button>
            <button type="button" data-m="imagen">Mi imagen</button>
          </div>
          <div id="bScanRow" class="bb-scan-row">
            <button type="button" id="bAbrirCam" class="bb-scan-btn">${CAM_IC} Escanear lomo</button>
            <label class="bb-sub-link"><span id="bLomoT">Subir archivo</span><input type="file" id="bLomoFile" accept="image/*" style="display:none"></label>
          </div>
          <div id="bCamBox" class="bb-cam-box">
            <div class="bb-cam-stage" id="bCamStage">
              <video id="bVideo" autoplay playsinline muted></video>
              <div class="bb-guia"></div>
            </div>
            <div class="bb-cam-acc">
              <button type="button" id="bCerrarCam" class="bb-cam-cancel">Cerrar</button>
              <button type="button" id="bCapturar" class="bb-shutter">Capturar lomo</button>
            </div>
          </div>
          <label class="bb-rng"><span>Alto</span><input type="range" id="bAlto" min="85" max="130" step="5"><output id="bAltoV"></output></label>
          <label class="bb-rng"><span>Grosor</span><input type="range" id="bGros" min="75" max="135" step="5"><output id="bGrosV"></output></label>
        </div>
        <div class="bb-vista" id="bVista" title="Así se verá en el estante"></div>
      </div>
      <button id="bDel" class="btn-borrar" style="margin-top:16px">Borrar libro</button>`, 'bb-modal');

    const libro = () => libros.find(l => l.id === abierto);
    const guardarLibros = () => guardar('libros', libros);

    function detenerCamara() {
      if (streamCam) {
        streamCam.getTracks().forEach(t => t.stop());
        streamCam = null;
      }
      $('bCamBox').classList.remove('ver');
    }

    function aplicarLomoAuto(dataUrl) {
      const l = libro();
      if (!l || !dataUrl) return;
      l.lomoImg = dataUrl;
      l.modo = 'imagen';
      guardarLibros();
      detenerCamara();
      verModo();
      actualizarVista();
      pintar();
    }

    function recortarFranjaCentral(fuenteEl, srcW, srcH, ratioGuiaW = 64 / 222, ratioGuiaH = 0.88) {
      const cropH = Math.round(srcH * ratioGuiaH);
      const cropW = Math.min(srcW, Math.max(24, Math.round(cropH * ratioGuiaW)));
      const sx = Math.max(0, Math.round((srcW - cropW) / 2));
      const sy = Math.max(0, Math.round((srcH - cropH) / 2));
      const canvas = document.createElement('canvas');
      canvas.width = 120;
      canvas.height = 420;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(fuenteEl, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', 0.88);
    }

    $('bAbrirCam').onclick = async () => {
      const camBox = $('bCamBox');
      if (camBox.classList.contains('ver')) {
        detenerCamara();
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        $('bLomoFile').click();
        return;
      }
      try {
        streamCam = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false
        });
        const vid = $('bVideo');
        vid.srcObject = streamCam;
        camBox.classList.add('ver');
      } catch {
        $('bLomoFile').click();
      }
    };

    $('bCerrarCam').onclick = detenerCamara;

    $('bCapturar').onclick = () => {
      const vid = $('bVideo');
      if (!vid.videoWidth || !vid.videoHeight) return;
      const recortada = recortarFranjaCentral(vid, vid.videoWidth, vid.videoHeight, 64 / 222, 0.88);
      aplicarLomoAuto(recortada);
    };

    function lomo(l) {
      const [bg, fg] = PAL[l.color % PAL.length];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bb-lomo';
      b.dataset.v = l.v ?? l.id % 3;
      b.style.backgroundColor = bg;
      b.style.color = fg;
      b.title = (l.titulo || 'Sin título') + (l.autor ? ' — ' + l.autor : '');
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
      b.onclick = () => abrir(l.id);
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

    function librosFiltrados() {
      const q = filtro.trim().toLowerCase();
      if (!q) return libros;
      return libros.filter(l =>
        (l.titulo || '').toLowerCase().includes(q) ||
        (l.autor || '').toLowerCase().includes(q) ||
        (l.genero || '').toLowerCase().includes(q)
      );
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

      const total = libros.length;
      const mostrados = lista.length;
      if (!total) {
        $('bibN').textContent = 'Tu estante está vacío. Agrega tu primer libro.';
      } else if (filtro.trim()) {
        $('bibN').textContent = mostrados === 1 ? '1 resultado' : `${mostrados} resultados`;
      } else {
        $('bibN').textContent = total === 1 ? '1 libro' : `${total} libros`;
      }
    }

    alMostrar.biblioteca = pintar;
    window.addEventListener('resize', () => { if ($('biblioteca').classList.contains('activa')) pintar(); });

    $('bibBusq').oninput = e => {
      filtro = e.target.value;
      pintar();
    };
    $('bibEsc').oninput = e => {
      deco.escala = Number(e.target.value);
      guardar('deco', deco);
      pintar();
    };

    const vista = $('bVista');
    function actualizarVista() {
      vista.innerHTML = '';
      const l = libro();
      if (!l) return;
      const b = lomo(l);
      b.onclick = null;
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

    const modos = V.el.querySelectorAll('#bModo button');
    function verModo() {
      const l = libro();
      const m = l.modo === 'imagen' ? 'imagen' : 'color';
      modos.forEach(b => b.classList.toggle('on', b.dataset.m === m));
      $('bScanRow').classList.toggle('ver', m === 'imagen');
      $('bLomoT').textContent = l.lomoImg ? 'Cambiar archivo' : 'Subir archivo';
      if (m !== 'imagen') detenerCamara();
    }
    modos.forEach(b => b.onclick = () => {
      const m = b.dataset.m;
      libro().modo = m;
      guardarLibros();
      verModo();
      actualizarVista();
      pintar();
    });
    $('bLomoFile').onchange = e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      leerImagen(f, 900, 0.9, url => {
        const img = new Image();
        img.onload = () => {
          const recortada = recortarFranjaCentral(img, img.naturalWidth, img.naturalHeight, 64 / 222, 0.88);
          aplicarLomoAuto(recortada);
        };
        img.src = url;
      });
    };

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
      detenerCamara();
      campos.forEach(c => c.value = libro()[c.dataset.c] || '');
      verFoto(libro().foto);
      estrellas();
      verModo();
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
    V.alCerrar = () => { abierto = null; detenerCamara(); pintar(); };
    pintar();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();