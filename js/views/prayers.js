import { PRAYERS, PRAYER_CATEGORIES, DOA_LOCATIONS, resolvePrayerForGender } from '../data/prayers.js';
import { getState, updateState } from '../store.js';
import { ICONS, confirmSheet, escapeHTML, openSheet, showToast, uid } from '../ui.js';

let activeSub = 'titipan'; // 'titipan' | 'buku'
let titipanFilter = 'all'; // 'all' | 'pending' | 'done' | location name
let prayerCategory = 'all';
let prayerQuery = '';
let expandedPrayerId = 'miqat-niat';

export function setPrayersSubTab(sub) {
  if (sub === 'titipan' || sub === 'buku') activeSub = sub;
}

export function setPrayerCategory(cat) {
  if (cat) prayerCategory = cat;
}

export function renderPrayers(container, nav) {
  const s = getState();
  const pendingCount = s.titipan.filter((t) => !t.done).length;

  container.innerHTML = `
    <div class="segmented" role="tablist" aria-label="Kategori halaman doa">
      <button type="button" role="tab" aria-selected="${activeSub === 'titipan' ? 'true' : 'false'}" class="seg-btn ${activeSub === 'titipan' ? 'active' : ''}" data-sub="titipan">
        Titipan Doa (${pendingCount})
      </button>
      <button type="button" role="tab" aria-selected="${activeSub === 'buku' ? 'true' : 'false'}" class="seg-btn ${activeSub === 'buku' ? 'active' : ''}" data-sub="buku">
        Buku Saku Doa
      </button>
    </div>
    <div id="prayers-body"></div>
  `;

  container.querySelectorAll('[data-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSub = btn.dataset.sub;
      renderPrayers(container, nav);
    });
  });

  const body = container.querySelector('#prayers-body');
  if (activeSub === 'titipan') {
    renderTitipan(body, () => renderPrayers(container, nav));
  } else {
    renderBukuDoa(body);
  }
}

