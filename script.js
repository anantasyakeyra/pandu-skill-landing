// Harga, kontak, dan metode pembayaran diatur di config.js.
const C = window.PANDU;
const formatPrice = C.rupiah;

const recommendations = {
  kuliah: ['Excel dasar dan Notion untuk jadwal.', 'Pakai Excel untuk mengolah data tugas dan Notion untuk mencatat tenggat dalam satu tempat.'],
  kantor: ['Excel untuk pemula.', 'Mulai dari tabel dan rumus dasar untuk merapikan data kerja dan membuat rekap.'],
  jualan: ['Canva untuk konten dan Excel untuk pencatatan.', 'Buat materi promosi di Canva dan catat pesanan serta pemasukan di Excel.'],
  jadwal: ['Notion untuk produktivitas.', 'Satukan catatan, daftar tugas, dan jadwal supaya mudah dilihat kembali.']
};
const choices = [...document.querySelectorAll('.choice')];
choices.forEach(choice => choice.addEventListener('click', () => {
  choices.forEach(item => item.setAttribute('aria-pressed', String(item === choice)));
  const [title, reason] = recommendations[choice.dataset.need];
  document.querySelector('.recommendation').hidden = false;
  document.querySelector('#kelas-disarankan').textContent = title;
  document.querySelector('#alasan').textContent = reason;
  const kelas = { kuliah: 'excel', kantor: 'excel', jualan: 'canva', jadwal: 'notion' }[choice.dataset.need];
  const link = document.querySelector('#rekomendasi-link');
  link.href = `checkout.html?kelas=${kelas}`;
  link.hidden = false;
}));

// Isi harga kartu paket dari config.js supaya selalu sama dengan checkout.
for (const [id, paket] of Object.entries(C.paket)) {
  const harga = C.hitungHarga(paket);
  document.querySelectorAll(`[data-price="${id}"]`).forEach(el => { el.textContent = formatPrice(harga.total); });
  document.querySelectorAll(`[data-price-normal="${id}"]`).forEach(el => { el.textContent = formatPrice(harga.normal); });
  document.querySelectorAll(`[data-save="${id}"]`).forEach(el => { el.textContent = `hemat ${formatPrice(harga.hemat)}`; });
}
document.querySelectorAll('[data-wa]').forEach(a => { a.href = C.waLink(a.dataset.wa); });
C.pasangTraktir();

const packageForm = document.querySelector('#package-form');
const pesertaField = packageForm.querySelector('.peserta-field');
function estimatePackage() {
  const fields = Object.fromEntries(new FormData(packageForm));
  const group = fields.format === 'kelompok';
  pesertaField.hidden = !group;
  const harga = C.hitungHarga({ format: fields.format, sesi: fields.sesi, peserta: fields.peserta });
  const namaKelas = packageForm.kelas.selectedOptions[0].textContent;
  document.querySelector('#calc-description').textContent =
    `${namaKelas} · ${fields.sesi} sesi · ${group ? `Kelompok · ${fields.peserta} orang` : 'Privat'}`;
  document.querySelector('#calc-price').textContent = formatPrice(harga.total);
  document.querySelector('#calc-note').textContent = harga.hemat
    ? `Hemat ${formatPrice(harga.hemat)} dengan harga bundle 4 sesi.`
    : group ? `${formatPrice(C.harga.kelompokPerOrangPerSesi)} per orang per sesi.` : 'Ambil kelipatan 4 sesi untuk harga bundle.';
  return fields;
}
packageForm.addEventListener('change', estimatePackage);
packageForm.addEventListener('submit', event => {
  event.preventDefault();
  const f = estimatePackage();
  const params = new URLSearchParams({ kelas: f.kelas, format: f.format, sesi: f.sesi });
  if (f.format === 'kelompok') params.set('peserta', f.peserta);
  location.href = `checkout.html?${params}`;
});
estimatePackage();

// Jumlah kosong dianggap nol; nilai di luar batas tidak dijumlahkan.
const demo = document.querySelector('#demo-table');
demo.addEventListener('input', event => {
  if (event.target.type !== 'number') return;
  let total = 0;
  let invalid = false;
  for (const row of demo.tBodies[0].rows) {
    const inputs = [...row.querySelectorAll('input[type="number"]')];
    const valid = inputs.every(input => input.validity.valid);
    const subtotal = inputs.reduce((product, input) => product * Number(input.value), 1);
    row.querySelector('.row-total').textContent = valid ? formatPrice(subtotal) : '—';
    if (valid) total += subtotal;
    else invalid = true;
  }
  document.querySelector('#demo-total').textContent = invalid ? '—' : formatPrice(total);
  document.querySelector('#demo-status').textContent = invalid ? 'Masukkan angka bulat dalam batas yang diizinkan.' : `Jumlah keseluruhan: ${formatPrice(total)}`;
});

