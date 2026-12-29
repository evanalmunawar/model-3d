(function (K) {
  K.layers.push({ nama: 'Gedung', buat() {
    const arr = [], G = K.geo;
    KOTA_DATA.filter(f => f.p.building).forEach(f => G.garis(f).forEach(line => {
      const t = line.map(G.toMeter);
      for (let i = 1; i < t.length; i++) G.segmen(arr, t[i - 1], t[i], 0.05);
    }));
    return G.buat(arr, K.config.gedung);
  } });
})(window.Kota);
