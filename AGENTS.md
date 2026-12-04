# Pandu Skill

- Antarmuka berbahasa Indonesia. Situs statis tanpa kerangka kerja atau proses build: `index.html` (landing) dan `checkout.html` (pendaftaran & pembayaran).
- Semua harga, kontak, metode pembayaran, voucher, dan `demoMode` berada di `config.js`; jangan menulis harga langsung di HTML/JS lain (kartu paket diisi dari config).
- Checkout menyimpan pesanan dan tema di `localStorage` (dibungkus try/catch). Tidak ada server atau payment gateway; verifikasi tetap manual via WhatsApp kecuali `demoMode`.
- `qris.png` opsional dan harus QRIS resmi. Tanpa file itu, mode demo menampilkan QR ilustrasi berlabel DEMO.
- Jaga aksesibilitas: fokus berpindah ke judul tiap langkah, pengumuman `role="status"`, navigasi keyboard, tema gelap/terang, dan pengurangan gerak.
