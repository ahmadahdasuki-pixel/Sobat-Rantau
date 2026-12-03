/**
 * Sobat Rantau v2.1 — js/forms.js
 * Form Tambah & Edit Loker, Kos, dan Warung (+ Menu) dengan Map Picker.
 */

import { Store, employers, escapeHtml, formatRp, getRelativeDate } from './data.js';
import { can, getCurrentUser, getCurrentRole } from './auth.js';
import { compressImageFile } from './images.js';

let pickerMap = null;
let pickerMarker = null;
let onDataSavedCallback = null;
let tempMenus = [];
let uploadedDataUrl = '';

function openFormPanelDom() {
  const panel = document.getElementById('form-panel');
  const backdrop = document.getElementById('form-panel-backdrop');
  if (panel) panel.classList.add('open');
  if (backdrop) backdrop.classList.add('open');
  document.body.classList.add('form-panel-active');
}

export function initForms(onSaved) {
  onDataSavedCallback = onSaved;
  if (!document.getElementById('form-panel')) {
    const panel = document.createElement('aside');
    panel.id = 'form-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.innerHTML = `
      <div class="form-panel-header">
        <h2 id="form-panel-title" style="font-size:1.05rem;">Tambah Data</h2>
        <button type="button" class="btn-close-modal" id="btn-close-form-panel" aria-label="Tutup form">✕</button>
      </div>
      <div class="form-panel-body" id="form-panel-body"></div>
    `;
    document.body.appendChild(panel);
    document.getElementById('btn-close-form-panel').addEventListener('click', closeFormPanel);
  }
  const backdrop = document.getElementById('form-panel-backdrop');
  if (backdrop && !backdrop.dataset.bound) {
    backdrop.dataset.bound = '1';
    backdrop.addEventListener('click', closeFormPanel);
  }
  window.closeFormPanel = closeFormPanel;
}

export function closeFormPanel() {
  const panel = document.getElementById('form-panel');
  const backdrop = document.getElementById('form-panel-backdrop');
  if (panel) panel.classList.remove('open');
  if (backdrop) backdrop.classList.remove('open');
  const adminOpen = document.getElementById('admin-panel')?.classList.contains('open');
  if (!adminOpen) {
    document.body.classList.remove('form-panel-active');
  }
  if (pickerMap) {
    pickerMap.remove();
    pickerMap = null;
  }
}

export function openAddDataSelector() {
  if (!can('create')) return;
  const title = document.getElementById('form-panel-title');
  const body = document.getElementById('form-panel-body');

  title.textContent = 'Pilih Jenis Data Baru';
  body.innerHTML = `
    <p style="font-size:0.86rem;color:var(--clr-text-sec);margin-bottom:16px;">
      Data baru dari Pemilik Usaha berstatus <strong>Menunggu Verifikasi</strong> dan akan tampil publik setelah disetujui Admin.
    </p>
    <div style="display:flex;flex-direction:column;gap:10px;">
      <button type="button" class="btn btn-primary btn-block" id="pick-form-job">+ Tambah Lowongan Kerja</button>
      <button type="button" class="btn btn-secondary btn-block" id="pick-form-housing">+ Tambah Kos / Kontrakan</button>
      <button type="button" class="btn btn-outline btn-block" id="pick-form-eatery">+ Tambah Warung Makan &amp; Menu</button>
    </div>
  `;
  openFormPanelDom();

  document.getElementById('pick-form-job').onclick = () => openJobForm(null);
  document.getElementById('pick-form-housing').onclick = () => openHousingForm(null);
  document.getElementById('pick-form-eatery').onclick = () => openEateryForm(null);
}

function mountMapPicker(containerId, latInputId, lngInputId, initLat = -0.4948, initLng = 117.1436) {
  setTimeout(() => {
    const el = document.getElementById(containerId);
    if (!el || typeof L === 'undefined') return;
    if (pickerMap) pickerMap.remove();

    pickerMap = L.map(containerId).setView([initLat, initLng], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(pickerMap);

    pickerMarker = L.marker([initLat, initLng], { draggable: true }).addTo(pickerMap);

    const syncCoords = (latlng) => {
      document.getElementById(latInputId).value = latlng.lat.toFixed(6);
      document.getElementById(lngInputId).value = latlng.lng.toFixed(6);
    };

    pickerMarker.on('dragend', () => syncCoords(pickerMarker.getLatLng()));
    pickerMap.on('click', (e) => {
      pickerMarker.setLatLng(e.latlng);
      syncCoords(e.latlng);
    });
  }, 80);
}

function validatePhone(wa) {
  const clean = String(wa || '').replace(/\D/g, '');
  return /^628\d{8,12}$/.test(clean) || /^08\d{8,12}$/.test(clean);
}

function normalizeWa(wa) {
  const clean = String(wa || '').replace(/\D/g, '');
  return clean.startsWith('0') ? '62' + clean.slice(1) : clean;
}

/* ─── Form Loker ─────────────────────────────────────────────── */
export function openJobForm(existing = null) {
  if (existing && !can('edit', existing)) return;
  if (!existing && !can('create')) return;

  const panel = document.getElementById('form-panel');
  document.getElementById('form-panel-title').textContent = existing ? 'Edit Lowongan Kerja' : 'Tambah Lowongan Kerja';

  const lat = existing?.lat ?? -0.4948;
  const lng = existing?.lng ?? 117.1436;

  document.getElementById('form-panel-body').innerHTML = `
    <form id="crud-job-form" novalidate>
      <div class="form-group">
        <label class="form-label">Judul Posisi <span class="required">*</span></label>
        <input type="text" id="f-job-judul" class="form-control" value="${escapeHtml(existing?.judul || '')}" required />
      </div>
      <div class="form-group">
        <label class="form-label">Perusahaan / Usaha <span class="required">*</span></label>
        <select id="f-job-employer" class="form-control">
          ${employers.map((e) => `<option value="${e.id}" ${existing?.employer_id === e.id ? 'selected' : ''}>${escapeHtml(e.nama)}</option>`).join('')}
        </select>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="form-group">
          <label class="form-label">Sektor</label>
          <select id="f-job-sektor" class="form-control">
            ${['Ritel', 'Administrasi', 'Perbankan', 'Logistik', 'F&B', 'Teknologi', 'Properti', 'Keamanan'].map((s) => `<option ${existing?.sektor === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Jenis Kerja</label>
          <select id="f-job-jenis" class="form-control">
            ${['Penuh Waktu', 'Kontrak', 'Paruh Waktu'].map((j) => `<option ${existing?.jenis === j ? 'selected' : ''}>${j}</option>`).join('')}
          </select>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="form-group">
          <label class="form-label">Gaji Minimal (Rp) <span class="required">*</span></label>
          <input type="number" id="f-job-gaji-min" class="form-control" min="0" value="${existing?.gaji_min ?? 3600000}" required />
        </div>
        <div class="form-group">
          <label class="form-label">Gaji Maksimal (Rp) <span class="required">*</span></label>
          <input type="number" id="f-job-gaji-max" class="form-control" min="0" value="${existing?.gaji_max ?? 4000000}" required />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Area Samarinda</label>
        <select id="f-job-area" class="form-control">
          ${['Samarinda Kota', 'Samarinda Ulu', 'Gunung Kelua', 'Samarinda Seberang', 'Sungai Pinang'].map((a) => `<option ${existing?.area === a ? 'selected' : ''}>${a}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Deskripsi Pekerjaan <span class="required">*</span></label>
        <textarea id="f-job-deskripsi" class="form-control" rows="3" required>${escapeHtml(existing?.deskripsi || '')}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Syarat (pisahkan dengan koma)</label>
        <input type="text" id="f-job-syarat" class="form-control" value="${escapeHtml((existing?.syarat || ['Minimal SMA/SMK', 'Jujur dan disiplin']).join(', '))}" />
      </div>
      <div class="form-group">
        <label class="form-label">Fasilitas (pisahkan dengan koma)</label>
        <input type="text" id="f-job-fasilitas" class="form-control" value="${escapeHtml((existing?.fasilitas || ['BPJS Kesehatan', 'Uang Makan']).join(', '))}" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="form-group">
          <label class="form-label">Batas Lamaran <span class="required">*</span></label>
          <input type="date" id="f-job-deadline" class="form-control" min="${getRelativeDate(0)}" value="${existing?.batas_lamaran || getRelativeDate(21)}" required />
        </div>
        <div class="form-group">
          <label class="form-label">WhatsApp HRD <span class="required">*</span></label>
          <input type="tel" id="f-job-wa" class="form-control" placeholder="0812xxxx atau 62812xxxx" value="${escapeHtml(existing?.wa || '6281254001101')}" required />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Pilih Titik Lokasi Kerja di Peta (klik atau geser pin)</label>
        <div id="job-picker-map" style="height:210px;border-radius:12px;border:1px solid var(--clr-border);"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
          <input type="text" id="f-job-lat" class="form-control" value="${lat}" readonly />
          <input type="text" id="f-job-lng" class="form-control" value="${lng}" readonly />
        </div>
      </div>
      <div id="f-job-err" class="form-error" style="margin-bottom:10px;"></div>
      <div class="form-actions">
        <button type="button" class="btn btn-ghost" id="btn-cancel-job">Batal</button>
        <button type="submit" class="btn btn-primary">Simpan Loker</button>
      </div>
    </form>
  `;

  openFormPanelDom();
  mountMapPicker('job-picker-map', 'f-job-lat', 'f-job-lng', lat, lng);
  document.getElementById('btn-cancel-job').onclick = closeFormPanel;

  document.getElementById('crud-job-form').onsubmit = (e) => {
    e.preventDefault();
    const formEl = e.target;
    formEl.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    const errEl = document.getElementById('f-job-err');
    errEl.textContent = '';

    const judulEl = document.getElementById('f-job-judul');
    const deskEl = document.getElementById('f-job-deskripsi');
    const gajiMinEl = document.getElementById('f-job-gaji-min');
    const gajiMaxEl = document.getElementById('f-job-gaji-max');
    const deadlineEl = document.getElementById('f-job-deadline');
    const waEl = document.getElementById('f-job-wa');

    const judul = judulEl.value.trim();
    const gajiMin = Number(gajiMinEl.value);
    const gajiMax = Number(gajiMaxEl.value);
    const deadline = deadlineEl.value;
    const wa = waEl.value.trim();
    const deskripsi = deskEl.value.trim();

    if (judul.length < 3) {
      judulEl.classList.add('is-invalid');
      errEl.textContent = 'Judul posisi wajib diisi minimal 3 karakter.';
      return;
    }
    if (deskripsi.length < 10) {
      deskEl.classList.add('is-invalid');
      errEl.textContent = 'Deskripsi pekerjaan wajib diisi minimal 10 karakter.';
      return;
    }
    if (!Number.isFinite(gajiMin) || gajiMin < 500000) {
      gajiMinEl.classList.add('is-invalid');
      errEl.textContent = 'Gaji minimal harus valid (minimal Rp 500.000).';
      return;
    }
    if (!Number.isFinite(gajiMax) || gajiMax < gajiMin) {
      gajiMaxEl.classList.add('is-invalid');
      errEl.textContent = 'Gaji maksimal tidak boleh lebih kecil dari gaji minimal.';
      return;
    }
    if (!deadline || deadline < getRelativeDate(0)) {
      deadlineEl.classList.add('is-invalid');
      errEl.textContent = 'Batas lamaran tidak boleh tanggal yang sudah lewat.';
      return;
    }
    if (!validatePhone(wa)) {
      waEl.classList.add('is-invalid');
      errEl.textContent = 'Format nomor WhatsApp tidak valid (gunakan awalan 08 atau 628, 10–14 digit).';
      return;
    }

    const user = getCurrentUser();
    const payload = {
      judul,
      employer_id: document.getElementById('f-job-employer').value,
      sektor: document.getElementById('f-job-sektor').value,
      jenis: document.getElementById('f-job-jenis').value,
      gaji_min: gajiMin,
      gaji_max: gajiMax,
      area: document.getElementById('f-job-area').value,
      deskripsi,
      syarat: document.getElementById('f-job-syarat').value.split(',').map((s) => s.trim()).filter(Boolean),
      fasilitas: document.getElementById('f-job-fasilitas').value.split(',').map((s) => s.trim()).filter(Boolean),
      batas_lamaran: deadline,
      wa: normalizeWa(wa),
      lat: parseFloat(document.getElementById('f-job-lat').value),
      lng: parseFloat(document.getElementById('f-job-lng').value),
      owner_id: existing?.owner_id || user?.id || 'pemilik-1',
      status: getCurrentRole() === 'admin' ? (existing?.status || 'aktif') : 'menunggu',
      terverifikasi: getCurrentRole() === 'admin'
    };

    if (existing) {
      Store.updateJob(existing.id, payload);
    } else {
      Store.addJob(payload);
    }

    closeFormPanel();
    if (onDataSavedCallback) onDataSavedCallback('Loker berhasil disimpan.');
  };
}

/* ─── Form Kos ───────────────────────────────────────────────── */
export function openHousingForm(existing = null) {
  if (existing && !can('edit', existing)) return;
  if (!existing && !can('create')) return;

  uploadedDataUrl = existing?.foto || 'h1';
  const lat = existing?.lat ?? -0.4932;
  const lng = existing?.lng ?? 117.1450;
  document.getElementById('form-panel-title').textContent = existing ? 'Edit Kos / Kontrakan' : 'Tambah Kos / Kontrakan';

  document.getElementById('form-panel-body').innerHTML = `
    <form id="crud-housing-form" novalidate>
      <div class="form-group">
        <label class="form-label">Nama Kos / Kontrakan <span class="required">*</span></label>
        <input type="text" id="f-kos-nama" class="form-control" value="${escapeHtml(existing?.nama || '')}" required />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
        <div class="form-group">
          <label class="form-label">Tipe</label>
          <select id="f-kos-tipe" class="form-control">
            <option value="putra" ${existing?.tipe === 'putra' ? 'selected' : ''}>Putra</option>
            <option value="putri" ${existing?.tipe === 'putri' ? 'selected' : ''}>Putri</option>
            <option value="campur" ${existing?.tipe === 'campur' ? 'selected' : ''}>Campur</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Harga / Bulan (Rp) <span class="required">*</span></label>
          <input type="number" id="f-kos-harga" class="form-control" min="100000" value="${existing?.harga ?? 750000}" required />
        </div>
        <div class="form-group">
          <label class="form-label">Sisa Kamar <span class="required">*</span></label>
          <input type="number" id="f-kos-sisa" class="form-control" min="0" max="100" value="${existing?.sisa_kamar ?? 3}" required />
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="form-group">
          <label class="form-label">Area Samarinda</label>
          <select id="f-kos-area" class="form-control">
            ${['Samarinda Kota', 'Samarinda Ulu', 'Gunung Kelua', 'Samarinda Seberang', 'Sungai Pinang'].map((a) => `<option ${existing?.area === a ? 'selected' : ''}>${a}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Alamat Lengkap</label>
          <input type="text" id="f-kos-alamat" class="form-control" placeholder="Jl. ..." value="${escapeHtml(existing?.alamat || '')}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Fasilitas (pisahkan koma)</label>
        <input type="text" id="f-kos-fasilitas" class="form-control" value="${escapeHtml((existing?.fasilitas || ['WiFi', 'Kamar Mandi Dalam', 'Parkir Motor']).join(', '))}" />
      </div>
      <div class="form-group">
        <label class="form-label">Nomor WhatsApp Pemilik <span class="required">*</span></label>
        <input type="tel" id="f-kos-wa" class="form-control" value="${escapeHtml(existing?.wa || '6281254002201')}" required />
      </div>
      <div class="form-group">
        <label class="form-label">Upload Foto Kos (JPG/PNG/WebP, maks. 8 MB)</label>
        <input type="file" id="f-kos-file" accept="image/*" class="form-control" />
      </div>
      <div class="form-group">
        <label class="form-label">Pilih Titik Lokasi Kos di Peta</label>
        <div id="kos-picker-map" style="height:200px;border-radius:12px;border:1px solid var(--clr-border);"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
          <input type="text" id="f-kos-lat" class="form-control" value="${lat}" readonly />
          <input type="text" id="f-kos-lng" class="form-control" value="${lng}" readonly />
        </div>
      </div>
      <div id="f-kos-err" class="form-error" style="margin-bottom:10px;"></div>
      <div class="form-actions">
        <button type="button" class="btn btn-ghost" id="btn-cancel-kos">Batal</button>
        <button type="submit" class="btn btn-primary">Simpan Kos</button>
      </div>
    </form>
  `;

  openFormPanelDom();
  mountMapPicker('kos-picker-map', 'f-kos-lat', 'f-kos-lng', lat, lng);
  document.getElementById('btn-cancel-kos').onclick = closeFormPanel;

  document.getElementById('f-kos-file').onchange = async (e) => {
    const file = e.target.files?.[0];
    const errEl = document.getElementById('f-kos-err');
    if (!file) return;
    try {
      uploadedDataUrl = await compressImageFile(file);
      errEl.textContent = '';
    } catch (err) {
      errEl.textContent = err?.message || 'File gambar tidak valid.';
      e.target.value = '';
    }
  };

  document.getElementById('crud-housing-form').onsubmit = (e) => {
    e.preventDefault();
    const formEl = e.target;
    formEl.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    const errEl = document.getElementById('f-kos-err');
    errEl.textContent = '';

    const namaEl = document.getElementById('f-kos-nama');
    const hargaEl = document.getElementById('f-kos-harga');
    const sisaEl = document.getElementById('f-kos-sisa');
    const waEl = document.getElementById('f-kos-wa');

    const nama = namaEl.value.trim();
    const harga = Number(hargaEl.value);
    const sisaKamar = Number(sisaEl.value);
    const wa = waEl.value.trim();

    if (nama.length < 3) {
      namaEl.classList.add('is-invalid');
      errEl.textContent = 'Nama kos wajib diisi minimal 3 karakter.';
      return;
    }
    if (!Number.isFinite(harga) || harga < 100000) {
      hargaEl.classList.add('is-invalid');
      errEl.textContent = 'Harga sewa kos minimal Rp 100.000 per bulan.';
      return;
    }
    if (!Number.isInteger(sisaKamar) || sisaKamar < 0 || sisaKamar > 100) {
      sisaEl.classList.add('is-invalid');
      errEl.textContent = 'Sisa kamar harus berupa angka bulat antara 0 hingga 100.';
      return;
    }
    if (!validatePhone(wa)) {
      waEl.classList.add('is-invalid');
      errEl.textContent = 'Format nomor WhatsApp tidak valid (awalan 08 atau 628, 10–14 digit).';
      return;
    }

    const user = getCurrentUser();
    const payload = {
      nama,
      tipe: document.getElementById('f-kos-tipe').value,
      harga,
      sisa_kamar: sisaKamar,
      area: document.getElementById('f-kos-area').value,
      alamat: document.getElementById('f-kos-alamat').value.trim(),
      fasilitas: document.getElementById('f-kos-fasilitas').value.split(',').map((s) => s.trim()).filter(Boolean),
      wa: normalizeWa(wa),
      foto: uploadedDataUrl || 'h1',
      lat: parseFloat(document.getElementById('f-kos-lat').value),
      lng: parseFloat(document.getElementById('f-kos-lng').value),
      owner_id: existing?.owner_id || user?.id || 'pemilik-1',
      status: getCurrentRole() === 'admin' ? (existing?.status || 'aktif') : 'menunggu'
    };

    if (existing) {
      Store.updateHousing(existing.id, payload);
    } else {
      Store.addHousing(payload);
    }

    closeFormPanel();
    if (onDataSavedCallback) onDataSavedCallback('Data kos berhasil disimpan.');
  };
}

/* ─── Form Warung + Daftar Menu ──────────────────────────────── */
export function openEateryForm(existing = null) {
  if (existing && !can('edit', existing)) return;
  if (!existing && !can('create')) return;

  uploadedDataUrl = existing?.foto || 'eat1';
  tempMenus = existing
    ? Store.getMenuByEatery(existing.id).map((m) => ({ ...m }))
    : [
        { nama: 'Nasi Ayam Geprek', harga: 15000, kelompok: 'makanan', favorit: true },
        { nama: 'Es Teh Manis', harga: 4000, kelompok: 'minuman', favorit: false }
      ];

  const lat = existing?.lat ?? -0.4940;
  const lng = existing?.lng ?? 117.1442;
  document.getElementById('form-panel-title').textContent = existing ? 'Edit Warung & Menu' : 'Tambah Warung & Menu';

  document.getElementById('form-panel-body').innerHTML = `
    <form id="crud-eatery-form" novalidate>
      <div class="form-group">
        <label class="form-label">Nama Warung <span class="required">*</span></label>
        <input type="text" id="f-eat-nama" class="form-control" value="${escapeHtml(existing?.nama || '')}" required />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="form-group">
          <label class="form-label">Jam Buka <span class="required">*</span></label>
          <input type="text" id="f-eat-jam" class="form-control" value="${escapeHtml(existing?.jam_buka || '07.00 – 21.00')}" required />
        </div>
        <div class="form-group">
          <label class="form-label">Area Samarinda</label>
          <select id="f-eat-area" class="form-control">
            ${['Samarinda Kota', 'Samarinda Ulu', 'Gunung Kelua', 'Samarinda Seberang', 'Sungai Pinang'].map((a) => `<option ${existing?.area === a ? 'selected' : ''}>${a}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Alamat Warung</label>
        <input type="text" id="f-eat-alamat" class="form-control" placeholder="Jl. ..." value="${escapeHtml(existing?.alamat || '')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Upload Foto Warung (JPG/PNG/WebP, maks. 8 MB)</label>
        <input type="file" id="f-eat-file" accept="image/*" class="form-control" />
      </div>

      <div class="form-group">
        <label class="form-label">Daftar Menu Warung <span class="required">*</span></label>
        <div id="f-eat-menu-list"></div>
        <div style="display:grid;grid-template-columns:1.3fr 0.9fr 0.9fr auto;gap:6px;margin-top:8px;">
          <input type="text" id="new-menu-nama" class="form-control" placeholder="Nama menu" />
          <input type="number" id="new-menu-harga" class="form-control" placeholder="Harga (Rp)" min="500" />
          <select id="new-menu-kelompok" class="form-control">
            <option value="makanan">Makanan</option>
            <option value="minuman">Minuman</option>
            <option value="paket">Paket</option>
          </select>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-add-temp-menu">+ Menu</button>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Pilih Titik Lokasi Warung di Peta</label>
        <div id="eat-picker-map" style="height:190px;border-radius:12px;border:1px solid var(--clr-border);"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
          <input type="text" id="f-eat-lat" class="form-control" value="${lat}" readonly />
          <input type="text" id="f-eat-lng" class="form-control" value="${lng}" readonly />
        </div>
      </div>
      <div id="f-eat-err" class="form-error" style="margin-bottom:10px;"></div>
      <div class="form-actions">
        <button type="button" class="btn btn-ghost" id="btn-cancel-eat">Batal</button>
        <button type="submit" class="btn btn-primary">Simpan Warung</button>
      </div>
    </form>
  `;

  const renderTempMenus = () => {
    const listEl = document.getElementById('f-eat-menu-list');
    listEl.innerHTML = tempMenus.map((m, idx) => `
      <div class="menu-item-row">
        <div>
          <strong>${escapeHtml(m.nama)}</strong>
          <span class="badge" style="margin-left:6px;">${escapeHtml(m.kelompok)}</span>
          <div style="font-size:0.8rem;color:var(--clr-orange);font-weight:700;">${formatRp(m.harga)}</div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-del-menu="${idx}">Hapus</button>
      </div>
    `).join('');
    listEl.querySelectorAll('[data-del-menu]').forEach((b) => {
      b.onclick = () => {
        tempMenus.splice(Number(b.dataset.delMenu), 1);
        renderTempMenus();
      };
    });
  };

  renderTempMenus();
  openFormPanelDom();
  mountMapPicker('eat-picker-map', 'f-eat-lat', 'f-eat-lng', lat, lng);

  document.getElementById('btn-cancel-eat').onclick = closeFormPanel;
  document.getElementById('f-eat-file').onchange = async (e) => {
    const file = e.target.files?.[0];
    const errEl = document.getElementById('f-eat-err');
    if (!file) return;
    try {
      uploadedDataUrl = await compressImageFile(file);
      errEl.textContent = '';
    } catch (err) {
      errEl.textContent = err?.message || 'File gambar tidak valid.';
      e.target.value = '';
    }
  };

  document.getElementById('btn-add-temp-menu').onclick = () => {
    const errEl = document.getElementById('f-eat-err');
    const namaEl = document.getElementById('new-menu-nama');
    const hargaEl = document.getElementById('new-menu-harga');
    const nama = namaEl.value.trim();
    const harga = Number(hargaEl.value);
    const kelompok = document.getElementById('new-menu-kelompok').value;

    namaEl.classList.remove('is-invalid');
    hargaEl.classList.remove('is-invalid');

    if (nama.length < 2) {
      namaEl.classList.add('is-invalid');
      errEl.textContent = 'Nama menu minimal 2 karakter.';
      return;
    }
    if (!Number.isFinite(harga) || harga < 500) {
      hargaEl.classList.add('is-invalid');
      errEl.textContent = 'Harga menu minimal Rp 500.';
      return;
    }

    errEl.textContent = '';
    tempMenus.push({ nama, harga: Math.round(harga), kelompok, favorit: false });
    namaEl.value = '';
    hargaEl.value = '';
    renderTempMenus();
  };

  document.getElementById('crud-eatery-form').onsubmit = (e) => {
    e.preventDefault();
    const formEl = e.target;
    formEl.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    const errEl = document.getElementById('f-eat-err');
    errEl.textContent = '';

    const namaEl = document.getElementById('f-eat-nama');
    const jamEl = document.getElementById('f-eat-jam');
    const nama = namaEl.value.trim();
    const jam = jamEl.value.trim();

    if (nama.length < 3) {
      namaEl.classList.add('is-invalid');
      errEl.textContent = 'Nama warung minimal 3 karakter.';
      return;
    }
    if (jam.length < 3) {
      jamEl.classList.add('is-invalid');
      errEl.textContent = 'Jam buka warung wajib diisi.';
      return;
    }

    // Jika user sudah mengetik menu di baris input tapi lupa klik "+ Menu", bantu tambahkan otomatis jika valid
    const pendingMenuNama = document.getElementById('new-menu-nama')?.value.trim();
    const pendingMenuHarga = Number(document.getElementById('new-menu-harga')?.value);
    if (pendingMenuNama && pendingMenuHarga >= 500) {
      tempMenus.push({
        nama: pendingMenuNama,
        harga: Math.round(pendingMenuHarga),
        kelompok: document.getElementById('new-menu-kelompok').value,
        favorit: false
      });
    }

    if (!tempMenus.length) {
      errEl.textContent = 'Tambahkan minimal 1 menu untuk warung.';
      return;
    }

    const user = getCurrentUser();
    const payload = {
      nama,
      jam_buka: jam,
      area: document.getElementById('f-eat-area').value,
      alamat: document.getElementById('f-eat-alamat').value.trim(),
      foto: uploadedDataUrl || 'eat1',
      lat: parseFloat(document.getElementById('f-eat-lat').value),
      lng: parseFloat(document.getElementById('f-eat-lng').value),
      owner_id: existing?.owner_id || user?.id || 'pemilik-1',
      status: getCurrentRole() === 'admin' ? (existing?.status || 'aktif') : 'menunggu'
    };

    let eateryId = existing?.id;
    if (existing) {
      Store.updateEatery(existing.id, payload);
      Store.getMenuByEatery(existing.id).forEach((old) => Store.deleteMenuItem(old.id));
    } else {
      const created = Store.addEatery(payload);
      eateryId = created.id;
    }

    tempMenus.forEach((m) => Store.addMenuItem({ ...m, eatery_id: eateryId, status: 'aktif' }));

    closeFormPanel();
    if (onDataSavedCallback) onDataSavedCallback('Warung dan daftar menu berhasil disimpan.');
  };
}