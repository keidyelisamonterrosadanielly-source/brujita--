(() => {
  // Se lee antes de conectar, porque Supabase limpia la dirección del enlace del correo
  const enlace = location.hash;
  let recuperando = /type=recovery/.test(enlace);
  const sb = supabase.createClient('https://vcqtnikujrxffzzdwfeh.supabase.co', 'sb_publishable_OUC2KATnMkL_2vj8CsyDaw_TBp2wKAg');
  const SCRIPTS = ['app.js','dia.js','ensayos.js','notas.js','temas.js','libreta.js','biblioteca.js','control.js','rachas.js','convocatorias.js','tiempo.js','vision.js','colores.js','modo.js','perfil2.js','estetica.js'];
  const esArchivo = k => /^(e|tl)\d/.test(k);
  const g = id => document.getElementById(id);
  const cola = {};
  let uid = null, iniciada = false;
  const nube = window.nube = { cache: {} };

  // ---------- Estilos ----------
  const st = document.createElement('style');
  st.textContent = `
#login{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;background:radial-gradient(circle at 15% 15%,#fbe4ef,transparent 45%),radial-gradient(circle at 85% 85%,#e6e4fb,transparent 45%),#faf8f7;font-family:Manrope,system-ui,sans-serif;color:#3a343f;overflow-y:auto}
#login form{width:min(360px,100%);box-sizing:border-box;margin:auto;padding:38px 30px 24px;display:flex;flex-direction:column;gap:14px;background:#ffffffc7;backdrop-filter:blur(16px);border:1px solid #fff;border-radius:28px;box-shadow:0 24px 60px -30px #6b5a7a55}
#login h1{margin:0;font:400 36px Pacifico,cursive;text-align:center;color:#3a343f}
.lg-sub{margin:-8px 0 8px;text-align:center;font-size:14px;color:#8b8391}
#login .lg-campo{width:100%;box-sizing:border-box;height:48px;padding:0 18px;border:1px solid #e9e3ec;border-radius:99px;background:#fff;font:15px Manrope,system-ui,sans-serif;color:#2d2833;outline:none;transition:border-color .15s,box-shadow .15s}
#login .lg-campo:focus{border-color:#c9a9d6;box-shadow:0 0 0 4px #c9a9d633}
.lg-clave{position:relative}
#login .lg-clave .lg-campo{padding-right:52px}
.lg-ojo{position:absolute;right:6px;top:6px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:transparent;color:#8b8391;cursor:pointer}
.lg-ojo:hover{background:#f3eef5;color:#3a343f}
.lg-ojo svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round}
.lg-ojo .raya{display:none}.lg-ojo[aria-pressed="true"] .raya{display:inline}
.lg-opciones{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:0 6px;font-size:12.5px}
.lg-recordar{display:flex;align-items:center;gap:6px;cursor:pointer;user-select:none}
.lg-recordar input{accent-color:#8f6fa3;margin:0}
.lg-olvide,#lgCrear{border:0;background:none;padding:0;font:600 12.5px Manrope,system-ui,sans-serif;color:#7d5f91;cursor:pointer}
.lg-olvide:hover,#lgCrear:hover{text-decoration:underline}
#lgEntrar{height:48px;border:0;border-radius:99px;background:#3a343f;color:#fff;font:700 15px Manrope,system-ui,sans-serif;cursor:pointer;transition:transform .15s,background .15s}
#lgEntrar:hover{background:#2a252e;transform:translateY(-1px)}
#lgEntrar:disabled{opacity:.55;cursor:wait}
.lg-sep{text-align:center;padding-top:6px}
#lgMsg{min-height:16px;font-size:13px;text-align:center;color:#c0495a}
#lgCarga{font-size:16px;font-weight:600;margin:0}
.aviso-nube{position:fixed;left:16px;bottom:16px;z-index:101;padding:10px 16px;border-radius:10px;background:#111;color:#fff;font-size:14px}
.btn-salir-top{position:fixed;top:12px;right:14px;z-index:90;width:36px;height:36px;border:none;border-radius:50%;background:rgba(255,255,255,.92);color:#111;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15);transition:transform .15s,background .15s}
.btn-salir-top:hover{transform:scale(1.06);background:#fff}
.btn-salir-top .ic{width:18px;height:18px}`;
  document.head.append(st);

  const aviso = t => {
    const d = document.createElement('div');
    d.className = 'aviso-nube';
    d.textContent = t;
    document.body.append(d);
    setTimeout(() => d.remove(), 4000);
  };

  // ---------- Guardado en la nube (lo usará app.js en el siguiente paso) ----------
  async function guardarNube(k) {
    const { error } = await sb.from('datos').upsert({ user_id: uid, clave: k, valor: nube.cache[k] ?? null, updated_at: new Date().toISOString() });
    if (error) aviso('No se pudo guardar. Revisa tu internet.');
  }
  nube.set = (k, v) => {
    if (v instanceof Blob) return subir(k, v);
    nube.cache[k] = v;
    clearTimeout(cola[k]);
    cola[k] = setTimeout(() => guardarNube(k), 500);
  };
  async function subir(k, blob) {
    const { error } = await sb.storage.from('archivos').upload(uid + '/' + k, blob, { upsert: true, contentType: blob.type || 'application/octet-stream' });
    if (error) { alert('No se pudo subir el archivo. Cada archivo puede pesar máximo 50 MB.'); throw error; }
  }
  nube.get = async (k, def) => {
    if (!esArchivo(k)) return nube.cache[k] ?? def;
    const { data, error } = await sb.storage.from('archivos').download(uid + '/' + k);
    return error ? def : data;
  };
  nube.del = async k => {
    if (esArchivo(k)) return sb.storage.from('archivos').remove([uid + '/' + k]);
    delete nube.cache[k];
    return sb.from('datos').delete().eq('clave', k);
  };

  // ---------- Pantalla de entrada ----------
  const login = document.createElement('div');
  login.id = 'login';
  login.innerHTML = `<p id="lgCarga">Cargando…</p>
    <form id="lgForm" style="display:none"><h1>Brujita</h1><p class="lg-sub">Qué bueno verte de nuevo</p>
      <input id="lgCorreo" class="lg-campo" type="email" aria-label="Correo" placeholder="Correo" autocomplete="email">
      <div class="lg-clave">
        <input id="lgClave" class="lg-campo" type="password" placeholder="Contraseña" aria-label="Contraseña, mínimo 6 caracteres" autocomplete="current-password">
        <button type="button" id="lgOjo" class="lg-ojo" aria-label="Mostrar contraseña" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="raya" d="M4 4l16 16"/></svg></button>
      </div>
      <div class="lg-opciones">
        <label class="lg-recordar"><input id="lgRecordar" type="checkbox"> Recordarme</label>
        <button id="lgOlvide" class="lg-olvide" type="button">¿Olvidaste tu contraseña?</button>
      </div>
      <div id="lgMsg"></div>
      <button id="lgEntrar" type="submit">Entrar</button>
      <div class="lg-sep"><button id="lgCrear" type="button">Crear cuenta nueva</button></div>
    </form>`;
  document.body.append(login);
  document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700&display=swap">');
  g('lgOjo').onclick = () => {
    const ver = g('lgClave').type === 'password';
    g('lgClave').type = ver ? 'text' : 'password';
    g('lgOjo').setAttribute('aria-pressed', ver);
    g('lgOjo').setAttribute('aria-label', ver ? 'Ocultar contraseña' : 'Mostrar contraseña');
  };

  const correoGuardado = localStorage.getItem('brujita_correo_recordado');
  if (correoGuardado) {
    g('lgCorreo').value = correoGuardado;
    g('lgRecordar').checked = true;
  }

  const trad = m =>
    /Invalid login/i.test(m) ? 'Correo o contraseña incorrectos.' :
    /already (been )?registered/i.test(m) ? 'Ese correo ya tiene cuenta. Toca Entrar.' :
    /at least 6|weak/i.test(m) ? 'La contraseña debe tener mínimo 6 caracteres.' :
    /valid email|invalid format/i.test(m) ? 'Escribe un correo válido.' :
    /different from the old/i.test(m) ? 'Usa una contraseña distinta a la anterior.' :
    /rate limit/i.test(m) ? 'Demasiados intentos. Espera un momento.' :
    'No se pudo: ' + m;

  function verForm(mensaje = '') {
    g('lgCarga').style.display = 'none';
    g('lgForm').style.display = 'flex';
    g('lgMsg').textContent = mensaje;
    g('lgEntrar').disabled = g('lgCrear').disabled = false;
  }

  async function entrar(crear) {
    const email = g('lgCorreo').value.trim(), password = g('lgClave').value;
    if (!email || password.length < 6) return (g('lgMsg').textContent = 'Escribe tu correo y una contraseña de mínimo 6 caracteres.');
    if (g('lgRecordar').checked) localStorage.setItem('brujita_correo_recordado', email);
    else localStorage.removeItem('brujita_correo_recordado');
    g('lgMsg').textContent = '';
    g('lgEntrar').disabled = g('lgCrear').disabled = true;
    const r = crear ? await sb.auth.signUp({ email, password }) : await sb.auth.signInWithPassword({ email, password });
    if (r.error) return verForm(trad(r.error.message));
    if (!r.data.session) return verForm('Revisa tu correo para confirmar la cuenta y luego toca Entrar.');
    iniciar(r.data.session);
  }
  g('lgForm').onsubmit = e => { e.preventDefault(); entrar(false); };
  g('lgCrear').onclick = () => entrar(true);
  g('lgOlvide').onclick = async () => {
    const email = g('lgCorreo').value.trim();
    if (!email) return (g('lgMsg').textContent = 'Escribe tu correo arriba para enviarte el enlace.');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    g('lgMsg').style.color = error ? '#d64545' : '#0f766e';
    g('lgMsg').textContent = error ? trad(error.message) : 'Listo, revisa tu correo para restablecer tu contraseña.';
  };

  // ---------- Arrancar la app ----------
  const cargar = s => new Promise(ok => {
    const e = document.createElement('script');
    e.src = s;
    e.onload = e.onerror = ok;
    document.body.append(e);
  });

  async function iniciar(session) {
    if (iniciada) return;
    iniciada = true;
    uid = session.user.id;
    g('lgForm').style.display = 'none';
    g('lgCarga').style.display = 'block';
    g('lgCarga').textContent = 'Cargando tus cosas…';
    const { data, error } = await sb.from('datos').select('clave,valor');
    if (error) { iniciada = false; return verForm('No se pudieron cargar tus datos: ' + error.message); }
    data.forEach(r => nube.cache[r.clave] = r.valor);
    for (const s of SCRIPTS) await cargar(s);

    // Botón para salir arriba como ícono discreto
    const b = document.createElement('button');
    b.className = 'btn-salir-top';
    b.title = 'Salir';
    b.setAttribute('aria-label', 'Salir');
    b.innerHTML = svg('<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>');
    b.onclick = async () => { await sb.auth.signOut(); location.reload(); };
    document.body.append(b);
    login.remove();
  }

  // ---------- Contraseña nueva (al abrir el enlace del correo) ----------
  function pedirClaveNueva() {
    recuperando = true;
    verForm();
    login.querySelector('.lg-sub').textContent = 'Escribe tu contraseña nueva';
    ['.lg-opciones', '.lg-sep'].forEach(x => { login.querySelector(x).style.display = 'none'; });
    g('lgCorreo').style.display = 'none';
    const clave = g('lgClave');
    clave.value = '';
    clave.placeholder = 'Contraseña nueva (mínimo 6)';
    clave.autocomplete = 'new-password';
    g('lgEntrar').textContent = 'Guardar contraseña';
    g('lgForm').onsubmit = async e => {
      e.preventDefault();
      if (clave.value.length < 6) return (g('lgMsg').textContent = 'Debe tener mínimo 6 caracteres.');
      g('lgEntrar').disabled = true;
      const { error } = await sb.auth.updateUser({ password: clave.value });
      if (error) { g('lgEntrar').disabled = false; return (g('lgMsg').textContent = trad(error.message)); }
      recuperando = false;
      history.replaceState(null, '', location.pathname);
      const { data } = await sb.auth.getSession();
      aviso('Contraseña actualizada.');
      iniciar(data.session);
    };
  }
  sb.auth.onAuthStateChange(evento => { if (evento === 'PASSWORD_RECOVERY' && !iniciada) pedirClaveNueva(); });

  sb.auth.getSession().then(({ data }) => {
    if (!data.session) return verForm(/error_code=|error=/.test(enlace) ? 'El enlace venció o ya se usó. Pide uno nuevo.' : '');
    if (recuperando) pedirClaveNueva(); else iniciar(data.session);
  });
})();