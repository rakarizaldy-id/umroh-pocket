import { CHECKLIST_GROUPS, IHRAM_RULES, getUmrohPillars } from '../data/checklist.js';
import { getState, updateState } from '../store.js';
import { ICONS, confirmSheet, escapeHTML, formatIDR, formatTimeAgo, openSheet, showToast, uid } from '../ui.js';

let activeSub = 'itinerary'; // 'itinerary' | 'checklist' | 'ihram' | 'kurs'
let checklistFilter = 'all';

export function setGuideSubTab(sub) {
  if (['itinerary', 'checklist', 'ihram', 'kurs'].includes(sub)) {
    activeSub = sub;
  }
}

export function renderGuide(container, nav) {
  container.innerHTML = `
    <div class="segmented" role="tablist" aria-label="Menu panduan umroh">
      <button type="button" role="tab" aria-selected="${activeSub === 'itinerary' ? 'true' : 'false'}" class="seg-btn ${activeSub === 'itinerary' ? 'active' : ''}" data-gsub="itinerary">Itinerary</button>
      <button type="button" role="tab" aria-selected="${activeSub === 'checklist' ? 'true' : 'false'}" class="seg-btn ${activeSub === 'checklist' ? 'active' : ''}" data-gsub="checklist">Checklist</button>
      <button type="button" role="tab" aria-selected="${activeSub === 'ihram' ? 'true' : 'false'}" class="seg-btn ${activeSub === 'ihram' ? 'active' : ''}" data-gsub="ihram">Ihram</button>
      <button type="button" role="tab" aria-selected="${activeSub === 'kurs' ? 'true' : 'false'}" class="seg-btn ${activeSub === 'kurs' ? 'active' : ''}" data-gsub="kurs">Kurs SAR</button>
    </div>
    <div id="guide-body"></div>
  `;

  container.querySelectorAll('[data-gsub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSub = btn.dataset.gsub;
      renderGuide(container, nav);
    });
  });

  const body = container.querySelector('#guide-body');
  const rerender = () => renderGuide(container, nav);

  if (activeSub === 'itinerary') renderItinerary(body, rerender, nav);
  else if (activeSub === 'checklist') renderChecklist(body, rerender);
  else if (activeSub === 'ihram') renderIhram(body, rerender, nav);
  else renderKurs(body, rerender);
}

/* ===========================
   1. ITINERARY, HOTEL & KONTAK
   =========================== */

