// Semua angka & warna yang sering diubah ada di sini
window.Kota = { layers: [] };
Kota.config = {
  latar: 0x10273f,
  jalan: { // lebar dalam meter
    tertiary: { lebar: 8, warna: 0xffd166 },
    residential: { lebar: 5, warna: 0xffffff },
    living_street: { lebar: 3.5, warna: 0xbcd3e6 },
    service: { lebar: 3, warna: 0x8fb0cc },
    path: { lebar: 1.5, warna: 0x7a95ad },
    pedestrian: { lebar: 2, warna: 0x7a95ad },
  },
  gedung: 0x5fa8d3,
  air: 0x3ee6c4,
  tinggiMata: 1.7,
  kecepatanJalan: 8, // m/detik (Shift = 3x)
};
