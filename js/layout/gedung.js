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

  K.layers.push({ nama: 'Gedung', buat() {
    const m = K.mesh(), C = K.config, pilih = (a, n) => a[Math.floor(K.acak(n) * a.length)];
    KOTA_DATA.filter(f => f.p.building).forEach((f, n) => {
      const luar = f.t === 'MultiPolygon' ? f.c.map(p => p[0]) : [f.c[0]];
      luar.forEach(ring => {
        const t = ring.slice(0, -1).map(K.geo.toMeter);
        if (t.length < 3) return;
        let luas = 0;
        t.forEach((a, i) => { const b = t[(i + 1) % t.length]; luas += a.x * b.z - b.x * a.z; });
        luas = Math.abs(luas) / 2;
        const lantai = parseInt(f.p['building:levels']) || (f.p.building === 'school' || (luas > 200 && K.acak(n + 1) > 0.5) || K.acak(n + 2) > 0.85 ? 2 : 1);
        const h = lantai * C.tinggiLantai + K.acak(n + 3) * 0.8;
        const dinding = pilih(C.dinding, n + 4);
        const genteng = luas < 350 && t.length <= 8;
        const cx = t.reduce((s, p) => s + p.x, 0) / t.length, cz = t.reduce((s, p) => s + p.z, 0) / t.length;
        const atap = pilih(C.atapGenteng, n + 5);
        const puncak = [cx, h + Math.min(2.8, Math.sqrt(luas) * 0.22), cz];
        t.forEach((a, i) => {
          const b = t[(i + 1) % t.length];
          m.segitiga([a.x, 0, a.z], [b.x, 0, b.z], [b.x, h, b.z], dinding);
          m.segitiga([a.x, 0, a.z], [b.x, h, b.z], [a.x, h, a.z], dinding);
          if (genteng) m.segitiga([a.x, h, a.z], [b.x, h, b.z], puncak, atap);
        });
        if (!genteng) K.isi(m, t, h, C.atapDatar);
        const xs = t.map(p => p.x), zs = t.map(p => p.z);
        for (let i = Math.floor(Math.min(...xs) / UK); i <= Math.floor(Math.max(...xs) / UK); i++)
          for (let j = Math.floor(Math.min(...zs) / UK); j <= Math.floor(Math.max(...zs) / UK); j++) {
            const k = i + ',' + j;
            if (!petak.has(k)) petak.set(k, []);
            petak.get(k).push(t);
          }
      });
    });
    return m.buat();
  } });
})(window.Kota);
