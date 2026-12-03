/**
 * Sobat Rantau v2.1 — js/detail-loker.js
 * Halaman Tab Baru: Detail Loker, Fasilitas, Peta Lokasi & Form Lamaran (Email + WA Perusahaan).
 */

import {
  Store,
  employers,
  haversineKm,
  formatRp,
  escapeHtml,
  daysUntilDeadline
} from './data.js';

let detailMap = null;
let selectedCvFile = null;

function showDetailToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('toast-show'));
  setTimeout(() => {
    toast.classList.remove('toast-show');
    setTimeout(() => toast.remove(), 260);
  }, 3400);
}

function formatWhatsappDisplay(wa) {
  const clean = String(wa || '').replace(/\D/g, '');
  if (clean.startsWith('62')) {
    return '+62 ' + clean.slice(2).replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3');
  }
  return clean || '-';
}

function getJobFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const jobId = params.get('id');
  const allJobs = Store.getJobs();
  if (jobId) {
    const found = allJobs.find((j) => j.id === jobId);
    if (found) return found;
  }
  return Store.getActiveJobs()[0] || allJobs[0] || null;
}

function getEmployerInfo(job) {
  const emp = employers.find((e) => e.id === job.employer_id);
  return {
    nama: emp?.nama || 'Perusahaan Mitra Samarinda',
    alamat: emp?.alamat || `${job.area}, Samarinda, Kalimantan Timur`,
    kontak: job.wa || emp?.kontak || '6281254001100',
    email: job.email || emp?.email || 'hrd@sobatrantau.id'
  };
}

function getNearestPlaces(job) {
  const housings = Store.getActiveHousings()
    .map((h) => ({ ...h, distance: haversineKm(job.lat, job.lng, h.lat, h.lng) }))
    .sort((a, b) => a.distance - b.distance);

  const eateries = Store.getActiveEateries()
    .map((e) => ({ ...e, distance: haversineKm(job.lat, job.lng, e.lat, e.lng) }))
    .sort((a, b) => a.distance - b.distance);

  return {
    nearestHousings: housings.slice(0, 3),
    nearestEateries: eateries.slice(0, 3)
  };
}

