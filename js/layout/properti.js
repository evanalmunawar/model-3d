(function (K) {
  // titik-titik di tepi jalan setiap `jarak` meter, per ruas jalan
  function tepi(jenis, jarak, sisi) {
    return KOTA_DATA.filter(f => f.t === 'LineString' && jenis.includes(f.p.highway)).map(f => {
      const t = f.c.map(K.geo.toMeter), r = K.config.jalan[f.p.highway].lebar / 2 + 0.5, hasil = [];
      let sisa = jarak / 2;
      for (let i = 1; i < t.length; i++) {
        const a = t[i - 1], b = t[i], pj = Math.hypot(b.x - a.x, b.z - a.z);
        if (!pj) continue;
        const ux = (b.x - a.x) / pj, uz = (b.z - a.z) / pj;
        for (; sisa < pj; sisa += jarak) {
          const x = a.x + ux * sisa - uz * r * sisi, z = a.z + uz * sisa + ux * r * sisi;
          if (!K.tabrak(x, z, 0.2)) hasil.push({ x, z, ry: -Math.atan2(uz, ux), ux, uz, sisi });
        }
        sisa -= pj;
      }
      return hasil;
    });
  }

  K.layers.push({ nama: 'Tiang listrik', buat() {
    const tiang = [], palang = [], kabel = [];
    tepi(['tertiary', 'residential', 'living_street'], K.config.jarakTiang, 1).forEach(ruas => ruas.forEach((p, i) => {
      tiang.push({ x: p.x, y: 4, z: p.z });
      palang.push({ x: p.x, y: 7.6, z: p.z, ry: p.ry });
      const q = ruas[i - 1];
      if (!q || Math.hypot(p.x - q.x, p.z - q.z) > K.config.jarakTiang * 1.5) return;
      const tengah = { x: (p.x + q.x) / 2, y: 7, z: (p.z + q.z) / 2 }; // kabel melendut
      for (const g of [-0.5, 0.5]) for (const u of [q, p])
        kabel.push(u.x - u.uz * g, 7.65, u.z + u.ux * g, tengah.x - u.uz * g, tengah.y, tengah.z + u.ux * g);
    }));
    return new THREE.Group().add(
      K.instans(new THREE.CylinderGeometry(0.1, 0.15, 8, 6), 0x6d6a66, tiang),
      K.instans(new THREE.BoxGeometry(0.1, 0.1, 1.3), 0x4a4845, palang),
      K.geo.buat(kabel, 0x222222));
  } });

  K.layers.push({ nama: 'Lampu jalan', buat() {
    const tiang = [], lengan = [], lampu = [];
    tepi(['tertiary', 'residential'], K.config.jarakLampu, -1).flat().forEach(p => {
      // arah dari tiang ke jalan
      const dx = p.uz * p.sisi, dz = -p.ux * p.sisi;
      tiang.push({ x: p.x, y: 2.75, z: p.z });
      lengan.push({ x: p.x + dx * 0.5, y: 5.5, z: p.z + dz * 0.5, ry: Math.atan2(-dz, dx) });
      lampu.push({ x: p.x + dx, y: 5.4, z: p.z + dz });
    });
    const bohlam = new THREE.MeshBasicMaterial();
    const sorot = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false });
    const kolam = K.instans(new THREE.CircleGeometry(5, 20).rotateX(-Math.PI / 2), 0xffc861,
      lampu.map(p => ({ x: p.x, y: 0.2, z: p.z })), sorot);
    K.nyala.push(n => { bohlam.color.set(n ? 0xffffff : 0x777777); kolam.visible = !!n; });
    return new THREE.Group().add(kolam,
      K.instans(new THREE.CylinderGeometry(0.07, 0.11, 5.5, 6), 0x2f3b40, tiang),
      K.instans(new THREE.BoxGeometry(1, 0.08, 0.08), 0x2f3b40, lengan),
      K.instans(new THREE.SphereGeometry(0.22, 8, 6), 0xffe9a8, lampu, bohlam));
  } });
})(window.Kota);
