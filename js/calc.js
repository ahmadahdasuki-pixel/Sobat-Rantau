/**
 * Sobat Rantau v2.1 — js/calc.js
 * Kalkulator gaji vs biaya hidup Samarinda (input angka murni + autofill).
 */

import { Store, formatRp } from './data.js';

const FIELD_MAP = {
  gaji: 'calc-gaji',
  kos: 'calc-kos',
  makanPerKali: 'calc-makan-per-kali',
  makanKaliHari: 'calc-makan-kali-hari',
  makanHariBulan: 'calc-makan-hari-bulan',
  transport: 'calc-transport',
  lain: 'calc-lain'
};

const ALL_INPUT_IDS = Object.values(FIELD_MAP);

const MAX_LIMITS = {
  'calc-gaji': 100000000,
  'calc-kos': 50000000,
  'calc-makan-per-kali': 5000000,
  'calc-makan-kali-hari': 10,
  'calc-makan-hari-bulan': 31,
  'calc-transport': 20000000,
  'calc-lain': 50000000
};

const autofillSource = {
  job: null,
  housing: null,
  meal: null
};

export function parseNumericInput(str) {
  const digits = String(str ?? '').replace(/\D/g, '');
  if (!digits) return 0;
  const parsed = Number(digits);
  return Number.isSafeInteger(parsed) ? parsed : Number.MAX_SAFE_INTEGER;
}

function setInputValue(id, val, allowEmpty = false) {
  const el = document.getElementById(id);
  if (!el) return;
  let clean = Math.max(0, Math.round(Number(val) || 0));
  if (MAX_LIMITS[id] && clean > MAX_LIMITS[id]) clean = MAX_LIMITS[id];
  if (clean === 0 && allowEmpty) {
    el.value = '';
    el.dataset.empty = '1';
    return;
  }
  el.value = String(clean);
  el.dataset.empty = '0';
}

function readField(id) {
  const el = document.getElementById(id);
  return el ? parseNumericInput(el.value) : 0;
}

export function clearCalcInputs() {
  ALL_INPUT_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = '';
    el.dataset.empty = '1';
  });
  autofillSource.job = null;
  autofillSource.housing = null;
  autofillSource.meal = null;
  updateAutofillSummary();
  recalculate();
}

export function setCalcValues(values = {}) {
  if (values.gaji !== undefined) setInputValue(FIELD_MAP.gaji, values.gaji, values.gaji === '');
  if (values.kos !== undefined) setInputValue(FIELD_MAP.kos, values.kos, values.kos === '');
  if (values.makanPerKali !== undefined) setInputValue(FIELD_MAP.makanPerKali, values.makanPerKali, values.makanPerKali === '');
  if (values.makanKaliHari !== undefined) setInputValue(FIELD_MAP.makanKaliHari, values.makanKaliHari, values.makanKaliHari === '');
  if (values.makanHariBulan !== undefined) setInputValue(FIELD_MAP.makanHariBulan, values.makanHariBulan, values.makanHariBulan === '');
  if (values.transport !== undefined) setInputValue(FIELD_MAP.transport, values.transport, values.transport === '');
  if (values.lain !== undefined) setInputValue(FIELD_MAP.lain, values.lain, values.lain === '');
  recalculate();
}

export function stepCalcField(key, delta) {
  const id = FIELD_MAP[key] || key;
  const el = document.getElementById(id);
  if (!el) return;
  const current = readField(id);
  const next = Math.max(0, current + (Number(delta) || 0));
  setInputValue(id, next, false);
  recalculate();
  return getCalcValues();
}

export function getCalcValues() {
  const gaji = readField(FIELD_MAP.gaji);
  const kos = readField(FIELD_MAP.kos);
  const perKali = readField(FIELD_MAP.makanPerKali);
  const kali = readField(FIELD_MAP.makanKaliHari);
  const hari = readField(FIELD_MAP.makanHariBulan);
  const makan = perKali * kali * hari;
  const transport = readField(FIELD_MAP.transport);
  const lain = readField(FIELD_MAP.lain);
  const totalBiaya = kos + makan + transport + lain;
  const sisa = gaji - totalBiaya;
  const tabunganPct = gaji > 0 ? Math.round((sisa / gaji) * 100) : 0;

  return { gaji, kos, perKali, kali, hari, makan, transport, lain, totalBiaya, sisa, tabunganPct };
}

