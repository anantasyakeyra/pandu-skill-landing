# Pandu Skill · Kelas Online Excel, Canva, dan Notion

Situs usaha kelas online untuk pemula yang ingin menguasai **Excel, Canva, dan Notion** — dari mengenal kelas, memilih
paket, sampai **mendaftar, membayar, dan menerima invoice** dalam satu alur. Pembayaran memakai **payment gateway
Midtrans** (QRIS, e-wallet, virtual account) yang terverifikasi otomatis. Situs berbahasa Indonesia ini dibuat tanpa
kerangka kerja dan tanpa proses build, lalu di-hosting di **Cloudflare Pages** bersama fungsi server (Pages Functions).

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

## Coba alurnya dalam 2 menit

Midtrans berjalan dalam mode **Sandbox**, jadi pembayaran bisa dicoba tanpa uang sungguhan.

1. Buka halaman checkout: https://pandu-skill.pages.dev/checkout.html
2. Pilih kelas **Excel** dan paket **Privat 4 sesi** (Rp 300.000), lalu klik **Lanjut isi data**.
3. Isi data diri dengan contoh apa saja, lalu klik **Pilih metode bayar**.
4. Di ringkasan pesanan, masukkan voucher `PELAJAR10` dan klik **Pakai**. Harga turun menjadi Rp 270.000.
5. Pilih **Midtrans** (Payment gateway), lalu klik **Buat pesanan & bayar**. Jendela pembayaran Midtrans terbuka.
6. Bayar dengan salah satu cara uji coba Midtrans:
   - **Virtual account BCA**: salin nomor VA, buka [simulator BCA VA](https://simulator.sandbox.midtrans.com/bca/va/index),
     tempel nomornya, lalu bayar.
   - **QRIS**: salin URL gambar QR, lalu bayar di [simulator QRIS](https://simulator.sandbox.midtrans.com/v2/qris/index).
   - **Kartu kredit**: `4811 1111 1111 1114`, CVV `123`, bulan/tahun kedaluwarsa bebas di masa depan, OTP `112233`.
7. Kembali ke checkout. Status berubah sendiri menjadi **LUNAS** setelah Midtrans mengonfirmasi (atau klik
   **Cek status pembayaran**). Invoice bisa dicetak/disimpan sebagai PDF atau ditambahkan ke Google Calendar.
8. Buka **Pesanan saya** di kanan atas untuk melihat riwayat pesanan.

Metode manual (QRIS statis, e-wallet, transfer bank) tetap tersedia. Dalam mode demo, metode ini bisa diselesaikan
dengan tombol **⚡ Simulasi lunas (demo)**.

## Halaman utama
[`index.html`](index.html) berisi hero interaktif (parallax), statistik beranimasi, rekomendasi kelas sesuai kebutuhan,
demo Excel interaktif, silabus, perbandingan paket dengan harga bundle otomatis, dan kalkulator paket. Tersedia mode
gelap/terang (tersimpan di peramban), indikator progres gulir, dan tombol daftar melayang di ponsel. Halaman dapat
dipakai dengan keyboard, berlabel untuk pembaca layar, dan menghormati pengaturan *reduced motion*.

## Alur pendaftaran dan pembayaran
[`checkout.html`](checkout.html) terdiri dari lima langkah:

1. **Paket** — pilih kelas, format (privat/kelompok), jumlah sesi dan peserta; harga dihitung langsung.
2. **Data diri** — nama, nomor WhatsApp, email, tanggal mulai, dan waktu favorit, lengkap dengan validasi.
3. **Metode bayar** — **Midtrans** (payment gateway, lunas otomatis), atau manual: QRIS, GoPay, OVO, DANA, ShopeePay,
   BCA, Mandiri, BRI.
4. **Pembayaran** — nomor pesanan dan batas waktu 60 menit (hitung mundur). Untuk Midtrans: tombol **Bayar sekarang**
   yang membuka jendela Snap dan pengecekan status otomatis. Untuk metode manual: kode unik 3 digit, tombol salin,
   panduan cara bayar, unggah bukti dengan pratinjau, dan konfirmasi ke WhatsApp dengan pesan otomatis.
5. **Selesai** — invoice berstatus LUNAS, cetak/simpan PDF, dan simpan jadwal ke Google Calendar.

Ringkasan pesanan selalu terlihat, riwayat tersedia di menu **Pesanan saya**, dan pesanan tidak hilang saat halaman
dimuat ulang (disimpan di `localStorage` peramban).

## Payment gateway Midtrans
Alur pembayarannya:

```
Peramban (checkout.js)          Cloudflare Pages Functions              Midtrans
──────────────────────          ──────────────────────────              ────────
Buat pesanan & bayar  ── POST ─▶ /api/buat-transaksi
                                 hitung ulang harga dari config.js
                                 (harga tidak bisa diakali)  ── Snap API ─▶ token
Jendela Snap (snap.js) ◀──────── token + nomor pesanan
Pembeli membayar  ─────────────────────────────────────────────────────▶ QRIS/VA/kartu
Cek status            ── GET ──▶ /api/status?order_id=…    ── Status API ─▶ settlement?
Invoice LUNAS         ◀──────── "lunas" hanya jika Midtrans menyatakan settlement
```

- **Client Key** ada di `config.js` (`midtrans.clientKey`) dan memang aman untuk publik.
- **Server Key tidak ada di repo.** Server Key disimpan sebagai *secret* `MIDTRANS_SERVER_KEY` di Cloudflare dan hanya
  dibaca oleh fungsi di [`functions/api/`](functions/api/).
- Server Key memakai izin minimum: Snap Checkout **Write** dan Core API **Read** (tanpa refund atau penarikan dana).
- Untuk beralih ke transaksi sungguhan: aktifkan akun Production Midtrans, ganti `clientKey` dengan Client Key Production,
  set `production: true` di `config.js`, isi Server Key Production, lalu tambahkan variabel `MIDTRANS_PRODUCTION=true`
  di Cloudflare.

## Donasi "Traktir kopi"
Selain pembayaran kelas lewat Midtrans, pengunjung bisa mendukung Pandu Skill lewat tombol **☕ Traktir kopi** yang
mengarah ke halaman donasi (Trakteer/Saweria). Tombol muncul di ajakan akhir dan footer halaman utama, serta di halaman
invoice setelah pembayaran. Tautannya diatur di `config.js` (`traktir.url`), dan tombol disembunyikan bila tautannya
kosong.

## Menjalankan
Tanpa instalasi dan tanpa build.

```bash
git clone https://github.com/anantasyakeyra/pandu-skill-landing.git
cd pandu-skill-landing
python3 -m http.server 8000      # lalu buka http://localhost:8000/
```

Membuka `index.html` langsung juga bisa, tetapi tombol salin membutuhkan server lokal atau hosting. Pembayaran Midtrans
membutuhkan fungsi server. Untuk mencobanya di komputer sendiri, jalankan `npx wrangler pages dev .` dan isi Server Key
di file `.dev.vars` (`MIDTRANS_SERVER_KEY=...`). Jangan commit file `.dev.vars`.

## Deploy ke Cloudflare Pages
Situs di-deploy otomatis ke https://pandu-skill.pages.dev/ setiap kali ada push ke branch `main`.

Cara memasang dari awal:
1. Masuk ke dash.cloudflare.com → **Workers & Pages** → **Create application** → **Continue to Pages**.
2. Pilih **Import an existing Git repository**, hubungkan GitHub, lalu pilih repo `pandu-skill-landing`.
3. Isi pengaturan: Project name `pandu-skill`, Production branch `main`, Framework preset **None**,
   Build command dan Build output directory **dikosongkan**.
4. Klik **Save and Deploy**.
5. Buka proyek → **Settings** → **Variables and Secrets** → **Add**. Pilih tipe **Secret**, isi nama
   `MIDTRANS_SERVER_KEY` dan nilai Server Key Sandbox dari dasbor Midtrans (**Settings → Access Keys**), lalu simpan.
6. Buka tab **Deployments**, lalu klik **Retry deployment** pada deployment terbaru agar secret terbaca.

## Mode demo vs. sungguhan
`demoMode: true` di [`config.js`](config.js) menampilkan banner demo dan tombol **Simulasi lunas**, serta memverifikasi
otomatis setelah "Saya sudah bayar" — cocok untuk presentasi.

Sebelum menerima pembayaran sungguhan:
1. Ganti nomor e-wallet/rekening dan nama pemilik di `config.js`, lalu set `demoMode: false`.
2. Letakkan gambar QRIS resmi bernama `qris.png` di akar repo (jangan memakai QR buatan). Tanpa file ini, mode demo
   menampilkan QR ilustrasi berlabel DEMO.
3. Ganti nomor WhatsApp, email, dan tautan media sosial.

Metode Midtrans terverifikasi otomatis. Metode manual tetap diverifikasi lewat WhatsApp.

Keterbatasan saat ini:
- Belum ada database. Pesanan dan riwayat disimpan di peramban pembeli, jadi admin melihat transaksi Midtrans di
  dasbor Midtrans, bukan di dasbor Pandu Skill.
- Status dicek saat pembeli kembali ke halaman atau menekan **Cek status pembayaran**. Notifikasi otomatis dari
  Midtrans (webhook) belum dipasang.

## Struktur
```
config.js        satu-satunya file yang perlu diubah: harga, kelas, paket, kontak, pembayaran, voucher, Midtrans, traktir, mode demo
index.html       halaman utama (landing)
style.css        gaya halaman utama
script.js        interaksi halaman utama: tema, animasi, demo Excel, kalkulator paket
checkout.html    alur pendaftaran & pembayaran 5 langkah
checkout.css     gaya halaman checkout
checkout.js      logika checkout: validasi, voucher, hitung mundur, Midtrans Snap, invoice, riwayat pesanan
functions/api/   fungsi server Cloudflare Pages:
  buat-transaksi.js   POST /api/buat-transaksi — hitung ulang harga dan minta token Snap ke Midtrans
  status.js           GET  /api/status — tanyakan status pembayaran ke Midtrans
AGENTS.md        panduan kerja untuk asisten AI di repo ini
```