function renderItinerary(body, rerender, nav) {
  const s = getState();

  body.innerHTML = `
    <!-- Hotel Makkah & Madinah -->
    <section class="card mt-10">
      <div class="section-head">
        <h2 class="section-title">Hotel Makkah & Madinah</h2>
        <button type="button" class="badge badge-danger" id="it-open-sos">Kartu Darurat</button>
      </div>
      <div class="list-stack">
        ${['makkah', 'madinah']
          .map((city) => {
            const h = s.hotels[city];
            const label = city === 'makkah' ? 'Hotel Makkah' : 'Hotel Madinah';
            return `
              <div style="padding:12px;border-radius:13px;background:var(--bg-subtle);border:1px solid var(--border);">
                <div class="row-between">
                  <span class="badge ${city === 'makkah' ? '' : 'badge-gold'}">${label}</span>
                  <button type="button" class="mini-icon-btn" data-edit-hotel="${city}" aria-label="Edit ${label}">${ICONS.edit}</button>
                </div>
                <div style="font-weight:800;font-size:15px;margin-top:6px;">${escapeHTML(h.name)}</div>
                <div class="arabic" lang="ar" dir="rtl" style="font-size:19px;margin:2px 0;line-height:1.5;">${escapeHTML(h.arabicName)}</div>
                <div class="small-muted">${escapeHTML(h.address)}${h.room ? ` • Kamar ${escapeHTML(h.room)}` : ''}</div>
              </div>
            `;
          })
          .join('')}
      </div>
    </section>

    <!-- Kontak Penting -->
    <section class="card mt-14">
      <div class="section-head">
        <h2 class="section-title">Kontak Penting & Darurat</h2>
        <button type="button" class="btn btn-soft btn-sm" id="btn-add-contact">${ICONS.plus} Kontak</button>
      </div>
      <div class="list-stack">
        ${s.contacts
          .map((c) => {
            const cleanWa = (c.whatsapp || c.phone || '').replace(/[^\d]/g, '');
            return `
              <div style="padding:11px 12px;border-radius:13px;background:var(--bg-subtle);border:1px solid var(--border);">
                <div class="row-between">
                  <div style="min-width:0;">
                    <div class="small-muted" style="font-weight:700;">${escapeHTML(c.role)}</div>
                    <div style="font-weight:800;font-size:14.5px;">${escapeHTML(c.name)}</div>
                    ${c.phone ? `<div class="small-muted">Telp: ${escapeHTML(c.phone)}</div>` : ''}
                    ${c.whatsapp && c.whatsapp !== c.phone ? `<div class="small-muted">WA: ${escapeHTML(c.whatsapp)}</div>` : ''}
                  </div>
                  <div class="row" style="flex-shrink:0;">
                    ${c.phone ? `<a href="tel:${escapeHTML(c.phone)}" class="btn btn-primary btn-sm" aria-label="Telepon ${escapeHTML(c.name)}">${ICONS.phone}</a>` : ''}
                    ${cleanWa && c.whatsapp ? `<a href="https://wa.me/${cleanWa}" target="_blank" rel="noopener" class="btn btn-soft btn-sm" aria-label="WhatsApp ${escapeHTML(c.name)}">WA</a>` : ''}
                    <button type="button" class="mini-icon-btn" data-edit-contact="${c.id}" aria-label="Edit kontak ${escapeHTML(c.name)}">${ICONS.edit}</button>
                  </div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </section>

    <!-- Jadwal Perjalanan -->
    <section class="card mt-14">
      <div class="section-head">
        <h2 class="section-title">Jadwal & Itinerary Harian</h2>
        <button type="button" class="btn btn-primary btn-sm" id="btn-add-it">${ICONS.plus} Agenda</button>
      </div>
      <div class="list-stack">
        ${s.itinerary
          .map(
            (item) => `
          <div class="check-item ${item.done ? 'done' : ''}">
            <button type="button" class="check-box-btn" data-it-toggle="${item.id}" role="checkbox" aria-checked="${item.done ? 'true' : 'false'}" aria-label="Tandai selesai agenda ${escapeHTML(item.title)}">
              <span class="check-box" aria-hidden="true">${item.done ? ICONS.check : ''}</span>
            </button>
            <div class="check-body" data-it-toggle="${item.id}" style="cursor:pointer;">
              <div class="check-title">
                <span class="badge badge-gold">${escapeHTML(item.day)}</span>
                ${item.time ? `<span class="small-muted">${escapeHTML(item.time)}</span>` : ''}
              </div>
              <div class="check-text" style="font-weight:700;margin-top:4px;">${escapeHTML(item.title)}</div>
              ${item.location ? `<div class="small-muted">${escapeHTML(item.location)}</div>` : ''}
              ${item.note ? `<div class="small-muted" style="margin-top:2px;">${escapeHTML(item.note)}</div>` : ''}
            </div>
            <div class="item-actions">
              <button type="button" class="mini-icon-btn" data-it-edit="${item.id}" aria-label="Edit agenda ${escapeHTML(item.title)}">${ICONS.edit}</button>
              <button type="button" class="mini-icon-btn danger" data-it-del="${item.id}" aria-label="Hapus agenda ${escapeHTML(item.title)}">${ICONS.trash}</button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    </section>
  `;

  body.querySelector('#it-open-sos')?.addEventListener('click', () => nav.openSOS());

  body.querySelectorAll('[data-edit-hotel]').forEach((btn) => {
    btn.addEventListener('click', () => openHotelForm(btn.dataset.editHotel, rerender));
  });

  body.querySelector('#btn-add-contact')?.addEventListener('click', () => openContactForm(null, rerender));
  body.querySelectorAll('[data-edit-contact]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const c = getState().contacts.find((x) => x.id === btn.dataset.editContact);
      if (c) openContactForm(c, rerender);
    });
  });

  body.querySelector('#btn-add-it')?.addEventListener('click', () => openItineraryForm(null, rerender));
  body.querySelectorAll('[data-it-toggle]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.dataset.itToggle;
      updateState((prev) => ({
        ...prev,
        itinerary: prev.itinerary.map((i) => (i.id === id ? { ...i, done: !i.done } : i)),
      }));
      rerender();
    });
  });
  body.querySelectorAll('[data-it-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = getState().itinerary.find((x) => x.id === btn.dataset.itEdit);
      if (item) openItineraryForm(item, rerender);
    });
  });
  body.querySelectorAll('[data-it-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.itDel;
      const item = getState().itinerary.find((x) => x.id === id);
      if (!item) return;
      confirmSheet({
        title: 'Hapus Agenda?',
        messageHTML: `Hapus agenda <strong>${escapeHTML(item.title)}</strong> dari itinerary?`,
        confirmLabel: 'Ya, Hapus',
        onConfirm() {
          updateState((prev) => ({
            ...prev,
            itinerary: prev.itinerary.filter((x) => x.id !== id),
          }));
          showToast('Agenda dihapus');
          rerender();
        },
      });
    });
  });
}

