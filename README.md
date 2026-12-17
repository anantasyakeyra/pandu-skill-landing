# Kilau Laundry Tembalang — Website Demo

Website demo jasa laundry di sekitar Undip Tembalang. Isinya: daftar layanan dan harga, area antar-jemput, formulir pesanan yang menghitung total otomatis, pembayaran QR simulasi, dan riwayat pesanan.

> **Penting:** "Kilau Laundry" adalah nama fiktif. Kode QR di website ini hanya berisi teks demo dan diberi tanda **CONTOH — BUKAN UNTUK PEMBAYARAN**. Kode ini bukan QRIS dan tidak bisa diproses aplikasi bank atau e-wallet. Tidak ada transaksi nyata yang terjadi.

## Isi folder

- `index.html` — seluruh website dalam satu berkas (HTML, CSS, dan JavaScript).
- `README.md` — petunjuk ini.

## Mengunggah ke GitHub dan menayangkan dengan GitHub Pages

1. Masuk ke github.com, klik **New repository**, beri nama (misalnya `kilau-laundry`), pilih **Public**, lalu klik **Create repository**.
2. Di halaman repositori, klik **Add file → Upload files**, seret `index.html` dan `README.md`, lalu klik **Commit changes**.
3. Buka **Settings → Pages**. Pada **Source** pilih **Deploy from a branch**, pilih branch **main** dan folder **/ (root)**, lalu klik **Save**.
4. Tunggu 1–2 menit. Alamat website akan muncul di halaman yang sama, dengan format `https://<username>.github.io/kilau-laundry/`.

Setiap kali `index.html` diperbarui dan di-commit, website akan ikut diperbarui secara otomatis.

## Mengubah data

Layanan, harga, dan area antar-jemput ada di bagian `// ====== DATA` di dalam `index.html` (array `LAYANAN` dan `AREA`). Harga yang tercantum hanya ilustrasi.

## Catatan teknis

- Kode QR dibuat dengan pustaka qrcodejs dari cdnjs, jadi website perlu koneksi internet.
- Riwayat pesanan disimpan di `localStorage`, artinya hanya ada di browser pengguna itu dan tidak dikirim ke mana pun.
