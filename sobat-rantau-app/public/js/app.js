/**
 * Sobat Rantau v2.1 — js/app.js
 * Orkestrator utama aplikasi prototipe.
 */

import { Store } from './data.js';
import { initAuth, loginAs, can, getCurrentRole } from './auth.js';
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
  sectionLimits.jobs += STEP_SIZE;
  renderJobsSection();
};

window.loadMoreHousing = () => {
  sectionLimits.housing += STEP_SIZE;
  renderHousingSection();
};

window.loadMoreEateries = () => {
  sectionLimits.eateries += STEP_SIZE;
  renderEaterySection();
};

window.openJobDetail = (jobId) => {
  const job = Store.getJobs().find((j) => j.id === jobId);
  if (!job) return;
  activeJobId = job.id;
  renderJobModal(job);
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
  autofillFromHousing(housing);
  showToast(`Sewa ${housing.nama} dimasukkan ke kalkulator.`, 'success');
  document.getElementById('kalkulator')?.scrollIntoView({ behavior: 'smooth' });
};

window.openEateryPanel = (eateryId) => {
  renderEaterySlidePanel(eateryId);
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
  const modal = document.getElementById('auth-modal');
  if (modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }
};

window.closeAuthModal = () => {
  const modal = document.getElementById('auth-modal');
  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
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
window.openAddDataMenu = () => openAddDataSelector();

window.editItem = (entity, id) => {
  window.closeAdmin();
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
  if (!modal || !sel) return;

  const activeJobs = Store.getActiveJobs();
  sel.innerHTML = activeJobs
    .map((j) => `<option value="${j.id}" ${j.id === jobId ? 'selected' : ''}>${j.judul} (${j.area})</option>`)
    .join('');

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
  const detail = document.getElementById('report-detail')?.value || '';
  if (!jobId || !alasan) return;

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
  const panel = document.getElementById('admin-panel');
  if (panel) {
    renderAdminPanel();
    if (window.AdminSidebar) {
      window.AdminSidebar.open('verifikasi');
    } else {
      panel.classList.add('open');
      panel.setAttribute('aria-hidden', 'false');
      document.body.classList.add('form-panel-active');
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
    document.body.classList.remove('form-panel-active');
  }
};

window.refreshAdminData = () => renderAdminPanel();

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
  if (val <= 0) return;
  Store.updateSettings({ umk: val });
  recalculate();
  showToast('Nilai UMK Samarinda diperbarui.', 'success');
};

window.resetDemoData = () => {
  if (getCurrentRole() !== 'admin') return;
  if (!window.confirm('Kembalikan semua data contoh ke kondisi awal?')) return;
  Store.resetAll();
  loginAs('admin');
  refreshAllViews();
  showToast('Seluruh data demo berhasil direset.', 'success');
};

/* ─── Sidebar Admin Navigasi, Drawer Mobile & Sinkronisasi Tab ─ */
(function initAdminSidebar() {
  const adminPanel = document.getElementById('admin-panel');
  if (!adminPanel) return;

  const navButtons = Array.from(adminPanel.querySelectorAll('[data-admin-tab]'));
  const tabPanels = Array.from(adminPanel.querySelectorAll('.admin-tab-content'));
  const closeBtn = document.getElementById('btn-close-admin');
  const sidebar = adminPanel.querySelector('.admin-sidebar');

  const tabTitles = {
    verifikasi: 'Verifikasi & Semua Data',
    laporan: 'Antrean Laporan',
    loker: 'Lowongan Kerja',
    kos: 'Kos dan Kontrakan',
    warung: 'Warung Makan',
    foto: 'Kelola Foto',
    pengaturan: 'Pengaturan dan Reset'
  };

  function setDrawerOpen(isOpen) {
    if (!sidebar) return;
    sidebar.classList.toggle('mobile-open', Boolean(isOpen));
  }

  function ensureMobileMenuButton() {
    const adminHeader = adminPanel.querySelector('.admin-header');
    if (!adminHeader || adminHeader.querySelector('.admin-mobile-menu-btn')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-icon admin-mobile-menu-btn';
    btn.setAttribute('aria-label', 'Buka menu sidebar admin');
    btn.innerHTML = '☰';
    btn.addEventListener('click', () => {
      if (!sidebar) return;
      setDrawerOpen(!sidebar.classList.contains('mobile-open'));
    });

    adminHeader.insertBefore(btn, adminHeader.firstChild);
  }

  function setActiveAdminTab(tabName) {
    if (!tabName) return;

    navButtons.forEach((btn) => {
      const isActive = btn.dataset.adminTab === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    tabPanels.forEach((panel) => {
      const isActive = panel.id === `admin-tab-${tabName}`;
      panel.classList.toggle('active', isActive);
    });

    const heading = adminPanel.querySelector('.admin-header h1');
    if (heading && tabTitles[tabName]) {
      heading.textContent = `${tabTitles[tabName]} — Panel Admin`;
    }

    if (getCurrentRole() === 'admin') {
      renderAdminPanel();
    }

    setDrawerOpen(false);

    if (typeof window.onAdminTabChange === 'function') {
      window.onAdminTabChange(tabName);
    }
  }

  ensureMobileMenuButton();

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setActiveAdminTab(btn.dataset.adminTab);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      setDrawerOpen(false);
      adminPanel.classList.remove('open');
      adminPanel.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('form-panel-active');
    });
  }

  window.AdminSidebar = {
    open(initialTab = 'verifikasi') {
      ensureMobileMenuButton();
      setDrawerOpen(false);
      adminPanel.classList.add('open');
      adminPanel.setAttribute('aria-hidden', 'false');
      document.body.classList.add('form-panel-active');
      setActiveAdminTab(initialTab);
    },
    close() {
      setDrawerOpen(false);
      adminPanel.classList.remove('open');
      adminPanel.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('form-panel-active');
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

  // Toggle tema terang / gelap
  const btnTheme = document.getElementById('btn-theme');
  btnTheme?.addEventListener('click', () => {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    html.setAttribute('data-theme', isDark ? 'light' : 'dark');
    const icon = document.getElementById('theme-icon');
    if (icon) icon.textContent = isDark ? '🌙' : '☀️';
  });

  // Hamburger menu mobile
  const btnBurger = document.getElementById('btn-hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  btnBurger?.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    btnBurger.setAttribute('aria-expanded', String(open));
  });

  mobileMenu?.querySelectorAll('a.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      btnBurger?.setAttribute('aria-expanded', 'false');
    });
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

  // Tutup modal/panel dengan tombol Esc
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closeJobModal();
      window.closeAuthModal();
      window.closeReportModal();
      window.closeEateryPanel();
      window.closeAdmin();
    }
  });
});