function openHotelForm(city, rerender) {
  const h = getState().hotels[city];
  const label = city === 'makkah' ? 'Hotel Makkah' : 'Hotel Madinah';
  openSheet({
    title: `Edit ${label}`,
    bodyHTML: `
      <form id="hotel-form">
        <div class="field">
          <label for="hf-name">Nama Hotel (Latin / Inggris)</label>
          <input id="hf-name" class="input" required value="${escapeHTML(h.name)}" placeholder="Misal: Pullman Zamzam Makkah" />
        </div>
        <div class="field">
          <label for="hf-arab">Nama Hotel (Tulisan Arab — untuk Kartu Darurat)</label>
          <input id="hf-arab" class="input" lang="ar" dir="rtl" value="${escapeHTML(h.arabicName)}" placeholder="فندق بولمان زمزم مكة" />
        </div>
        <div class="field">
          <label for="hf-addr">Alamat / Area / Patokan Pintu</label>
          <input id="hf-addr" class="input" value="${escapeHTML(h.address)}" placeholder="Misal: Abraj Al Bait, depan King Abdul Aziz Gate" />
        </div>
        <div class="field">
          <label for="hf-room">Nomor Kamar (Opsional)</label>
          <input id="hf-room" class="input" value="${escapeHTML(h.room || '')}" placeholder="Misal: 1408" />
        </div>
        <button type="submit" class="btn btn-primary btn-block">Simpan Data Hotel</button>
      </form>
    `,
    onMount(body, close) {
      body.querySelector('#hotel-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = body.querySelector('#hf-name').value.trim();
        const arabicName = body.querySelector('#hf-arab').value.trim() || name;
        const address = body.querySelector('#hf-addr').value.trim();
        const room = body.querySelector('#hf-room').value.trim();
        updateState((prev) => ({
          ...prev,
          hotels: {
            ...prev.hotels,
            [city]: { ...prev.hotels[city], name, arabicName, address, room },
          },
        }));
        showToast(`${label} diperbarui (otomatis tampil di Kartu Darurat)`);
        close();
        rerender();
      });
    },
  });
}

