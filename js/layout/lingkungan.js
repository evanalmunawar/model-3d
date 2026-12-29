(function (K) {
  // balok yang menghadap arah tertentu: s = sepanjang, o = ke depan
  function balok(m, e, s0, s1, y0, y1, o0, o1, w) {
    const B = K.bagian;
    B.panel(m, e, s0, s1, y0, y1, o0, w);
    B.panel(m, e, s0, s1, y0, y1, o1, w);
    for (const s of [s0, s1]) B.quad(m, B.p(e, s, y0, o0), B.p(e, s, y0, o1), B.p(e, s, y1, o1), B.p(e, s, y1, o0), w);
    B.quad(m, B.p(e, s0, y1, o0), B.p(e, s1, y1, o0), B.p(e, s1, y1, o1), B.p(e, s0, y1, o1), w);
  }
  const kosong = (x, z, r) => [[0, 0], [r, r], [-r, r], [r, -r], [-r, -r]].every(([a, b]) => !K.tabrak(x + a, z + b) && !K.diJalan(x + a, z + b, 0.1))
    && !K.terisi.some(t => Math.hypot(t.x - x, t.z - z) < t.r + r);

  // cari tempat acak di pinggir jalan
  function pinggir(jumlah, jauh, r, benih, pasang) {
    const ruas = [];
    KOTA_DATA.filter(f => f.t === 'LineString' && ['tertiary', 'residential', 'living_street'].includes(f.p.highway)).forEach(f => {
      const t = f.c.map(K.geo.toMeter), lebar = K.config.jalan[f.p.highway].lebar;
      for (let i = 1; i < t.length; i++) ruas.push([t[i - 1], t[i], lebar / 2]);
    });
    for (let i = 0, n = 0; i < 3000 && n < jumlah && ruas.length; i++) {
      const [a, b, setengah] = ruas[Math.floor(K.acak(benih + i) * ruas.length)];
      const pj = Math.hypot(b.x - a.x, b.z - a.z);
      if (pj < 3) continue;
      const u = K.acak(benih + i + 0.4), sisi = K.acak(benih + i + 0.7) < 0.5 ? 1 : -1;
      const ux = (b.x - a.x) / pj * sisi, uz = (b.z - a.z) / pj * sisi, nx = uz, nz = -ux;
      // depan (n) menghadap jalan
      const x = a.x + (b.x - a.x) * u - nx * (setengah + jauh), z = a.z + (b.z - a.z) * u - nz * (setengah + jauh);
      if (!kosong(x, z, r)) continue;
      K.terisi.push({ x, z, r: r + 1 });
      pasang({ a: { x, z }, ux, uz, nx, nz }, n++);
    }
  }

  function lapangan(m) {
    let ada = 0;
    for (let i = 0; i < 4000 && ada < K.config.jumlahLapangan; i++) {
      const x = (K.acak(i + 900) - 0.5) * 1000, z = (K.acak(i + 901) - 0.5) * 1100;
      if (K.terisi.some(t => Math.hypot(t.x - x, t.z - z) < 120)) continue;
      let lega = true;
      for (let dx = -12; dx <= 12 && lega; dx += 3)
        for (let dz = -8; dz <= 8 && lega; dz += 4) lega = !K.tabrak(x + dx, z + dz) && !K.diJalan(x + dx, z + dz, 1);
      if (!lega) continue;
      ada++;
      K.terisi.push({ x, z, r: 15 });
      const e = { a: { x, z }, ux: 1, uz: 0, nx: 0, nz: 1 };
      const datar = (s0, s1, o0, o1, y, w) => K.bagian.quad(m, K.bagian.p(e, s0, y, o0), K.bagian.p(e, s1, y, o0), K.bagian.p(e, s1, y, o1), K.bagian.p(e, s0, y, o1), w);
      datar(-12, 12, -8, 8, 0, 0xa8894f);
      for (const o of [-7, 7]) datar(-11, 11, o - 0.08, o + 0.08, 0.02, 0xffffff);
      for (const s of [-11, 0, 11]) datar(s - 0.08, s + 0.08, -7, 7, 0.02, 0xffffff);
      for (const s of [-11, 11]) { // gawang
        for (const o of [-2, 2]) balok(m, e, s - 0.06, s + 0.06, 0, 2, o - 0.06, o + 0.06, 0xffffff);
        balok(m, e, s - 0.06, s + 0.06, 1.94, 2.06, -2, 2, 0xffffff);
      }
    }
  }

  K.layers.push({ nama: 'Lingkungan', buat() {
    const m = K.mesh(), lampu = K.mesh(), pilih = (a, n) => a[Math.floor(K.acak(n) * a.length)];
    lapangan(m);
    pinggir(K.config.jumlahWarung, 2.2, 1.4, 100, (e, n) => {
      const atap = pilih([0x2f7fc1, 0xd9534f, 0x2e9e5b, 0x8c9499], n + 5);
      balok(m, e, -1.4, 1.4, 0, 2.2, -1.2, -0.9, 0xc8a878);   // dinding belakang
      balok(m, e, -1.4, 1.4, 0, 0.9, 0.3, 0.7, 0x8a5a32);     // meja
      for (const s of [-1.35, 1.25]) balok(m, e, s, s + 0.1, 0, 2.2, 0.6, 0.7, 0x6b4226);
      balok(m, e, -1.6, 1.6, 2.2, 2.34, -1.3, 1.1, atap);
      balok(m, e, -1.2, 1.2, 1.85, 2.2, 1, 1.08, 0xf5e6a8);   // spanduk
      for (let s = -1.1; s < 1.1; s += 0.35) balok(m, e, s, s + 0.2, 0.9, 1.2, 0.4, 0.6, pilih([0xe0a100, 0xc0392b, 0x3b7dd8], n + s));
      balok(m, e, -0.8, 0.8, 0, 0.45, 1.1, 1.45, 0x6b4226);   // bangku
      balok(lampu, e, -0.1, 0.1, 1.9, 2.1, 0.2, 0.4, 0xfff0b0);
    });
    pinggir(K.config.jumlahGerobak, 0.9, 0.6, 500, (e, n) => {
      const w = pilih([0x1f8a70, 0xc0392b, 0x2255aa], n + 3);
      balok(m, e, -0.8, 0.8, 0.45, 1.1, -0.35, 0.35, w);
      balok(m, e, -0.75, 0.75, 1.15, 1.6, -0.3, 0.3, 0xbfe0e8); // kaca
      balok(m, e, -0.9, 0.9, 2, 2.1, -0.45, 0.45, w);
      for (const s of [-0.75, 0.69]) balok(m, e, s, s + 0.06, 1.1, 2, -0.3, -0.24, 0x555555);
      for (const s of [-0.6, 0.3]) balok(m, e, s, s + 0.35, 0, 0.45, -0.4, 0.4, 0x222222);
    });
    const nyala = lampu.buat();
    K.nyala.push(n => nyala.material.emissive.set(0xffc861).multiplyScalar(n));
    return new THREE.Group().add(m.buat(), nyala);
  } });
})(window.Kota);
