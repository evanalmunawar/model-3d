(function (K) {
  K.layers.push({ nama: 'Jalan', buat() {
    const grup = new THREE.Group(), G = K.geo, per = {};
    KOTA_DATA.filter(f => f.p.highway).forEach(f => {
      const jenis = K.config.jalan[f.p.highway] ? f.p.highway : 'service';
      const setengah = K.config.jalan[jenis].lebar / 2;
      const arr = per[jenis] || (per[jenis] = []);
      G.garis(f).forEach(line => {
        const t = line.map(G.toMeter);
        for (let i = 1; i < t.length; i++) {
          const a = t[i - 1], b = t[i];
          const pj = Math.hypot(b.x - a.x, b.z - a.z) || 1;
          const nx = -(b.z - a.z) / pj * setengah, nz = (b.x - a.x) / pj * setengah;
          for (const s of [1, -1]) // dua tepi jalan
            G.segmen(arr, { x: a.x + nx * s, z: a.z + nz * s }, { x: b.x + nx * s, z: b.z + nz * s }, 0.1);
        }
      });
    });
    for (const j in per) grup.add(G.buat(per[j], K.config.jalan[j].warna));
    return grup;
  } });
})(window.Kota);
