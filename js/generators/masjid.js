(function (K) {
  K.tipe.masjid = (m, g) => {
    const B = K.bagian, w = 0xf6f4ec, hijau = 0x1f8a70, emas = 0xd9a520;
    B.dinding(m, g, w);
    B.bukaan(m, g, { jarak: 2.6, lebar: 0.9 });
    B.atap(m, g, 'dak', 0, hijau);
    const { u0, u1, v0, v1, ux, uz } = g.kotak, u = (u0 + u1) / 2, v = (v0 + v1) / 2;
    const x = u * ux - v * uz, z = u * uz + v * ux, r = Math.max(2, Math.min(u1 - u0, v1 - v0) * 0.32);
    B.bentuk(m, new THREE.CylinderGeometry(r, r, 1.2, 16), x, g.h + 0.6, z, w);
    B.bentuk(m, new THREE.SphereGeometry(r * 1.05, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), x, g.h + 1.2, z, hijau);
    B.bentuk(m, new THREE.ConeGeometry(0.25, 1.4, 8), x, g.h + 1.2 + r * 1.05 + 0.6, z, emas);
    const p = g.t[0], t = g.h + 8; // menara
    B.bentuk(m, new THREE.CylinderGeometry(0.7, 0.9, t, 8), p.x, t / 2, p.z, w);
    B.bentuk(m, new THREE.CylinderGeometry(1.1, 1.1, 0.3, 8), p.x, t - 1.5, p.z, hijau);
    B.bentuk(m, new THREE.ConeGeometry(0.95, 2.2, 8), p.x, t + 1.1, p.z, hijau);
  };
})(window.Kota);
