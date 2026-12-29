(function (K) {
  K.layers.push({ nama: 'Jalan', buat() {
    const m = K.mesh(), C = K.config;
    KOTA_DATA.filter(f => f.p.highway).forEach(f => {
      const jenis = C.jalan[f.p.highway] ? f.p.highway : 'service';
      const r = C.jalan[jenis].lebar / 2;
      const warna = r >= 2 ? C.aspal : C.gang;
      const y = 0.04 + r * 0.01; // jalan lebar di atas, biar tidak kedip
      K.geo.garis(f).forEach(line => {
        const t = line.map(K.geo.toMeter);
        t.forEach((a, i) => {
          for (let s = 0; s < 8; s++) { // sambungan bulat
            const u = s * Math.PI / 4, v = u + Math.PI / 4;
            m.segitiga([a.x, y, a.z], [a.x + Math.cos(u) * r, y, a.z + Math.sin(u) * r], [a.x + Math.cos(v) * r, y, a.z + Math.sin(v) * r], warna);
          }
          const b = t[i + 1];
          if (!b) return;
          const pj = Math.hypot(b.x - a.x, b.z - a.z) || 1;
          const nx = -(b.z - a.z) / pj * r, nz = (b.x - a.x) / pj * r;
          const p = [a.x + nx, y, a.z + nz], q = [a.x - nx, y, a.z - nz];
          const s = [b.x + nx, y, b.z + nz], w = [b.x - nx, y, b.z - nz];
          m.segitiga(p, q, s, warna); m.segitiga(q, w, s, warna);
        });
      });
    });
    return m.buat();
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