function initDetailMap(job, employer, nearestHousings, nearestEateries) {
  const mapEl = document.getElementById('detail-job-map');
  if (!mapEl || typeof L === 'undefined') return;

  detailMap = L.map('detail-job-map', {
    center: [job.lat, job.lng],
    zoom: 16,
    minZoom: 12,
    maxZoom: 19,
    zoomControl: false
  });

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(detailMap);

  L.control.zoom({ position: 'bottomright' }).addTo(detailMap);

  const makePin = (color, text) =>
    L.divIcon({
      className: 'sr-map-pin',
      html: `<div style="background:${color};color:#fff;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;border:2.5px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.3);">${text}</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

  // Pin Lokasi Kerja Utama (K)
  L.marker([job.lat, job.lng], { icon: makePin('#F4A340', 'K') })
    .addTo(detailMap)
    .bindPopup(`<strong>${escapeHtml(job.judul)}</strong><br>${escapeHtml(employer.nama)}<br><small>${escapeHtml(employer.alamat)}</small>`)
    .openPopup();

  // Pin Kos Terdekat (H)
  nearestHousings.forEach((h) => {
    L.marker([h.lat, h.lng], { icon: makePin('#1F3D2B', 'H') })
      .addTo(detailMap)
      .bindPopup(`<strong>${escapeHtml(h.nama)}</strong><br>${formatRp(h.harga)}/bln · ${h.distance.toFixed(2)} km`);
  });

  // Pin Warung Terdekat (M)
  nearestEateries.forEach((e) => {
    L.marker([e.lat, e.lng], { icon: makePin('#6e9e56', 'M') })
      .addTo(detailMap)
      .bindPopup(`<strong>${escapeHtml(e.nama)}</strong><br>${escapeHtml(e.jam_buka)} · ${e.distance.toFixed(2)} km`);
  });

  // Garis rute Loker -> Kos terdekat -> Warung terdekat
  if (nearestHousings[0] && nearestEateries[0]) {
    const pts = [
      [job.lat, job.lng],
      [nearestHousings[0].lat, nearestHousings[0].lng],
      [nearestEateries[0].lat, nearestEateries[0].lng]
    ];
    L.polyline(pts, { color: '#ffffff', weight: 6, opacity: 0.9 }).addTo(detailMap);
    L.polyline(pts, {
      color: '#F4A340',
      weight: 4,
      opacity: 0.95,
      dashArray: '8, 8',
      className: 'route-line-animated'
    }).addTo(detailMap);
  }
}

function buildApplicationMessages(job, employer, payload) {
  const subject = `Lamaran Kerja: ${job.judul} - ${payload.nama}`;
  const bodyLines = [
    `Yth. HRD / Pimpinan ${employer.nama},`,
    ``,
    `Perkenalkan, saya bermaksud mengajukan lamaran kerja untuk posisi ${job.judul} (${job.area}) yang tercantum di portal Sobat Rantau Samarinda.`,
    ``,
    `Berikut data diri singkat saya:`,
    `- Nama Lengkap : ${payload.nama}`,
    `- Daerah Asal  : ${payload.asal}`,
    `- Status       : ${payload.status}`,
    `- No. Telepon  : ${payload.telepon}`,
    `- Email        : ${payload.email}`,
    `- Lampiran CV  : ${payload.cvName} (${payload.cvSizeKb} KB)`,
    ``,
    `Besar harapan saya dapat diberikan kesempatan wawancara. Terima kasih atas perhatian Bapak/Ibu.`,
    ``,
    `Hormat saya,`,
    `${payload.nama}`
  ];

  const plainText = bodyLines.join('\n');
  const waPhone = String(employer.kontak).replace(/\D/g, '');
  const waUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(plainText)}`;
  const mailtoUrl = `mailto:${encodeURIComponent(employer.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainText)}`;

  return { waUrl, mailtoUrl };
}

function renderDetailPage() {
  const container = document.getElementById('detail-loker-container');
  const breadcrumbTitle = document.getElementById('breadcrumb-job-title');
  const job = getJobFromUrl();

  if (!container || !job) {
    if (container) {
      container.innerHTML = `
        <div class="detail-card" style="grid-column: 1 / -1; text-align:center; padding: 48px 24px;">
          <h2>Lowongan Tidak Ditemukan</h2>
          <p style="margin: 10px 0 20px; color: var(--clr-text-sec);">Data lowongan tidak tersedia atau sudah kedaluwarsa.</p>
          <a href="index.html#loker" class="btn btn-primary">Lihat Semua Lowongan</a>
        </div>
      `;
    }
    return;
  }

  document.title = `${job.judul} — ${getEmployerInfo(job).nama} | Sobat Rantau`;
  if (breadcrumbTitle) breadcrumbTitle.textContent = job.judul;

  const employer = getEmployerInfo(job);
  const { nearestHousings, nearestEateries } = getNearestPlaces(job);
  const sisaHari = Math.max(0, daysUntilDeadline(job.batas_lamaran));
  const isSaved = Store.getSavedJobs().includes(job.id);
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${job.lat},${job.lng}`;

  container.innerHTML = `
    <!-- KOLOM KIRI: Identitas Loker, Fasilitas, Lokasi & Peta -->
    <div class="detail-left-col">
      <!-- Kartu Identitas Utama Loker -->
      <section class="detail-card">
        <div class="detail-job-top">
          <div class="detail-job-identity">
            <div class="detail-company-avatar">${escapeHtml(employer.nama.slice(0, 2).toUpperCase())}</div>
            <div>
              <div class="detail-badges-row">
                ${job.terverifikasi ? '<span class="badge-verified">✓ Terverifikasi</span>' : ''}
                <span class="tag">${escapeHtml(job.sektor)}</span>
                <span class="tag">${escapeHtml(job.jenis)}</span>
                <span class="tag tag-orange">${escapeHtml(job.area)}</span>
              </div>
              <h1 class="detail-job-title">${escapeHtml(job.judul)}</h1>
              <p class="detail-company-name">${escapeHtml(employer.nama)}</p>
            </div>
          </div>
          <button type="button" id="btn-detail-save" class="btn btn-outline btn-sm">
            ${isSaved ? '★ Tersimpan' : '☆ Simpan'}
          </button>
        </div>

        <div class="detail-salary-box">
          <div>
            <span class="detail-salary-label">Estimasi Gaji Bulanan</span>
            <div class="detail-salary-value">${formatRp(job.gaji_min)} – ${formatRp(job.gaji_max)}</div>
          </div>
          <div class="detail-deadline-pill ${sisaHari <= 5 ? 'urgent' : ''}">
            Batas Lamaran: <strong>${escapeHtml(job.batas_lamaran)}</strong> (Sisa ${sisaHari} hari)
          </div>
        </div>

        <!-- Identitas & Kontak Resmi Perusahaan -->
        <div class="detail-section-block">
          <h2 class="detail-subhead">Identitas &amp; Kontak Resmi Perusahaan</h2>
          <div class="detail-meta-grid">
            <div class="detail-meta-item">
              <span class="detail-meta-label">Nama Perusahaan</span>
              <strong>${escapeHtml(employer.nama)}</strong>
            </div>
            <div class="detail-meta-item">
              <span class="detail-meta-label">Alamat Lengkap</span>
              <strong>${escapeHtml(employer.alamat)}</strong>
            </div>
            <div class="detail-meta-item">
              <span class="detail-meta-label">Email HRD</span>
              <strong>${escapeHtml(employer.email)}</strong>
            </div>
            <div class="detail-meta-item">
              <span class="detail-meta-label">No. Telepon / WhatsApp</span>
              <strong>${escapeHtml(formatWhatsappDisplay(employer.kontak))}</strong>
            </div>
          </div>
        </div>

        <!-- Deskripsi Pekerjaan -->
        <div class="detail-section-block">
          <h2 class="detail-subhead">Deskripsi Pekerjaan</h2>
          <p class="detail-paragraph">${escapeHtml(job.deskripsi)}</p>
        </div>

        <!-- Fasilitas & Tunjangan -->
        <div class="detail-section-block">
          <h2 class="detail-subhead">Fasilitas &amp; Tunjangan Kerja</h2>
          <div class="detail-facility-grid">
            ${(job.fasilitas || [])
              .map((f) => `<div class="detail-facility-chip">✓ ${escapeHtml(f)}</div>`)
              .join('')}
          </div>
        </div>

        <!-- Persyaratan Pelamar -->
        <div class="detail-section-block" style="margin-bottom: 0;">
          <h2 class="detail-subhead">Kualifikasi &amp; Persyaratan</h2>
          <ul class="detail-req-list">
            ${(job.syarat || [])
              .map((s) => `<li>${escapeHtml(s)}</li>`)
              .join('')}
          </ul>
        </div>
      </section>

      <!-- Kartu Lokasi Detail & Peta Interaktif -->
      <section class="detail-card">
        <div class="detail-map-header">
          <div>
            <h2 class="detail-subhead" style="margin-bottom: 4px;">Lokasi Kerja &amp; Sekitar Perantau</h2>
            <p class="detail-map-addr">📍 ${escapeHtml(employer.alamat)} (Koordinat: ${job.lat.toFixed(4)}, ${job.lng.toFixed(4)})</p>
          </div>
          <a href="${googleMapsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
            Buka Google Maps ↗
          </a>
        </div>

        <div class="detail-map-legend">
          <span><i class="legend-dot" style="background:#F4A340;"></i> <strong>K</strong> Lokasi Kerja</span>
          <span><i class="legend-dot" style="background:#1F3D2B;"></i> <strong>H</strong> Kos Terdekat</span>
          <span><i class="legend-dot" style="background:#6e9e56;"></i> <strong>M</strong> Warung Makan</span>
        </div>

        <div class="detail-map-frame">
          <div id="detail-job-map" aria-label="Peta lokasi kerja dan fasilitas sekitar"></div>
        </div>

        <div class="detail-nearby-grid">
          <div class="detail-nearby-box">
            <h3>Kos Terdekat dari Lokasi Kerja</h3>
            <ul>
              ${nearestHousings
                .map(
                  (h) => `
                  <li>
                    <span>${escapeHtml(h.nama)}</span>
                    <strong>${formatRp(h.harga)}/bln · ${h.distance.toFixed(2)} km</strong>
                  </li>`
                )
                .join('')}
            </ul>
          </div>
          <div class="detail-nearby-box">
            <h3>Warung Makan Terdekat</h3>
            <ul>
              ${nearestEateries
                .map(
                  (e) => `
                  <li>
                    <span>${escapeHtml(e.nama)}</span>
                    <strong>${escapeHtml(e.jam_buka)} · ${e.distance.toFixed(2)} km</strong>
                  </li>`
                )
                .join('')}
            </ul>
          </div>
        </div>
      </section>
    </div>

    <!-- KOLOM KANAN: Form Lamaran Kerja Perantau -->
    <aside class="detail-right-col">
      <div class="detail-card detail-apply-card">
        <div class="apply-card-head">
          <span class="section-label" style="margin-bottom: 8px;">Formulir Lamaran</span>
          <h2 class="apply-card-title">Lamar Posisi Ini</h2>
          <p class="apply-card-sub">
            Lengkapi biodata &amp; unggah CV Anda. Data lamaran akan diteruskan langsung ke
            <strong>${escapeHtml(employer.email)}</strong> &amp; WhatsApp HRD.
          </p>
        </div>

        <form id="job-apply-form" novalidate>
          <div class="form-group">
            <label class="form-label" for="apply-nama">Nama Lengkap <span class="required">*</span></label>
            <input type="text" id="apply-nama" class="form-control" placeholder="Contoh: Ahmad Rizky Pratama" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="apply-asal">Daerah / Kota Asal <span class="required">*</span></label>
            <input type="text" id="apply-asal" class="form-control" placeholder="Contoh: Bontang / Balikpapan / Kutai Kartanegara" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="apply-status">Status Pelamar Saat Ini <span class="required">*</span></label>
            <select id="apply-status" class="form-select" required>
              <option value="">-- Pilih Status Anda --</option>
              <option value="Sudah berdomisili di Samarinda">Sudah berdomisili di Samarinda</option>
              <option value="Masih di daerah asal (Siap merantau ke Samarinda)">Masih di daerah asal (Siap merantau ke Samarinda)</option>
              <option value="Fresh Graduate / Lulusan Baru">Fresh Graduate / Lulusan Baru</option>
              <option value="Berpengalaman di bidang terkait">Berpengalaman di bidang terkait</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="apply-telepon">No. Telepon / WhatsApp Aktif <span class="required">*</span></label>
            <input type="tel" id="apply-telepon" class="form-control" placeholder="Contoh: 081234567890" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="apply-email">Email Pelamar <span class="required">*</span></label>
            <input type="email" id="apply-email" class="form-control" placeholder="Contoh: namaanda@email.com" required />
          </div>

          <div class="form-group">
            <label class="form-label" for="apply-cv">Upload File CV Lamaran (PDF / DOC / DOCX) <span class="required">*</span></label>
            <label for="apply-cv" class="cv-upload-dropzone" id="cv-dropzone">
              <span class="cv-upload-icon">📄</span>
              <span class="cv-upload-title" id="cv-file-label">Pilih atau seret file CV Anda ke sini</span>
              <span class="cv-upload-hint">Format: PDF, DOC, DOCX · Maksimal 5 MB</span>
              <input type="file" id="apply-cv" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" class="sr-only" required />
            </label>
          </div>

          <button type="submit" class="btn btn-primary btn-block btn-lg">
            Kirim Lamaran Sekarang <span class="arrow">→</span>
          </button>
        </form>

        <!-- Panel Hasil Submit & Tombol Kirim Langsung ke Email & WA Perusahaan -->
        <div id="apply-success-box" class="apply-success-box" hidden>
          <div class="apply-success-badge">✓ Data Lamaran Siap Dikirim</div>
          <h3>Berkas Lamaran Tercatat!</h3>
          <p id="apply-success-desc"></p>
          <div class="apply-dispatch-actions">
            <a id="btn-dispatch-wa" href="#" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-block">
              Kirim ke WhatsApp Perusahaan ↗
            </a>
            <a id="btn-dispatch-email" href="#" class="btn btn-outline btn-block">
              Kirim ke Email Perusahaan ↗
            </a>
          </div>
          <p class="apply-cv-reminder" id="apply-cv-reminder"></p>
        </div>
      </div>
    </aside>
  `;

  initDetailMap(job, employer, nearestHousings, nearestEateries);
  bindDetailEvents(job, employer);
}

function bindDetailEvents(job, employer) {
  // Tombol Simpan Loker
  const saveBtn = document.getElementById('btn-detail-save');
  saveBtn?.addEventListener('click', () => {
    const saved = Store.toggleSavedJob(job.id);
    saveBtn.textContent = saved ? '★ Tersimpan' : '☆ Simpan';
    showDetailToast(saved ? 'Loker disimpan ke daftar favorit.' : 'Loker dihapus dari simpanan.', 'info');
  });

  // Upload File CV
  const cvInput = document.getElementById('apply-cv');
  const cvLabel = document.getElementById('cv-file-label');
  const cvDropzone = document.getElementById('cv-dropzone');

  cvInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showDetailToast('Ukuran file CV maksimal 5 MB.', 'error');
      cvInput.value = '';
      selectedCvFile = null;
      return;
    }
    selectedCvFile = file;
    if (cvLabel) {
      cvLabel.textContent = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
    }
    cvDropzone?.classList.add('has-file');
  });

  // Submit Form Lamaran
  const form = document.getElementById('job-apply-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();

    const nama = document.getElementById('apply-nama')?.value.trim() || '';
    const asal = document.getElementById('apply-asal')?.value.trim() || '';
    const status = document.getElementById('apply-status')?.value || '';
    const telepon = document.getElementById('apply-telepon')?.value.trim() || '';
    const email = document.getElementById('apply-email')?.value.trim() || '';

    if (!nama || !asal || !status || !telepon || !email) {
      showDetailToast('Harap lengkapi seluruh kolom biodata pelamar.', 'error');
      return;
    }
    if (nama.length < 3) {
      showDetailToast('Nama lengkap minimal 3 karakter.', 'error');
      return;
    }
    const cleanPhone = telepon.replace(/\D/g, '');
    if (!/^(08|628)\d{8,12}$/.test(cleanPhone)) {
      showDetailToast('Nomor WhatsApp harus valid (awalan 08 atau 628, 10–14 digit).', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      showDetailToast('Format email pelamar tidak valid.', 'error');
      return;
    }
    if (!selectedCvFile) {
      showDetailToast('Harap unggah file CV lamaran Anda terlebih dahulu.', 'error');
      return;
    }

    const payload = {
      job_id: job.id,
      job_judul: job.judul,
      perusahaan: employer.nama,
      nama,
      asal,
      status,
      telepon,
      email,
      cvName: selectedCvFile.name,
      cvSizeKb: Math.max(1, Math.round(selectedCvFile.size / 1024))
    };

    // Simpan ke localStorage Store agar terintegrasi dengan prototipe
    Store.addApplication(payload);

    const { waUrl, mailtoUrl } = buildApplicationMessages(job, employer, payload);

    const successBox = document.getElementById('apply-success-box');
    const successDesc = document.getElementById('apply-success-desc');
    const waBtn = document.getElementById('btn-dispatch-wa');
    const emailBtn = document.getElementById('btn-dispatch-email');
    const reminderEl = document.getElementById('apply-cv-reminder');

    if (successDesc) {
      successDesc.innerHTML = `Lamaran atas nama <strong>${escapeHtml(nama)}</strong> untuk posisi <strong>${escapeHtml(job.judul)}</strong> siap diteruskan ke <strong>${escapeHtml(employer.nama)}</strong>.`;
    }
    if (waBtn) waBtn.href = waUrl;
    if (emailBtn) emailBtn.href = mailtoUrl;
    if (reminderEl) {
      reminderEl.innerHTML = `📎 Lampirkan file <strong>${escapeHtml(selectedCvFile.name)}</strong> saat jendela WhatsApp / Email terbuka.`;
    }

    if (successBox) {
      successBox.hidden = false;
      successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Otomatis buka WhatsApp HRD & siapkan tombol Email perusahaan
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showDetailToast('Lamaran tercatat & diarahkan ke kontak perusahaan!', 'success');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('site-ready');

  const applyTheme = (theme) => {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('sr_theme', next);
    const icon = document.getElementById('theme-icon');
    if (icon) icon.textContent = next === 'dark' ? '☀️' : '🌙';
  };
  applyTheme(localStorage.getItem('sr_theme') || 'light');

  const btnTheme = document.getElementById('btn-theme');
  btnTheme?.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(isDark ? 'light' : 'dark');
  });

  renderDetailPage();
});