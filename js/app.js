import { getState, updateState } from './store.js';
import { ICONS, activateDialog, escapeHTML, openSheet, showToast } from './ui.js';
import { renderHome } from './views/home.js';

const APP_VERSION = 'v1.3.1';

const TAB_META = {
  home: { title: 'Umroh Pocket', sub: 'Pendamping Umroh Offline' },
  counter: { title: 'Tawaf & Sa\'i', sub: 'Penghitung Anti-Lupa Putaran' },
  prayers: { title: 'Titipan & Buku Doa', sub: '100% Tersimpan Offline' },
  places: { title: 'Pintu, Sandal & Hotel', sub: 'Penanda Lokasi & Kartu Darurat' },
  guide: { title: 'Panduan & Itinerary', sub: 'Checklist, Ihram, Kurs & Kontak' },
};

const viewModules = {};
const viewLoaders = {
  counter: () => import('./views/counter.js'),
  prayers: () => import('./views/prayers.js'),
  places: () => import('./views/places.js'),
  guide: () => import('./views/guide.js'),
};

async function loadViewModule(tab) {
  if (viewModules[tab]) return viewModules[tab];
  const loader = viewLoaders[tab];
  if (!loader) return null;
  const mod = await loader();
  viewModules[tab] = mod;
  return mod;
}

let currentTab = 'home';
let sosCity = 'makkah';
let deferredInstallPrompt = null;
let renderSeq = 0;
let sosCleanup = null;
let onboardingCleanup = null;

function isStandaloneApp() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function getPlatformInfo() {
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIOSOtherBrowser = isIOS && /CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Instagram|Line|WhatsApp/i.test(ua);
  const isIOSSafari = isIOS && !isIOSOtherBrowser;
  const isAndroid = /Android/i.test(ua);
  return { isIOS, isIOSSafari, isIOSOtherBrowser, isAndroid };
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  if (getState().gender && !isStandaloneApp() && !sessionStorage.getItem('umroh_install_seen')) {
    setTimeout(() => openInstallPopup(true), 600);
  }
});

const nav = {
  async go(tab, sub, extra) {
    if (!TAB_META[tab]) return;
    currentTab = tab;
    if (tab === 'prayers' && (sub || extra)) {
      const mod = await loadViewModule('prayers');
      if (currentTab !== tab) return;
      if (sub) mod.setPrayersSubTab(sub);
      if (extra) mod.setPrayerCategory(extra);
    }
    if (tab === 'guide' && sub) {
      const mod = await loadViewModule('guide');
      if (currentTab !== tab) return;
      mod.setGuideSubTab(sub);
    }
    await render();
    window.scrollTo(0, 0);
  },
  rerender() {
    render();
  },
  syncAppearance() {
    const s = getState();
    applyTheme(s.theme);
    document.documentElement.style.setProperty('--arabic-scale', String(s.arabicScale || 1));
  },
  openSOS(city) {
    sosCity = city || getState().places.activeCity || 'makkah';
    renderSOS(false);
  },
  openGenderPicker() {
    renderOnboarding(true);
  },
  openInstallGuide() {
    openInstallPopup(false);
  },
  isStandalone() {
    return isStandaloneApp();
  },
};

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const metaTheme = document.getElementById('meta-theme-color');
  const metaStatus = document.getElementById('meta-ios-status');
  const iconEl = document.getElementById('theme-icon');
  const btnTheme = document.getElementById('btn-theme');

  if (theme === 'dark') {
    if (metaTheme) metaTheme.content = '#080D0B';
    if (metaStatus) metaStatus.content = 'black-translucent';
    if (iconEl) iconEl.innerHTML = `${ICONS.moon} <span>Malam</span>`;
    if (btnTheme) btnTheme.setAttribute('aria-label', 'Mode tampilan: Malam. Ketuk untuk ganti ke Terik');
  } else if (theme === 'sun') {
    if (metaTheme) metaTheme.content = '#FFFFFF';
    if (metaStatus) metaStatus.content = 'default';
    if (iconEl) iconEl.innerHTML = `${ICONS.contrast} <span>Terik</span>`;
    if (btnTheme) btnTheme.setAttribute('aria-label', 'Mode tampilan: Terik. Ketuk untuk ganti ke Siang');
  } else {
    if (metaTheme) metaTheme.content = '#0D5C46';
    if (metaStatus) metaStatus.content = 'default';
    if (iconEl) iconEl.innerHTML = `${ICONS.sun} <span>Siang</span>`;
    if (btnTheme) btnTheme.setAttribute('aria-label', 'Mode tampilan: Siang. Ketuk untuk ganti ke Malam');
  }
}

