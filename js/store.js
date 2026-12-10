import { DEFAULT_CHECKLIST } from './data/checklist.js';

const STORAGE_KEY = 'umroh_pocket_state_v1';
const DB_NAME = 'umroh_pocket_media_v1';
const PHOTO_STORE = 'photos';
const VALID_THEMES = new Set(['light', 'dark', 'sun']);
const VALID_GENDERS = new Set(['pria', 'wanita']);

export function getDefaultState() {
  return {
    gender: null, // null (show onboarding) | 'pria' | 'wanita'
    theme: 'light', // 'light' | 'dark' | 'sun'
    arabicScale: 1, // 0.85 .. 1.45
    soundEnabled: true,
    tapGuardEnabled: true,
    ihramActive: false,
    ihramStartedAt: null,
    sarRate: 4300,

    counter: {
      mode: 'tawaf', // 'tawaf' | 'sai'
      tawaf: 0,
      sai: 0,
      history: [],
    },

    titipan: [
      {
        id: 'sample-1',
        sender: 'Orang Tua',
        text: 'Diberikan kesehatan, umur panjang penuh berkah, dan dimudahkan rezekinya',
        location: 'Multazam',
        done: false,
        createdAt: Date.now(),
      },
      {
        id: 'sample-2',
        sender: 'Keluarga di Rumah',
        text: 'Dijaga keselamatannya, dijadikan keluarga sakinah mawaddah warahmah',
        location: 'Tawaf',
        done: false,
        createdAt: Date.now() - 1000,
      },
    ],

    places: {
      activeCity: 'makkah', // 'makkah' | 'madinah'
      gatePin: {
        mosque: 'Masjidil Haram',
        gate: '',
        sandalSpot: '',
        meetingPoint: '',
        updatedAt: null,
      },
      photos: [], // metadata: { id, label, note, createdAt } — binary blob stored in IndexedDB
    },

    hotels: {
      makkah: {
        name: 'Isi Nama Hotel Makkah',
        arabicName: 'فندق مكة (أدخل اسم الفندق)',
        address: 'Area Ajyad / Jabal Omar / Clock Tower, Makkah',
        room: '',
        lat: null,
        lng: null,
      },
      madinah: {
        name: 'Isi Nama Hotel Madinah',
        arabicName: 'فندق المدينة (أدخل اسم الفندق)',
        address: 'Area Markaziyah Masjid Nabawi, Madinah',
        room: '',
        lat: null,
        lng: null,
      },
    },

    contacts: [
      { id: 'ct-1', role: 'Muthawif / Pembimbing', name: 'Belum diisi (ketuk edit)', phone: '', whatsapp: '', editable: true },
      { id: 'ct-2', role: 'Tour Leader / Travel', name: 'Belum diisi (ketuk edit)', phone: '', whatsapp: '', editable: true },
      { id: 'ct-3', role: 'Keluarga Darurat (Indonesia)', name: 'Belum diisi (ketuk edit)', phone: '', whatsapp: '', editable: true },
      { id: 'ct-4', role: 'Layanan Haji & Umroh Saudi', name: 'Kementerian Haji (24 Jam)', phone: '1966', whatsapp: '', editable: false },
      { id: 'ct-5', role: 'KJRI Jeddah — Hotline Darurat (Utama)', name: 'Perlindungan WNI (Telepon Saja)', phone: '+966503609667', whatsapp: '', editable: false },
      { id: 'ct-5b', role: 'KJRI Jeddah — WA (Pemeliharaan Sistem)', name: 'Sementara gunakan Telp +966 50 360 9667', phone: '', whatsapp: '+966505966623', editable: false },
      { id: 'ct-6', role: 'Polisi / Ambulans Saudi', name: 'Darurat Umum (911 / 997)', phone: '911', whatsapp: '', editable: false },
    ],

    checklist: DEFAULT_CHECKLIST.map((item) => ({ ...item })),

    itinerary: [
      { id: 'it-1', day: 'Hari 1', title: 'Keberangkatan & Tiba di Madinah', time: '08:00', location: 'Bandara → Hotel Madinah', note: 'Check-in hotel, istirahat, sholat di Masjid Nabawi', done: false },
      { id: 'it-2', day: 'Hari 2', title: 'Ziarah Raudhah & Sekitar Nabawi', time: '06:00', location: 'Masjid Nabawi (Cek izin Nusuk)', note: 'Bawa paspor/screenshot izin Nusuk Raudhah', done: false },
      { id: 'it-3', day: 'Hari 3', title: 'City Tour Madinah', time: '07:30', location: 'Masjid Quba, Kebun Kurma, Jabal Uhud', note: 'Berwudhu dari hotel sebelum ke Masjid Quba (pahala setara umroh)', done: false },
      { id: 'it-4', day: 'Hari 4', title: 'Miqat Bir Ali → Makkah → Umroh 1', time: '13:00', location: 'Bir Ali → Masjidil Haram', note: 'Pakai pakaian Ihram di hotel, niat Umroh di Bir Ali, aktifkan Mode Ihram', done: false },
      { id: 'it-5', day: 'Hari 5–7', title: 'Ibadah Mandiri & Ziarah Makkah', time: 'Fleksibel', location: 'Masjidil Haram, Jabal Rahmah, Gua Hira', note: 'Perbanyak Tawaf sunnah, doa di Multazam, dan baca Titipan Doa', done: false },
      { id: 'it-6', day: 'Hari 8', title: 'Tawaf Wada & Kepulangan', time: '10:00', location: 'Makkah → Bandara Jeddah → Tanah Air', note: 'Pastikan barang & air Zamzam lengkap sebelum ke bandara', done: false },
    ],
  };
}