function renderTitipan(body, rerender) {
  const items = getState().titipan;
  const doneCount = items.filter((t) => t.done).length;
  const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  const filtered = items.filter((item) => {
    if (titipanFilter === 'pending') return !item.done;
    if (titipanFilter === 'done') return item.done;
    if (titipanFilter !== 'all') return item.location === titipanFilter;
    return true;
  });

  const filters = [
    { id: 'all', label: `Semua (${items.length})` },
    { id: 'pending', label: `Belum (${items.length - doneCount})` },
    { id: 'done', label: `Sudah (${doneCount})` },
    ...DOA_LOCATIONS.map((loc) => ({ id: loc, label: loc })),
  ];

  body.innerHTML = `
    <section class="card" style="margin-top:12px;">
      <div class="row-between">
        <div>
          <h2 class="section-title">Progres Titipan Doa</h2>
          <div class="small-muted">${doneCount} dari ${items.length} sudah dibacakan</div>
        </div>
        <span class="badge badge-success">${pct}%</span>
      </div>
      <div class="progress-track mt-10" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progres titipan doa">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="row mt-14">
        <button type="button" class="btn btn-primary btn-sm" id="btn-add-titipan" style="flex:1">
          ${ICONS.plus} Tambah Doa
        </button>
        <button type="button" class="btn btn-soft btn-sm" id="btn-wa-import">
          Tempel dari WA
        </button>
      </div>
    </section>

    <div class="chip-row mt-10" role="group" aria-label="Filter titipan doa">
      ${filters
        .map(
          (f) => `<button type="button" class="chip ${titipanFilter === f.id ? 'active' : ''}" data-tfilter="${escapeHTML(f.id)}" aria-pressed="${titipanFilter === f.id ? 'true' : 'false'}">${escapeHTML(f.label)}</button>`
        )
        .join('')}
    </div>

    <div class="list-stack mt-10">
      ${
        filtered.length
          ? filtered
              .map(
                (item) => `
          <article class="check-item ${item.done ? 'done' : ''}">
            <button type="button" class="check-box-btn" data-toggle="${item.id}" role="checkbox" aria-checked="${item.done ? 'true' : 'false'}" aria-label="Tandai titipan doa dari ${escapeHTML(item.sender)}">
              <span class="check-box" aria-hidden="true">${item.done ? ICONS.check : ''}</span>
            </button>
            <div class="check-body" data-toggle="${item.id}" style="cursor:pointer;">
              <div class="check-title">
                <span>${escapeHTML(item.sender)}</span>
                <span class="badge badge-gold">${escapeHTML(item.location)}</span>
              </div>
              <div class="check-text">${escapeHTML(item.text)}</div>
            </div>
            <div class="item-actions">
              <button type="button" class="mini-icon-btn" data-edit="${item.id}" aria-label="Edit titipan doa dari ${escapeHTML(item.sender)}">${ICONS.edit}</button>
              <button type="button" class="mini-icon-btn danger" data-del="${item.id}" aria-label="Hapus titipan doa dari ${escapeHTML(item.sender)}">${ICONS.trash}</button>
            </div>
          </article>
        `
              )
              .join('')
          : `<div class="card muted" style="text-align:center;padding:24px;">Tidak ada titipan doa pada filter ini.</div>`
      }
    </div>
  `;

  body.querySelectorAll('[data-tfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      titipanFilter = btn.dataset.tfilter;
      rerender();
    });
  });

  body.querySelectorAll('[data-toggle]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.dataset.toggle;
      updateState((prev) => ({
        ...prev,
        titipan: prev.titipan.map((t) =>
          t.id === id ? { ...t, done: !t.done, doneAt: !t.done ? Date.now() : null } : t
        ),
      }));
      rerender();
    });
  });

  body.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = getState().titipan.find((t) => t.id === btn.dataset.edit);
      if (item) openTitipanForm(item, rerender);
    });
  });

  body.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.del;
      const item = getState().titipan.find((t) => t.id === id);
      if (!item) return;
      confirmSheet({
        title: 'Hapus Titipan Doa?',
        messageHTML: `Hapus titipan doa dari <strong>${escapeHTML(item.sender)}</strong>? Tindakan ini tidak dapat dibatalkan.`,
        confirmLabel: 'Ya, Hapus',
        onConfirm() {
          updateState((prev) => ({
            ...prev,
            titipan: prev.titipan.filter((t) => t.id !== id),
          }));
          showToast('Titipan doa dihapus');
          rerender();
        },
      });
    });
  });

  body.querySelector('#btn-add-titipan')?.addEventListener('click', () => openTitipanForm(null, rerender));
  body.querySelector('#btn-wa-import')?.addEventListener('click', () => openWAImportSheet(rerender));
}