function openContactForm(existing, rerender) {
  openSheet({
    title: existing ? 'Edit Kontak' : 'Tambah Kontak Penting',
    bodyHTML: `
      <form id="contact-form">
        <div class="field">
          <label for="cf-role">Peran / Keterangan</label>
          <input id="cf-role" class="input" required value="${escapeHTML(existing?.role || '')}" placeholder="Misal: Muthawif, Tour Leader, Teman Sekamar" />
        </div>
        <div class="field">
          <label for="cf-name">Nama</label>
          <input id="cf-name" class="input" required value="${escapeHTML(existing?.name || '')}" placeholder="Misal: Ust. Ahmad" />
        </div>
        <div class="field">
          <label for="cf-phone">Nomor Telepon (gunakan kode negara, misal +62 / +966)</label>
          <input id="cf-phone" class="input" type="tel" value="${escapeHTML(existing?.phone || '')}" placeholder="+6281234567890" />
        </div>
        <div class="field">
          <label for="cf-wa">Nomor WhatsApp (opsional, samakan jika sama)</label>
          <input id="cf-wa" class="input" type="tel" value="${escapeHTML(existing?.whatsapp || '')}" placeholder="+6281234567890" />
        </div>
        <div class="row">
          ${existing && existing.editable !== false ? `<button type="button" class="btn btn-danger" id="cf-del">Hapus</button>` : ''}
          <button type="submit" class="btn btn-primary" style="flex:1">Simpan Kontak</button>
        </div>
      </form>
    `,
    onMount(body, close) {
      body.querySelector('#cf-del')?.addEventListener('click', () => {
        updateState((prev) => ({
          ...prev,
          contacts: prev.contacts.filter((c) => c.id !== existing.id),
        }));
        showToast('Kontak dihapus');
        close();
        rerender();
      });

      body.querySelector('#contact-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const role = body.querySelector('#cf-role').value.trim();
        const name = body.querySelector('#cf-name').value.trim();
        const phone = body.querySelector('#cf-phone').value.trim();
        const whatsapp = body.querySelector('#cf-wa').value.trim();
        if (existing) {
          updateState((prev) => ({
            ...prev,
            contacts: prev.contacts.map((c) => (c.id === existing.id ? { ...c, role, name, phone, whatsapp } : c)),
          }));
        } else {
          updateState((prev) => ({
            ...prev,
            contacts: [{ id: uid('ct'), role, name, phone, whatsapp, editable: true }, ...prev.contacts],
          }));
        }
        showToast('Kontak disimpan');
        close();
        rerender();
      });
    },
  });
}

function openItineraryForm(existing, rerender) {
  openSheet({
    title: existing ? 'Edit Agenda' : 'Tambah Agenda Perjalanan',
    bodyHTML: `
      <form id="it-form">
        <div class="row">
          <div class="field" style="flex:1">
            <label for="if-day">Hari / Tanggal</label>
            <input id="if-day" class="input" required value="${escapeHTML(existing?.day || '')}" placeholder="Hari 1 / 12 Des" />
          </div>
          <div class="field" style="flex:1">
            <label for="if-time">Jam</label>
            <input id="if-time" class="input" value="${escapeHTML(existing?.time || '')}" placeholder="08:00" />
          </div>
        </div>
        <div class="field">
          <label for="if-title">Kegiatan</label>
          <input id="if-title" class="input" required value="${escapeHTML(existing?.title || '')}" placeholder="Misal: Ziarah Raudhah" />
        </div>
        <div class="field">
          <label for="if-loc">Lokasi</label>
          <input id="if-loc" class="input" value="${escapeHTML(existing?.location || '')}" placeholder="Misal: Masjid Nabawi Gate 37" />
        </div>
        <div class="field">
          <label for="if-note">Catatan</label>
          <textarea id="if-note" class="textarea" placeholder="Catatan perlengkapan / titik kumpul...">${escapeHTML(existing?.note || '')}</textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block">Simpan Agenda</button>
      </form>
    `,
    onMount(body, close) {
      body.querySelector('#it-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const payload = {
          day: body.querySelector('#if-day').value.trim(),
          time: body.querySelector('#if-time').value.trim(),
          title: body.querySelector('#if-title').value.trim(),
          location: body.querySelector('#if-loc').value.trim(),
          note: body.querySelector('#if-note').value.trim(),
        };
        if (existing) {
          updateState((prev) => ({
            ...prev,
            itinerary: prev.itinerary.map((i) => (i.id === existing.id ? { ...i, ...payload } : i)),
          }));
        } else {
          updateState((prev) => ({
            ...prev,
            itinerary: [...prev.itinerary, { id: uid('it'), ...payload, done: false }],
          }));
        }
        showToast('Agenda tersimpan');
        close();
        rerender();
      });
    },
  });
}

