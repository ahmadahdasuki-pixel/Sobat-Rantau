/**
 * Sobat Rantau v2.1 — js/auth.js
 * Autentikasi role-based (Admin & Mitra Usaha), Register Mitra,
 * dan pemisahan workspace sesuai peran pengguna.
 */

import { Store, escapeHtml } from './data.js';

const ACCOUNTS_STORAGE_KEY = 'sobat_rantau_registered_accounts_v1';

export const DEMO_USERS = {
  pemilik: {
    id: 'pemilik-1',
    username: 'mitra',
    password: '123',
    nama: 'Mitra Usaha Samarinda',
    peran: 'pemilik'
  },
  admin: {
    id: 'admin-1',
    username: 'admin',
    password: '123',
    nama: 'Admin Samarinda',
    peran: 'admin'
  }
};

let activeMitraTab = 'jobs';

function formatRupiahAman(angka) {
  const num = Number(angka) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
}

function getRegisteredAccounts() {
  try {
    const saved = JSON.parse(localStorage.getItem(ACCOUNTS_STORAGE_KEY) || 'null');
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch (_) {}

  const defaults = [DEMO_USERS.admin, DEMO_USERS.pemilik];
  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(defaults));
  return defaults;
}

function saveRegisteredAccounts(list) {
  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(list));
}

export function getCurrentUser() {
  return Store.getAuth();
}

export function getCurrentRole() {
  return getCurrentUser()?.peran || 'pengunjung';
}

export function isLoggedIn() {
  return Boolean(getCurrentUser());
}

export function can(aksi, data = null) {
  const user = getCurrentUser();
  const role = user?.peran || 'pengunjung';

  if (['view_public', 'save_job', 'report_job'].includes(aksi)) return true;
  if (role === 'admin') return true;

  if (role === 'pemilik') {
    if (aksi === 'create') return true;
    if (['edit', 'archive'].includes(aksi)) {
      return Boolean(data && data.owner_id === user.id);
    }
  }

  return false;
}

export function loginAs(role) {
  if (role === 'pengunjung' || !DEMO_USERS[role]) {
    Store.setAuth(null);
  } else {
    Store.setAuth(DEMO_USERS[role]);
  }
  updateAuthUI();
}

export function logoutUser() {
  Store.setAuth(null);
  if (typeof window.closeAdmin === 'function') {
    window.closeAdmin();
  }
  toggleMitraWorkspace(false);
  updateAuthUI();
}

export function openRoleLoginModal(role = 'pemilik') {
  const modal = document.getElementById('auth-modal');
  const dropdown = document.getElementById('role-dropdown-menu');
  const btnLogin = document.getElementById('btn-login');

  const loginForm = document.getElementById('auth-login-form');
  const regForm = document.getElementById('auth-register-form');
  const roleInput = document.getElementById('auth-selected-role');
  const roleBadge = document.getElementById('auth-role-badge');
  const modalTitle = document.getElementById('auth-modal-title');
  const submitBtn = document.getElementById('auth-submit-btn');
  const regPrompt = document.getElementById('auth-register-prompt');
  const hintBox = document.getElementById('auth-demo-hint');
  const errBox = document.getElementById('auth-error-msg');
  const passInput = document.getElementById('auth-password');
  const showPassCheck = document.getElementById('auth-show-password');

  if (dropdown) dropdown.hidden = true;
  if (btnLogin) btnLogin.setAttribute('aria-expanded', 'false');
  if (!modal) return;

  loginForm.reset();
  if (regForm) regForm.reset();
  loginForm.hidden = false;
  if (regForm) regForm.hidden = true;
  if (errBox) errBox.hidden = true;
  if (passInput) passInput.type = 'password';
  if (showPassCheck) showPassCheck.checked = false;

  const targetRole = role === 'admin' ? 'admin' : 'pemilik';
  roleInput.value = targetRole;

  if (targetRole === 'admin') {
    roleBadge.textContent = '🛡️ Administrator';
    modalTitle.textContent = 'Masuk sebagai Admin';
    submitBtn.textContent = 'Mulai Login sebagai Admin';
    regPrompt.hidden = true;
    hintBox.innerHTML = 'Akun bawaan Admin — Username: <strong>admin</strong> · Password: <strong>123</strong>';
  } else {
    roleBadge.textContent = '🏢 Mitra Usaha';
    modalTitle.textContent = 'Masuk sebagai Mitra Usaha';
    submitBtn.textContent = 'Mulai Login sebagai Mitra Usaha';
    regPrompt.hidden = false;
    hintBox.innerHTML = 'Akun bawaan Mitra — Username: <strong>mitra</strong> · Password: <strong>123</strong> (atau daftar akun usaha baru di bawah)';
  }

  // Dukungan penuh untuk sistem modal CSS proyekmu (.open & aria-hidden)
  modal.hidden = false;
  modal.style.display = 'flex';
  modal.classList.add('open', 'active');
  modal.setAttribute('aria-hidden', 'false');
  setTimeout(() => document.getElementById('auth-username')?.focus(), 50);
}

