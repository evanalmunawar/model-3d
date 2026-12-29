(function (K) {
  const urutan = ['tanah', 'kerikil', 'semen', 'paving', 'aspal'];
  K.permukaan = p => K.config.surface[p.surface] || K.config.tebakan[p.highway] || 'paving';

  K.layers.push({ nama: 'Jalan', buat() {
    const C = K.config, per = {}, marka = K.mesh();
    KOTA_DATA.filter(f => f.p.highway).forEach(f => {
      const r = (C.jalan[f.p.highway] || C.jalan.service).lebar / 2;
      const jenis = K.permukaan(f.p);
      const pos = per[jenis] || (per[jenis] = []);
      const y = 0.04 + r * 0.01 + urutan.indexOf(jenis) * 0.002;
      const tri = (...p) => p.forEach(q => pos.push(q[0], y, q[1]));
      K.geo.garis(f).forEach(line => {
        const t = line.map(K.geo.toMeter);
        // jalan tanah & kerikil: tepinya tidak rata
        const lebar = a => (jenis === 'tanah' || jenis === 'kerikil') ? r * (0.8 + K.acak(a.x + a.z * 3) * 0.35) : r;
        t.forEach((a, i) => {
          const ra = lebar(a);
          for (let s = 0; s < 8; s++) {
            const u = s * Math.PI / 4, v = u + Math.PI / 4;
            tri([a.x, a.z], [a.x + Math.cos(u) * ra, a.z + Math.sin(u) * ra], [a.x + Math.cos(v) * ra, a.z + Math.sin(v) * ra]);
          }
          const b = t[i + 1];
          if (!b) return;
          const rb = lebar(b), pj = Math.hypot(b.x - a.x, b.z - a.z) || 1;
          const ux = (b.x - a.x) / pj, uz = (b.z - a.z) / pj;
          const p = [a.x - uz * ra, a.z + ux * ra], q = [a.x + uz * ra, a.z - ux * ra];
          const s = [b.x - uz * rb, b.z + ux * rb], w = [b.x + uz * rb, b.z - ux * rb];
          tri(p, q, s); tri(q, w, s);
          if (jenis === 'aspal' && r >= 2.5) // marka putus-putus
            for (let d = 2; d + 3 < pj; d += 7) {
              const titik = (j, sisi) => [a.x + ux * j - uz * sisi, y + 0.01, a.z + uz * j + ux * sisi];
              marka.segitiga(titik(d, -0.08), titik(d, 0.08), titik(d + 3, 0.08), 0xe8e8e0);
              marka.segitiga(titik(d, -0.08), titik(d + 3, 0.08), titik(d + 3, -0.08), 0xe8e8e0);
            }
        });
      });
    });
    const grup = new THREE.Group().add(marka.buat());
    for (const jenis in per) {
      const pos = per[jenis], uv = [], normal = [], geo = new THREE.BufferGeometry();
      for (let i = 0; i < pos.length; i += 3) { uv.push(pos[i] / 4, pos[i + 2] / 4); normal.push(0, 1, 0); }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
      grup.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: K.tekstur(jenis), side: THREE.DoubleSide })));
    }
    return grup;
  } });

  // titik jalan terdekat, dipakai saat mulai jalan kaki
  K.jalanTerdekat = (x, z) => {
    let hasil = { x, z }, min = Infinity;
    KOTA_DATA.filter(f => f.p.highway).forEach(f => K.geo.garis(f).forEach(l => l.forEach(c => {
      const p = K.geo.toMeter(c), d = Math.hypot(p.x - x, p.z - z);
      if (d < min && !K.tabrak(p.x, p.z)) { min = d; hasil = p; }
    })));
    return hasil;
  };
})(window.Kota);