function cycleTheme() {
  const order = ['light', 'dark', 'sun'];
  const labels = {
    light: 'Mode Siang (Normal)',
    dark: 'Mode Malam (Hemat Baterai)',
    sun: 'Mode Terik Matahari (Kontras Tinggi)',
  };
  const cur = getState().theme;
  const next = order[(order.indexOf(cur) + 1) % order.length];
  updateState((prev) => ({ ...prev, theme: next }));
  applyTheme(next);
  showToast(labels[next]);
}

async function render() {
  const seq = ++renderSeq;
  const tab = currentTab;
  const meta = TAB_META[tab];
  const titleEl = document.getElementById('topbar-title');
  const subEl = document.getElementById('topbar-sub');
  const mainEl = document.getElementById('main-content');

  const gLabel = getState().gender === 'wanita' ? 'Jemaah Wanita' : 'Jemaah Pria';
  if (titleEl) titleEl.textContent = meta.title;
  if (subEl) subEl.textContent = navigator.onLine ? `${gLabel} • ${meta.sub}` : `${gLabel} • Offline`;

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const isActive = btn.dataset.tab === tab;
    btn.classList.toggle('active', isActive);
    if (isActive) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  if (!mainEl) return;

  if (tab === 'home') {
    renderHome(mainEl, nav);
    return;
  }

  try {
    const mod = await loadViewModule(tab);
    if (seq !== renderSeq) return; // Tab changed while module loaded
    if (tab === 'counter') mod.renderCounter(mainEl, nav);
    else if (tab === 'prayers') mod.renderPrayers(mainEl, nav);
    else if (tab === 'places') mod.renderPlaces(mainEl, nav);
    else if (tab === 'guide') mod.renderGuide(mainEl, nav);
  } catch (err) {
    console.error('Gagal memuat tampilan:', err);
    if (seq === renderSeq) {
      mainEl.innerHTML = `<div class="card muted" style="text-align:center;padding:24px;">Gagal memuat halaman. Coba muat ulang aplikasi.</div>`;
    }
  }
}

/* ===========================
   Fullscreen Emergency SOS Card
   =========================== */

function closeSOS() {
  const root = document.getElementById('sos-root');
  if (!root) return;
  if (root.contains(document.activeElement)) {
    document.activeElement?.blur?.();
  }
  root.classList.add('hidden');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
  if (sosCleanup) {
    const cleanup = sosCleanup;
    sosCleanup = null;
    cleanup();
  }
}

