/**
 * Sobat Rantau v2.1 — js/images.js
 * Pemetaan gambar terpusat + kompresi upload + fallback SVG aman.
 */

import { Store } from './data.js';

export const PHOTO_PATHS = {
  // Hero Utama
  'hero-samarinda': 'Tampilan Utama/images (1).jpg',

  // Logo & Foto Pemberi Kerja
  e1: 'perusahaan/images (12).jpg',
  e2: 'perusahaan/images (13).jpg',
  e3: 'perusahaan/images (14).jpg',
  e4: 'perusahaan/images (15).jpg',
  e5: 'perusahaan/images (16).jpg',
  e6: 'perusahaan/images (17).jpg',
  e7: 'perusahaan/images (18).jpg',
  e8: 'perusahaan/images (19).jpg',
  e9: 'perusahaan/images (20).jpg',

  // Foto Kos (4:3)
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

  // Foto Warung (4:3)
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

const JOB_PHOTO_KEYS = ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9'];

export function createFallbackDataUrl(label = 'FOTO', ratio = '4:3') {
  const safeLabel = String(label).slice(0, 22);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="#EEF6E7"/>
    <rect x="16" y="16" width="368" height="268" rx="16" fill="none" stroke="#A2CB8B" stroke-width="2" stroke-dasharray="6 6"/>
    <text x="200" y="144" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="#1F3D2B">${safeLabel}</text>
    <text x="200" y="168" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#5B6B60">${ratio}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

export function getImageSrc(keyOrDataUrl, fallbackLabel = 'SOBAT RANTAU') {
  if (!keyOrDataUrl) return createFallbackDataUrl(fallbackLabel);
  const raw = String(keyOrDataUrl).trim();
  if (raw.startsWith('data:') || raw.startsWith('http') || raw.includes('/')) {
    return raw;
  }
  const custom = Store.getCustomPhotos();
  if (custom[raw]) return custom[raw];
  return PHOTO_PATHS[raw] || createFallbackDataUrl(fallbackLabel);
}

/** Resolusi foto yang konsisten untuk Loker, Kos, dan Warung di Beranda maupun Direktori */
export function getItemImageSrc(item, category = 'loker') {
  const custom = Store.getCustomPhotos();
  if (item?.id && custom[item.id]) return custom[item.id];

  const raw = item?.foto || item?.gambar || item?.image || item?.img;
  if (raw) {
    const clean = String(raw).trim();
    if (clean.startsWith('data:') || clean.startsWith('http') || clean.includes('/')) {
      return clean;
    }
    if (custom[clean]) return custom[clean];
    if (PHOTO_PATHS[clean]) return PHOTO_PATHS[clean];
  }

  if (category === 'loker') {
    if (item?.employer_id && custom[item.employer_id]) return custom[item.employer_id];
    if (item?.employer_id && PHOTO_PATHS[item.employer_id]) return PHOTO_PATHS[item.employer_id];
    const num = parseInt(String(item?.id || '').replace(/\D/g, ''), 10) || 1;
    const key = JOB_PHOTO_KEYS[(num - 1) % JOB_PHOTO_KEYS.length];
    return PHOTO_PATHS[key];
  }

  if (category === 'kos') {
    if (item?.id && PHOTO_PATHS[item.id]) return PHOTO_PATHS[item.id];
    return PHOTO_PATHS.h1;
  }

  if (category === 'warung') {
    if (item?.id && PHOTO_PATHS[item.id]) return PHOTO_PATHS[item.id];
    return PHOTO_PATHS.eat1;
  }

  return createFallbackDataUrl('SOBAT RANTAU');
}

export function renderSmartImg(keyOrDataUrl, alt, { width = 400, height = 300, className = '', fallbackLabel = 'FOTO' } = {}) {
  const src = getImageSrc(keyOrDataUrl, fallbackLabel);
  const fallback = createFallbackDataUrl(fallbackLabel, `${width}:${height}`);
  return `<img src="${src}" alt="${alt}" width="${width}" height="${height}" class="${className}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${fallback}';" />`;
}

/** Kompres gambar upload maksimal lebar/tinggi 900px */
export function compressImageFile(file, maxDim = 900, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file || !String(file.type || '').startsWith('image/')) {
      reject(new Error('File harus berupa gambar (JPG, PNG, atau WebP).'));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('Ukuran gambar maksimal 8 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Gagal memproses file gambar.'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}