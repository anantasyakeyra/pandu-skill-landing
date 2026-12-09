/* Checkout Pandu Skill: paket → data diri → metode bayar → pembayaran → invoice.
 * Metode "Midtrans" memakai payment gateway lewat fungsi server di functions/api/;
 * metode lain diverifikasi manual. Pesanan disimpan di localStorage agar tidak
 * hilang saat halaman dimuat ulang. Pengaturan ada di config.js. */
(() => {
  'use strict';
  const C = window.PANDU;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const rp = C.rupiah;
  const KEY = 'pandu-checkout';
  const KEY_RIWAYAT = 'pandu-riwayat';

  /* ---------- Penyimpanan aman ---------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };

  /* ---------- State ---------- */
  const awal = () => ({
    step: 1, kelas: 'excel', format: 'privat', sesi: 1, peserta: 2,
    data: {}, metode: '', voucher: '', order: null
  });
  let state = Object.assign(awal(), store.get(KEY, {}));

  // Parameter dari halaman utama, mis. ?paket=privat4&kelas=canva
  const q = new URLSearchParams(location.search);
  if (q.size) {
    const p = C.paket[q.get('paket')];
    if (!state.order || ['lunas', 'batal', 'kedaluwarsa'].includes(state.order.status)) {
      state = awal();
      if (p) Object.assign(state, { format: p.format, sesi: p.sesi });
      if (C.kelas[q.get('kelas')]) state.kelas = q.get('kelas');
      if (['privat', 'kelompok'].includes(q.get('format'))) state.format = q.get('format');
      if (q.get('sesi')) state.sesi = clamp(+q.get('sesi'), 1, 12);
      if (q.get('peserta')) state.peserta = clamp(+q.get('peserta'), 1, C.harga.maksPesertaKelompok);
    }
    history.replaceState(null, '', location.pathname);
  }
  const save = () => store.set(KEY, state);

  function clamp(n, a, b) { return Math.min(b, Math.max(a, Number.isFinite(n) ? n : a)); }

  /* ---------- Perhitungan ---------- */
  function hitung() {
    const base = C.hitungHarga(state);
    const { diskon, info: voucherInfo } = C.hitungDiskon(base.total, state.voucher);
    const kodeUnik = state.order?.kodeUnik || 0;
    return { ...base, diskon, voucherInfo, kodeUnik, bayar: base.total - diskon + kodeUnik };
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------- Dialog konfirmasi dalam halaman ---------- */
  function tanya(teks, ya = 'Ya, lanjutkan') {
    const d = $('#konfirmasi');
    $('#konfirmasi-teks').textContent = teks;
    $('#konfirmasi-ya').textContent = ya;
    d.showModal();
    return new Promise(res => {
      const selesai = v => { d.close(); $('#konfirmasi-ya').onclick = $('#konfirmasi-tidak').onclick = d.oncancel = null; res(v); };
      $('#konfirmasi-ya').onclick = () => selesai(true);
      $('#konfirmasi-tidak').onclick = () => selesai(false);
      d.oncancel = () => selesai(false);
    });
  }

  /* ---------- Langkah 1: render pilihan kelas ---------- */
  const tileClass = { excel: 'tile-green', canva: '', notion: 'tile-peach' };
  $('#pilihan-kelas').innerHTML = Object.entries(C.kelas).map(([id, k]) => `
    <label class="option"><input type="radio" name="kelas" value="${id}">
      <span class="option-body column"><span class="tile ${tileClass[id] ?? ''}"><svg class="icon" aria-hidden="true"><use href="#${k.ikon}"/></svg></span>
      <span><strong>${k.nama}</strong></span></span></label>`).join('');

  const f1 = $('#step-1');
  function syncForm1() {
    f1.kelas.value = state.kelas;
    f1.format.value = state.format;
    f1.sesi.value = state.sesi;
    f1.peserta.value = state.peserta;
    $('#grup-peserta').hidden = state.format !== 'kelompok';
    const sisa = 4 - (state.sesi % 4);
    const hint = $('#hint-sesi');
    if (state.format === 'privat' && state.sesi % 4 !== 0) {
      const hemat = C.hitungHarga({ format: 'privat', sesi: state.sesi + sisa }).hemat;
      hint.innerHTML = `💡 Tambah ${sisa} sesi lagi untuk harga bundle — hemat ${rp(hemat)}.`;
    } else if (state.format === 'privat') {
      hint.innerHTML = `✓ Harga bundle aktif — kamu hemat ${rp(C.hitungHarga(state).hemat)}.`;
    } else hint.textContent = `${rp(C.harga.kelompokPerOrangPerSesi)} per orang per sesi.`;
  }
  f1.addEventListener('change', e => {
    const { name, value } = e.target;
    if (name === 'kelas' || name === 'format') state[name] = value;
    if (name === 'sesi') state.sesi = clamp(+value, 1, 12);
    if (name === 'peserta') state.peserta = clamp(+value, 1, C.harga.maksPesertaKelompok);
    syncForm1(); render(); save();
  });
  $$('.counter-btn').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.target;
    const max = t === 'sesi' ? 12 : C.harga.maksPesertaKelompok;
    state[t] = clamp(state[t] + Number(b.dataset.delta), 1, max);
    syncForm1(); render(); save();
  }));
  f1.addEventListener('submit', e => { e.preventDefault(); goTo(2); });

  /* ---------- Langkah 2: data diri ---------- */
  const f2 = $('#step-2');
  const besok = new Date(); besok.setDate(besok.getDate() + 1);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  f2.tanggal.min = iso(besok);
  const maks = new Date(); maks.setMonth(maks.getMonth() + 3);
  f2.tanggal.max = iso(maks);

  const pesanError = {
    nama: 'Isi nama lengkap (minimal 3 huruf).',
    wa: 'Masukkan nomor WhatsApp yang valid, contoh 081234567890.',
    email: 'Format email belum benar.',
    tanggal: 'Pilih tanggal mulai mulai besok sampai 3 bulan ke depan.'
  };
  function validasiField(input) {
    if (!(input.name in pesanError)) return true;
    input.value = input.name === 'wa' ? input.value.replace(/[\s-]/g, '') : input.value.trimStart();
    const ok = input.checkValidity() && (input.name !== 'nama' || input.value.trim().length >= 3);
    input.setAttribute('aria-invalid', String(!ok));
    const err = input.closest('.field').querySelector('.error');
    err.textContent = ok ? '' : pesanError[input.name];
    return ok;
  }
  f2.addEventListener('blur', e => { if (e.target.matches('input')) validasiField(e.target); }, true);
  f2.addEventListener('input', e => {
    if (e.target.getAttribute('aria-invalid') === 'true') validasiField(e.target);
    state.data = Object.fromEntries(new FormData(f2)); save();
  });
  f2.addEventListener('submit', e => {
    e.preventDefault();
    const fields = $$('input[name]', f2).filter(i => i.name in pesanError);
    const hasil = fields.map(validasiField);
    const setuju = f2.setuju.checked;
    $('#error-setuju').textContent = setuju ? '' : 'Centang persetujuan untuk melanjutkan.';
    if (hasil.includes(false) || !setuju) {
      (fields[hasil.indexOf(false)] || f2.setuju).focus();
      toast('Periksa kembali isian yang ditandai.');
      return;
    }
    state.data = Object.fromEntries(new FormData(f2));
    save(); goTo(3);
  });
  function syncForm2() {
    for (const [k, v] of Object.entries(state.data || {})) {
      const el = f2.elements[k];
      if (!el) continue;
      if (k === 'setuju') f2.setuju.checked = true;
      else if (el instanceof RadioNodeList) el.value = v;
      else el.value = v;
    }
  }

  /* ---------- Langkah 3: metode bayar ---------- */
  const ikonGrup = { 'Otomatis': 'i-shield', 'QRIS': 'i-qr', 'E-wallet': 'i-wallet', 'Transfer bank': 'i-bank' };
  const badgeGrup = { 'Otomatis': 'Lunas otomatis', 'QRIS': 'Paling cepat' };
  const grup = {};
  const metodeTampil = Object.entries(C.pembayaran).filter(([, m]) => C.pembayaranManual || m.grup === 'Otomatis');
  for (const [id, m] of metodeTampil) (grup[m.grup] ??= []).push([id, m]);
  // Metode yang tersimpan tapi sudah disembunyikan: kembalikan ke pilihan yang tersedia.
  function metodeBawaan() {
    if (!state.order && !metodeTampil.some(([id]) => id === state.metode)) state.metode = metodeTampil.length === 1 ? metodeTampil[0][0] : '';
  }
  if (!C.pembayaranManual) $('#step-3 .panel-head p').innerHTML = 'Pembayaran diproses oleh <strong>Midtrans</strong>: pilih QRIS, e-wallet, virtual account bank, atau kartu di jendela pembayaran. Status lunas terverifikasi otomatis. Punya kode voucher? Masukkan di ringkasan pesanan.';
  $('#daftar-metode').innerHTML = Object.entries(grup).map(([g, list]) => `
    <fieldset class="method-group"><legend><svg class="icon" aria-hidden="true"><use href="#${ikonGrup[g]}"/></svg> ${g === 'Otomatis' ? 'Payment gateway' : g}${badgeGrup[g] ? ` <span class="badge">${badgeGrup[g]}</span>` : ''}</legend>
      <div class="option-grid ${list.length > 1 ? 'methods' : ''}">
      ${list.map(([id, m]) => `<label class="option method"><input type="radio" name="metode" value="${id}">
        <span class="option-body"><span class="brand-chip brand-${id}">${m.nama}</span><small>${m.info || (g === 'E-wallet' ? 'Transfer ke nomor e-wallet' : 'Transfer antarbank/ATM')}</small></span></label>`).join('')}
      </div></fieldset>`).join('');
  const f3 = $('#step-3');
  f3.addEventListener('change', e => { if (e.target.name === 'metode') { state.metode = e.target.value; $('#error-metode').textContent = ''; save(); render(); } });
  f3.addEventListener('submit', e => {
    e.preventDefault();
    if (!state.metode) { $('#error-metode').textContent = 'Pilih salah satu metode pembayaran.'; return; }
    if (state.metode === 'midtrans') buatPesananMidtrans();
    else buatPesanan();
  });

  function buatPesanan() {
    const now = new Date();
    const tgl = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const acak = Math.random().toString(36).slice(2, 6).toUpperCase();
    const pakaiKodeUnik = state.metode !== 'qris';
    state.order = {
      id: `PSK-${tgl}-${acak}`,
      dibuat: now.getTime(),
      kedaluwarsa: now.getTime() + C.batasBayarMenit * 60000,
      kodeUnik: pakaiKodeUnik ? 101 + Math.floor(Math.random() * 399) : 0,
      status: 'menunggu'
    };
    const h = hitung();
    state.order.total = h.bayar;
    simpanRiwayat();
    save();
    goTo(4);
    toast('Pesanan dibuat. Silakan selesaikan pembayaran.');
  }

  /* ---------- Payment gateway Midtrans ---------- */
  async function buatPesananMidtrans() {
    const btn = $('#tombol-buat');
    if (btn.disabled) return;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    try {
      const d = state.data || {};
      const res = await fetch('/api/buat-transaksi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kelas: state.kelas, format: state.format, sesi: state.sesi, peserta: state.peserta,
          voucher: state.voucher, data: { nama: d.nama, email: d.email, wa: d.wa }
        })
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || 'Gagal membuat transaksi. Coba lagi.');
      const now = Date.now();
      state.order = {
        id: j.orderId, dibuat: now, kedaluwarsa: now + C.batasBayarMenit * 60000,
        kodeUnik: 0, status: 'menunggu', total: j.total,
        gateway: 'midtrans', snapToken: j.token
      };
      simpanRiwayat(); save(); goTo(4);
      bukaSnap();
    } catch (err) {
      toast(err instanceof TypeError ? 'Tidak bisa terhubung ke server pembayaran.' : err.message);
    } finally {
      btn.disabled = false; btn.removeAttribute('aria-busy');
    }
  }

  let snapDimuat;
  function muatSnap() {
    if (window.snap) return Promise.resolve();
    return snapDimuat ??= new Promise((ok, gagal) => {
      const s = document.createElement('script');
      s.src = `https://app.${C.midtrans.production ? '' : 'sandbox.'}midtrans.com/snap/snap.js`;
      s.dataset.clientKey = C.midtrans.clientKey;
      s.onload = ok;
      s.onerror = () => { snapDimuat = null; s.remove(); gagal(new Error('Jendela pembayaran Midtrans gagal dimuat.')); };
      document.head.append(s);
    });
  }

  async function bukaSnap() {
    const o = state.order;
    if (!o?.snapToken || o.status !== 'menunggu') return;
    try { await muatSnap(); } catch (e) { toast(e.message); return; }
    window.snap.pay(o.snapToken, {
      onSuccess: () => cekStatus(),
      onPending: () => { toast('Menunggu pembayaran diselesaikan.'); cekStatus({ diam: true }); },
      onError: () => toast('Pembayaran gagal. Coba lagi atau pilih metode lain.'),
      onClose: () => cekStatus({ diam: true })
    });
  }

  let sedangCek = false;
  async function cekStatus({ diam = false } = {}) {
    const o = state.order;
    if (!o || o.gateway !== 'midtrans' || o.status !== 'menunggu' || sedangCek) return;
    sedangCek = true;
    const btn = $('#cek-status');
    if (btn) btn.disabled = true;
    try {
      const res = await fetch('/api/status?order_id=' + encodeURIComponent(o.id));
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || 'Gagal mengecek status pembayaran.');
      if (state.order !== o) return;
      if (j.status === 'lunas') {
        o.jenisBayar = j.paymentType;
        lunas();
        toast('Pembayaran berhasil diterima Midtrans!');
      } else if (j.status === 'kedaluwarsa' || j.status === 'batal') {
        o.status = j.status; simpanRiwayat(); save(); tampilStatus(); jalankanTimer();
        toast(j.status === 'batal' ? 'Pembayaran dibatalkan atau ditolak.' : 'Waktu pembayaran habis.');
      } else if (!diam) {
        toast('Pembayaran belum diterima. Selesaikan di jendela Midtrans.');
      }
    } catch (e) {
      if (!diam) toast(e instanceof TypeError ? 'Tidak bisa terhubung ke server pembayaran.' : e.message);
    } finally {
      sedangCek = false;
      if (btn) btn.disabled = false;
    }
  }
  $('#pay-target').addEventListener('click', e => {
    if (e.target.closest('#buka-snap')) bukaSnap();
    if (e.target.closest('#cek-status')) cekStatus();
  });

  /* ---------- Langkah 4: pembayaran ---------- */
  const caraBayar = {
    'Otomatis': ['Klik <b>Bayar sekarang</b> untuk membuka jendela pembayaran resmi Midtrans.', 'Pilih QRIS, GoPay, ShopeePay, atau virtual account bank, lalu ikuti petunjuknya.', 'Setelah pembayaran berhasil, status pesanan otomatis menjadi <b>Lunas</b> tanpa perlu unggah bukti.', 'Jendela tertutup? Klik <b>Bayar sekarang</b> lagi atau <b>Cek status pembayaran</b>.'],
    'QRIS': ['Buka aplikasi e-wallet atau m-banking yang mendukung QRIS.', 'Pilih menu <b>Scan/Bayar</b>, lalu arahkan kamera ke kode QR.', 'Pastikan nama merchant <b>Pandu Skill</b> dan masukkan nominal sesuai total.', 'Selesaikan pembayaran, lalu screenshot bukti bayar.'],
    'E-wallet': ['Buka aplikasi {m} dan pilih menu <b>Kirim/Transfer</b>.', 'Masukkan nomor tujuan di atas dan cek nama penerima.', 'Masukkan nominal <b>persis</b> sesuai total (termasuk 3 digit kode unik).', 'Konfirmasi dengan PIN, lalu screenshot bukti bayar.'],
    'Transfer bank': ['Buka m-banking / internet banking / ATM.', 'Pilih <b>Transfer</b> ke rekening {m} di atas.', 'Masukkan nominal <b>persis</b> sesuai total (termasuk 3 digit kode unik) agar otomatis teridentifikasi.', 'Simpan struk atau screenshot bukti transfer.']
  };

  function renderPembayaran() {
    const o = state.order; if (!o) return;
    const m = C.pembayaran[state.metode];
    const h = hitung();
    $('#no-pesanan').textContent = o.id;
    $('#total-bayar').textContent = rp(h.bayar);
    $('#total-bayar-raw').textContent = String(h.bayar);
    const gw = o.gateway === 'midtrans';
    $('#info-kode-unik').innerHTML = gw
      ? 'Nominal sudah termasuk diskon. Status pembayaran dicek langsung ke Midtrans.'
      : o.kodeUnik
      ? `Termasuk kode unik <b>${o.kodeUnik}</b> untuk mempercepat verifikasi. Transfer tepat sampai 3 digit terakhir.`
      : 'Nominal sudah termasuk diskon. Tidak ada biaya tambahan.';
    $('.upload').hidden = gw;
    const target = $('#pay-target');
    if (gw) {
      target.innerHTML = `<div class="gateway"><span class="brand-chip brand-midtrans">Midtrans</span>
        <div><h3>Bayar lewat payment gateway</h3><p>QRIS, GoPay, ShopeePay, dan virtual account bank dalam satu jendela pembayaran resmi Midtrans.</p>
        ${C.midtrans.production ? '' : '<p class="hint">Mode Sandbox: tidak ada uang sungguhan. Selesaikan pembayaran memakai simulator Midtrans.</p>'}
        <div class="gateway-actions"><button type="button" class="button button-primary" id="buka-snap"><svg class="icon" aria-hidden="true"><use href="#i-shield"/></svg> Bayar sekarang</button>
        <button type="button" class="button" id="cek-status"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg> Cek status pembayaran</button></div></div></div>`;
    } else if (state.metode === 'qris') {
      target.innerHTML = `<div class="qris-wrap"><div class="qr-frame">${qrDemo(o.id)}<img id="qris-asli" alt="Kode QRIS Pandu Skill" hidden></div>
        <div><span class="brand-chip brand-qris">QRIS</span><h3>Pandu Skill</h3><p>Scan dengan GoPay, OVO, DANA, ShopeePay, LinkAja, atau m-banking apa pun.</p>
        <p class="hint" id="qr-ket">${C.demoMode ? 'QR di samping hanya ilustrasi demo. Letakkan <code>qris.png</code> resmi agar tampil di sini.' : ''}</p></div></div>`;
      const img = $('#qris-asli');
      img.onload = () => { img.hidden = false; $('.qr-demo', target)?.remove(); const k = $('#qr-ket'); if (k) k.textContent = ''; };
      img.src = 'qris.png';
    } else {
      target.innerHTML = `<div class="account"><span class="brand-chip brand-${state.metode}">${m.nama}</span>
        <div class="account-info"><small>${m.grup === 'E-wallet' ? 'Nomor ' + m.nama : 'Nomor rekening'}</small><strong class="mono" id="nomor-tujuan">${m.nomor.replace(/(\d{4})(?=\d)/g, '$1 ')}</strong><span>a.n. ${m.atasNama}</span></div>
        <button type="button" class="button copy-btn" data-copy-value="${m.nomor}"><svg class="icon" aria-hidden="true"><use href="#i-copy"/></svg> Salin</button></div>`;
    }
    $('#cara-bayar').innerHTML = caraBayar[m.grup].map(s => `<li>${s.replace('{m}', m.nama)}</li>`).join('');
    $('#simulasi-bayar').hidden = !C.demoMode || gw;
    $('#wa-konfirmasi').href = C.waLink(pesanKonfirmasi());
    tampilStatus();
  }

  function tampilStatus() {
    const o = state.order; if (!o) return;
    const pill = $('#status-pesanan');
    const label = { menunggu: 'Menunggu pembayaran', verifikasi: 'Sedang diverifikasi', kedaluwarsa: 'Kedaluwarsa', batal: 'Dibatalkan', lunas: 'Lunas' }[o.status];
    pill.textContent = label; pill.dataset.status = o.status;
    $('#verify-box').hidden = o.status !== 'verifikasi';
    $('#sudah-bayar').hidden = o.gateway === 'midtrans' || o.status !== 'menunggu';
    $('#buka-snap')?.toggleAttribute('hidden', o.status !== 'menunggu');
    $('#cek-status')?.toggleAttribute('hidden', o.status !== 'menunggu');
    $('#sudah-bayar').disabled = false;
    if (o.status === 'kedaluwarsa') {
      $('#sudah-bayar').hidden = true;
      $('#ganti-metode').innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-back"/></svg> Buat ulang pesanan';
    }
  }

  function pesanKonfirmasi() {
    const d = state.data, h = hitung(), m = C.pembayaran[state.metode];
    return [
      `Halo ${C.brand}, saya sudah membayar pesanan berikut:`,
      `• No. pesanan: ${state.order.id}`,
      `• Nama: ${d.nama}`,
      `• Kelas: ${C.kelas[state.kelas].nama}`,
      `• Paket: ${detailPaket()}`,
      `• Mulai: ${tglIndo(d.tanggal)}, ${d.waktu}`,
      `• Metode: ${m.nama}`,
      `• Total: ${rp(h.bayar)}`,
      ``, `Bukti pembayaran saya lampirkan. Terima kasih!`
    ].join('\n');
  }

  let timer;
  function jalankanTimer() {
    clearInterval(timer);
    const tick = () => {
      const o = state.order;
      if (!o || o.status !== 'menunggu') { $('#countdown').classList.toggle('off', true); return; }
      $('#countdown').classList.remove('off');
      const sisa = Math.max(0, o.kedaluwarsa - Date.now());
      const mnt = Math.floor(sisa / 60000), dtk = Math.floor(sisa / 1000) % 60;
      $('#sisa-waktu').textContent = `${String(mnt).padStart(2, '0')}:${String(dtk).padStart(2, '0')}`;
      $('#countdown').classList.toggle('urgent', sisa < 5 * 60000);
      if (sisa === 0) { o.status = 'kedaluwarsa'; simpanRiwayat(); save(); tampilStatus(); toast('Waktu pembayaran habis.'); }
    };
    tick(); timer = setInterval(tick, 1000);
  }

  // Unggah bukti
  const inputBukti = $('#bukti'), dz = $('#dropzone');
  function terimaFile(file) {
    const info = $('#info-bukti');
    if (!file) return;
    if (!file.type.startsWith('image/')) { info.textContent = 'File harus berupa gambar (JPG/PNG).'; return; }
    if (file.size > 5 * 1024 * 1024) { info.textContent = 'Ukuran file melebihi 5 MB.'; return; }
    const url = URL.createObjectURL(file);
    const img = $('#preview-bukti');
    img.src = url; img.hidden = false; dz.classList.add('has-file');
    info.textContent = `✓ ${file.name} (${Math.round(file.size / 1024)} KB) siap dikirim.`;
    state.order.bukti = file.name; save();
  }
  inputBukti.addEventListener('change', () => terimaFile(inputBukti.files[0]));
  ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('drag'); }));
  dz.addEventListener('drop', e => terimaFile(e.dataTransfer.files[0]));

  let verifTimer;
  $('#sudah-bayar').addEventListener('click', async () => {
    if (!state.order.bukti && !(await tanya('Kamu belum mengunggah bukti pembayaran. Lanjutkan tanpa bukti?', 'Lanjutkan tanpa bukti'))) return;
    state.order.status = 'verifikasi'; simpanRiwayat(); save(); tampilStatus(); jalankanTimer();
    $('#verify-box').scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (C.demoMode) {
      toast('Demo: pembayaran akan diverifikasi otomatis…');
      clearTimeout(verifTimer);
      verifTimer = setTimeout(lunas, 3500);
    }
  });
  $('#simulasi-bayar').addEventListener('click', lunas);
  $('#ganti-metode').addEventListener('click', () => {
    if (state.order && state.order.status !== 'kedaluwarsa') { state.order.status = 'batal'; simpanRiwayat(); }
    state.order = null; save();
    $('#ganti-metode').innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-back"/></svg> Ganti metode';
    goTo(3);
  });
  $('#batal-pesanan').addEventListener('click', async () => {
    if (!(await tanya('Batalkan pesanan ini? Kamu bisa membuat pesanan baru kapan saja.', 'Ya, batalkan'))) return;
    state.order.status = 'batal'; simpanRiwayat();
    state = awal(); save(); syncAll(); goTo(1);
    toast('Pesanan dibatalkan.');
  });

  function lunas() {
    clearTimeout(verifTimer);
    if (!state.order || state.order.status === 'lunas') return;
    state.order.status = 'lunas';
    state.order.dibayar = Date.now();
    simpanRiwayat(); save();
    goTo(5);
  }

  /* ---------- Langkah 5: invoice ---------- */
  function renderInvoice() {
    const o = state.order, d = state.data, h = hitung(), m = C.pembayaran[state.metode];
    $('#nama-selesai').textContent = d.nama;
    $('#inv-no').textContent = o.id.replace('PSK', 'INV');
    $('#inv-tanggal').textContent = new Date(o.dibayar).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' });
    $('#inv-nama').textContent = d.nama;
    $('#inv-kontak').textContent = [d.wa, d.email].filter(Boolean).join(' · ');
    $('#inv-jadwal').textContent = `${tglIndo(d.tanggal)} · ${d.waktu}`;
    const jenis = o.jenisBayar ? ' · ' + o.jenisBayar.replaceAll('_', ' ').toUpperCase() : '';
    $('#inv-metode').textContent = `Dibayar via ${m.nama}${jenis}`;
    const satuan = state.format === 'kelompok' ? C.harga.kelompokPerOrangPerSesi : C.harga.privatPerSesi;
    const qty = state.format === 'kelompok' ? `${state.sesi} sesi × ${state.peserta} org` : `${state.sesi} sesi`;
    $('#inv-items').innerHTML = `<tr><td><strong>${C.kelas[state.kelas].nama}</strong><br><small>${state.format === 'kelompok' ? 'Kelompok kecil' : 'Privat'} · Google Meet · @ ${rp(satuan)}</small></td><td>${qty}</td><td>${rp(h.normal)}</td></tr>`;
    const rows = [];
    if (h.hemat) rows.push(['Hemat paket bundle', '−' + rp(h.hemat)]);
    if (h.diskon) rows.push([`Voucher ${state.voucher}`, '−' + rp(h.diskon)]);
    if (h.kodeUnik) rows.push(['Kode unik', '+' + rp(h.kodeUnik)]);
    rows.push(['Total dibayar', rp(h.bayar)]);
    $('#inv-total').innerHTML = rows.map(([a, b], i) => `<tr class="${i === rows.length - 1 ? 'grand' : ''}"><th scope="row" colspan="2">${a}</th><td>${b}</td></tr>`).join('');

    const jam = { Pagi: 9, Siang: 13, Malam: 19 }[String(d.waktu).split(' ')[0]] ?? 9;
    const t = d.tanggal.replaceAll('-', '');
    const pad = n => String(n).padStart(2, '0');
    const dates = `${t}T${pad(jam)}0000/${t}T${pad(jam + 1)}3000`;
    $('#tambah-kalender').href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Kelas ' + C.kelas[state.kelas].nama + ' — Pandu Skill')}&dates=${dates}&details=${encodeURIComponent('No. pesanan ' + o.id + '\nTautan Google Meet akan dikirim tutor via WhatsApp.')}`;
    $('#wa-tutor').href = C.waLink(`Halo ${C.brand}, saya ${d.nama} (pesanan ${o.id}) sudah lunas. Kapan saya menerima tautan Google Meet?`);
  }
  $('#cetak').addEventListener('click', () => window.print());
  $('#pesan-lagi').addEventListener('click', () => { state = awal(); save(); syncAll(); goTo(1); });

  /* ---------- Ringkasan ---------- */
  function detailPaket() {
    return state.format === 'kelompok'
      ? `Kelompok · ${state.sesi} sesi · ${state.peserta} orang`
      : `Privat · ${state.sesi} sesi`;
  }
  function render() {
    const h = hitung(), k = C.kelas[state.kelas];
    $('#sum-kelas').textContent = k.nama;
    $('#sum-detail').textContent = detailPaket() + (state.metode ? ` · ${C.pembayaran[state.metode].nama}` : '');
    $('#sum-ikon').className = 'tile ' + (tileClass[state.kelas] ?? '');
    $('#sum-ikon use').setAttribute('href', '#' + k.ikon);
    const lines = [];
    if (state.format === 'kelompok') lines.push([`${rp(C.harga.kelompokPerOrangPerSesi)} × ${state.sesi} sesi × ${state.peserta} org`, rp(h.normal)]);
    else lines.push([`${rp(C.harga.privatPerSesi)} × ${state.sesi} sesi`, rp(h.normal)]);
    if (h.hemat) lines.push(['Hemat bundle 4 sesi', '−' + rp(h.hemat), 'good']);
    if (h.diskon) lines.push([`Voucher ${state.voucher}`, '−' + rp(h.diskon), 'good']);
    if (h.kodeUnik) lines.push(['Kode unik', '+' + rp(h.kodeUnik)]);
    $('#sum-lines').innerHTML = lines.map(([a, b, c]) => `<div class="${c || ''}"><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('#sum-total').textContent = rp(h.bayar);
    $('#total-mini').textContent = rp(h.bayar);
    const info = $('#info-voucher');
    if (state.voucher && h.voucherInfo) {
      info.innerHTML = h.voucherInfo.gagal
        ? `<span class="warn">${state.voucher}: ${h.voucherInfo.gagal}</span>`
        : `<span class="ok">✓ ${h.voucherInfo.label}</span> <button type="button" class="link-btn" id="hapus-voucher">Hapus</button>`;
    }
    const terkunci = !!state.order;
    $('#kode-voucher').disabled = terkunci;
    $('#form-voucher button').disabled = terkunci;
    $('#hapus-voucher')?.toggleAttribute('hidden', terkunci);
    $$('#info-voucher [data-voucher]').forEach(b => { b.disabled = terkunci; });
  }

  $('#form-voucher').addEventListener('submit', e => {
    e.preventDefault();
    pakaiVoucher($('#kode-voucher').value);
  });
  $('#info-voucher').addEventListener('click', e => {
    if (e.target.dataset.voucher) pakaiVoucher(e.target.dataset.voucher);
    if (e.target.id === 'hapus-voucher') {
      state.voucher = ''; $('#kode-voucher').value = '';
      $('#info-voucher').innerHTML = 'Voucher dihapus.'; save(); render();
    }
  });
  function pakaiVoucher(kode) {
    kode = kode.trim().toUpperCase();
    if (!kode) return;
    if (state.order) { toast('Voucher tidak bisa diubah setelah pesanan dibuat.'); return; }
    $('#kode-voucher').value = kode;
    if (!C.voucher[kode]) { $('#info-voucher').innerHTML = `<span class="warn">Kode “${kode.replace(/[<>&"]/g, '')}” tidak ditemukan.</span>`; return; }
    state.voucher = kode; save(); render();
    if (hitung().diskon) toast(`Voucher ${kode} dipakai!`);
  }

  $('.summary-toggle').addEventListener('click', e => {
    const open = e.currentTarget.getAttribute('aria-expanded') !== 'true';
    e.currentTarget.setAttribute('aria-expanded', String(open));
    $('#ringkasan').classList.toggle('open', open);
  });

  /* ---------- Navigasi langkah ---------- */
  function goTo(n, { fokus = true } = {}) {
    // Langkah 1–3 terkunci jika pesanan sudah dibuat.
    if (state.order && n < 4 && !['batal', 'kedaluwarsa'].includes(state.order.status)) n = state.order.status === 'lunas' ? 5 : 4;
    if (!state.order && n >= 4) n = Math.min(n, 3);
    state.step = n; save();
    $$('.panel').forEach(p => { p.hidden = Number(p.dataset.step) !== n; });
    $$('.stepper li').forEach(li => {
      const s = Number(li.dataset.step);
      li.classList.toggle('done', s < n);
      if (s === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('#pengumuman-langkah').textContent = `Langkah ${n}: ${$(`.stepper li[data-step="${n}"] .label`).textContent}`;
    document.body.dataset.step = n;
    if (n === 1) syncForm1();
    if (n === 2) syncForm2();
    if (n === 3) { metodeBawaan(); $$('input[name="metode"]').forEach(i => { i.checked = i.value === state.metode; }); }
    if (n === 4) { renderPembayaran(); jalankanTimer(); }
    if (n === 5) { clearInterval(timer); renderInvoice(); }
    render();
    if (fokus) {
      window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      $(`.panel[data-step="${n}"] h1`)?.focus({ preventScroll: true });
    }
  }
  $$('[data-go]').forEach(b => b.addEventListener('click', () => goTo(Number(b.dataset.go))));
  // Klik langkah yang sudah selesai pada stepper
  $$('.stepper li').forEach(li => li.addEventListener('click', () => {
    const s = Number(li.dataset.step);
    if (li.classList.contains('done') && s <= 3) goTo(s);
  }));

  /* ---------- Salin ---------- */
  document.addEventListener('click', async e => {
    const b = e.target.closest('.copy-btn'); if (!b) return;
    const val = b.dataset.copyValue ?? $('#' + b.dataset.copyTarget)?.textContent ?? '';
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(val);
      else throw 0;
    } catch {
      const ta = Object.assign(document.createElement('textarea'), { value: val });
      ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select();
      try { document.execCommand('copy'); } catch {} ta.remove();
    }
    const old = b.innerHTML;
    b.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg> Tersalin';
    b.classList.add('copied');
    $('#status-salin').textContent = `${val} tersalin.`;
    setTimeout(() => { b.innerHTML = old; b.classList.remove('copied'); }, 1800);
  });

  /* ---------- Riwayat ---------- */
  function simpanRiwayat() {
    if (!state.order) return;
    const list = store.get(KEY_RIWAYAT, []);
    const snap = { ...state, step: undefined };
    const i = list.findIndex(x => x.order.id === state.order.id);
    if (i >= 0) list[i] = snap; else list.unshift(snap);
    store.set(KEY_RIWAYAT, list.slice(0, 20));
    hitungRiwayat();
  }
  function hitungRiwayat() {
    const n = store.get(KEY_RIWAYAT, []).length;
    const b = $('#jumlah-riwayat'); b.textContent = n; b.hidden = !n;
  }
  const dlg = $('#riwayat');
  $('#buka-riwayat').addEventListener('click', () => {
    const list = store.get(KEY_RIWAYAT, []);
    // Tandai yang sudah lewat batas waktu
    list.forEach(x => { if (x.order.status === 'menunggu' && Date.now() > x.order.kedaluwarsa) x.order.status = 'kedaluwarsa'; });
    const label = { menunggu: 'Menunggu', verifikasi: 'Verifikasi', kedaluwarsa: 'Kedaluwarsa', batal: 'Batal', lunas: 'Lunas' };
    $('#daftar-riwayat').innerHTML = list.length ? list.map(x => `
      <li><div><strong class="mono">${x.order.id}</strong><small>${C.kelas[x.kelas].nama} · ${new Date(x.order.dibuat).toLocaleDateString('id-ID')}</small></div>
      <span class="status-pill" data-status="${x.order.status}">${label[x.order.status]}</span>
      <strong>${rp(x.order.total)}</strong>
      ${['menunggu', 'verifikasi', 'lunas'].includes(x.order.status) ? `<button type="button" class="button" data-buka="${x.order.id}">Buka</button>` : '<span></span>'}</li>`).join('')
      : '<li class="empty">Belum ada pesanan.</li>';
    dlg.showModal();
  });
  $('#tutup-riwayat').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => {
    if (e.target === dlg) dlg.close();
    const id = e.target.dataset?.buka; if (!id) return;
    const x = store.get(KEY_RIWAYAT, []).find(r => r.order.id === id);
    if (!x) return;
    state = Object.assign(awal(), x); save(); syncAll();
    dlg.close();
    goTo(x.order.status === 'lunas' ? 5 : 4);
    if (x.order.gateway === 'midtrans') cekStatus({ diam: true });
  });

  /* ---------- Utilitas ---------- */
  function tglIndo(s) {
    if (!s) return '-';
    const [y, mo, d] = s.split('-').map(Number);
    return new Date(y, mo - 1, d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  // QR ilustrasi (bukan QRIS asli) — pola deterministik dari nomor pesanan.
  function qrDemo(seed) {
    const N = 29; let h = 0;
    for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32);
    const finder = (x, y) => [[0, 7], [1, 5], [2, 3]].map(([o, s], i) =>
      `<rect x="${x + o}" y="${y + o}" width="${s}" height="${s}" fill="${i === 1 ? '#fff' : '#111'}"/>`).join('');
    const inFinder = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
    const inCenter = (x, y) => x > 10 && x < 18 && y > 11 && y < 17;
    let cells = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
      if (!inFinder(x, y) && !inCenter(x, y) && rnd() > .52) cells += `M${x} ${y}h1v1h-1z`;
    return `<svg class="qr-demo" viewBox="-2 -2 ${N + 4} ${N + 4}" role="img" aria-label="Ilustrasi kode QR demo">
      <rect x="-2" y="-2" width="${N + 4}" height="${N + 4}" fill="#fff"/><path d="${cells}" fill="#111"/>
      ${finder(0, 0)}${finder(N - 7, 0)}${finder(0, N - 7)}
      <rect x="9.5" y="11.5" width="10" height="6" rx="1" fill="#111"/><text x="14.5" y="15.5" font-size="2.4" font-weight="800" fill="#defa99" text-anchor="middle" font-family="system-ui">DEMO</text></svg>`;
  }

  /* ---------- Tema ---------- */
  const root = document.documentElement, themeBtn = $('.theme-toggle');
  function syncTheme() {
    const light = root.dataset.theme === 'light';
    themeBtn.setAttribute('aria-label', `Aktifkan mode ${light ? 'gelap' : 'terang'}`);
    $('use', themeBtn).setAttribute('href', light ? '#i-moon' : '#i-sun');
  }
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('pandu-theme', root.dataset.theme); } catch {}
    syncTheme();
  });
  syncTheme();

  /* ---------- Mulai ---------- */
  function syncAll() { syncForm1(); syncForm2(); $('#kode-voucher').value = state.voucher || ''; }
  if (!C.pembayaranManual) {
    $('#demo-banner').hidden = C.midtrans.production;
    $('#demo-banner').innerHTML = '<strong>Mode uji coba.</strong> Pembayaran memakai Midtrans Sandbox — tidak ada uang sungguhan. <a href="https://github.com/anantasyakeyra/pandu-skill-landing#tata-cara-pembayaran" target="_blank" rel="noopener noreferrer">Lihat tata cara pembayaran</a>.';
  } else $('#demo-banner').hidden = !C.demoMode;
  $('#wa-bantuan').href = C.waLink(`Halo ${C.brand}, saya butuh bantuan saat checkout.`);
  C.pasangTraktir();
  syncAll(); hitungRiwayat();
  if (state.order?.status === 'menunggu' && Date.now() > state.order.kedaluwarsa) { state.order.status = 'kedaluwarsa'; simpanRiwayat(); }
  goTo(state.step || 1, { fokus: false });
  if (C.demoMode && state.order?.status === 'verifikasi') verifTimer = setTimeout(lunas, 3500);
  if (state.order?.gateway === 'midtrans' && state.order.status === 'menunggu') cekStatus({ diam: true });
  if (location.hash === '#riwayat') { history.replaceState(null, '', location.pathname); $('#buka-riwayat').click(); }
})();
