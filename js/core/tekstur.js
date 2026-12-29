// pola permukaan digambar di canvas, 1 gambar = 4 x 4 meter
(function (K) {
  K.tekstur = function (jenis) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const dasar = { aspal: '#45484d', paving: '#a2837a', tanah: '#9a7550', kerikil: '#8f8a80', semen: '#b4b2ab' };
    g.fillStyle = dasar[jenis]; g.fillRect(0, 0, 256, 256);
    const bintik = (n, u, warna) => {
      for (let i = 0; i < n; i++) {
        g.fillStyle = warna[i % warna.length];
        g.fillRect(K.acak(i) * 256, K.acak(i + 0.3) * 256, 1 + K.acak(i + 0.6) * u, 1 + K.acak(i + 0.9) * u);
      }
    };
    if (jenis === 'paving') { // susunan bata
      g.strokeStyle = '#6f5a55'; g.lineWidth = 2;
      for (let y = 0; y < 16; y++)
        for (let x = -1; x < 8; x++) g.strokeRect(x * 32 + (y % 2) * 16, y * 16, 32, 16);
    } else if (jenis === 'kerikil') bintik(2200, 4, ['#6e695f', '#b5b0a4', '#7d776c']);
    else if (jenis === 'tanah') bintik(900, 5, ['#85623f', '#ab865f', '#7f8a4a']);
    else bintik(1200, 2, ['rgba(0,0,0,.18)', 'rgba(255,255,255,.12)']);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  };
})(window.Kota);
