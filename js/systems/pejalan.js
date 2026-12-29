(function (K) {
  K.layers.push({ nama: 'Orang', buat() {
    const C = K.config.pejalan, ruas = K.jaringan(), d = new THREE.Object3D(), c = new THREE.Color();
    const kotak = (p, t, l, y, z, w) => [new THREE.BoxGeometry(p, t, l).translate(0, y, z), w];
    const badan = new THREE.InstancedMesh(K.gabung([
      kotak(0.16, 0.8, 0.14, 0.4, -0.1, 0x2b3140), kotak(0.16, 0.8, 0.14, 0.4, 0.1, 0x2b3140),
      kotak(0.24, 0.62, 0.42, 1.11, 0, 0xffffff), kotak(0.26, 0.28, 0.26, 1.58, 0, 0x8d5a3b),
    ]), new THREE.MeshLambertMaterial({ vertexColors: true }), C.jumlah);
    badan.frustumCulled = false;
    const acakRuas = () => ruas[Math.floor(Math.random() * ruas.length)];
    const orang = Array.from({ length: ruas.length ? C.jumlah : 0 }, (_, i) => {
      badan.setColorAt(i, c.set(C.baju[i % C.baju.length]));
      const e = acakRuas();
      return { e, s: Math.random() * e.pj, v: C.kecepatan * (0.7 + Math.random() * 0.6), t: i };
    });
    K.perbarui.push(dt => {
      if (!badan.visible) return;
      const j = K.jam, porsi = j < 4.5 ? 0.03 : j < 9 ? 1 : j < 15.5 ? 0.6 : j < 19 ? 1 : j < 22 ? 0.4 : 0.1;
      badan.count = Math.round(orang.length * porsi);
      for (let i = 0; i < badan.count; i++) {
        const u = orang[i];
        u.s += u.v * dt; u.t += u.v * dt * 7;
        while (u.s > u.e.pj) {
          u.s -= u.e.pj;
          const maju = u.e.ke.keluar.filter(e => e.ke !== u.e.dari);
          const p = maju.length ? maju : u.e.ke.keluar;
          u.e = p[Math.floor(Math.random() * p.length)];
        }
        const e = u.e, g = (K.config.jalan[e.jenis] || K.config.jalan.service).lebar / 2 - 0.25; // pinggir kiri
        const tx = e.dari.x + e.ux * u.s + e.uz * g, tz = e.dari.z + e.uz * u.s - e.ux * g;
        if (u.x === undefined) { u.x = tx; u.z = tz; }
        const halus = Math.min(1, dt * 5);
        u.x += (tx - u.x) * halus; u.z += (tz - u.z) * halus;
        d.position.set(u.x, 0.08 + Math.abs(Math.sin(u.t)) * 0.06, u.z);
        d.rotation.set(0, Math.atan2(-e.uz, e.ux), 0);
        d.updateMatrix();
        badan.setMatrixAt(i, d.matrix);
      }
      badan.instanceMatrix.needsUpdate = true;
    });
    return badan;
  } });
})(window.Kota);
