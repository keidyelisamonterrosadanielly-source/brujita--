(() => {
  const dos = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const LLAMA = on => `<svg viewBox="0 0 24 24" class="rc-llama${on ? ' on' : ''}"><path class="ext" d="M12 2.5c.7 3 4.9 5.2 4.9 10.2a4.9 4.9 0 0 1-9.8 0c0-2.3 1-3.8 2.3-4.9.2 1.7 1 2.7 2.1 2.9C11.1 8.3 10.9 5.3 12 2.5z"/><path class="int" d="M12 21.2a2.7 2.7 0 0 1-2.7-2.7c0-1.7 1.5-2.5 2.7-4.2 1.2 1.7 2.7 2.5 2.7 4.2a2.7 2.7 0 0 1-2.7 2.7z"/></svg>`;

  let R = nube.cache.rachas || { nombre: '', dias: {} };
  if (!R.dias) R.dias = {};
  const guardarR = () => nube.set('rachas', R);
  const ini = new Date();
  let mes = ini.getMonth(), anio = ini.getFullYear();

  // ---------- Estilos ----------
  const st = document.createElement('style');
  st.textContent = `
.rc-wrap{max-width:520px;margin:0 auto}
.rc-cab{display:flex;align-items:center;gap:16px;margin-bottom:8px}
.rc-fuego svg{width:76px;height:76px;display:block}
.rc-llama{fill:none;stroke:#9aa0a6;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
.rc-llama.on .ext{fill:#ff9f1c;stroke:#e8590c}
.rc-llama.on .int{fill:#ffd166;stroke:none}
.rc-llama:not(.on) .int{display:none}
.rc-num{display:flex;flex-direction:column}
.rc-num b{font-size:64px;line-height:1;color:#111}
.rc-num span{font-size:13px;opacity:.65}
.rc-mejor{margin-left:auto;font-size:13px;opacity:.65;text-align:right}
.rc-nombre{display:block;width:100%;box-sizing:border-box;margin:6px 0 22px;padding:8px 2px;border:none;border-bottom:2px solid var(--celeste);background:transparent;outline:none;font-size:16px;text-align:center}
.rc-hoy{background:#fff;border-radius:16px;padding:18px 20px;margin-bottom:22px;box-shadow:0 2px 8px rgba(0,0,0,.08);text-align:center}
.rc-hoy h3{margin:0;font-size:18px;color:#111}
.rc-hoy p{margin:4px 0 14px;font-size:13px;opacity:.6;text-transform:capitalize}
.rc-btns{display:flex;gap:14px}
.rc-btns button{flex:1;padding:16px;border:2px solid var(--celeste);border-radius:14px;background:#fff;color:#111;font-size:20px;cursor:pointer;transition:.15s}
.rc-btns button:hover{border-color:var(--turquesa)}
.rc-btns .on-si{background:var(--verde);border-color:var(--verde);color:#fff}
.rc-btns .on-no{background:var(--rojo);border-color:var(--rojo);color:#fff}
.rc-nav{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.rc-nav b{font-size:16px;color:#111}
.rc-nav button{width:34px;height:34px;border:none;border-radius:50%;background:#fff;color:var(--turquesa);cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,.12)}
.rc-sem,.rc-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;justify-items:center}
.rc-sem span{font-size:11px;opacity:.55;margin-bottom:2px}
.rc-d{width:100%;max-width:44px;aspect-ratio:1;border:none;border-radius:50%;background:#e8eef0;color:#111;font-size:13px;cursor:pointer;padding:0}
.rc-d.si{background:var(--verde);color:#fff}
.rc-d.no{background:var(--rojo);color:#fff}
.rc-d.hoy{outline:2px solid #111;outline-offset:2px}
.rc-d:disabled{opacity:.3;cursor:default}
.rc-ayuda{margin:14px 0 0;text-align:center;font-size:12px;opacity:.55}`;
  document.head.append(st);

  // ---------- Botón del menú (después de Control) y panel ----------
  const btn = document.createElement('button');
  btn.dataset.id = 'rachas';
  btn.innerHTML = `<span class="icono">${svg('<path d="M12 2.5c.7 3 4.9 5.2 4.9 10.2a4.9 4.9 0 0 1-9.8 0c0-2.3 1-3.8 2.3-4.9.2 1.7 1 2.7 2.1 2.9C11.1 8.3 10.9 5.3 12 2.5z"/>')}</span><span class="texto">Rachas</span><span class="punto"></span>`;
  btn.onclick = () => mostrar('rachas');
  const ref = document.querySelector('.menu [data-id="control"]');
  ref ? ref.after(btn) : document.querySelector('.colores').before(btn);

  const sec = document.createElement('section');
  sec.id = 'rachas';
  sec.className = 'seccion';
  document.querySelector('.contenido').append(sec);
  sec.innerHTML = `<div class="rc-wrap">
    <div class="rc-cab"><div id="rcFuego" class="rc-fuego"></div>
      <div class="rc-num"><b id="rcN">0</b><span id="rcSub">días de racha</span></div>
      <div id="rcMejor" class="rc-mejor"></div></div>
    <input id="rcNombre" class="rc-nombre" placeholder="¿Qué hábito quieres mantener?">
    <div class="rc-hoy"><h3>¿Cumpliste hoy?</h3><p id="rcFecha"></p>
      <div class="rc-btns"><button id="rcSi">Sí</button><button id="rcNo">No</button></div></div>
    <div class="rc-nav"><button id="rcPrev" title="Mes anterior">${ICONOS.izq}</button><b id="rcMes"></b><button id="rcNext" title="Mes siguiente">${ICONOS.der}</button></div>
    <div class="rc-sem"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
    <div id="rcGrid" class="rc-grid"></div>
    <p class="rc-ayuda">Toca un día para cambiarlo: sí, no o vacío.</p></div>`;

  // ---------- Cuentas de la racha ----------
  function racha() {
    const t = new Date(), d = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    const h = R.dias[iso(d)];
    if (h === false) return 0;
    if (h !== true) d.setDate(d.getDate() - 1);   // hoy sin marcar: la racha sigue viva
    let n = 0;
    while (R.dias[iso(d)] === true) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function mejor() {
    let m = 0, c = 0, prev = null;
    Object.keys(R.dias).filter(k => R.dias[k] === true).sort().forEach(k => {
      const f = new Date(k + 'T12:00:00');
      c = prev && Math.round((f - prev) / 864e5) === 1 ? c + 1 : 1;
      m = Math.max(m, c);
      prev = f;
    });
    return m;
  }

  // ---------- Pintar ----------
  function pintar() {
    const ahora = new Date(), h = iso(ahora), v = R.dias[h], n = racha();
    $('rcFuego').innerHTML = LLAMA(v === true);
    $('rcN').textContent = n;
    $('rcSub').textContent = v !== true && n > 0 ? 'días · marca hoy para mantenerla' : 'días de racha';
    $('rcMejor').textContent = 'Mejor racha: ' + mejor();
    $('rcNombre').value = R.nombre || '';
    $('rcFecha').textContent = ahora.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
    $('rcSi').className = v === true ? 'on-si' : '';
    $('rcNo').className = v === false ? 'on-no' : '';
    $('rcMes').textContent = MESES[mes] + ' ' + anio;

    const g = $('rcGrid');
    g.innerHTML = '';
    const vacios = (new Date(anio, mes, 1).getDay() + 6) % 7, dias = new Date(anio, mes + 1, 0).getDate();
    for (let i = 0; i < vacios; i++) g.append(document.createElement('span'));
    for (let d = 1; d <= dias; d++) {
      const k = `${anio}-${dos(mes + 1)}-${dos(d)}`, e = R.dias[k], b = document.createElement('button');
      b.className = 'rc-d' + (e === true ? ' si' : e === false ? ' no' : '') + (k === h ? ' hoy' : '');
      b.textContent = d;
      b.disabled = k > h;
      b.onclick = () => cambiar(k);
      g.append(b);
    }
  }

  function cambiar(k) {
    const e = R.dias[k];
    if (e === undefined) R.dias[k] = true;
    else if (e === true) R.dias[k] = false;
    else delete R.dias[k];
    guardarR();
    pintar();
  }
  function hoyEs(val) {
    const h = iso(new Date());
    if (R.dias[h] === val) delete R.dias[h]; else R.dias[h] = val;
    guardarR();
    pintar();
  }
  $('rcSi').onclick = () => hoyEs(true);
  $('rcNo').onclick = () => hoyEs(false);
  $('rcNombre').oninput = e => { R.nombre = e.target.value; guardarR(); };
  $('rcPrev').onclick = () => { if (--mes < 0) { mes = 11; anio--; } pintar(); };
  $('rcNext').onclick = () => { if (++mes > 11) { mes = 0; anio++; } pintar(); };

  alMostrar.rachas = pintar;
  pintar();
})();