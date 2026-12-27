(() => {
  // [color del menú, nombre, (opcional) colores exactos]. Los 5 primeros son tus colores de siempre.
  const L = (cielo, turquesa, celeste, azul, fondo, texto = '#ffffff') => ({ '--cielo': cielo, '--turquesa': turquesa, '--celeste': celeste, '--azul': azul, '--fondo': fondo, '--menu-texto': texto });
  const COLORES = [
    ['#3fa3dd', 'Azul cielo', L('#3fa3dd', '#0a9086', '#a6ddee', '#2a93d5', '#f2fafd')],
    ['#9b7fd4', 'Lila', L('#9b7fd4', '#7b5cc4', '#d9ccf2', '#7b5cc4', '#f8f5fd')],
    ['#f08cb4', 'Rosita', L('#f08cb4', '#d9528a', '#f8cfe0', '#d9528a', '#fff6fa')],
    ['#2b2b2b', 'Negro', L('#2b2b2b', '#444444', '#cfcfcf', '#2b2b2b', '#f4f4f4')],
    ['#ffe66b', 'Amarillo pollito', L('#ffe66b', '#b38600', '#fff0a3', '#9a7400', '#fffdf0', '#3b2f00')],
    ['#f4a78d', 'Durazno'], ['#ffd27f', 'Mango'], ['#8fd19e', 'Menta'], ['#7fd3e8', 'Celeste'], ['#c7b2f0', 'Lavanda'], ['#f9c6dc', 'Rosa pastel'],
    ['#e0907a', 'Terracota'], ['#f5a032', 'Naranja'], ['#5fb878', 'Verde'], ['#3fb6bd', 'Turquesa'], ['#5b8def', 'Azul'], ['#d96ba0', 'Fucsia suave'],
    ['#a8195b', 'Vino'], ['#b3261e', 'Rojo'], ['#2e7d32', 'Bosque'], ['#00796b', 'Petróleo'], ['#1a5fb4', 'Azul rey'], ['#6a3fa0', 'Morado']
  ];
  const LEGADO = { cielo: '#3fa3dd', lila: '#9b7fd4', rosita: '#f08cb4', negro: '#2b2b2b', amarillo: '#ffe66b' };

  // ---------- Cálculo de colores a partir de uno solo ----------
  const aRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  function aHsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    let h = 0, s = 0;
    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h = (h * 60 + 360) % 360;
    }
    return [h, s * 100, l * 100];
  }
  function aHex(h, s, l) {
    s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
    return '#' + [f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const lumRel = rgb => { const c = rgb.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  function paleta(base) {
    const rgb = aRgb(base), [h, s, l] = aHsl(rgb);
    const ac = aHex(h, Math.min(s, 75), Math.max(25, Math.min(l, 38)));   // acento: botones y títulos con texto blanco encima
    return L(base, ac, aHex(h, Math.min(s, 70), 86), ac, aHex(h, Math.min(s, 60), 97), 1.05 / (lumRel(rgb) + 0.05) >= 2.2 ? '#ffffff' : '#1d2b30');
  }
  const preset = base => COLORES.find(c => c[0].toLowerCase() === String(base).toLowerCase());
  const varsDe = base => (preset(base) && preset(base)[2]) || paleta(base);

  // ---------- Estilos ----------
  const st = document.createElement('style');
  st.textContent = `
.col-btn{display:flex;align-items:center;gap:8px;padding:8px 16px;border:1px solid currentColor;border-radius:20px;background:transparent;color:var(--menu-texto);font-size:12px;cursor:pointer;transition:.2s}
.col-btn:hover{background:rgba(255,255,255,.2)}
.col-btn .ic{width:16px;height:16px}
.col-panel{position:fixed;z-index:60;width:min(330px,94vw);box-sizing:border-box;padding:18px 18px 14px;background:#fff;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.3);display:none;color:#111}
.col-panel.abierto{display:block}
.col-tit{font-size:15px;font-weight:bold;margin-bottom:2px}
.col-sub{font-size:12px;opacity:.6;margin-bottom:14px}
.col-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:12px 10px;justify-items:center;margin-bottom:16px}
.col-sw{position:relative;width:40px;height:40px;padding:0;border:1px solid rgba(0,0,0,.14);border-radius:50%;cursor:pointer;transition:transform .12s;display:flex;align-items:center;justify-content:center}
.col-sw:hover{transform:scale(1.1)}
.col-sw.on{outline:2px solid var(--turquesa);outline-offset:2px}
.col-sw.on::after{content:"";position:absolute;top:-5px;right:-5px;width:20px;height:20px;border-radius:50%;background:var(--turquesa) url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='M4 12l5 5L20 6'/></svg>") center/12px no-repeat}
.col-per{background:#f1f3f4;color:#444}
.col-per .ic{width:20px;height:20px}
.col-per input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:none;padding:0}
.col-pie{display:flex;justify-content:flex-end;gap:8px}
.col-pie button{padding:8px 16px;border:1px solid var(--celeste);border-radius:10px;background:#fff;color:#111;font-size:13px;cursor:pointer}
.col-pie .col-ok{background:var(--turquesa);border-color:var(--turquesa);color:#fff}
@media(max-width:800px){.col-btn span{display:none}.col-btn{padding:8px}}`;
  document.head.append(st);

  // ---------- Botón del lápiz (reemplaza los circulitos) ----------
  const lapiz = svg('<path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>');
  const pipeta = svg('<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>');
  const cont = document.querySelector('.colores');
  cont.innerHTML = '';
  const btn = document.createElement('button');
  btn.className = 'col-btn';
  btn.title = 'Personalizar colores';
  btn.innerHTML = `${lapiz}<span>Personalizar</span>`;
  cont.append(btn);

  // ---------- Panel que se despliega ----------
  const panel = document.createElement('div');
  panel.className = 'col-panel';
  panel.innerHTML = '<div class="col-tit">Personalizar esta página</div><div class="col-sub">Color y tema</div><div class="col-grid"></div><div class="col-pie"><button class="col-cancel">Cancelar</button><button class="col-ok">Listo</button></div>';
  document.body.append(panel);
  const grid = panel.querySelector('.col-grid');

  let actual = LEGADO[leer('tema', 'cielo')] || '#3fa3dd', previo = actual;

  // Primer círculo: elegir un color propio
  const per = document.createElement('label');
  per.className = 'col-sw col-per';
  per.title = 'Elegir un color propio';
  per.innerHTML = `${pipeta}<input type="color">`;
  const inColor = per.querySelector('input');
  grid.append(per);
  inColor.oninput = () => aplicar(inColor.value);

  const sws = COLORES.map(([hex, nom]) => {
    const b = document.createElement('button');
    b.className = 'col-sw';
    b.title = nom;
    b.dataset.hex = hex;
    b.style.background = `linear-gradient(90deg, ${varsDe(hex)['--celeste']} 50%, ${hex} 50%)`;
    b.onclick = () => aplicar(hex);
    grid.append(b);
    return b;
  });

  function marcar() {
    const es = preset(actual);
    sws.forEach(b => b.classList.toggle('on', !!es && b.dataset.hex.toLowerCase() === actual.toLowerCase()));
    per.classList.toggle('on', !es);
    per.style.background = es ? '' : `linear-gradient(90deg, ${varsDe(actual)['--celeste']} 50%, ${actual} 50%)`;
    per.querySelector('.ic').style.display = es ? '' : 'none';
    if (!es) inColor.value = actual;
  }
  function aplicar(base, guardarlo = true) {
    Object.entries(varsDe(base)).forEach(([k, v]) => document.body.style.setProperty(k, v));
    actual = base;
    marcar();
    if (guardarlo) guardar('colorApp', { base });
  }

  // ---------- Abrir, cerrar y colocar ----------
  function colocar() {
    const r = btn.getBoundingClientRect(), w = panel.offsetWidth, h = panel.offsetHeight;
    if (window.innerWidth <= 800) {
      panel.style.left = Math.max(8, (window.innerWidth - w) / 2) + 'px';
      panel.style.top = Math.max(8, r.top - h - 10) + 'px';
    } else {
      const m = document.querySelector('.menu').getBoundingClientRect();
      panel.style.left = m.right + 12 + 'px';
      panel.style.top = Math.min(Math.max(8, r.bottom - h), window.innerHeight - h - 8) + 'px';
    }
  }
  const abierto = () => panel.classList.contains('abierto');
  const cerrar = () => panel.classList.remove('abierto');
  btn.onclick = e => {
    e.stopPropagation();
    if (abierto()) return cerrar();
    previo = actual;
    panel.classList.add('abierto');
    colocar();
    marcar();
  };
  panel.querySelector('.col-ok').onclick = cerrar;
  panel.querySelector('.col-cancel').onclick = () => { aplicar(previo); cerrar(); };
  document.addEventListener('click', e => { if (abierto() && !panel.contains(e.target) && !btn.contains(e.target)) cerrar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && abierto()) cerrar(); });
  window.addEventListener('resize', () => { if (abierto()) colocar(); });

  // ---------- Al entrar: usa el color que guardaste ----------
  const g = leer('colorApp', null);
  if (g && /^#[0-9a-f]{6}$/i.test(g.base)) aplicar(g.base, false); else marcar();
})();