/* ===========================
   2. CHECKLIST KOPER & PERSIAPAN
   =========================== */

function renderChecklist(body, rerender) {
  const s = getState();
  const gender = s.gender === 'wanita' ? 'wanita' : 'pria';
  const items = s.checklist.filter((i) => !i.gender || i.gender === 'all' || i.gender === gender);
  const done = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  const groupsToShow =
    checklistFilter === 'all'
      ? CHECKLIST_GROUPS
      : CHECKLIST_GROUPS.filter((g) => g.id === checklistFilter);

  body.innerHTML = `
    <section class="card mt-10">
      <div class="row-between">
        <div>
          <h2 class="section-title">Checklist Persiapan (${gender === 'wanita' ? 'Wanita' : 'Pria'})</h2>
          <div class="small-muted">${done} dari ${items.length} item sudah siap</div>
        </div>
        <span class="badge badge-success">${pct}%</span>
      </div>
      <div class="progress-track mt-10" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progres checklist persiapan">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="row mt-14">
        <button type="button" class="btn btn-primary btn-sm" id="btn-add-chk" style="flex:1">${ICONS.plus} Tambah Barang</button>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-reset-chk" ${done === 0 ? 'disabled' : ''}>Ulang Centang</button>
      </div>
    </section>

    <div class="chip-row mt-10" role="group" aria-label="Filter kelompok barang">
      <button type="button" class="chip ${checklistFilter === 'all' ? 'active' : ''}" data-cflt="all" aria-pressed="${checklistFilter === 'all' ? 'true' : 'false'}">Semua</button>
      ${CHECKLIST_GROUPS.map(
        (g) => `<button type="button" class="chip ${checklistFilter === g.id ? 'active' : ''}" data-cflt="${g.id}" aria-pressed="${checklistFilter === g.id ? 'true' : 'false'}">${escapeHTML(g.title.split(' (')[0])}</button>`
      ).join('')}
    </div>

    ${groupsToShow
      .map((g) => {
        const gItems = items.filter((i) => i.group === g.id);
        const gDone = gItems.filter((i) => i.done).length;
        return `
          <section class="mt-14">
            <div class="section-head">
              <h3 class="section-title">${escapeHTML(g.title)}</h3>
              <span class="small-muted">${gDone}/${gItems.length}</span>
            </div>
            <div class="list-stack">
              ${gItems
                .map(
                  (item) => `
                <div class="check-item ${item.done ? 'done' : ''}">
                  <button type="button" class="check-box-btn" data-ctog="${item.id}" role="checkbox" aria-checked="${item.done ? 'true' : 'false'}" aria-label="Centang ${escapeHTML(item.text)}">
                    <span class="check-box" aria-hidden="true">${item.done ? ICONS.check : ''}</span>
                  </button>
                  <div class="check-body" data-ctog="${item.id}" style="cursor:pointer;">
                    <div class="check-text">${escapeHTML(item.text)}</div>
                  </div>
                  ${item.custom ? `<button type="button" class="mini-icon-btn danger" data-cdel="${item.id}" aria-label="Hapus ${escapeHTML(item.text)}">${ICONS.trash}</button>` : ''}
                </div>
              `
                )
                .join('')}
            </div>
          </section>
        `;
      })
      .join('')}
  `;

  body.querySelectorAll('[data-cflt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      checklistFilter = btn.dataset.cflt;
      rerender();
    });
  });

  body.querySelectorAll('[data-ctog]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.dataset.ctog;
      updateState((prev) => ({
        ...prev,
        checklist: prev.checklist.map((i) => (i.id === id ? { ...i, done: !i.done } : i)),
      }));
      rerender();
    });
  });

  body.querySelectorAll('[data-cdel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.cdel;
      updateState((prev) => ({
        ...prev,
        checklist: prev.checklist.filter((i) => i.id !== id),
      }));
      rerender();
    });
  });

  body.querySelector('#btn-reset-chk')?.addEventListener('click', () => {
    if (done === 0) return;
    confirmSheet({
      title: 'Ulang Semua Centang?',
      messageHTML: `Saat ini ada <strong>${done} item</strong> yang sudah dicentang. Yakin ingin mengosongkan semua centang checklist?`,
      confirmLabel: 'Ya, Ulang Centang',
      onConfirm() {
        updateState((prev) => ({
          ...prev,
          checklist: prev.checklist.map((i) => ({ ...i, done: false })),
        }));
        showToast('Semua centang checklist diulang');
        rerender();
      },
    });
  });

  body.querySelector('#btn-add-chk')?.addEventListener('click', () => {
    openSheet({
      title: 'Tambah Item Checklist',
      bodyHTML: `
        <form id="chk-form">
          <div class="field">
            <label for="ch-group">Kelompok</label>
            <select id="ch-group" class="select">
              ${CHECKLIST_GROUPS.map((g) => `<option value="${g.id}">${escapeHTML(g.title)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="ch-text">Nama Barang / Persiapan</label>
            <input id="ch-text" class="input" required placeholder="Misal: Kacamata cadangan, obat maag" />
          </div>
          <button type="submit" class="btn btn-primary btn-block">Tambahkan</button>
        </form>
      `,
      onMount(sBody, close) {
        sBody.querySelector('#chk-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const group = sBody.querySelector('#ch-group').value;
          const text = sBody.querySelector('#ch-text').value.trim();
          if (!text) return;
          updateState((prev) => ({
            ...prev,
            checklist: [{ id: uid('chk'), group, gender: 'all', text, done: false, custom: true }, ...prev.checklist],
          }));
          showToast('Item ditambahkan');
          close();
          rerender();
        });
      },
    });
  });
}

/* ===========================
   3. MODE IHRAM & RUKUN UMROH
   =========================== */

function renderIhram(body, rerender, nav) {
  const s = getState();
  const gender = s.gender === 'wanita' ? 'wanita' : 'pria';
  const isWanita = gender === 'wanita';
  const pillars = getUmrohPillars(gender);
  const genderRules = isWanita ? IHRAM_RULES.wanita : IHRAM_RULES.pria;
  const allowedList = IHRAM_RULES.allowedByGender[gender];

  body.innerHTML = `
    <section class="card mt-10" style="${s.ihramActive ? 'border:2px solid var(--gold);background:var(--gold-soft);' : ''}">
      <div class="row-between">
        <div>
          <h2 class="section-title">Mode Sedang Berihram (${isWanita ? 'Wanita' : 'Pria'})</h2>
          <div class="muted">
            ${
              s.ihramActive
                ? `Aktif sejak ${formatTimeAgo(s.ihramStartedAt)}. Matikan setelah selesai Tahallul.`
                : 'Aktifkan tepat saat niat Umroh di Miqat agar selalu ingat larangan Ihram.'
            }
          </div>
        </div>
        <button type="button" class="badge badge-gold" id="ihram-switch-gender" aria-label="Ganti profil jemaah (saat ini ${isWanita ? 'Wanita' : 'Pria'})">${isWanita ? 'Wanita' : 'Pria'} ⇄</button>
      </div>
      <button type="button" class="btn ${s.ihramActive ? 'btn-gold' : 'btn-primary'} btn-block mt-14" id="btn-toggle-ihram" aria-pressed="${s.ihramActive ? 'true' : 'false'}">
        ${s.ihramActive ? 'Selesai Tahallul (Matikan Mode Ihram)' : 'Aktifkan Mode Ihram (Mulai dari Miqat)'}
      </button>
    </section>

    <section class="card mt-14">
      <div class="section-head">
        <h2 class="section-title">Urutan 4 Rukun Umroh (${isWanita ? 'Wanita' : 'Pria'})</h2>
        <span class="badge">Wajib Berurutan</span>
      </div>
      <div class="list-stack">
        ${pillars
          .map(
            (p) => `
          <div style="display:flex;gap:11px;align-items:flex-start;padding:10px;border-radius:12px;background:var(--bg-subtle);">
            <div aria-hidden="true" style="width:28px;height:28px;border-radius:50%;background:var(--primary);color:var(--primary-contrast);display:flex;align-items:center;justify-content:center;font-weight:800;flex-shrink:0;">${p.step}</div>
            <div>
              <div style="font-weight:800;font-size:14px;">${escapeHTML(p.title)}</div>
              <div class="muted" style="font-size:12.5px;margin-top:2px;">${escapeHTML(p.desc)}</div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    </section>

    <section class="card mt-14">
      <div class="section-head">
        <h2 class="section-title" style="color:var(--danger);">Larangan Khusus ${isWanita ? 'Jemaah Wanita' : 'Jemaah Pria'}</h2>
        <span class="badge badge-danger">Wajib Diingat</span>
      </div>
      <div class="list-stack">
        ${genderRules
          .map(
            (r) => `
          <div style="padding:10px 12px;border-radius:12px;background:var(--danger-soft);border-left:3px solid var(--danger);">
            <div style="font-weight:800;font-size:13.5px;">${escapeHTML(r.title)}</div>
            <div class="muted" style="font-size:12.5px;margin-top:2px;">${escapeHTML(r.desc)}</div>
          </div>
        `
          )
          .join('')}
      </div>

      <h3 class="section-title mt-14" style="margin-bottom:8px;">Larangan Ihram Umum (Semua Jemaah)</h3>
      <div class="list-stack">
        ${IHRAM_RULES.all
          .map(
            (r) => `
          <div style="padding:10px 12px;border-radius:12px;background:var(--bg-subtle);">
            <div style="font-weight:700;font-size:13.5px;">${escapeHTML(r.title)}</div>
            <div class="muted" style="font-size:12.5px;margin-top:2px;">${escapeHTML(r.desc)}</div>
          </div>
        `
          )
          .join('')}
      </div>
    </section>

    <section class="card mt-14">
      <div class="section-head">
        <h2 class="section-title" style="color:var(--success);">Yang Boleh Dilakukan (${isWanita ? 'Wanita' : 'Pria'})</h2>
      </div>
      <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:7px;font-size:13.5px;color:var(--text-secondary);">
        ${allowedList.map((a) => `<li>${escapeHTML(a)}</li>`).join('')}
      </ul>
    </section>
  `;

  body.querySelector('#ihram-switch-gender')?.addEventListener('click', () => nav.openGenderPicker());

  body.querySelector('#btn-toggle-ihram')?.addEventListener('click', () => {
    const next = !getState().ihramActive;
    updateState((prev) => ({
      ...prev,
      ihramActive: next,
      ihramStartedAt: next ? Date.now() : null,
    }));
    showToast(next ? 'Mode Ihram diaktifkan — jaga larangan hingga Tahallul' : 'Alhamdulillah Tahallul! Mode Ihram dimatikan.');
    rerender();
  });
}

/* ===========================
   4. KONVERTER KURS SAR ↔ IDR
   =========================== */

function renderKurs(body, rerender) {
  const s = getState();
  const rate = s.sarRate;
  const isWanita = s.gender === 'wanita';
  const presets = [5, 10, 20, 35, 50, 100, 200, 500];

  body.innerHTML = `
    <section class="card mt-10">
      <div class="section-head">
        <h2 class="section-title">Konverter Riyal Saudi ↔ Rupiah</h2>
        <span class="badge">100% Offline</span>
      </div>

      <div class="field">
        <label for="k-sar">Riyal Saudi (SAR)</label>
        <input id="k-sar" type="number" inputmode="decimal" class="input currency-big" value="50" min="0" />
      </div>

      <div class="field">
        <label for="k-idr">Rupiah (IDR)</label>
        <input id="k-idr" type="number" inputmode="numeric" class="input currency-big" value="${Math.round(50 * rate)}" min="0" />
      </div>

      <div style="text-align:center;font-size:14px;font-weight:700;color:var(--primary);" id="k-readable" aria-live="polite">
        50 SAR ≈ Rp ${formatIDR(50 * rate)}
      </div>

      <div class="preset-grid">
        ${presets.map((p) => `<button type="button" class="preset-btn" data-sar="${p}">${p} SAR</button>`).join('')}
      </div>
    </section>

    <section class="card mt-14">
      <div class="section-head">
        <h2 class="section-title">Atur Kurs Patokan</h2>
      </div>
      <p class="muted" style="margin-top:0;">Sesuaikan kurs dengan nilai tukar saat berangkat agar hitungan belanja oleh-oleh akurat tanpa internet.</p>
      <div class="row">
        <label for="k-rate" style="font-weight:700;white-space:nowrap;">1 SAR = Rp</label>
        <input id="k-rate" type="number" inputmode="numeric" class="input" value="${rate}" min="1000" step="50" style="flex:1;" />
        <button type="button" class="btn btn-primary btn-sm" id="btn-save-rate">Simpan</button>
      </div>
    </section>

    <section class="card mt-14">
      <div class="section-head">
        <h2 class="section-title">Referensi Harga Umum (Perkiraan)</h2>
      </div>
      <div class="list-stack" style="font-size:13.5px;">
        <div class="row-between"><span>Makan cepat (AlBaik / Nasi Bukhari)</span><strong>15 – 30 SAR</strong></div>
        <div class="row-between"><span>Air / Jus / Teh Karik</span><strong>2 – 10 SAR</strong></div>
        <div class="row-between"><span>Oleh-oleh (Tasbih / Parfum Non-Alkohol)</span><strong>5 – 25 SAR</strong></div>
        <div class="row-between"><span>Kurma Ajwa / Sukkari (per kg)</span><strong>35 – 90 SAR</strong></div>
        <div class="row-between"><span>${isWanita ? 'Abaya / Mukena / Jilbab Oleh-oleh' : 'Cukur Rambut Tahallul (Barbershop)'}</span><strong>${isWanita ? '40 – 150 SAR' : '10 – 25 SAR'}</strong></div>
      </div>
    </section>
  `;

  const sarEl = body.querySelector('#k-sar');
  const idrEl = body.querySelector('#k-idr');
  const readEl = body.querySelector('#k-readable');

  const syncFromSar = (val) => {
    const safeVal = Math.max(0, val);
    const r = getState().sarRate;
    const idr = Math.round(safeVal * r);
    idrEl.value = idr;
    readEl.textContent = `${safeVal} SAR ≈ Rp ${formatIDR(idr)}`;
  };

  sarEl?.addEventListener('input', () => {
    const val = Math.max(0, parseFloat(sarEl.value) || 0);
    syncFromSar(val);
  });

  idrEl?.addEventListener('input', () => {
    const r = getState().sarRate;
    const idr = Math.max(0, parseFloat(idrEl.value) || 0);
    const sar = r ? +(idr / r).toFixed(2) : 0;
    sarEl.value = sar;
    readEl.textContent = `${sar} SAR ≈ Rp ${formatIDR(idr)}`;
  });

  body.querySelectorAll('[data-sar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.sar);
      sarEl.value = val;
      syncFromSar(val);
    });
  });

  body.querySelector('#btn-save-rate')?.addEventListener('click', () => {
    const nextRate = Math.max(1000, Math.round(Number(body.querySelector('#k-rate').value) || 4300));
    updateState((prev) => ({ ...prev, sarRate: nextRate }));
    showToast(`Kurs disimpan: 1 SAR = Rp ${formatIDR(nextRate)}`);
    rerender();
  });
}
