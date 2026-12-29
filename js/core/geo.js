(function (K) {
  const pusat = (() => {
    let a = 180, b = -180, c = 90, d = -90;
    const cek = p => typeof p[0] === 'number'
      ? (a = Math.min(a, p[0]), b = Math.max(b, p[0]), c = Math.min(c, p[1]), d = Math.max(d, p[1]))
      : p.forEach(cek);
    KOTA_DATA.forEach(f => cek(f.c));
    return [(a + b) / 2, (c + d) / 2];
  })();
  const skalaX = 111320 * Math.cos(pusat[1] * Math.PI / 180);

  K.geo = {
    // [bujur, lintang] -> meter; utara = -Z
    toMeter: ([lon, lat]) => ({ x: (lon - pusat[0]) * skalaX, z: -(lat - pusat[1]) * 110574 }),
    // daftar garis (tiap garis = daftar koordinat) dari sebuah feature
    garis(f) {
      if (f.t === 'LineString') return [f.c];
      if (f.t === 'Polygon' || f.t === 'MultiLineString') return f.c;
      if (f.t === 'MultiPolygon') return f.c.flat();
      return [];
    },
    segmen(arr, p, q, y) { arr.push(p.x, y, p.z, q.x, y, q.z); },
    // gabungkan ribuan garis jadi 1 objek supaya ringan
    buat(arr, warna) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: warna }));
    },
  };
})(window.Kota);
