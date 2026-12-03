// Harga contoh dalam rupiah; tarif kelompok berlaku per orang.
const pricing = { privat: 85000, privatEmpatSesi: 300000, kelompok: 45000 };
const rupiah = new Intl.NumberFormat('id-ID');
const formatPrice = amount => `Rp ${rupiah.format(amount)}`;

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
}));

const packageLinks = [...document.querySelectorAll('.package-link')];
const payment = document.querySelector('#pembayaran');
const proofLink = document.querySelector('#kirim-bukti');
function selectPackage(packageName, link) {
  packageLinks.forEach(item => item.closest('.package-card').classList.toggle('selected', item === link));
  document.querySelector('#paket-terpilih').textContent = `Paket dipilih: ${packageName}`;
  const message = `Halo Pandu Skill, saya ingin mengirim bukti pembayaran untuk paket ${packageName}. Bukti pembayaran saya lampirkan.`;
  proofLink.href = `https://wa.me/6281234567890?text=${encodeURIComponent(message)}`;
  payment.focus({preventScroll: true});
}
packageLinks.forEach(link => link.addEventListener('click', () => selectPackage(link.dataset.package, link)));

const packageForm = document.querySelector('#package-form');
function estimatePackage() {
  const fields = new FormData(packageForm);
  const sessions = Number(fields.get('sesi'));
  const group = fields.get('format') === 'kelompok';
  const cost = group ? sessions * pricing.kelompok : sessions === 4 ? pricing.privatEmpatSesi : sessions * pricing.privat;
  const description = `${fields.get('kelas')} · ${sessions} sesi · ${group ? 'Kelompok (maks. 5 orang)' : 'Privat'}`;
  const estimate = `${formatPrice(cost)}${group ? ' per orang' : ''}`;
  document.querySelector('#calc-description').textContent = description;
  document.querySelector('#calc-price').textContent = estimate;
  return `${description} — estimasi ${estimate}`;
}
packageForm.addEventListener('change', estimatePackage);
packageForm.addEventListener('submit', event => {
  event.preventDefault();
  location.hash = payment.id;
  selectPackage(estimatePackage());
  payment.scrollIntoView();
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
theme.addEventListener('click', () => {
  const light = root.dataset.theme !== 'light';
  root.dataset.theme = light ? 'light' : 'dark';
  theme.setAttribute('aria-label', `Aktifkan mode ${light ? 'gelap' : 'terang'}`);
  theme.querySelector('use').setAttribute('href', light ? '#i-moon' : '#i-sun');
});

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
let scrollFrame;
function updateNavigation() {
  scrollFrame = undefined;
  const scrolled = window.scrollY;
  header.classList.toggle('is-scrolled', scrolled > 48);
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
  document.querySelectorAll('.choices, .cards, .steps').forEach(group => group.classList.add('reveal-group'));
  document.querySelectorAll('.hero-inner > *, section .section-head, .needs h2, .reveal-group > *, .stats [data-count], .sheet, .accordion, .calculator, .pay-box, .footer-inner').forEach(element => observer.observe(element));
}

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(activeTab) {
  tabs.forEach(tab => {
    const active = tab === activeTab;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const next = {
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
  });
});

const qrisImage = document.querySelector('#qris-image');
qrisImage.addEventListener('load', () => {
  qrisImage.hidden = false;
  document.querySelector('#qris-placeholder').hidden = true;
});
qrisImage.src = './qris.png';

function copyFallback(number) {
  const field = document.createElement('textarea');
  field.value = number;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  const previousFocus = document.activeElement;
  document.body.append(field);
  try {
    field.select();
    if (!document.execCommand('copy')) throw new Error('Penyalinan tidak tersedia');
  } finally {
    field.remove();
    previousFocus?.focus({preventScroll: true});
  }
}
const copyStatus = document.querySelector('#status-salin');
document.querySelectorAll('.copy').forEach(button => {
  let resetTimer;
  button.addEventListener('click', async () => {
    const method = button.dataset.method;
    const number = button.closest('.pay-row').querySelector('.account-number').textContent;
    copyStatus.textContent = '';
    try {
      try {
        if (!navigator.clipboard) throw new Error('Papan klip tidak tersedia');
        await navigator.clipboard.writeText(number);
      } catch {
        copyFallback(number);
      }
      button.textContent = 'Tersalin';
      button.setAttribute('aria-label', `Tersalin: nomor ${method}`);
      copyStatus.textContent = `Nomor ${method} tersalin.`;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        button.textContent = 'Salin nomor';
        button.setAttribute('aria-label', `Salin nomor ${method}`);
        if (copyStatus.textContent === `Nomor ${method} tersalin.`) copyStatus.textContent = '';
      }, 2000);
    } catch {
      copyStatus.textContent = `Nomor ${method} tidak bisa disalin otomatis. Silakan salin manual: ${number}.`;
    }
  });
});
