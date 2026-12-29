(function (K) {
  K.tipe.rumah = (m, g) => {
    const C = K.config, B = K.bagian, w = g.pilih(C.dinding, 4);
    B.dinding(m, g, w);
    B.bukaan(m, g);
    const atap = !g.rapi ? 'dak' : g.acak(6) < 0.5 ? 'pelana' : 'limas';
    B.atap(m, g, atap, g.pilih(C.atapGenteng, 5), w);
  };
})(window.Kota);
