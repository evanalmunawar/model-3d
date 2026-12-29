(function (K) {
  // [jam, langit, cahaya sekitar, matahari, warna matahari]
  const fase = [
    [0, 0x0b1426, 0.28, 0, 0x8899ff], [4.5, 0x111c33, 0.28, 0, 0x8899ff],
    [6, 0xf2b48a, 0.5, 0.3, 0xffb070], [8, 0xbfdcef, 0.75, 0.55, 0xfff2d8],
    [15, 0xbfdcef, 0.75, 0.55, 0xfff2d8], [17.5, 0xf0985f, 0.55, 0.4, 0xff9450],
    [19, 0x1b2747, 0.32, 0, 0x8899ff], [24, 0x0b1426, 0.28, 0, 0x8899ff],
  ];
  K.waktu = function (scene, sekitar, matahari) {
    const C = K.config, a = new THREE.Color(), b = new THREE.Color(), campur = (x, y, t) => x + (y - x) * t;
    let jam = C.jamAwal, putar = false;
    const panel = document.getElementById('panel');
    const geser = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 23.99, step: 0.01, value: jam });
    geser.setAttribute('aria-label', 'Jam');
    const teks = document.createElement('label'), tombol = document.createElement('button');
    tombol.textContent = 'Putar waktu';
    panel.append(teks, geser, tombol);

    function terapkan() {
      K.jam = jam;
      const i = fase.findIndex(f => f[0] > jam), p = fase[i - 1], q = fase[i];
      const t = (jam - p[0]) / (q[0] - p[0]);
      scene.background.set(p[1]).lerp(a.set(q[1]), t);
      scene.fog.color.copy(scene.background);
      sekitar.intensity = campur(p[2], q[2], t);
      matahari.intensity = campur(p[3], q[3], t);
      matahari.color.set(p[4]).lerp(b.set(q[4]), t);
      const sudut = (jam - 6) / 12 * Math.PI; // terbit di timur, tenggelam di barat
      matahari.position.set(Math.cos(sudut), Math.max(0.15, Math.sin(sudut)), 0.35);
      const nyala = jam >= C.lampuNyala || jam < C.lampuMati ? 1 : 0;
      K.nyala.forEach(f => f(nyala));
      const menit = Math.floor(jam * 60);
      teks.textContent = String(Math.floor(menit / 60)).padStart(2, '0') + '.' + String(menit % 60).padStart(2, '0');
    }
    geser.oninput = () => { jam = +geser.value; terapkan(); };
    tombol.onclick = () => { putar = !putar; tombol.textContent = putar ? 'Hentikan waktu' : 'Putar waktu'; };
    terapkan();
    return dt => {
      if (!putar) return;
      jam = (jam + dt / C.detikPerJam) % 24;
      geser.value = jam;
      terapkan();
    };
  };
})(window.Kota);