export function closeRoleLoginModal() {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  modal.classList.remove('open', 'active');
  modal.setAttribute('aria-hidden', 'true');
  modal.style.display = '';
}

export function toggleMitraWorkspace(forceOpen = null) {
  const user = getCurrentUser();
  const mitraWs = document.getElementById('mitra-workspace');
  const mainContent = document.getElementById('main-content');
  const btnMitraWs = document.getElementById('btn-mitra-workspace');
  const mobileMitraWs = document.getElementById('mobile-btn-mitra-ws');
  if (!mitraWs || !mainContent) return;

  if (!user || user.peran !== 'pemilik') {
    mitraWs.hidden = true;
    mainContent.hidden = false;
    mainContent.style.display = '';
    return;
  }

  const shouldOpen = forceOpen !== null ? forceOpen : mitraWs.hidden;
  mitraWs.hidden = !shouldOpen;
  mainContent.hidden = shouldOpen;
  mainContent.style.display = shouldOpen ? 'none' : '';

  if (btnMitraWs) {
    btnMitraWs.textContent = shouldOpen ? '🌐 Beranda Publik' : '🏢 Ruang Mitra';
  }
  if (mobileMitraWs) {
    mobileMitraWs.textContent = shouldOpen ? '🌐 Beranda Publik' : '🏢 Ruang Kerja Mitra';
  }

  if (shouldOpen) {
    renderMitraWorkspace();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    if (typeof window.switchDirectoryTab === 'function') {
      window.switchDirectoryTab('beranda');
    }
    window.dispatchEvent(new Event('resize'));
  }
}

