(() => {
  const sb = supabase.createClient('https://vcqtnikujrxffzzdwfeh.supabase.co', 'sb_publishable_OUC2KATnMkL_2vj8CsyDaw_TBp2wKAg');
  const SCRIPTS = ['app.js', 'ensayos.js', 'notas.js', 'temas.js', 'libreta.js', 'biblioteca.js', 'control.js', 'rachas.js'];
  const esArchivo = k => /^(e|tl)\d/.test(k);
  const g = id => document.getElementById(id);
  const cola = {};
  let uid = null, iniciada = false;
  const nube = window.nube = { cache: {} };

  // ---------- Estilos ----------
  const st = document.createElement('style');
  st.textContent = `
#login{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;background:var(--cielo,#3fa3dd);padding:16px;flex-direction:column;gap:14px}
#login form{background:#fff;border-radius:18px;padding:30px 26px;width:min(360px,100%);box-sizing:border-box;box-shadow:0 10px 40px rgba(0,0,0,.25);display:flex;flex-direction:column;gap:12px;text-align:center}
#login h1{margin:0 0 4px;font:34px Pacifico,cursive;color:#2a93d5}
#login p{margin:0 0 6px;font-size:14px;opacity:.7}
#login input{padding:12px;border:1px solid #a6ddee;border-radius:10px;font-size:15px;color:#111}
#login button{padding:12px;border:none;border-radius:10px;font-size:15px;cursor:pointer}
#lgEntrar{background:#0a9086;color:#fff}
#lgCrear{background:transparent;color:#0a9086;border:2px solid #a6ddee!important}
#lgMsg{min-height:18px;font-size:13px;color:#d64545}
#lgCarga{color:#fff;font-size:18px;margin:0}
.aviso-nube{position:fixed;left:16px;bottom:16px;z-index:101;padding:10px 16px;border-radius:10px;background:#111;color:#fff;font-size:14px}
.btn-salir-top{position:fixed;top:12px;right:14px;z-index:90;width:36px;height:36px;border:none;border-radius:50%;background:rgba(255,255,255,.9);color:#111;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15);transition:transform .15s,background .15s}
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
    <form id="lgForm" style="display:none"><h1>Brujita</h1><p>Entra para ver tus cosas en cualquier aparato.</p>
      <input id="lgCorreo" type="email" placeholder="Correo" autocomplete="email">
      <input id="lgClave" type="password" placeholder="Contraseña (mínimo 6 caracteres)" autocomplete="current-password">
      <div id="lgMsg"></div>
      <button id="lgEntrar" type="submit">Entrar</button>
      <button id="lgCrear" type="button">Crear cuenta nueva</button></form>`;
  document.body.append(login);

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
    g('lgMsg').textContent = '';
    g('lgEntrar').disabled = g('lgCrear').disabled = true;
    const r = crear ? await sb.auth.signUp({ email, password }) : await sb.auth.signInWithPassword({ email, password });
    if (r.error) return verForm(trad(r.error.message));
    if (!r.data.session) return verForm('Revisa tu correo para confirmar la cuenta y luego toca Entrar.');
    iniciar(r.data.session);
  }
  g('lgForm').onsubmit = e => { e.preventDefault(); entrar(false); };
  g('lgCrear').onclick = () => entrar(true);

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