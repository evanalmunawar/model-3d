(function (K) {
  K.kontrol = function (camera, el) {
    let mode, x, z, jarak, yaw, pitch;
    const tombol = {}, jari = new Map();
    const atur = m => {
      mode = m;
      if (m === 'jalan') ({ x, z } = K.jalanTerdekat(x, z));
      pitch = m === 'atas' ? -1.1 : 0;
      document.getElementById('pad').style.display = m === 'jalan' ? 'grid' : 'none';
      document.getElementById('mode').textContent = m === 'atas' ? 'Mode jalan kaki' : 'Mode lihat atas';
      document.getElementById('info').textContent = m === 'atas'
        ? 'Seret: geser. Klik kanan + seret: putar. Scroll atau cubit: zoom.'
        : 'WASD atau panah: jalan. Shift: lari. Seret: melihat sekeliling.';
    };
    const reset = () => { x = 0; z = 0; yaw = 0; jarak = 700; atur('atas'); };

    addEventListener('keydown', e => tombol[e.code] = true);
    addEventListener('keyup', e => tombol[e.code] = false);
    addEventListener('blur', () => Object.keys(tombol).forEach(k => tombol[k] = false));
    document.querySelectorAll('#pad button').forEach(b => {
      b.onpointerdown = () => tombol[b.dataset.k] = true;
      b.onpointerup = b.onpointerleave = b.onpointercancel = () => tombol[b.dataset.k] = false;
    });
    el.oncontextmenu = e => e.preventDefault();
    el.onpointerdown = e => { el.setPointerCapture(e.pointerId); jari.set(e.pointerId, [e.clientX, e.clientY]); };
    el.onpointerup = el.onpointercancel = e => jari.delete(e.pointerId);
    const zoom = f => jarak = Math.min(2500, Math.max(40, jarak * f));
    el.onpointermove = e => {
      const lama = jari.get(e.pointerId);
      if (!lama) return;
      const dx = e.clientX - lama[0], dy = e.clientY - lama[1];
      if (jari.size === 2) {
        const o = [...jari].find(([id]) => id !== e.pointerId)[1];
        if (mode === 'atas') zoom(Math.hypot(lama[0] - o[0], lama[1] - o[1]) / (Math.hypot(e.clientX - o[0], e.clientY - o[1]) || 1));
      } else if (mode === 'jalan') {
        yaw += dx * 0.004;
        pitch = Math.max(-1.3, Math.min(1.3, pitch + dy * 0.004));
      } else if (e.buttons === 2) {
        yaw -= dx * 0.005;
      } else {
        const s = jarak / innerHeight;
        x -= (dx * Math.cos(yaw) + dy * Math.sin(yaw)) * s;
        z -= (dy * Math.cos(yaw) - dx * Math.sin(yaw)) * s;
      }
      jari.set(e.pointerId, [e.clientX, e.clientY]);
    };
    el.addEventListener('wheel', e => { e.preventDefault(); if (mode === 'atas') zoom(e.deltaY > 0 ? 1.12 : 0.89); }, { passive: false });
    document.getElementById('mode').onclick = () => atur(mode === 'atas' ? 'jalan' : 'atas');
    document.getElementById('reset').onclick = reset;
    reset();

    camera.rotation.order = 'YXZ';
    return dt => {
      const maju = (tombol.KeyW || tombol.ArrowUp ? 1 : 0) - (tombol.KeyS || tombol.ArrowDown ? 1 : 0);
      const samping = (tombol.KeyD || tombol.ArrowRight ? 1 : 0) - (tombol.KeyA || tombol.ArrowLeft ? 1 : 0);
      const laju = (mode === 'atas' ? jarak * 0.7 : K.config.kecepatanJalan)
        * (tombol.ShiftLeft || tombol.ShiftRight ? 3 : 1) * dt;
      const gx = (samping * Math.cos(yaw) - maju * Math.sin(yaw)) * laju;
      const gz = (-samping * Math.sin(yaw) - maju * Math.cos(yaw)) * laju;
      if (mode === 'atas') { x += gx; z += gz; }
      else { // langkah kecil & per sumbu: tidak tembus, tapi bisa menyusur tembok
        const n = Math.ceil(laju / 0.25) || 1;
        for (let i = 0; i < n; i++) {
          if (!K.tabrak(x + gx / n, z)) x += gx / n;
          if (!K.tabrak(x, z + gz / n)) z += gz / n;
        }
      }
      camera.rotation.set(pitch, yaw, 0);
      camera.position.set(x, K.config.tinggiMata, z);
      if (mode === 'atas') camera.translateZ(jarak);
    };
  };
})(window.Kota);
