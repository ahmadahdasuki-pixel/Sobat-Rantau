/**
 * Sobat Rantau v2.1 — js/map.js
 * Peta Leaflet Berwarna + Rute Perantau (Loker -> Kos -> Warung) + Panel Sekitar Kerja.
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
    html: `<div style="background:${color};color:#fff;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;border:2.5px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.32);">${label}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });
}

function updateExternalMapsLink(lat, lng) {
  const extBtn = document.getElementById('btn-open-google-maps');
  if (extBtn) {
    extBtn.href = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
}

function drawHighlightedRoute(points, color = '#F4A340') {
  if (!routeLayer || !Array.isArray(points) || points.length < 2) return;

  // Lapisan dasar putih agar jalur menonjol di atas jalan raya saat di-zoom
  L.polyline(points, {
    color: '#ffffff',
    weight: 7,
    opacity: 0.92,
    lineCap: 'round',
    lineJoin: 'round'
  }).addTo(routeLayer);

  // Lapisan utama berwarna + animasi aliran arah
  L.polyline(points, {
    color,
    weight: 4,
    opacity: 0.95,
    dashArray: '8, 8',
    lineCap: 'round',
    lineJoin: 'round',
    className: 'route-line-animated'
  }).addTo(routeLayer);
}

export function initMap() {
  const container = document.getElementById('map');
  if (!container || typeof L === 'undefined') return;

  map = L.map('map', {
    center: SAMARINDA_CENTER,
    zoom: 15,
    minZoom: 12,
    maxZoom: 20,        // Zoom lebih dalam hingga detail gang & bangunan
    zoomSnap: 0.5,      // Zoom bertahap halus saat scroll mouse / pinch
    zoomDelta: 1,
    zoomControl: false  // Dipindahkan ke kanan bawah agar rapi
  });

  // Tile layer penuh warna (biru sungai, kuning jalan utama, hijau taman)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

  // Kontrol zoom di kanan bawah
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  // Tombol "Buka di Maps" di kiri atas peta
  const openMapsControl = L.control({ position: 'topleft' });
  openMapsControl.onAdd = function () {
    const link = L.DomUtil.create('a', 'map-open-external-btn');
    link.id = 'btn-open-google-maps';
    link.href = `https://www.google.com/maps/search/?api=1&query=${SAMARINDA_CENTER[0]},${SAMARINDA_CENTER[1]}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.innerHTML = 'Buka di Maps ↗';
    L.DomEvent.disableClickPropagation(link);
    return link;
  };
  openMapsControl.addTo(map);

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

  updateExternalMapsLink(job.lat, job.lng);
  map.flyTo([job.lat, job.lng], 16, {
    animate: true,
    duration: 0.85
  });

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

  // Gambar garis rute perantau dua lapis: Loker -> Kos terdekat -> Warung terdekat
  if (selectedJob && housings.length && eateries.length) {
    const nearestKos = housings[0];
    const nearestWarung = eateries[0];
    drawHighlightedRoute(
      [
        [selectedJob.lat, selectedJob.lng],
        [nearestKos.lat, nearestKos.lng],
        [nearestWarung.lat, nearestWarung.lng]
      ],
      '#F4A340'
    );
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
  updateExternalMapsLink(lat, lng);

  if (map) {
    map.flyTo([lat, lng], 17.5, {
      animate: true,
      duration: 0.85
    });
    const targetMarker = markerByKey.get(activePointKey);
    if (targetMarker) targetMarker.openPopup();

    // Gambar rute langsung dari titik kerja aktif ke lokasi yang diklik agar jalurnya jelas
    if (selectedJob && routeLayer) {
      routeLayer.clearLayers();
      drawHighlightedRoute(
        [
          [selectedJob.lat, selectedJob.lng],
          [lat, lng]
        ],
        category === 'housing' ? '#1F3D2B' : category === 'eatery' ? '#F4A340' : '#1e6091'
      );
    }
  }

  if (category === 'eatery' && typeof window.openEateryPanel === 'function') {
    window.openEateryPanel(id);
  }
}