let state = loadState();
const listeners = new Set();

function deepMergeDefaults(defaults, saved) {
  if (!saved || typeof saved !== 'object') return defaults;
  const out = { ...defaults, ...saved };

  // Sanitize scalar preferences
  out.theme = VALID_THEMES.has(out.theme) ? out.theme : defaults.theme;
  out.gender = VALID_GENDERS.has(out.gender) ? out.gender : null;
  const parsedScale = Number(out.arabicScale);
  out.arabicScale = Number.isFinite(parsedScale)
    ? Math.min(1.45, Math.max(0.85, Number(parsedScale.toFixed(2))))
    : defaults.arabicScale;
  const parsedRate = Number(out.sarRate);
  out.sarRate = Number.isFinite(parsedRate) && parsedRate >= 100
    ? Math.round(parsedRate)
    : defaults.sarRate;

  const rawCounter = saved.counter && typeof saved.counter === 'object' ? saved.counter : {};
  out.counter = {
    ...defaults.counter,
    ...rawCounter,
    mode: rawCounter.mode === 'sai' ? 'sai' : 'tawaf',
    tawaf: Math.min(7, Math.max(0, Math.round(Number(rawCounter.tawaf) || 0))),
    sai: Math.min(7, Math.max(0, Math.round(Number(rawCounter.sai) || 0))),
  };

  out.places = {
    ...defaults.places,
    ...(saved.places && typeof saved.places === 'object' ? saved.places : {}),
    activeCity: saved.places?.activeCity === 'madinah' ? 'madinah' : 'makkah',
    gatePin: { ...defaults.places.gatePin, ...(saved.places?.gatePin || {}) },
    photos: Array.isArray(saved.places?.photos) ? saved.places.photos : [],
  };

  out.hotels = {
    makkah: { ...defaults.hotels.makkah, ...(saved.hotels?.makkah || {}) },
    madinah: { ...defaults.hotels.madinah, ...(saved.hotels?.madinah || {}) },
  };

  if (!Array.isArray(out.titipan)) out.titipan = defaults.titipan;
  if (!Array.isArray(out.contacts)) {
    out.contacts = defaults.contacts;
  } else {
    // Auto-migrate KJRI Jeddah official split numbers + maintenance notice
    const hasKjriWa = out.contacts.some((c) => c.id === 'ct-5b');
    out.contacts = out.contacts.map((c) => {
      if (c.id === 'ct-5') {
        return {
          ...c,
          role: 'KJRI Jeddah — Hotline Darurat (Utama)',
          name: 'Perlindungan WNI (Telepon Saja)',
          phone: '+966503609667',
          whatsapp: '',
        };
      }
      if (c.id === 'ct-5b') {
        return {
          ...c,
          role: 'KJRI Jeddah — WA (Pemeliharaan Sistem)',
          name: 'Sementara gunakan Telp +966 50 360 9667',
          phone: '',
          whatsapp: '+966505966623',
        };
      }
      return c;
    });
    if (!hasKjriWa) {
      const idx = out.contacts.findIndex((c) => c.id === 'ct-5');
      const waContact = {
        id: 'ct-5b',
        role: 'KJRI Jeddah — WA (Pemeliharaan Sistem)',
        name: 'Sementara gunakan Telp +966 50 360 9667',
        phone: '',
        whatsapp: '+966505966623',
        editable: false,
      };
      if (idx >= 0) out.contacts.splice(idx + 1, 0, waContact);
      else out.contacts.push(waContact);
    }
  }

  if (!Array.isArray(out.checklist)) {
    out.checklist = defaults.checklist;
  } else {
    // Preserve saved check states & custom items while ensuring new gender-tagged defaults exist
    const savedById = new Map(out.checklist.map((item) => [item.id, item]));
    const defaultIds = new Set(defaults.checklist.map((d) => d.id));
    const mergedDefaults = defaults.checklist.map((d) => {
      const prev = savedById.get(d.id);
      return prev ? { ...d, done: Boolean(prev.done) } : { ...d };
    });
    const customItems = out.checklist.filter(
      (item) => item.custom || (!defaultIds.has(item.id) && !['c8', 'c15', 'c16', 'c20', 'c21'].includes(item.id))
    );
    out.checklist = [...customItems, ...mergedDefaults];
  }

  if (!Array.isArray(out.itinerary)) out.itinerary = defaults.itinerary;
  return out;
}

