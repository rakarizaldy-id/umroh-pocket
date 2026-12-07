import { getState, updateState } from '../store.js';
import { feedbackTap, feedbackUndo, feedbackComplete } from '../haptics.js';
import { ICONS, escapeHTML, openSheet, showToast } from '../ui.js';

let lastTapAt = 0;
let wakeLockSentinel = null;
let wakeLockWanted = false;

async function toggleWakeLock(btn) {
  if (!('wakeLock' in navigator)) {
    showToast('Layar tetap nyala didukung iOS 16.4+ Safari');
    return;
  }
  if (wakeLockSentinel) {
    try {
      await wakeLockSentinel.release();
    } catch {}
    wakeLockSentinel = null;
    wakeLockWanted = false;
    btn?.classList.remove('on');
    showToast('Layar kembali normal (auto-sleep)');
    return;
  }
  try {
    wakeLockSentinel = await navigator.wakeLock.request('screen');
    wakeLockWanted = true;
    btn?.classList.add('on');
    showToast('Layar tetap menyala selama ibadah');
    wakeLockSentinel.addEventListener('release', () => {
      wakeLockSentinel = null;
      btn?.classList.remove('on');
    });
  } catch {
    showToast('Tidak dapat mengaktifkan Layar Nyala');
  }
}

document.addEventListener('visibilitychange', async () => {
  if (wakeLockWanted && document.visibilityState === 'visible' && 'wakeLock' in navigator && !wakeLockSentinel) {
    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
    } catch {}
  }
});

function buildRingSegments(count) {
  const cx = 100;
  const cy = 100;
  const r = 82;
  const circ = 2 * Math.PI * r;
  const segLen = circ / 7;
  const gap = 11;
  const dash = segLen - gap;
  const isComplete = count >= 7;

  return Array.from({ length: 7 }, (_, i) => {
    const offset = -(i * segLen + gap / 2);
    const cls = i < count ? (isComplete ? 'ring-seg final' : 'ring-seg done') : 'ring-seg';
    return `<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}" stroke-dasharray="${dash.toFixed(1)} ${(circ - dash).toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" />`;
  }).join('');
}

function getStatusInfo(mode, count, gender = 'pria') {
  const isWanita = gender === 'wanita';

  if (mode === 'tawaf') {
    if (count === 0) {
      return {
        pill: 'Mulai sejajar Hajar Aswad (Lampu Hijau)',
        padMain: 'Tap untuk Putaran ke-1',
        padSub: isWanita
          ? 'Berjalan tenang (tanpa lari kecil) • Ka\'bah di sisi kiri • Bismillāh Allāhu Akbar'
          : 'Sunnah Idhtiba\' (buka bahu kanan) & Raml di 3 putaran awal bila lapang',
        complete: false,
      };
    }
    if (count < 7) {
      const next = count + 1;
      let padSub = 'Tap saat melewati garis lurus Hajar Aswad';
      if (count === 6) {
        padSub = 'Putaran terakhir! Tap saat kembali sejajar Hajar Aswad';
      } else if (!isWanita && next <= 3) {
        padSub = 'Putaran 1–3: sunnah Raml (jalan cepat langkah pendek) bila jalan lapang';
      } else if (isWanita) {
        padSub = 'Berjalan tenang & jaga jarak aman • Ka\'bah di sebelah kiri';
      }
      return {
        pill: `Putaran ke-${count} selesai • Menuju Putaran ke-${next}`,
        padMain: `Catat Putaran ke-${next}`,
        padSub,
        complete: false,
      };
    }
    return {
      pill: 'Alhamdulillah, 7 Putaran Tawaf Selesai!',
      padMain: 'Tawaf Selesai (7 / 7)',
      padSub: isWanita
        ? 'Lanjut sholat sunnah 2 rakaat di area yang lapang & minum Air Zamzam'
        : 'Tutup kembali bahu kanan, lanjut sholat 2 rakaat Maqam Ibrahim & minum Zamzam',
      complete: true,
    };
  }

  // Sa'i
  if (count === 0) {
    return {
      pill: 'Mulai di Bukit Safa ➔ Menuju Marwah',
      padMain: 'Tiba di Marwah (Putaran 1)',
      padSub: 'Baca Innas-Safa di awal, lalu dzikir 3x menghadap Ka\'bah',
      complete: false,
    };
  }
  if (count < 7) {
    const next = count + 1;
    const toMarwah = next % 2 === 1;
    return {
      pill: toMarwah
        ? `Putaran ${next}: Bukit Safa ➔ Bukit Marwah`
        : `Putaran ${next}: Bukit Marwah ➔ Bukit Safa`,
      padMain: toMarwah ? `Tiba di Marwah (Putaran ${next})` : `Tiba di Safa (Putaran ${next})`,
      padSub: isWanita
        ? 'Tetap berjalan biasa dengan tenang di area 2 Lampu Hijau (wanita tidak berlari)'
        : 'Sunnah berlari kecil di antara 2 Lampu Hijau jika jalan lapang & aman',
      complete: false,
    };
  }
  return {
    pill: 'Alhamdulillah, 7 Kali Sa\'i Selesai di Marwah!',
    padMain: 'Sa\'i Selesai (7 / 7)',
    padSub: isWanita
      ? 'Lanjut Tahallul: potong ujung rambut ± 1 ruas jari di tempat tertutup — Umroh selesai!'
      : 'Lanjut Tahallul: cukur gundul (lebih utama) atau pendekkan merata — Umroh selesai!',
    complete: true,
  };
}

