// bentuk kendaraan dari kotak & silinder; depan = sumbu +x
(function (K) {
  const gabung = K.gabung = bagian => {
    const pos = [], nor = [], col = [], c = new THREE.Color();
    bagian.forEach(([geo, warna]) => {
      const g = geo.toNonIndexed();
      c.set(warna);
      pos.push(...g.attributes.position.array);
      nor.push(...g.attributes.normal.array);
      for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
    });
    const h = new THREE.BufferGeometry();
    h.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    h.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    h.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return h;
  }
  const kotak = (p, t, l, x, y, z, w) => [new THREE.BoxGeometry(p, t, l).translate(x, y, z), w];
  const roda = (r, x, z, tebal = 0.14) => [new THREE.CylinderGeometry(r, r, tebal, 10).rotateX(Math.PI / 2).translate(x, r, z), 0x151515];
  const orang = (x, y) => [kotak(0.3, 0.65, 0.42, x, y, 0, 0x34425e), kotak(0.28, 0.28, 0.28, x + 0.03, y + 0.48, 0, 0x222222)];

  // lampu = [x depan, x belakang, tinggi, setengah jarak kiri-kanan]
  K.model = {
    motor: { lampu: [0.85, -0.85, 0.75, 0], geo: () => gabung([
      roda(0.3, 0.62, 0), roda(0.3, -0.62, 0),
      kotak(1.1, 0.35, 0.32, 0, 0.6, 0, 0xffffff), kotak(0.12, 0.5, 0.55, 0.55, 0.85, 0, 0xffffff),
      ...orang(-0.15, 1.1)]) },
    mobil: { lampu: [1.86, -1.86, 0.75, 0.55], geo: () => gabung([
      ...[1.2, -1.2].flatMap(x => [roda(0.34, x, 0.75, 0.22), roda(0.34, x, -0.75, 0.22)]),
      kotak(3.7, 0.65, 1.65, 0, 0.72, 0, 0xffffff), kotak(2, 0.6, 1.55, -0.3, 1.33, 0, 0xffffff),
      kotak(2.04, 0.38, 1.4, -0.3, 1.38, 0, 0x26333d), kotak(1.7, 0.38, 1.58, -0.3, 1.38, 0, 0x26333d)]) },
    angkot: { lampu: [1.96, -1.96, 0.8, 0.55], geo: () => gabung([
      ...[1.25, -1.25].flatMap(x => [roda(0.34, x, 0.75, 0.22), roda(0.34, x, -0.75, 0.22)]),
      kotak(3.9, 1.55, 1.65, 0, 1.22, 0, 0xffffff), kotak(3.3, 0.55, 1.68, 0.1, 1.55, 0, 0x26333d),
      kotak(0.05, 0.6, 1.45, 1.95, 1.55, 0, 0x26333d), kotak(0.9, 0.25, 0.9, 0.3, 2.12, 0, 0xf5d020)]) },
    becak: { lampu: [1.05, -0.8, 0.55, 0.3], geo: () => gabung([
      roda(0.35, 0.65, 0.5, 0.08), roda(0.35, 0.65, -0.5, 0.08), roda(0.35, -0.7, 0, 0.08),
      kotak(0.8, 0.4, 0.85, 0.65, 0.65, 0, 0xffffff), kotak(0.12, 0.8, 0.9, 0.3, 1, 0, 0xffffff),
      kotak(0.8, 0.08, 0.95, 0.5, 1.7, 0, 0xffffff), kotak(1, 0.1, 0.1, -0.3, 0.6, 0, 0x555555),
      ...orang(-0.6, 1.15)]) },
  };
})(window.Kota);
