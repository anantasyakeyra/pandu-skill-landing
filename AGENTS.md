# Pandu Skill

- Antarmuka berbahasa Indonesia. Situs statis tanpa kerangka kerja atau proses build: `index.html` (landing) dan `checkout.html` (pendaftaran & pembayaran). Di-hosting di Cloudflare Pages (https://pandu-skill.pages.dev).
- Semua harga, kontak, metode pembayaran, voucher, dan `demoMode` berada di `config.js`; jangan menulis harga langsung di HTML/JS lain (kartu paket diisi dari config).
- `config.js` memakai `globalThis.PANDU` karena juga diimpor oleh fungsi server di `functions/api/`; jangan ganti ke `window`.
- Payment gateway Midtrans Snap: `functions/api/buat-transaksi.js` menghitung ulang harga dari `config.js` lalu meminta token; `functions/api/status.js` menanyakan status. Pesanan Midtrans hanya ditandai lunas bila Midtrans menyatakan `settlement` (atau `capture` + `accept`).
- Server Key hanya ada di secret Cloudflare `MIDTRANS_SERVER_KEY`; jangan pernah menulisnya di repo. Client Key (publik) ada di `config.js`.
- Checkout menyimpan pesanan dan tema di `localStorage` (dibungkus try/catch). Tidak ada database. Metode manual disembunyikan (`pembayaranManual: false`); bila diaktifkan, diverifikasi via WhatsApp kecuali `demoMode`.
- `qris.png` opsional dan harus QRIS resmi. Tanpa file itu, mode demo menampilkan QR ilustrasi berlabel DEMO.
- Jaga aksesibilitas: fokus berpindah ke judul tiap langkah, pengumuman `role="status"`, navigasi keyboard, tema gelap/terang, dan pengurangan gerak.
