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

export function updateAuthUI() {
  const user = getCurrentUser();
  const role = getCurrentRole();

  const btnLogin = document.getElementById('btn-login');
  const btnTambah = document.getElementById('btn-tambah-data');
  const btnAdmin = document.getElementById('btn-admin');
  const mobileBtnAdmin = document.getElementById('mobile-btn-admin');
  const footerAdmin = document.getElementById('footer-admin-link');

  if (btnLogin) {
    btnLogin.textContent = user ? `${escapeHtml(user.nama)} (Ganti)` : 'Masuk';
  }
  if (btnTambah) {
    btnTambah.style.display = can('create') ? 'inline-flex' : 'none';
  }
  if (btnAdmin) {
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