# Pandu Skill · Kelas Online Excel, Canva, dan Notion

Situs usaha kelas online untuk pemula yang ingin menguasai **Excel, Canva, dan Notion** — dari mengenal kelas, memilih
paket, sampai **mendaftar, membayar, dan menerima invoice** dalam satu alur. Pembayaran memakai **payment gateway
Midtrans** (QRIS, e-wallet, virtual account) yang terverifikasi otomatis. Situs berbahasa Indonesia ini dibuat tanpa
kerangka kerja dan tanpa proses build, lalu di-hosting di **Cloudflare Pages** bersama fungsi server (Pages Functions).

- **Website (situs final)**: https://pandu-skill.pages.dev/
- **Halaman pendaftaran & pembayaran**: https://pandu-skill.pages.dev/checkout.html
- **Kode sumber**: [`index.html`](index.html) (halaman utama), [`checkout.html`](checkout.html) (checkout)
- **Tata cara pembayaran**: lihat [Tata cara pembayaran](#tata-cara-pembayaran)
- **Promosi di Threads**: https://www.threads.com/share/EQWtYJFsa
- **Anggota**: lihat [Anggota](#anggota)

## Anggota

| Nama | NIM |
|---|---|
| Keyra Anantasya P | 12010223140080 |
| Reza Akmal Wibowo | 12010223140036 |
| Augustinus Giovanni | 12010223140023 |
| M Rafie Alfatiha | 12010223140039 |

## Promosi
Pandu Skill dipromosikan lewat video interaktif berdurasi 30 detik di Threads. Video mengajak penonton menjawab kuis
"Kamu paling butuh kelas yang mana? A. Excel, B. Canva, C. Notion" di kolom komentar, memperlihatkan alur daftar dan
bayar di website, lalu menautkan ke situs.

- **Postingan Threads**: https://www.threads.com/share/EQWtYJFsa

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

## Tata cara pembayaran

Pembayaran memakai payment gateway **Midtrans** dalam mode **Sandbox** (uji coba): tidak ada uang sungguhan yang
berpindah, dan pembayaran diselesaikan memakai simulator resmi Midtrans.

### 1. Buat pesanan
1. Buka halaman checkout: https://pandu-skill.pages.dev/checkout.html
2. Pilih kelas dan paket, misalnya **Excel**, **Privat 4 sesi** (Rp 300.000), lalu klik **Lanjut isi data**.
3. Isi nama, nomor WhatsApp, email, tanggal mulai, dan waktu belajar, lalu klik **Pilih metode bayar**.
4. (Opsional) Masukkan voucher `PELAJAR10` di ringkasan pesanan dan klik **Pakai**. Total menjadi Rp 270.000.
5. Metode **Midtrans** sudah terpilih. Klik **Buat pesanan & bayar**, dan jendela pembayaran Midtrans akan terbuka.

### 2. Bayar di jendela Midtrans
Pilih salah satu cara berikut.

**A. Virtual account BCA (disarankan)**
1. Di jendela Midtrans, pilih **Virtual account → BCA**, lalu salin **nomor VA** yang muncul.
2. Buka simulator BCA VA di tab baru: https://simulator.sandbox.midtrans.com/bca/va/index
3. Tempel nomor VA, klik **Inquire**, periksa nominalnya, lalu klik **Pay**.

**B. Kartu kredit/debit (tanpa membuka tab lain)**
1. Di jendela Midtrans, pilih **Credit/debit card**.
2. Isi nomor kartu `4811 1111 1111 1114`, masa berlaku bebas asal di masa depan (misalnya `01/30`), dan CVV `123`.
3. Saat diminta OTP, ketik `112233`.

Metode kartu hanya muncul jika sudah aktif di dasbor Midtrans Sandbox (**Settings → Snap Checkout**).

**C. QRIS**

Di mode Sandbox, QR **tidak di-scan dengan HP**: aplikasi GoPay atau m-banking sungguhan tidak bisa membaca QR uji
coba Midtrans. Proses "scan" dilakukan di web simulator dengan menempelkan alamat gambar QR.
1. Di jendela Midtrans, pilih **QRIS** sampai gambar QR muncul.
2. Klik kanan gambar QR (di Mac: **Control + klik** atau klik dua jari), lalu pilih **Copy Image Address**
   (*Salin Alamat Gambar*).
3. Buka simulator QRIS di tab baru: https://simulator.sandbox.midtrans.com/v2/qris/index
4. Tempel alamat tadi di kolom **QR Code Image URL**, lalu klik **Scan QR**. Detail pembayaran dan nominalnya akan muncul.
5. Klik **Pay**.

Lewat HP: screenshot QR **tidak bisa dipakai**, karena simulator hanya menerima alamat (URL) gambar QR dan tidak
menerima unggahan gambar. Sebagai gantinya, tekan lama gambar QR, lalu pilih **Salin Alamat Gambar** atau **Buka
Gambar di Tab Baru**. Jika memilih yang kedua, salin alamat dari kolom alamat browser. Setelah itu tempel alamatnya di
simulator seperti langkah 4–5.

Jika **Copy Image Address** tidak muncul di Safari, buka checkout di Chrome. Jika pilihan QRIS tidak ada di jendela
Midtrans, metode itu belum aktif di akun Sandbox. Gunakan VA BCA atau kartu uji coba.

### 3. Selesaikan pesanan
1. Kembali ke tab checkout. Jika jendela Midtrans masih terbuka, tutup saja.
2. Status berubah menjadi **LUNAS** secara otomatis. Jika belum, klik **Cek status pembayaran**.
3. Invoice LUNAS tampil dan bisa dicetak/disimpan sebagai PDF atau ditambahkan ke Google Calendar.
4. Riwayat pesanan ada di menu **Pesanan saya** (kanan atas). Transaksinya juga tercatat di dasbor Midtrans
   (environment **Sandbox** → menu **Transaction**).

Jika jendela Midtrans tertutup sebelum membayar, klik **Bayar sekarang** untuk membukanya lagi. Batas waktu
pembayaran adalah 60 menit.

## Halaman utama
[`index.html`](index.html) berisi hero interaktif (parallax), statistik beranimasi, rekomendasi kelas sesuai kebutuhan,
demo Excel interaktif, silabus, perbandingan paket dengan harga bundle otomatis, dan kalkulator paket. Tersedia mode
gelap/terang (tersimpan di peramban), indikator progres gulir, dan tombol daftar melayang di ponsel. Halaman dapat
dipakai dengan keyboard, berlabel untuk pembaca layar, dan menghormati pengaturan *reduced motion*.

## Alur pendaftaran dan pembayaran
[`checkout.html`](checkout.html) terdiri dari lima langkah:

1. **Paket** — pilih kelas, format (privat/kelompok), jumlah sesi dan peserta; harga dihitung langsung.
2. **Data diri** — nama, nomor WhatsApp, email, tanggal mulai, dan waktu favorit, lengkap dengan validasi.
3. **Metode bayar** — payment gateway **Midtrans** (QRIS, e-wallet, virtual account, kartu).
4. **Pembayaran** — nomor pesanan, batas waktu 60 menit (hitung mundur), tombol **Bayar sekarang** yang membuka
   jendela Midtrans, dan pengecekan status otomatis ke server.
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

## Mode uji coba vs. sungguhan
Saat ini Midtrans berjalan di **Sandbox** (`midtrans.production: false` di `config.js`), sehingga tidak ada uang
sungguhan. Untuk menerima pembayaran sungguhan, lihat langkah beralih ke Production di bagian
[Payment gateway Midtrans](#payment-gateway-midtrans).

Metode bayar manual (QRIS statis, e-wallet, dan transfer bank dengan nomor contoh) masih ada di `config.js`, tetapi
disembunyikan dengan `pembayaranManual: false`. Ubah ke `true` untuk menampilkannya lagi. Metode manual diverifikasi
lewat WhatsApp, dan dalam `demoMode` bisa diselesaikan dengan tombol **Simulasi lunas**.

Keterbatasan saat ini:
- Belum ada database. Pesanan dan riwayat disimpan di peramban pembeli, jadi admin melihat transaksi di dasbor
  Midtrans, bukan di dasbor Pandu Skill.
- Status dicek saat pembeli kembali ke halaman atau menekan **Cek status pembayaran**. Notifikasi otomatis dari
  Midtrans (webhook) belum dipasang.

## Struktur
```
config.js        satu-satunya file yang perlu diubah: harga, kelas, paket, kontak, pembayaran, voucher, Midtrans, mode demo/manual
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
