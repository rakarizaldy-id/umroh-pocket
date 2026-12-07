import { getState, updateState } from './store.js';
import { ICONS, escapeHTML, showToast } from './ui.js';
import { renderHome } from './views/home.js';
import { renderCounter } from './views/counter.js';
import { renderPrayers, setPrayersSubTab } from './views/prayers.js';
import { renderPlaces } from './views/places.js';
import { renderGuide, setGuideSubTab } from './views/guide.js';

const TAB_META = {
  home: { title: 'Umroh Pocket', sub: 'Pendamping Umroh Offline' },
  counter: { title: 'Tawaf & Sa\'i', sub: 'Penghitung Anti-Lupa Putaran' },
  prayers: { title: 'Titipan & Buku Doa', sub: '100% Tersimpan Offline' },
  places: { title: 'Pintu, Sandal & Hotel', sub: 'Penanda Lokasi & Kartu Darurat' },
  guide: { title: 'Panduan & Itinerary', sub: 'Checklist, Ihram, Kurs & Kontak' },
};

let currentTab = 'home';
let sosCity = 'makkah';

const nav = {
  go(tab, sub) {
    if (!TAB_META[tab]) return;
    currentTab = tab;
    if (tab === 'prayers' && sub) setPrayersSubTab(sub);
    if (tab === 'guide' && sub) setGuideSubTab(sub);
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  },
  rerender() {
    render();
  },
  openSOS(city) {
    sosCity = city || getState().places.activeCity || 'makkah';
    renderSOS();
  },
  openGenderPicker() {
    renderOnboarding(true);
  },
};

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const metaTheme = document.getElementById('meta-theme-color');
  const metaStatus = document.getElementById('meta-ios-status');
  const iconEl = document.getElementById('theme-icon');

  if (theme === 'dark') {
    if (metaTheme) metaTheme.content = '#080D0B';
    if (metaStatus) metaStatus.content = 'black-translucent';
    if (iconEl) iconEl.innerHTML = `${ICONS.moon} <span>Malam</span>`;
  } else if (theme === 'sun') {
    if (metaTheme) metaTheme.content = '#FFFFFF';
    if (metaStatus) metaStatus.content = 'default';
    if (iconEl) iconEl.innerHTML = `${ICONS.contrast} <span>Terik</span>`;
  } else {
    if (metaTheme) metaTheme.content = '#0D5C46';
    if (metaStatus) metaStatus.content = 'default';
    if (iconEl) iconEl.innerHTML = `${ICONS.sun} <span>Siang</span>`;
  }
}

function cycleTheme() {
  const order = ['light', 'dark', 'sun'];
  const labels = { light: 'Mode Siang (Normal)', dark: 'Mode Malam (Hemat Baterai)', sun: 'Mode Terik Matahari (Kontras Tinggi)' };
  const cur = getState().theme;
  const next = order[(order.indexOf(cur) + 1) % order.length];
  updateState((prev) => ({ ...prev, theme: next }));
  applyTheme(next);
  showToast(labels[next]);
}

function render() {
  const meta = TAB_META[currentTab];
  const titleEl = document.getElementById('topbar-title');
  const subEl = document.getElementById('topbar-sub');
  const mainEl = document.getElementById('main-content');

  const gLabel = getState().gender === 'wanita' ? 'Jemaah Wanita' : 'Jemaah Pria';
  if (titleEl) titleEl.textContent = meta.title;
  if (subEl) subEl.textContent = navigator.onLine ? `${gLabel} • ${meta.sub}` : `${gLabel} • Offline`;

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === currentTab);
  });

  if (!mainEl) return;
  if (currentTab === 'home') renderHome(mainEl, nav);
  else if (currentTab === 'counter') renderCounter(mainEl, nav);
  else if (currentTab === 'prayers') renderPrayers(mainEl, nav);
  else if (currentTab === 'places') renderPlaces(mainEl, nav);
  else if (currentTab === 'guide') renderGuide(mainEl, nav);
}

/* ===========================
   Fullscreen Emergency SOS Card
   =========================== */