export function renderCounter(container, nav) {
  const s = getState();
  const gender = s.gender === 'wanita' ? 'wanita' : 'pria';
  const isWanita = gender === 'wanita';
  const mode = s.counter.mode;
  const count = mode === 'tawaf' ? s.counter.tawaf : s.counter.sai;
  const info = getStatusInfo(mode, count, gender);
  const pendingDoa = s.titipan.filter((t) => !t.done).length;

  const corePrayersHTML = mode === 'tawaf'
    ? `
      <div class="card">
        <div class="section-head">
          <h3 class="section-title">Doa Inti Tawaf (${isWanita ? 'Wanita' : 'Pria'})</h3>
          <div class="row">
            <button type="button" class="mini-icon-btn" id="cnt-font-dec" aria-label="Perkecil huruf Arab">A-</button>
            <button type="button" class="mini-icon-btn" id="cnt-font-inc" aria-label="Perbesar huruf Arab">A+</button>
          </div>
        </div>

        <div class="badge">Sejajar Hajar Aswad (Awal Tiap Putaran)</div>
        <div class="arabic">بِسْمِ اللَّهِ، اللَّهُ أَكْبَرُ</div>
        <div class="latin">Bismillāh, Allāhu Akbar.</div>

        <hr style="border:none;border-top:1px solid var(--border);margin:12px 0;" />

        <div class="badge badge-gold">Antara Rukun Yamani & Hajar Aswad</div>
        <div class="arabic">رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ</div>
        <div class="latin">Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ‘ażāban-nār.</div>
        <p class="meaning">Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari siksa neraka.</p>

        <div class="sunnah-note">
          <strong>Catatan Sunnah (${isWanita ? 'Wanita' : 'Pria'}):</strong> ${
            isWanita
              ? 'Wanita berjalan tenang di seluruh 7 putaran (tidak ada idhtiba\'/raml) dan cukup melambaikan tangan ke arah Hajar Aswad dari jauh. Tidak ada doa wajib khusus per putaran — bebas berdzikir & membaca Titipan Doa.'
              : 'Sunnah Idhtiba\' (buka bahu kanan) selama Tawaf & Raml (jalan cepat) di 3 putaran awal bila lapang; tutup kembali bahu kanan sebelum sholat 2 rakaat. Tidak ada doa wajib khusus per putaran — bebas berdzikir & membaca Titipan Doa.'
          }
        </div>
      </div>
    `
    : `
      <div class="card">
        <div class="section-head">
          <h3 class="section-title">Doa Inti Sa'i (${isWanita ? 'Wanita' : 'Pria'})</h3>
          <div class="row">
            <button type="button" class="mini-icon-btn" id="cnt-font-dec" aria-label="Perkecil huruf Arab">A-</button>
            <button type="button" class="mini-icon-btn" id="cnt-font-inc" aria-label="Perbesar huruf Arab">A+</button>
          </div>
        </div>

        <div class="badge">Di Atas Bukit Safa & Marwah (Baca 3x)</div>
        <div class="arabic">اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ. لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ. لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ</div>
        <div class="latin">Allāhu Akbar (3x). Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli syai’in qadīr. Lā ilāha illallāhu waḥdah, anjaza wa‘dah, wa naṣara ‘abdah, wa hazamal-aḥzāba waḥdah.</div>

        <hr style="border:none;border-top:1px solid var(--border);margin:12px 0;" />

        <div class="badge badge-gold">Di Antara 2 Lampu Hijau (${isWanita ? 'Tetap Berjalan Biasa' : 'Sunnah Lari Kecil'})</div>
        <div class="arabic">رَبِّ اغْفِرْ وَارْحَمْ إِنَّكَ أَنْتَ الْأَعَزُّ الْأَكْرَمُ</div>
        <div class="latin">Rabbigfir warḥam innaka antal-a‘azzul-akram.</div>

        <div class="sunnah-note">
          <strong>Ingat Arah:</strong> Ganjil (1, 3, 5, 7) = Safa ➔ Marwah. Genap (2, 4, 6) = Marwah ➔ Safa. ${
            isWanita
              ? 'Wanita tetap berjalan biasa di lampu hijau; selesai di Marwah lalu Tahallul (potong ± 1 ruas jari ujung rambut di tempat tertutup).'
              : 'Pria sunnah lari kecil di lampu hijau jika aman; selesai di Marwah lalu Tahallul (cukur gundul/pendek merata).'
          }
        </div>
      </div>
    `;

  container.innerHTML = `
    <div class="segmented" role="tablist">
      <button type="button" class="seg-btn ${mode === 'tawaf' ? 'active' : ''}" data-mode="tawaf">Tawaf (${s.counter.tawaf}/7)</button>
      <button type="button" class="seg-btn ${mode === 'sai' ? 'active' : ''}" data-mode="sai">Sa'i (${s.counter.sai}/7)</button>
    </div>

    <section class="card counter-stage">
      <div class="direction-pill ${info.complete ? 'complete' : ''}">${escapeHTML(info.pill)}</div>

      <div class="ring-wrap" aria-live="polite">
        <svg class="ring-svg" viewBox="0 0 200 200">${buildRingSegments(count)}</svg>
        <div class="ring-center">
          <div class="ring-number">${count}</div>
          <div class="ring-of">dari 7 putaran</div>
        </div>
      </div>

      <button type="button" class="counter-pad ${info.complete ? 'is-complete' : ''}" id="counter-tap-pad">
        <span class="counter-pad-main">${escapeHTML(info.padMain)}</span>
        <span class="counter-pad-sub">${escapeHTML(info.padSub)}</span>
      </button>

      <div class="counter-controls">
        <button type="button" class="btn btn-ghost btn-sm" id="counter-undo">-1 Kurangi</button>
        <button type="button" class="btn btn-soft btn-sm" id="counter-titipan">Titipan (${pendingDoa})</button>
        <button type="button" class="btn btn-ghost btn-sm" id="counter-reset">Reset</button>
      </div>

      <div class="counter-toggles">
        <button type="button" class="toggle-chip ${s.tapGuardEnabled ? 'on' : ''}" id="toggle-guard">
          Jeda Anti-Kepencet: ${s.tapGuardEnabled ? 'ON' : 'OFF'}
        </button>
        <button type="button" class="toggle-chip ${s.soundEnabled ? 'on' : ''}" id="toggle-sound">
          Suara: ${s.soundEnabled ? 'ON' : 'OFF'}
        </button>
        <button type="button" class="toggle-chip ${wakeLockSentinel ? 'on' : ''}" id="toggle-wakelock">
          Layar Nyala
        </button>
      </div>
    </section>

    ${corePrayersHTML}
  `;

  // Switch Tawaf / Sa'i
  container.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateState((prev) => ({
        ...prev,
        counter: { ...prev.counter, mode: btn.dataset.mode },
      }));
      nav.rerender();
    });
  });

  // Main Tap Pad
  const pad = container.querySelector('#counter-tap-pad');
  pad?.addEventListener('click', () => {
    const cur = getState();
    const m = cur.counter.mode;
    const val = m === 'tawaf' ? cur.counter.tawaf : cur.counter.sai;

    if (val >= 7) {
      if (m === 'tawaf') {
        updateState((prev) => ({ ...prev, counter: { ...prev.counter, mode: 'sai' } }));
        showToast('Beralih ke penghitung Sa\'i');
        nav.rerender();
      } else {
        showToast('Alhamdulillah! 7 kali Sa\'i selesai, lanjut Tahallul.');
      }
      return;
    }

    const now = Date.now();
    if (cur.tapGuardEnabled && now - lastTapAt < 1800) {
      showToast('Jeda anti-kepencet aktif (tunggu 2 detik)', 1400);
      return;
    }
    lastTapAt = now;

    const nextVal = val + 1;
    updateState((prev) => ({
      ...prev,
      counter: { ...prev.counter, [m]: nextVal },
    }));

    if (nextVal === 7) {
      feedbackComplete(cur.soundEnabled);
      showToast(m === 'tawaf' ? 'Alhamdulillah! 7 putaran Tawaf selesai!' : 'Alhamdulillah! 7 kali Sa\'i selesai di Marwah!', 3200);
    } else {
      feedbackTap(cur.soundEnabled);
    }

    nav.rerender();
    const newPad = container.querySelector('#counter-tap-pad');
    newPad?.classList.add('pulse');
  });

  // Undo
  container.querySelector('#counter-undo')?.addEventListener('click', () => {
    const cur = getState();
    const m = cur.counter.mode;
    const val = m === 'tawaf' ? cur.counter.tawaf : cur.counter.sai;
    if (val <= 0) return;
    lastTapAt = 0;
    feedbackUndo(cur.soundEnabled);
    updateState((prev) => ({
      ...prev,
      counter: { ...prev.counter, [m]: Math.max(0, val - 1) },
    }));
    nav.rerender();
  });

  // Reset
  container.querySelector('#counter-reset')?.addEventListener('click', () => {
    const cur = getState();
    const m = cur.counter.mode;
    const val = m === 'tawaf' ? cur.counter.tawaf : cur.counter.sai;
    if (val === 0) return;
    openSheet({
      title: `Reset Hitungan ${m === 'tawaf' ? 'Tawaf' : "Sa'i"}?`,
      bodyHTML: `
        <p class="muted" style="margin-top:0;">Hitungan saat ini adalah <strong>${val}/7</strong>. Yakin ingin mengulang dari 0?</p>
        <div class="row mt-14">
          <button type="button" class="btn btn-ghost" id="cancel-reset" style="flex:1">Batal</button>
          <button type="button" class="btn btn-danger" id="confirm-reset" style="flex:1">Ya, Reset ke 0</button>
        </div>
      `,
      onMount(body, close) {
        body.querySelector('#cancel-reset')?.addEventListener('click', close);
        body.querySelector('#confirm-reset')?.addEventListener('click', () => {
          lastTapAt = 0;
          updateState((prev) => ({
            ...prev,
            counter: { ...prev.counter, [m]: 0 },
          }));
          close();
          showToast('Hitungan direset ke 0');
          nav.rerender();
        });
      },
    });
  });

  // Inline Titipan Doa Drawer!
  container.querySelector('#counter-titipan')?.addEventListener('click', () => {
    openQuickTitipanSheet(nav);
  });

  // Toggles
  container.querySelector('#toggle-guard')?.addEventListener('click', () => {
    updateState((prev) => ({ ...prev, tapGuardEnabled: !prev.tapGuardEnabled }));
    nav.rerender();
  });

  container.querySelector('#toggle-sound')?.addEventListener('click', () => {
    const next = !getState().soundEnabled;
    updateState((prev) => ({ ...prev, soundEnabled: next }));
    if (next) feedbackTap(true);
    nav.rerender();
  });

  const wlBtn = container.querySelector('#toggle-wakelock');
  wlBtn?.addEventListener('click', () => toggleWakeLock(wlBtn));

  // Arabic Font Size
  container.querySelector('#cnt-font-dec')?.addEventListener('click', () => {
    const next = Math.max(0.85, Number((getState().arabicScale - 0.1).toFixed(2)));
    updateState((prev) => ({ ...prev, arabicScale: next }));
    document.documentElement.style.setProperty('--arabic-scale', String(next));
  });
  container.querySelector('#cnt-font-inc')?.addEventListener('click', () => {
    const next = Math.min(1.45, Number((getState().arabicScale + 0.1).toFixed(2)));
    updateState((prev) => ({ ...prev, arabicScale: next }));
    document.documentElement.style.setProperty('--arabic-scale', String(next));
  });
}

