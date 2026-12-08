(() => {
  const st = document.createElement('style');
  st.textContent = `.copia{margin-top:auto;display:flex;flex-direction:column;gap:6px;padding:0 16px}
.copia button{padding:8px;border:1px solid rgba(255,255,255,.7);border-radius:8px;background:transparent;color:var(--menu-texto);font-size:12px;cursor:pointer}
.copia button:hover{background:rgba(255,255,255,.2)}
.menu .colores{margin-top:0}`;
  document.head.append(st);

  const caja = document.createElement('div');
  caja.className = 'copia';
  caja.innerHTML = '<button id="cpGuardar">Guardar copia</button><button id="cpRestaurar">Restaurar copia</button><input type="file" id="cpFile" accept=".json" hidden>';
  document.querySelector('.colores').before(caja);

  const aTexto = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });

  // Guardar: baja un archivo con todo lo tuyo
  $('cpGuardar').onclick = async () => {
    const datos = { version: 1, local: {}, bd: {} };
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      datos.local[k] = localStorage.getItem(k);
    }
    const claves = (await bdOp('readonly', s => s.getAllKeys())) || [];
    const valores = (await bdOp('readonly', s => s.getAll())) || [];
    for (let i = 0; i < claves.length; i++) {
      const v = valores[i];
      datos.bd[claves[i]] = v instanceof Blob ? { __blob: await aTexto(v), nombre: v.name || '', tipo: v.type } : v;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(datos)], { type: 'application/json' }));
    a.download = 'brujita-copia-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
  };

  // Restaurar: sube ese archivo y todo vuelve
  $('cpRestaurar').onclick = () => $('cpFile').click();
  $('cpFile').onchange = async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (!confirm('Esto reemplaza lo que tienes ahora por lo de la copia. ¿Seguro?')) return;
    try {
      const datos = JSON.parse(await f.text());
      if (!datos.local || !datos.bd) throw 0;
      localStorage.clear();
      Object.entries(datos.local).forEach(([k, v]) => localStorage.setItem(k, v));
      await bdOp('readwrite', s => s.clear());
      for (const [k, v] of Object.entries(datos.bd)) {
        let val = v;
        if (v && v.__blob) {
          const b = await (await fetch(v.__blob)).blob();
          val = new File([b], v.nombre || 'archivo', { type: v.tipo });
        }
        await bdSet(k, val);
      }
      alert('Copia restaurada. La app se va a recargar.');
      location.reload();
    } catch {
      alert('Ese archivo no parece una copia de Brujita.');
    }
  };
})();