function renderSOS() {
  const root = document.getElementById('sos-root');
  if (!root) return;
  const s = getState();
  const h = s.hotels[sosCity];
  const muthawif = s.contacts.find((c) => c.phone && c.editable !== false);

  const isWanita = s.gender === 'wanita';
  const pilgrimArabic = isWanita ? 'معتمرة إندونيسية' : 'معتمر إندونيسي';

  root.innerHTML = `
    <div class="sos-inner">
      <div class="row-between">
        <div class="row">
          <button type="button" class="btn btn-sm ${sosCity === 'makkah' ? 'btn-gold' : ''}" data-scity="makkah" style="${sosCity !== 'makkah' ? 'background:rgba(255,255,255,0.14);color:#fff;' : ''}">Makkah</button>
          <button type="button" class="btn btn-sm ${sosCity === 'madinah' ? 'btn-gold' : ''}" data-scity="madinah" style="${sosCity !== 'madinah' ? 'background:rgba(255,255,255,0.14);color:#fff;' : ''}">Madinah</button>
        </div>
        <button type="button" class="btn btn-sm" id="sos-close" style="background:rgba(255,255,255,0.18);color:#fff;">
          ${ICONS.close} Tutup
        </button>
      </div>

      <div class="sos-card-white">
        <p class="sos-arabic-banner">أحتاج إلى المساعدة للعودة إلى فندقي</p>
        <p class="sos-english-banner">Please help me return to my hotel (Indonesian Pilgrim / <bdi dir="rtl">${pilgrimArabic}</bdi>)</p>

        <div style="text-align:center;font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#6B7280;">
          ${sosCity === 'makkah' ? 'HOTEL IN MAKKAH • فندق مكة' : 'HOTEL IN MADINAH • فندق المدينة'}
        </div>
        <div class="sos-hotel-arabic">${escapeHTML(h.arabicName)}</div>
        <div class="sos-hotel-latin">${escapeHTML(h.name)}</div>
        <div class="sos-hotel-addr">${escapeHTML(h.address)}</div>

        ${
          muthawif
            ? `
          <div style="margin-top:16px;padding-top:14px;border-top:1.5px solid #E5E7EB;text-align:center;">
            <div style="font-size:12px;font-weight:700;color:#6B7280;">TOUR GUIDE / MUTHAWIF (مرشد المجموعة)</div>
            <div style="font-size:17px;font-weight:800;margin-top:2px;">${escapeHTML(muthawif.name)}</div>
            <a href="tel:${escapeHTML(muthawif.phone)}" class="btn btn-primary btn-block mt-10">
              ${ICONS.phone} Hubungi ${escapeHTML(muthawif.phone)}
            </a>
          </div>
        `
            : `
          <div style="margin-top:14px;padding:10px;border-radius:10px;background:#FEF3C7;color:#78350F;font-size:12.5px;text-align:center;">
            Isi nama hotel & nomor Muthawif di menu <strong>Panduan → Itinerary</strong> agar muncul otomatis di kartu ini.
          </div>
        `
        }
      </div>

      <div class="row">
        <a href="tel:1966" class="btn btn-block" style="background:#1F2937;color:#fff;flex:1;border:1px solid rgba(255,255,255,0.2);">
          Haji/Umrah 1966
        </a>
        <a href="tel:911" class="btn btn-danger btn-block" style="flex:1;">
          Darurat 911
        </a>
      </div>
      <a href="tel:+966503609667" class="btn btn-block" style="background:rgba(255,255,255,0.14);color:#fff;">
        Telp Darurat KJRI Jeddah (+966 50 360 9667)
      </a>
      <a href="https://wa.me/966505966623" target="_blank" rel="noopener" class="btn btn-block" style="background:rgba(41,184,134,0.22);color:#fff;border:1px solid rgba(41,184,134,0.45);">
        WhatsApp Pelayanan KJRI (+966 50 596 6623)
      </a>
    </div>
  `;

  root.classList.remove('hidden');
  root.setAttribute('aria-hidden', 'false');

  root.querySelector('#sos-close')?.addEventListener('click', () => {
    document.getElementById('btn-sos')?.focus();
    root.classList.add('hidden');
    root.setAttribute('aria-hidden', 'true');
  });

  root.querySelectorAll('[data-scity]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sosCity = btn.dataset.scity;
      renderSOS();
    });
  });
}

