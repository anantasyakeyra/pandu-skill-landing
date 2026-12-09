/* POST /api/buat-transaksi — membuat transaksi Midtrans Snap.
 * Harga dihitung ulang di server dari config.js, jadi nominal tidak bisa
 * diubah dari peramban. Server Key dibaca dari secret MIDTRANS_SERVER_KEY
 * di Cloudflare Pages dan tidak pernah dikirim ke peramban. */
import '../../config.js';

const C = globalThis.PANDU;

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});

const teks = (v, maks) => String(v ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, maks);

function buatNomorPesanan() {
  const wib = new Date(Date.now() + 7 * 3600e3);                       // tanggal versi WIB
  const tgl = wib.toISOString().slice(2, 10).replaceAll('-', '');
  const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const acak = [...crypto.getRandomValues(new Uint8Array(6))].map(b => huruf[b % huruf.length]).join('');
  return `PSK-${tgl}-${acak}`;
}

export async function onRequestPost({ request, env }) {
  const serverKey = (env.MIDTRANS_SERVER_KEY || '').trim();
  if (!serverKey) return json({ error: 'Server Key Midtrans belum dipasang di Cloudflare.' }, 503);

  let b;
  try { b = await request.json(); } catch { return json({ error: 'Data pesanan tidak valid.' }, 400); }

  const kelas = C.kelas[b.kelas];
  if (!kelas) return json({ error: 'Kelas tidak dikenal.' }, 400);
  const format = ['privat', 'kelompok'].includes(b.format) ? b.format : null;
  if (!format) return json({ error: 'Format kelas tidak dikenal.' }, 400);
  const sesi = Math.trunc(Number(b.sesi));
  if (!(sesi >= 1 && sesi <= 12)) return json({ error: 'Jumlah sesi harus 1–12.' }, 400);
  const peserta = format === 'kelompok' ? Math.trunc(Number(b.peserta)) : 1;
  if (!(peserta >= 1 && peserta <= C.harga.maksPesertaKelompok)) return json({ error: 'Jumlah peserta tidak valid.' }, 400);

  const harga = C.hitungHarga({ format, sesi, peserta });
  const kode = teks(b.voucher, 20).toUpperCase();
  const { diskon } = C.hitungDiskon(harga.total, kode);
  const total = harga.total - diskon;
  if (!(total >= 1)) return json({ error: 'Total pembayaran tidak valid.' }, 400);

  const d = b.data || {};
  const nama = teks(d.nama, 50);
  if (!nama) return json({ error: 'Nama wajib diisi.' }, 400);
  const email = teks(d.email, 80);
  const wa = teks(d.wa, 20).replace(/[^\d+]/g, '');

  const orderId = buatNomorPesanan();
  const rincian = format === 'kelompok' ? `Kelompok ${sesi} sesi x ${peserta} org` : `Privat ${sesi} sesi`;
  const payload = {
    transaction_details: { order_id: orderId, gross_amount: total },
    item_details: [{ id: `${b.kelas}-${format}-${sesi}`, name: `${kelas.nama} - ${rincian}`.slice(0, 50), price: total, quantity: 1 }],
    customer_details: { first_name: nama, ...(email && { email }), ...(wa && { phone: wa }) },
    expiry: { unit: 'minutes', duration: C.batasBayarMenit }
  };

  const host = env.MIDTRANS_PRODUCTION === 'true' ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com';
  let res, hasil;
  try {
    res = await fetch(`${host}/snap/v1/transactions`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: 'Basic ' + btoa(serverKey + ':') },
      body: JSON.stringify(payload)
    });
    hasil = await res.json().catch(() => ({}));
  } catch {
    return json({ error: 'Tidak bisa terhubung ke Midtrans. Coba lagi sebentar.' }, 502);
  }
  if (!res.ok || !hasil.token) {
    const alasan = Array.isArray(hasil.error_messages) ? hasil.error_messages.join(', ') : `HTTP ${res.status}`;
    return json({ error: `Midtrans menolak transaksi (${alasan}).` }, 502);
  }
  return json({ orderId, token: hasil.token, redirectUrl: hasil.redirect_url, total });
}
