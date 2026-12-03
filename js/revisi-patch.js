/**
 * Sobat Rantau — js/revisi-patch.js (Final v12 — Isolasi Konteks Hamburger, Scroll Samping Card Mobile & Pop-Up Bersih)
 */
(function () {
  /* ─── 1. DAFTAR GAMBAR ASLI DARI FOLDER PROYEK ───────────── */
  const CUSTOM_IMAGES = {
    j1: 'perusahaan/images (12).jpg',
    j2: 'perusahaan/images (13).jpg',
    j3: 'perusahaan/images (14).jpg',
    j4: 'perusahaan/images (15).jpg',
    j5: 'perusahaan/images (16).jpg',
    j6: 'perusahaan/images (17).jpg',
    j7: 'perusahaan/images (18).jpg',
    j8: 'perusahaan/images (19).jpg',
    j9: 'perusahaan/images (20).jpg',
    j10: 'perusahaan/images (12).jpg',
    j11: 'perusahaan/images (15).jpg',
    j12: 'perusahaan/images (16).jpg',
    j13: 'perusahaan/images (12).jpg',
    j14: 'perusahaan/images (17).jpg',

    h1: 'kos/images (2).jpg',
    h2: 'kos/images (3).jpg',
    h3: 'kos/images (4).jpg',
    h4: 'kos/images (5).jpg',
    h5: 'kos/images (6).jpg',
    h6: 'kos/images (7).jpg',
    h7: 'kos/images (8).jpg',
    h8: 'kos/images (9).jpg',
    h9: 'kos/images (10).jpg',
    h10: 'kos/images (11).jpg',

    eat1: 'makanan/warung sederhana.jpg',
    eat2: 'makanan/naskun tepian.jpg',
    eat3: 'makanan/warteg.jpg',
    eat4: 'makanan/geprek.jpg',
    eat5: 'makanan/warung makan sbrg.jpg',
    eat6: 'makanan/lalapan.jpg',
    eat7: 'makanan/soto banjar.jpg',
    eat8: 'makanan/prasmanan.jpg',
    eat9: 'makanan/nasi campur.jpg',
    eat10: 'makanan/warung hemat.jpg'
  };

  const rp = (val) => 'Rp ' + (Number(val) || 0).toLocaleString('id-ID');
  const esc = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  function readStoreArray(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem('sr_' + key) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function getAuth() {
    try {
      return JSON.parse(localStorage.getItem('sr_auth') || 'null');
    } catch (_) {
      return null;
    }
  }

  function isElementVisible(el) {
    if (!el || el.hidden || el.hasAttribute('hidden')) return false;
    if (el.getAttribute('aria-hidden') === 'true') return false;
    const st = getComputedStyle(el);
    return st.display !== 'none' && st.visibility !== 'hidden';
  }

  function isAdminPanelVisible() {
    const adminEl = document.querySelector('#admin-panel, #admin-workspace, .admin-workspace');
    return isElementVisible(adminEl);
  }

  function isMitraPanelVisible() {
    const mitraWs = document.querySelector('#mitra-workspace, #mitra-panel, .mitra-workspace');
    return isElementVisible(mitraWs);
  }

  function getJobs() { return readStoreArray('jobs'); }
  function getHousings() { return readStoreArray('housings'); }
  function getEateries() { return readStoreArray('eateries'); }

  function getSisaKamar(h) {
    if (h.sisa_kamar !== undefined && h.sisa_kamar !== null) return Number(h.sisa_kamar);
    if (h.kamar_kosong !== undefined && h.kamar_kosong !== null) return Number(h.kamar_kosong);
    const num = String(h.id || '').replace(/\D/g, '');
    return (Number(num || 2) % 4) + 1;
  }

  function getCategoryImage(item, cat) {
    try {
      const photos = JSON.parse(localStorage.getItem('sr_custom_photos') || '{}');
      if (item?.id && photos[item.id]) return photos[item.id];
    } catch (_) {}

    if (item?.id && CUSTOM_IMAGES[item.id]) return CUSTOM_IMAGES[item.id];

    const raw = item?.foto || item?.gambar || item?.image || item?.img;
    if (raw && (raw.startsWith('http') || raw.startsWith('data:') || raw.includes('/'))) return raw;

    if (cat === 'kos') return 'kos/images (2).jpg';
    if (cat === 'warung') return 'makanan/warung sederhana.jpg';
    return 'perusahaan/images (12).jpg';
  }

  /* ─── 2. MODE SIANG / MALAM ───────────────────────────────── */
  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.toggle('dark', isDark);
    localStorage.setItem('sr_theme', isDark ? 'dark' : 'light');

    const header = document.querySelector('header, nav#navbar');
    if (header) {
      header.querySelectorAll('button').forEach((btn) => {
        const txt = (btn.textContent || '').trim();
        const aria = (btn.getAttribute('aria-label') || '').toLowerCase();
        if (txt.includes('🌙') || txt.includes('☀️') || btn.id.includes('theme') || aria.includes('tema') || aria.includes('mode')) {
          const iconSpan = btn.querySelector('#theme-icon');
          if (iconSpan) {
            iconSpan.textContent = isDark ? '☀️' : '🌙';
          } else {
            btn.textContent = isDark ? '☀️' : '🌙';
          }
          btn.title = isDark ? 'Ganti ke Mode Siang' : 'Ganti ke Mode Malam';
        }
      });
    }
  }

  /* ─── 3. NAVIGASI ADMIN & DRAWER TERPISAH ─────────────────── */
  function closeUnifiedDrawer() {
    const drawer = document.getElementById('sr-unified-drawer');
    const backdrop = document.getElementById('sr-unified-backdrop');
    if (drawer) {
      drawer.style.display = 'none';
      drawer.dataset.mode = '';
      drawer.innerHTML = '';
    }
    if (backdrop) backdrop.style.display = 'none';
  }

  function openAdminWorkspaceDirect() {
    closeUnifiedDrawer();
    const headerAdminBtn = Array.from(document.querySelectorAll('header button, header a, nav#navbar button, nav#navbar a')).find((el) => {
      if (el.closest('#sr-unified-drawer')) return false;
      const t = (el.textContent || '').toLowerCase();
      return t.includes('panel admin');
    });
    if (headerAdminBtn) {
      headerAdminBtn.click();
    }

    const adminWs = document.querySelector('#admin-workspace, #admin-panel, .admin-workspace');
    if (adminWs) {
      adminWs.hidden = false;
      adminWs.removeAttribute('hidden');
      adminWs.setAttribute('aria-hidden', 'false');
      adminWs.style.display = '';
      document.querySelectorAll('main > section').forEach((sec) => {
        if (sec !== adminWs) sec.hidden = true;
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function clickNativeAdminButton(keywords) {
    const list = Array.isArray(keywords) ? keywords : [keywords];
    const candidates = Array.from(
      document.querySelectorAll('#admin-panel aside button, #admin-panel aside a, aside button, aside a, [class*="sidebar"] button, [class*="sidebar"] a, [data-admin-tab], [data-tab], button')
    );
    for (const el of candidates) {
      if (el.closest('#sr-unified-drawer, nav#navbar')) continue;
      const txt = (el.textContent || '').trim().toLowerCase();
      if (list.some((kw) => txt.includes(kw.toLowerCase()))) {
        el.click();
        return true;
      }
    }
    return false;
  }

  function getOrCreateDrawer() {
    document.querySelectorAll('#mobile-nav, .mobile-menu, .nav-drawer, #sr-fallback-mobile-nav, #mobile-menu').forEach((el) => {
      el.classList.remove('open');
      el.style.display = 'none';
    });

    let backdrop = document.getElementById('sr-unified-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'sr-unified-backdrop';
      backdrop.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.45);z-index:10010;display:none;';
      backdrop.addEventListener('click', closeUnifiedDrawer);
      document.body.appendChild(backdrop);
    }

    let drawer = document.getElementById('sr-unified-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'sr-unified-drawer';
      document.body.appendChild(drawer);
    }

    drawer.style.cssText = 'position:fixed;top:64px;left:12px;right:12px;max-width:420px;margin:0 auto;background:var(--clr-card);color:var(--clr-text);border:1.5px solid var(--clr-border);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:8px;box-shadow:0 22px 50px rgba(0,0,0,0.38);z-index:10015;max-height:calc(100vh - 84px);overflow-y:auto;';
    return { drawer, backdrop };
  }

  /* MENU KHUSUS PANEL ADMIN — DIPANGGIL SAAT DI PANEL ADMIN */
  function toggleAdminPanelDrawer() {
    const existing = document.getElementById('sr-unified-drawer');
    if (existing && existing.style.display === 'flex' && existing.dataset.mode === 'admin') {
      closeUnifiedDrawer();
      return;
    }

    const { drawer, backdrop } = getOrCreateDrawer();
    drawer.dataset.mode = 'admin';
    const auth = getAuth();

    const adminTopTitle = (
      document.querySelector('#admin-workspace h1, #admin-workspace h2, #admin-panel h1, .admin-topbar')?.textContent || ''
    ).toLowerCase();

    const adminMenus = [
      { id: 'verifikasi', label: '🛡️ Verifikasi & Semua Data', keys: ['verifikasi'], active: adminTopTitle.includes('verifikasi') },
      { id: 'pelamar', label: '📋 Pelamar & Booking Kos', keys: ['pelamar', 'booking', 'laporan'], active: adminTopTitle.includes('pelamar') || adminTopTitle.includes('booking') },
      { id: 'laporan', label: '🚩 Antrean Laporan', keys: ['laporan'], active: adminTopTitle.includes('laporan') },
      { id: 'foto', label: '🖼️ Kelola Foto', keys: ['foto'], active: adminTopTitle.includes('foto') },
      { id: 'pengaturan', label: '⚙️ Pengaturan dan Reset', keys: ['pengaturan', 'reset'], active: adminTopTitle.includes('pengaturan') }
    ];

    drawer.innerHTML = `
      <div style="padding:6px 10px;border-radius:10px;background:var(--clr-bg);font-size:0.8rem;">
        <div style="color:var(--clr-text-sec);">Admin Workspace</div>
        <strong style="font-size:0.9rem;">${esc(auth?.nama || 'Admin Sobat Rantau')}</strong>
      </div>
      <div style="font-size:0.68rem;font-weight:800;letter-spacing:0.05em;color:var(--clr-text-sec);padding:4px 8px 0;">MODERASI &amp; DATA</div>
      ${adminMenus.slice(0, 3).map((m) => `
        <button type="button" class="btn btn-ghost btn-sm sr-admin-menu-btn" data-menu-id="${m.id}"
          style="justify-content:flex-start;${m.active ? 'background:rgba(132,204,22,0.16);font-weight:800;border:1px solid #84cc16;' : ''}">
          ${m.label}
        </button>
      `).join('')}
      <div style="font-size:0.68rem;font-weight:800;letter-spacing:0.05em;color:var(--clr-text-sec);padding:4px 8px 0;">MEDIA &amp; SISTEM</div>
      ${adminMenus.slice(3).map((m) => `
        <button type="button" class="btn btn-ghost btn-sm sr-admin-menu-btn" data-menu-id="${m.id}"
          style="justify-content:flex-start;${m.active ? 'background:rgba(132,204,22,0.16);font-weight:800;border:1px solid #84cc16;' : ''}">
          ${m.label}
        </button>
      `).join('')}
      <hr style="border-color:var(--clr-border);margin:4px 0;">
      <button type="button" class="btn btn-outline btn-sm btn-block" id="sr-admin-back-home-btn" style="border-color:#d97706;color:#d97706;font-weight:800;">
        🏠 Kembali ke Beranda
      </button>
    `;

    backdrop.style.display = 'block';
    drawer.style.display = 'flex';

    drawer.querySelectorAll('.sr-admin-menu-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-menu-id');
        const found = adminMenus.find((x) => x.id === id);
        closeUnifiedDrawer();
        if (found) clickNativeAdminButton(found.keys);
      });
    });

    drawer.querySelector('#sr-admin-back-home-btn')?.addEventListener('click', () => {
      closeUnifiedDrawer();
      const clicked = clickNativeAdminButton(['kembali ke beranda']);
      if (!clicked) {
        document.querySelectorAll('#admin-workspace, #admin-panel, .admin-workspace').forEach((el) => {
          el.hidden = true;
          el.setAttribute('aria-hidden', 'true');
          el.style.display = 'none';
        });
        document.querySelectorAll('main > section').forEach((sec) => {
          if (!sec.id.includes('admin') && !sec.id.includes('mitra') && sec.id !== 'directory-tab-view') {
            sec.hidden = false;
            sec.style.display = '';
          }
        });
        window.location.hash = '#hero';
      }
    });
  }

  /* MENU NAVBAR BERANDA & MITRA */
  function toggleHeaderNavbarDrawer() {
    const existing = document.getElementById('sr-unified-drawer');
    if (existing && existing.style.display === 'flex' && existing.dataset.mode === 'header') {
      closeUnifiedDrawer();
      return;
    }

    const { drawer, backdrop } = getOrCreateDrawer();
    drawer.dataset.mode = 'header';
    const auth = getAuth();

    if (isMitraPanelVisible()) {
      drawer.innerHTML = `
        <div style="padding:6px 10px;border-radius:10px;background:var(--clr-bg);font-size:0.8rem;">
          <div style="color:var(--clr-text-sec);">Dashboard Mitra Usaha</div>
          <strong style="font-size:0.9rem;">${esc(auth?.nama || 'Mitra Usaha')}</strong>
        </div>
        <button type="button" class="btn btn-primary btn-sm btn-block" id="sr-drawer-add-btn">
          + Tambah Data Baru
        </button>
        <button type="button" class="btn btn-outline btn-sm btn-block" id="sr-drawer-home-btn">
          🏠 Lihat Beranda Pengunjung
        </button>
        <button type="button" class="btn btn-ghost btn-sm" style="justify-content:flex-start;" id="sr-drawer-theme-btn">
          🌓 Ganti Mode Siang / Malam
        </button>
        <hr style="border-color:var(--clr-border);margin:4px 0;">
        <button type="button" class="btn btn-sm btn-block" style="background:#dc2626;color:#fff;font-weight:800;" id="sr-drawer-logout-btn">
          🚪 Keluar Akun
        </button>
      `;
    } else {
      const roleStr = String(auth?.role || '').toLowerCase();
      const namaStr = String(auth?.nama || '').toLowerCase();
      const isAdminAccount = roleStr.includes('admin') || namaStr.includes('admin');
      const isMitraAccount = roleStr.includes('mitra') || namaStr.includes('mitra') || roleStr.includes('pemilik');

      drawer.innerHTML = `
        <a href="#hero" class="btn btn-ghost btn-sm sr-drawer-link" style="justify-content:flex-start;">🏠 Beranda</a>
        <a href="#loker" class="btn btn-ghost btn-sm sr-drawer-link" data-tab="loker" style="justify-content:flex-start;">💼 Lowongan Kerja</a>
        <a href="#kos" class="btn btn-ghost btn-sm sr-drawer-link" data-tab="kos" style="justify-content:flex-start;">🛏️ Kos &amp; Kontrakan</a>
        <a href="#warung" class="btn btn-ghost btn-sm sr-drawer-link" data-tab="warung" style="justify-content:flex-start;">🍲 Warung Makan</a>
        <a href="#kalkulator" class="btn btn-ghost btn-sm sr-drawer-link" style="justify-content:flex-start;">🧮 Kalkulator Biaya Hidup</a>
        <button type="button" class="btn btn-ghost btn-sm" style="justify-content:flex-start;" id="sr-drawer-theme-btn">
          🌓 Ganti Mode Siang / Malam
        </button>
        <hr style="border-color:var(--clr-border);margin:4px 0;">
        ${auth ? `
          <div style="font-size:0.8rem;padding:2px 8px;color:var(--clr-text-sec);">Masuk sebagai: <strong>${esc(auth.nama || 'Pengguna')}</strong></div>
          ${isAdminAccount ? `
            <button type="button" class="btn btn-primary btn-sm btn-block" id="sr-open-admin-panel-btn">
              🛡️ Buka Panel Admin
            </button>
          ` : ''}
          ${isMitraAccount ? `
            <button type="button" class="btn btn-primary btn-sm btn-block" id="sr-open-mitra-panel-btn">
              🏢 Buka Dashboard Mitra
            </button>
          ` : ''}
          <button type="button" class="btn btn-sm btn-block" style="background:#dc2626;color:#fff;font-weight:800;" id="sr-drawer-logout-btn">
            🚪 Keluar Akun
          </button>
        ` : `
          <button type="button" class="btn btn-primary btn-sm btn-block" id="sr-drawer-login-btn">
            👤 Masuk Akun (Pelamar / Mitra / Admin)
          </button>
        `}
      `;
    }

    backdrop.style.display = 'block';
    drawer.style.display = 'flex';

    drawer.querySelectorAll('.sr-drawer-link').forEach((link) => {
      link.addEventListener('click', () => {
        const tab = link.getAttribute('data-tab');
        if (tab && typeof window.switchDirectoryTab === 'function') window.switchDirectoryTab(tab);
        closeUnifiedDrawer();
      });
    });

    drawer.querySelector('#sr-drawer-theme-btn')?.addEventListener('click', () => {
      applyTheme(localStorage.getItem('sr_theme') === 'dark' ? 'light' : 'dark');
      closeUnifiedDrawer();
    });

    drawer.querySelector('#sr-drawer-add-btn')?.addEventListener('click', () => {
      closeUnifiedDrawer();
      const nativeAdd = document.querySelector('#mitra-add-btn, [data-action="add-mitra"], #mitra-workspace button.btn-primary');
      if (nativeAdd) nativeAdd.click();
    });

    drawer.querySelector('#sr-drawer-home-btn')?.addEventListener('click', () => {
      closeUnifiedDrawer();
      if (typeof window.toggleMitraWorkspace === 'function') window.toggleMitraWorkspace(false);
    });

    drawer.querySelector('#sr-open-admin-panel-btn')?.addEventListener('click', openAdminWorkspaceDirect);

    drawer.querySelector('#sr-open-mitra-panel-btn')?.addEventListener('click', () => {
      closeUnifiedDrawer();
      const mitraWs = document.querySelector('#mitra-workspace, #mitra-panel, .mitra-workspace');
      if (mitraWs) {
        mitraWs.hidden = false;
        mitraWs.removeAttribute('hidden');
        mitraWs.style.display = '';
        document.querySelectorAll('main > section').forEach((sec) => {
          if (sec !== mitraWs) sec.hidden = true;
        });
      }
    });

    drawer.querySelector('#sr-drawer-login-btn')?.addEventListener('click', () => {
      closeUnifiedDrawer();
      const nativeLogin = document.getElementById('btn-login') || document.getElementById('login-btn') || document.querySelector('[data-open-login], header button.btn-primary');
      if (nativeLogin) nativeLogin.click();
    });

    drawer.querySelector('#sr-drawer-logout-btn')?.addEventListener('click', () => {
      localStorage.removeItem('sr_auth');
      closeUnifiedDrawer();
      window.location.hash = '#hero';
      window.location.reload();
    });
  }

  /* ─── 4. LISTENER KLIK TERPISAH BERDASARKAN KONTEKS ────────── */
  function bindHeaderCaptureOnce() {
    if (window.__srHeaderCaptureBound) return;
    window.__srHeaderCaptureBound = true;

    document.addEventListener(
      'click',
      (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.closest('table, #sr-unified-drawer, aside, .admin-sidebar, form, .modal, .modal-content')) return;

        const id = (btn.id || '').toLowerCase();
        const cls = (btn.className || '').toLowerCase();
        const txt = (btn.textContent || '').trim();
        const txtLow = txt.toLowerCase();
        const aria = (btn.getAttribute('aria-label') || '').toLowerCase();

        // Biarkan tombol berlabel aksi menjalankan handler aslinya
        if (
          txtLow.includes('panel admin') ||
          txtLow.includes('keluar') ||
          txtLow.includes('tambah data') ||
          txtLow.includes('masuk') ||
          txtLow.includes('moderasi') ||
          id === 'btn-close-admin'
        ) {
          return;
        }

        // Tombol Mode Siang / Malam
        if (
          id.includes('theme') ||
          id.includes('dark') ||
          cls.includes('theme') ||
          txt.includes('🌙') ||
          txt.includes('☀️') ||
          aria.includes('tema') ||
          aria.includes('dark') ||
          aria.includes('mode')
        ) {
          e.preventDefault();
          e.stopImmediatePropagation();
          applyTheme(localStorage.getItem('sr_theme') === 'dark' ? 'light' : 'dark');
          return;
        }

        const isHamburgerBtn =
          id.includes('mobile') ||
          id.includes('menu') ||
          id.includes('hamburger') ||
          id.includes('sidebar') ||
          id.includes('toggle') ||
          cls.includes('mobile') ||
          cls.includes('hamburger') ||
          cls.includes('toggle') ||
          cls.includes('sidebar') ||
          txt === '☰' ||
          txt === '≡' ||
          aria.includes('menu') ||
          aria.includes('navigasi') ||
          aria.includes('sidebar');

        if (!isHamburgerBtn) return;

        e.preventDefault();
        e.stopImmediatePropagation();

        // Jika berada di dalam #admin-panel dan panel admin aktif -> buka menu Admin
        if (btn.closest('#admin-panel') || isAdminPanelVisible()) {
          toggleAdminPanelDrawer();
          return;
        }

        // Jika di Beranda atau Dashboard Mitra -> buka menu Navbar sesuai konteks
        toggleHeaderNavbarDrawer();
      },
      true
    );
  }

  /* ─── 5. CSS TEMA SIANG/MALAM, TABEL ADMIN & KARTU ─────────── */
  function injectStyles() {
    if (document.getElementById('sr-clean-patch-css')) return;
    const style = document.createElement('style');
    style.id = 'sr-clean-patch-css';
    style.textContent = `
      :root, [data-theme="light"] {
        --clr-bg: #f6f8f5;
        --clr-card: #ffffff;
        --clr-text: #0f172a;
        --clr-text-sec: #475569;
        --clr-border: #e2e8f0;
        --clr-orange-dark: #ea580c;
      }
      [data-theme="dark"], html.dark, body.dark {
        --clr-bg: #0b1117 !important;
        --clr-card: #131c26 !important;
        --clr-text: #f1f5f9 !important;
        --clr-text-sec: #94a3b8 !important;
        --clr-border: #263342 !important;
        --clr-orange-dark: #fb923c !important;
        background-color: #0b1117 !important;
        color: #f1f5f9 !important;
      }
      [data-theme="dark"] .card,
      [data-theme="dark"] article,
      [data-theme="dark"] section,
      [data-theme="dark"] .modal-content,
      [data-theme="dark"] table,
      [data-theme="dark"] td,
      [data-theme="dark"] th,
      [data-theme="dark"] input,
      [data-theme="dark"] select,
      [data-theme="dark"] textarea {
        background-color: #131c26 !important;
        color: #f1f5f9 !important;
        border-color: #263342 !important;
      }

      header, nav#navbar {
        position: sticky !important;
        top: 0 !important;
        z-index: 10005 !important;
      }

      .reveal, body.site-ready .reveal { opacity: 1 !important; transform: none !important; }

      .sr-card-banner {
        position: relative;
        width: 100%;
        height: 162px;
        overflow: hidden;
        border-radius: 12px 12px 0 0;
        background: #1e293b;
        flex-shrink: 0;
      }
      .sr-card-banner img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      #housing-grid .housing-card,
      #housing-grid > article {
        display: flex !important;
        flex-direction: column !important;
        height: auto !important;
        min-height: 365px !important;
        overflow: hidden !important;
      }
      .sr-kos-info-wrap {
        display: flex !important;
        flex-direction: column !important;
        gap: 4px !important;
        padding: 12px 14px 8px !important;
        background: var(--clr-card) !important;
        color: var(--clr-text) !important;
        flex: 1 !important;
      }
      .sr-kos-btn-wrap {
        padding: 6px 14px 14px !important;
        background: var(--clr-card) !important;
      }

      @media (max-width: 768px) {
        #jobs-grid,
        #housing-grid,
        #eatery-grid {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          overflow-x: auto !important;
          overflow-y: hidden !important;
          scroll-snap-type: x mandatory !important;
          -webkit-overflow-scrolling: touch !important;
          gap: 14px !important;
        }
        #jobs-grid > *,
        #housing-grid > *,
        #eatery-grid > * {
          flex: 0 0 82% !important;
          max-width: 82% !important;
          scroll-snap-align: start !important;
        }
        #dir-full-grid {
          display: grid !important;
          grid-template-columns: 1fr !important;
          gap: 16px !important;
        }
        table {
          min-width: 620px !important;
        }
        .table-wrap, [class*="table"] {
          overflow-x: auto !important;
          -webkit-overflow-scrolling: touch !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /* ─── 6. DATA TABEL DASHBOARD MITRA ───────────────────────── */
  function restoreMitraTableData() {
    const ws = document.getElementById('mitra-workspace');
    const tbody = document.getElementById('mitra-data-tbody');
    if (!ws || !tbody || ws.hidden) return;

    const activeTab = ws.querySelector('[data-mitra-tab].active');
    const tabMode = activeTab ? activeTab.dataset.mitraTab : 'jobs';
    const list = tabMode === 'housings' ? getHousings() : tabMode === 'eateries' ? getEateries() : getJobs();

    Array.from(tbody.querySelectorAll('tr')).forEach((tr, idx) => {
      const tds = tr.querySelectorAll('td');
      const item = list[idx];
      if (!item || tds.length < 3) return;

      if (tabMode === 'jobs') {
        tds[0].innerHTML = `<strong>${esc(item.judul)}</strong><br><span style="font-size:0.75rem;color:var(--clr-text-sec);">${esc(item.sektor || 'Lowongan Kerja')}</span>`;
        tds[1].textContent = item.area || 'Samarinda';
        tds[2].textContent = `${rp(item.gaji_min)} – ${rp(item.gaji_max)}`;
      } else if (tabMode === 'housings') {
        tds[0].innerHTML = `<strong>${esc(item.nama)}</strong><br><span style="font-size:0.75rem;color:var(--clr-text-sec);">Tipe ${(item.tipe || 'Campur').toUpperCase()} · Sisa ${getSisaKamar(item)} kamar</span>`;
        tds[1].textContent = item.area || 'Samarinda';
        tds[2].textContent = `${rp(item.harga)} / bln`;
      } else {
        tds[0].innerHTML = `<strong>${esc(item.nama)}</strong><br><span style="font-size:0.75rem;color:var(--clr-text-sec);">Buka ${esc(item.jam_buka || '07.00 – 21.00')}</span>`;
        tds[1].textContent = item.area || 'Samarinda';
        tds[2].textContent = 'Rata-rata Rp 15.000';
      }
    });
  }

  /* ─── 7. PASANG GAMBAR KE KARTU & BERSIHKAN POP-UP GANDA ──── */
  function patchImages() {
    document.querySelectorAll('.sr-modal-banner').forEach((el) => el.remove());

    const jobsGrid = document.getElementById('jobs-grid');
    if (jobsGrid) {
      const jobs = getJobs();
      Array.from(jobsGrid.children).forEach((card, idx) => {
        const titleText = card.querySelector('h3, .job-title')?.textContent?.trim() || '';
        const job = jobs.find((j) => j.judul === titleText) || jobs[idx];
        if (!job) return;
        const imgSrc = getCategoryImage(job, 'loker');
        let banner = card.querySelector('.sr-card-banner');
        if (!banner) {
          banner = document.createElement('div');
          banner.className = 'sr-card-banner';
          banner.style.margin = '-16px -16px 12px -16px';
          banner.innerHTML = `<img src="${esc(imgSrc)}" alt="${esc(job.judul)}">`;
          card.insertBefore(banner, card.firstChild);
        } else {
          const img = banner.querySelector('img');
          if (img && img.getAttribute('src') !== imgSrc) img.src = imgSrc;
        }
      });
    }

    const housingGrid = document.getElementById('housing-grid');
    if (housingGrid) {
      const housings = getHousings();
      Array.from(housingGrid.children).forEach((card, idx) => {
        const titleText = card.querySelector('h3')?.textContent?.trim() || '';
        const h = housings.find((x) => x.nama === titleText) || housings[idx];
        if (!h) return;
        const imgSrc = getCategoryImage(h, 'kos');
        if (card.dataset.srKosImg === imgSrc) return;
        card.dataset.srKosImg = imgSrc;

        const sisa = getSisaKamar(h);
        const facs = Array.isArray(h.fasilitas) && h.fasilitas.length > 0 ? h.fasilitas.slice(0, 3) : ['WiFi', 'Kasur & Lemari', 'Parkir Motor'];
        const tipeLabel = (h.tipe || 'Campur').toUpperCase();

        card.innerHTML = `
          <div class="sr-card-banner" style="height:170px;">
            <img src="${esc(imgSrc)}" alt="${esc(h.nama)}">
            <span style="position:absolute;top:10px;right:10px;background:rgba(15,23,42,0.88);color:#fff;font-size:0.7rem;font-weight:800;padding:4px 10px;border-radius:999px;">${esc(tipeLabel)}</span>
            <span style="position:absolute;bottom:10px;left:10px;background:rgba(15,23,42,0.9);color:#fb923c;font-size:0.72rem;font-weight:800;padding:4px 10px;border-radius:999px;">🚪 Sisa ${sisa} kamar kosong</span>
          </div>
          <div class="sr-kos-info-wrap">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:0.73rem;font-weight:700;color:var(--clr-text-sec);">📍 ${esc(h.area || 'Samarinda')}</span>
              <span style="font-size:0.73rem;font-weight:800;color:#d97706;">★ ${esc(String(h.rating || '4.6'))}</span>
            </div>
            <h3 style="font-size:1rem;font-weight:800;margin:2px 0;line-height:1.3;">${esc(h.nama)}</h3>
            <div style="font-size:0.75rem;color:var(--clr-text-sec);">${esc(h.alamat || h.area || '')}</div>
            <div style="font-size:0.96rem;font-weight:800;color:var(--clr-orange-dark);margin:4px 0;">${rp(h.harga)} <span style="font-size:0.72rem;font-weight:600;color:var(--clr-text-sec);">/ bln</span></div>
            <div style="display:flex;flex-wrap:wrap;gap:4px;">
              ${facs.map((f) => `<span style="font-size:0.67rem;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--clr-bg);border:1px solid var(--clr-border);color:var(--clr-text-sec);">✓ ${esc(f)}</span>`).join('')}
            </div>
          </div>
          <div class="sr-kos-btn-wrap">
            <button type="button" class="btn btn-primary btn-sm btn-block" onclick="if(window.switchDirectoryTab){switchDirectoryTab('kos','${esc(String(h.id))}')}">
              🏠 Detail &amp; Booking Kamar (${sisa > 0 ? 'Sisa ' + sisa : 'Penuh'})
            </button>
          </div>
        `;
      });
    }

    const eateryGrid = document.getElementById('eatery-grid');
    if (eateryGrid) {
      const eateries = getEateries();
      Array.from(eateryGrid.children).forEach((card, idx) => {
        const titleText = card.querySelector('h3')?.textContent?.trim() || '';
        const e = eateries.find((x) => x.nama === titleText) || eateries[idx];
        if (!e) return;
        const imgSrc = getCategoryImage(e, 'warung');
        let banner = card.querySelector('.sr-card-banner');
        if (!banner) {
          banner = document.createElement('div');
          banner.className = 'sr-card-banner';
          banner.innerHTML = `<img src="${esc(imgSrc)}" alt="${esc(e.nama)}">`;
          card.insertBefore(banner, card.firstChild);
        } else {
          const img = banner.querySelector('img');
          if (img && img.getAttribute('src') !== imgSrc) img.src = imgSrc;
        }
      });
    }
  }

  function runAll() {
    injectStyles();
    restoreMitraTableData();
    patchImages();
  }

  bindHeaderCaptureOnce();
  applyTheme(localStorage.getItem('sr_theme') || 'light');

  window.addEventListener('DOMContentLoaded', () => {
    applyTheme(localStorage.getItem('sr_theme') || 'light');
    setTimeout(runAll, 120);
    setInterval(runAll, 500);
  });
})();