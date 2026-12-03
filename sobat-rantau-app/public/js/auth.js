/**
 * Sobat Rantau v2.1 — js/auth.js
 * Simulasi peran pengguna & pusat hak akses can(aksi, data).
 */

import { Store, escapeHtml } from './data.js';

export const DEMO_USERS = {
  pemilik: { id: 'pemilik-1', nama: 'Pemilik Usaha Demo', peran: 'pemilik' },
  admin: { id: 'admin-1', nama: 'Admin Samarinda', peran: 'admin' }
};

export function getCurrentUser() {
  return Store.getAuth();
}

export function getCurrentRole() {
  return getCurrentUser()?.peran || 'pengunjung';
}

export function isLoggedIn() {
  return Boolean(getCurrentUser());
}

/**
 * Pemeriksaan hak akses terpusat.
 * Aksi: 'view_public', 'save_job', 'report_job', 'create', 'edit', 'archive',
 *       'approve', 'reject', 'delete_permanent', 'manage_reports', 'manage_settings'
 */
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

function syncRoleNavButtons() {
  const canAdd = can('create');
  const btnTambah = document.getElementById('btn-tambah-data');
  const mobileBtnTambah = document.getElementById('mobile-btn-tambah-data');
  if (btnTambah) btnTambah.style.display = canAdd ? 'inline-flex' : 'none';
  if (mobileBtnTambah) mobileBtnTambah.style.display = canAdd ? 'flex' : 'none';
}

export function updateAuthUI() {
  const user = getCurrentUser();
  const role = getCurrentRole();
  const isCompactMobile = window.innerWidth <= 600;

  const btnLogin = document.getElementById('btn-login');
  const btnTambah = document.getElementById('btn-tambah-data');
  const btnAdmin = document.getElementById('btn-admin');
  const mobileBtnAdmin = document.getElementById('mobile-btn-admin');
  const footerAdmin = document.getElementById('footer-admin-link');

  if (btnLogin) {
    if (!user) {
      btnLogin.textContent = 'Masuk';
    } else if (isCompactMobile) {
      btnLogin.textContent = role === 'admin' ? 'Admin' : 'Pemilik';
    } else {
      btnLogin.textContent = `${escapeHtml(user.nama)} (Ganti)`;
    }
  }
  syncRoleNavButtons();
  if (btnTambah) {
    btnTambah.textContent = isCompactMobile ? '+ Data' : '+ Tambah Data';
  }
  if (btnAdmin) {
    btnAdmin.textContent = isCompactMobile ? 'Admin' : '⚙ Panel Admin';
    btnAdmin.style.display = role === 'admin' ? 'inline-flex' : 'none';
  }
  if (mobileBtnAdmin) {
    mobileBtnAdmin.style.display = role === 'admin' ? 'block' : 'none';
  }
  if (footerAdmin) {
    footerAdmin.style.display = role === 'admin' ? 'inline-flex' : 'none';
  }
}

export function initAuth() {
  updateAuthUI();
}