function openQuickTitipanSheet(nav) {
  const renderList = (body) => {
    const items = getState().titipan;
    if (!items.length) {
      body.innerHTML = `<p class="muted">Belum ada titipan doa. Tambahkan di tab Doa.</p>`;
      return;
    }
    body.innerHTML = `
      <p class="small-muted" style="margin-top:0;">Ketuk kotak untuk menandai doa yang sudah dibacakan saat ini:</p>
      <div class="list-stack">
        ${items
          .map(
            (item) => `
          <div class="check-item ${item.done ? 'done' : ''}" data-tid="${item.id}" role="checkbox" aria-checked="${item.done ? 'true' : 'false'}" tabindex="0" style="cursor:pointer;">
            <div class="check-box">${item.done ? ICONS.check : ''}</div>
            <div class="check-body">
              <div class="check-title">
                <span>${escapeHTML(item.sender)}</span>
                <span class="badge badge-gold">${escapeHTML(item.location)}</span>
              </div>
              <div class="check-text">${escapeHTML(item.text)}</div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
    body.querySelectorAll('[data-tid]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.tid;
        updateState((prev) => ({
          ...prev,
          titipan: prev.titipan.map((t) =>
            t.id === id ? { ...t, done: !t.done, doneAt: !t.done ? Date.now() : null } : t
          ),
        }));
        renderList(body);
        nav.rerender();
      });
    });
  };

  openSheet({
    title: 'Titipan Doa (Baca Saat Ibadah)',
    bodyHTML: '',
    onMount(body) {
      renderList(body);
    },
  });
}