export function recalculate() {
  const v = getCalcValues();
  const umk = Store.getSettings().umk || 3600000;

  const makanTotalEl = document.getElementById('calc-makan-total-label');
  if (makanTotalEl) makanTotalEl.textContent = `${formatRp(v.makan)}/bln`;

  const resBox = document.getElementById('calc-result');
  const statusEl = document.getElementById('calc-status-label');
  const sisaEl = document.getElementById('calc-sisa');
  const sisaLabelEl = document.getElementById('calc-sisa-label');
  const totalExpenseEl = document.getElementById('calc-total-expense-label');

  if (resBox && statusEl && sisaEl) {
    resBox.classList.remove('aman', 'paspan', 'defisit');
    sisaEl.classList.remove('defisit');

    if (v.gaji === 0 && v.totalBiaya === 0) {
      resBox.classList.add('paspan');
      statusEl.textContent = 'SIAP DIHITUNG';
    } else if (v.sisa < 0) {
      resBox.classList.add('defisit');
      sisaEl.classList.add('defisit');
      statusEl.textContent = 'DEFISIT — PENGELUARAN MELEBIHI GAJI';
    } else if (v.tabunganPct < 15) {
      resBox.classList.add('paspan');
      statusEl.textContent = 'PAS-PASAN — PERLU ATUR POS BELANJA';
    } else {
      resBox.classList.add('aman');
      statusEl.textContent = 'AMAN — BISA MENABUNG';
    }

    sisaEl.textContent = (v.sisa < 0 ? '- ' : '') + formatRp(Math.abs(v.sisa));
    if (sisaLabelEl) {
      sisaLabelEl.textContent = `Sisa per bulan · Tabungan: ${v.tabunganPct}% · Total biaya: ${formatRp(v.totalBiaya)}`;
    }
    if (totalExpenseEl) {
      totalExpenseEl.textContent = `Total Keluar: ${formatRp(v.totalBiaya)}`;
    }
  }

  const denom = Math.max(v.gaji, v.totalBiaya, 1);
  const items = [
    { label: 'Kos', val: v.kos, color: '#1F3D2B' },
    { label: 'Makan', val: v.makan, color: '#F4A340' },
    { label: 'Transport', val: v.transport, color: '#6e9e56' },
    { label: 'Lain-lain', val: v.lain, color: '#5B6B60' },
    { label: 'Sisa', val: Math.max(0, v.sisa), color: '#1f8f4e' }
  ];

  const stackedEl = document.getElementById('calc-stacked-bar');
  if (stackedEl) {
    stackedEl.innerHTML = items
      .map((it) => {
        const w = Math.min(100, (it.val / denom) * 100);
        return `<span class="stacked-seg" style="width:${w.toFixed(2)}%;background:${it.color};" title="${it.label}: ${formatRp(it.val)}"></span>`;
      })
      .join('');
  }

  const breakdownEl = document.getElementById('calc-breakdown');
  if (breakdownEl) {
    breakdownEl.innerHTML = `<div class="statement-detail-list">${items
      .map((it) => {
        const pct = Math.min(100, Math.round((it.val / denom) * 100));
        return `
          <div class="bar-row">
            <span>${it.label}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${it.color};"></div></div>
            <span>${pct}%</span>
            <span style="text-align:right;font-weight:700;">${formatRp(it.val)}</span>
          </div>
        `;
      })
      .join('')}</div>`;
  }

  const umkEl = document.getElementById('umk-compare');
  if (umkEl) {
    const diff = v.gaji - umk;
    const diffText =
      diff >= 0
        ? `lebih tinggi <strong>${formatRp(diff)}</strong> dari UMK`
        : `lebih rendah <strong>${formatRp(Math.abs(diff))}</strong> dari UMK`;
    umkEl.innerHTML = `UMK Samarinda saat ini <strong>${formatRp(umk)}</strong>. Gaji yang kamu masukkan ${diffText}.`;
  }

  const footerUmk = document.getElementById('footer-umk');
  if (footerUmk) footerUmk.textContent = formatRp(umk);
}

function updateAutofillSummary() {
  const el = document.getElementById('calc-autofill-note');
  if (!el) return;
  const parts = [];
  if (autofillSource.job) parts.push(`Loker: <strong>${autofillSource.job}</strong>`);
  if (autofillSource.housing) parts.push(`Kos: <strong>${autofillSource.housing}</strong>`);
  if (autofillSource.meal) parts.push(`Makan: <strong>${autofillSource.meal}</strong>`);
  el.innerHTML = parts.length
    ? `Terisi otomatis dari → ${parts.join(' · ')}`
    : 'Belum ada loker, kos, atau paket makan dipilih. Kamu bisa ubah angka langsung di kolom.';
}

export function autofillFromJob(job) {
  if (!job) return;
  const avg = Math.round(((job.gaji_min || 0) + (job.gaji_max || job.gaji_min || 0)) / 2);
  setInputValue(FIELD_MAP.gaji, avg, false);
  autofillSource.job = `${job.judul} (${formatRp(avg)})`;
  updateAutofillSummary();
  recalculate();
}

export function autofillFromHousing(housing) {
  if (!housing) return;
  setInputValue(FIELD_MAP.kos, housing.harga, false);
  autofillSource.housing = `${housing.nama} (${formatRp(housing.harga)})`;
  updateAutofillSummary();
  recalculate();
}

export function autofillFromMealPackage(dailyTotal, eateryName, freq = 2) {
  const safeFreq = Math.max(1, Math.min(10, Number(freq) || 2));
  const perMeal = Math.round(dailyTotal / safeFreq);
  setInputValue(FIELD_MAP.makanPerKali, perMeal, false);
  setInputValue(FIELD_MAP.makanKaliHari, safeFreq, false);
  setInputValue(FIELD_MAP.makanHariBulan, 30, false);
  autofillSource.meal = `${eateryName} (${formatRp(dailyTotal)}/hari · ${safeFreq}x)`;
  updateAutofillSummary();
  recalculate();
}

export function initCalc(onBudgetChange = null) {
  ALL_INPUT_IDS.forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;

    if (input.type === 'number') {
      input.type = 'text';
      input.inputMode = 'numeric';
    }

    input.addEventListener('input', () => {
      const digitsOnly = String(input.value || '').replace(/\D/g, '');
      if (!digitsOnly) {
        input.value = '';
        input.dataset.empty = '1';
      } else {
        input.dataset.empty = '0';
        const limit = MAX_LIMITS[id];
        const cleanNum = limit ? Math.min(limit, Number(digitsOnly)) : Number(digitsOnly);
        const nextStr = String(cleanNum);
        if (input.value !== nextStr) {
          input.value = nextStr;
        }
      }
      recalculate();
      if (onBudgetChange) onBudgetChange(getCalcValues());
    });
  });

  clearCalcInputs();
}