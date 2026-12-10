import { getState, exportBackupJSON, importBackupJSON } from '../store.js';
import { ICONS, escapeHTML, formatIDR, formatTimeAgo, openSheet, showToast } from '../ui.js';

export function renderHome(container, nav) {
  const s = getState();
  const gender = s.gender === 'wanita' ? 'wanita' : 'pria';
  const isWanita = gender === 'wanita';
  const pendingDoa = s.titipan.filter((t) => !t.done).length;
  const visibleChecklist = s.checklist.filter((c) => !c.gender || c.gender === 'all' || c.gender === gender);
  const checkDone = visibleChecklist.filter((c) => c.done).length;
  const checkTotal = visibleChecklist.length;
  const checkPct = checkTotal ? Math.round((checkDone / checkTotal) * 100) : 0;
  const nextItinerary = s.itinerary.find((i) => !i.done);
  const gateText = s.places.gatePin.gate
    ? `${s.places.gatePin.mosque === 'Masjid Nabawi' ? 'Nabawi' : 'Haram'} • ${s.places.gatePin.gate}`
    : 'Belum ditandai';
  const activeCount = s.counter.mode === 'tawaf' ? s.counter.tawaf : s.counter.sai;
  const activeModeLabel = s.counter.mode === 'tawaf' ? 'Tawaf' : "Sa'i";

  container.innerHTML = `
    <section class="card card-hero">
      <div class="row-between" style="margin-bottom:4px;">
        <div class="hero-eyebrow" style="margin-bottom:0;">Pendamping Umroh Offline</div>
        <button type="button" id="home-switch-gender" class="home-gender-pill" aria-label="Ganti profil jemaah (saat ini ${isWanita ? 'Wanita' : 'Pria'})">
          ${isWanita ? 'Jemaah Wanita' : 'Jemaah Pria'} ⇄
        </button>
      </div>
      <h2 class="hero-title">Labbaikallāhumma Labbaik</h2>
      <p class="hero-sub">Panduan telah disesuaikan untuk <strong>${isWanita ? 'Jemaah Wanita' : 'Jemaah Pria'}</strong>. Semua doa, hitungan putaran, foto sandal & kartu darurat berjalan 100% offline.</p>
      <div class="row mt-14">
        <button type="button" class="btn btn-gold btn-sm" id="home-go-counter" style="flex:1">
          Mulai ${activeModeLabel} (${activeCount}/7)
        </button>
        <button type="button" class="btn btn-sm hero-ghost-btn" id="home-go-rezeki">
          Doa Rezeki
        </button>
        <button type="button" class="btn btn-sm hero-ghost-btn" id="home-open-sos">
          Hotel
        </button>
      </div>
    </section>

    ${
      !nav.isStandalone()
        ? `
      <div class="install-banner" id="home-install-banner">
        <div>
          <div style="font-weight:800;font-size:13.5px;color:var(--primary);">Pasang Shortcut (Tanpa Browser)</div>
          <div class="small-muted">Jadikan ikon di Layar Utama agar tampil fullscreen & 100% offline.</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="home-install-btn" style="flex-shrink:0;">Pasang</button>
      </div>
    `
        : ''
    }

    ${s.ihramActive ? `
      <div class="ihram-banner" id="home-ihram-banner">
        <div>
          <div style="font-weight:800;font-size:13.5px;">Mode Sedang Berihram Aktif (${isWanita ? 'Wanita' : 'Pria'})</div>
          <div style="font-size:12px;opacity:0.95;">${
            isWanita
              ? 'Ingat larangan parfum, potong rambut/kuku, cadar ikat (niqab) & sarung tangan.'
              : 'Ingat larangan parfum, potong rambut/kuku, pakaian berjahit, peci & sepatu tertutup.'
          }</div>
        </div>
        <button type="button" class="btn btn-gold btn-sm" id="home-ihram-btn" style="flex-shrink:0;">Panduan</button>
      </div>
    ` : ''}

    <section class="quick-grid" aria-label="Pintasan utama">
      <button type="button" class="quick-tile" data-nav="counter">
        <div class="quick-tile-top">
          <div class="quick-icon" aria-hidden="true">${ICONS.counter}</div>
          <span class="badge">${activeCount}/7</span>
        </div>
        <div class="quick-tile-title">Tawaf & Sa'i</div>
        <div class="quick-tile-meta">Anti-lupa putaran + doa</div>
      </button>

      <button type="button" class="quick-tile" data-nav="prayers">
        <div class="quick-tile-top">
          <div class="quick-icon gold" aria-hidden="true">${ICONS.prayers}</div>
          <span class="badge badge-gold">${pendingDoa} tersisa</span>
        </div>
        <div class="quick-tile-title">Titipan & Doa</div>
        <div class="quick-tile-meta">Doa umroh & titipan WA</div>
      </button>

      <button type="button" class="quick-tile" data-nav="places">
        <div class="quick-tile-top">
          <div class="quick-icon" aria-hidden="true">${ICONS.places}</div>
          <span class="badge">${s.places.photos.length} foto</span>
        </div>
        <div class="quick-tile-title">Pintu & Sandal</div>
        <div class="quick-tile-meta">${escapeHTML(gateText)}</div>
      </button>

      <button type="button" class="quick-tile" data-nav="guide:itinerary">
        <div class="quick-tile-top">
          <div class="quick-icon danger" aria-hidden="true">${ICONS.phone}</div>
          <span class="badge badge-danger">Hotel & Kontak</span>
        </div>
        <div class="quick-tile-title">Itinerary & Hotel</div>
        <div class="quick-tile-meta">Makkah, Madinah, Muthawif</div>
      </button>
    </section>

    <!-- Quick SAR to IDR -->
    <section class="card">
      <div class="section-head">
        <h2 class="section-title">Cek Cepat Kurs Riyal (Offline)</h2>
        <button type="button" class="badge" id="home-go-kurs">Buka Kalkulator</button>
      </div>
      <div class="row">
        <div style="flex:1">
          <input type="number" inputmode="decimal" id="home-sar-input" class="input" value="10" min="0" placeholder="SAR" aria-label="Nominal SAR" />
        </div>
        <div style="font-weight:800;color:var(--text-secondary);" aria-hidden="true">SAR =</div>
        <div style="flex:1.4;font-size:18px;font-weight:800;color:var(--primary);text-align:right;" id="home-idr-out" aria-live="polite">
          Rp ${formatIDR(10 * s.sarRate)}
        </div>
      </div>
      <div class="small-muted mt-6">Kurs tersimpan: 1 SAR = Rp ${formatIDR(s.sarRate)} (dapat diubah kapan saja)</div>
    </section>

    <!-- Next Itinerary & Packing Progress -->
    <section class="card">
      <div class="section-head">
        <h2 class="section-title">Agenda Terdekat</h2>
        <button type="button" class="badge" data-nav="guide:itinerary">Lihat Semua</button>
      </div>
      ${nextItinerary ? `
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div class="row-between">
            <span class="badge badge-gold">${escapeHTML(nextItinerary.day)} • ${escapeHTML(nextItinerary.time || 'Fleksibel')}</span>
          </div>
          <div style="font-weight:700;font-size:14.5px;margin-top:4px;">${escapeHTML(nextItinerary.title)}</div>
          <div class="muted">${escapeHTML(nextItinerary.location)}</div>
          ${nextItinerary.note ? `<div class="small-muted">${escapeHTML(nextItinerary.note)}</div>` : ''}
        </div>
      ` : `<div class="muted">Semua agenda perjalanan telah ditandai selesai.</div>`}
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">Kesiapan Koper & Persiapan</h2>
        <button type="button" class="badge" data-nav="guide:checklist" aria-label="Buka checklist: ${checkDone} dari ${checkTotal} selesai">${checkDone}/${checkTotal}</button>
      </div>
      <div class="progress-track" role="progressbar" aria-valuenow="${checkPct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progres kesiapan koper">
        <div class="progress-fill" style="width:${checkPct}%"></div>
      </div>
      <div class="row-between mt-10">
        <span class="small-muted">
          ${s.places.gatePin.updatedAt ? `Pintu terakhir diperbarui ${formatTimeAgo(s.places.gatePin.updatedAt)}` : 'Semua data tersimpan otomatis di HP'}
        </span>
        <button type="button" class="btn btn-soft btn-sm" id="home-backup-btn">Cadangkan</button>
      </div>
    </section>
  `;

  container.querySelector('#home-switch-gender')?.addEventListener('click', () => nav.openGenderPicker());
  container.querySelector('#home-install-btn')?.addEventListener('click', () => nav.openInstallGuide());
  container.querySelector('#home-go-counter')?.addEventListener('click', () => nav.go('counter'));
  container.querySelector('#home-go-rezeki')?.addEventListener('click', () => nav.go('prayers', 'buku', 'rezeki'));
  container.querySelector('#home-open-sos')?.addEventListener('click', () => nav.openSOS());
  container.querySelector('#home-ihram-btn')?.addEventListener('click', () => nav.go('guide', 'ihram'));
  container.querySelector('#home-go-kurs')?.addEventListener('click', () => nav.go('guide', 'kurs'));

  container.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => {
      const [tab, sub] = el.dataset.nav.split(':');
      nav.go(tab, sub);
    });
  });

  const sarInput = container.querySelector('#home-sar-input');
  const idrOut = container.querySelector('#home-idr-out');
  sarInput?.addEventListener('input', () => {
    const val = Math.max(0, parseFloat(sarInput.value) || 0);
    idrOut.textContent = `Rp ${formatIDR(val * getState().sarRate)}`;
  });

  container.querySelector('#home-backup-btn')?.addEventListener('click', () => openBackupSheet(nav));
}

