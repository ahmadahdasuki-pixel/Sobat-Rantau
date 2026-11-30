/**
 * Sobat Rantau v2.1 — js/map.js
 * Peta Leaflet + Rute Perantau (Loker -> Kos -> Warung) + Panel Sekitar Kerja.
 */

import { Store, facilities, haversineKm, formatRp, escapeHtml } from './data.js';

let map = null;
let anchorMarker = null;
let routeLayer = null;
let itemMarkers = [];
let markerByKey = new Map();
let selectedJob = null;
let activePointKey = null;
let currentPanelTab = 'housing';
let currentSort = 'distance';
let maxHousingBudget = 0;

const SAMARINDA_CENTER = [-0.4948, 117.1436];

function createPinIcon(color, label) {
  return L.divIcon({
    className: 'sr-map-pin',
    html: `<div style="background:${color};color:#fff;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.3);">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });
}

export function initMap() {
  const container = document.getElementById('map');
  if (!container || typeof L === 'undefined') return;

  map = L.map('map').setView(SAMARINDA_CENTER, 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  routeLayer = L.layerGroup().addTo(map);
}

export function setHousingBudgetFilter(budget) {
  maxHousingBudget = Number(budget) || 0;
  if (selectedJob) {
    renderMapItems();
    renderSidePanel();
  }
}

export function selectJobOnMap(job) {
  if (!map || !job) return;
  selectedJob = job;

  const hint = document.getElementById('map-hint');
  if (hint) hint.style.display = 'none';

  const contextText = document.getElementById('map-context-text');
  const label = document.getElementById('map-selected-job-label');
  const summaryHtml = `Titik kerja: <strong>${escapeHtml(job.judul)}</strong> (${escapeHtml(job.area)}) — garis rute menghubungkan kos &amp; warung terdekat.`;
  if (contextText) {
    contextText.innerHTML = summaryHtml;
  }
  if (label) {
    label.innerHTML = summaryHtml;
  }

  if (anchorMarker) map.removeLayer(anchorMarker);
  anchorMarker = L.marker([job.lat, job.lng], {
    icon: createPinIcon('#F4A340', 'K')
  })
    .addTo(map)
    .bindPopup(`<strong>${escapeHtml(job.judul)}</strong><br>${escapeHtml(job.area)}`)
    .openPopup();

  map.setView([job.lat, job.lng], 14);
  requestAnimationFrame(() => map?.invalidateSize());
  renderMapItems();
  renderSidePanel();
}

function getNearbyItems(category) {
  const anchorLat = selectedJob ? selectedJob.lat : SAMARINDA_CENTER[0];
  const anchorLng = selectedJob ? selectedJob.lng : SAMARINDA_CENTER[1];

  let list = [];
  if (category === 'housing') {
    list = Store.getActiveHousings()
      .filter((h) => !maxHousingBudget || h.harga <= maxHousingBudget)
      .map((h) => ({
        ...h,
        category: 'housing',
        distance: haversineKm(anchorLat, anchorLng, h.lat, h.lng)
      }));
  } else if (category === 'eatery') {
    list = Store.getActiveEateries().map((e) => ({
      ...e,
      category: 'eatery',
      harga: 15000,
      distance: haversineKm(anchorLat, anchorLng, e.lat, e.lng)
    }));
  } else {
    list = facilities.map((f) => ({
      ...f,
      category: 'facility',
      harga: 0,
      rating: 0,
      distance: haversineKm(anchorLat, anchorLng, f.lat, f.lng)
    }));
  }

  if (currentSort === 'price') {
    list.sort((a, b) => (a.harga || 0) - (b.harga || 0));
  } else if (currentSort === 'rating') {
    list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else {
    list.sort((a, b) => a.distance - b.distance);
  }
  return list;
}

function renderMapItems() {
  if (!map) return;
  itemMarkers.forEach((m) => map.removeLayer(m));
  itemMarkers = [];
  markerByKey.clear();
  routeLayer.clearLayers();

  const housings = getNearbyItems('housing');
  const eateries = getNearbyItems('eatery');

  housings.forEach((h) => {
    const marker = L.marker([h.lat, h.lng], { icon: createPinIcon('#1F3D2B', 'H') })
      .addTo(map)
      .bindPopup(`<strong>${escapeHtml(h.nama)}</strong><br>${formatRp(h.harga)}/bln · ${h.distance.toFixed(2)} km`);
    itemMarkers.push(marker);
    markerByKey.set(`housing:${h.id}`, marker);
  });

  eateries.forEach((e) => {
    const marker = L.marker([e.lat, e.lng], { icon: createPinIcon('#6e9e56', 'M') })
      .addTo(map)
      .bindPopup(`<strong>${escapeHtml(e.nama)}</strong><br>${escapeHtml(e.jam_buka)} · ${e.distance.toFixed(2)} km`);
    itemMarkers.push(marker);
    markerByKey.set(`eatery:${e.id}`, marker);
  });

  if (currentPanelTab === 'facility') {
    const facs = getNearbyItems('facility');
    facs.forEach((f) => {
      const marker = L.marker([f.lat, f.lng], { icon: createPinIcon('#1e6091', 'F') })
        .addTo(map)
        .bindPopup(`<strong>${escapeHtml(f.nama)}</strong><br>${escapeHtml(f.kategori)} · ${f.distance.toFixed(2)} km`);
      itemMarkers.push(marker);
      markerByKey.set(`facility:${f.id}`, marker);
    });
  }

  // Gambar garis rute perantau: Loker -> Kos terdekat -> Warung terdekat
  if (selectedJob && housings.length && eateries.length) {
    const nearestKos = housings[0];
    const nearestWarung = eateries[0];
    L.polyline(
      [
        [selectedJob.lat, selectedJob.lng],
        [nearestKos.lat, nearestKos.lng],
        [nearestWarung.lat, nearestWarung.lng]
      ],
      {
        color: '#F4A340',
        weight: 4,
        dashArray: '8, 8'
      }
    ).addTo(routeLayer);
  }
}

export function switchPanelTab(tab) {
  currentPanelTab = tab;
  document.querySelectorAll('.panel-tab').forEach((btn) => {
    const active = btn.dataset.panelTab === tab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  renderMapItems();
  renderSidePanel();
}

export function sortPanel(mode) {
  currentSort = mode;
  renderSidePanel();
}

export function renderSidePanel() {
  const container = document.getElementById('panel-list');
  if (!container) return;

  const items = getNearbyItems(currentPanelTab);
  if (!items.length) {
    container.innerHTML = `<div class="empty-state" style="padding:36px 16px;"><p>Tidak ada tempat yang sesuai filter saat ini.</p></div>`;
    return;
  }

  container.innerHTML = items.map((item) => {
    const pct = Math.max(8, Math.min(100, Math.round(100 - item.distance * 15)));
    const extra =
      item.category === 'housing'
        ? `<span class="panel-item-price">${formatRp(item.harga)}/bln</span>`
        : item.category === 'eatery'
          ? `<span>${escapeHtml(item.jam_buka)}</span>`
          : `<span>${escapeHtml(item.kategori)}</span>`;
    const isHighlighted = activePointKey === `${item.category}:${item.id}`;

    return `
      <div class="panel-item ${isHighlighted ? 'highlighted' : ''}" role="listitem" onclick="focusMapPoint(${item.lat}, ${item.lng}, '${item.category}', '${item.id}')">
        <div class="panel-item-name">${escapeHtml(item.nama)}</div>
        <div class="panel-item-meta">
          <span class="panel-item-distance">${item.distance.toFixed(2)} km</span>
          ${extra}
          ${item.rating ? `<span>★ ${item.rating}</span>` : ''}
        </div>
        <div class="distance-bar"><div class="distance-bar-fill" style="width:${pct}%;"></div></div>
      </div>
    `;
  }).join('');
}

export function focusMapPoint(lat, lng, category, id) {
  activePointKey = `${category}:${id}`;
  renderSidePanel();
  if (map) {
    map.setView([lat, lng], 16);
    const targetMarker = markerByKey.get(activePointKey);
    if (targetMarker) targetMarker.openPopup();
  }
  if (category === 'eatery' && typeof window.openEateryPanel === 'function') {
    window.openEateryPanel(id);
  }
}