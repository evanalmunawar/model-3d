// kendaraan melambat/berhenti kalau ada kendaraan lain di depannya
(function (K) {
  const UK = 10;
  K.antre = {
    peta: new Map(),
    susun(daftar) {
      this.peta.clear();
      daftar.forEach(u => {
        if (u.x === undefined) return;
        const k = Math.floor(u.x / UK) + ',' + Math.floor(u.z / UK);
        if (!this.peta.has(k)) this.peta.set(k, []);
        this.peta.get(k).push(u);
      });
    },
    // 0 = berhenti, 1 = bebas
    laju(u, dt) {
      if (u.x === undefined) return 1;
      if (u.terobos > 0) { u.terobos -= dt; return 1; }
      const fx = Math.cos(u.arah), fz = -Math.sin(u.arah);
      const i = Math.floor(u.x / UK), j = Math.floor(u.z / UK);
      let hasil = 1;
      for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++)
        for (const o of this.peta.get(a + ',' + b) || []) {
          if (o === u) continue;
          const dx = o.x - u.x, dz = o.z - u.z;
          const depan = dx * fx + dz * fz, samping = Math.abs(dz * fx - dx * fz);
          const searah = Math.cos(o.arah - u.arah);
          if (depan <= 0 || searah < -0.5) continue;       // di belakang / lajur lawan
          if (searah < 0.5 && u.id < o.id) continue;       // simpang: satu mengalah
          if (samping > (searah < 0.5 ? 2 : 1.1)) continue;
          const sela = depan - (u.panjang + o.panjang) / 2;
          hasil = Math.min(hasil, Math.max(0, Math.min(1, (sela - 0.6) / 4)));
        }
      // anti macet total: kalau terlalu lama diam, maju saja
      u.diam = hasil < 0.05 ? (u.diam || 0) + dt : 0;
      if (u.diam > 4) { u.terobos = 2; u.diam = 0; }
      return hasil;
    },
  };
})(window.Kota);
