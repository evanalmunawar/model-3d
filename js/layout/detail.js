(function (K) {
  // lahan kosong di depan sisi depan? (bukan bangunan / jalan)
  function lega(e, s0, s1, jauh) {
    return [s0, (s0 + s1) / 2, s1].every(s => {
      const [x, , z] = K.bagian.p(e, s, 0, jauh);
      return !K.tabrak(x, z, 0.2) && !K.diJalan(x, z, 0.2);
    });
  }
  function teras(m, g) {
    const B = K.bagian, e = g.depan, l = Math.min(e.pj, 5), a = (e.pj - l) / 2, b = a + l;
    if (e.pj < 3 || !lega(e, a, b, 1.6)) return;
    B.panel(m, e, a, b, 0, 0.01, 0, 0xbfb6a8);
    B.quad(m, B.p(e, a, 0.12, 0), B.p(e, b, 0.12, 0), B.p(e, b, 0.12, 1.5), B.p(e, a, 0.12, 1.5), 0xbfb6a8); // lantai
    B.quad(m, B.p(e, a, 2.9, 0), B.p(e, b, 2.9, 0), B.p(e, b, 2.55, 1.6), B.p(e, a, 2.55, 1.6), g.pilih(K.config.atapGenteng, 5));
    for (const s of [a + 0.15, b - 0.15]) {
      const [x, , z] = B.p(e, s, 0, 1.4);
      B.bentuk(m, new THREE.BoxGeometry(0.14, 2.6, 0.14), x, 1.3, z, K.config.kusen);
    }
  }
  function pagar(m, g) {
    const B = K.bagian, e = g.depan;
    if (e.pj < 4 || !lega(e, 0, e.pj, 2.8)) return;
    const w = g.pilih([0x3d4448, 0xe9e4d8, 0x2e6f57], 21), tengah = e.pj / 2;
    for (const [s0, s1] of [[0, tengah - 0.9], [tengah + 0.9, e.pj]]) { // celah gerbang
      for (const y of [0.35, 1]) B.panel(m, e, s0, s1, y, y + 0.08, 2.8, w);
      for (let s = s0; s <= s1; s += 0.35) B.panel(m, e, s, s + 0.06, 0, 1.15, 2.81, w);
    }
  }
  function tandon(m, g) {
    const t = g.t, x = t.reduce((s, p) => s + p.x, 0) / t.length, z = t.reduce((s, p) => s + p.z, 0) / t.length;
    // dak: di atas atap; genteng: menara kecil menembus atap
    const dasar = g.tipe === 'ruko' || !g.rapi ? g.h : g.h + 2.6;
    for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]])
      K.bagian.bentuk(m, new THREE.BoxGeometry(0.1, dasar + 1 - g.h, 0.1), x + dx, (g.h + dasar + 1) / 2, z + dz, 0x555555);
    K.bagian.bentuk(m, new THREE.CylinderGeometry(0.7, 0.7, 1.3, 10), x, dasar + 1.65, z, g.pilih(K.config.warnaTandon, 22));
  }
  function ac(m, g) {
    const e = g.sisi.find(s => s !== g.depan && s.pj > 2.5);
    if (!e) return;
    const B = K.bagian, s = e.pj * 0.2, y = (g.lantai - 1) * K.config.tinggiLantai + 2.3;
    B.panel(m, e, s - 0.4, s + 0.4, y, y + 0.55, 0.3, 0xe8ecee);
    B.quad(m, B.p(e, s - 0.4, y + 0.55, 0), B.p(e, s + 0.4, y + 0.55, 0), B.p(e, s + 0.4, y + 0.55, 0.3), B.p(e, s - 0.4, y + 0.55, 0.3), 0xd5dadd);
    B.panel(m, e, s - 0.25, s + 0.25, y + 0.12, y + 0.42, 0.32, 0x8c9499);
  }

  K.layers.push({ nama: 'Detail bangunan', buat() {
    const m = K.mesh(), P = K.config.peluang;
    K.semua.forEach(g => {
      if (g.tipe === 'rumah') {
        if (g.acak(31) < P.teras) teras(m, g);
        if (g.acak(32) < P.pagar) pagar(m, g);
      }
      if (g.tipe !== 'rumah' && g.tipe !== 'ruko') return;
      if (g.luas > 40 && g.acak(33) < P.tandon) tandon(m, g);
      if (g.acak(34) < P.ac) ac(m, g);
    });
    return m.buat();
  } });
})(window.Kota);