function loadState() {
  const defaults = getDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return deepMergeDefaults(defaults, JSON.parse(raw));
  } catch {
    return defaults;
  }
}

export function getState() {
  return state;
}

export function updateState(updater) {
  const next = typeof updater === 'function' ? updater(state) : { ...state, ...updater };
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Gagal menyimpan ke localStorage:', err);
  }
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function exportBackupJSON() {
  return JSON.stringify(
    {
      app: 'UmrohPocket',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2
  );
}

export function importBackupJSON(jsonText) {
  const parsed = JSON.parse(jsonText);
  const incoming = parsed?.data || parsed;
  if (!incoming || typeof incoming !== 'object') {
    throw new Error('Format file cadangan tidak valid.');
  }
  const merged = deepMergeDefaults(getDefaultState(), incoming);
  updateState(() => merged);
  return merged;
}

/* ===========================
   IndexedDB Offline Photo Store
   (Singleton connection — prevents handle leaks)
   =========================== */

let mediaDBPromise = null;

function openMediaDB() {
  if (mediaDBPromise) return mediaDBPromise;
  mediaDBPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      mediaDBPromise = null;
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(PHOTO_STORE)) {
        db.createObjectStore(PHOTO_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onclose = () => {
        mediaDBPromise = null;
      };
      db.onversionchange = () => {
        db.close();
        mediaDBPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => {
      mediaDBPromise = null;
      reject(req.error);
    };
  });
  return mediaDBPromise;
}

export function compressImageFile(file, maxSize = 1100, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca gambar'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          const ratio = Math.min(maxSize / width, maxSize / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function saveOfflinePhoto(id, dataUrl) {
  try {
    const db = await openMediaDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).put({ id, dataUrl });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback if IndexedDB blocked (e.g. private browsing)
    try {
      localStorage.setItem(`umroh_photo_${id}`, dataUrl);
    } catch {
      throw new Error('Penyimpanan foto penuh. Hapus foto lama terlebih dahulu.');
    }
  }
}

export async function getOfflinePhoto(id) {
  try {
    const db = await openMediaDB();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readonly');
      const req = tx.objectStore(PHOTO_STORE).get(id);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    if (record?.dataUrl) return record.dataUrl;
  } catch {
    // fallback below
  }
  return localStorage.getItem(`umroh_photo_${id}`) || null;
}

export async function deleteOfflinePhoto(id) {
  try {
    const db = await openMediaDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(`umroh_photo_${id}`);
  } catch {
    // ignore
  }
}
