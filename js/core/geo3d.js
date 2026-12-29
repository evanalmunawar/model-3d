(function (K) {
  // pengumpul segitiga: semua bentuk jadi 1 mesh supaya ringan
  K.mesh = function () {
    const pos = [], col = [], c = new THREE.Color();
    return {
      segitiga(a, b, d, warna) {
        c.set(warna);
        for (const p of [a, b, d]) { pos.push(p[0], p[1], p[2]); col.push(c.r, c.g, c.b); }
      },
      buat() {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        g.computeVertexNormals();
        return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
      },
    };
  };
  // acak tapi tetap: angka yang sama selalu memberi hasil yang sama
  K.acak = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // datar: isi poligon pada ketinggian y
  K.isi = (m, titik, y, warna) => {
    const v = titik.map(p => new THREE.Vector2(p.x, p.z));
    THREE.ShapeUtils.triangulateShape(v, []).forEach(t =>
      m.segitiga(...t.map(i => [v[i].x, y, v[i].y]), warna));
  };
})(window.Kota);
