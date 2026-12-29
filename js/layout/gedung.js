(function (K) {
  const petak = new Map(), UK = 25; // grid untuk cek tabrakan
  function didalam(x, z, t) {
    let ada = false;
    for (let i = 0, j = t.length - 1; i < t.length; j = i++)
      if ((t[i].z > z) !== (t[j].z > z) && x < (t[j].x - t[i].x) * (z - t[i].z) / (t[j].z - t[i].z) + t[i].x) ada = !ada;
    return ada;
  }
  K.tabrak = (x, z, r = 0.35) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) =>
    (petak.get(Math.floor((x + a) / UK) + ',' + Math.floor((z + b) / UK)) || []).some(t => didalam(x + a, z + b, t)));

  // ruas jalan, untuk menentukan sisi depan bangunan
  function ruasJalan() {
    const r = [];
    KOTA_DATA.filter(f => f.p.highway).forEach(f => K.geo.garis(f).forEach(l => {
      const t = l.map(K.geo.toMeter);
      for (let i = 1; i < t.length; i++) r.push([t[i - 1], t[i], f.p.highway]);
    }));
    return r;
  }
  function jarakKe(x, z, [a, b]) {
    const dx = b.x - a.x, dz = b.z - a.z;
    const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - a.x - dx * u, z - a.z - dz * u);
  }
  // hitung bentuk dasar satu tapak: sisi, sisi depan, kotak pembungkus
  function siapkan(f, ring, n, jalan) {
    const t = ring.slice(0, -1).map(K.geo.toMeter);
    if (t.length < 3) return;
    let luas = 0;
    t.forEach((a, i) => { const b = t[(i + 1) % t.length]; luas += a.x * b.z - b.x * a.z; });
    if (luas < 0) t.reverse();
    luas = Math.abs(luas) / 2;
    const sisi = t.map((a, i) => {
      const b = t[(i + 1) % t.length], pj = Math.hypot(b.x - a.x, b.z - a.z) || 0.001;
      const ux = (b.x - a.x) / pj, uz = (b.z - a.z) / pj;
      return { a, b, pj, ux, uz, nx: uz, nz: -ux };
    });
    let depan = sisi[0], jarak = Infinity, jenisJalan;
    sisi.filter(e => e.pj > 2.5).forEach(e => {
      const x = (e.a.x + e.b.x) / 2 + e.nx, z = (e.a.z + e.b.z) / 2 + e.nz;
      jalan.forEach(r => { const d = jarakKe(x, z, r); if (d < jarak) { jarak = d; depan = e; jenisJalan = r[2]; } });
    });
    const { ux, uz } = sisi.reduce((p, e) => e.pj > p.pj ? e : p);
    const us = t.map(p => p.x * ux + p.z * uz), vs = t.map(p => p.z * ux - p.x * uz);
    const kotak = { u0: Math.min(...us), u1: Math.max(...us), v0: Math.min(...vs), v1: Math.max(...vs), ux, uz };
    const rapi = luas / ((kotak.u1 - kotak.u0) * (kotak.v1 - kotak.v0)) > 0.7;
    const acak = k => K.acak(n + k * 17.3);
    return { f, t, sisi, depan, jarak, jenisJalan, luas, kotak, rapi, acak,
      pilih: (a, k) => a[Math.floor(acak(k) * a.length)] };
  }

  K.layers.push({ nama: 'Gedung', buat() {
    const m = K.mesh(), C = K.config, jalan = ruasJalan(), semua = [];
    KOTA_DATA.filter(f => f.p.building).forEach((f, n) => {
      (f.t === 'MultiPolygon' ? f.c.map(p => p[0]) : [f.c[0]]).forEach(ring => {
        const g = siapkan(f, ring, n, jalan);
        if (g) semua.push(g);
      });
    });

    semua.forEach(g => {
      const ramai = ['tertiary', 'residential'].includes(g.jenisJalan) && g.jarak < 12;
      g.tipe = g.f.p.building === 'school' ? 'sekolah'
        : /masjid|mus+h?ol+a/i.test(g.f.p.name || '') ? 'masjid'
        : ramai && g.luas > 35 && g.luas < 300 && g.depan.pj > 3 && g.acak(2) < C.peluangRuko ? 'ruko' : 'rumah';
    });
    // lengkapi masjid secara acak (tapi tetap) kalau datanya kurang
    const calon = semua.filter(g => g.tipe === 'rumah' && g.rapi && g.luas > 120 && g.luas < 450)
      .sort((a, b) => a.acak(11) - b.acak(11));
    calon.slice(0, Math.max(0, C.jumlahMasjid - semua.filter(g => g.tipe === 'masjid').length))
      .forEach(g => g.tipe = 'masjid');

    K.kacaMenyala = K.mesh();
    semua.forEach(g => {
      g.lantai = parseInt(g.f.p['building:levels'])
        || (g.tipe === 'ruko' || g.tipe === 'masjid' || g.acak(1) > 0.85 ? 2 : 1);
      g.h = g.lantai * C.tinggiLantai + (g.tipe === 'ruko' ? 0.8 : 0.2);
      K.tipe[g.tipe](m, g);

      const xs = g.t.map(p => p.x), zs = g.t.map(p => p.z);
      for (let i = Math.floor(Math.min(...xs) / UK); i <= Math.floor(Math.max(...xs) / UK); i++)
        for (let j = Math.floor(Math.min(...zs) / UK); j <= Math.floor(Math.max(...zs) / UK); j++) {
          const k = i + ',' + j;
          if (!petak.has(k)) petak.set(k, []);
          petak.get(k).push(g.t);
        }
    });
    K.semua = semua;
    K.statistik = semua.reduce((s, g) => (s[g.tipe] = (s[g.tipe] || 0) + 1, s), {});
    const jendela = K.kacaMenyala.buat();
    K.nyala.push(n => jendela.material.emissive.set(0xffc861).multiplyScalar(n));
    return new THREE.Group().add(m.buat(), jendela);
  } });
})(window.Kota);
