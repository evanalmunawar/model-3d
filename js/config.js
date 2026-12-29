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

// ---- tampilan 3D ----
Object.assign(Kota.config, {
  latar: 0xbfdcef, tanah: 0x8fa876, aspal: 0x4a4d52, gang: 0x8d8b86, air: 0x4d93b0,
  tinggiLantai: 3.2,
  dinding: [0xf2ede3, 0xe8d5b5, 0xd9e4dd, 0xf0c9b0, 0xc9d8e8, 0xf5e6a8, 0xd8d3cc],
  atapGenteng: [0xb4532f, 0x9c4228, 0xc4683d, 0x7d4a38, 0x55606b],
  atapDatar: 0x9a9da0,
});

// ---- properti & vegetasi ----
Object.assign(Kota.config, {
  jumlahPohon: 1800,
  daun: [0x4f7f3a, 0x6b9a43, 0x3f6e3c, 0x83a850],
  jarakTiang: 30,   // meter
  jarakLampu: 35,
});

// ---- bangunan ----
Object.assign(Kota.config, {
  kaca: 0x2f4858, kusen: 0xf7f5ef, pintu: 0x6b4226, rolling: 0x8c9499,
  papan: [0xc0392b, 0x1f6fb2, 0x2e8b57, 0xe0a100, 0x6a3d9a],
  jumlahMasjid: 3, peluangRuko: 0.7,
});

// ---- detail bangunan ----
Object.assign(Kota.config, {
  peluang: { teras: 0.7, pagar: 0.45, tandon: 0.3, ac: 0.35 },
  warnaTandon: [0xf08c2e, 0x2f7fc1, 0x555b60],
});

// ---- siang & malam ----
Object.assign(Kota.config, {
  jamAwal: 10,
  lampuNyala: 16.5,  // mulai nyala (16.30)
  lampuMati: 6,      // padam (06.00)
  detikPerJam: 3,    // kecepatan saat waktu diputar
  peluangJendelaNyala: 0.55,
});
Kota.nyala = []; // fungsi(0 atau 1) yang dipanggil saat lampu berubah

// ---- permukaan jalan ----
// arti tag "surface" dari OpenStreetMap
Kota.config.surface = {
  asphalt: 'aspal', unpaved: 'tanah', ground: 'tanah', dirt: 'tanah',
  gravel: 'kerikil', paved: 'paving', paving_stones: 'paving', concrete: 'semen',
};
// tebakan untuk ruas yang tidak punya keterangan
Kota.config.tebakan = {
  tertiary: 'aspal', residential: 'aspal', living_street: 'paving',
  service: 'paving', pedestrian: 'paving', path: 'tanah',
};

// ---- kendaraan ----
// kecepatan m/detik; jalan = jenis jalan yang boleh dilewati
Kota.config.kendaraan = {
  motor:  { jumlah: 110, kecepatan: 7, jalan: ['tertiary', 'residential', 'living_street', 'service'], warna: [0xc0392b, 0x2255aa, 0x333333, 0xdddddd] },
  mobil:  { jumlah: 30, kecepatan: 8, jalan: ['tertiary', 'residential', 'service'], warna: [0xeeeeee, 0x999ea3, 0x2b2b2b, 0x8c1f1f] },
  angkot: { jumlah: 12, kecepatan: 6, jalan: ['tertiary', 'residential'], warna: [0x2e9e5b, 0x2f7fc1] },
  becak:  { jumlah: 14, kecepatan: 2.2, jalan: ['residential', 'living_street'], warna: [0xf0a020, 0x2e8b57, 0xc0392b] },
};
Kota.perbarui = []; // fungsi(dt) yang dipanggil tiap frame

// ---- antre & pejalan kaki ----
// panjang kendaraan dipakai untuk menghitung jarak aman
Object.assign(Kota.config, {
  panjang: { motor: 1.9, mobil: 3.7, angkot: 3.9, becak: 2.2 },
  pejalan: { jumlah: 220, kecepatan: 1.2, baju: [0xd9534f, 0x3b7dd8, 0xf2c14e, 0x4caf7d, 0xf5f5f5, 0x8e6bbf] },
});

// ---- detail lingkungan ----
Object.assign(Kota.config, { jumlahWarung: 45, jumlahGerobak: 35, jumlahLapangan: 3 });
Kota.terisi = []; // area {x,z,r} yang tidak boleh ditumbuhi pohon
