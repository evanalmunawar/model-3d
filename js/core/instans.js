(function (K) {
  const d = new THREE.Object3D(), c = new THREE.Color();
  // banyak benda serupa = 1 draw call. item: {x,y,z, s, sy, ry, warna}
  K.instans = (geo, warna, item, mat) => {
    const m = new THREE.InstancedMesh(geo, mat || new THREE.MeshLambertMaterial(), item.length);
    item.forEach((o, i) => {
      d.position.set(o.x, o.y, o.z);
      d.rotation.set(0, o.ry || 0, 0);
      d.scale.set(o.s || 1, o.sy || o.s || 1, o.s || 1);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, c.set(o.warna || warna));
    });
    m.frustumCulled = false;
    return m;
  };
  // apakah titik terlalu dekat dengan jalan / selokan
  let ruas;
  K.diJalan = (x, z, jarak) => {
    if (!ruas) {
      ruas = [];
      KOTA_DATA.filter(f => f.p.highway || f.p.waterway).forEach(f => {
        const r = f.p.highway ? (K.config.jalan[f.p.highway] || K.config.jalan.service).lebar / 2 : 1;
        K.geo.garis(f).forEach(l => {
          const t = l.map(K.geo.toMeter);
          for (let i = 1; i < t.length; i++) ruas.push([t[i - 1], t[i], r]);
        });
      });
    }
    return ruas.some(([a, b, r]) => {
      const dx = b.x - a.x, dz = b.z - a.z;
      const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
      return Math.hypot(x - a.x - dx * u, z - a.z - dz * u) < r + jarak;
    });
  };
})(window.Kota);
