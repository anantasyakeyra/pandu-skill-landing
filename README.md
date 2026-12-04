# Pandu Skill

Website usaha kelas online **Excel, Canva, dan Notion** untuk pemula — lengkap dengan alur pendaftaran dan pembayaran online sampai invoice.

## Fitur

**Landing page (`index.html`)**
- Hero interaktif (parallax), statistik beranimasi, rekomendasi kelas sesuai kebutuhan
- Demo Excel interaktif, silabus, perbandingan paket (harga bundle otomatis), kalkulator paket
- Mode gelap/terang (tersimpan), progres gulir, tombol daftar melayang di ponsel
- Aksesibel: navigasi keyboard, label pembaca layar, mendukung *reduced motion*

**Checkout (`checkout.html`)** — 5 langkah
1. **Paket** — pilih kelas, format (privat/kelompok), jumlah sesi & peserta; harga dihitung langsung
2. **Data diri** — validasi nama, nomor WhatsApp, email, tanggal mulai, waktu favorit
3. **Metode bayar** — QRIS, GoPay, OVO, DANA, ShopeePay, BCA, Mandiri, BRI
4. **Pembayaran** — nomor pesanan, batas waktu (countdown), kode unik 3 digit, tombol salin, cara bayar, unggah bukti (pratinjau), konfirmasi ke WhatsApp dengan pesan otomatis
5. **Selesai** — invoice berstatus LUNAS, cetak/simpan PDF, simpan ke Google Calendar

Plus: voucher (`PELAJAR10`, `HEMAT20`), ringkasan pesanan transparan, riwayat "Pesanan saya", pesanan tidak hilang saat halaman dimuat ulang.

## Struktur

| File | Isi |
|---|---|
| `config.js` | **Satu-satunya file yang perlu diubah**: harga, kontak, nomor pembayaran, voucher, mode demo |
| `index.html`, `style.css`, `script.js` | Landing page |
| `checkout.html`, `checkout.css`, `checkout.js` | Alur pendaftaran & pembayaran |

## Menjalankan

Buka `index.html` di peramban — tanpa instalasi atau build. Untuk tombol salin, jalankan lewat server lokal (`python3 -m http.server`) atau Netlify/GitHub Pages (direktori publikasi: akar repo, tanpa perintah build).

## Mode demo vs. sungguhan

`demoMode: true` di `config.js` menampilkan banner demo dan tombol **Simulasi lunas**, serta memverifikasi otomatis setelah "Saya sudah bayar" — cocok untuk presentasi.

Sebelum menerima uang sungguhan:
1. Ganti nomor e-wallet/rekening dan nama pemilik di `config.js`, lalu set `demoMode: false`.
2. Letakkan gambar QRIS resmi bernama `qris.png` di folder yang sama (jangan memakai QR buatan).
3. Ganti nomor WhatsApp dan tautan media sosial.

Tanpa server, verifikasi pembayaran tetap manual lewat WhatsApp. Untuk verifikasi otomatis, hubungkan payment gateway (mis. Midtrans/Xendit) yang membutuhkan backend.
