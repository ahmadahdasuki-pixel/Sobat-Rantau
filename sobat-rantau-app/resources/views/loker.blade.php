<!DOCTYPE html>
<html lang="id" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Detail Lowongan &amp; Lamar Kerja — Sobat Rantau</title>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <link rel="stylesheet" href="css/01-base.css" />
  <link rel="stylesheet" href="css/02-components.css" />
  <link rel="stylesheet" href="css/03-layout.css" />
  <link rel="stylesheet" href="css/detail-loker.css" />
</head>
<body class="detail-page-body">
  <div id="progress-bar" aria-hidden="true"></div>

  <!-- Navbar Sederhana Halaman Detail -->
  <header id="navbar" class="scrolled">
    <div class="nav-inner">
      <a href="index.html" class="nav-logo">
        <span class="nav-logo-icon">SR</span>
        <span>Sobat Rantau</span>
      </a>
      <div class="nav-actions" style="margin-left: auto;">
        <a href="index.html#loker" class="btn btn-outline btn-sm">← Kembali ke Beranda</a>
        <button type="button" id="btn-theme" class="btn-theme" aria-label="Ganti tema">
          <span id="theme-icon">🌙</span>
        </button>
      </div>
    </div>
  </header>

  <main class="detail-loker-main">
    <div class="container">
      <!-- Breadcrumb -->
      <nav class="detail-breadcrumb" aria-label="Navigasi halaman">
        <a href="index.html">Beranda</a>
        <span>/</span>
        <a href="index.html#loker">Lowongan Kerja</a>
        <span>/</span>
        <span id="breadcrumb-job-title">Detail Lowongan</span>
      </nav>

      <!-- Konten Utama 2 Kolom: Kiri Detail & Peta, Kanan Form Lamaran -->
      <div id="detail-loker-container" class="detail-grid-layout">
        <!-- Diisi otomatis oleh js/detail-loker.js -->
      </div>
    </div>
  </main>

  <div id="toast-container" aria-live="polite"></div>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script type="module" src="js/detail-loker.js"></script>
</body>
</html>