export function openBackupSheet(nav) {
  openSheet({
    title: 'Cadangkan & Pulihkan Data',
    bodyHTML: `
      <p class="muted" style="margin-top:0;">
        Simpan cadangan file JSON (berisi Titipan Doa, Hotel, Kontak, Itinerary, & Checklist) ke <strong>Files / iCloud Drive</strong> iPhone agar data aman sebelum berangkat.
      </p>
      <div class="list-stack">
        <button type="button" class="btn btn-primary btn-block" id="btn-export-json">Unduh File Cadangan (.json)</button>
        <label class="btn btn-ghost btn-block file-btn">
          Pulihkan dari File Cadangan (.json)
          <input type="file" accept="application/json,.json" id="input-import-json" class="sr-only" />
        </label>
      </div>
      <div class="sunnah-note mt-14">
        <strong>Tips iPhone:</strong> Agar aplikasi tidak terhapus oleh sistem Safari dan 100% jalan offline di Saudi, pasang lewat <em>Safari → tombol Share → Add to Home Screen</em>.
      </div>
    `,
    onMount(body, close) {
      body.querySelector('#btn-export-json')?.addEventListener('click', () => {
        const json = exportBackupJSON();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const date = new Date().toISOString().slice(0, 10);
        a.href = url;
        a.download = `umroh-pocket-backup-${date}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('File cadangan berhasil diunduh');
      });

      body.querySelector('#input-import-json')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          importBackupJSON(text);
          nav.syncAppearance();
          showToast('Data berhasil dipulihkan');
          close();
          nav.rerender();
        } catch (err) {
          e.target.value = '';
          showToast(err.message || 'Gagal membaca file cadangan');
        }
      });
    },
  });
}
