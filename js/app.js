/**
 * Sobat Rantau v2.1 — js/app.js
 * Orkestrator utama aplikasi prototipe.
 */

import { Store, employers, escapeHtml, getRelativeDate } from './data.js';
import { initAuth, loginAs, can, getCurrentRole, toggleMitraWorkspace, renderMitraWorkspace } from './auth.js';
import { getItemImageSrc, createFallbackDataUrl } from './images.js';
import {
  initCalc,
  recalculate,
  clearCalcInputs,
  setCalcValues,
  stepCalcField,
  getCalcValues,
  autofillFromJob,
  autofillFromHousing,
  autofillFromMealPackage
} from './calc.js';
import { initMap, selectJobOnMap, switchPanelTab, sortPanel, focusMapPoint, setHousingBudgetFilter } from './map.js';
import { initForms, openAddDataSelector, openJobForm, openHousingForm, openEateryForm } from './forms.js';
import {
  renderJobs,
  renderJobModal,
  renderHousings,
  renderEateries,
  renderEaterySlidePanel,
  renderFraudAndStats,
  renderAdminPanel,
  showToast
} from './ui.js';

let currentSector = 'all';
let activeJobId = null;

const sectionLimits = {
  jobs: 8,
  housing: 6,
  eateries: 6,
};

const STEP_SIZE = 4;

const trackByKey = {
  jobs: 'jobs-grid',
  housing: 'housing-grid',
  eateries: 'eatery-grid',
};

const loadMoreBtnByKey = {
  jobs: 'btn-load-more',
  housing: 'btn-load-more-housing',
  eateries: 'btn-load-more-eatery',
};

const CALC_PRESETS = {
  hemat: {
    gaji: 2800000,
    kos: 650000,
    makanPerKali: 13000,
    makanKaliHari: 3,
    makanHariBulan: 30,
    transport: 250000,
    lain: 370000,
  },
  standar: {
    gaji: 3750000,
    kos: 950000,
    makanPerKali: 18000,
    makanKaliHari: 3,
    makanHariBulan: 30,
    transport: 400000,
    lain: 575000,
  },
};

function scrollHorizontalTrack(trackId, direction = 1) {
  const track = document.getElementById(trackId);
  if (!track) return;

  const firstCard = track.firstElementChild;
  const cardWidth = firstCard ? firstCard.getBoundingClientRect().width + 20 : 335;
  const distance = Math.max(cardWidth * 2, track.clientWidth * 0.75) * direction;

  track.scrollBy({
    left: distance,
    behavior: 'smooth',
  });
}

function updateCarouselButtons(trackId) {
  const track = document.getElementById(trackId);
  if (!track) return;

  const prevBtn = document.querySelector(`[data-carousel-prev="${trackId}"]`);
  const nextBtn = document.querySelector(`[data-carousel-next="${trackId}"]`);
  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth - 4);

  if (prevBtn) prevBtn.disabled = track.scrollLeft <= 4;
  if (nextBtn) nextBtn.disabled = maxScroll <= 4 || track.scrollLeft >= maxScroll;
}

function syncSectionLoadMore(key, totalFiltered) {
  const btn = document.getElementById(loadMoreBtnByKey[key]);
  if (btn) {
    btn.style.display = totalFiltered > sectionLimits[key] ? 'inline-flex' : 'none';
  }
  requestAnimationFrame(() => updateCarouselButtons(trackByKey[key]));
}

function getFilteredJobs() {
  const kw = (document.getElementById('search-keyword')?.value || '').trim().toLowerCase();
  const searchSector = document.getElementById('search-sektor')?.value || '';
  const area = document.getElementById('search-area')?.value || '';
  const minGaji = Number(document.getElementById('search-gaji')?.value || 0);
  const effectiveSector = currentSector !== 'all' ? currentSector : searchSector;

  return Store.getActiveJobs().filter((j) => {
    const matchKw =
      !kw ||
      j.judul.toLowerCase().includes(kw) ||
      j.sektor.toLowerCase().includes(kw) ||
      j.area.toLowerCase().includes(kw);
    const matchSec = !effectiveSector || j.sektor === effectiveSector;
    const matchArea = !area || j.area === area;
    const matchGaji = !minGaji || j.gaji_max >= minGaji;
    return matchKw && matchSec && matchArea && matchGaji;
  });
}

function getFilteredHousings() {
  const tipe = document.getElementById('housing-filter-tipe')?.value || '';
  const maxHarga = Number(document.getElementById('housing-filter-harga')?.value || 0);
  const area = document.getElementById('housing-filter-area')?.value || '';

  return Store.getActiveHousings().filter((h) => {
    return (!tipe || h.tipe === tipe) && (!maxHarga || h.harga <= maxHarga) && (!area || h.area === area);
  });
}

function renderJobsSection() {
  const filtered = getFilteredJobs();
  renderJobs(filtered.slice(0, sectionLimits.jobs), activeJobId);

  const countEl = document.getElementById('job-count-label');
  if (countEl) {
    countEl.textContent = `${filtered.length} lowongan ditemukan`;
  }

  const resetBtn = document.getElementById('btn-reset-job-filter');
  const hasActiveFilter =
    currentSector !== 'all' ||
    Boolean(document.getElementById('search-keyword')?.value?.trim()) ||
    Boolean(document.getElementById('search-sektor')?.value) ||
    Boolean(document.getElementById('search-area')?.value) ||
    Number(document.getElementById('search-gaji')?.value || 0) > 0;
  if (resetBtn) {
    resetBtn.style.display = hasActiveFilter ? 'inline-flex' : 'none';
  }

  syncSectionLoadMore('jobs', filtered.length);
}

function renderHousingSection() {
  const filtered = getFilteredHousings();
  renderHousings(filtered.slice(0, sectionLimits.housing));

  const countEl = document.getElementById('housing-count-label');
  if (countEl) {
    countEl.textContent = `${filtered.length} tempat tinggal`;
  }

  syncSectionLoadMore('housing', filtered.length);
}

function renderEaterySection() {
  const allEateries = Store.getActiveEateries();
  renderEateries(allEateries.slice(0, sectionLimits.eateries));

  const countEl = document.getElementById('eatery-count-label');
  if (countEl) {
    countEl.textContent = `${allEateries.length} warung tersedia`;
  }

  syncSectionLoadMore('eateries', allEateries.length);
}

function refreshAllViews() {
  renderJobsSection();
  renderHousingSection();
  renderEaterySection();
  renderFraudAndStats();
  recalculate();

  if (getCurrentRole() === 'admin') {
    renderAdminPanel();
    if (typeof window.renderAdminSubmissionsTab === 'function') {
      window.renderAdminSubmissionsTab();
    }
  }
  if (getCurrentRole() === 'pemilik') {
    renderMitraWorkspace();
  }
}

/* ─── Global Window Handlers untuk Atribut HTML ──────────────── */
window.handleSearch = (e) => {
  if (e) e.preventDefault();
  sectionLimits.jobs = 12;
  refreshAllViews();
  document.getElementById('loker')?.scrollIntoView({ behavior: 'smooth' });
};

window.resetJobFilters = () => {
  currentSector = 'all';
  sectionLimits.jobs = 8;

  const kwEl = document.getElementById('search-keyword');
  const secEl = document.getElementById('search-sektor');
  const areaEl = document.getElementById('search-area');
  const gajiEl = document.getElementById('search-gaji');
  if (kwEl) kwEl.value = '';
  if (secEl) secEl.value = '';
  if (areaEl) areaEl.value = '';
  if (gajiEl) gajiEl.value = '';

  document.querySelectorAll('.chip[data-sector]').forEach((c) => {
    const isAll = c.dataset.sector === 'all';
    c.classList.toggle('active', isAll);
    c.setAttribute('aria-selected', String(isAll));
  });

  renderJobsSection();
  const track = document.getElementById(trackByKey.jobs);
  if (track) track.scrollTo({ left: 0, behavior: 'smooth' });
};

window.loadMoreJobs = () => {
  if (typeof window.switchDirectoryTab === 'function') {
    window.switchDirectoryTab('loker');
    return;
  }
  sectionLimits.jobs += STEP_SIZE;
  renderJobsSection();
};

window.loadMoreHousing = () => {
  if (typeof window.switchDirectoryTab === 'function') {
    window.switchDirectoryTab('kos');
    return;
  }
  sectionLimits.housing += STEP_SIZE;
  renderHousingSection();
};

window.loadMoreEateries = () => {
  if (typeof window.switchDirectoryTab === 'function') {
    window.switchDirectoryTab('warung');
    return;
  }
  sectionLimits.eateries += STEP_SIZE;
  renderEaterySection();
};

window.openJobDetail = (jobId) => {
  const job = Store.getJobs().find((j) => j.id === jobId);
  if (!job) return;
  activeJobId = job.id;
  if (typeof window.openEnhancedJobModal === 'function') {
    window.openEnhancedJobModal(job.id);
  } else {
    renderJobModal(job);
  }
  renderJobsSection();
};

window.closeJobModal = () => {
  const modal = document.getElementById('job-modal');
  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
};

window.applyJobToRouteAndCalc = (jobId) => {
  const job = Store.getJobs().find((j) => j.id === jobId);
  if (!job) return;
  window.closeJobModal();
  if (typeof window.switchDirectoryTab === 'function') {
    window.switchDirectoryTab('beranda');
  }
  selectJobOnMap(job);
  autofillFromJob(job);
  showToast(`Rute & gaji "${job.judul}" diterapkan.`, 'success');
  document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' });
};

window.toggleSaveJob = (jobId) => {
  const saved = Store.toggleSavedJob(jobId);
  renderJobsSection();
  showToast(saved ? 'Loker disimpan di browser.' : 'Loker dihapus dari simpanan.', 'info');
};

window.filterHousing = () => {
  sectionLimits.housing = 6;
  renderHousingSection();
  const track = document.getElementById(trackByKey.housing);
  if (track) track.scrollTo({ left: 0, behavior: 'smooth' });
};

window.resetHousingFilters = () => {
  const tipeEl = document.getElementById('housing-filter-tipe');
  const hargaEl = document.getElementById('housing-filter-harga');
  const areaEl = document.getElementById('housing-filter-area');
  if (tipeEl) tipeEl.value = '';
  if (hargaEl) hargaEl.value = '0';
  if (areaEl) areaEl.value = '';
  window.filterHousing();
};

window.useHousingInCalc = (housingId) => {
  const housing = Store.getHousings().find((h) => h.id === housingId);
  if (!housing) return;
  if (typeof window.switchDirectoryTab === 'function') {
    window.switchDirectoryTab('beranda');
  }
  autofillFromHousing(housing);
  showToast(`Sewa ${housing.nama} dimasukkan ke kalkulator.`, 'success');
  document.getElementById('kalkulator')?.scrollIntoView({ behavior: 'smooth' });
};

