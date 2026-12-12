(() => {
  const dos = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const DIAS_SEM = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const LLAMA = on => `<svg viewBox="0 0 24 24" class="rc-llama${on ? ' on' : ''}"><path class="ext" d="M12 2.5c.7 3 4.9 5.2 4.9 10.2a4.9 4.9 0 0 1-9.8 0c0-2.3 1-3.8 2.3-4.9.2 1.7 1 2.7 2.1 2.9C11.1 8.3 10.9 5.3 12 2.5z"/><path class="int" d="M12 21.2a2.7 2.7 0 0 1-2.7-2.7c0-1.7 1.5-2.5 2.7-4.2 1.2 1.7 2.7 2.5 2.7 4.2a2.7 2.7 0 0 1-2.7 2.7z"/></svg>`;

  let R = nube.cache.rachas || { nombre: '', dias: {} };
  if (!R.dias) R.dias = {};
  const guardarR = () => nube.set('rachas', R);
  const ini = new Date();
  let mes = ini.getMonth(), anio = ini.getFullYear();

  const listaAnios = () => {
    const s = new Set([ini.getFullYear(), ini.getFullYear() + 1, anio, ...(R.anios || [])]);
    Object.keys(R.dias).forEach(k => s.add(Number(k.slice(0, 4))));
    return [...s].filter(Boolean).sort();
  };

  // ---------- Estilos ----------
  const st = document.createElement('style');
  st.textContent = `
.rc-wrap{max-width:560px;margin:0 auto}
.rc-cab{display:flex;align-items:center;gap:12px;margin-bottom:8px}
.rc-fuego svg{width:72px;height:72px;display:block}
.rc-llama{fill:none;stroke:#9aa0a6;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
.rc-llama.on .ext{fill:#ff9f1c;stroke:#e8590c}
.rc-llama.on .int{fill:#ffd166;stroke:none}
.rc-llama:not(.on) .int{display:none}
.rc-n{font-size:64px;line-height:1;color:#111}
.rc-anio{margin-left:auto;display:flex;align-items:center;gap:8px}
.rc-anio select{padding:6px 8px;border:1px solid var(--celeste);border-radius:8px;background:#fff;color:#111;font-size:13px}
.rc-anio button{border:none;background:none;color:var(--turquesa);font-size:13px;cursor:pointer;padding:4px}
.rc-nombre{display:block;width:100%;box-sizing:border-box;margin:6px 0 20px;padding:8px 2px;border:none;border-bottom:2px solid var(--celeste);background:transparent;outline:none;font-size:16px;text-align:center}
.rc-hoy{background:#fff;border-radius:16px;padding:16px 20px;margin-bottom:22px;box-shadow:0 2px 8px rgba(0,0,0,.08);text-align:center}
.rc-hoy h3{margin:0 0 12px;font-size:18px;color:#111}
.rc-btns{display:flex;gap:14px}
.rc-btns button{flex:1;padding:14px;border:2px solid var(--celeste);border-radius:14px;background:#fff;color:#111;font-size:19px;cursor:pointer;transition:.15s}
.rc-btns button:hover{border-color:var(--turquesa)}
.rc-btns .on-si{background:var(--verde);border-color:var(--verde);color:#fff}
.rc-btns .on-no{background:var(--rojo);border-color:var(--rojo);color:#fff}
.rc-anual{background:#fff;border-radius:16px;padding:14px 16px 24px;margin-bottom:22px;box-shadow:0 2px 8px rgba(0,0,0,.08)}
.rc-barras{display:flex;align-items:flex-end;gap:6px;height:125px;padding:8px 2px 0;border-bottom:2px solid var(--celeste)}
.rc-col{position:relative;flex:1;min-width:0;height:100%;display:flex;align-items:flex-end;justify-content:center;border:none;background:none;padding:0;cursor:pointer}
.rc-bar{display:block;width:100%;max-width:24px;height:4px;border-radius:5px 5px 0 0;background:#e3e9ec;transition:height .25s}
.rc-bar.si{background:linear-gradient(#ffb347,#ff8c00)}
.rc-col.mes-activo .rc-bar{box-shadow:0 0 0 2px var(--turquesa)}
.rc-col::after{content:attr(data-mes);position:absolute;bottom:-18px;left:50%;transform:translateX(-50%);font-size:11px;color:#555}
.rc-col.mes-activo::after{color:#111;font-weight:bold}
.rc-nav{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.rc-nav b{font-size:16px;color:#111}
.rc-nav button{width:34px;height:34px;border:none;border-radius:50%;background:#fff;color:var(--turquesa);cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,.12)}
.rc-nav button:disabled{opacity:.3;cursor:default}
.rc-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;padding-bottom:24px}
.rc-sem{text-align:center;font-size:12px;opacity:.6;padding:4px 0}
.rc-dia{aspect-ratio:1;border:1px solid #e3e9ec;border-radius:10px;background:#fff;color:#111;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:.12s}
.rc-dia:hover:not(:disabled){border-color:var(--turquesa)}
.rc-dia.si{background:var(--verde);border-color:var(--verde);color:#fff}
.rc-dia.no{background:var(--rojo);border-color:var(--rojo);color:#fff}
.rc-dia.hoy{box-shadow:inset 0 0 0 2px #111}
.rc-dia:disabled{opacity:.3;cursor:default}
.rc-vacio{aspect-ratio:1}`;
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
    <div class="rc-cab"><div id="rcFuego" class="rc-fuego"></div><b id="rcN" class="rc-n">0</b>
      <div class="rc-anio"><select id="rcAnio"></select><button id="rcMas">+ Año</button></div></div>
    <input id="rcNombre" class="rc-nombre" placeholder="¿Qué hábito quieres mantener?">
    <div class="rc-hoy"><h3>¿Cumpliste hoy?</h3>
      <div class="rc-btns"><button id="rcSi">Sí</button><button id="rcNo">No</button></div></div>
    <div class="rc-anual"><div id="rcBarras" class="rc-barras"></div></div>
    <div class="rc-nav"><button id="rcPrev" title="Mes anterior">${ICONOS.izq}</button><b id="rcMes"></b><button id="rcNext" title="Mes siguiente">${ICONOS.der}</button></div>
    <div id="rcCal" class="rc-cal"></div></div>`;

  // ---------- Cuentas de la racha ----------
  function racha() {
    const t = new Date(), d = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    const h = R.dias[iso(d)];
    if (h === false) return 0;
    if (h !== true) d.setDate(d.getDate() - 1);
    let n = 0;
    while (R.dias[iso(d)] === true) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function cumplidosMes(a, m) {
    const pref = `${a}-${dos(m + 1)}-`;
    return Object.entries(R.dias).filter(([k, v]) => k.startsWith(pref) && v === true).length;
  }

  // ---------- Pintar ----------
  function pintar() {
    const h = iso(new Date()), v = R.dias[h];
    $('rcFuego').innerHTML = LLAMA(v === true);
    $('rcN').textContent = racha();
    $('rcNombre').value = R.nombre || '';
    $('rcSi').className = v === true ? 'on-si' : '';
    $('rcNo').className = v === false ? 'on-no' : '';
    $('rcAnio').innerHTML = listaAnios().map(a => `<option value="${a}">${a}</option>`).join('');
    $('rcAnio').value = anio;
    $('rcMes').textContent = MESES[mes] + ' ' + anio;
    $('rcPrev').disabled = mes === 0;
    $('rcNext').disabled = mes === 11;

    // Barras generales del año por mes (días cumplidos en cada mes)
    const totalesMes = MESES.map((_, m) => cumplidosMes(anio, m));
    const maxMes = Math.max(1, ...totalesMes);
    const B = $('rcBarras');
    B.innerHTML = '';
    totalesMes.forEach((total, m) => {
      const col = document.createElement('button');
      col.type = 'button';
      col.className = 'rc-col' + (m === mes ? ' mes-activo' : '');
      col.dataset.mes = MESES_CORTOS[m];
      col.title = `${MESES[m]} ${anio}: ${total} ${total === 1 ? 'día cumplido' : 'días cumplidos'}`;
      const bar = document.createElement('i');
      bar.className = 'rc-bar' + (total > 0 ? ' si' : '');
      if (total > 0) bar.style.height = Math.max(12, (total / maxMes) * 100) + '%';
      col.append(bar);
      col.onclick = () => { mes = m; pintar(); };
      B.append(col);
    });

    // Calendario del mes seleccionado
    const C = $('rcCal');
    C.innerHTML = '';
    DIAS_SEM.forEach(d => {
      const el = document.createElement('div');
      el.className = 'rc-sem';
      el.textContent = d;
      C.append(el);
    });

    const primerDia = (new Date(anio, mes, 1).getDay() + 6) % 7;
    const totalDias = new Date(anio, mes + 1, 0).getDate();
    for (let i = 0; i < primerDia; i++) {
      const vac = document.createElement('div');
      vac.className = 'rc-vacio';
      C.append(vac);
    }

    for (let d = 1; d <= totalDias; d++) {
      const k = `${anio}-${dos(mes + 1)}-${dos(d)}`;
      const estado = R.dias[k];
      const diaBtn = document.createElement('button');
      diaBtn.type = 'button';
      diaBtn.className = 'rc-dia' +
        (estado === true ? ' si' : estado === false ? ' no' : '') +
        (k === h ? ' hoy' : '');
      diaBtn.textContent = d;
      diaBtn.disabled = k > h;
      diaBtn.title = new Date(k + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
      diaBtn.onclick = () => cambiar(k);
      C.append(diaBtn);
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
  $('rcPrev').onclick = () => { if (mes > 0) { mes--; pintar(); } };
  $('rcNext').onclick = () => { if (mes < 11) { mes++; pintar(); } };
  $('rcAnio').onchange = e => {
    anio = Number(e.target.value);
    mes = anio === ini.getFullYear() ? ini.getMonth() : 0;
    pintar();
  };
  $('rcMas').onclick = () => {
    const n = Math.max(...listaAnios()) + 1;
    (R.anios = R.anios || []).push(n);
    guardarR();
    anio = n; mes = 0;
    pintar();
  };

  alMostrar.rachas = pintar;
  pintar();
})();s