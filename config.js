/*
 * PENGATURAN PANDU SKILL — cukup ubah file ini.
 * Semua harga, kontak, metode pembayaran, dan voucher dibaca dari sini
 * oleh halaman utama (index.html) dan halaman checkout (checkout.html).
 */
window.PANDU = {
  // Mode demo: tombol "Simulasikan pembayaran berhasil" muncul di halaman pembayaran.
  // Ubah ke false saat sudah memakai nomor rekening/e-wallet asli.
  demoMode: true,

  brand: 'Pandu Skill',
  whatsapp: '6281234567890',            // format internasional tanpa + dan spasi
  whatsappLabel: '0812-3456-7890',
  email: 'halo@panduskill.id',          // contoh
  kota: 'Semarang, Jawa Tengah',

  // Harga dalam rupiah.
  harga: {
    privatPerSesi: 85000,
    privatBundle4: 300000,              // setiap kelipatan 4 sesi privat memakai harga bundle
    kelompokPerOrangPerSesi: 45000,
    maksPesertaKelompok: 5
  },

  kelas: {
    excel:  { nama: 'Excel untuk pemula',            ikon: 'i-grid'   },
    canva:  { nama: 'Canva untuk konten & promosi',  ikon: 'i-layout' },
    notion: { nama: 'Notion untuk produktivitas',    ikon: 'i-note'   }
  },

  // Paket siap pilih di halaman utama.
  paket: {
    privat1:  { nama: 'Privat 1 sesi',       format: 'privat',   sesi: 1 },
    privat4:  { nama: 'Privat paket 4 sesi', format: 'privat',   sesi: 4 },
    kelompok: { nama: 'Kelompok kecil',      format: 'kelompok', sesi: 1 }
  },

  // Voucher contoh. tipe: 'persen' atau 'nominal'.
  voucher: {
    PELAJAR10: { tipe: 'persen',  nilai: 10,    label: 'Diskon pelajar/mahasiswa 10%' },
    HEMAT20:   { tipe: 'nominal', nilai: 20000, label: 'Potongan Rp 20.000', minimal: 150000 }
  },

  // Batas waktu pembayaran (menit) sebelum pesanan kedaluwarsa.
  batasBayarMenit: 60,

  // Metode pembayaran. Ganti nomor & nama dengan data asli sebelum dipakai sungguhan.
  pembayaran: {
    qris:    { grup: 'QRIS',          nama: 'QRIS',      info: 'Semua e-wallet & m-banking' },
    gopay:   { grup: 'E-wallet',      nama: 'GoPay',     nomor: '081200000000', atasNama: 'Nama Pemilik (contoh)' },
    ovo:     { grup: 'E-wallet',      nama: 'OVO',       nomor: '081200000000', atasNama: 'Nama Pemilik (contoh)' },
    dana:    { grup: 'E-wallet',      nama: 'DANA',      nomor: '081200000000', atasNama: 'Nama Pemilik (contoh)' },
    shopee:  { grup: 'E-wallet',      nama: 'ShopeePay', nomor: '081200000000', atasNama: 'Nama Pemilik (contoh)' },
    bca:     { grup: 'Transfer bank', nama: 'BCA',       nomor: '0000000000',   atasNama: 'Nama Pemilik (contoh)' },
    mandiri: { grup: 'Transfer bank', nama: 'Mandiri',   nomor: '0000000000000',atasNama: 'Nama Pemilik (contoh)' },
    bri:     { grup: 'Transfer bank', nama: 'BRI',       nomor: '000000000000000', atasNama: 'Nama Pemilik (contoh)' }
  }
};

/* Rumus harga dipakai bersama oleh kedua halaman. */
window.PANDU.hitungHarga = function ({ format, sesi, peserta = 1 }) {
  const h = window.PANDU.harga;
  sesi = Math.max(1, Number(sesi) || 1);
  if (format === 'kelompok') {
    peserta = Math.min(h.maksPesertaKelompok, Math.max(1, Number(peserta) || 1));
    const total = h.kelompokPerOrangPerSesi * sesi * peserta;
    return { total, normal: total, hemat: 0 };
  }
  const normal = h.privatPerSesi * sesi;
  const total = Math.floor(sesi / 4) * h.privatBundle4 + (sesi % 4) * h.privatPerSesi;
  return { total, normal, hemat: normal - total };
};
window.PANDU.rupiah = n => 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(n));
window.PANDU.waLink = text => `https://wa.me/${window.PANDU.whatsapp}?text=${encodeURIComponent(text)}`;
