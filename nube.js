(() => {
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
#login{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#fce7f3 0%,#ede9fe 50%,#e0f2fe 100%);padding:16px;flex-direction:column;gap:14px}
#login form{background:#fff;border:1.5px solid #f3d5e6;border-radius:22px;padding:30px 26px;width:min(360px,100%);box-sizing:border-box;box-shadow:0 12px 32px rgba(17,17,17,.08);display:flex;flex-direction:column;gap:12px;text-align:center}
#login h1{margin:0 0 8px;font:34px Pacifico,cursive;color:#111}
#login input[type="email"],#login input[type="password"]{padding:12px 14px;border:1.5px solid #e9d5ff;background:#faf7ff;border-radius:12px;font-size:15px;color:#111;outline:none;transition:border-color .15s,background .15s}
#login input[type="email"]:focus,#login input[type="password"]:focus{border-color:#f472b6;background:#fff}
.lg-opciones{display:flex;align-items:center;justify-content:space-between;font-size:12.5px;color:#444;margin:2px 0 4px;gap:8px}
.lg-recordar{display:flex;align-items:center;gap:6px;cursor:pointer;user-select:none;color:#222}
.lg-recordar input{accent-color:#ec4899;cursor:pointer;margin:0}
.lg-olvide{background:none;border:none;padding:0;font-size:12.5px;color:#db2777;cursor:pointer;text-decoration:underline}
.lg-olvide:hover{color:#111}
#lgEntrar{padding:12px;border:none;border-radius:12px;font-size:15px;font-weight:600;cursor:pointer;background:#111;color:#fff;transition:transform .15s,background .15s}
#lgEntrar:hover{background:#292929;transform:translateY(-1px)}
.lg-sep{border-top:1px solid #f3e8ff;margin-top:4px;padding-top:10px}
#lgCrear{background:transparent;color:#666;border:none;padding:4px 8px;font-size:12.5px;cursor:pointer;text-decoration:underline}
#lgCrear:hover{color:#111}
#lgMsg{min-height:18px;font-size:13px;color:#d64545}
#lgCarga{color:#111;font-size:18px;font-weight:600;margin:0}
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
    <form id="lgForm" style="display:none"><h1>Brujita</h1>
      <input id="lgCorreo" type="email" placeholder="Correo" autocomplete="email">
      <input id="lgClave" type="password" placeholder="Contraseña (mínimo 6 caracteres)" autocomplete="current-password">
      <div class="lg-opciones">
        <label class="lg-recordar"><input id="lgRecordar" type="checkbox"> Recordarme</label>
        <button id="lgOlvide" class="lg-olvide" type="button">¿Olvidaste tu contraseña?</button>
      </div>
      <div id="lgMsg"></div>
      <button id="lgEntrar" type="submit">Entrar</button>
      <div class="lg-sep"><button id="lgCrear" type="button">Crear cuenta nueva</button></div>
    </form>`;
  document.body.append(login);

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
    const { error } = await sb.auth.resetPasswordForEmail(email);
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

  sb.auth.getSession().then(({ data }) => data.session ? iniciar(data.session) : verForm());
})();