function openTitipanForm(existing, rerender) {
  openSheet({
    title: existing ? 'Edit Titipan Doa' : 'Tambah Titipan Doa',
    bodyHTML: `
      <form id="titipan-form">
        <div class="field">
          <label for="f-sender">Nama Penitip</label>
          <input id="f-sender" class="input" required placeholder="Misal: Ibu, Pak Budi, Diri Sendiri" value="${escapeHTML(existing?.sender || '')}" />
        </div>
        <div class="field">
          <label for="f-loc">Target Lokasi Mustajab</label>
          <select id="f-loc" class="select">
            ${DOA_LOCATIONS.map(
              (loc) => `<option value="${escapeHTML(loc)}" ${(existing?.location || 'Multazam') === loc ? 'selected' : ''}>${escapeHTML(loc)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="field">
          <label for="f-text">Isi Doa / Hajat</label>
          <textarea id="f-text" class="textarea" required placeholder="Tulis hajat atau doa yang dititipkan...">${escapeHTML(existing?.text || '')}</textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block">${existing ? 'Simpan Perubahan' : 'Simpan Titipan Doa'}</button>
      </form>
    `,
    onMount(body, close) {
      body.querySelector('#titipan-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const sender = body.querySelector('#f-sender').value.trim();
        const location = body.querySelector('#f-loc').value;
        const text = body.querySelector('#f-text').value.trim();
        if (!sender || !text) return;

        if (existing) {
          updateState((prev) => ({
            ...prev,
            titipan: prev.titipan.map((t) => (t.id === existing.id ? { ...t, sender, location, text } : t)),
          }));
          showToast('Titipan doa diperbarui');
        } else {
          updateState((prev) => ({
            ...prev,
            titipan: [{ id: uid('doa'), sender, location, text, done: false, createdAt: Date.now() }, ...prev.titipan],
          }));
          showToast('Titipan doa ditambahkan');
        }
        close();
        rerender();
      });
    },
  });
}

function openWAImportSheet(rerender) {
  openSheet({
    title: 'Import Cepat dari WhatsApp',
    bodyHTML: `
      <p class="muted" style="margin-top:0;">
        Tempel daftar titipan doa dari chat WhatsApp (satu baris satu doa). Format otomatis dikenali: <code>Nama: isi doa</code> atau <code>Nama - isi doa</code>.
      </p>
      <div class="field">
        <label for="wa-loc">Lokasi Default</label>
        <select id="wa-loc" class="select">
          ${DOA_LOCATIONS.map((loc) => `<option value="${escapeHTML(loc)}">${escapeHTML(loc)}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label for="wa-paste">Tempel Teks Chat</label>
        <textarea id="wa-paste" class="textarea" style="min-height:130px;" placeholder="Contoh:&#10;Ibu: sehat selalu dan dilancarkan rezeki&#10;Budi - lulus ujian dan dimudahkan jodoh&#10;Tante Sari: disembuhkan dari sakit"></textarea>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="btn-parse-wa">Masukkan Semua ke Daftar</button>
    `,
    onMount(body, close) {
      body.querySelector('#btn-parse-wa')?.addEventListener('click', () => {
        const raw = body.querySelector('#wa-paste').value;
        const location = body.querySelector('#wa-loc').value;
        const lines = raw
          .split(/\r?\n/)
          .map((l) => l.replace(/^[\d.)\-*•\s]+/, '').trim())
          .filter(Boolean);

        if (!lines.length) {
          showToast('Tempel minimal 1 baris doa terlebih dahulu');
          return;
        }

        const newItems = lines.map((line) => {
          const match = line.match(/^([^:\-–]{2,32})\s*[:\-–]\s*(.+)$/);
          if (match) {
            return { id: uid('doa'), sender: match[1].trim(), text: match[2].trim(), location, done: false, createdAt: Date.now() };
          }
          return { id: uid('doa'), sender: 'Titipan WA', text: line, location, done: false, createdAt: Date.now() };
        });

        updateState((prev) => ({
          ...prev,
          titipan: [...newItems, ...prev.titipan],
        }));
        showToast(`${newItems.length} titipan doa berhasil diimpor`);
        close();
        rerender();
      });
    },
  });
}

function renderBukuDoa(body) {
  body.innerHTML = `
    <div class="row mt-10">
      <input type="search" id="prayer-search" class="input" placeholder="Cari doa (misal: zamzam, safa, raudhah)..." value="${escapeHTML(prayerQuery)}" aria-label="Cari doa umroh" style="flex:1;" />
      <button type="button" class="mini-icon-btn" id="p-font-dec" aria-label="Perkecil teks Arab">A-</button>
      <button type="button" class="mini-icon-btn" id="p-font-inc" aria-label="Perbesar teks Arab">A+</button>
    </div>

    <div class="chip-row mt-10" id="prayer-cat-row" role="group" aria-label="Kategori doa">
      ${PRAYER_CATEGORIES.map(
        (c) => `<button type="button" class="chip ${prayerCategory === c.id ? 'active' : ''}" data-pcat="${c.id}" aria-pressed="${prayerCategory === c.id ? 'true' : 'false'}">${escapeHTML(c.label)}</button>`
      ).join('')}
    </div>

    <div class="list-stack mt-10" id="prayer-list-wrap"></div>
  `;

  const listWrap = body.querySelector('#prayer-list-wrap');

  const renderPrayerList = () => {
    if (!listWrap) return;
    const gender = getState().gender === 'wanita' ? 'wanita' : 'pria';
    const q = prayerQuery.trim().toLowerCase();
    const filtered = PRAYERS.filter((p) => !p.onlyGender || p.onlyGender === gender)
      .map((p) => resolvePrayerForGender(p, gender))
      .filter((p) => {
        const matchCat = prayerCategory === 'all' || p.category === prayerCategory;
        const matchQ =
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.latin.toLowerCase().includes(q) ||
          p.meaning.toLowerCase().includes(q) ||
          (p.note || '').toLowerCase().includes(q);
        return matchCat && matchQ;
      });

    listWrap.innerHTML = filtered.length
      ? filtered
          .map((p) => {
            const open = expandedPrayerId === p.id || q.length > 0;
            return `
              <article class="acc-card">
                <button type="button" class="acc-head" data-pacc="${p.id}" aria-expanded="${open ? 'true' : 'false'}" aria-controls="acc-body-${p.id}">
                  <div>
                    <div class="row wrap" style="gap:6px;">
                      <span style="font-weight:700;font-size:14.5px;">${escapeHTML(p.title)}</span>
                      ${p.badge ? `<span class="badge badge-gold">${escapeHTML(p.badge)}</span>` : ''}
                    </div>
                    <div class="small-muted">${escapeHTML(p.subtitle)}</div>
                  </div>
                  <span aria-hidden="true" style="transform:${open ? 'rotate(180deg)' : 'none'};transition:transform 0.15s;flex-shrink:0;">${ICONS.chevron}</span>
                </button>
                ${
                  open
                    ? `
                  <div class="acc-body" id="acc-body-${p.id}">
                    <div class="arabic" lang="ar" dir="rtl">${escapeHTML(p.arabic)}</div>
                    <div class="latin">${escapeHTML(p.latin)}</div>
                    <p class="meaning">${escapeHTML(p.meaning)}</p>
                    ${p.note ? `<div class="sunnah-note">${escapeHTML(p.note)}</div>` : ''}
                  </div>
                `
                    : ''
                }
              </article>
            `;
          })
          .join('')
      : `<div class="card muted" style="text-align:center;padding:22px;">Doa tidak ditemukan. Coba kata kunci lain.</div>`;

    listWrap.querySelectorAll('[data-pacc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        expandedPrayerId = expandedPrayerId === btn.dataset.pacc ? null : btn.dataset.pacc;
        renderPrayerList();
      });
    });
  };

  renderPrayerList();

  // Keep #prayer-search mounted while typing so iOS Safari keyboard stays open
  const searchInput = body.querySelector('#prayer-search');
  searchInput?.addEventListener('input', () => {
    prayerQuery = searchInput.value;
    renderPrayerList();
  });

  body.querySelectorAll('[data-pcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      prayerCategory = btn.dataset.pcat;
      body.querySelectorAll('[data-pcat]').forEach((b) => {
        const active = b.dataset.pcat === prayerCategory;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderPrayerList();
    });
  });

  body.querySelector('#p-font-dec')?.addEventListener('click', () => {
    const next = Math.max(0.85, Number((getState().arabicScale - 0.1).toFixed(2)));
    updateState((prev) => ({ ...prev, arabicScale: next }));
    document.documentElement.style.setProperty('--arabic-scale', String(next));
  });
  body.querySelector('#p-font-inc')?.addEventListener('click', () => {
    const next = Math.min(1.45, Number((getState().arabicScale + 0.1).toFixed(2)));
    updateState((prev) => ({ ...prev, arabicScale: next }));
    document.documentElement.style.setProperty('--arabic-scale', String(next));
  });
}