window.openEateryPanel = (eateryId) => {
  if (typeof window.openSmartEateryPanel === 'function') {
    window.openSmartEateryPanel(eateryId);
  } else {
    renderEaterySlidePanel(eateryId);
  }
};

window.closeEateryPanel = () => {
  const panel = document.getElementById('eatery-panel');
  const backdrop = document.getElementById('eatery-panel-backdrop');
  if (panel) {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
  }
  if (backdrop) backdrop.classList.remove('open');
};

window.applyMealPackageToCalc = (dailyTotal, eateryName) => {
  if (typeof window.switchDirectoryTab === 'function') {
    window.switchDirectoryTab('beranda');
  }
  autofillFromMealPackage(dailyTotal, eateryName);
  window.closeEateryPanel();
  showToast(`Paket makan ${eateryName} masuk ke kalkulator.`, 'success');
  document.getElementById('kalkulator')?.scrollIntoView({ behavior: 'smooth' });
};

window.applyCalcPreset = (presetKey) => {
  if (presetKey === 'reset') {
    clearCalcInputs();
    setHousingBudgetFilter(0);
    showToast('Form kalkulator dikosongkan.', 'info');
    return;
  }

  const preset = CALC_PRESETS[presetKey];
  if (!preset) return;
  setCalcValues(preset);
  setHousingBudgetFilter(preset.kos);
  const labelMap = { hemat: 'Hemat', standar: 'Standar' };
  showToast(`Preset simulasi "${labelMap[presetKey] || presetKey}" diterapkan.`, 'info');
};

window.resetCalcForm = () => {
  clearCalcInputs();
  setHousingBudgetFilter(0);
  showToast('Form kalkulator dikosongkan.', 'info');
};

window.stepCalc = (key, delta) => {
  const vals = stepCalcField(key, delta);
  if (vals) setHousingBudgetFilter(vals.kos);
};

window.sortPanel = (mode) => sortPanel(mode);
window.focusMapPoint = (lat, lng, cat, id) => focusMapPoint(lat, lng, cat, id);

/* ─── Auth Modal ─────────────────────────────────────────────── */
window.openAuthModal = () => {
  if (typeof window.openRoleLoginModal === 'function') {
    window.openRoleLoginModal('pemilik');
    return;
  }
  const modal = document.getElementById('auth-modal');
  if (modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }
};

window.closeAuthModal = () => {
  const modal = document.getElementById('auth-modal');
  if (modal) {
    modal.classList.remove('open', 'active');
    modal.setAttribute('aria-hidden', 'true');
    modal.style.display = '';
  }
};

window.selectDemoRole = (role) => {
  loginAs(role);
  window.closeAuthModal();
  refreshAllViews();
  const label = role === 'admin' ? 'Admin' : role === 'pemilik' ? 'Pemilik Usaha' : 'Pengunjung';
  showToast(`Mode peran aktif: ${label}`, 'success');
};

/* ─── Form CRUD & Aksi Pemilik/Admin ─────────────────────────── */
window.openAddDataMenu = () => {
  openAddDataSelector();
};

window.editItem = (entity, id) => {
  if (entity === 'job') openJobForm(Store.getJobs().find((x) => x.id === id));
  if (entity === 'housing') openHousingForm(Store.getHousings().find((x) => x.id === id));
  if (entity === 'eatery') openEateryForm(Store.getEateries().find((x) => x.id === id));
};

window.archiveItem = (entity, id) => {
  if (entity === 'job') {
    const item = Store.getJobs().find((x) => x.id === id);
    if (!can('archive', item)) return;
    Store.archiveJob(id);
  } else if (entity === 'housing') {
    const item = Store.getHousings().find((x) => x.id === id);
    if (!can('archive', item)) return;
    Store.archiveHousing(id);
  } else if (entity === 'eatery') {
    const item = Store.getEateries().find((x) => x.id === id);
    if (!can('archive', item)) return;
    Store.archiveEatery(id);
  }
  refreshAllViews();
  showToast('Data berhasil diarsipkan.', 'info');
};

/* ─── Laporan Mencurigakan ───────────────────────────────────── */
window.openReportModal = (jobId) => {
  window.closeJobModal();
  const modal = document.getElementById('report-modal');
  const sel = document.getElementById('report-job-select');
  const errEl = document.getElementById('report-form-err');
  if (!modal || !sel) return;

  if (errEl) errEl.textContent = '';

  const activeJobs = Store.getActiveJobs();
  sel.innerHTML = activeJobs.length
    ? activeJobs
        .map((j) => `<option value="${escapeHtml(j.id)}" ${j.id === jobId ? 'selected' : ''}>${escapeHtml(j.judul)} (${escapeHtml(j.area)})</option>`)
        .join('')
    : '<option value="">Tidak ada loker aktif</option>';

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
};

window.closeReportModal = () => {
  const modal = document.getElementById('report-modal');
  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
};

window.submitReport = (e) => {
  e.preventDefault();
  const jobId = document.getElementById('report-job-select')?.value;
  const alasan = document.getElementById('report-alasan')?.value;
  const detail = document.getElementById('report-detail')?.value.trim() || '';
  const errEl = document.getElementById('report-form-err');

  if (!jobId) {
    if (errEl) errEl.textContent = 'Pilih lowongan yang ingin dilaporkan.';
    return;
  }
  if (!alasan) {
    if (errEl) errEl.textContent = 'Pilih alasan pelaporan terlebih dahulu.';
    return;
  }
  if (alasan === 'Lainnya' && detail.length < 10) {
    if (errEl) errEl.textContent = 'Untuk alasan "Lainnya", tuliskan detail minimal 10 karakter.';
    return;
  }
  if (errEl) errEl.textContent = '';

  Store.addReport({ job_id: jobId, alasan, detail });
  document.getElementById('report-form')?.reset();
  window.closeReportModal();
  if (getCurrentRole() === 'admin') renderAdminPanel();
  showToast('Laporan berhasil dikirim ke antrean moderasi.', 'success');
};

/* ─── Panel Admin ────────────────────────────────────────────── */
window.openAdmin = () => {
  if (getCurrentRole() !== 'admin') {
    showToast('Akses ditolak: khusus peran Admin.', 'error');
    return;
  }
  window.closeJobModal();
  window.closeEateryPanel();
  const mobileMenu = document.getElementById('mobile-menu');
  const btnBurger = document.getElementById('btn-hamburger');
  const burgerIcon = document.getElementById('hamburger-icon');
  if (mobileMenu?.classList.contains('open')) {
    mobileMenu.classList.remove('open');
    btnBurger?.setAttribute('aria-expanded', 'false');
    if (burgerIcon) burgerIcon.textContent = '☰';
  }

  const panel = document.getElementById('admin-panel');
  if (panel) {
    renderAdminPanel();
    if (window.AdminSidebar) {
      window.AdminSidebar.open('verifikasi');
    } else {
      panel.classList.add('open');
      panel.setAttribute('aria-hidden', 'false');
      document.body.classList.add('form-panel-active', 'admin-panel-open');
    }
  }
};

window.closeAdmin = () => {
  if (window.AdminSidebar) {
    window.AdminSidebar.close();
    return;
  }
  const panel = document.getElementById('admin-panel');
  if (panel) {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('form-panel-active', 'admin-panel-open');
  }
};

window.refreshAdminData = () => {
  renderAdminPanel();
  if (typeof window.renderAdminSubmissionsTab === 'function') {
    window.renderAdminSubmissionsTab();
  }
};

window.adminApprove = (entity, id) => {
  if (getCurrentRole() !== 'admin') return;
  if (entity === 'job') Store.updateJob(id, { status: 'aktif', terverifikasi: true });
  if (entity === 'housing') Store.updateHousing(id, { status: 'aktif' });
  if (entity === 'eatery') Store.updateEatery(id, { status: 'aktif' });
  refreshAllViews();
  showToast('Data disetujui dan tampil publik.', 'success');
};

window.adminReject = (entity, id) => {
  if (getCurrentRole() !== 'admin') return;
  if (entity === 'job') Store.updateJob(id, { status: 'ditolak' });
  if (entity === 'housing') Store.updateHousing(id, { status: 'ditolak' });
  if (entity === 'eatery') Store.updateEatery(id, { status: 'ditolak' });
  refreshAllViews();
  showToast('Data ditolak.', 'warn');
};

window.adminDeletePermanent = (entity, id) => {
  if (!can('delete_permanent')) return;
  if (!window.confirm('Hapus permanen data ini? Tindakan tidak bisa dibatalkan.')) return;
  if (entity === 'job') Store.deleteJob(id);
  if (entity === 'housing') Store.deleteHousing(id);
  if (entity === 'eatery') Store.deleteEatery(id);
  refreshAllViews();
  showToast('Data dihapus permanen.', 'info');
};

window.adminActionReport = (reportId, nextStatus, jobId) => {
  if (getCurrentRole() !== 'admin') return;
  Store.updateReport(reportId, {
    status: nextStatus,
    catatan_admin: nextStatus === 'ditindak' ? 'Loker disembunyikan/diarsipkan admin.' : 'Laporan ditolak setelah pemeriksaan.'
  });
  if (nextStatus === 'ditindak' && jobId) {
    Store.archiveJob(jobId);
  }
  refreshAllViews();
  showToast('Status laporan diperbarui.', 'success');
};

window.saveUMK = () => {
  if (getCurrentRole() !== 'admin') return;
  const val = Number(document.getElementById('admin-umk')?.value || 0);
  if (!Number.isFinite(val) || val < 500000 || val > 50000000) {
    showToast('Nilai UMK harus antara Rp 500.000 hingga Rp 50.000.000.', 'error');
    return;
  }
  Store.updateSettings({ umk: Math.round(val) });
  recalculate();
  showToast('Nilai UMK Samarinda diperbarui.', 'success');
};

window.resetDemoData = () => {
  if (getCurrentRole() !== 'admin') return;
  if (!window.confirm('Kembalikan semua data contoh ke kondisi awal?')) return;
  Store.resetAll();
  loginAs('admin');
  refreshAllViews();
  if (typeof window.renderAdminSubmissionsTab === 'function') {
    window.renderAdminSubmissionsTab();
  }
  showToast('Seluruh data demo berhasil direset.', 'success');
};

