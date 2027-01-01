(() => {
  const TZ = 'America/Bogota';
  const dos = n => String(n).padStart(2, '0');
  const fmtCol = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });

  const hoyCol = () => fmtCol.format(new Date());
  const parseIso = k => {
    const [y, m, d] = k.split('-').map(Number);
    return { y, m, d };
  };
  const isoYMD = (y, m, d) => `${y}-${dos(m)}-${dos(d)}`;
  const sumarDias = (k, delta) => {
    const { y, m, d } = parseIso(k);
    const dt = new Date(Date.UTC(y, m - 1, d + delta));
    return isoYMD(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  };

  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const DIAS_SEM = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const LLAMA = on => `<svg viewBox="0 0 24 24" class="rc-llama${on ? ' on' : ''}"><path class="ext" d="M13.2 2c.5 3.2-1 4.6-2.4 6.2-.5-.9-.6-1.8-.4-2.9C7 7.6 4.6 10.8 4.6 14.6a7.4 7.4 0 0 0 14.8 0c0-2.6-1.2-4.7-2.8-6.3-.2 1.3-.8 2.1-1.7 2.5.7-3.4-.2-6.6-1.7-8.8z"/><path class="int" d="M12.2 12.4c.3 1.9 2.9 3 2.9 5.6a3.1 3.1 0 0 1-6.2 0c0-1.5.8-2.6 1.7-3.3 0 .9.4 1.5 1 1.7-.2-1.5.1-2.9.6-4z"/></svg>`;

  let R = nube.cache.rachas || { nombre: '', dias: {}, anios: [] };
  if (!R.dias) R.dias = {};
  const guardarR = () => nube.set('rachas', R);

  // Corrección por única vez: el 30 de diciembre de 2026 no se cumplió
  if (!R.corregido30) {
    R.dias['2026-12-30'] = false;
    R.corregido30 = true;
    guardarR();
  }

  const ini = parseIso(hoyCol());
  let mes = ini.m - 1, anio = ini.y;

  function aplicarAutoRojo() {
    const hoy = hoyCol();
    const claves = Object.keys(R.dias);
    if (!claves.length) return false;

    const inicio = claves.reduce((min, k) => (k < min ? k : min), hoy);
    let cursor = inicio;
    let cambio = false;
    let guard = 0;

    while (cursor < hoy && guard < 1825) {
      if (R.dias[cursor] === undefined) {
        R.dias[cursor] = false;
        cambio = true;
      }
      cursor = sumarDias(cursor, 1);
      guard++;
    }
    return cambio;
  }

  const listaAnios = () => {
    const s = new Set([Math.max(2027, ini.y), ini.y, anio, ...(R.anios || [])]);
    Object.keys(R.dias).forEach(k => s.add(Number(k.slice(0, 4))));
    return [...s].filter(Boolean).sort((a, b) => a - b);
  };

  // ---------- Estilos (soft minimalism, sigue el color del tema) ----------
  const st = document.createElement('style');
  st.textContent = `
#rachas{
  --rc-si:var(--acento,var(--turquesa));
  --rc-no:color-mix(in srgb, var(--rc-si) 38%, #fff);
  --rc-borde:color-mix(in srgb, var(--rc-si) 30%, #fff);
  --rc-tinta:#34303d;
  --rc-sombra:0 8px 24px -16px rgba(52,48,61,.2);
  color:var(--rc-tinta);
}
#rachas.activa{display:block}
.rc-aviso{margin:10px 0 0;font-size:12px;opacity:.7}
#rachas button,#rachas input,#rachas select{font-family:inherit}
.rc-wrap{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:minmax(310px,.88fr) minmax(440px,1.28fr);gap:28px;align-items:start}
.rc-izq{display:flex;flex-direction:column;gap:14px;min-width:0}
.rc-der{display:flex;flex-direction:column;gap:12px;min-width:0}
.rc-cab{display:flex;align-items:center;gap:14px}
.menu .icono .rc-llama,[data-racha-chip] .rc-llama{width:20px;height:20px}
[data-racha-chip] .rc-llama{vertical-align:-4px;margin-right:6px}
.rc-fuego svg{width:56px;height:56px;display:block}
.rc-llama{fill:none;stroke:#9aa0a6;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}
.rc-llama.on .ext{fill:#ff9f1c;stroke:#e8590c}
.rc-llama.on .int{fill:#ffd166;stroke:none}
.rc-llama:not(.on) .int{display:none}
.rc-n{font-size:48px;line-height:1;font-weight:600}
.rc-nombre{display:block;width:100%;box-sizing:border-box;padding:8px 4px;border:none;border-bottom:1px solid var(--rc-borde);background:transparent;outline:none;color:var(--rc-tinta);font-size:14px;font-weight:600;letter-spacing:1.6px;text-transform:uppercase;text-align:center}
.rc-nombre:focus{border-bottom-color:var(--rc-si)}
.rc-hoy,.rc-anual,.rc-record-card,.rc-cal-card,.rc-pill{background:#fff;border:1px solid var(--rc-borde);box-shadow:var(--rc-sombra)}
.rc-hoy{border-radius:20px;padding:18px 20px;text-align:center}
.rc-hoy h3{margin:0 0 14px;font-size:16px;font-weight:600;color:var(--rc-tinta)}
.rc-btns{display:flex;gap:12px}
.rc-btns button{flex:1;padding:12px 14px;border:1px solid var(--rc-borde);border-radius:14px;background:#fff;color:var(--rc-tinta);font-size:16px;font-weight:500;cursor:pointer;transition:.15s}
.rc-btns button:hover:not(:disabled){background:var(--rc-no)}
.rc-btns button:disabled{cursor:default}
#rachas .rc-btns .on-si{background:var(--rc-si);border-color:var(--rc-si);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.45)}
#rachas .rc-btns .on-no{background:var(--rc-no);border-color:var(--rc-si)}
.rc-anual{border-radius:20px;padding:14px 14px 28px}
.rc-barras{display:flex;align-items:flex-end;gap:5px;height:116px;padding:6px 2px 0;border-bottom:1px solid var(--rc-borde)}
.rc-col{position:relative;flex:1;min-width:0;height:100%;display:flex;align-items:flex-end;justify-content:center;border:none;background:none;padding:0;cursor:pointer}
.rc-bar{display:block;width:100%;max-width:22px;height:4px;border-radius:8px 8px 0 0;background:var(--rc-no);transition:height .25s}
.rc-bar.si{background:var(--rc-si)}
.rc-col.mes-activo .rc-bar{box-shadow:0 0 0 1px var(--rc-si)}
.rc-col::after{content:attr(data-mes);position:absolute;bottom:-21px;left:50%;transform:translateX(-50%);font-size:10.5px;color:#77727f}
.rc-col.mes-activo::after{color:var(--rc-tinta);font-weight:700}
.rc-record-card{border-radius:20px;padding:16px 20px;display:flex;align-items:baseline;justify-content:space-between;gap:12px}
.rc-record-lbl{font-size:12px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;color:#77727f}
.rc-record-val{font-size:28px;font-weight:600;line-height:1}
.rc-cal-card{border-radius:22px;padding:22px 24px}
.rc-nav{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.rc-nav b{font-size:19px;font-weight:600}
.rc-nav button{width:38px;height:38px;border:none;border-radius:50%;background:var(--rc-no);color:var(--rc-tinta);cursor:pointer;display:flex;align-items:center;justify-content:center}
.rc-nav button:hover:not(:disabled){background:var(--rc-si)}
.rc-nav button:disabled{opacity:.3;cursor:default}
.rc-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:9px}
.rc-sem{text-align:center;font-size:12px;font-weight:600;color:#77727f;padding:2px 0 6px}
.rc-dia{aspect-ratio:1.08/1;min-height:56px;border:1px solid var(--rc-borde);border-radius:14px;background:#fff;color:var(--rc-tinta);font-size:15px;font-weight:500;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:.12s}
.rc-dia:hover:not(:disabled){border-color:var(--rc-si)}
#rachas .rc-dia.si{background:var(--rc-si);border-color:var(--rc-si);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.45)}
#rachas .rc-dia.no{background:var(--rc-no);border-color:var(--rc-no)}
.rc-dia.hoy{box-shadow:inset 0 0 0 2px var(--rc-tinta)}
.rc-dia:disabled{cursor:default}
.rc-dia.futuro{opacity:.4}
.rc-vacio{aspect-ratio:1.08/1;min-height:56px}
.rc-extra-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.rc-pill{border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:4px}
.rc-pill span{font-size:11px;text-transform:uppercase;letter-spacing:.9px;color:#77727f;font-weight:600}
.rc-pill strong{font-size:18px;font-weight:600}
.rc-anio{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-top:2px}
.rc-anio select{padding:6px 10px;border:1px solid var(--rc-borde);border-radius:10px;background:#fff;color:var(--rc-tinta);font-size:13px}
.rc-anio button{border:none;background:none;color:var(--rc-tinta);font-size:13px;font-weight:600;cursor:pointer;padding:4px}
@media(max-width:980px){.rc-wrap{grid-template-columns:1fr}.rc-dia,.rc-vacio{min-height:44px}}
@media(max-width:600px){.rc-extra-row{grid-template-columns:1fr}}`;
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
    <div class="rc-izq">
      <div class="rc-cab">
        <div id="rcFuego" class="rc-fuego"></div>
        <b id="rcN" class="rc-n">0</b>
      </div>
      <input id="rcNombre" class="rc-nombre" placeholder="¿Qué hábito quieres mantener?">
      <div class="rc-hoy">
        <h3>¿Cumpliste hoy?</h3>
        <div class="rc-btns">
          <button id="rcSi">Sí</button>
          <button id="rcNo">No</button>
        </div>
        <p id="rcAviso" class="rc-aviso"></p>
      </div>
      <div class="rc-anual"><div id="rcBarras" class="rc-barras"></div></div>
      <div class="rc-record-card">
        <span class="rc-record-lbl">Mejor racha</span>
        <strong id="rcMejor" class="rc-record-val">0 días</strong>
      </div>
    </div>
    <div class="rc-der">
      <div class="rc-cal-card">
        <div class="rc-nav">
          <button id="rcPrev" title="Mes anterior">${ICONOS.izq}</button>
          <b id="rcMes"></b>
          <button id="rcNext" title="Mes siguiente">${ICONOS.der}</button>
        </div>
        <div id="rcCal" class="rc-cal"></div>
      </div>
      <div class="rc-extra-row">
        <div class="rc-pill"><span>Constancia</span><strong id="rcPct">0%</strong></div>
        <div class="rc-pill"><span>Días cumplidos</span><strong id="rcCumplidos">0</strong></div>
        <div class="rc-pill"><span>Cierre CO</span><strong id="rcCierre">00:00</strong></div>
      </div>
      <div class="rc-anio">
        <select id="rcAnio"></select>
        <button id="rcMas">+ Año</button>
      </div>
    </div>
  </div>`;

  // ---------- Cuentas de la racha ----------
  function racha() {
    const h = hoyCol();
    const v = R.dias[h];
    if (v === false) return 0;
    let cursor = v === true ? h : sumarDias(h, -1);
    let n = 0;
    while (R.dias[cursor] === true) {
      n++;
      cursor = sumarDias(cursor, -1);
    }
    return n;
  }

  function mejorRacha() {
    const claves = Object.keys(R.dias).sort();
    let mejor = 0, actual = 0, prev = null;
    for (const k of claves) {
      if (R.dias[k] !== true) {
        actual = 0;
        prev = null;
        continue;
      }
      if (prev && sumarDias(prev, 1) === k) actual++;
      else actual = 1;
      if (actual > mejor) mejor = actual;
      prev = k;
    }
    return Math.max(mejor, racha());
  }

  // ---------- Conexión con el panel Día ----------
  const ES_CHIP = /^\s*(Streak|Racha):\s*\d+\s*d\s*$/i;

  function pintarChipDia() {
    let chips = [...document.querySelectorAll('[data-racha-chip]')];
    if (!chips.length) {
      // Toma el elemento más externo que solo diga la racha
      chips = [...document.querySelectorAll('.contenido *')].filter(el =>
        ES_CHIP.test(el.textContent) && !ES_CHIP.test(el.parentElement.textContent));
    }
    const texto = `Racha: ${racha()}d`;
    chips.forEach(el => {
      el.dataset.rachaChip = '';
      // Solo escribe si cambió, para no crear un ciclo con el observador
      if (el.textContent !== texto || !el.querySelector('.rc-llama')) el.innerHTML = LLAMA(true) + texto;
    });
  }

  function cumplidosMes(a, m) {
    const pref = `${a}-${dos(m + 1)}-`;
    return Object.entries(R.dias).filter(([k, v]) => k.startsWith(pref) && v === true).length;
  }

  function cierreColombia() {
    const partes = new Intl.DateTimeFormat('en-GB', {
      timeZone: TZ,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(new Date());
    const h = Number(partes.find(p => p.type === 'hour')?.value || 0);
    const m = Number(partes.find(p => p.type === 'minute')?.value || 0);
    const restMin = Math.max(0, (24 * 60) - (h * 60 + m));
    return `${dos(Math.floor(restMin / 60))}h ${dos(restMin % 60)}m`;
  }

  // ---------- Color del tema ----------
  // Lee el color del botón activo del menú y lo comparte con todos los paneles
  let diaPintado = '';

  function seguirTema() {
    const activo = document.querySelector('.menu button.activo');
    if (!activo) return;
    const color = getComputedStyle(activo).backgroundColor;
    const v = color.match(/[\d.]+/g) || [];
    const raiz = document.documentElement.style;
    // Si el fondo es transparente, se usa el color normal del tema
    if (color.startsWith('rgb') && v.length === 4 && Number(v[3]) < 0.9) raiz.removeProperty('--acento');
    else if (raiz.getPropertyValue('--acento') !== color) raiz.setProperty('--acento', color);
  }

  // ---------- Pintar ----------
  function pintar() {
    if (aplicarAutoRojo()) guardarR();

    const h = hoyCol(), v = R.dias[h];
    const rActual = racha();
    const rMejor = mejorRacha();

    $('rcFuego').innerHTML = LLAMA(v === true);
    $('rcN').textContent = rActual;
    $('rcMejor').textContent = `${rMejor} ${rMejor === 1 ? 'día' : 'días'}`;
    $('rcNombre').value = R.nombre || '';
    $('rcSi').className = v === true ? 'on-si' : '';
    $('rcNo').className = v === false ? 'on-no' : '';
    $('rcSi').disabled = $('rcNo').disabled = false;
    $('rcAviso').textContent = v === undefined ? '' : 'Puedes cambiar tu respuesta hasta la medianoche.';
    diaPintado = h;
    seguirTema();

    $('rcAnio').innerHTML = listaAnios().map(a => `<option value="${a}">${a}</option>`).join('');
    $('rcAnio').value = anio;
    $('rcMes').textContent = MESES[mes] + ' ' + anio;
    $('rcPrev').disabled = mes === 0;
    $('rcNext').disabled = mes === 11;

    // Barras generales del año por mes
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

    let evaluados = 0, cumplidos = 0;
    for (let d = 1; d <= totalDias; d++) {
      const k = isoYMD(anio, mes + 1, d);
      const estado = R.dias[k];
      if (k <= h && estado !== undefined) {
        evaluados++;
        if (estado === true) cumplidos++;
      }
      const diaBtn = document.createElement('button');
      diaBtn.type = 'button';
      diaBtn.className = 'rc-dia' +
        (estado === true ? ' si' : estado === false ? ' no' : '') +
        (k === h ? ' hoy' : '');
      diaBtn.textContent = d;
      if (k > h) diaBtn.classList.add('futuro');
      diaBtn.disabled = k !== h;
      diaBtn.title = new Date(k + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
      diaBtn.onclick = () => marcarHoy(estado !== true);
      C.append(diaBtn);
    }

    const pct = evaluados ? Math.round((cumplidos / evaluados) * 100) : 0;
    $('rcPct').textContent = `${pct}%`;
    $('rcCumplidos').textContent = `${cumplidos}/${totalDias}`;
    $('rcCierre').textContent = cierreColombia();

    pintarChipDia();
  }

  // Solo se puede marcar o cambiar el día de hoy; los días pasados quedan fijos
  function marcarHoy(val) {
    const h = hoyCol();
    if (R.dias[h] === val) return;
    R.dias[h] = val;
    guardarR();
    pintar();
  }
  $('rcSi').onclick = () => marcarHoy(true);
  $('rcNo').onclick = () => marcarHoy(false);
  $('rcNombre').oninput = e => { R.nombre = e.target.value; guardarR(); };
  $('rcPrev').onclick = () => { if (mes > 0) { mes--; pintar(); } };
  $('rcNext').onclick = () => { if (mes < 11) { mes++; pintar(); } };
  $('rcAnio').onchange = e => {
    anio = Number(e.target.value);
    mes = anio === ini.y ? ini.m - 1 : 0;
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

  // Sigue los cambios de color y, al pasar la medianoche, marca el día sin respuesta
  setInterval(() => {
    seguirTema();
    if (hoyCol() !== diaPintado) pintar();
  }, 500);

  // Si el panel Día se vuelve a dibujar, se repone la racha
  new MutationObserver(pintarChipDia).observe(document.querySelector('.contenido'), {
    childList: true,
    subtree: true,
    characterData: true
  });
})();

// ===== Color global: todos los paneles siguen el color elegido con el lápiz =====
(() => {
  const st = document.createElement('style');
  st.textContent = `
html[style*="--acento"] :is(.contenido, .contenido > .seccion, .modal-fondo, .ct-modal){
  --turquesa: var(--acento);
  --azul: var(--acento);
  --cielo: var(--acento);
  --tema: var(--acento);
  --celeste: color-mix(in srgb, var(--acento) 30%, #fff);
}`;
  document.head.append(st);
})();