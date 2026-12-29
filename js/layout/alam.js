(function (K) {
  K.layers.push({ nama: 'Air & selokan', buat() {
    const m = K.mesh(), G = K.geo, B = K.bagian, jalan = [];
    KOTA_DATA.filter(f => f.p.highway).forEach(f => G.garis(f).forEach(l => {
      const t = l.map(G.toMeter), r = (K.config.jalan[f.p.highway] || K.config.jalan.service).lebar / 2;
      for (let i = 1; i < t.length; i++) jalan.push([t[i - 1], t[i], r]);
    }));
    const diJalan = (x, z) => jalan.some(([a, b, r]) => {
      const dx = b.x - a.x, dz = b.z - a.z;
      const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
      return Math.hypot(x - a.x - dx * u, z - a.z - dz * u) < r;
    });
    KOTA_DATA.filter(f => f.p.waterway || f.p.natural === 'water').forEach(f => G.garis(f).forEach(line => {
      const t = line.map(G.toMeter);
      if (f.t === 'Polygon') return K.isi(m, t.slice(0, -1), 0.02, K.config.air);
      for (let i = 1; i < t.length; i++) {
        const a = t[i - 1], b = t[i], pj = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        const ux = (b.x - a.x) / pj, uz = (b.z - a.z) / pj, e = { a, ux, uz, nx: uz, nz: -ux };
        for (let s = 0; s < pj; s += 2) { // potongan 2 m, dilewati kalau tertimpa jalan
          const s1 = Math.min(pj, s + 2), [x, , z] = B.p(e, (s + s1) / 2, 0);
          if (diJalan(x, z)) continue;
          B.quad(m, B.p(e, s, 0, -0.45), B.p(e, s1, 0, -0.45), B.p(e, s1, 0, 0.45), B.p(e, s, 0, 0.45), 0x2f5d63);
          for (const o of [-0.55, 0.55]) { // bibir beton
            for (const k of [o - 0.1, o + 0.1]) B.panel(m, e, s, s1, -0.1, 0.25, k, 0xaaa79e);
            B.quad(m, B.p(e, s, 0.25, o - 0.1), B.p(e, s1, 0.25, o - 0.1), B.p(e, s1, 0.25, o + 0.1), B.p(e, s, 0.25, o + 0.1), 0xc4c1b8);
          }
        }
      }
    }));
    return m.buat();
  } });
})(window.Kota);