function renderSOS(isCitySwitch = false) {
  const root = document.getElementById('sos-root');
  if (!root) return;
  const s = getState();
  const h = s.hotels[sosCity];
  const muthawif = s.contacts.find((c) => c.phone && c.editable !== false);

  const isWanita = s.gender === 'wanita';
  const pilgrimArabic = isWanita ? 'معتمرة إندونيسية' : 'معتمر إندونيسي';
  const sosArabicBanner = isWanita
    ? 'أَنَا مُعْتَمِرَةٌ إِنْدُونِيسِيَّةٌ، أَحْتَاجُ إِلَىٰ الْمُسَاعَدَةِ لِلْعَوْدَةِ إِلَىٰ فُنْدُقِي'
    : 'أَنَا مُعْتَمِرٌ إِنْدُونِيسِيٌّ، أَحْتَاجُ إِلَىٰ الْمُسَاعَدَةِ لِلْعَوْدَةِ إِلَىٰ فُنْدُقِي';

  root.innerHTML = `
    <div class="sos-inner" role="dialog" aria-modal="true" aria-labelledby="sos-dialog-title">
      <h2 id="sos-dialog-title" class="sr-only">Kartu Darurat Hotel</h2>
      <div class="row-between">
        <div class="row" role="tablist" aria-label="Pilih kota hotel">
          <button type="button" role="tab" aria-selected="${sosCity === 'makkah' ? 'true' : 'false'}" class="btn btn-sm ${sosCity === 'makkah' ? 'btn-gold' : 'sos-btn-ghost'}" data-scity="makkah">Makkah</button>
          <button type="button" role="tab" aria-selected="${sosCity === 'madinah' ? 'true' : 'false'}" class="btn btn-sm ${sosCity === 'madinah' ? 'btn-gold' : 'sos-btn-ghost'}" data-scity="madinah">Madinah</button>
        </div>
        <button type="button" class="btn btn-sm sos-btn-ghost" id="sos-close">
          ${ICONS.close} Tutup
        </button>
      </div>

      <div class="sos-card-white">
        <p class="sos-arabic-banner" lang="ar" dir="rtl">${sosArabicBanner}</p>
        <p class="sos-english-banner">Please help me return to my hotel (Indonesian Pilgrim / <bdi lang="ar" dir="rtl">${pilgrimArabic}</bdi>)</p>

        <div style="text-align:center;font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#4B5563;">
          ${sosCity === 'makkah' ? 'HOTEL IN MAKKAH • <span lang="ar" dir="rtl">فندق مكة</span>' : 'HOTEL IN MADINAH • <span lang="ar" dir="rtl">فندق المدينة</span>'}
        </div>
        <div class="sos-hotel-arabic" lang="ar" dir="rtl">${escapeHTML(h.arabicName)}</div>
        <div class="sos-hotel-latin">${escapeHTML(h.name)}</div>
        <div class="sos-hotel-addr">${escapeHTML(h.address)}</div>

        ${
          muthawif
            ? `
          <div style="margin-top:16px;padding-top:14px;border-top:1.5px solid #E5E7EB;text-align:center;">
            <div style="font-size:12px;font-weight:700;color:#4B5563;">TOUR GUIDE / MUTHAWIF (<span lang="ar" dir="rtl">مرشد المجموعة</span>)</div>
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
      <a href="tel:+966503609667" class="btn btn-block" style="background:rgba(41,184,134,0.24);color:#fff;border:1px solid rgba(41,184,134,0.5);">
        ${ICONS.phone} Telp Darurat KJRI Jeddah (+966 50 360 9667)
      </a>
      <a href="https://wa.me/966505966623" target="_blank" rel="noopener" class="btn btn-sm btn-block" style="background:rgba(255,255,255,0.12);color:rgba(255,255,255,0.92);">
        WA KJRI (+966 50 596 6623 — sedang pemeliharaan)
      </a>
      <div style="text-align:center;font-size:11.5px;color:rgba(255,255,255,0.75);">
        KJRI Jeddah: Al-Muallifin St, Al Rehab Dist 5 • Jeddah.kjri@kemlu.go.id
      </div>
    </div>
  `;

  root.classList.remove('hidden');
  root.setAttribute('aria-hidden', 'false');

  root.querySelector('#sos-close')?.addEventListener('click', closeSOS);

  root.querySelectorAll('[data-scity]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sosCity = btn.dataset.scity;
      renderSOS(true);
    });
  });

  if (!sosCleanup) {
    sosCleanup = activateDialog(root, {
      onClose: closeSOS,
      initialFocusSelector: '#sos-close',
    });
  } else if (isCitySwitch) {
    root.querySelector(`[data-scity="${sosCity}"]`)?.focus({ preventScroll: true });
  }
}

/* ===========================
   First-Launch Gender Onboarding
   =========================== */

function closeOnboarding() {
  const root = document.getElementById('onboarding-root');
  if (!root) return;
  if (root.contains(document.activeElement)) {
    document.activeElement?.blur?.();
  }
  root.classList.add('hidden');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
  if (onboardingCleanup) {
    const cleanup = onboardingCleanup;
    onboardingCleanup = null;
    cleanup();
  }
}

function renderOnboarding(canCancel = false) {
  const root = document.getElementById('onboarding-root');
  if (!root) return;
  const current = getState().gender;

  if (onboardingCleanup) {
    onboardingCleanup();
    onboardingCleanup = null;
  }

  root.innerHTML = `
    <div class="onboarding-inner" role="dialog" aria-modal="true" aria-labelledby="onb-title">
      <img src="./assets/icon-192.png" alt="Umroh Pocket" class="onboarding-logo" width="72" height="72" fetchpriority="high" decoding="async" />
      <h2 class="onboarding-title" id="onb-title">Selamat Datang di Umroh Pocket</h2>
      <p class="onboarding-sub">
        Pilih profil jemaah agar panduan Ihram, bacaan & catatan sunnah Tawaf/Sa'i, checklist koper, gerbang Nabawi, hingga Kartu Darurat disesuaikan secara otomatis.
      </p>

      <div class="gender-grid">
        <button type="button" class="gender-card ${current === 'pria' ? 'selected' : ''}" data-pick-gender="pria" aria-pressed="${current === 'pria' ? 'true' : 'false'}">
          <div class="gender-avatar" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/></svg>
          </div>
          <div>
            <div class="gender-card-title">Jemaah Pria</div>
            <div class="gender-card-desc">Kain ihram 2 lembar, sunnah idhtiba' & raml (lari kecil), Tahallul cukur/pendek, Babussalam & Raudhah pria.</div>
          </div>
        </button>

        <button type="button" class="gender-card ${current === 'wanita' ? 'selected' : ''}" data-pick-gender="wanita" aria-pressed="${current === 'wanita' ? 'true' : 'false'}">
          <div class="gender-avatar wanita" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/><path d="M8 7c0-2.5 1.8-4 4-4s4 1.5 4 4v5"/></svg>
          </div>
          <div>
            <div class="gender-card-title">Jemaah Wanita</div>
            <div class="gender-card-desc">Pakaian syar'i ihram, niat isytirat & panduan saat haid, berjalan tenang saat Tawaf/Sa'i, potong ujung rambut ± 1 ruas jari, Gate 25/37 Raudhah wanita.</div>
          </div>
        </button>
      </div>

      <p class="onboarding-sub" style="font-size:12px;opacity:0.85;margin-top:4px;">
        Tenang, pilihan ini bisa diganti kapan saja di halaman Beranda.
      </p>

      ${
        canCancel
          ? `<button type="button" class="btn btn-sm sos-btn-ghost" id="onb-cancel" style="margin-top:4px;">Batal</button>`
          : ''
      }

      <div style="font-size:11.5px;color:rgba(246,216,140,0.88);margin-top:8px;letter-spacing:0.02em;">
        Umroh Pocket ${APP_VERSION} • Powered by <strong>Raka Rizaldy</strong>
      </div>
    </div>
  `;

  root.classList.remove('hidden');
  root.setAttribute('aria-hidden', 'false');

  root.querySelectorAll('[data-pick-gender]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.pickGender;
      const wasFirstLaunch = !getState().gender;
      updateState((prev) => ({ ...prev, gender: chosen }));
      closeOnboarding();
      render();
      showToast(chosen === 'wanita' ? 'Profil disetel: Jemaah Wanita' : 'Profil disetel: Jemaah Pria');
      if (wasFirstLaunch) {
        maybeAutoShowInstallPopup();
      }
    });
  });

  root.querySelector('#onb-cancel')?.addEventListener('click', closeOnboarding);

  onboardingCleanup = activateDialog(root, {
    onClose: canCancel ? closeOnboarding : null,
    initialFocusSelector: current ? `[data-pick-gender="${current}"]` : '[data-pick-gender="pria"]',
    restoreFocus: canCancel,
  });
}

/* ===========================
   Smart Offline Shortcut Popup
   =========================== */

function maybeAutoShowInstallPopup() {
  if (isStandaloneApp()) return;
  if (sessionStorage.getItem('umroh_install_seen')) return;
  setTimeout(() => {
    if (!isStandaloneApp() && !sessionStorage.getItem('umroh_install_seen')) {
      openInstallPopup(true);
    }
  }, 900);
}

function openInstallPopup(isAuto = false) {
  if (isStandaloneApp()) {
    showToast('Aplikasi sudah berjalan dalam mode Shortcut Offline!');
    return;
  }
  if (isAuto) {
    sessionStorage.setItem('umroh_install_seen', '1');
  }

  const { isIOS, isIOSSafari, isIOSOtherBrowser, isAndroid } = getPlatformInfo();
  const shareIconSvg = `<span class="ios-share-badge" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg></span>`;

  let contentHTML = '';
  if (deferredInstallPrompt) {
    contentHTML = `
      <p class="muted" style="margin-top:0;">
        Pasang <strong>Umroh Pocket</strong> langsung jadi ikon aplikasi di layar utama agar terbuka fullscreen <strong>tanpa browser</strong> dan <strong>100% jalan offline</strong> di Makkah & Madinah.
      </p>
      <button type="button" class="btn btn-primary btn-block" id="btn-native-install">Pasang Aplikasi Sekarang (1 Klik)</button>
      <button type="button" class="btn btn-ghost btn-block mt-10" id="btn-install-later">Nanti Saja</button>
    `;
  } else if (isIOSOtherBrowser) {
    contentHTML = `
      <div class="sunnah-note" style="margin-top:0;border-left-color:var(--danger);">
        Kamu sedang membuka dari browser <strong>Chrome / WhatsApp / In-App</strong>. Di iPhone, shortcut aplikasi offline hanya bisa dipasang lewat <strong>Safari</strong>.
      </div>
      <div class="list-stack mt-10">
        <div class="install-step">
          <div class="install-step-num">1</div>
          <div>Ketuk <strong>Salin Link</strong> di bawah ini lalu buka aplikasi <strong>Safari</strong> di iPhone.</div>
        </div>
        <div class="install-step">
          <div class="install-step-num">2</div>
          <div>Tempel link di Safari, ketuk ikon <strong>Share</strong> ${shareIconSvg} → <strong>Add to Home Screen</strong> → <strong>Add</strong>.</div>
        </div>
      </div>
      <button type="button" class="btn btn-primary btn-block mt-14" id="btn-copy-app-url">Salin Link Aplikasi</button>
      <button type="button" class="btn btn-ghost btn-block mt-6" id="btn-install-later">Nanti Saja</button>
    `;
  } else if (isIOSSafari || isIOS) {
    contentHTML = `
      <p class="muted" style="margin-top:0;">
        Pasang shortcut <strong>Umroh Pocket</strong> di Layar Utama iPhone agar terbuka <strong>fullscreen tanpa Safari</strong> dan tetap <strong>100% jalan offline</strong> tanpa sinyal di Masjidil Haram & Nabawi:
      </p>
      <div class="list-stack">
        <div class="install-step">
          <div class="install-step-num">1</div>
          <div>Ketuk tombol <strong>Share</strong> ${shareIconSvg} di bagian tengah bawah layar Safari.</div>
        </div>
        <div class="install-step">
          <div class="install-step-num">2</div>
          <div>Geser ke bawah lalu pilih <strong>Add to Home Screen</strong> <em>(Tambahkan ke Layar Utama)</em>.</div>
        </div>
        <div class="install-step">
          <div class="install-step-num">3</div>
          <div>Ketuk <strong>Add</strong> di pojok kanan atas — setelah itu buka lewat ikon <strong>Umroh Pocket</strong> (bukan Safari) agar 100% offline!</div>
        </div>
      </div>
      <div class="safari-arrow-hint" aria-hidden="true">
        <span>Ketuk ikon Share di bar bawah Safari</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
      </div>
      <button type="button" class="btn btn-primary btn-block mt-10" id="btn-install-later">Mengerti</button>
    `;
  } else {
    contentHTML = `
      <p class="muted" style="margin-top:0;">
        Pasang shortcut <strong>Umroh Pocket</strong> di ${isAndroid ? 'HP Android' : 'perangkat ini'} agar terbuka fullscreen dan tetap <strong>100% jalan offline</strong> tanpa sinyal:
      </p>
      <div class="list-stack">
        <div class="install-step">
          <div class="install-step-num">1</div>
          <div>Buka menu browser (${isAndroid ? 'ikon titik tiga <strong>⋮</strong> di pojok kanan atas Chrome' : 'ikon <strong>Install</strong> di bilah alamat atau menu browser'}).</div>
        </div>
        <div class="install-step">
          <div class="install-step-num">2</div>
          <div>Pilih <strong>Add to Home Screen</strong> / <strong>Install App</strong> lalu konfirmasi <strong>Install</strong>.</div>
        </div>
      </div>
      <button type="button" class="btn btn-primary btn-block mt-14" id="btn-install-later">Mengerti</button>
    `;
  }

  openSheet({
    title: 'Pasang Shortcut Offline',
    bodyHTML: contentHTML,
    onMount(body, close) {
      body.querySelector('#btn-install-later')?.addEventListener('click', close);

      body.querySelector('#btn-native-install')?.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        const result = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        close();
        if (result?.outcome === 'accepted') {
          showToast('Alhamdulillah! Umroh Pocket sedang dipasang ke layar utama');
        }
      });

      body.querySelector('#btn-copy-app-url')?.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          showToast('Link disalin! Sekarang buka Safari dan tempel link-nya.');
        } catch {
          showToast('Salin alamat dari bar atas lalu buka di Safari.');
        }
      });
    },
  });
}

/* ===========================
   App Initialization
   =========================== */

function init() {
  nav.syncAppearance();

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

  // Register Service Worker for 100% offline capability + clean auto-update
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let swRefreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !swRefreshing) {
        swRefreshing = true;
        window.location.reload();
      }
    });
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            reg.update().catch(() => {});
          }
        });
      })
      .catch((err) => {
        console.warn('Service Worker gagal terdaftar:', err);
      });
  }

  const versionEl = document.getElementById('app-version');
  if (versionEl) versionEl.textContent = APP_VERSION;

  render();

  if (!getState().gender) {
    renderOnboarding(false);
  } else {
    maybeAutoShowInstallPopup();
  }
}

init();