/* ─── Sidebar Admin Navigasi, Drawer Mobile & Sinkronisasi Tab ─ */
(function initAdminSidebar() {
  const adminPanel = document.getElementById('admin-panel');
  if (!adminPanel) return;

  const sidebar = adminPanel.querySelector('.admin-sidebar');
  const backdrop = document.getElementById('admin-sidebar-backdrop');
  const hamburgerBtn = document.getElementById('btn-admin-hamburger');
  const closeSidebarBtn = document.getElementById('btn-close-admin-sidebar');
  const closeBtn = document.getElementById('btn-close-admin');

  const tabTitles = {
    verifikasi: 'Verifikasi & Semua Data',
    pendaftar: 'Pelamar & Booking Kos',
    laporan: 'Antrean Laporan',
    foto: 'Kelola Foto',
    pengaturan: 'Pengaturan dan Reset'
  };

  function setDrawerOpen(isOpen) {
    const next = Boolean(isOpen);
    if (sidebar) sidebar.classList.toggle('mobile-open', next);
    if (backdrop) backdrop.classList.toggle('open', next);
    if (hamburgerBtn) hamburgerBtn.setAttribute('aria-expanded', String(next));
  }

  function setActiveAdminTab(tabName) {
    if (!tabName) return;

    const currentBtns = Array.from(adminPanel.querySelectorAll('[data-admin-tab]'));
    const currentPanels = Array.from(adminPanel.querySelectorAll('.admin-tab-content'));

    currentBtns.forEach((btn) => {
      const isActive = btn.dataset.adminTab === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    currentPanels.forEach((panel) => {
      const isActive = panel.id === `admin-tab-${tabName}`;
      panel.classList.toggle('active', isActive);
    });

    const heading = document.getElementById('admin-title') || adminPanel.querySelector('.admin-header h1');
    if (heading && tabTitles[tabName]) {
      heading.textContent = `${tabTitles[tabName]} — Panel Admin`;
    }

    if (getCurrentRole() === 'admin') {
      renderAdminPanel();
      if (tabName === 'pendaftar' && typeof window.renderAdminSubmissionsTab === 'function') {
        window.renderAdminSubmissionsTab();
      }
    }

    setDrawerOpen(false);
    adminPanel.scrollTo({ top: 0, behavior: 'smooth' });

    if (typeof window.onAdminTabChange === 'function') {
      window.onAdminTabChange(tabName);
    }
  }

  hamburgerBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setDrawerOpen(!sidebar?.classList.contains('mobile-open'));
  });

  closeSidebarBtn?.addEventListener('click', () => setDrawerOpen(false));
  backdrop?.addEventListener('click', () => setDrawerOpen(false));

  // Event delegation agar seluruh tombol tab (bawaan & dinamis) selalu merespons
  adminPanel.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-admin-tab]');
    if (!tabBtn) return;
    setActiveAdminTab(tabBtn.dataset.adminTab);
  });

  closeBtn?.addEventListener('click', () => {
    window.AdminSidebar?.close();
  });

  window.AdminSidebar = {
    open(initialTab = 'verifikasi') {
      setDrawerOpen(false);
      adminPanel.classList.add('open');
      adminPanel.setAttribute('aria-hidden', 'false');
      document.body.classList.add('form-panel-active', 'admin-panel-open');
      setActiveAdminTab(initialTab);
    },
    close() {
      setDrawerOpen(false);
      adminPanel.classList.remove('open');
      adminPanel.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('form-panel-active', 'admin-panel-open');
    },
    switchTab: setActiveAdminTab,
    toggleDrawer: setDrawerOpen
  };
})();

/* ─── Inisialisasi DOM ───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Animasi pembuka halaman (smooth entrance)
  document.body.classList.add('site-ready');
  const heroSection = document.getElementById('hero');
  if (heroSection) {
    requestAnimationFrame(() => {
      heroSection.classList.add('hero-entered');
    });

    const heroLayer = heroSection.querySelector('.hero-layer');
    heroSection.addEventListener('pointermove', (e) => {
      if (!heroLayer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rect = heroSection.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      heroLayer.style.transform = `scale(1.03) translate3d(${(-nx * 10).toFixed(1)}px, ${(-ny * 8).toFixed(1)}px, 0)`;
    }, { passive: true });

    heroSection.addEventListener('pointerleave', () => {
      if (heroLayer) heroLayer.style.transform = 'scale(1) translate3d(0, 0, 0)';
    });
  }

  initAuth();
  initMap();
  initCalc((vals) => {
    setHousingBudgetFilter(vals.kos);
    if (Number(document.getElementById('housing-filter-harga')?.value || 0) > 0) {
      renderHousingSection();
    }
  });
  initForms((msg) => {
    refreshAllViews();
    showToast(msg, 'success');
  });

  const firstJob = Store.getActiveJobs()[0];
  if (firstJob) {
    activeJobId = firstJob.id;
    selectJobOnMap(firstJob);
  }

  refreshAllViews();

  // Tombol geser kiri/kanan pada track horizontal
  document.querySelectorAll('[data-carousel-prev]').forEach((btn) => {
    btn.addEventListener('click', () => scrollHorizontalTrack(btn.dataset.carouselPrev, -1));
  });

  document.querySelectorAll('[data-carousel-next]').forEach((btn) => {
    btn.addEventListener('click', () => scrollHorizontalTrack(btn.dataset.carouselNext, 1));
  });

  Object.values(trackByKey).forEach((trackId) => {
    const track = document.getElementById(trackId);
    if (!track) return;
    track.addEventListener('scroll', () => updateCarouselButtons(trackId), { passive: true });
    updateCarouselButtons(trackId);
  });

  window.addEventListener('resize', () => {
    Object.values(trackByKey).forEach(updateCarouselButtons);
  }, { passive: true });

  // Chip sektor loker
  document.querySelectorAll('.chip[data-sector]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip[data-sector]').forEach((c) => {
        c.classList.remove('active');
        c.setAttribute('aria-selected', 'false');
      });
      chip.classList.add('active');
      chip.setAttribute('aria-selected', 'true');
      currentSector = chip.dataset.sector;
      sectionLimits.jobs = 8;
      renderJobsSection();
      const track = document.getElementById(trackByKey.jobs);
      if (track) track.scrollTo({ left: 0, behavior: 'smooth' });
    });
  });

  // Tab panel samping peta
  document.querySelectorAll('.panel-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchPanelTab(tab.dataset.panelTab));
  });

  // Toggle tema terang / gelap dengan persistensi localStorage
  const applyStoredTheme = (theme) => {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('sr_theme', next);
    const icon = document.getElementById('theme-icon');
    if (icon) icon.textContent = next === 'dark' ? '☀️' : '🌙';
  };
  applyStoredTheme(localStorage.getItem('sr_theme') || 'light');

  const btnTheme = document.getElementById('btn-theme');
  btnTheme?.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyStoredTheme(isDark ? 'light' : 'dark');
  });

  // Hamburger menu mobile
  const btnBurger = document.getElementById('btn-hamburger');
  const burgerIcon = document.getElementById('hamburger-icon');
  const mobileMenu = document.getElementById('mobile-menu');

  const setMobileMenuOpen = (isOpen) => {
    if (!mobileMenu || !btnBurger) return;
    mobileMenu.classList.toggle('open', Boolean(isOpen));
    btnBurger.setAttribute('aria-expanded', String(Boolean(isOpen)));
    if (burgerIcon) burgerIcon.textContent = isOpen ? '✕' : '☰';
  };

  btnBurger?.addEventListener('click', (e) => {
    e.stopPropagation();
    setMobileMenuOpen(!mobileMenu?.classList.contains('open'));
  });

  document.addEventListener('click', (e) => {
    if (mobileMenu?.classList.contains('open') && !e.target.closest('#navbar')) {
      setMobileMenuOpen(false);
    }
  });

  // Pastikan seluruh tautan anchor navbar/mobile/footer selalu keluar dari mode direktori & mitra
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('#navbar a[href^="#"], #mobile-menu a[href^="#"], #footer a[href^="#"]');
    if (!anchor) return;
    const hash = anchor.getAttribute('href');
    if (!hash || hash === '#') return;

    setMobileMenuOpen(false);

    const mitraWs = document.getElementById('mitra-workspace');
    if (mitraWs && !mitraWs.hidden) {
      toggleMitraWorkspace(false);
    }
    const dirSection = document.getElementById('directory-tab-view');
    if (dirSection && !dirSection.hidden && typeof window.switchDirectoryTab === 'function') {
      window.switchDirectoryTab('beranda');
    }

    const targetEl = document.querySelector(hash);
    if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  });

  mobileMenu?.querySelectorAll('button.nav-link').forEach((btn) => {
    btn.addEventListener('click', () => setMobileMenuOpen(false));
  });

  // Scroll progress, navbar scroll, & animasi antar-section
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('progress-bar');
  const sections = Array.from(document.querySelectorAll('.section'));
  let scrollTicking = false;

  const ensureNavbarVisible = () => {
    if (!navbar) return;
    navbar.style.position = 'fixed';
    navbar.style.top = '0';
    navbar.style.left = '0';
    navbar.style.right = '0';
    navbar.style.opacity = '1';
    navbar.style.visibility = 'visible';
    navbar.style.transform = 'none';
  };

  const updateScrollEffects = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0;

    if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
    if (navbar) {
      navbar.classList.toggle('scrolled', scrollTop > 40);
      ensureNavbarVisible();
    }

    const vh = window.innerHeight || 1;
    sections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      const total = vh + rect.height;
      const prog = Math.max(0, Math.min(1, total > 0 ? (vh - rect.top) / total : 0));
      sec.style.setProperty('--sec-progress', prog.toFixed(4));
      sec.style.setProperty('--route-progress', prog.toFixed(2));
    });

    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    ensureNavbarVisible();
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollEffects);
      scrollTicking = true;
    }
  }, { passive: true });

  updateScrollEffects();

  // IntersectionObserver untuk reveal bertahap
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  document.querySelectorAll('.section .reveal').forEach((el, idx) => {
    el.style.setProperty('--reveal-delay', `${(idx % 4) * 90}ms`);
  });

  // Cursor spotlight halus pada kartu loker & kos
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest('.job-card, .housing-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, { passive: true });

  // Animasi count-up angka saat section statistik masuk layar
  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('[data-count-target]').forEach((numEl) => {
          if (numEl.dataset.animated === '1') return;
          numEl.dataset.animated = '1';
          const target = Number(numEl.dataset.countTarget) || 0;
          const duration = 900;
          const start = performance.now();
          const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            numEl.textContent = Math.round(target * eased);
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      });
    },
    { threshold: 0.25 }
  );
  const statsSection = document.getElementById('statistik');
  if (statsSection) statsObserver.observe(statsSection);

  // Tutup modal/panel dengan tombol Esc secara berurutan (lapisan teratas lebih dulu)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('form-panel')?.classList.contains('open')) {
      window.closeFormPanel?.();
      return;
    }
    if (document.getElementById('report-modal')?.classList.contains('open')) {
      window.closeReportModal();
      return;
    }
    if (document.getElementById('auth-modal')?.classList.contains('open')) {
      window.closeAuthModal();
      return;
    }
    if (document.getElementById('job-modal')?.classList.contains('open')) {
      window.closeJobModal();
      return;
    }
    if (document.getElementById('eatery-panel')?.classList.contains('open')) {
      window.closeEateryPanel();
      return;
    }
    if (mobileMenu?.classList.contains('open')) {
      setMobileMenuOpen(false);
      return;
    }
    if (document.getElementById('admin-panel')?.classList.contains('open')) {
      window.closeAdmin();
    }
  });
});

/* ============================================================
   DIREKTORI PENUH, MODAL LOKER, MENU WARUNG & SUBMISSIONS ADMIN
   ============================================================ */
