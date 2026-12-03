# Pandu Skill

Pandu Skill adalah landing page satu halaman untuk kelas online Excel, Canva, dan Notion. Pengunjung bisa mencari rekomendasi kelas, memilih paket, melihat contoh metode pembayaran, dan membuka percakapan WhatsApp.

## Jalankan dan terbitkan

- Buka `index.html` di peramban untuk melihat halaman secara lokal. Tidak perlu memasang dependensi atau menjalankan proses build. Untuk mencoba Clipboard API, gunakan pratinjau Netlify melalui HTTPS atau jalankan server statis lokal jika diperlukan.
- Di Netlify, kosongkan perintah build dan gunakan direktori akar repositori (`.`) sebagai direktori publikasi.
- Markah dan ilustrasi SVG ada di `index.html`, gaya di `style.css`, dan interaksi di `script.js`. Halaman memakai font sistem dan tidak memerlukan aset visual eksternal.

## Sebelum menerima pembayaran

Konfirmasi harga akhir dengan calon peserta sebelum menerima pembayaran. Untuk memperbarui tarif, ubah objek `pricing` di awal `script.js` serta angka pada kartu paket di `index.html`. Ganti semua nomor pembayaran, nama pemilik rekening, serta tautan kontak dan media sosial contoh. Letakkan gambar QRIS resmi bernama `qris.png` di direktori yang sama dengan `index.html`. Jika gambar tidak tersedia, halaman menampilkan kotak petunjuk. Perbarui catatan contoh setelah semua informasi diverifikasi. Bukti dan konfirmasi pembayaran tetap diproses secara manual melalui WhatsApp.
