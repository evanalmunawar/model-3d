// potongan bangunan yang dipakai bersama oleh semua generator
(function (K) {
  const B = K.bagian = {};
  let urut = 0;
  B.quad = (m, a, b, c, d, w) => { m.segitiga(a, b, c, w); m.segitiga(a, c, d, w); };
  // titik pada sisi: s = jarak dari ujung, y = tinggi, o = menonjol keluar
  B.p = (e, s, y, o = 0) => [e.a.x + e.ux * s + e.nx * o, y, e.a.z + e.uz * s + e.nz * o];
  B.panel = (m, e, s0, s1, y0, y1, o, w) =>
    B.quad(m, B.p(e, s0, y0, o), B.p(e, s1, y0, o), B.p(e, s1, y1, o), B.p(e, s0, y1, o), w);
  B.jendela = (m, e, s, y, l, t) => {
    B.panel(m, e, s - l / 2 - 0.08, s + l / 2 + 0.08, y - 0.08, y + t + 0.08, 0.04, K.config.kusen);
    const lampu = K.acak(++urut) < K.config.peluangJendelaNyala ? K.kacaMenyala : m;
    B.panel(lampu, e, s - l / 2, s + l / 2, y, y + t, 0.07, K.config.kaca);
    B.panel(m, e, s - 0.04, s + 0.04, y, y + t, 0.09, K.config.kusen);
  };
  B.pintu = (m, e, s) => {
    B.panel(m, e, s - 0.6, s + 0.6, 0, 2.35, 0.05, K.config.kusen);
    B.panel(m, e, s - 0.5, s + 0.5, 0, 2.25, 0.08, K.config.pintu);
  };
  B.dinding = (m, g, w) => g.sisi.forEach(e => B.panel(m, e, 0, e.pj, 0, g.h, 0, w));
  // jendela di semua sisi; pintu di sisi depan
  B.bukaan = (m, g, { jarak = 3, lebar = 1.1, dariLantai = 0, pintu = true } = {}) => g.sisi.forEach(e => {
    const n = Math.floor(e.pj / jarak) || (e.pj > 1.8 ? 1 : 0);
    const depan = e === g.depan, tengah = Math.floor(n / 2);
    for (let l = dariLantai; l < g.lantai; l++) for (let i = 0; i < n; i++) {
      const s = e.pj * (i + 0.5) / n;
      if (depan && pintu && l === 0 && i === tengah) B.pintu(m, e, s);
      else B.jendela(m, e, s, l * K.config.tinggiLantai + 1, Math.min(lebar, e.pj / n - 0.5), 1.25);
    }
  });
  // atap pelana / limas dengan teritisan; denah yang rumit jadi atap dak
  B.atap = (m, g, jenis, warna, dinding) => {
    const { u0, u1, v0, v1, ux, uz } = g.kotak, o = 0.5, h = g.h;
    if (jenis === 'dak') {
      K.isi(m, g.t, h, K.config.atapDatar);
      g.sisi.forEach(e => B.panel(m, e, 0, e.pj, h, h + 0.6, 0.02, dinding));
      return;
    }
    const P = (u, v, y) => [u * ux - v * uz, y, u * uz + v * ux];
    const tinggi = Math.min(2.8, (v1 - v0) * 0.3), vt = (v0 + v1) / 2;
    const masuk = jenis === 'limas' ? Math.min((v1 - v0) / 2, (u1 - u0) / 2.2) : -o;
    const A = P(u0 - o, v0 - o, h), Bq = P(u1 + o, v0 - o, h), C = P(u1 + o, v1 + o, h), D = P(u0 - o, v1 + o, h);
    const R = P(u0 + masuk, vt, h + tinggi), S = P(u1 - masuk, vt, h + tinggi);
    B.quad(m, A, Bq, S, R, warna);
    B.quad(m, C, D, R, S, warna);
    if (jenis === 'limas') { m.segitiga(D, A, R, warna); m.segitiga(Bq, C, S, warna); }
    else { // tutup segitiga pelana
      m.segitiga(P(u0, v0, h), P(u0, v1, h), P(u0, vt, h + tinggi), dinding);
      m.segitiga(P(u1, v0, h), P(u1, v1, h), P(u1, vt, h + tinggi), dinding);
    }
  };
  // tempel bentuk bawaan three.js ke mesh gabungan
  B.bentuk = (m, geo, x, y, z, w) => {
    const g = geo.toNonIndexed(), a = g.attributes.position;
    for (let i = 0; i < a.count; i += 3)
      m.segitiga(...[0, 1, 2].map(j => [a.getX(i + j) + x, a.getY(i + j) + y, a.getZ(i + j) + z]), w);
  };
  K.tipe = {};
})(window.Kota);
