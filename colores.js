(() => {
  // [color del menú, nombre, (opcional) colores exactos]. Los 5 primeros son tus colores de siempre.
  const L = (cielo, turquesa, celeste, azul, fondo, texto = '#ffffff') => ({
    '--cielo': cielo,
    '--turquesa': turquesa,
    '--celeste': celeste,
    '--azul': azul,
    '--fondo': fondo,
    '--menu-texto': texto
  });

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
  const aRgb = h => {
    const n = parseInt(h.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  };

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

  const lumRel = rgb => {
    const c = rgb.map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };

  function paleta(base) {
    const rgb = aRgb(base), [h, s, l] = aHsl(rgb);
    const ac = aHex(h, Math.min(s, 75), Math.max(25, Math.min(l, 38)));
    return L(
      base,
      ac,
      aHex(h, Math.min(s, 70), 86),
      ac,
      aHex(h, Math.min(s, 60), 97),
      1.05 / (lumRel(rgb) + 0.05) >= 2.2 ? '#ffffff' : '#1d2b30'
    );
  }

  const preset = base => COLORES.find(c => c[0].toLowerCase() === String(base).toLowerCase());
  const varsDe = base => (preset(base) && preset(base)[2]) || paleta(base);

  // Limpia el contenedor .colores de la barra lateral (el selector se integrará en otro lado)
  const cont = document.querySelector('.colores');
  if (cont) cont.innerHTML = '';

  let actual = LEGADO[leer('tema', 'cielo')] || '#3fa3dd';

  function aplicar(base, guardarlo = true) {
    if (!/^#[0-9a-f]{6}$/i.test(String(base))) return;
    Object.entries(varsDe(base)).forEach(([k, v]) => document.body.style.setProperty(k, v));
    actual = base;
    if (guardarlo) guardar('colorApp', { base });
  }

  // API pública para integrar el selector de colores en otro panel
  window.BrujitaColores = {
    COLORES,
    varsDe,
    aplicar,
    obtenerActual: () => actual
  };

  // Al entrar: usa el color guardado si existe
  const g = leer('colorApp', null);
  if (g && /^#[0-9a-f]{6}$/i.test(g.base)) aplicar(g.base, false);
})();