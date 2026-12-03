/**
 * Sobat Rantau v2.1 — js/directory-tabs.js
 * Diselaraskan 100% dengan skema Store di js/data.js (judul, nama, harga, gaji_max, dll.)
 */

import { Store, escapeHtml } from './data.js';

function rp(val) {
  return 'Rp ' + (Number(val) || 0).toLocaleString('id-ID');
}

export function openEnhancedJobModal(jobId) {
  const job = Store.getJobs().find((j) => String(j.id) === String(jobId));
  if (!job) return;

  const modal = document.getElementById('job-modal');
  const titleEl = document.getElementById('job-modal-title');
  const compEl = document.getElementById('job-modal-company');
  const bodyEl = document.getElementById('job-modal-body');
  if (!modal || !bodyEl) return;

  const umk = Store.getSettings?.()?.umk || 3600000;
  const gajiMin = Number(job.gaji_min || job.gaji_max || 0);
  const gajiMax = Number(job.gaji_max || job.gaji_min || 0);
  const diffUmk = gajiMax - umk;
  const umkBadge = diffUmk >= 0
    ? `+${rp(diffUmk)} di atas UMK Samarinda`
    : `${rp(Math.abs(diffUmk))} di bawah UMK`;

  const gajiText = gajiMin && gajiMax && gajiMin !== gajiMax
    ? `${rp(gajiMin)} – ${rp(gajiMax)} / bln`
    : `${rp(gajiMax)} / bln`;

  const waNumber = job.kontak || job.whatsapp || '0812-5400-8899';
  const reqList = Array.isArray(job.syarat) ? job.syarat : ['Minimal SMA/SMK', 'Jujur & komunikatif'];

  titleEl.textContent = job.judul || 'Detail Lowongan';
  compEl.innerHTML = `${escapeHtml(job.perusahaan || job.sektor || '')} · ${escapeHtml(job.area || 'Samarinda')} <span class="status-badge" style="margin-left:6px;">✓ Terverifikasi</span>`;

  bodyEl.innerHTML = `
    <div class="job-salary-highlight-card">
      <div>
        <div style="font-size:0.75rem;color:var(--clr-text-sec);font-weight:700;">ESTIMASI GAJI BULANAN</div>
        <div style="font-size:1.3rem;font-weight:800;color:var(--clr-orange-dark);">${gajiText}</div>
      </div>
      <span class="job-umk-pill">${umkBadge}</span>
    </div>

    <div class="job-radar-pills">
      <span class="radar-pill">📍 Area: ${escapeHtml(job.area || 'Samarinda')}</span>
      <span class="radar-pill">💼 Sektor: ${escapeHtml(job.sektor || 'Umum')}</span>
      <span class="radar-pill">⏳ Batas: ${escapeHtml(job.batas_lamar || 'Segera')}</span>
    </div>

    <h4 style="margin-bottom:6px;">Deskripsi Pekerjaan</h4>
    <p style="font-size:0.88rem;color:var(--clr-text-sec);line-height:1.55;margin-bottom:14px;">
      ${escapeHtml(job.deskripsi || 'Melaksanakan operasional harian sesuai standar perusahaan di Samarinda.')}
    </p>

    <h4 style="margin-bottom:6px;">Persyaratan Pelamar</h4>
    <ul style="padding-left:18px;font-size:0.86rem;color:var(--clr-text-sec);margin-bottom:14px;">
      ${reqList.map((r) => `<li style="margin-bottom:4px;">${escapeHtml(r)}</li>`).join('')}
    </ul>

    <div class="job-apply-box">
      <div>
        <div style="font-size:0.74rem;font-weight:800;color:var(--clr-text-sec);">KONTAK HRD / CARA MELAMAR</div>
        <div style="font-size:0.92rem;font-weight:800;margin-top:2px;">WhatsApp: <span>${escapeHtml(waNumber)}</span></div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" onclick="navigator.clipboard?.writeText('${escapeHtml(waNumber)}');this.textContent='✓ Tersalin'">
        Salin Nomor
      </button>
    </div>

    <div class="job-modal-footer-clean">
      <button type="button" class="btn btn-primary" style="flex:1;" onclick="applyJobToRouteAndCalc('${escapeHtml(String(job.id))}')">
        🧮 Hitung Sisa Gaji &amp; Cek Rute Sekitar
      </button>
      <button type="button" class="btn btn-ghost btn-sm" title="Laporkan loker mencurigakan" onclick="openReportModal('${escapeHtml(String(job.id))}')">
        🚩 Lapor
      </button>
    </div>
  `;

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

export function switchDirectoryTab(tabName, focusItemId = null) {
  const dirSection = document.getElementById('directory-tab-view');
  const homeSections = document.querySelectorAll('#main-content > section:not(#directory-tab-view), #search-bar');
  if (!dirSection) return;

  if (tabName === 'beranda') {
    dirSection.hidden = true;
    homeSections.forEach((sec) => { sec.style.display = ''; });
    return;
  }

  homeSections.forEach((sec) => { sec.style.display = 'none'; });
  dirSection.hidden = false;

  document.querySelectorAll('[data-dir-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.dirTab === tabName);
  });

  renderDirectoryTabContent(tabName, focusItemId);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderDirectoryTabContent(tabName, focusItemId = null) {
  const headerBox = document.getElementById('dir-header-box');
  const focusBox = document.getElementById('dir-focus-detail');
  const gridBox = document.getElementById('dir-full-grid');
  if (!headerBox || !gridBox || !focusBox) return;

  focusBox.hidden = true;
  focusBox.innerHTML = '';

  if (tabName === 'loker') {
    const jobs = Store.getActiveJobs();
    headerBox.innerHTML = `
      <div>
        <span class="section-label">Direktori Penuh · Lowongan Kerja</span>
        <h2 class="section-title">Semua Loker Terverifikasi di Samarinda (${jobs.length})</h2>
        <p class="section-desc">Bandingkan gaji terhadap UMK dan cek estimasi biaya hidup tiap lowongan.</p>
      </div>
    `;

    gridBox.innerHTML = jobs.map((job) => `
      <article class="fraud-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
        <div>
          <span class="status-badge">${escapeHtml(job.sektor || 'Umum')} · ${escapeHtml(job.area || 'Samarinda')}</span>
          <h3 style="margin:8px 0 4px;">${escapeHtml(job.judul)}</h3>
          <div style="font-size:0.84rem;color:var(--clr-text-sec);">${escapeHtml(job.perusahaan || '')}</div>
          <div style="font-size:1.1rem;font-weight:800;color:var(--clr-orange-dark);margin-top:8px;">${rp(job.gaji_max || job.gaji_min)} / bln</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm btn-block" onclick="openEnhancedJobModal('${escapeHtml(String(job.id))}')">
          Lihat Detail &amp; Simulasi Gaji
        </button>
      </article>
    `).join('');
  }

  if (tabName === 'kos') {
    const housings = Store.getActiveHousings();
    headerBox.innerHTML = `
      <div>
        <span class="section-label">Direktori Penuh · Hunian Perantau</span>
        <h2 class="section-title">Kos &amp; Kontrakan di Samarinda (${housings.length})</h2>
        <p class="section-desc">Pilih kos untuk melihat rincian fasilitas lengkap atau masukkan langsung ke kalkulator bulanan.</p>
      </div>
    `;

    if (focusItemId) {
      const selected = housings.find((h) => String(h.id) === String(focusItemId));
      if (selected) {
        const facs = Array.isArray(selected.fasilitas) ? selected.fasilitas : ['Kasur', 'WiFi', 'Listrik'];
        focusBox.hidden = false;
        focusBox.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:14px;">
            <div>
              <span class="status-badge">Tipe: ${escapeHtml((selected.tipe || 'Campur').toUpperCase())} · ${escapeHtml(selected.area)}</span>
              <h3 style="font-size:1.35rem;margin:8px 0 4px;">${escapeHtml(selected.nama)}</h3>
              <p style="font-size:0.88rem;color:var(--clr-text-sec);">${escapeHtml(selected.alamat || selected.area)}</p>
              <div style="font-size:1.25rem;font-weight:800;color:var(--clr-orange-dark);margin:10px 0;">${rp(selected.harga)} / bulan</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
                ${facs.map((f) => `<span class="radar-pill">✓ ${escapeHtml(f)}</span>`).join('')}
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;min-width:210px;">
              <button type="button" class="btn btn-primary" onclick="useHousingInCalc('${escapeHtml(String(selected.id))}')">
                🧮 Pakai Harga di Kalkulator
              </button>
              <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('dir-focus-detail').hidden=true">
                Tutup Detail
              </button>
            </div>
          </div>
        `;
      }
    }

    gridBox.innerHTML = housings.map((h) => `
      <article class="fraud-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
        <div>
          <span class="status-badge">${escapeHtml((h.tipe || 'Campur').toUpperCase())} · ${escapeHtml(h.area)}</span>
          <h3 style="margin:8px 0 4px;">${escapeHtml(h.nama)}</h3>
          <div style="font-size:0.84rem;color:var(--clr-text-sec);">${escapeHtml(h.alamat || '')}</div>
          <div style="font-size:1.1rem;font-weight:800;color:var(--clr-orange-dark);margin-top:8px;">${rp(h.harga)} / bln</div>
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" style="flex:1;" onclick="switchDirectoryTab('kos', '${escapeHtml(String(h.id))}')">
            Detail Fasilitas
          </button>
          <button type="button" class="btn btn-primary btn-sm" onclick="useHousingInCalc('${escapeHtml(String(h.id))}')">
            + Kalkulator
          </button>
        </div>
      </article>
    `).join('');
  }

  if (tabName === 'warung') {
    const eateries = Store.getActiveEateries();
    headerBox.innerHTML = `
      <div>
        <span class="section-label">Direktori Penuh · Kuliner Hemat</span>
        <h2 class="section-title">Warung Makan Murah Samarinda (${eateries.length})</h2>
        <p class="section-desc">Klik warung untuk membuka panel pesanan &amp; hitung otomatis total harga makanan/minumanmu.</p>
      </div>
    `;

    gridBox.innerHTML = eateries.map((e) => `
      <article class="fraud-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
        <div>
          <span class="status-badge">⭐ ${escapeHtml(String(e.rating || '4.6'))} · ${escapeHtml(e.area)}</span>
          <h3 style="margin:8px 0 4px;">${escapeHtml(e.nama)}</h3>
          <div style="font-size:0.84rem;color:var(--clr-text-sec);">${escapeHtml(e.alamat || '')}</div>
          <div style="font-size:1.05rem;font-weight:800;color:var(--clr-orange-dark);margin-top:8px;">Rata-rata ${rp(e.harga_rata || e.harga || 15000)} / porsi</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm btn-block" onclick="openSmartEateryPanel('${escapeHtml(String(e.id))}')">
          🍛 Pilih Menu &amp; Hitung Otomatis
        </button>
      </article>
    `).join('');
  }
}

let currentEateryCart = {};

export function openSmartEateryPanel(eateryId) {
  const eatery = Store.getEateries().find((e) => String(e.id) === String(eateryId));
  if (!eatery) return;

  const panel = document.getElementById('eatery-panel');
  const backdrop = document.getElementById('eatery-panel-backdrop');
  const titleEl = document.getElementById('eatery-panel-title');
  const metaEl = document.getElementById('eatery-panel-meta');
  const bodyEl = document.getElementById('eatery-panel-body');
  if (!panel || !bodyEl) return;

  const rawMenus = typeof Store.getMenusByEatery === 'function'
    ? Store.getMenusByEatery(eatery.id)
    : (Array.isArray(eatery.menu) ? eatery.menu : []);

  const menus = rawMenus.length > 0
    ? rawMenus.map((m) => ({ nama: m.nama || m.name, harga: Number(m.harga || m.price || 0) }))
    : [
        { nama: 'Nasi Ayam Geprek + Lalapan', harga: 15000 },
        { nama: 'Nasi Campur Sayur + Telur', harga: 12000 },
        { nama: 'Es Teh Manis / Teh Hangat', harga: 4000 }
      ];

  currentEateryCart = {};
  menus.forEach((_, idx) => { currentEateryCart[idx] = 0; });

  titleEl.textContent = eatery.nama;
  metaEl.textContent = `${eatery.area} · ${eatery.alamat || ''}`;

  bodyEl.innerHTML = `
    <p style="font-size:0.84rem;color:var(--clr-text-sec);margin-bottom:12px;">
      Atur jumlah porsi makanan atau minuman yang ingin dibeli. Total harga langsung dihitung otomatis di bawah tanpa perlu pindah tab.
    </p>

    <div id="eatery-menu-list">
      ${menus.map((m, idx) => `
        <div class="eatery-menu-item-row">
          <div>
            <strong style="display:block;font-size:0.9rem;">${escapeHtml(m.nama)}</strong>
            <span style="font-size:0.82rem;color:var(--clr-orange-dark);font-weight:700;">${rp(m.harga)}</span>
          </div>
          <div class="qty-stepper">
            <button type="button" class="qty-btn" onclick="updateEateryQty(${idx}, -1)">−</button>
            <strong id="eatery-qty-${idx}" style="min-width:20px;text-align:center;">0</strong>
            <button type="button" class="qty-btn" onclick="updateEateryQty(${idx}, 1)">+</button>
          </div>
        </div>
      `).join('')}
    </div>

    <div class="eatery-live-total-bar">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span style="font-size:0.82rem;font-weight:700;">Total Sekali Pesan (<span id="eatery-total-items">0</span> item)</span>
        <strong id="eatery-once-total" style="font-size:1.15rem;color:var(--clr-orange-dark);">Rp 0</strong>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;color:var(--clr-text-sec);margin-bottom:12px;">
        <span>Estimasi 2x makan/hari (30 hari):</span>
        <strong id="eatery-monthly-est">Rp 0 / bln</strong>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="btn-sync-eatery-calc" disabled onclick="applyMealPackageToCalc(window._lastEateryOnceTotal * 2, '${escapeHtml(eatery.nama)}')">
        Terapkan Otomatis ke Anggaran Makan
      </button>
    </div>
  `;

  window._activeEateryMenus = menus;
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  backdrop?.classList.add('open');
}

window.updateEateryQty = function (idx, delta) {
  const next = Math.max(0, (currentEateryCart[idx] || 0) + delta);
  currentEateryCart[idx] = next;

  const qtyEl = document.getElementById(`eatery-qty-${idx}`);
  if (qtyEl) qtyEl.textContent = String(next);

  const menus = window._activeEateryMenus || [];
  let totalItems = 0;
  let totalPrice = 0;

  menus.forEach((m, i) => {
    const q = currentEateryCart[i] || 0;
    totalItems += q;
    totalPrice += q * Number(m.harga || 0);
  });

  document.getElementById('eatery-total-items').textContent = String(totalItems);
  document.getElementById('eatery-once-total').textContent = rp(totalPrice);
  document.getElementById('eatery-monthly-est').textContent = `${rp(totalPrice * 2 * 30)} / bln`;

  const syncBtn = document.getElementById('btn-sync-eatery-calc');
  if (syncBtn) syncBtn.disabled = totalPrice === 0;
  window._lastEateryOnceTotal = totalPrice;
};

export function initDirectoryTabs() {
  window.switchDirectoryTab = switchDirectoryTab;
  window.openEnhancedJobModal = openEnhancedJobModal;
  window.openSmartEateryPanel = openSmartEateryPanel;
}