/* ===========================
   First-Launch Gender Onboarding
   =========================== */

function renderOnboarding(canCancel = false) {
  const root = document.getElementById('onboarding-root');
  if (!root) return;
  const current = getState().gender;

  root.innerHTML = `
    <div class="onboarding-inner" role="dialog" aria-modal="true" aria-labelledby="onb-title">
      <img src="./assets/icon-192.png" alt="Umroh Pocket" class="onboarding-logo" width="72" height="72" />
      <h2 class="onboarding-title" id="onb-title">Selamat Datang di Umroh Pocket</h2>
      <p class="onboarding-sub">
        Pilih profil jemaah agar panduan Ihram, bacaan & catatan sunnah Tawaf/Sa'i, checklist koper, gerbang Nabawi, hingga Kartu Darurat disesuaikan secara otomatis.
      </p>

      <div class="gender-grid">
        <button type="button" class="gender-card ${current === 'pria' ? 'selected' : ''}" data-pick-gender="pria">
          <div class="gender-avatar" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/></svg>
          </div>
          <div>
            <div class="gender-card-title">Jemaah Pria</div>
            <div class="gender-card-desc">Kain ihram 2 lembar, sunnah idhtiba' & raml (lari kecil), Tahallul cukur/pendek, Babussalam & Raudhah pria.</div>
          </div>
        </button>

        <button type="button" class="gender-card ${current === 'wanita' ? 'selected' : ''}" data-pick-gender="wanita">
          <div class="gender-avatar wanita" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/><path d="M8 7c0-2.5 1.8-4 4-4s4 1.5 4 4v5"/></svg>
          </div>
          <div>
            <div class="gender-card-title">Jemaah Wanita</div>
            <div class="gender-card-desc">Pakaian syar'i ihram, niat isytirat & panduan saat haid, berjalan tenang saat Tawaf/Sa'i, potong ujung rambut ± 1 ruas jari, Gate 25/37 Raudhah wanita.</div>
          </div>
        </button>
      </div>

      <p class="onboarding-sub" style="font-size:12px;opacity:0.75;margin-top:4px;">
        Tenang, pilihan ini bisa diganti kapan saja di halaman Beranda.
      </p>

      ${
        canCancel
          ? `<button type="button" class="btn btn-sm" id="onb-cancel" style="background:rgba(255,255,255,0.16);color:#fff;margin-top:4px;">Batal</button>`
          : ''
      }
    </div>
  `;

  root.classList.remove('hidden');
  root.setAttribute('aria-hidden', 'false');

  const close = () => {
    if (root.contains(document.activeElement)) {
      document.activeElement?.blur?.();
    }
    root.classList.add('hidden');
    root.setAttribute('aria-hidden', 'true');
  };

  root.querySelectorAll('[data-pick-gender]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.pickGender;
      updateState((prev) => ({ ...prev, gender: chosen }));
      close();
      render();
      showToast(chosen === 'wanita' ? 'Profil disetel: Jemaah Wanita' : 'Profil disetel: Jemaah Pria');
    });
  });

  root.querySelector('#onb-cancel')?.addEventListener('click', close);
}

/* ===========================
   App Initialization
   =========================== */

function init() {
  const s = getState();
  applyTheme(s.theme);
  document.documentElement.style.setProperty('--arabic-scale', String(s.arabicScale || 1));

  // Inject tab SVG icons
  document.querySelectorAll('.tab-icon[data-icon]').forEach((el) => {
    el.innerHTML = ICONS[el.dataset.icon] || '';
  });

  // Tab navigation
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => nav.go(btn.dataset.tab));
  });

  // Top bar actions
  document.getElementById('btn-theme')?.addEventListener('click', cycleTheme);
  document.getElementById('btn-sos')?.addEventListener('click', () => nav.openSOS());

  // Online/offline badge update
  window.addEventListener('online', () => {
    render();
    showToast('Terhubung internet');
  });
  window.addEventListener('offline', () => {
    render();
    showToast('Mode Offline aktif — aplikasi tetap berjalan normal');
  });

  // Register Service Worker for 100% offline capability
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service Worker gagal terdaftar:', err);
    });
  }

  render();

  if (!getState().gender) {
    renderOnboarding(false);
  }
}

init();
