import { getGatePresets, getArabicPhrases } from '../data/phrases.js';
import {
  getState,
  updateState,
  compressImageFile,
  saveOfflinePhoto,
  getOfflinePhoto,
  deleteOfflinePhoto,
} from '../store.js';
import { ICONS, confirmSheet, escapeHTML, formatTimeAgo, openSheet, showToast, uid } from '../ui.js';

let liveBearing = null;
let liveDistanceMeters = null;
let liveCity = null;

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function calculateBearing(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function bearingToCardinal(deg) {
  const dirs = ['Utara', 'Timur Laut', 'Timur', 'Tenggara', 'Selatan', 'Barat Daya', 'Barat', 'Barat Laut'];
  return dirs[Math.round(deg / 45) % 8];
}

function formatDistance(m) {
  if (m == null) return '';
  return m < 1000 ? `${Math.round(m)} meter` : `${(m / 1000).toFixed(2)} km`;
}

export function renderPlaces(container, nav) {
  const s = getState();
  const gender = s.gender === 'wanita' ? 'wanita' : 'pria';
  const pin = s.places.gatePin;
  const isNabawi = pin.mosque === 'Masjid Nabawi';
  const presets = getGatePresets(pin.mosque, gender);
  const phrases = getArabicPhrases(gender);
  const activeCity = s.places.activeCity || 'makkah';
  const hotel = s.hotels[activeCity];

  container.innerHTML = `
    <!-- Emergency Hotel Card Trigger -->
    <section class="card" style="background:var(--danger-soft);border-color:var(--danger);">
      <div class="row-between">
        <div>
          <h2 class="section-title" style="color:var(--danger);">Kartu Darurat "Saya Tersesat"</h2>
          <div class="muted" style="margin-top:2px;">Layar penuh Arab & Inggris berisi alamat hotel & nomor muthawif — tinggal tunjukkan ke askar / taksi.</div>
        </div>
      </div>
      <div class="row mt-10">
        <button type="button" class="btn btn-danger btn-sm" id="places-open-sos" style="flex:1">Buka Kartu Darurat</button>
        <button type="button" class="btn btn-ghost btn-sm" id="places-edit-hotel">Edit Hotel</button>
      </div>
    </section>

    <!-- Gate & Sandal Pin -->
    <section class="card">
      <div class="section-head">
        <h2 class="section-title">Tandai Pintu Masjid & Titik Kumpul</h2>
        ${pin.updatedAt ? `<span class="small-muted">${escapeHTML(formatTimeAgo(pin.updatedAt))}</span>` : ''}
      </div>

      <div class="segmented" role="tablist" aria-label="Pilih masjid" style="margin-bottom:12px;">
        <button type="button" role="tab" aria-selected="${!isNabawi ? 'true' : 'false'}" class="seg-btn ${!isNabawi ? 'active' : ''}" data-mosque="Masjidil Haram">Masjidil Haram</button>
        <button type="button" role="tab" aria-selected="${isNabawi ? 'true' : 'false'}" class="seg-btn ${isNabawi ? 'active' : ''}" data-mosque="Masjid Nabawi">Masjid Nabawi</button>
      </div>

      <div class="small-muted" style="margin-bottom:6px;">Pilih cepat pintu populer:</div>
      <div class="chip-row" role="group" aria-label="Preset pintu populer" style="margin-bottom:12px;">
        ${presets
          .map(
            (g) => `<button type="button" class="chip ${pin.gate === g.name ? 'active' : ''}" data-preset="${escapeHTML(g.name)}" aria-pressed="${pin.gate === g.name ? 'true' : 'false'}">${escapeHTML(g.name)}</button>`
          )
          .join('')}
      </div>

      <div class="field">
        <label for="in-gate">Nomor / Nama Pintu Masuk</label>
        <input id="in-gate" class="input" placeholder="Misal: King Fahd Gate 79 / Pintu 326" value="${escapeHTML(pin.gate)}" />
      </div>
      <div class="field">
        <label for="in-sandal">Posisi Sandal / Rak / Loker</label>
        <input id="in-sandal" class="input" placeholder="Misal: Rak No. 42 sisi kanan, atau dibawa di tas serut" value="${escapeHTML(pin.sandalSpot)}" />
      </div>
      <div class="field">
        <label for="in-meet">Titik Kumpul Rombongan</label>
        <input id="in-meet" class="input" placeholder="Misal: Dekat payung 12 / depan Zamzam Tower" value="${escapeHTML(pin.meetingPoint)}" />
      </div>
      <button type="button" class="btn btn-primary btn-block" id="btn-save-gate">Simpan Catatan Pintu</button>
    </section>

    <!-- Offline Photos (Shoe Rack / Gate / Landmark) -->
    <section class="card">
      <div class="section-head">
        <h2 class="section-title">Foto Rak Sandal & Pintu (Offline)</h2>
        <span class="badge">${s.places.photos.length} foto</span>
      </div>
      <p class="muted" style="margin-top:0;">
        Ambil foto nomor pintu, tiang, atau rak sandal saat masuk masjid. Foto dikompres otomatis & tersimpan offline di HP.
      </p>
      <div class="row">
        <input id="photo-label-input" class="input" placeholder="Label (opsional, misal: Rak Sandal Pintu 79)" aria-label="Label foto sandal atau pintu" style="flex:1;" />
        <label class="btn btn-primary btn-sm file-btn" style="flex-shrink:0;">
          ${ICONS.camera} Foto
          <input type="file" accept="image/*" capture="environment" id="photo-file-input" class="sr-only" />
        </label>
      </div>
      <div id="photo-grid-wrap" class="photo-grid mt-14"></div>
    </section>

    <!-- Offline GPS Hotel Compass -->
    <section class="card">
      <div class="section-head">
        <h2 class="section-title">Penunjuk Arah & GPS Hotel</h2>
        <div class="row" role="group" aria-label="Pilih kota hotel">
          <button type="button" class="chip ${activeCity === 'makkah' ? 'active' : ''}" data-hcity="makkah" aria-pressed="${activeCity === 'makkah' ? 'true' : 'false'}">Makkah</button>
          <button type="button" class="chip ${activeCity === 'madinah' ? 'active' : ''}" data-hcity="madinah" aria-pressed="${activeCity === 'madinah' ? 'true' : 'false'}">Madinah</button>
        </div>
      </div>

      <div style="font-weight:700;font-size:14.5px;">${escapeHTML(hotel.name)}</div>
      <div class="small-muted">${escapeHTML(hotel.address)}</div>

      ${
        hotel.lat != null && hotel.lng != null
          ? `
        <div class="compass-box mt-10">
          <div class="compass-dial" aria-hidden="true">
            <div class="compass-arrow" style="transform:rotate(${liveCity === activeCity && liveBearing != null ? Math.round(liveBearing) : 0}deg);">
              ${ICONS.compass}
            </div>
          </div>
          <div style="flex:1;" aria-live="polite">
            <div style="font-weight:800;font-size:14.5px;">
              ${
                liveCity === activeCity && liveDistanceMeters != null
                  ? `${formatDistance(liveDistanceMeters)} ke arah ${bearingToCardinal(liveBearing)} (${Math.round(liveBearing)}°)`
                  : 'Pin GPS hotel tersimpan'
              }
            </div>
            <div class="small-muted">Koordinat: ${hotel.lat.toFixed(5)}, ${hotel.lng.toFixed(5)}</div>
          </div>
        </div>
        <div class="row mt-10">
          <button type="button" class="btn btn-primary btn-sm" id="btn-check-dir" style="flex:1">Cek Jarak & Arah</button>
          <a class="btn btn-soft btn-sm" href="https://maps.apple.com/?daddr=${hotel.lat},${hotel.lng}" target="_blank" rel="noopener">Apple Maps</a>
        </div>
        <button type="button" class="btn btn-ghost btn-sm btn-block mt-6" id="btn-pin-gps">Perbarui Pin GPS Hotel</button>
      `
          : `
        <div class="sunnah-note mt-10">
          Saat kamu berdiri di depan lobi <strong>${escapeHTML(hotel.name)}</strong>, tekan tombol di bawah agar HP menyimpan titik GPS hotel (tetap bisa hitung arah pulang meski tanpa kuota internet).
        </div>
        <button type="button" class="btn btn-primary btn-block mt-10" id="btn-pin-gps">Tandai Titik GPS Hotel Sekarang</button>
      `
      }
    </section>

    <!-- Quick Arabic Survival Phrases -->
    <section class="card">
      <div class="section-head">
        <h2 class="section-title">Frasa Cepat Bahasa Arab</h2>
        <span class="badge badge-gold">Tunjukkan / Baca</span>
      </div>
      <div class="list-stack">
        ${phrases
          .map(
            (ph) => `
          <div style="padding:10px 12px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border);">
            <div style="font-weight:700;font-size:13px;">${escapeHTML(ph.idText)}</div>
            <div class="arabic" lang="ar" dir="rtl" style="font-size:21px;margin:4px 0;line-height:1.7;">${escapeHTML(ph.arabic)}</div>
            <div class="small-muted" style="font-style:italic;">${escapeHTML(ph.latin)}</div>
          </div>
        `
          )
          .join('')}
      </div>
    </section>
  `;

  // Events
  container.querySelector('#places-open-sos')?.addEventListener('click', () => nav.openSOS());
  container.querySelector('#places-edit-hotel')?.addEventListener('click', () => nav.go('guide', 'itinerary'));

  const readUnsavedPinInputs = () => ({
    sandalSpot: container.querySelector('#in-sandal')?.value.trim() ?? getState().places.gatePin.sandalSpot,
    meetingPoint: container.querySelector('#in-meet')?.value.trim() ?? getState().places.gatePin.meetingPoint,
  });

  container.querySelectorAll('[data-mosque]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const unsaved = readUnsavedPinInputs();
      updateState((prev) => ({
        ...prev,
        places: {
          ...prev.places,
          gatePin: { ...prev.places.gatePin, ...unsaved, mosque: btn.dataset.mosque },
        },
      }));
      nav.rerender();
    });
  });

  container.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gateInput = container.querySelector('#in-gate');
      if (gateInput) gateInput.value = btn.dataset.preset;
      const unsaved = readUnsavedPinInputs();
      updateState((prev) => ({
        ...prev,
        places: {
          ...prev.places,
          gatePin: {
            ...prev.places.gatePin,
            ...unsaved,
            gate: btn.dataset.preset,
            updatedAt: Date.now(),
          },
        },
      }));
      showToast(`Pintu dipilih: ${btn.dataset.preset}`);
      nav.rerender();
    });
  });

  container.querySelector('#btn-save-gate')?.addEventListener('click', () => {
    const gate = container.querySelector('#in-gate').value.trim();
    const sandalSpot = container.querySelector('#in-sandal').value.trim();
    const meetingPoint = container.querySelector('#in-meet').value.trim();
    const hasContent = Boolean(gate || sandalSpot || meetingPoint);
    updateState((prev) => ({
      ...prev,
      places: {
        ...prev.places,
        gatePin: {
          ...prev.places.gatePin,
          gate,
          sandalSpot,
          meetingPoint,
          updatedAt: hasContent ? Date.now() : null,
        },
      },
    }));
    showToast('Catatan pintu & sandal tersimpan offline');
    nav.rerender();
  });

  // Photo Upload & Compress
  const fileInput = container.querySelector('#photo-file-input');
  fileInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const customLabel = container.querySelector('#photo-label-input')?.value.trim();
    const defaultLabel = getState().places.gatePin.gate || 'Lokasi Sandal / Pintu';
    showToast('Menyimpan foto offline...');
    try {
      const dataUrl = await compressImageFile(file);
      const id = uid('pic');
      await saveOfflinePhoto(id, dataUrl);
      updateState((prev) => ({
        ...prev,
        places: {
          ...prev.places,
          photos: [{ id, label: customLabel || defaultLabel, createdAt: Date.now() }, ...prev.places.photos],
        },
      }));
      showToast('Foto tersimpan offline');
      nav.rerender();
    } catch (err) {
      e.target.value = '';
      showToast(err.message || 'Gagal menyimpan foto');
    }
  });

  // Load saved photos from IndexedDB
  renderPhotoGrid(container.querySelector('#photo-grid-wrap'), nav);

  // Hotel city switch
  container.querySelectorAll('[data-hcity]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateState((prev) => ({
        ...prev,
        places: { ...prev.places, activeCity: btn.dataset.hcity },
      }));
      nav.rerender();
    });
  });

  // Pin GPS Hotel
  container.querySelector('#btn-pin-gps')?.addEventListener('click', () => {
    if (!('geolocation' in navigator)) {
      showToast('GPS tidak didukung di browser ini');
      return;
    }
    showToast('Mengambil lokasi GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const city = getState().places.activeCity || 'makkah';
        updateState((prev) => ({
          ...prev,
          hotels: {
            ...prev.hotels,
            [city]: { ...prev.hotels[city], lat: latitude, lng: longitude },
          },
        }));
        showToast('Titik GPS hotel berhasil disimpan');
        nav.rerender();
      },
      () => {
        showToast('Izin lokasi ditolak atau GPS belum aktif');
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  });

  // Check distance & bearing
  container.querySelector('#btn-check-dir')?.addEventListener('click', () => {
    if (!('geolocation' in navigator)) {
      showToast('GPS tidak tersedia');
      return;
    }
    const city = getState().places.activeCity || 'makkah';
    const h = getState().hotels[city];
    if (h.lat == null || h.lng == null) return;
    showToast('Menghitung jarak ke hotel...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        liveDistanceMeters = haversineMeters(pos.coords.latitude, pos.coords.longitude, h.lat, h.lng);
        liveBearing = calculateBearing(pos.coords.latitude, pos.coords.longitude, h.lat, h.lng);
        liveCity = city;
        nav.rerender();
      },
      () => {
        showToast('Gagal membaca GPS. Pastikan Location Services aktif.');
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  });
}

async function renderPhotoGrid(gridEl, nav) {
  if (!gridEl) return;
  const photos = getState().places.photos;
  if (!photos.length) {
    gridEl.innerHTML = `<div class="small-muted" style="grid-column:1/-1;text-align:center;padding:12px 0;">Belum ada foto. Ketuk tombol <strong>Foto</strong> untuk memotret rak sandal atau pintu masuk.</div>`;
    return;
  }

  gridEl.innerHTML = photos
    .map(
      (p) => `
      <div class="photo-card" data-pid="${p.id}">
        <button type="button" class="photo-thumb-btn" data-view-photo="${p.id}" aria-label="Perbesar foto ${escapeHTML(p.label)}">
          <img class="photo-thumb" id="img-${p.id}" alt="${escapeHTML(p.label)}" decoding="async" />
        </button>
        <div class="photo-meta">
          <div style="min-width:0;">
            <div style="font-weight:700;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHTML(p.label)}</div>
            <div class="small-muted" style="font-size:11px;">${escapeHTML(formatTimeAgo(p.createdAt))}</div>
          </div>
          <button type="button" class="mini-icon-btn danger" data-del-photo="${p.id}" aria-label="Hapus foto ${escapeHTML(p.label)}">${ICONS.trash}</button>
        </div>
      </div>
    `
    )
    .join('');

  gridEl.querySelectorAll('[data-del-photo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.delPhoto;
      const meta = getState().places.photos.find((x) => x.id === id);
      confirmSheet({
        title: 'Hapus Foto Lokasi?',
        messageHTML: `Hapus foto <strong>${escapeHTML(meta?.label || 'ini')}</strong> dari penyimpanan offline?`,
        confirmLabel: 'Ya, Hapus',
        async onConfirm() {
          await deleteOfflinePhoto(id);
          updateState((prev) => ({
            ...prev,
            places: {
              ...prev.places,
              photos: prev.places.photos.filter((x) => x.id !== id),
            },
          }));
          showToast('Foto dihapus');
          nav.rerender();
        },
      });
    });
  });

  // Load photo blobs in parallel and bail if user switched tabs while loading
  const loaded = await Promise.all(
    photos.map(async (p) => ({ meta: p, src: await getOfflinePhoto(p.id) }))
  );
  if (!gridEl.isConnected) return;

  for (const { meta, src } of loaded) {
    if (!src || !src.startsWith('data:image/')) continue;
    const imgEl = gridEl.querySelector(`#img-${CSS.escape(meta.id)}`);
    const viewBtn = gridEl.querySelector(`[data-view-photo="${CSS.escape(meta.id)}"]`);
    if (imgEl) imgEl.src = src;
    viewBtn?.addEventListener('click', () => {
      const currentSrc = imgEl?.getAttribute('src');
      if (!currentSrc || !currentSrc.startsWith('data:image/')) return;
      openSheet({
        title: meta.label,
        bodyHTML: `
          <img src="${currentSrc}" alt="${escapeHTML(meta.label)}" style="width:100%;border-radius:14px;display:block;" />
          <div class="small-muted mt-10">Disimpan ${escapeHTML(formatTimeAgo(meta.createdAt))}</div>
        `,
      });
    });
  }
}