const root = document.documentElement;
const theme = document.querySelector('.theme-toggle');
function syncTheme() {
  const light = root.dataset.theme === 'light';
  theme.setAttribute('aria-label', `Aktifkan mode ${light ? 'gelap' : 'terang'}`);
  theme.querySelector('use').setAttribute('href', light ? '#i-moon' : '#i-sun');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f6f3fb' : '#100e1d');
}
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('pandu-theme', root.dataset.theme); } catch {}
  syncTheme();
});
syncTheme();

const marquee = document.querySelector('.marquee');
const marqueeToggle = marquee.querySelector('button');
marqueeToggle.addEventListener('click', () => {
  const paused = marquee.classList.toggle('is-paused');
  marqueeToggle.setAttribute('aria-pressed', String(paused));
  marqueeToggle.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
});

// Satu pembaruan per bingkai untuk progres dan navigasi gulir.
const header = document.querySelector('.site-header');
const progress = header.querySelector('.scroll-progress');
const navigation = [...header.querySelectorAll('nav a')].map(link => ({ link, section: document.querySelector(link.hash) }));
const mobileCta = document.querySelector('.mobile-cta');
const heroSection = document.querySelector('.hero');
const heroEnd = () => heroSection.offsetTop + heroSection.offsetHeight - 80;
let scrollFrame;
function updateNavigation() {
  scrollFrame = undefined;
  const scrolled = window.scrollY;
  header.classList.toggle('is-scrolled', scrolled > 48);
  const showCta = scrolled > heroEnd() && scrolled < root.scrollHeight - window.innerHeight - 260;
  mobileCta.classList.toggle('show', showCta);
  if (showCta) { mobileCta.removeAttribute('inert'); mobileCta.removeAttribute('aria-hidden'); }
  else { mobileCta.setAttribute('inert', ''); mobileCta.setAttribute('aria-hidden', 'true'); }
  const max = root.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, scrolled / max)) : 0})`;
  const edge = header.offsetHeight + 135;
  let active = scrolled > 0 && scrolled >= max - 2 ? navigation.at(-1) : null;
  if (!active) for (const item of navigation) if (item.section.getBoundingClientRect().top <= edge) active = item;
  for (const item of navigation) {
    if (item === active) item.link.setAttribute('aria-current', 'location');
    else item.link.removeAttribute('aria-current');
  }
}
function scheduleNavigation() {
  if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateNavigation);
}
window.addEventListener('scroll', scheduleNavigation, { passive: true });
window.addEventListener('resize', scheduleNavigation);
document.addEventListener('toggle', scheduleNavigation, true);
scheduleNavigation();

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const visual = document.querySelector('.visual');
const windows = [...visual.querySelectorAll('.app-window')];
function resetParallax() {
  windows.forEach(panel => {
    panel.style.removeProperty('--px');
    panel.style.removeProperty('--py');
  });
}
visual.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
  const bounds = visual.getBoundingClientRect();
  const horizontal = (event.clientX - bounds.left) / bounds.width - .5;
  const vertical = (event.clientY - bounds.top) / bounds.height - .5;
  windows.forEach((panel, index) => {
    const depth = [12, 24, 34][index];
    panel.style.setProperty('--px', `${horizontal * depth}px`);
    panel.style.setProperty('--py', `${vertical * depth}px`);
  });
});
visual.addEventListener('pointerleave', resetParallax);
reducedMotion.addEventListener('change', resetParallax);
document.querySelectorAll('.class-grid .card').forEach(card => card.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  const bounds = card.getBoundingClientRect();
  card.style.setProperty('--edge-x', `${event.clientX - bounds.left}px`);
  card.style.setProperty('--edge-y', `${event.clientY - bounds.top}px`);
}));

// Animasi sekali saat terlihat; angka lengkap tetap dibaca pembaca layar.
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reducedMotion.matches) continue;
      if (!target.dataset.count) {
        if (!target.contains(document.activeElement)) target.classList.add('has-entered');
        continue;
      }
      const end = Number(target.dataset.count);
      const start = performance.now();
      function count(now) {
        const fraction = reducedMotion.matches ? 1 : Math.min(1, (now - start) / 750);
        target.textContent = Math.round(end * (1 - (1 - fraction) ** 2));
        if (fraction < 1) requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    }
  }, { threshold: .1 });
  document.querySelectorAll('.choices, .cards, .steps, .bento').forEach(group => group.classList.add('reveal-group'));
  document.querySelectorAll('.hero-inner > *, section .section-head, .needs h2, .reveal-group > *, .stats [data-count], .sheet, .accordion, .calculator, .pay-overview, .bento-card, .cta-inner, .footer-inner').forEach(element => observer.observe(element));
}
