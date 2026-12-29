(function (K) {
  K.layers.push({ nama: 'Air & selokan', buat() {
    const arr = [], G = K.geo;
    KOTA_DATA.filter(f => f.p.waterway || f.p.natural === 'water').forEach(f => G.garis(f).forEach(line => {
      const t = line.map(G.toMeter);
      for (let i = 1; i < t.length; i++) G.segmen(arr, t[i - 1], t[i], 0.15);
    }));
    return G.buat(arr, K.config.air);
  } });
})(window.Kota);
