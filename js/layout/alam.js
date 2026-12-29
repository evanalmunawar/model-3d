(function (K) {
  K.layers.push({ nama: 'Air & selokan', buat() {
    const g = new THREE.Group(), m = K.mesh(), garis = [], G = K.geo;
    KOTA_DATA.filter(f => f.p.waterway || f.p.natural === 'water').forEach(f => G.garis(f).forEach(line => {
      const t = line.map(G.toMeter);
      if (f.t === 'Polygon') K.isi(m, t.slice(0, -1), 0.02, K.config.air);
      else for (let i = 1; i < t.length; i++) G.segmen(garis, t[i - 1], t[i], 0.15);
    }));
    g.add(m.buat(), G.buat(garis, K.config.air));
    return g;
  } });
})(window.Kota);
