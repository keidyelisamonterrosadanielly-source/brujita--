(() => {
  const dos = n => String(n).padStart(2, '0');
  const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const ROT = [-3, 2, -2, 3, 2, -3, 3, -2, -3, 2, -2, 3];
  const PAPELES = ['#8ec9e8', '#a6d96a', '#f7e08a', '#f5b5c8', '#d9d2f5', '#ffffff', '#9fe0d0', '#ffd3a8'];
  const hoy = new Date();
  const hoyISO = `${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;
  const anioBase = Math.max(2027, hoy.getFullYear());

  document.querySelectorAll('#peWrap, .pe-wrap').forEach(el => el.remove());

  let tarro = leer('tarrito', {});
  if (!tarro || typeof tarro !== 'object' || Array.isArray(tarro)) tarro = {};
  let extras = leer('perfilAnios', []);
  if (!Array.isArray(extras)) extras = [];

  const listaAnios = () => {
    const s = new Set([anioBase, ...extras.map(Number), ...Object.keys(tarro).map(Number)]);
    Object.keys(nube.cache || {}).forEach(k => { const m = k.match(/^fotoMes_(\d{4})_/); if (m) s.add(Number(m[1])); });
    return [...s].filter(a => a > 1999 && a < 2200).sort((a, b) => a - b);
  };
  const anioInicial = () => listaAnios().includes(hoy.getFullYear()) ? hoy.getFullYear() : listaAnios()[0];
  let aT = anioInicial(), aF = anioInicial();
  const opciones = a => listaAnios().map(x => `<option value="${x}"${x === a ? ' selected' : ''}>${x}</option>`).join('');
  const masAnio = () => {
    const n = Math.max(...listaAnios()) + 1;
    if (!extras.includes(n)) extras.push(n);
    guardar('perfilAnios', extras);
    return n;
  };

  // ---------- Estilos ----------
  const st = document.createElement('style');
  st.textContent = `
.pf-grid{display:grid;grid-template-columns:255px minmax(0,1fr);gap:22px;align-items:start;margin-bottom:20px}
.pf-izq{display:flex;flex-direction:column;align-items:center;gap:16px;margin-top:-70px;position:relative;z-index:1}
.pf-izq .foto{width:148px;height:148px;margin:0}
.pf-izq .tarjeta{width:100%;box-sizing:border-box}
.pf-der{display:flex;flex-direction:column;gap:16px;min-width:0;padding-top:18px}
.pf-der .datos{padding-top:0;margin:0}
.pf-der .tarjeta{margin:0}
.pf-full{grid-column:1 / -1;width:100%;box-sizing:border-box;margin:0}
.pf-card-t{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.pf-card-t h2{margin:0;font-size:17px}
.pf-anio{display:flex;align-items:center;gap:8px}
.pf-anio select{padding:4px 6px;border:1px solid var(--celeste);border-radius:8px;background:#fff;color:#111;font-size:12px}
.pf-anio button,.pf-link{border:none;background:none;color:var(--turquesa);font-size:12px;cursor:pointer;padding:2px}
.pf-anio button:hover,.pf-link:hover{text-decoration:underline}

/* Tarrito amplio ocupando el recuadro amarillo */
.pf-jar{display:flex;flex-direction:column;min-height:470px;justify-content:space-between}
.pf-vidrio{flex:1;display:flex;align-items:center;justify-content:center;padding:8px 0 14px}
.pf-vidrio svg{width:100%;max-width:190px;height:auto}
.pf-add{display:flex;gap:6px}
.pf-add input{flex:1;min-width:0;padding:8px 10px;border:1px solid var(--celeste);border-radius:8px;font:12.5px inherit;background:#fff;color:#111}
.pf-add button,.pf-abrir{padding:8px 12px;border:none;border-radius:8px;background:var(--turquesa);color:#fff;font-size:12px;cursor:pointer}
.pf-estado{margin-top:10px;text-align:center;font-size:12px;opacity:.75;line-height:1.5}
.pf-abrir{width:100%;padding:9px}

.pf-modal{width:min(560px,94vw)}
.pf-papeles{display:flex;flex-direction:column;gap:10px;margin-top:14px}
.pf-papel{position:relative;padding:14px 40px 14px 16px;border-radius:4px;box-shadow:0 2px 6px rgba(0,0,0,.15);color:#222}
.pf-papel small{display:block;font-size:11px;opacity:.6;margin-bottom:4px}
.pf-papel p{margin:0;font-size:15px;line-height:1.5;overflow-wrap:anywhere}
.pf-papel-del{position:absolute;top:10px;right:10px;width:24px;height:24px;border:none;border-radius:50%;background:rgba(0,0,0,.14);color:#222;font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center}
.pf-papel-del:hover{background:rgba(0,0,0,.3);color:#fff}

.pf-fila{position:relative;margin-bottom:14px}
.pf-cuerda{position:absolute;left:0;top:0;width:100%;height:30px;pointer-events:none}
.pf-pols{display:grid;grid-template-columns:repeat(4,1fr);position:relative}
.pf-pol{position:relative;justify-self:center;width:88%;max-width:140px;box-sizing:border-box;padding:8px 8px 6px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.2);transform-origin:50% 0;text-align:center;cursor:pointer;transition:transform .2s}
.pf-pol:hover{transform:rotate(0deg) scale(1.05)!important;z-index:2}
.pf-pinza{position:absolute;top:-9px;left:50%;width:9px;height:18px;margin-left:-4.5px;background:#b9824f;border-radius:2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}
.pf-img{aspect-ratio:1;background:#eef2f4 center/cover;display:flex;align-items:center;justify-content:center;color:#9aa5ab}
.pf-img .ic{width:22px;height:22px}
.pf-mes{display:block;margin-top:6px;font:13px 'Pacifico',cursive;color:#333}
.pf-x{position:absolute;top:2px;right:2px;width:20px;height:20px;padding:0;border:none;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:3}
.pf-x .ic{width:12px;height:12px;stroke-width:2.4}
@media(max-width:800px){
  .pf-grid{grid-template-columns:1fr}
  .pf-izq{display:contents}
  .pf-izq .foto{justify-self:center;margin-top:-60px}
  .pf-der{order:1}
  .pf-izq .pf-jar{order:2;min-height:360px}
  .pf-full{order:3}
}`;
  document.head.append(st);

  // ---------- Reacomodo ----------
  const sec = $('perfil'), cab = sec && sec.querySelector('.cabecera');
  if (!cab) return;
  const foto = cab.querySelector('.foto'), datos = cab.querySelector('.datos'), metas = sec.querySelector('.tarjeta');
  const izq = document.createElement('div'), der = document.createElement('div'), grid = document.createElement('div');
  izq.className = 'pf-izq'; der.className = 'pf-der'; grid.className = 'pf-grid';

  // ---------- Tarrito del año ----------
  const jar = document.createElement('div');
  jar.className = 'tarjeta pf-jar';
  jar.innerHTML = `<div class="pf-card-t"><h2 class="pf-t-anio">2027</h2><div class="pf-anio"><select></select><button type="button" title="Agregar el año siguiente">+ Año</button></div></div>
    <div class="pf-vidrio"></div>
    <div class="pf-add"><input maxlength="300" placeholder="Una frase para tu tarrito..."><button type="button">Guardar</button></div>
    <div class="pf-estado"></div>`;
  const jSel = jar.querySelector('select'), jIn = jar.querySelector('.pf-add input');

  function svgTarro(lista) {
    let tiras = '';
    for (let i = 0; i < Math.min(lista.length, 30); i++) {
      const r = Math.floor(i / 6), c = i % 6, h = 11 + (i * 7) % 5;
      tiras += `<rect x="${(25 + c * 8.3).toFixed(1)}" y="${(108 - (r + 1) * 12 - (h - 11)).toFixed(1)}" width="7.4" height="${h}" rx="1" fill="${PAPELES[lista[i].c % PAPELES.length]}" stroke="rgba(0,0,0,.2)" stroke-width=".5"/>`;
    }
    return `<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg">${tiras}
      <path d="M24 44Q18 48 18 58V104Q18 112 26 112H74Q82 112 82 104V58Q82 48 76 44Z" fill="rgba(255,255,255,.3)" stroke="#7b8a93" stroke-width="2"/>
      <rect x="27" y="36" width="46" height="8" rx="2" fill="none" stroke="#7b8a93" stroke-width="2"/>
      <path d="M30 36Q30 22 50 22Q70 22 70 36Z" fill="rgba(255,255,255,.3)" stroke="#7b8a93" stroke-width="2"/>
      <circle cx="50" cy="19" r="4" fill="none" stroke="#7b8a93" stroke-width="2"/>
      <path d="M27 40H73" stroke="#b9824f" stroke-width="2"/>
      <rect x="70" y="42" width="11" height="15" rx="2" fill="#e0b27a" stroke="#b9824f" stroke-width="1" transform="rotate(12 75 49)"/></svg>`;
  }
  const puedeAbrir = a => hoyISO >= `${a}-12-31`;

  function pintarTarro() {
    const lista = tarro[aT] || [], n = lista.length;
    jar.querySelector('.pf-t-anio').textContent = String(aT);
    jSel.innerHTML = opciones(aT);
    jar.querySelector('.pf-vidrio').innerHTML = svgTarro(lista);
    const E = jar.querySelector('.pf-estado');
    E.innerHTML = '';
    if (puedeAbrir(aT)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pf-abrir';
      b.textContent = 'Abrir tarrito ' + aT;
      b.onclick = () => abrirTarro(aT);
      E.append(b);
    } else {
      E.append('Se abre el 31 de diciembre de ' + aT + '. ');
      if (n) {
        const l = document.createElement('button');
        l.type = 'button';
        l.className = 'pf-link';
        l.textContent = 'Abrir antes';
        l.onclick = () => { if (confirm('Si lo abres ahora se pierde la sorpresa. ¿Seguro?')) abrirTarro(aT); };
        E.append(l);
      }
    }
  }
  function agregarPapel() {
    const t = jIn.value.trim();
    if (!t) return;
    (tarro[aT] = tarro[aT] || []).push({ id: nid(), t, f: hoyISO, c: Math.floor(Math.random() * PAPELES.length) });
    guardar('tarrito', tarro);
    jIn.value = '';
    pintarTarro();
  }
  jar.querySelector('.pf-add button').onclick = agregarPapel;
  jIn.addEventListener('keydown', e => { if (e.key === 'Enter') agregarPapel(); });
  jSel.onchange = () => { aT = Number(jSel.value); pintarTarro(); };
  jar.querySelector('.pf-anio button').onclick = () => { aT = masAnio(); aF = aT; pintarTarro(); pintarGuirnalda(); };

  // ---------- Modal del tarrito con borrar ----------
  const VT = ventana(`${cabModal('Tarrito')}<div class="pf-papeles"></div>`, 'pf-modal');
  let anioAbierto = aT;

  function borrarPapel(anio, id) {
    if (!Array.isArray(tarro[anio])) return;
    tarro[anio] = tarro[anio].filter(p => p.id !== id);
    if (!tarro[anio].length) delete tarro[anio];
    guardar('tarrito', tarro);
    pintarTarro();
    abrirTarro(anio);
  }

  function abrirTarro(a) {
    anioAbierto = a;
    VT.el.querySelector('h2').textContent = 'Tarrito ' + a;
    const L = VT.el.querySelector('.pf-papeles'), lista = tarro[a] || [];
    L.innerHTML = lista.length ? '' : '<div class="vacio-msg">Ese año no guardaste papelitos.</div>';
    lista.forEach((p, idx) => {
      if (!p.id) p.id = nid() + idx;
      const d = document.createElement('div');
      d.className = 'pf-papel';
      d.style.background = PAPELES[p.c % PAPELES.length];
      d.innerHTML = '<small></small><p></p><button type="button" class="pf-papel-del" title="Borrar frase">×</button>';
      d.querySelector('small').textContent = new Date(p.f + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long' });
      d.querySelector('p').textContent = p.t;
      d.querySelector('.pf-papel-del').onclick = () => {
        if (confirm('¿Borrar esta frase del tarrito?')) borrarPapel(anioAbierto, p.id);
      };
      L.append(d);
    });
    VT.abrir();
  }

  // ---------- Guirnalda mensual (título = año activo, alineada hasta el borde izquierdo) ----------
  const gal = document.createElement('div');
  gal.className = 'tarjeta pf-gal pf-full';
  gal.innerHTML = `<div class="pf-card-t"><h2 class="pf-g-anio">2027</h2><div class="pf-anio"><select></select><button type="button" title="Agregar el año siguiente">+ Año</button></div></div>
    <div class="pf-guirs"></div><input type="file" accept="image/*" hidden>`;
  const gSel = gal.querySelector('select'), gFile = gal.querySelector('input[type=file]');
  let mesSel = null;

  function pintarGuirnalda() {
    gal.querySelector('.pf-g-anio').textContent = String(aF);
    gSel.innerHTML = opciones(aF);
    const C = gal.querySelector('.pf-guirs');
    C.innerHTML = '';
    for (let fila = 0; fila < 3; fila++) {
      const row = document.createElement('div');
      row.className = 'pf-fila';
      row.innerHTML = '<svg class="pf-cuerda" viewBox="0 0 400 30" preserveAspectRatio="none"><path d="M0 4Q200 28 400 4" fill="none" stroke="#6b4a2b" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="pf-pols"></div>';
      const pols = row.querySelector('.pf-pols');
      for (let k = 0; k < 4; k++) {
        const m = fila * 4 + k, t = (k + 0.5) / 4;
        const y = (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * 28 + t * t * 4;
        const key = `fotoMes_${aF}_${dos(m + 1)}`, url = leer(key, '');
        const p = document.createElement('div');
        p.className = 'pf-pol';
        p.title = MESES[m] + ' ' + aF;
        p.style.marginTop = (y - 3) + 'px';
        p.style.transform = `rotate(${ROT[m]}deg)`;
        p.innerHTML = `<i class="pf-pinza"></i><div class="pf-img">${url ? '' : ICONOS.camara}</div><span class="pf-mes">${CORTOS[m]}</span>`;
        if (url) {
          p.querySelector('.pf-img').style.backgroundImage = `url(${url})`;
          const x = document.createElement('button');
          x.type = 'button';
          x.className = 'pf-x';
          x.title = 'Quitar foto';
          x.innerHTML = ICONOS.x;
          x.onclick = e => { e.stopPropagation(); if (confirm('¿Quitar la foto de ' + MESES[m] + '?')) { guardar(key, null); pintarGuirnalda(); } };
          p.append(x);
        }
        p.onclick = () => { mesSel = m; gFile.click(); };
        pols.append(p);
      }
      C.append(row);
    }
  }
  gFile.onchange = e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f || mesSel === null) return;
    const m = mesSel;
    leerImagen(f, 600, 0.8, url => { guardar(`fotoMes_${aF}_${dos(m + 1)}`, url); pintarGuirnalda(); });
  };
  gSel.onchange = () => { aF = Number(gSel.value); pintarGuirnalda(); };
  gal.querySelector('.pf-anio button').onclick = () => { aF = masAnio(); aT = aF; pintarTarro(); pintarGuirnalda(); };

  // ---------- Armar distribución ----------
  izq.append(foto, jar);
  der.append(datos, metas);
  grid.append(izq, der, gal);
  cab.replaceWith(grid);
  pintarTarro();
  pintarGuirnalda();
})();