(() => {
  const MODOS = [
    ['claro', 'Claro'],
    ['oscuro', 'Oscuro'],
    ['calido', 'Cálido'],
    ['auto', 'Automático']
  ];
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  let modo = (leer('modoApp', null) || {}).modo || 'claro';
  if (!MODOS.some(m => m[0] === modo)) modo = 'claro';

  // En modo oscuro se invierte toda la página; las fotos y estas piezas se vuelven a invertir para verse normales
  const REST = '.menu,.mueble,.bb-mueble,.portada,.foto,.portada-l,.col-sw';
  const MEDIA = 'img,video,canvas,[style*="background-image"]';
  const st = document.createElement('style');
  st.textContent = `
html[data-modo="oscuro"]{background:#fff;filter:invert(.92) hue-rotate(180deg)}
html[data-modo="oscuro"] :is(${MEDIA},${REST}){filter:invert(1) hue-rotate(180deg)}
html[data-modo="oscuro"] :is(${REST}) :is(${MEDIA}){filter:none}
html[data-modo="calido"]{background:#fff;filter:sepia(.3) saturate(1.1) brightness(.98)}
.modo-seg{display:flex;gap:4px;padding:3px;margin-bottom:14px;border-radius:10px;background:var(--fondo)}
.modo-seg button{flex:1;padding:7px 4px;border:none;border-radius:8px;background:none;color:#111;font-size:12px;cursor:pointer}
.modo-seg button.on{background:#fff;font-weight:bold;box-shadow:0 1px 3px rgba(0,0,0,.15)}`;
  document.head.append(st);

  const efectivo = () => modo === 'auto' ? (mq.matches ? 'oscuro' : 'claro') : modo;

  function sincronizarBotones() {
    document.querySelectorAll('.modo-seg button').forEach(b => {
      b.classList.toggle('on', b.dataset.m === modo);
    });
  }

  function aplicar(guardarlo = true) {
    document.documentElement.dataset.modo = efectivo();
    sincronizarBotones();
    if (guardarlo) guardar('modoApp', { modo });
  }

  mq.addEventListener('change', () => { if (modo === 'auto') aplicar(false); });

  // Si en el futuro existe un .col-panel, inserta el selector ahí; si no, no crea nada en la barra
  const panel = document.querySelector('.col-panel');
  if (panel && panel.querySelector('.col-sub')) {
    const seg = document.createElement('div');
    seg.className = 'modo-seg';
    seg.innerHTML = MODOS.map(([k, n]) => `<button data-m="${k}">${n}</button>`).join('');
    seg.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      modo = b.dataset.m;
      aplicar();
    };
    panel.querySelector('.col-sub').after(seg);
  }

  // Ayudante por si luego quieres controlar el modo desde el panel donde integres Personalizar
  window.BrujitaModo = {
    MODOS,
    obtener: () => modo,
    establecer: (nuevo, guardarlo = true) => {
      if (!MODOS.some(m => m[0] === nuevo)) return;
      modo = nuevo;
      aplicar(guardarlo);
    }
  };

  aplicar(false);
})();