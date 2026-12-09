/*
 * PENGATURAN PANDU SKILL — cukup ubah file ini.
 * Semua harga, kontak, metode pembayaran, dan voucher dibaca dari sini
 * oleh halaman utama (index.html), halaman checkout (checkout.html), dan
 * fungsi server Cloudflare di folder functions/ (agar harga tidak bisa diakali).
 */
globalThis.PANDU = {
  // Mode demo: tombol "Simulasikan pembayaran berhasil" muncul di halaman pembayaran
  // untuk metode manual. Ubah ke false saat sudah memakai nomor rekening/e-wallet asli.
  demoMode: true,

  // Metode bayar manual (QRIS statis, e-wallet, transfer bank) di bawah "pembayaran".
  // false = hanya Midtrans yang ditampilkan di checkout.
  pembayaranManual: false,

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

  // Tombol donasi "Traktir kopi" (Trakteer/Saweria). Isi dengan tautan halaman
  // donasi, mis. 'https://trakteer.id/namakamu'. Kosongkan untuk menyembunyikan tombol.
  traktir: {
    url: '',
    label: 'Traktir kopi'
  },

  // Payment gateway Midtrans (Snap). Client Key aman dipasang di sini;
  // Server Key TIDAK boleh ditulis di repo — simpan sebagai secret
  // MIDTRANS_SERVER_KEY di Cloudflare Pages.
  midtrans: {
    clientKey: 'Mid-client-sl0ytXJsM3Ja7Q6R',
    production: false                    // false = Sandbox (tanpa uang sungguhan)
  },

  // Metode pembayaran. Ganti nomor & nama dengan data asli sebelum dipakai sungguhan.
  pembayaran: {
    midtrans:{ grup: 'Otomatis',      nama: 'Midtrans',  info: 'QRIS, e-wallet & virtual account — lunas otomatis' },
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
globalThis.PANDU.hitungHarga = function ({ format, sesi, peserta = 1 }) {
  const h = globalThis.PANDU.harga;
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
/* Diskon voucher, dipakai bersama oleh checkout dan server. */
globalThis.PANDU.hitungDiskon = function (total, kode) {
  const v = globalThis.PANDU.voucher[kode];
  if (!v) return { diskon: 0, info: null };
  if (v.minimal && total < v.minimal) return { diskon: 0, info: { gagal: `Minimal belanja ${globalThis.PANDU.rupiah(v.minimal)}` } };
  const diskon = v.tipe === 'persen' ? Math.round(total * v.nilai / 100) : Math.min(v.nilai, total);
  return { diskon, info: { label: v.label } };
};
/* Pasang tautan "Traktir kopi" pada elemen [data-traktir]; tetap tersembunyi bila url kosong. */
globalThis.PANDU.pasangTraktir = function (root = document) {
  const t = globalThis.PANDU.traktir || {};
  if (!/^https:\/\/\S+$/.test(t.url || '')) return;
  root.querySelectorAll('[data-traktir]').forEach(a => {
    a.href = t.url;
    const label = a.querySelector('[data-traktir-label]');
    if (label && t.label) label.textContent = a.dataset.traktir ? `${t.label} ${a.dataset.traktir}` : t.label;
    a.hidden = false;
  });
};
globalThis.PANDU.rupiah = n => 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(n));
globalThis.PANDU.waLink = text => `https://wa.me/${globalThis.PANDU.whatsapp}?text=${encodeURIComponent(text)}`;
