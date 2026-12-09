/* GET /api/status?order_id=PSK-... — menanyakan status pembayaran ke Midtrans.
 * Pesanan baru dianggap lunas jika Midtrans sendiri yang menyatakannya,
 * bukan berdasarkan klaim dari peramban. */
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});

export async function onRequestGet({ request, env }) {
  const orderId = new URL(request.url).searchParams.get('order_id') || '';
  if (!/^PSK-\d{6}-[A-Z0-9]{6}$/.test(orderId)) return json({ error: 'Nomor pesanan tidak valid.' }, 400);
  const serverKey = (env.MIDTRANS_SERVER_KEY || '').trim();
  if (!serverKey) return json({ error: 'Server Key Midtrans belum dipasang di Cloudflare.' }, 503);

  const host = env.MIDTRANS_PRODUCTION === 'true' ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com';
  let res, t;
  try {
    res = await fetch(`${host}/v2/${orderId}/status`, {
      headers: { Accept: 'application/json', Authorization: 'Basic ' + btoa(serverKey + ':') }
    });
    t = await res.json().catch(() => ({}));
  } catch {
    return json({ error: 'Tidak bisa terhubung ke Midtrans. Coba lagi sebentar.' }, 502);
  }

  // Midtrans menjawab 404 bila pembeli belum memilih metode di jendela Snap.
  if (String(t.status_code) === '404' || res.status === 404) return json({ status: 'menunggu' });
  if (!res.ok || !t.transaction_status) return json({ error: 'Gagal mengecek status ke Midtrans.' }, 502);

  const s = t.transaction_status;
  const status =
    s === 'settlement' || (s === 'capture' && t.fraud_status === 'accept') ? 'lunas'
    : s === 'expire' ? 'kedaluwarsa'
    : ['cancel', 'deny', 'failure'].includes(s) ? 'batal'
    : 'menunggu';

  return json({ status, transactionStatus: s, paymentType: t.payment_type || null, grossAmount: Number(t.gross_amount) || null });
}
