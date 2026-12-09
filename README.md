# Pandu Skill · Kelas Online Excel, Canva, dan Notion

Situs usaha kelas online untuk pemula yang ingin menguasai **Excel, Canva, dan Notion** — dari mengenal kelas, memilih
paket, sampai **mendaftar, membayar, dan menerima invoice** dalam satu alur. Dibuat sebagai situs statis berbahasa
Indonesia tanpa kerangka kerja dan tanpa proses build, dan di-hosting di **Cloudflare Pages**.

- **Website (situs final)**: https://pandu-skill.pages.dev/
- **Halaman pendaftaran & pembayaran**: https://pandu-skill.pages.dev/checkout.html
- **Kode sumber**: [`index.html`](index.html) (halaman utama), [`checkout.html`](checkout.html) (checkout)
- **Anggota**: lihat [Anggota](#anggota)

## Anggota

| Nama | NIM |
|---|---|
| Keyra Anantasya P | 12010223140080 |
| Reza Akmal Wibowo | 12010223140036 |
| Augustinus Giovanni | 12010223140023 |
| M Rafie Alfatiha | 12010223140039 |

## Kelas dan harga

Semua angka di bawah dibaca dari [`config.js`](config.js); ubah di sana bila harga berganti.

Sesi berlangsung live bersama tutor lewat Google Meet, dengan file latihan untuk diulang di rumah.

| Kelas | Silabus contoh (4 pertemuan) |
|---|---|
| Excel untuk pemula | Sel, format angka, dan tabel → SUM, AVERAGE, IF → urut dan filter → Pivot Table dan dashboard sederhana |
| Canva untuk konten & promosi | Kanvas dan templat → teks, warna, gambar → desain feed promosi → ekspor sesuai ukuran media sosial |
| Notion untuk produktivitas | Halaman dan blok catatan → tugas dan jadwal mingguan → tampilan tabel dan kalender → templat rutinitas sendiri |

| Paket | Harga |
|---|---|
| Privat 1 sesi (90 menit) | Rp 85.000 / sesi |
| Privat paket 4 sesi | Rp 300.000 (hemat Rp 40.000; berlaku tiap kelipatan 4 sesi) |
| Kelompok kecil | Rp 45.000 / orang / sesi, maksimal 5 peserta |

Voucher contoh: `PELAJAR10` (diskon 10% pelajar/mahasiswa) dan `HEMAT20` (potongan Rp 20.000, minimal belanja Rp 150.000).

## Coba alurnya dalam 1 menit

Situs berjalan dalam **mode demo**, jadi seluruh alur bisa dicoba tanpa mentransfer uang.

1. Buka halaman checkout: https://pandu-skill.pages.dev/checkout.html
2. Pilih kelas **Excel** dan paket **Privat 4 sesi** (Rp 300.000), lalu klik **Lanjut isi data**.
3. Isi data diri dengan contoh apa saja, lalu klik **Pilih metode bayar**.
4. Di ringkasan pesanan, masukkan voucher `PELAJAR10` dan klik **Pakai**. Harga turun menjadi Rp 270.000.
5. Pilih **QRIS**, lalu klik **Buat pesanan & bayar**. Muncul nomor pesanan, kode unik, dan hitung mundur batas bayar.
6. Klik **⚡ Simulasi lunas (demo)**. Invoice berstatus **LUNAS** tampil dan bisa dicetak/disimpan sebagai PDF atau
   ditambahkan ke Google Calendar.
7. Buka **Pesanan saya** di kanan atas untuk melihat riwayat pesanan.

## Halaman utama
[`index.html`](index.html) berisi hero interaktif (parallax), statistik beranimasi, rekomendasi kelas sesuai kebutuhan,
demo Excel interaktif, silabus, perbandingan paket dengan harga bundle otomatis, dan kalkulator paket. Tersedia mode
gelap/terang (tersimpan di peramban), indikator progres gulir, dan tombol daftar melayang di ponsel. Halaman dapat
dipakai dengan keyboard, berlabel untuk pembaca layar, dan menghormati pengaturan *reduced motion*.

## Alur pendaftaran dan pembayaran
[`checkout.html`](checkout.html) terdiri dari lima langkah:

1. **Paket** — pilih kelas, format (privat/kelompok), jumlah sesi dan peserta; harga dihitung langsung.
2. **Data diri** — nama, nomor WhatsApp, email, tanggal mulai, dan waktu favorit, lengkap dengan validasi.
3. **Metode bayar** — QRIS, GoPay, OVO, DANA, ShopeePay, BCA, Mandiri, BRI.
4. **Pembayaran** — nomor pesanan, batas waktu 60 menit (hitung mundur), kode unik 3 digit, tombol salin, panduan
   cara bayar, unggah bukti dengan pratinjau, dan konfirmasi ke WhatsApp dengan pesan otomatis.
5. **Selesai** — invoice berstatus LUNAS, cetak/simpan PDF, dan simpan jadwal ke Google Calendar.

Ringkasan pesanan selalu terlihat, riwayat tersedia di menu **Pesanan saya**, dan pesanan tidak hilang saat halaman
dimuat ulang (disimpan di `localStorage` peramban).

## Menjalankan
Tanpa instalasi dan tanpa build.

```bash
git clone https://github.com/anantasyakeyra/pandu-skill-landing.git
cd pandu-skill-landing
python3 -m http.server 8000      # lalu buka http://localhost:8000/
```

Membuka `index.html` langsung juga bisa, tetapi tombol salin membutuhkan server lokal atau hosting.

## Deploy ke Cloudflare Pages
Situs di-deploy otomatis ke https://pandu-skill.pages.dev/ setiap kali ada push ke branch `main`.

Cara memasang dari awal:
1. Masuk ke dash.cloudflare.com → **Workers & Pages** → **Create application** → **Continue to Pages**.
2. Pilih **Import an existing Git repository**, hubungkan GitHub, lalu pilih repo `pandu-skill-landing`.
3. Isi pengaturan: Project name `pandu-skill`, Production branch `main`, Framework preset **None**,
   Build command dan Build output directory **dikosongkan**.
4. Klik **Save and Deploy**.

## Mode demo vs. sungguhan
`demoMode: true` di [`config.js`](config.js) menampilkan banner demo dan tombol **Simulasi lunas**, serta memverifikasi
otomatis setelah "Saya sudah bayar" — cocok untuk presentasi.

Sebelum menerima pembayaran sungguhan:
1. Ganti nomor e-wallet/rekening dan nama pemilik di `config.js`, lalu set `demoMode: false`.
2. Letakkan gambar QRIS resmi bernama `qris.png` di akar repo (jangan memakai QR buatan). Tanpa file ini, mode demo
   menampilkan QR ilustrasi berlabel DEMO.
3. Ganti nomor WhatsApp, email, dan tautan media sosial.

Situs ini belum tersambung ke payment gateway, jadi verifikasi pembayaran dilakukan manual lewat WhatsApp. Verifikasi
otomatis membutuhkan backend dan payment gateway (mis. Midtrans/Xendit).

## Struktur
```
config.js        satu-satunya file yang perlu diubah: harga, kelas, paket, kontak, pembayaran, voucher, mode demo
index.html       halaman utama (landing)
style.css        gaya halaman utama
script.js        interaksi halaman utama: tema, animasi, demo Excel, kalkulator paket
checkout.html    alur pendaftaran & pembayaran 5 langkah
checkout.css     gaya halaman checkout
checkout.js      logika checkout: validasi, voucher, hitung mundur, invoice, riwayat pesanan
AGENTS.md        panduan kerja untuk asisten AI di repo ini
```
