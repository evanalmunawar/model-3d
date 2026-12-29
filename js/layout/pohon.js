(function (K) {
  K.layers.push({ nama: 'Pohon', buat() {
    const semua = [];
    KOTA_DATA.forEach(f => K.geo.garis(f).forEach(l => l.forEach(c => semua.push(K.geo.toMeter(c)))));
    const xs = semua.map(p => p.x), zs = semua.map(p => p.z);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const batang = [], bulat = [], kerucut = [], batangKelapa = [], pelepah = [];
    for (let i = 0, ada = 0; i < 12000 && ada < K.config.jumlahPohon; i++) {
      const x = x0 + K.acak(i) * (x1 - x0), z = z0 + K.acak(i + 0.5) * (z1 - z0);
      if (K.tabrak(x, z, 2) || K.diJalan(x, z, 1.5) || K.terisi.some(t => Math.hypot(t.x - x, t.z - z) < t.r + 1.5)) continue;
      ada++;
      const s = 0.7 + K.acak(i + 7) * 0.7, jenis = K.acak(i + 9);
      const warna = K.config.daun[Math.floor(K.acak(i + 3) * K.config.daun.length)];
      if (jenis < 0.15) { // kelapa
        batangKelapa.push({ x, y: 4 * s, z, s, sy: s });
        for (let p = 0; p < 6; p++) pelepah.push({ x, y: 8 * s, z, s, ry: p * Math.PI / 3, warna });
      } else {
        batang.push({ x, y: 1.2 * s, z, s });
        (jenis < 0.75 ? bulat : kerucut).push({ x, y: (jenis < 0.75 ? 3.6 : 4.2) * s, z, s, warna, ry: jenis * 9 });
      }
    }
    const daunKelapa = new THREE.BoxGeometry(3.4, 0.08, 0.7).rotateZ(-0.3).translate(1.6, -0.3, 0);
    return new THREE.Group().add(
      K.instans(new THREE.CylinderGeometry(0.18, 0.25, 2.4, 6), 0x7a5a3a, batang),
      K.instans(new THREE.IcosahedronGeometry(2, 0), 0xffffff, bulat),
      K.instans(new THREE.ConeGeometry(1.5, 4.5, 7), 0xffffff, kerucut),
      K.instans(new THREE.CylinderGeometry(0.14, 0.24, 8, 6), 0x8b7355, batangKelapa),
      K.instans(daunKelapa, 0xffffff, pelepah));
  } });
})(window.Kota);
