(function (K) {
  // jaringan jalan: titik yang sama = persimpangan
  const jaringan = K.jaringan = () => {
    const simpul = new Map(), ruas = [];
    const ambil = c => {
      const k = c.join();
      if (!simpul.has(k)) simpul.set(k, { ...K.geo.toMeter(c), keluar: [] });
      return simpul.get(k);
    };
    KOTA_DATA.filter(f => f.t === 'LineString' && f.p.highway).forEach(f => {
      for (let i = 1; i < f.c.length; i++) {
        const a = ambil(f.c[i - 1]), b = ambil(f.c[i]), pj = Math.hypot(b.x - a.x, b.z - a.z);
        if (pj < 0.1) continue;
        for (const [dari, ke] of [[a, b], [b, a]]) {
          const e = { dari, ke, pj, jenis: f.p.highway, ux: (ke.x - dari.x) / pj, uz: (ke.z - dari.z) / pj };
          dari.keluar.push(e);
          ruas.push(e);
        }
      }
    });
    return ruas;
  };
  // keramaian menurut jam (0..1)
  const ramai = j => j < 4.5 ? 0.12 : j < 9 ? 1 : j < 15.5 ? 0.6 : j < 19 ? 1 : j < 22 ? 0.55 : 0.25;

  K.layers.push({ nama: 'Kendaraan', buat() {
    const grup = new THREE.Group(), ruas = jaringan(), d = new THREE.Object3D(), c = new THREE.Color();
    let malam = 0, urut = 0;
    const armada = Object.entries(K.config.kendaraan).map(([nama, cfg]) => {
      const model = K.model[nama], boleh = ruas.filter(e => cfg.jalan.includes(e.jenis));
      const jumlah = boleh.length ? cfg.jumlah : 0;
      const badan = new THREE.InstancedMesh(model.geo(), new THREE.MeshLambertMaterial({ vertexColors: true }), jumlah);
      const lampu = (warna) => new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.14, 0.18), new THREE.MeshBasicMaterial({ color: warna }), jumlah * 2);
      const depan = lampu(0xfff6c8), belakang = lampu(0xff2a1a);
      const unit = Array.from({ length: jumlah }, (_, i) => {
        badan.setColorAt(i, c.set(cfg.warna[i % cfg.warna.length]));
        const e = boleh[Math.floor(Math.random() * boleh.length)];
        return { e, s: Math.random() * e.pj, v: cfg.kecepatan * (0.8 + Math.random() * 0.4), id: urut++, panjang: K.config.panjang[nama] };
      });
      [badan, depan, belakang].forEach(m => { m.frustumCulled = false; grup.add(m); });
      return { cfg, model, unit, badan, depan, belakang };
    });
    K.nyala.push(n => malam = n);

    K.perbarui.push(dt => {
      if (!grup.visible) return;
      K.antre.susun(armada.flatMap(a => a.unit.slice(0, Math.round(a.unit.length * ramai(K.jam)))));
      armada.forEach(a => {
        const aktif = Math.round(a.unit.length * ramai(K.jam));
        const [xd, xb, y, z] = a.model.lampu;
        for (let i = 0; i < aktif; i++) {
          const u = a.unit[i];
          u.s += u.v * dt * K.antre.laju(u, dt);
          while (u.s > u.e.pj) { // sampai simpul: pilih jalan berikutnya
            u.s -= u.e.pj;
            const semua = u.e.ke.keluar.filter(e => a.cfg.jalan.includes(e.jenis));
            const maju = semua.filter(e => e.ke !== u.e.dari);
            const pilihan = maju.length ? maju : semua; // jalan buntu: putar balik
            u.e = pilihan[Math.floor(Math.random() * pilihan.length)];
          }
          const e = u.e, geser = (K.config.jalan[e.jenis] || K.config.jalan.service).lebar * 0.22; // lajur kiri
          const tx = e.dari.x + e.ux * u.s + e.uz * geser, tz = e.dari.z + e.uz * u.s - e.ux * geser;
          const arah = Math.atan2(-e.uz, e.ux), halus = Math.min(1, dt * 8);
          if (u.x === undefined) { u.x = tx; u.z = tz; u.arah = arah; }
          u.x += (tx - u.x) * halus;
          u.z += (tz - u.z) * halus;
          u.arah += Math.atan2(Math.sin(arah - u.arah), Math.cos(arah - u.arah)) * halus;
          d.position.set(u.x, 0.1, u.z);
          d.rotation.set(0, u.arah, 0);
          d.updateMatrix();
          a.badan.setMatrixAt(i, d.matrix);
          const cos = Math.cos(u.arah), sin = Math.sin(u.arah);
          [[a.depan, xd], [a.belakang, xb]].forEach(([m, x]) => [-z, z].forEach((samping, k) => {
            d.position.set(u.x + x * cos + samping * sin, y, u.z - x * sin + samping * cos);
            d.updateMatrix();
            m.setMatrixAt(i * 2 + k, d.matrix);
          }));
        }
        a.badan.count = aktif;
        a.depan.count = a.belakang.count = aktif * 2;
        a.depan.visible = a.belakang.visible = !!malam;
        [a.badan, a.depan, a.belakang].forEach(m => m.instanceMatrix.needsUpdate = true);
      });
    });
    return grup;
  } });
})(window.Kota);
