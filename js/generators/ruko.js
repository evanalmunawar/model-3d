(function (K) {
  K.tipe.ruko = (m, g) => {
    const C = K.config, B = K.bagian, e = g.depan, w = g.pilih(C.dinding, 4);
    B.dinding(m, g, w);
    B.bukaan(m, g, { dariLantai: 1, jarak: 2.4 });
    const a = 0.3, b = e.pj - 0.3;
    B.panel(m, e, a, b, 0, 2.5, 0.06, C.rolling);
    for (let y = 0.3; y < 2.5; y += 0.3) B.panel(m, e, a, b, y, y + 0.04, 0.08, 0x666d72);
    const warna = g.pilih(C.papan, 8);
    B.quad(m, B.p(e, 0, 3, 0), B.p(e, e.pj, 3, 0), B.p(e, e.pj, 2.6, 1.3), B.p(e, 0, 2.6, 1.3), warna); // kanopi
    B.panel(m, e, a, b, 3.1, 3.8, 0.12, g.pilih(C.papan, 9)); // papan nama
    B.panel(m, e, a + 0.3, b - 0.3, 3.3, 3.6, 0.14, C.kusen);
    B.atap(m, g, 'dak', 0, w);
  };
})(window.Kota);