export function renderMitraWorkspace() {
  const user = getCurrentUser();
  if (!user || user.peran !== 'pemilik') return;

  const greetingEl = document.getElementById('mitra-ws-greeting');
  if (greetingEl) {
    greetingEl.textContent = `Dashboard Mitra — ${user.nama}`;
  }

  const allJobs = typeof Store.getJobs === 'function' ? Store.getJobs() : [];
  const allHousings = typeof Store.getHousings === 'function' ? Store.getHousings() : [];
  const allEateries = typeof Store.getEateries === 'function' ? Store.getEateries() : [];

  const myJobs = allJobs.filter((item) => item.owner_id === user.id);
  const myHousings = allHousings.filter((item) => item.owner_id === user.id);
  const myEateries = allEateries.filter((item) => item.owner_id === user.id);

  const kpiGrid = document.getElementById('mitra-kpi-grid');
  if (kpiGrid) {
    kpiGrid.innerHTML = `
      <div class="kpi-card">
        <span class="kpi-number">${myJobs.length}</span>
        <span class="kpi-label">Lowongan Kerja Milik Anda</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-number">${myHousings.length}</span>
        <span class="kpi-label">Kos &amp; Kontrakan Milik Anda</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-number">${myEateries.length}</span>
        <span class="kpi-label">Warung Makan Milik Anda</span>
      </div>
    `;
  }

  const tbody = document.getElementById('mitra-data-tbody');
  if (!tbody) return;

  let dataset = myJobs;
  let entity = 'job';
  if (activeMitraTab === 'housings') {
    dataset = myHousings;
    entity = 'housing';
  }
  if (activeMitraTab === 'eateries') {
    dataset = myEateries;
    entity = 'eatery';
  }

  if (dataset.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center;padding:24px;color:var(--clr-text-sec);">
          Belum ada data pada kategori ini. Klik <strong>+ Tambah Data Baru</strong> untuk mulai menambahkan.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = dataset.map((item) => {
    const title = escapeHtml(item.judul || item.nama || item.title || item.name || '-');
    const area = escapeHtml(item.area || 'Samarinda');
    const status = escapeHtml(item.status || 'menunggu');

    let subtitle = '';
    let nominalText = '';

    if (entity === 'job') {
      subtitle = escapeHtml(item.sektor || 'Lowongan Kerja');
      nominalText = `${formatRupiahAman(item.gaji_min || 0)} – ${formatRupiahAman(item.gaji_max || item.gaji_min || 0)}`;
    } else if (entity === 'housing') {
      const sisa = Store.getSisaKamar ? Store.getSisaKamar(item) : (item.sisa_kamar ?? 2);
      subtitle = `Tipe ${escapeHtml((item.tipe || 'Campur').toUpperCase())} · Sisa ${sisa} kamar`;
      nominalText = `${formatRupiahAman(item.harga || 0)} / bln`;
    } else {
      const menus = typeof Store.getMenuByEatery === 'function' ? Store.getMenuByEatery(item.id) : [];
      const avg = menus.length > 0
        ? Math.round(menus.reduce((s, m) => s + Number(m.harga || 0), 0) / menus.length)
        : 15000;
      subtitle = `${menus.length} menu · Buka ${escapeHtml(item.jam_buka || '07.00 – 21.00')}`;
      nominalText = `Rata-rata ${formatRupiahAman(avg)}`;
    }

    return `
      <tr>
        <td>
          <strong>${title}</strong>
          <div style="font-size:0.75rem;color:var(--clr-text-sec);">${subtitle}</div>
        </td>
        <td>${area}</td>
        <td style="font-weight:700;">${nominalText}</td>
        <td><span class="status-badge">${status}</span></td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" onclick="editItem('${entity}','${escapeHtml(item.id)}')">Edit</button>
            ${item.status !== 'arsip' ? `<button type="button" class="btn btn-ghost btn-sm" onclick="archiveItem('${entity}','${escapeHtml(item.id)}')">Arsip</button>` : ''}
            <button type="button" class="btn btn-ghost btn-sm" onclick="toggleMitraWorkspace(false)">Beranda</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function syncRoleNavButtons() {
  const user = getCurrentUser();
  const role = getCurrentRole();
  const canAdd = can('create');

  const dropdownWrap = document.getElementById('auth-dropdown-wrap');
  const btnMitraWs = document.getElementById('btn-mitra-workspace');
  const btnTambah = document.getElementById('btn-tambah-data');
  const btnAdmin = document.getElementById('btn-admin');
  const btnLogout = document.getElementById('btn-logout');

  const mobileAuthMitra = document.getElementById('mobile-auth-mitra');
  const mobileAuthAdmin = document.getElementById('mobile-auth-admin');
  const mobileMitraWs = document.getElementById('mobile-btn-mitra-ws');
  const mobileBtnTambah = document.getElementById('mobile-btn-tambah-data');
  const mobileBtnAdmin = document.getElementById('mobile-btn-admin');
  const mobileBtnLogout = document.getElementById('mobile-btn-logout');

  if (dropdownWrap) dropdownWrap.style.display = user ? 'none' : 'inline-flex';
  if (btnLogout) btnLogout.style.display = user ? 'inline-flex' : 'none';
  if (btnMitraWs) btnMitraWs.style.display = role === 'pemilik' ? 'inline-flex' : 'none';
  if (btnTambah) btnTambah.style.display = canAdd ? 'inline-flex' : 'none';
  if (btnAdmin) btnAdmin.style.display = role === 'admin' ? 'inline-flex' : 'none';

  if (mobileAuthMitra) mobileAuthMitra.style.display = user ? 'none' : 'block';
  if (mobileAuthAdmin) mobileAuthAdmin.style.display = user ? 'none' : 'block';
  if (mobileMitraWs) mobileMitraWs.style.display = role === 'pemilik' ? 'block' : 'none';
  if (mobileBtnTambah) mobileBtnTambah.style.display = canAdd ? 'flex' : 'none';
  if (mobileBtnAdmin) mobileBtnAdmin.style.display = role === 'admin' ? 'block' : 'none';
  if (mobileBtnLogout) mobileBtnLogout.style.display = user ? 'block' : 'none';
}

export function updateAuthUI() {
  const user = getCurrentUser();
  const role = getCurrentRole();
  const isCompactMobile = window.innerWidth <= 600;

  const btnLogin = document.getElementById('btn-login');
  const btnTambah = document.getElementById('btn-tambah-data');
  const btnAdmin = document.getElementById('btn-admin');
  const footerAdmin = document.getElementById('footer-admin-link');

  if (btnLogin && !user) {
    btnLogin.textContent = 'Masuk ▾';
  }
  syncRoleNavButtons();
  if (btnTambah) {
    btnTambah.textContent = isCompactMobile ? '+ Data' : '+ Tambah Data';
  }
  if (btnAdmin) {
    btnAdmin.textContent = isCompactMobile ? 'Admin' : '⚙ Panel Admin';
    btnAdmin.style.display = role === 'admin' ? 'inline-flex' : 'none';
  }
  if (footerAdmin) {
    footerAdmin.style.display = role === 'admin' ? 'inline-flex' : 'none';
  }
}

function bindAuthEvents() {
  const btnLogin = document.getElementById('btn-login');
  const dropdown = document.getElementById('role-dropdown-menu');

  btnLogin?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = dropdown.hidden;
    dropdown.hidden = !isHidden;
    btnLogin.setAttribute('aria-expanded', String(isHidden));
  });

  document.addEventListener('click', () => {
    if (dropdown && !dropdown.hidden) {
      dropdown.hidden = true;
      btnLogin?.setAttribute('aria-expanded', 'false');
    }
  });

  document.querySelectorAll('.role-dropdown-item').forEach((item) => {
    item.addEventListener('click', () => {
      openRoleLoginModal(item.dataset.role);
    });
  });

  document.getElementById('auth-show-password')?.addEventListener('change', (e) => {
    const field = document.getElementById('auth-password');
    if (field) field.type = e.target.checked ? 'text' : 'password';
  });

  document.getElementById('reg-show-password')?.addEventListener('change', (e) => {
    const field = document.getElementById('reg-mitra-password');
    if (field) field.type = e.target.checked ? 'text' : 'password';
  });

  document.getElementById('btn-switch-to-register')?.addEventListener('click', () => {
    document.getElementById('auth-login-form').hidden = true;
    document.getElementById('auth-register-form').hidden = false;
    document.getElementById('auth-role-badge').textContent = '🏢 Pendaftaran Baru';
    document.getElementById('auth-modal-title').textContent = 'Daftar Akun Mitra Usaha';
    document.getElementById('reg-error-msg').hidden = true;
  });

  document.getElementById('btn-switch-to-login')?.addEventListener('click', () => {
    openRoleLoginModal('pemilik');
  });

  document.getElementById('auth-login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const selectedRole = document.getElementById('auth-selected-role').value;
    const username = document.getElementById('auth-username').value.trim();
    const password = document.getElementById('auth-password').value;
    const errBox = document.getElementById('auth-error-msg');

    if (!username || !password) {
      errBox.textContent = 'Username dan password wajib diisi.';
      errBox.hidden = false;
      return;
    }

    const accounts = getRegisteredAccounts();
    const found = accounts.find(
      (acc) => acc.username.toLowerCase() === username.toLowerCase()
        && acc.password === password
        && acc.peran === selectedRole
    );

    if (!found) {
      errBox.textContent = `Username, password, atau role (${selectedRole === 'admin' ? 'Admin' : 'Mitra Usaha'}) tidak cocok.`;
      errBox.hidden = false;
      return;
    }

    Store.setAuth(found);
    closeRoleLoginModal();
    updateAuthUI();

    if (found.peran === 'admin' && typeof window.openAdmin === 'function') {
      window.openAdmin();
    } else if (found.peran === 'pemilik') {
      toggleMitraWorkspace(true);
    }
  });

  document.getElementById('auth-register-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nama = document.getElementById('reg-mitra-name').value.trim();
    const username = document.getElementById('reg-mitra-username').value.trim();
    const phone = document.getElementById('reg-mitra-wa').value.trim();
    const password = document.getElementById('reg-mitra-password').value;
    const regErr = document.getElementById('reg-error-msg');

    if (nama.length < 3) {
      regErr.textContent = 'Nama usaha / pemilik minimal 3 karakter.';
      regErr.hidden = false;
      return;
    }
    if (!/^[a-zA-Z0-9._-]{3,24}$/.test(username)) {
      regErr.textContent = 'Username harus 3-24 karakter tanpa spasi (hanya huruf, angka, titik, _ atau -).';
      regErr.hidden = false;
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^(08|628)\d{8,12}$/.test(cleanPhone)) {
      regErr.textContent = 'Nomor WhatsApp harus valid (awalan 08 atau 628, 10–14 digit).';
      regErr.hidden = false;
      return;
    }
    if (password.length < 4) {
      regErr.textContent = 'Password minimal 4 karakter.';
      regErr.hidden = false;
      return;
    }

    const accounts = getRegisteredAccounts();
    if (accounts.some((acc) => acc.username.toLowerCase() === username.toLowerCase())) {
      regErr.textContent = 'Username sudah dipakai, silakan gunakan username lain.';
      regErr.hidden = false;
      return;
    }

    const newMitra = {
      id: `pemilik-${Date.now()}`,
      username,
      password,
      nama,
      phone: cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone,
      peran: 'pemilik'
    };

    accounts.push(newMitra);
    saveRegisteredAccounts(accounts);
    Store.setAuth(newMitra);

    closeRoleLoginModal();
    updateAuthUI();
    toggleMitraWorkspace(true);
  });

  document.querySelectorAll('[data-mitra-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-mitra-tab]').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      activeMitraTab = btn.dataset.mitraTab;
      renderMitraWorkspace();
    });
  });
}

window.openRoleLoginModal = openRoleLoginModal;
window.closeAuthModal = closeRoleLoginModal;
window.toggleMitraWorkspace = toggleMitraWorkspace;
window.logoutUser = logoutUser;

export function initAuth() {
  bindAuthEvents();
  updateAuthUI();

  if (getCurrentRole() === 'pemilik') {
    toggleMitraWorkspace(true);
  }
}