(function () {
  const rp = (val) => 'Rp ' + (Number(val) || 0).toLocaleString('id-ID');

  const SAFE_IMG = {
    loker: createFallbackDataUrl('LOKER SAMARINDA', '16:9'),
    kos: createFallbackDataUrl('KOS & KONTRAKAN', '4:3'),
    warung: createFallbackDataUrl('WARUNG MAKAN', '4:3')
  };

  function getEmployerData(job) {
    const emp = employers.find((e) => e.id === job.employer_id);
    return {
      nama: job.perusahaan || emp?.nama || 'Perusahaan Samarinda',
      alamat: emp?.alamat || job.area || 'Samarinda',
      email: job.email || emp?.email || 'hrd@perusahaan.co.id',
      kontak: job.wa || emp?.kontak || '6281254001101'
    };
  }

  function getItemThumb(item, cat) {
    return getItemImageSrc(item, cat);
  }

  function isValidWaPhone(phone) {
    const clean = String(phone || '').replace(/\D/g, '');
    return /^(08|628)\d{8,12}$/.test(clean);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
  }

  function setFormFieldError(form, field, msg) {
    if (field) field.classList.add('is-invalid');
    const errBox = form.querySelector('.inline-form-error');
    if (errBox) {
      errBox.textContent = msg;
      errBox.hidden = false;
    }
    showToast(msg, 'error');
  }

  function clearFormFieldErrors(form) {
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    const errBox = form.querySelector('.inline-form-error');
    if (errBox) {
      errBox.textContent = '';
      errBox.hidden = true;
    }
  }

  function calcDistanceKm(lat1, lng1, lat2, lng2) {
    if (!lat1 || !lng1 || !lat2 || !lng2) return null;
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function getNearbyRecommendations(originItem, mode = 'job') {
    const oLat = Number(originItem.lat || -0.5022);
    const oLng = Number(originItem.lng || 117.1536);
    const oArea = (originItem.area || '').toLowerCase();

    const rankByProximity = (list) =>
      list
        .map((it) => {
          const dist = calcDistanceKm(oLat, oLng, Number(it.lat), Number(it.lng));
          const sameArea = (it.area || '').toLowerCase() === oArea;
          return { ...it, _distKm: dist !== null ? dist : sameArea ? 1.1 : 4.2 };
        })
        .sort((a, b) => a._distKm - b._distKm)
        .slice(0, 3);

    return mode === 'job'
      ? { housings: rankByProximity(Store.getActiveHousings()), eateries: rankByProximity(Store.getActiveEateries()) }
      : { jobs: rankByProximity(Store.getActiveJobs()), eateries: rankByProximity(Store.getActiveEateries()) };
  }

  // 1. Pop-Up Detail Loker
  window.openJobDetail = (jobId) => {
    const job = Store.getJobs().find((j) => String(j.id) === String(jobId));
    if (!job) return;
    activeJobId = job.id;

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
      ? `${rp(gajiMin)} – ${rp(gajiMax)} / bulan`
      : `${rp(gajiMax)} / bulan`;

    const emp = getEmployerData(job);
    const reqList = Array.isArray(job.syarat) ? job.syarat : ['Minimal SMA/SMK', 'Jujur & komunikatif'];
    const fasList = Array.isArray(job.fasilitas) ? job.fasilitas : ['BPJS Lengkap', 'Seragam Kerja'];
    const nearby = getNearbyRecommendations(job, 'job');

    if (titleEl) titleEl.textContent = job.judul || 'Detail Lowongan';
    if (compEl) {
      compEl.innerHTML = `${escapeHtml(emp.nama)} · ${escapeHtml(job.area || 'Samarinda')} <span class="status-badge" style="margin-left:6px;">✓ Terverifikasi</span>`;
    }

    bodyEl.innerHTML = `
      <img src="${escapeHtml(getItemThumb(job, 'loker'))}" onerror="this.onerror=null;this.src='${SAFE_IMG.loker}'" alt="${escapeHtml(job.judul)}" style="width:100%;height:155px;object-fit:cover;border-radius:12px;margin-bottom:12px;">

      <div class="job-salary-highlight-card">
        <div>
          <div style="font-size:0.74rem;color:var(--clr-text-sec);font-weight:700;">ESTIMASI GAJI BULANAN</div>
          <div style="font-size:1.25rem;font-weight:800;color:var(--clr-orange-dark);">${gajiText}</div>
        </div>
        <span class="job-umk-pill">${umkBadge}</span>
      </div>

      <p style="font-size:0.86rem;color:var(--clr-text-sec);line-height:1.55;margin-bottom:12px;">
        ${escapeHtml(job.deskripsi || 'Melaksanakan operasional harian sesuai standar perusahaan di Samarinda.')}
      </p>

      <h4 style="margin-bottom:6px;">Persyaratan</h4>
      <ul style="padding-left:18px;font-size:0.85rem;color:var(--clr-text-sec);margin-bottom:12px;">
        ${reqList.map((r) => `<li style="margin-bottom:4px;">${escapeHtml(r)}</li>`).join('')}
      </ul>

      <h4 style="margin-bottom:6px;">Fasilitas &amp; Tunjangan</h4>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
        ${fasList.map((f) => `<span class="radar-pill">✓ ${escapeHtml(f)}</span>`).join('')}
      </div>

      <div style="background:var(--clr-bg);border:1.5px solid var(--clr-border);border-radius:12px;padding:12px 14px;margin-bottom:14px;">
        <div style="font-size:0.76rem;font-weight:800;color:var(--clr-primary-dark);margin-bottom:8px;">
          📍 REKOMENDASI KOS &amp; WARUNG TERDEKAT (${escapeHtml(job.area)})
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;font-size:0.8rem;">
          <div>
            <strong style="display:block;margin-bottom:4px;">🏠 Kos Terdekat:</strong>
            ${nearby.housings.map((h) => `
              <div style="padding:4px 0;border-bottom:1px dashed var(--clr-border);cursor:pointer;" onclick="closeJobModal();switchDirectoryTab('kos','${escapeHtml(String(h.id))}')">
                <div style="font-weight:700;">${escapeHtml(h.nama)}</div>
                <span style="color:var(--clr-text-sec);">${rp(h.harga)}/bln · ±${h._distKm.toFixed(1)} km</span>
              </div>
            `).join('')}
          </div>
          <div>
            <strong style="display:block;margin-bottom:4px;">🍛 Warung Murah Sekitar:</strong>
            ${nearby.eateries.map((e) => `
              <div style="padding:4px 0;border-bottom:1px dashed var(--clr-border);cursor:pointer;" onclick="closeJobModal();openEateryPanel('${escapeHtml(String(e.id))}')">
                <div style="font-weight:700;">${escapeHtml(e.nama)}</div>
                <span style="color:var(--clr-text-sec);">±${e._distKm.toFixed(1)} km · ${escapeHtml(e.area)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="job-apply-box">
        <div>
          <div style="font-size:0.72rem;font-weight:800;color:var(--clr-text-sec);">KONTAK HRD</div>
          <div style="font-size:0.92rem;font-weight:800;">+${escapeHtml(emp.kontak)}</div>
        </div>
        <button type="button" class="btn btn-outline btn-sm" onclick="navigator.clipboard?.writeText('${escapeHtml(emp.kontak)}');this.textContent='✓ Tersalin'">
          Salin Nomor
        </button>
      </div>

      <div class="job-modal-footer-clean" style="flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" style="flex:1;" onclick="closeJobModal();switchDirectoryTab('loker','${escapeHtml(String(job.id))}')">
          📝 Isi Form Lamaran
        </button>
        <button type="button" class="btn btn-outline" onclick="switchDirectoryTab('beranda');applyJobToRouteAndCalc('${escapeHtml(String(job.id))}')">
          🧮 Simulasi Gaji &amp; Rute
        </button>
        <button type="button" class="btn btn-ghost btn-sm" onclick="openReportModal('${escapeHtml(String(job.id))}')">
          🚩 Laporkan
        </button>
      </div>
    `;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    renderJobsSection();
  };

  // 2. Multi-Tab Direktori Penuh (Loker | Kos & Kontrakan | Warung Makan)
  const dirFilterState = { keyword: '', area: '' };

  function renderDirectoryCards(tabName) {
    const gridBox = document.getElementById('dir-full-grid');
    if (!gridBox) return;

    const kw = dirFilterState.keyword.trim().toLowerCase();
    const areaFilter = dirFilterState.area;

    if (tabName === 'loker') {
      const jobs = Store.getActiveJobs().filter((j) => {
        const emp = getEmployerData(j);
        const matchKw = !kw || j.judul.toLowerCase().includes(kw) || emp.nama.toLowerCase().includes(kw) || (j.sektor || '').toLowerCase().includes(kw);
        const matchArea = !areaFilter || j.area === areaFilter;
        return matchKw && matchArea;
      });

      gridBox.innerHTML = jobs.length
        ? jobs.map((job) => {
            const emp = getEmployerData(job);
            return `
              <article class="dir-card">
                <div>
                  <img src="${escapeHtml(getItemThumb(job, 'loker'))}" onerror="this.onerror=null;this.src='${SAFE_IMG.loker}'" alt="${escapeHtml(job.judul)}" style="width:100%;height:150px;object-fit:cover;border-radius:10px;margin-bottom:10px;">
                  <span class="status-badge">${escapeHtml(job.sektor || 'Umum')} · ${escapeHtml(job.area || 'Samarinda')}</span>
                  <h3 style="margin:8px 0 4px;">${escapeHtml(job.judul)}</h3>
                  <div style="font-size:0.84rem;color:var(--clr-text-sec);">${escapeHtml(emp.nama)}</div>
                  <div style="font-size:1.1rem;font-weight:800;color:var(--clr-orange-dark);margin-top:8px;">${rp(job.gaji_max || job.gaji_min)} / bln</div>
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="switchDirectoryTab('loker', '${escapeHtml(String(job.id))}')">📝 Detail &amp; Lamar</button>
                  <button type="button" class="btn btn-ghost btn-sm" title="Laporkan" onclick="openReportModal('${escapeHtml(String(job.id))}')">🚩</button>
                </div>
              </article>
            `;
          }).join('')
        : '<div class="empty-state"><h3>Tidak ada loker cocok dengan filter pencarian.</h3></div>';
    }

    if (tabName === 'kos') {
      const housings = Store.getActiveHousings().filter((h) => {
        const matchKw = !kw || h.nama.toLowerCase().includes(kw) || (h.tipe || '').toLowerCase().includes(kw);
        const matchArea = !areaFilter || h.area === areaFilter;
        return matchKw && matchArea;
      });

      gridBox.innerHTML = housings.length
        ? housings.map((h) => {
            const sisa = Store.getSisaKamar(h);
            return `
              <article class="dir-card">
                <div>
                  <div style="position:relative;margin-bottom:10px;">
                    <img src="${escapeHtml(getItemThumb(h, 'kos'))}" onerror="this.onerror=null;this.src='${SAFE_IMG.kos}'" alt="${escapeHtml(h.nama)}" style="width:100%;height:150px;object-fit:cover;border-radius:10px;">
                    <span style="position:absolute;top:8px;right:8px;background:rgba(15,23,42,0.88);color:#fb923c;font-size:0.72rem;font-weight:800;padding:4px 10px;border-radius:999px;">
                      ${sisa > 0 ? `🚪 Sisa ${sisa} kamar` : '❌ Penuh'}
                    </span>
                  </div>
                  <span class="status-badge">${escapeHtml((h.tipe || 'Campur').toUpperCase())} · ${escapeHtml(h.area)}</span>
                  <h3 style="margin:8px 0 4px;">${escapeHtml(h.nama)}</h3>
                  <div style="font-size:0.84rem;color:var(--clr-text-sec);">${escapeHtml(h.alamat || h.area || '')}</div>
                  <div style="font-size:1.1rem;font-weight:800;color:var(--clr-orange-dark);margin-top:8px;">${rp(h.harga)} / bln</div>
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="switchDirectoryTab('kos', '${escapeHtml(String(h.id))}')">
                    🏠 Detail &amp; Booking
                  </button>
                  <button type="button" class="btn btn-outline btn-sm" onclick="useHousingInCalc('${escapeHtml(String(h.id))}')">
                    + Kalkulator
                  </button>
                </div>
              </article>
            `;
          }).join('')
        : '<div class="empty-state"><h3>Tidak ada kos cocok dengan filter pencarian.</h3></div>';
    }

    if (tabName === 'warung') {
      const eateries = Store.getActiveEateries().filter((e) => {
        const matchKw = !kw || e.nama.toLowerCase().includes(kw);
        const matchArea = !areaFilter || e.area === areaFilter;
        return matchKw && matchArea;
      });

      gridBox.innerHTML = eateries.length
        ? eateries.map((e) => {
            const menus = Store.getMenuByEatery(e.id);
            const avgPrice = menus.length > 0
              ? Math.round(menus.reduce((acc, m) => acc + Number(m.harga || 0), 0) / menus.length)
              : 15000;
            return `
              <article class="dir-card">
                <div>
                  <img src="${escapeHtml(getItemThumb(e, 'warung'))}" onerror="this.onerror=null;this.src='${SAFE_IMG.warung}'" alt="${escapeHtml(e.nama)}" style="width:100%;height:150px;object-fit:cover;border-radius:10px;margin-bottom:10px;">
                  <span class="status-badge">⭐ ${escapeHtml(String(e.rating || '4.6'))} · ${escapeHtml(e.area)}</span>
                  <h3 style="margin:8px 0 4px;">${escapeHtml(e.nama)}</h3>
                  <div style="font-size:0.84rem;color:var(--clr-text-sec);">Buka: ${escapeHtml(e.jam_buka || '07.00 – 21.00')} · ${menus.length} menu</div>
                  <div style="font-size:1.05rem;font-weight:800;color:var(--clr-orange-dark);margin-top:8px;">Rata-rata ${rp(avgPrice)} / item</div>
                </div>
                <button type="button" class="btn btn-primary btn-sm btn-block" onclick="openEateryPanel('${escapeHtml(String(e.id))}')">
                  🍛 Pilih Menu &amp; Hitung Total
                </button>
              </article>
            `;
          }).join('')
        : '<div class="empty-state"><h3>Tidak ada warung cocok dengan filter pencarian.</h3></div>';
    }
  }

  window.switchDirectoryTab = (tabName, focusItemId = null) => {
    const dirSection = document.getElementById('directory-tab-view');
    const homeSections = document.querySelectorAll('#main-content > section:not(#directory-tab-view), #search-bar');
    if (!dirSection) return;

    if (tabName === 'beranda') {
      dirSection.hidden = true;
      homeSections.forEach((sec) => { sec.style.display = ''; });
      window.dispatchEvent(new Event('resize'));
      return;
    }

    dirFilterState.keyword = '';
    dirFilterState.area = '';

    homeSections.forEach((sec) => { sec.style.display = 'none'; });
    dirSection.hidden = false;

    document.querySelectorAll('[data-dir-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.dirTab === tabName);
    });

    const headerBox = document.getElementById('dir-header-box');
    const focusBox = document.getElementById('dir-focus-detail');
    if (!headerBox || !focusBox) return;

    focusBox.hidden = true;
    focusBox.innerHTML = '';

    const areaOptions = ['Samarinda Kota', 'Samarinda Ulu', 'Gunung Kelua', 'Samarinda Seberang', 'Sungai Pinang']
      .map((a) => `<option value="${a}">${a}</option>`)
      .join('');

    const filterHtml = `
      <div class="dir-filter-bar" style="width:100%;margin-top:12px;margin-bottom:0;">
        <input type="search" id="dir-search-kw" class="form-control" placeholder="Cari nama, sektor, atau kata kunci..." autocomplete="off" />
        <select id="dir-search-area" class="form-select">
          <option value="">Semua Area Samarinda</option>
          ${areaOptions}
        </select>
      </div>
    `;

    /* ─── TAB LOKER ── */
    if (tabName === 'loker') {
      const jobs = Store.getActiveJobs();
      headerBox.innerHTML = `
        <div style="width:100%;">
          <span class="section-label">Direktori Penuh · Lowongan Kerja</span>
          <h2 class="section-title">Semua Loker di Samarinda (${jobs.length})</h2>
          <p class="section-desc">Pilih loker untuk melihat profil resmi perusahaan dan mengisi formulir lamaran langsung di halaman ini.</p>
          ${filterHtml}
        </div>
      `;

      if (focusItemId) {
        const job = jobs.find((j) => String(j.id) === String(focusItemId));
        if (job) {
          const nearby = getNearbyRecommendations(job, 'job');
          const emp = getEmployerData(job);
          const reqList = Array.isArray(job.syarat) ? job.syarat : ['Minimal SMA/SMK', 'Jujur & teliti'];
          const fasList = Array.isArray(job.fasilitas) ? job.fasilitas : ['BPJS Kesehatan', 'Uang Makan'];

          focusBox.hidden = false;
          focusBox.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px;align-items:start;">
              <div>
                <img src="${escapeHtml(getItemThumb(job, 'loker'))}" onerror="this.onerror=null;this.src='${SAFE_IMG.loker}'" alt="${escapeHtml(job.judul)}" style="width:100%;height:190px;object-fit:cover;border-radius:12px;margin-bottom:12px;">
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
                  <span class="status-badge">✓ Terverifikasi</span>
                  <span class="status-badge">${escapeHtml(job.sektor)} · ${escapeHtml(job.jenis || 'Penuh Waktu')}</span>
                  <span class="status-badge">${escapeHtml(job.area)}</span>
                </div>
                <h3 style="font-size:1.45rem;margin:4px 0;">${escapeHtml(job.judul)}</h3>
                <div style="font-weight:700;color:var(--clr-text-sec);margin-bottom:12px;">${escapeHtml(emp.nama)}</div>

                <div style="background:var(--clr-bg);padding:14px;border-radius:12px;border:1px solid var(--clr-border);margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                  <div>
                    <div style="font-size:0.72rem;font-weight:800;color:var(--clr-text-sec);">ESTIMASI GAJI BULANAN</div>
                    <div style="font-size:1.25rem;font-weight:800;color:var(--clr-orange-dark);">${rp(job.gaji_min)} – ${rp(job.gaji_max)}</div>
                  </div>
                  ${job.batas_lamaran ? `<span class="radar-pill">Batas Lamaran: ${escapeHtml(job.batas_lamaran)}</span>` : ''}
                </div>

                <h4 style="margin-bottom:6px;">Identitas &amp; Kontak Resmi Perusahaan</h4>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:14px;font-size:0.82rem;">
                  <div style="background:var(--clr-bg);padding:10px;border-radius:10px;border:1px solid var(--clr-border);">
                    <span style="color:var(--clr-text-sec);display:block;font-size:0.72rem;">Nama Perusahaan</span>
                    <strong>${escapeHtml(emp.nama)}</strong>
                  </div>
                  <div style="background:var(--clr-bg);padding:10px;border-radius:10px;border:1px solid var(--clr-border);">
                    <span style="color:var(--clr-text-sec);display:block;font-size:0.72rem;">Alamat Lengkap</span>
                    <strong>${escapeHtml(emp.alamat)}</strong>
                  </div>
                  <div style="background:var(--clr-bg);padding:10px;border-radius:10px;border:1px solid var(--clr-border);">
                    <span style="color:var(--clr-text-sec);display:block;font-size:0.72rem;">Email HRD</span>
                    <strong>${escapeHtml(emp.email)}</strong>
                  </div>
                  <div style="background:var(--clr-bg);padding:10px;border-radius:10px;border:1px solid var(--clr-border);">
                    <span style="color:var(--clr-text-sec);display:block;font-size:0.72rem;">No. Telepon / WhatsApp</span>
                    <strong>+${escapeHtml(emp.kontak)}</strong>
                  </div>
                </div>

                <h4 style="margin-bottom:4px;">Deskripsi Pekerjaan</h4>
                <p style="font-size:0.86rem;color:var(--clr-text-sec);line-height:1.55;margin-bottom:12px;">${escapeHtml(job.deskripsi || '')}</p>

                <h4 style="margin-bottom:6px;">Fasilitas &amp; Tunjangan Kerja</h4>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
                  ${fasList.map((f) => `<span class="radar-pill">✓ ${escapeHtml(f)}</span>`).join('')}
                </div>

                <h4 style="margin-bottom:6px;">Kualifikasi &amp; Persyaratan</h4>
                <ul style="padding-left:18px;font-size:0.85rem;color:var(--clr-text-sec);margin-bottom:12px;">
                  ${reqList.map((r) => `<li style="margin-bottom:4px;">${escapeHtml(r)}</li>`).join('')}
                </ul>

                <div style="background:var(--clr-bg);padding:12px;border-radius:10px;border:1px solid var(--clr-border);margin-bottom:12px;font-size:0.8rem;">
                  <strong style="display:block;margin-bottom:4px;">📍 Rekomendasi Terdekat dari ${escapeHtml(job.area)}:</strong>
                  • Kos: ${nearby.housings.map((h) => `<a href="#" onclick="event.preventDefault();switchDirectoryTab('kos','${escapeHtml(String(h.id))}')"><strong>${escapeHtml(h.nama)}</strong> (${rp(h.harga)})</a>`).join(', ')}<br>
                  • Warung: ${nearby.eateries.map((e) => `<a href="#" onclick="event.preventDefault();openEateryPanel('${escapeHtml(String(e.id))}')"><strong>${escapeHtml(e.nama)}</strong></a>`).join(', ')}
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-primary btn-sm" onclick="applyJobToRouteAndCalc('${escapeHtml(String(job.id))}')">🧮 Hitung Gaji &amp; Rute</button>
                  <button type="button" class="btn btn-outline btn-sm" onclick="openReportModal('${escapeHtml(String(job.id))}')">🚩 Laporkan Loker</button>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('dir-focus-detail').hidden=true">Tutup Detail</button>
                </div>
              </div>

              <form novalidate onsubmit="submitInlineJobApplication(event, '${escapeHtml(job.judul)}', '${escapeHtml(emp.nama)}', '${escapeHtml(String(job.id))}')" style="background:var(--clr-bg);padding:20px;border-radius:16px;border:1.5px solid var(--clr-border);border-top:4px solid var(--clr-orange-dark);">
                <span class="status-badge" style="margin-bottom:8px;">FORMULIR LAMARAN</span>
                <h4 style="font-size:1.2rem;margin-bottom:4px;">Lamar Posisi Ini</h4>
                <p style="font-size:0.8rem;color:var(--clr-text-sec);margin-bottom:14px;">
                  Lengkapi biodata &amp; unggah CV Anda. Data lamaran diteruskan ke <strong>${escapeHtml(emp.email)}</strong> &amp; tercatat di sistem Admin.
                </p>
                <div style="display:flex;flex-direction:column;gap:10px;">
                  <input type="text" name="nama" class="form-control" required minlength="3" placeholder="Nama Lengkap (min. 3 huruf) *">
                  <input type="text" name="asal" class="form-control" required minlength="2" placeholder="Daerah / Kota Asal (Cth: Bontang) *">
                  <select name="pendidikan" class="form-select" required>
                    <option value="">-- Pilih Status / Pendidikan Anda --</option>
                    <option value="Fresh Graduate SMA/SMK">Fresh Graduate SMA / SMK</option>
                    <option value="Diploma (D3)">Diploma (D3)</option>
                    <option value="Sarjana (S1)">Sarjana (S1)</option>
                    <option value="Berpengalaman Kerja">Berpengalaman Kerja</option>
                  </select>
                  <input type="tel" name="wa" class="form-control" required placeholder="No. WhatsApp Aktif (08xx / 628xx) *">
                  <input type="email" name="email_pelamar" class="form-control" required placeholder="Email Pelamar (nama@email.com) *">
                  <label style="font-size:0.78rem;font-weight:700;">Upload File CV Lamaran (PDF / DOC / DOCX, maks. 5 MB):</label>
                  <input type="file" name="cv_file" accept=".pdf,.doc,.docx" class="form-control" style="padding:8px;border-style:dashed;">
                  <textarea name="catatan" rows="2" class="form-control" maxlength="400" placeholder="Pengalaman kerja singkat / keahlian (opsional)"></textarea>
                  <div class="auth-error-alert inline-form-error" hidden></div>
                  <button type="submit" class="btn btn-primary btn-block">Kirim Lamaran Sekarang →</button>
                </div>
              </form>
            </div>
          `;
        }
      }
    }

    /* ─── TAB KOS & KONTRAKAN ─────── */
    if (tabName === 'kos') {
      const housings = Store.getActiveHousings();
      headerBox.innerHTML = `
        <div style="width:100%;">
          <span class="section-label">Direktori Penuh · Hunian Perantau</span>
          <h2 class="section-title">Semua Kos &amp; Kontrakan Samarinda (${housings.length})</h2>
          <p class="section-desc">Setiap hunian menampilkan informasi jumlah kamar kosong terkini, peta lokasi, data pemilik, dan form booking kamar.</p>
          ${filterHtml}
        </div>
      `;

      if (focusItemId) {
        const selected = housings.find((h) => String(h.id) === String(focusItemId));
        if (selected) {
          const facs = Array.isArray(selected.fasilitas) ? selected.fasilitas : ['Kasur & Lemari', 'WiFi Kencang', 'Kamar Mandi Dalam', 'Parkir Motor'];
          const sisaKamar = Store.getSisaKamar(selected);
          const pemilikNama = selected.pemilik || selected.owner_name || 'Pengelola ' + selected.nama;
          const pemilikWa = selected.wa || selected.kontak || '0813-4700-9911';
          const lat = selected.lat || -0.4948;
          const lng = selected.lng || 117.1436;
          const nearby = getNearbyRecommendations(selected, 'kos');
          const todayStr = getRelativeDate(0);

          focusBox.hidden = false;
          focusBox.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px;align-items:start;">
              <div>
                <img src="${escapeHtml(getItemThumb(selected, 'kos'))}" onerror="this.onerror=null;this.src='${SAFE_IMG.kos}'" alt="${escapeHtml(selected.nama)}" style="width:100%;height:210px;object-fit:cover;border-radius:12px;margin-bottom:12px;">
                <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                  <span class="status-badge">Tipe: ${escapeHtml((selected.tipe || 'Campur').toUpperCase())} · ${escapeHtml(selected.area)}</span>
                  <span style="background:rgba(249,115,22,0.16);color:var(--clr-orange-dark);padding:4px 12px;border-radius:999px;font-size:0.78rem;font-weight:800;">
                    ${sisaKamar > 0 ? `🚪 Tersedia ${sisaKamar} Kamar Kosong` : '❌ Kamar Penuh'}
                  </span>
                </div>
                <h3 style="font-size:1.4rem;margin:8px 0 4px;">${escapeHtml(selected.nama)}</h3>
                <p style="font-size:0.86rem;color:var(--clr-text-sec);">${escapeHtml(selected.alamat || selected.area)}</p>
                <div style="font-size:1.3rem;font-weight:800;color:var(--clr-orange-dark);margin:8px 0 12px;">${rp(selected.harga)} / bulan</div>

                <h4 style="margin-bottom:6px;">Fasilitas Kamar</h4>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
                  ${facs.map((f) => `<span class="radar-pill">✓ ${escapeHtml(f)}</span>`).join('')}
                </div>

                <div style="background:var(--clr-bg);border:1px solid var(--clr-border);border-radius:10px;padding:12px;margin-bottom:14px;">
                  <div style="font-size:0.72rem;font-weight:800;color:var(--clr-text-sec);">DATA PEMILIK / PENGELOLA KOS</div>
                  <div style="font-weight:800;font-size:0.95rem;margin-top:2px;">👤 ${escapeHtml(pemilikNama)}</div>
                  <div style="font-size:0.84rem;color:var(--clr-text-sec);">📱 WhatsApp: <strong>+${escapeHtml(pemilikWa)}</strong></div>
                </div>

                <h4 style="margin-bottom:6px;">Peta Lokasi (${escapeHtml(selected.area)})</h4>
                <iframe
                  title="Peta ${escapeHtml(selected.nama)}"
                  width="100%"
                  height="180"
                  style="border:1.5px solid var(--clr-border);border-radius:10px;"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01}%2C${lat - 0.01}%2C${lng + 0.01}%2C${lat + 0.01}&layer=mapnik&marker=${lat}%2C${lng}">
                </iframe>
              </div>

              <div style="display:flex;flex-direction:column;gap:14px;">
                <div style="background:var(--clr-bg);border:1px solid var(--clr-border);border-radius:12px;padding:14px;font-size:0.82rem;">
                  <strong style="display:block;color:var(--clr-primary-dark);margin-bottom:6px;">🔗 Loker &amp; Warung Terdekat dari Kos Ini:</strong>
                  • Loker: ${nearby.jobs.map((j) => `${escapeHtml(j.judul)} (${rp(j.gaji_max)})`).join(' · ')}<br>
                  • Warung: ${nearby.eateries.map((e) => `${escapeHtml(e.nama)}`).join(' · ')}
                </div>

                <form novalidate onsubmit="submitInlineKosBooking(event, '${escapeHtml(selected.nama)}', ${Number(selected.harga || 0)}, '${escapeHtml(String(selected.id))}')" style="background:var(--clr-bg);padding:18px;border-radius:14px;border:1.5px solid var(--clr-border);">
                  <h4 style="margin-bottom:4px;">🏠 Form Booking Kamar Kos</h4>
                  <p style="font-size:0.8rem;color:var(--clr-text-sec);margin-bottom:12px;">Pesan 1 dari <strong>${sisaKamar} kamar kosong</strong> di ${escapeHtml(selected.nama)}.</p>
                  <div style="display:flex;flex-direction:column;gap:10px;">
                    <input type="text" name="nama" class="form-control" required minlength="3" placeholder="Nama Lengkap Penyewa (min. 3 huruf) *">
                    <input type="tel" name="wa" class="form-control" required placeholder="Nomor WhatsApp Aktif (08xx / 628xx) *">
                    <label style="font-size:0.78rem;font-weight:700;">Tanggal Mulai Masuk (hari ini atau mendatang):</label>
                    <input type="date" name="tgl_masuk" class="form-control" min="${todayStr}" value="${todayStr}" required>
                    <select name="durasi" class="form-select" required>
                      <option value="1">Durasi Sewa: 1 Bulan (${rp(selected.harga)})</option>
                      <option value="3">Durasi Sewa: 3 Bulan (${rp(Number(selected.harga) * 3)})</option>
                      <option value="6">Durasi Sewa: 6 Bulan (${rp(Number(selected.harga) * 6)})</option>
                    </select>
                    <textarea name="catatan" rows="2" class="form-control" maxlength="300" placeholder="Catatan untuk pemilik (misal: bawa motor, jam survei)"></textarea>
                    <div class="auth-error-alert inline-form-error" hidden></div>
                    <button type="submit" class="btn btn-primary btn-block" ${sisaKamar <= 0 ? 'disabled' : ''}>
                      ${sisaKamar > 0 ? 'Kirim Booking Kamar Sekarang' : 'Kamar Penuh'}
                    </button>
                  </div>
                </form>

                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-outline btn-sm" style="flex:1;" onclick="useHousingInCalc('${escapeHtml(String(selected.id))}')">🧮 Pakai Harga di Kalkulator</button>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('dir-focus-detail').hidden=true">Tutup Detail</button>
                </div>
              </div>
            </div>
          `;
        }
      }
    }

    /* ─── TAB WARUNG MAKAN ──────────────────────────────────── */
    if (tabName === 'warung') {
      const eateries = Store.getActiveEateries();
      headerBox.innerHTML = `
        <div style="width:100%;">
          <span class="section-label">Direktori Penuh · Kuliner Hemat</span>
          <h2 class="section-title">Semua Warung Makan Samarinda (${eateries.length})</h2>
          <p class="section-desc">Pilih warung untuk memilih menu makanan &amp; minuman serta mengirim total biayanya ke kalkulator.</p>
          ${filterHtml}
        </div>
      `;
    }

    renderDirectoryCards(tabName);

    document.getElementById('dir-search-kw')?.addEventListener('input', (e) => {
      dirFilterState.keyword = e.target.value;
      renderDirectoryCards(tabName);
    });
    document.getElementById('dir-search-area')?.addEventListener('change', (e) => {
      dirFilterState.area = e.target.value;
      renderDirectoryCards(tabName);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 3. Pop-Up Menu Warung (Terpusat di tengah layar + Hitung Total + Kirim ke Kalkulator)
  let qtyState = {};
  let activeMealFreq = 2;

  function updateWarungTotalSummary() {
    const menus = window._warungMenus || [];
    let totalCount = 0;
    let totalPrice = 0;
    const pickedLines = [];

    menus.forEach((m, i) => {
      const q = qtyState[i] || 0;
      if (q > 0) {
        totalCount += q;
        const sub = q * Number(m.harga || 0);
        totalPrice += sub;
        pickedLines.push(`${q}x ${escapeHtml(m.nama)} (${rp(sub)})`);
      }
    });

    const breakdownEl = document.getElementById('warung-selected-breakdown');
    const countEl = document.getElementById('warung-total-count');
    const priceEl = document.getElementById('warung-total-price');
    const monthlyEl = document.getElementById('warung-monthly-price');
    const applyBtn = document.getElementById('btn-sync-warung-calc');

    if (breakdownEl) {
      breakdownEl.innerHTML = pickedLines.length > 0
        ? `<strong>Dipilih:</strong> ${pickedLines.join(' · ')}`
        : 'Belum ada menu yang dipilih.';
    }
    if (countEl) countEl.textContent = String(totalCount);
    if (priceEl) priceEl.textContent = rp(totalPrice);
    if (monthlyEl) monthlyEl.textContent = `${rp(totalPrice * activeMealFreq * 30)} / bln`;
    if (applyBtn) applyBtn.disabled = totalPrice <= 0;

    window._lastWarungOnceTotal = totalPrice;
  }

  window.openEateryPanel = (eateryId) => {
    const eatery = Store.getEateries().find((e) => String(e.id) === String(eateryId));
    if (!eatery) return;

    const panel = document.getElementById('eatery-panel');
    const backdrop = document.getElementById('eatery-panel-backdrop');
    const titleEl = document.getElementById('eatery-panel-title');
    const metaEl = document.getElementById('eatery-panel-meta');
    const bodyEl = document.getElementById('eatery-panel-body');
    if (!panel || !bodyEl) return;

    const rawMenus = typeof Store.getMenuByEatery === 'function'
      ? Store.getMenuByEatery(eatery.id)
      : [];

    const menus = rawMenus.length > 0
      ? rawMenus.map((m) => ({ nama: m.nama, harga: Number(m.harga || 0), kelompok: m.kelompok || 'menu' }))
      : [
          { nama: 'Nasi Ayam Geprek + Lalapan', harga: 15000, kelompok: 'makanan' },
          { nama: 'Nasi Campur Sayur + Telur', harga: 12000, kelompok: 'makanan' },
          { nama: 'Es Teh Manis / Teh Hangat', harga: 4000, kelompok: 'minuman' }
        ];

    qtyState = {};
    activeMealFreq = 2;
    menus.forEach((_, i) => { qtyState[i] = 0; });

    if (titleEl) titleEl.textContent = eatery.nama;
    if (metaEl) metaEl.textContent = `${eatery.area} · Jam buka ${eatery.jam_buka || '07.00 – 21.00'}`;

    bodyEl.innerHTML = `
      <img src="${escapeHtml(getItemThumb(eatery, 'warung'))}" onerror="this.onerror=null;this.src='${SAFE_IMG.warung}'" alt="${escapeHtml(eatery.nama)}" style="width:100%;height:135px;object-fit:cover;border-radius:10px;margin-bottom:10px;">
      <p style="font-size:0.82rem;color:var(--clr-text-sec);margin-bottom:10px;">
        Atur jumlah makanan/minuman dengan tombol <strong>+ / −</strong>, lalu terapkan estimasinya langsung ke kalkulator biaya hidup.
      </p>
      <div>
        ${menus.map((m, i) => `
          <div class="eatery-menu-item-row">
            <div>
              <strong style="display:block;font-size:0.88rem;">${escapeHtml(m.nama)}</strong>
              <span style="font-size:0.8rem;color:var(--clr-orange-dark);font-weight:700;">${rp(m.harga)}</span>
            </div>
            <div class="qty-stepper">
              <button type="button" class="qty-btn" aria-label="Kurangi ${escapeHtml(m.nama)}" onclick="changeWarungQty(${i}, -1)">−</button>
              <strong id="warung-qty-${i}" style="min-width:20px;text-align:center;">0</strong>
              <button type="button" class="qty-btn" aria-label="Tambah ${escapeHtml(m.nama)}" onclick="changeWarungQty(${i}, 1)">+</button>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="eatery-live-total-bar">
        <div id="warung-selected-breakdown" style="font-size:0.78rem;color:var(--clr-text-sec);margin-bottom:8px;padding-bottom:6px;border-bottom:1px dashed var(--clr-border);">
          Belum ada menu yang dipilih.
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:0.78rem;font-weight:700;">Frekuensi makan/hari:</span>
          <div style="display:inline-flex;gap:4px;">
            ${[1, 2, 3].map((n) => `
              <button type="button" class="chip ${n === 2 ? 'active' : ''}" data-meal-freq="${n}" style="min-height:28px;padding:2px 10px;font-size:0.75rem;" onclick="setWarungMealFreq(${n})">${n}x</button>
            `).join('')}
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <span style="font-size:0.82rem;font-weight:700;">Total Sekali Pesan (<span id="warung-total-count">0</span> item)</span>
          <strong id="warung-total-price" style="font-size:1.15rem;color:var(--clr-orange-dark);">Rp 0</strong>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;color:var(--clr-text-sec);margin-bottom:12px;">
          <span>Estimasi bulanan (30 hari):</span>
          <strong id="warung-monthly-price">Rp 0 / bln</strong>
        </div>
        <button type="button" id="btn-sync-warung-calc" class="btn btn-primary btn-block" disabled onclick="applyWarungSelectionToCalc('${escapeHtml(eatery.nama)}')">
          🧮 Terapkan ke Kalkulator
        </button>
      </div>
    `;

    window._warungMenus = menus;
    window._lastWarungOnceTotal = 0;
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    backdrop?.classList.add('open');
  };

  window.setWarungMealFreq = (freq) => {
    activeMealFreq = Math.max(1, Math.min(3, Number(freq) || 2));
    document.querySelectorAll('[data-meal-freq]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.mealFreq) === activeMealFreq);
    });
    updateWarungTotalSummary();
  };

  window.changeWarungQty = (idx, delta) => {
    const next = Math.max(0, (qtyState[idx] || 0) + delta);
    qtyState[idx] = next;
    const qtyEl = document.getElementById(`warung-qty-${idx}`);
    if (qtyEl) qtyEl.textContent = String(next);
    updateWarungTotalSummary();
  };

  window.applyWarungSelectionToCalc = (eateryName) => {
    const onceTotal = Number(window._lastWarungOnceTotal || 0);
    if (onceTotal <= 0) {
      showToast('Pilih minimal 1 menu terlebih dahulu.', 'warn');
      return;
    }
    window.switchDirectoryTab('beranda');
    autofillFromMealPackage(onceTotal * activeMealFreq, eateryName, activeMealFreq);
    window.closeEateryPanel();
    showToast(`Paket makan ${eateryName} (${activeMealFreq}x/hari) masuk ke kalkulator.`, 'success');
    document.getElementById('kalkulator')?.scrollIntoView({ behavior: 'smooth' });
  };

  // 4. Validasi & Simpan Form Lamaran Kerja & Booking Kamar Kos ke localStorage
  window.submitInlineJobApplication = (e, jobTitle, company, jobId = null) => {
    e.preventDefault();
    const form = e.target;
    clearFormFieldErrors(form);

    const namaEl = form.querySelector('[name="nama"]');
    const asalEl = form.querySelector('[name="asal"]');
    const pendEl = form.querySelector('[name="pendidikan"]');
    const waEl = form.querySelector('[name="wa"]');
    const emailEl = form.querySelector('[name="email_pelamar"]');
    const cvInput = form.querySelector('[name="cv_file"]');
    const catatanEl = form.querySelector('[name="catatan"]');

    const nama = namaEl?.value.trim() || '';
    const asal = asalEl?.value.trim() || '';
    const pendidikan = pendEl?.value || '';
    const wa = waEl?.value.trim() || '';
    const emailPelamar = emailEl?.value.trim() || '';
    const catatan = catatanEl?.value.trim() || '-';

    if (nama.length < 3) {
      setFormFieldError(form, namaEl, 'Nama lengkap minimal 3 karakter.');
      return;
    }
    if (asal.length < 2) {
      setFormFieldError(form, asalEl, 'Daerah / kota asal wajib diisi.');
      return;
    }
    if (!pendidikan) {
      setFormFieldError(form, pendEl, 'Pilih status / pendidikan terakhir Anda.');
      return;
    }
    if (!isValidWaPhone(wa)) {
      setFormFieldError(form, waEl, 'Nomor WhatsApp harus valid (awalan 08 atau 628, 10–14 digit).');
      return;
    }
    if (!isValidEmail(emailPelamar)) {
      setFormFieldError(form, emailEl, 'Format email pelamar tidak valid.');
      return;
    }

    const cvFile = cvInput?.files?.[0];
    let cvName = 'Tidak melampirkan file';
    if (cvFile) {
      const extOk = /\.(pdf|doc|docx)$/i.test(cvFile.name);
      if (!extOk) {
        setFormFieldError(form, cvInput, 'File CV harus berformat PDF, DOC, atau DOCX.');
        return;
      }
      if (cvFile.size > 5 * 1024 * 1024) {
        setFormFieldError(form, cvInput, 'Ukuran file CV maksimal 5 MB.');
        return;
      }
      cvName = `${cvFile.name} (${Math.max(1, Math.round(cvFile.size / 1024))} KB)`;
    }

    Store.addApplication({
      job_id: jobId,
      job_title: jobTitle,
      company,
      nama,
      asal,
      wa,
      email_pelamar: emailPelamar,
      pendidikan,
      cv_name: cvName,
      catatan
    });

    if (typeof window.renderAdminSubmissionsTab === 'function') {
      window.renderAdminSubmissionsTab();
    }
    showToast('Lamaran kerja berhasil disimpan & dikirim!', 'success');

    form.innerHTML = `
      <div style="text-align:center;padding:22px 10px;">
        <div style="font-size:2.2rem;margin-bottom:8px;">✅</div>
        <h4 style="margin-bottom:6px;">Lamaran Tersimpan &amp; Terkirim!</h4>
        <p style="font-size:0.84rem;color:var(--clr-text-sec);margin-bottom:14px;">
          Data pelamar atas nama <strong>${escapeHtml(nama)}</strong> (${escapeHtml(asal)}) untuk posisi <strong>${escapeHtml(jobTitle)}</strong> di <strong>${escapeHtml(company)}</strong> sudah masuk ke Panel Admin.
        </p>
        <button type="button" class="btn btn-outline btn-sm" onclick="switchDirectoryTab('loker')">
          Lihat Lowongan Lainnya
        </button>
      </div>
    `;
  };

  window.submitInlineKosBooking = (e, kosName, price, housingId = null) => {
    e.preventDefault();
    const form = e.target;
    clearFormFieldErrors(form);

    const housing = housingId ? Store.getHousings().find((h) => String(h.id) === String(housingId)) : null;
    if (housing && Store.getSisaKamar(housing) <= 0) {
      setFormFieldError(form, null, 'Maaf, kamar pada kos ini sudah penuh.');
      return;
    }

    const namaEl = form.querySelector('[name="nama"]');
    const waEl = form.querySelector('[name="wa"]');
    const tglEl = form.querySelector('[name="tgl_masuk"]');
    const durasiEl = form.querySelector('[name="durasi"]');
    const catatanEl = form.querySelector('[name="catatan"]');

    const nama = namaEl?.value.trim() || '';
    const wa = waEl?.value.trim() || '';
    const tglMasuk = tglEl?.value || '';
    const durasiBulan = Number(durasiEl?.value || 1);
    const catatan = catatanEl?.value.trim() || '-';

    if (nama.length < 3) {
      setFormFieldError(form, namaEl, 'Nama lengkap penyewa minimal 3 karakter.');
      return;
    }
    if (!isValidWaPhone(wa)) {
      setFormFieldError(form, waEl, 'Nomor WhatsApp harus valid (awalan 08 atau 628, 10–14 digit).');
      return;
    }
    if (!tglMasuk) {
      setFormFieldError(form, tglEl, 'Pilih tanggal mulai masuk kos.');
      return;
    }
    const todayStr = getRelativeDate(0);
    if (tglMasuk < todayStr) {
      setFormFieldError(form, tglEl, 'Tanggal mulai masuk tidak boleh tanggal yang sudah lewat.');
      return;
    }

    const totalBayar = Number(price || 0) * durasiBulan;

    Store.addBooking({
      housing_id: housingId,
      kos_name: kosName,
      harga_bulanan: Number(price || 0),
      durasi_bulan: durasiBulan,
      total_bayar: totalBayar,
      tgl_masuk: tglMasuk,
      nama,
      wa,
      catatan
    });

    refreshAllViews();
    showToast('Pemesanan kamar kos tersimpan di sistem!', 'success');

    form.innerHTML = `
      <div style="text-align:center;padding:22px 10px;">
        <div style="font-size:2.2rem;margin-bottom:8px;">🏠✅</div>
        <h4 style="margin-bottom:6px;">Booking Kamar Tercatat!</h4>
        <p style="font-size:0.84rem;color:var(--clr-text-sec);margin-bottom:14px;">
          Pemesanan kamar di <strong>${escapeHtml(kosName)}</strong> (${durasiBulan} bulan · ${rp(totalBayar)}) atas nama <strong>${escapeHtml(nama)}</strong> sudah masuk ke daftar penyewa Admin &amp; sisa kamar diperbarui.
        </p>
        <button type="button" class="btn btn-outline btn-sm" onclick="switchDirectoryTab('kos')">
          Kembali ke Daftar Kos
        </button>
      </div>
    `;
  };

  // 5. Render Tab Admin "Pelamar & Booking Kos"
  window.renderAdminSubmissionsTab = () => {
    const container = document.getElementById('admin-tab-pendaftar');
    if (!container) return;

    const apps = Store.getApplications();
    const bookings = Store.getBookings();

    container.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:24px;">
        <section style="background:var(--clr-card);border:1.5px solid var(--clr-border);border-radius:14px;padding:18px;">
          <div style="margin-bottom:14px;">
            <h3 style="margin:0;">💼 Daftar Pelamar Kerja (${apps.length})</h3>
            <p style="font-size:0.82rem;color:var(--clr-text-sec);margin:2px 0 0;">Data masuk dari formulir lamaran kerja di direktori loker.</p>
          </div>

          ${apps.length === 0
            ? '<p style="font-size:0.86rem;color:var(--clr-text-sec);">Belum ada data pelamar kerja yang masuk.</p>'
            : `<div class="admin-table-wrap">
                <table class="admin-table">
                  <thead>
                    <tr>
                      <th>Pelamar &amp; Asal</th>
                      <th>Posisi Dilamar</th>
                      <th>Kontak &amp; CV</th>
                      <th>Status</th>
                      <th>Aksi Admin</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${apps.map((a) => `
                      <tr>
                        <td>
                          <strong>${escapeHtml(a.nama)}</strong><br>
                          <span style="font-size:0.76rem;color:var(--clr-text-sec);">${escapeHtml(a.asal || '-')} · ${escapeHtml(a.pendidikan || '-')}</span>
                        </td>
                        <td>
                          <strong>${escapeHtml(a.job_title || '-')}</strong><br>
                          <span style="font-size:0.76rem;color:var(--clr-text-sec);">${escapeHtml(a.company || '-')}</span>
                        </td>
                        <td>
                          WA: <strong>${escapeHtml(a.wa || '-')}</strong><br>
                          <span style="font-size:0.75rem;color:var(--clr-text-sec);">CV: ${escapeHtml(a.cv_name || '-')}</span>
                        </td>
                        <td>
                          <span class="status-badge">${escapeHtml((a.status || 'Menunggu').toUpperCase())}</span>
                        </td>
                        <td>
                          <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <button type="button" class="btn btn-primary btn-sm" onclick="updateAdminSubmission('app','${escapeHtml(a.id)}','Diterima')">Terima</button>
                            <button type="button" class="btn btn-outline btn-sm" onclick="updateAdminSubmission('app','${escapeHtml(a.id)}','Ditolak')">Tolak</button>
                          </div>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>`
          }
        </section>

        <section style="background:var(--clr-card);border:1.5px solid var(--clr-border);border-radius:14px;padding:18px;">
          <div style="margin-bottom:14px;">
            <h3 style="margin:0;">🏠 Daftar Penyewa &amp; Booking Kos (${bookings.length})</h3>
            <p style="font-size:0.82rem;color:var(--clr-text-sec);margin:2px 0 0;">Data masuk dari formulir pemesanan kamar kos/kontrakan.</p>
          </div>

          ${bookings.length === 0
            ? '<p style="font-size:0.86rem;color:var(--clr-text-sec);">Belum ada data pemesanan kamar kos yang masuk.</p>'
            : `<div class="admin-table-wrap">
                <table class="admin-table">
                  <thead>
                    <tr>
                      <th>Calon Penyewa</th>
                      <th>Nama Kos &amp; Durasi</th>
                      <th>Tgl Masuk</th>
                      <th>Total Sewa</th>
                      <th>Status</th>
                      <th>Aksi Admin</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${bookings.map((b) => `
                      <tr>
                        <td>
                          <strong>${escapeHtml(b.nama)}</strong><br>
                          <span style="font-size:0.76rem;color:var(--clr-text-sec);">WA: ${escapeHtml(b.wa)}</span>
                        </td>
                        <td>
                          <strong>${escapeHtml(b.kos_name)}</strong><br>
                          <span style="font-size:0.76rem;color:var(--clr-text-sec);">${b.durasi_bulan} Bulan · ${escapeHtml(b.catatan || '-')}</span>
                        </td>
                        <td>${escapeHtml(b.tgl_masuk)}</td>
                        <td style="font-weight:800;color:var(--clr-orange-dark);">${rp(b.total_bayar)}</td>
                        <td>
                          <span class="status-badge">${escapeHtml((b.status || 'Menunggu').toUpperCase())}</span>
                        </td>
                        <td>
                          <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <button type="button" class="btn btn-primary btn-sm" onclick="updateAdminSubmission('booking','${escapeHtml(b.id)}','Dikonfirmasi')">Konfirmasi</button>
                            <button type="button" class="btn btn-outline btn-sm" onclick="updateAdminSubmission('booking','${escapeHtml(b.id)}','Dibatalkan')">Batalkan</button>
                          </div>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>`
          }
        </section>
      </div>
    `;
  };

  window.updateAdminSubmission = (type, id, nextStatus) => {
    if (type === 'app') {
      Store.updateApplicationStatus(id, nextStatus);
    } else {
      Store.updateBookingStatus(id, nextStatus);
    }
    refreshAllViews();
    showToast(`Status diperbarui menjadi ${nextStatus}.`, 'success');
  };

  window.renderAdminSubmissionsTab();
})();