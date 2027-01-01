/* estetica.js: aspecto pastel y vidrio. Usa el color (--acento) y el modo que eliges en Día. Va al final de SCRIPTS */
(() => {
  const fondo = document.createElement('link');
  fondo.rel = 'stylesheet';
  fondo.href = 'https://fonts.googleapis.com/css2?family=Doto:wght@700;900&family=Fraunces:opsz,wght@9..144,600&family=Manrope:wght@400;600;700&display=swap';
  const st = document.createElement('style');
  st.textContent = `
html[data-tema]{--rosa:#f8d3df;--durazno:#ffe2cf;--lavanda:#e6dcf7;--salvia:#cfdcc0;--vidrio:color-mix(in srgb,var(--papel) 64%,transparent);--borde:color-mix(in srgb,#fff 75%,var(--acento))}
html[data-tema=oscuro]{--rosa:#2c2038;--durazno:#2a2133;--lavanda:#1f1c38;--salvia:#1f302d;--borde:#ffffff24}
html[data-tema] body{background:linear-gradient(165deg,var(--rosa),var(--durazno) 35%,var(--lavanda) 65%,var(--salvia)) fixed;color:var(--tinta);font-family:Manrope,system-ui,sans-serif}
html body .contenido{background:transparent;position:relative;z-index:1}
html body :is(.contenido h1,.contenido h2,.modal h2,.menu-anio-top){font-family:Fraunces,Georgia,serif!important;color:var(--tinta)!important}
html body :is(button,input,select,textarea){font-family:Manrope,system-ui,sans-serif}
html body :is(.ct-stat b,.rc-n,.avance b,.cv-cnt){font-family:Doto,monospace!important;font-variant-numeric:tabular-nums;font-weight:900}

/* Menú de vidrio */
html[data-tema] body nav.menu{background:var(--vidrio)!important;color:var(--tinta)!important;backdrop-filter:blur(18px);border:1px solid var(--borde);box-shadow:0 18px 40px -24px #0007}
html[data-tema] body nav.menu>button{color:var(--tinta);text-transform:none;letter-spacing:0;font-weight:600;font-size:15px}
html[data-tema] body nav.menu>button.activo{background:color-mix(in srgb,var(--acento) 55%,#2d2438);color:#fff}
html body nav.menu .punto{display:none}
html[data-tema] body nav.menu .menu-anio-top{border-color:var(--borde)!important}
html[data-tema] body nav.menu .menu-perfil-btn{background:linear-gradient(135deg,color-mix(in srgb,var(--acento) 30%,transparent),#ffffff22);border:1px solid var(--borde);border-radius:20px;color:var(--tinta)}
html[data-tema] body nav.menu .menu-perfil-btn.activo{outline:2px solid var(--acento)}
html body .menu-perfil-ic{width:40px;height:40px;flex-shrink:0;border-radius:50%;display:grid;place-items:center;background:var(--papel) center/cover}
html body .menu-perfil-ic.con-foto svg{display:none}
html[data-tema] body .menu-perfil-btn .logo{color:var(--tinta);font-size:22px;padding:0}
@media(min-width:801px){
  html body nav.menu{margin:14px 0 14px 14px;height:calc(100vh - 28px);top:14px;border-radius:28px;padding:10px 0 14px;overflow-y:auto;scrollbar-width:none}
  html body nav.menu>button{margin:1px 12px;width:calc(100% - 24px);padding:11px 14px;border-radius:14px;flex-shrink:0}
}

/* Tarjetas de vidrio en todos los paneles */
html[data-tema] body :is(.tarjeta,.card,.nt-card,.nt-tabla,.ct-card,.ct-stat,.lb-card,.rc-hoy,.rc-anual,.rc-record-card,.rc-cal-card,.rc-pill,.cv-panel,.tema-fila,.pizarra){background:var(--vidrio)!important;border:1px solid var(--borde);border-radius:22px;box-shadow:0 14px 34px -24px #0008;backdrop-filter:blur(12px)}
html[data-tema] body .tema-fila{border-left:5px solid var(--acento)}
html body :is(.btn-principal,.nueva-meta button){border-radius:99px}

/* Modo oscuro: superficies y texto */
html[data-tema=oscuro] body :is(.modal,.nt-peek,.cal-dia,.hoja,.nt-tabla td,input,select,textarea){background-color:var(--papel)!important;color:var(--tinta)!important;border-color:var(--borde)}
html[data-tema=oscuro] body .contenido :is(h1,h2,h3,b,strong,p,td,label,small,.tema-nombre,.lb-prev,.nt-h){color:var(--tinta)!important}
html[data-tema=oscuro] body .contenido svg text{fill:var(--tinta)}
html[data-tema=oscuro] body :is(.nt-res,.nt-res *,.nt-tag,.lb-chip){color:#2d2438!important}
html[data-tema=oscuro] body .modal :is(h1,h2,h3,label,p,li,span){color:var(--tinta)}

/* Montañas al fondo */
#estMontes{position:fixed;left:0;right:0;bottom:0;width:100%;height:42vh;z-index:0;pointer-events:none;opacity:.55}
#estMontes .nube{animation:estNube 30s ease-in-out infinite alternate}
html[data-tema=oscuro] #estMontes{opacity:.28}
@keyframes estNube{to{transform:translateX(90px)}}
.seccion.activa{animation:estEntra .45s ease}
@keyframes estEntra{from{opacity:0}}
@media(prefers-reduced-motion:reduce){#estMontes .nube,.seccion.activa{animation:none}}`;
  document.head.append(fondo, st);

  document.body.insertAdjacentHTML('afterbegin', `<svg id="estMontes" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path class="nube" fill="#fff" d="M120 90a26 26 0 0 1 42-20 34 34 0 0 1 62 6 20 20 0 0 1 18 14Z"/>
    <path fill="#c9b3dd" d="M0 280 190 120 330 250 520 70 720 260 900 130 1200 290V400H0Z"/>
    <path fill="#fff" d="M520 70 470 119 505 112 525 130 550 112 575 123Z"/>
    <path fill="#b8c6a0" d="M0 330 210 220 420 340 690 230 880 340 1040 250 1200 320V400H0Z"/>
    <path fill="#9cb184" d="M0 355Q300 310 640 365T1200 350V400H0Z"/>
    <path fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 13" stroke-linecap="round" d="M470 395C640 370 390 330 500 280S580 220 510 180s10-70 10-105"/></svg>`);

  // Foto del perfil dentro de la tarjeta Brujita
  const ic = document.querySelector('.menu-perfil-ic');
  const img = $('fotoPerfil');
  const ponerFoto = () => {
    const src = img && img.getAttribute('src');
    if (!ic || !src) return;
    ic.style.backgroundImage = `url("${src}")`;
    ic.classList.add('con-foto');
  };
  if (img) new MutationObserver(ponerFoto).observe(img, { attributes: true, attributeFilter: ['src'] });
  ponerFoto();
})();