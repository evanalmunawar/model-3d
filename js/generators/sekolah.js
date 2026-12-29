(function (K) {
  K.tipe.sekolah = (m, g) => {
    const B = K.bagian, w = 0xf1ead2;
    B.dinding(m, g, w);
    g.sisi.forEach(e => B.panel(m, e, 0, e.pj, 0, 0.9, 0.03, 0x2e6f57));
    B.bukaan(m, g, { jarak: 2.6, lebar: 1.6 });
    B.atap(m, g, g.rapi ? 'limas' : 'dak', 0x9c4228, w);
    const e = g.depan, [x, , z] = B.p(e, e.pj / 2, 0, 2.5); // tiang bendera
    B.bentuk(m, new THREE.CylinderGeometry(0.06, 0.06, 7, 6), x, 3.5, z, 0xdddddd);
    B.quad(m, [x, 7, z], [x + 1.4, 7, z], [x + 1.4, 6.55, z], [x, 6.55, z], 0xc0392b);
    B.quad(m, [x, 6.55, z], [x + 1.4, 6.55, z], [x + 1.4, 6.1, z], [x, 6.1, z], 0xffffff);
  };
})(window.Kota);
