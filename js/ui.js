/**
 * Sobat Rantau v2.1 — js/ui.js
 * Rendering komponen UI, modal detail loker, panel menu warung, & tabel admin.
 */

import {
  Store,
  employers,
  fraudSigns,
  formatRp,
  escapeHtml,
  haversineKm,
  daysUntilDeadline
} from './data.js';
import { can } from './auth.js';
import { PHOTO_PATHS, renderSmartImg, getItemImageSrc, createFallbackDataUrl, compressImageFile } from './images.js';

let selectedMenuQuantities = {};
let activeEateryId = null;

export function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('toast-show'));
  setTimeout(() => {
    toast.classList.remove('toast-show');
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

function getEmployer(id) {
  return employers.find((e) => e.id === id) || { nama: id || 'Perusahaan Samarinda', logo: 'e1' };
}

function getNearestHousingSummary(job) {
  const housings = Store.getActiveHousings();
  if (!housings.length) return { dist: '-', sisa: 0 };
  let nearest = housings[0];
  let minD = haversineKm(job.lat, job.lng, nearest.lat, nearest.lng);
  housings.forEach((h) => {
    const d = haversineKm(job.lat, job.lng, h.lat, h.lng);
    if (d < minD) {
      minD = d;
      nearest = h;
    }
  });
  const avgSalary = Math.round((job.gaji_min + job.gaji_max) / 2);
  const estSisa = avgSalary - nearest.harga - 1350000 - 300000;
  return { dist: `${minD.toFixed(1)} km`, sisa: estSisa };
}

/* ─── Render Daftar Loker ────────────────────────────────────── */
export function renderJobs(jobs, selectedJobId = null) {
  const grid = document.getElementById('jobs-grid');
  const countLabel = document.getElementById('job-count-label');
  if (!grid) return;

  if (countLabel) {
    countLabel.textContent = `Menampilkan ${jobs.length} lowongan aktif`;
  }

  if (!jobs.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <img src="${createFallbackDataUrl('BELUM ADA LOKER', '4:3')}" alt="Belum ada lowongan cocok" width="120" height="90" />
        <h3>Belum ada loker yang cocok</h3>
        <p>Coba ubah kata kunci atau filter sektor dan area Samarinda.</p>
      </div>
    `;
    return;
  }

  const savedIds = Store.getSavedJobs();

  grid.innerHTML = jobs.map((job) => {
    const emp = getEmployer(job.employer_id);
    const sisaHari = daysUntilDeadline(job.batas_lamaran);
    const isSaved = savedIds.includes(job.id);
    const preview = getNearestHousingSummary(job);
    const bannerSrc = getItemImageSrc(job, 'loker');
    const bannerFallback = createFallbackDataUrl('LOKER SAMARINDA', '16:9');

    return `
      <article class="job-card ${selectedJobId === job.id ? 'selected' : ''}" role="listitem" onclick="openJobDetail('${escapeHtml(job.id)}')">
        <div class="job-card-banner">
          <img src="${escapeHtml(bannerSrc)}" alt="${escapeHtml(job.judul)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${bannerFallback}';" />
        </div>
        <div class="job-card-header">
          ${renderSmartImg(emp.logo, escapeHtml(emp.nama), { width: 44, height: 44, className: 'job-logo', fallbackLabel: emp.nama.slice(0, 4) })}
          <div style="flex:1;min-width:0;">
            <h3 class="job-title">${escapeHtml(job.judul)}</h3>
            <div class="job-company">${escapeHtml(emp.nama)}</div>
          </div>
          ${job.terverifikasi ? '<span class="badge-verified">Terverifikasi</span>' : ''}
        </div>

        <div class="job-salary">${formatRp(job.gaji_min)} – ${formatRp(job.gaji_max)}</div>

        <div class="job-tags">
          <span class="tag">${escapeHtml(job.sektor)}</span>
          <span class="tag">${escapeHtml(job.jenis)}</span>
          <span class="tag tag-orange">${escapeHtml(job.area)}</span>
        </div>

        <div class="job-route-preview">
          <span>Kos terdekat: <strong>${preview.dist}</strong></span>
          <span>Est. sisa: <strong>${formatRp(Math.max(0, preview.sisa))}</strong></span>
        </div>

        <div class="job-facilities">
          ${(job.fasilitas || []).slice(0, 3).map((f) => `<span class="facility-dot">• ${escapeHtml(f)}</span>`).join('')}
        </div>

        <div class="job-footer">
          <span class="job-deadline ${sisaHari <= 5 ? 'urgent' : ''}">
            Sisa ${Math.max(0, sisaHari)} hari
          </span>
          <div class="job-footer-actions">
            <button
              type="button"
              class="btn-save-job ${isSaved ? 'saved' : ''}"
              aria-label="Simpan lowongan"
              title="${isSaved ? 'Tersimpan' : 'Simpan lowongan'}"
              onclick="event.stopPropagation(); toggleSaveJob('${escapeHtml(job.id)}')"
            >
              ${isSaved ? '★' : '☆'}
            </button>
            <button
              type="button"
              class="btn-detail-loker"
              onclick="event.stopPropagation(); switchDirectoryTab('loker', '${escapeHtml(job.id)}')"
            >
              Detail &amp; Lamar <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

/* ─── Modal Detail Loker ─────────────────────────────────────── */
export function renderJobModal(job) {
  const modal = document.getElementById('job-modal');
  const title = document.getElementById('job-modal-title');
  const company = document.getElementById('job-modal-company');
  const body = document.getElementById('job-modal-body');
  if (!modal || !job) return;

  const emp = getEmployer(job.employer_id);
  const waMsg = encodeURIComponent(`Halo ${emp.nama}, saya melihat lowongan "${job.judul}" di Sobat Rantau dan ingin melamar.`);
  const waUrl = `https://wa.me/${job.wa}?text=${waMsg}`;

  title.textContent = job.judul;
  company.textContent = `${emp.nama} · ${job.area}`;

  body.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
      <span class="tag">${escapeHtml(job.sektor)}</span>
      <span class="tag">${escapeHtml(job.jenis)}</span>
      <span class="tag tag-orange">Batas: ${escapeHtml(job.batas_lamaran)}</span>
    </div>

    <div class="job-salary" style="font-size:1.15rem;">${formatRp(job.gaji_min)} – ${formatRp(job.gaji_max)} / bulan</div>

    <h4 style="font-size:0.9rem;margin:14px 0 6px;">Deskripsi Pekerjaan</h4>
    <p style="font-size:0.88rem;color:var(--clr-text-sec);">${escapeHtml(job.deskripsi)}</p>

    <h4 style="font-size:0.9rem;margin:14px 0 6px;">Persyaratan</h4>
    <ul style="padding-left:18px;list-style:disc;font-size:0.86rem;color:var(--clr-text-sec);">
      ${(job.syarat || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
    </ul>

    <h4 style="font-size:0.9rem;margin:14px 0 6px;">Fasilitas &amp; Tunjangan</h4>
    <div class="job-tags">
      ${(job.fasilitas || []).map((f) => `<span class="tag">${escapeHtml(f)}</span>`).join('')}
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:22px;padding-top:16px;border-top:1px solid var(--clr-border);">
      <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="flex:1;">
        Lamar via WhatsApp
      </a>
      <button type="button" class="btn btn-secondary" onclick="applyJobToRouteAndCalc('${job.id}')">
        Lihat Rute &amp; Hitung Gaji
      </button>
      <button type="button" class="btn btn-outline" onclick="openReportModal('${job.id}')">
        Laporkan
      </button>
    </div>
  `;

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

/* ─── Render Daftar Kos ──────────────────────────────────────── */
export function renderHousings(housings) {
  const grid = document.getElementById('housing-grid');
  if (!grid) return;

  if (!housings.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <img src="${createFallbackDataUrl('TIDAK ADA KOS', '4:3')}" alt="Tidak ada kos cocok" width="120" height="90" />
        <h3>Tidak ada kos sesuai filter</h3>
        <p>Longgarkan batas harga atau pilih area Samarinda lainnya.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = housings.map((h) => {
    const sisa = Store.getSisaKamar(h);
    const imgSrc = getItemImageSrc(h, 'kos');
    const fallback = createFallbackDataUrl('FOTO KOS', '4:3');
    const facs = Array.isArray(h.fasilitas) && h.fasilitas.length ? h.fasilitas.slice(0, 3) : ['WiFi', 'Kasur & Lemari'];

    return `
      <article class="housing-card" role="listitem">
        <div class="housing-img-wrap">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(h.nama)}" width="400" height="300" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallback}';" />
          <span class="housing-type-badge">${escapeHtml((h.tipe || 'Campur').toUpperCase())}</span>
          <span class="housing-sisa-badge">${sisa > 0 ? `🚪 Sisa ${sisa} kamar kosong` : '❌ Kamar Penuh'}</span>
        </div>
        <div class="housing-body">
          <div class="housing-footer" style="margin-top:0;margin-bottom:4px;">
            <span>📍 ${escapeHtml(h.area || 'Samarinda')}</span>
            <span style="font-weight:800;color:var(--clr-orange-dark);">★ ${escapeHtml(String(h.rating || '4.6'))}</span>
          </div>
          <h3 class="housing-name">${escapeHtml(h.nama)}</h3>
          <div class="housing-price">${formatRp(h.harga)} <span>/ bulan</span></div>
          <div class="housing-facilities">
            ${facs.map((f) => `<span class="housing-fac-tag">✓ ${escapeHtml(f)}</span>`).join('')}
          </div>
          <div style="display:flex;gap:8px;margin-top:auto;">
            <button type="button" class="btn btn-primary btn-sm btn-block" onclick="switchDirectoryTab('kos', '${escapeHtml(String(h.id))}')">
              🏠 Detail &amp; Booking Kamar (${sisa > 0 ? 'Sisa ' + sisa : 'Penuh'})
            </button>
          </div>
          ${can('edit', h) || can('archive', h) ? `
            <div style="display:flex;gap:6px;margin-top:8px;">
              ${can('edit', h) ? `<button type="button" class="btn btn-ghost btn-sm" onclick="editItem('housing','${escapeHtml(h.id)}')">Edit</button>` : ''}
              ${can('archive', h) ? `<button type="button" class="btn btn-ghost btn-sm" onclick="archiveItem('housing','${escapeHtml(h.id)}')">Arsipkan</button>` : ''}
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }).join('');
}

/* ─── Render Daftar Warung ───────────────────────────────────── */
export function renderEateries(eateries) {
  const grid = document.getElementById('eatery-grid');
  if (!grid) return;

  if (!eateries.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <img src="${createFallbackDataUrl('BELUM ADA WARUNG', '4:3')}" alt="Belum ada warung" width="120" height="90" />
        <h3>Belum ada warung terdaftar</h3>
      </div>
    `;
    return;
  }

  grid.innerHTML = eateries.map((e) => {
    const menus = Store.getMenuByEatery(e.id);
    const prices = menus.map((m) => m.harga);
    const minP = prices.length ? Math.min(...prices) : 12000;
    const maxP = prices.length ? Math.max(...prices) : 18000;
    const imgSrc = getItemImageSrc(e, 'warung');
    const fallback = createFallbackDataUrl('FOTO WARUNG', '4:3');

    return `
      <article class="housing-card" role="listitem" style="cursor:pointer;" onclick="openEateryPanel('${escapeHtml(e.id)}')">
        <div class="housing-img-wrap">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(e.nama)}" width="400" height="300" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallback}';" />
          <span class="housing-type-badge">${menus.length} Menu</span>
        </div>
        <div class="housing-body">
          <h3 class="housing-name">${escapeHtml(e.nama)}</h3>
          <div class="housing-price">${formatRp(minP)} – ${formatRp(maxP)} <span>/ porsi</span></div>
          <div class="housing-footer">
            <span>${escapeHtml(e.area)} · ${escapeHtml(e.jam_buka)}</span>
            <span>★ ${escapeHtml(String(e.rating || '4.6'))}</span>
          </div>
          <div style="display:flex;gap:8px;margin-top:12px;" onclick="event.stopPropagation()">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="openEateryPanel('${escapeHtml(e.id)}')">
              Lihat Menu &amp; Paket
            </button>
            ${can('edit', e) ? `<button type="button" class="btn btn-ghost btn-sm" onclick="editItem('eatery','${escapeHtml(e.id)}')">Edit</button>` : ''}
            ${can('archive', e) ? `<button type="button" class="btn btn-ghost btn-sm" onclick="archiveItem('eatery','${escapeHtml(e.id)}')">Arsip</button>` : ''}
          </div>
        </div>
      </article>
    `;
  }).join('');
}

/* ─── Slide Panel Detail Warung & Paket Makan Sehari ─────────── */
export function renderEaterySlidePanel(eateryId) {
  const eatery = Store.getEateries().find((e) => e.id === eateryId);
  const panel = document.getElementById('eatery-panel');
  const backdrop = document.getElementById('eatery-panel-backdrop');
  if (!eatery || !panel) return;

  if (activeEateryId !== eateryId) {
    activeEateryId = eateryId;
    selectedMenuQuantities = {};
  }

  document.getElementById('eatery-panel-title').textContent = eatery.nama;
  document.getElementById('eatery-panel-meta').textContent = `${eatery.area} · Buka ${eatery.jam_buka} · ★ ${eatery.rating}`;

  const menus = Store.getMenuByEatery(eateryId);
  const groups = ['paket', 'makanan', 'minuman'];

  const calculateDailyTotal = () =>
    menus.reduce((sum, m) => sum + (selectedMenuQuantities[m.id] || 0) * m.harga, 0);

  const renderBody = () => {
    const dailyTotal = calculateDailyTotal();
    const monthlyTotal = dailyTotal * 30;

    document.getElementById('eatery-panel-body').innerHTML = `
      <div style="border-radius:14px;overflow:hidden;height:160px;margin-bottom:16px;">
        ${renderSmartImg(eatery.foto, escapeHtml(eatery.nama), { width: 480, height: 240, fallbackLabel: 'WARUNG' })}
      </div>

      <div style="background:var(--clr-mint);padding:14px;border-radius:12px;margin-bottom:18px;">
        <div style="font-size:0.82rem;font-weight:700;color:var(--clr-forest);">Susun Paket Makan Sehari</div>
        <div style="font-size:0.78rem;color:var(--clr-text-sec);margin-bottom:10px;">
          Pilih porsi menu di bawah untuk menghitung estimasi biaya makan 30 hari.
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <div style="font-size:0.76rem;color:var(--clr-text-sec);">Total Sehari: <strong>${formatRp(dailyTotal)}</strong></div>
            <div style="font-size:1.05rem;font-weight:800;color:var(--clr-orange);">${formatRp(monthlyTotal)} / bulan</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-send-meal-calc" ${dailyTotal <= 0 ? 'disabled' : ''}>
            Kirim ke Kalkulator
          </button>
        </div>
      </div>

      ${groups.map((grp) => {
        const items = menus.filter((m) => m.kelompok === grp);
        if (!items.length) return '';
        return `
          <h4 style="font-size:0.82rem;text-transform:uppercase;letter-spacing:0.04em;color:var(--clr-text-sec);margin:14px 0 8px;">
            ${grp}
          </h4>
          ${items.map((m) => {
            const qty = selectedMenuQuantities[m.id] || 0;
            return `
              <div class="menu-item-row">
                <div style="flex:1;">
                  <div style="font-weight:700;font-size:0.88rem;">
                    ${escapeHtml(m.nama)}
                    ${m.favorit ? '<span class="badge badge-favorit" style="margin-left:6px;">Favorit</span>' : ''}
                  </div>
                  <div style="font-size:0.82rem;font-weight:700;color:var(--clr-orange);">${formatRp(m.harga)}</div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <button type="button" class="btn-step" data-menu-qty="${m.id}" data-delta="-1" aria-label="Kurangi porsi ${escapeHtml(m.nama)}">-</button>
                  <strong style="min-width:20px;text-align:center;">${qty}</strong>
                  <button type="button" class="btn-step" data-menu-qty="${m.id}" data-delta="1" aria-label="Tambah porsi ${escapeHtml(m.nama)}">+</button>
                </div>
              </div>
            `;
          }).join('')}
        `;
      }).join('')}
    `;

    document.querySelectorAll('[data-menu-qty]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.menuQty;
        const delta = Number(btn.dataset.delta);
        selectedMenuQuantities[id] = Math.max(0, (selectedMenuQuantities[id] || 0) + delta);
        renderBody();
      };
    });

    const sendBtn = document.getElementById('btn-send-meal-calc');
    if (sendBtn) {
      sendBtn.onclick = () => {
        if (typeof window.applyMealPackageToCalc === 'function') {
          window.applyMealPackageToCalc(dailyTotal, eatery.nama);
        }
      };
    }
  };

  renderBody();
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  if (backdrop) backdrop.classList.add('open');
}

/* ─── Render Anti-Penipuan & Statistik ───────────────────────── */
export function renderFraudAndStats() {
  const fraudGrid = document.getElementById('fraud-grid');
  if (fraudGrid) {
    fraudGrid.innerHTML = fraudSigns.map((f) => `
      <div class="fraud-card" role="listitem">
        <span class="fraud-code">${escapeHtml(f.kode)}</span>
        <h3 class="fraud-title">${escapeHtml(f.judul)}</h3>
        <p class="fraud-desc">${escapeHtml(f.deskripsi)}</p>
      </div>
    `).join('');
  }

  const statsGrid = document.getElementById('stats-grid');
  if (statsGrid) {
    const jobsCount = Store.getActiveJobs().length;
    const housingsCount = Store.getActiveHousings().length;
    const eateriesCount = Store.getActiveEateries().length;
    const areasCount = new Set(Store.getActiveJobs().map((j) => j.area)).size || 4;

    const tiles = [
      { icon: '💼', tag: 'Terverifikasi', val: jobsCount, label: 'Loker Aktif Samarinda' },
      { icon: '🏠', tag: 'Dekat Kerja', val: housingsCount, label: 'Kos & Kontrakan Terdata' },
      { icon: '🍛', tag: 'Hemat Harian', val: eateriesCount, label: 'Warung Murah & Menu' },
      { icon: '📍', tag: 'Jangkauan', val: areasCount, label: 'Kecamatan Utama Tercakup' }
    ];

    statsGrid.innerHTML = tiles.map((t) => `
      <div class="bento-stat-tile" role="listitem">
        <div class="bento-stat-top">
          <span class="bento-stat-icon" aria-hidden="true">${t.icon}</span>
          <span class="bento-stat-tag">${t.tag}</span>
        </div>
        <div>
          <div class="bento-stat-number" data-target="${t.val}" data-count-target="${t.val}">${t.val}</div>
          <div class="bento-stat-label">${t.label}</div>
        </div>
      </div>
    `).join('');
  }
}

/* ─── Render Panel Admin ─────────────────────────────────────── */
export function renderAdminPanel() {
  const jobs = Store.getJobs();
  const housings = Store.getHousings();
  const eateries = Store.getEateries();
  const reports = Store.getReports();
  const apps = Store.getApplications();
  const bookings = Store.getBookings();

  const waitingCount =
    jobs.filter((x) => x.status === 'menunggu').length +
    housings.filter((x) => x.status === 'menunggu').length +
    eateries.filter((x) => x.status === 'menunggu').length;
  const newReports = reports.filter((r) => r.status === 'baru').length;

  const kpiEl = document.getElementById('admin-kpi-grid');
  if (kpiEl) {
    kpiEl.innerHTML = `
      <div class="kpi-card"><span class="kpi-number">${Store.getActiveJobs().length}</span><span class="kpi-label">Loker Aktif</span></div>
      <div class="kpi-card"><span class="kpi-number">${waitingCount}</span><span class="kpi-label">Menunggu Verifikasi</span></div>
      <div class="kpi-card"><span class="kpi-number">${apps.length + bookings.length}</span><span class="kpi-label">Pelamar &amp; Booking Kos</span></div>
      <div class="kpi-card"><span class="kpi-number">${newReports}</span><span class="kpi-label">Laporan Baru</span></div>
    `;
  }

  const type = document.getElementById('admin-data-type')?.value || 'jobs';
  const statusFilter = document.getElementById('admin-status-filter')?.value || '';
  const list =
    type === 'jobs' ? jobs : type === 'housings' ? housings : eateries;
  const filtered = statusFilter ? list.filter((i) => i.status === statusFilter) : list;

  const tbody = document.getElementById('admin-data-tbody');
  if (tbody) {
    tbody.innerHTML = filtered.map((item) => {
      const name = item.judul || item.nama;
      const entity = type === 'jobs' ? 'job' : type === 'housings' ? 'housing' : 'eatery';
      return `
        <tr>
          <td>
            <strong>${escapeHtml(name)}</strong>
            ${item.sektor ? `<div style="font-size:0.75rem;color:var(--clr-text-sec);">${escapeHtml(item.sektor)}</div>` : ''}
          </td>
          <td>${escapeHtml(item.area || '-')}</td>
          <td><span class="status-badge">${escapeHtml(item.status)}</span></td>
          <td>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${item.status !== 'aktif' ? `<button type="button" class="btn btn-secondary btn-sm" onclick="adminApprove('${entity}','${escapeHtml(item.id)}')">Setujui</button>` : ''}
              ${item.status !== 'ditolak' ? `<button type="button" class="btn btn-ghost btn-sm" onclick="adminReject('${entity}','${escapeHtml(item.id)}')">Tolak</button>` : ''}
              <button type="button" class="btn btn-ghost btn-sm" onclick="editItem('${entity}','${escapeHtml(item.id)}')">Edit</button>
              ${item.status !== 'arsip' ? `<button type="button" class="btn btn-ghost btn-sm" onclick="archiveItem('${entity}','${escapeHtml(item.id)}')">Arsip</button>` : ''}
              <button type="button" class="btn btn-danger btn-sm" onclick="adminDeletePermanent('${entity}','${escapeHtml(item.id)}')">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="4" style="text-align:center;padding:24px;color:var(--clr-text-sec);">Tidak ada data pada filter ini.</td></tr>';
  }

  // Antrean laporan
  const repBody = document.getElementById('admin-reports-tbody');
  if (repBody) {
    repBody.innerHTML = reports.map((r) => {
      const job = jobs.find((j) => j.id === r.job_id);
      const countSameJob = reports.filter((x) => x.job_id === r.job_id).length;
      return `
        <tr>
          <td>
            <strong>${escapeHtml(job?.judul || 'Loker terhapus')}</strong>
            ${countSameJob >= 3 ? '<div class="badge" style="background:var(--clr-warn-bg);color:var(--clr-warn);margin-top:4px;">Perlu Ditinjau (3+ Laporan)</div>' : ''}
          </td>
          <td>
            <strong>${escapeHtml(r.alasan)}</strong>
            <div style="font-size:0.78rem;color:var(--clr-text-sec);">${escapeHtml(r.detail || '-')}</div>
            ${r.catatan_admin ? `<div style="font-size:0.74rem;color:var(--clr-primary-dark);margin-top:3px;">Catatan: ${escapeHtml(r.catatan_admin)}</div>` : ''}
          </td>
          <td><span class="status-badge">${escapeHtml(r.status)}</span></td>
          <td>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${job ? `<button type="button" class="btn btn-ghost btn-sm" onclick="openJobDetail('${escapeHtml(job.id)}')">Buka Loker</button>` : ''}
              ${job && r.status !== 'ditindak' ? `<button type="button" class="btn btn-danger btn-sm" onclick="adminActionReport('${escapeHtml(r.id)}','ditindak','${escapeHtml(job.id)}')">Arsipkan Loker</button>` : ''}
              ${r.status !== 'ditolak' ? `<button type="button" class="btn btn-ghost btn-sm" onclick="adminActionReport('${escapeHtml(r.id)}','ditolak',null)">Tolak Laporan</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="4" style="text-align:center;padding:24px;color:var(--clr-text-sec);">Belum ada laporan masuk.</td></tr>';
  }

  // Tab Kelola Foto
  const fotoList = document.getElementById('admin-foto-list');
  if (fotoList) {
    const customPhotos = Store.getCustomPhotos();
    const keys = Object.keys(PHOTO_PATHS);
    fotoList.innerHTML = keys.map((k) => {
      const hasCustom = Boolean(customPhotos[k]);
      return `
        <div class="housing-card">
          <div class="housing-img-wrap" style="height:140px;">
            ${renderSmartImg(k, k, { width: 320, height: 180, fallbackLabel: k })}
            ${hasCustom ? '<span class="housing-type-badge">Diubah</span>' : ''}
          </div>
          <div class="housing-body">
            <div class="housing-name">${escapeHtml(k)}</div>
            <div style="font-size:0.74rem;color:var(--clr-text-sec);margin-bottom:8px;word-break:break-all;">${escapeHtml(PHOTO_PATHS[k])}</div>
            <input type="file" accept="image/*" class="form-control" data-upload-slot="${escapeHtml(k)}" />
            ${hasCustom ? `<button type="button" class="btn btn-ghost btn-sm" style="margin-top:8px;" data-reset-slot="${escapeHtml(k)}">Kembalikan Foto Awal</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    fotoList.querySelectorAll('[data-upload-slot]').forEach((inp) => {
      inp.onchange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const dataUrl = await compressImageFile(file);
          Store.setCustomPhoto(inp.dataset.uploadSlot, dataUrl);
          renderAdminPanel();
          showToast(`Foto slot "${inp.dataset.uploadSlot}" diperbarui.`, 'success');
        } catch (err) {
          showToast(err?.message || 'Gagal mengunggah gambar.', 'error');
          inp.value = '';
        }
      };
    });

    fotoList.querySelectorAll('[data-reset-slot]').forEach((btn) => {
      btn.onclick = () => {
        Store.setCustomPhoto(btn.dataset.resetSlot, null);
        renderAdminPanel();
        showToast(`Foto slot "${btn.dataset.resetSlot}" dikembalikan ke awal.`, 'info');
      };
    });
  }

  const umkInp = document.getElementById('admin-umk');
  if (umkInp) umkInp.value = Store.getSettings().umk || 3600000;
}