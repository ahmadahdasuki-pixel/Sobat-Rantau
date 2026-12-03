<!DOCTYPE html>
<html lang="id" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="csrf-token" content="{{ csrf_token() }}" />
  <meta name="description" content="Sobat Rantau — Cari loker, tempat tinggal, dan kuliner murah untuk perantau di Samarinda, Kalimantan Timur." />
  <meta property="og:title" content="Sobat Rantau — Cari Loker & Tempat Tinggal di Samarinda" />
  <meta property="og:description" content="Cari loker di Samarinda, lalu tahu tinggal dan makan di mana, dengan biaya berapa." />
  <meta property="og:image" content="{{ asset('public/tampilan_utama/images (1).jpg') }}" />
  <title>Sobat Rantau — Cari Loker &amp; Tempat Tinggal di Samarinda</title>

  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
  <link rel="stylesheet" href="{{ asset('css/01-base.css') }}" />
  <link rel="stylesheet" href="{{ asset('css/02-components.css') }}" />
  <link rel="stylesheet" href="{{ asset('css/03-layout.css') }}" />
  <link rel="stylesheet" href="{{ asset('css/04-home-sections.css') }}" />
  <link rel="stylesheet" href="{{ asset('css/05-listings-map.css') }}" />
  <link rel="stylesheet" href="{{ asset('css/06-calculator.css') }}" />
  <link rel="stylesheet" href="{{ asset('css/07-admin.css') }}" />

  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%231F3D2B'/><text y='22' x='6' font-size='18'>🌿</text></svg>" />
</head>

<body>
  <a href="#main-content" class="skip-link">Langsung ke konten</a>
  <div id="progress-bar" role="progressbar" aria-label="Progres scroll halaman"></div>

  <!-- ─── Navbar ───────────────────────────────────────────────── -->
  <nav id="navbar" aria-label="Navigasi utama">
    <div class="nav-inner">
      <a href="#hero" class="nav-logo" aria-label="Sobat Rantau - kembali ke halaman utama">
        <div class="nav-logo-icon" aria-hidden="true">🌿</div>
        <span>Sobat Rantau</span>
      </a>

      <ul class="nav-menu" role="menubar">
        <li role="none"><a href="#loker" class="nav-link" role="menuitem" data-section="loker">Cari Loker</a></li>
        <li role="none"><a href="#map-section" class="nav-link" role="menuitem" data-section="map-section">Sekitar Kerja</a></li>
        <li role="none"><a href="#kalkulator" class="nav-link" role="menuitem" data-section="kalkulator">Kalkulator</a></li>
        <li role="none"><a href="#tempat-tinggal" class="nav-link" role="menuitem" data-section="tempat-tinggal">Kos</a></li>
        <li role="none"><a href="#kuliner" class="nav-link" role="menuitem" data-section="kuliner">Makan Murah</a></li>
        <li role="none"><a href="#anti-penipuan" class="nav-link" role="menuitem" data-section="anti-penipuan">Anti Penipuan</a></li>
      </ul>

      <div class="nav-actions">
  @auth
  <a href="{{ url('/admin') }}" class="btn btn-secondary btn-sm">
    ⚙ Dashboard ({{ Auth::user()->name }})
  </a>
  <form action="{{ route('logout') }}" method="POST" style="display:inline;">
    @csrf
    <button type="submit" class="btn btn-nav-login btn-sm">Keluar</button>
  </form>
@else
  <a href="{{ url('/admin/register') }}" class="btn btn-secondary btn-sm">+ Daftar Mitra</a>
  <a href="{{ url('/admin/login') }}" class="btn btn-nav-login btn-sm">Masuk</a>
@endauth

  <button type="button" class="btn-theme" id="btn-theme" aria-label="Ganti tema terang/gelap" title="Ganti tema">
    <span id="theme-icon">🌙</span>
  </button>
  <button type="button" class="btn-hamburger" id="btn-hamburger" aria-label="Buka menu navigasi" aria-expanded="false" aria-controls="mobile-menu">
    <span id="hamburger-icon">☰</span>
  </button>
</div>

   <ul class="nav-mobile-menu" id="mobile-menu" role="menu" aria-label="Menu navigasi mobile">
  <li role="none"><a href="#loker" class="nav-link" role="menuitem">Cari Loker</a></li>
  <li role="none"><a href="#map-section" class="nav-link" role="menuitem">Sekitar Kerja</a></li>
  <li role="none"><a href="#kalkulator" class="nav-link" role="menuitem">Kalkulator</a></li>
  <li role="none"><a href="#tempat-tinggal" class="nav-link" role="menuitem">Kos &amp; Kontrakan</a></li>
  <li role="none"><a href="#kuliner" class="nav-link" role="menuitem">Kuliner Murah</a></li>
  <li role="none"><a href="#anti-penipuan" class="nav-link" role="menuitem">Anti Penipuan</a></li>

  {{-- HAPUS 3 baris <li role="none"><button ...> lama di sini, lalu GANTI dengan blok di bawah: --}}
  @auth
    <li role="none"><a href="{{ url('/admin') }}" class="nav-link" role="menuitem">⚙ Dashboard ({{ Auth::user()->name }})</a></li>
  @else
    <li role="none"><a href="{{ url('/admin/login') }}" class="nav-link" role="menuitem">🔑 Masuk Akun</a></li>
    <li role="none"><a href="{{ url('/admin/register') }}" class="nav-link" role="menuitem">+ Daftar Mitra Usaha</a></li>
  @endauth
</ul>
  </nav>

  <main id="main-content">
    <!-- ─── HERO SECTION ─────────────────────────────────────────── -->
    <section id="hero" class="hero-section is-entering" aria-label="Beranda Sobat Rantau">
      <div class="hero-bg-layers" aria-hidden="true">
        <img
          src="{{ asset('Tampilan Utama/images (1).jpg') }}"
          alt="Tampilan Utama Kota Samarinda"
          class="hero-layer"
          onerror="this.style.display='none'"
        />
        <div class="hero-scrim"></div>
        <div class="hero-ambient-orb hero-orb-1"></div>
        <div class="hero-ambient-orb hero-orb-2"></div>
      </div>

      <div class="hero-content">
        <div class="hero-main-col">
          <div class="hero-badge">
            <span>🌿</span>
            <span>Panduan Kerja, Kos &amp; Biaya Hidup Samarinda</span>
          </div>

          <h1 class="hero-title">
            Mulai Merantau di <span class="word-green">Samarinda</span> Lebih
            <span class="word-orange underline-animate">Terarah &amp; Aman</span>
          </h1>

          <p class="hero-desc">
            Temukan lowongan kerja terverifikasi, cek jarak ke kos dan warung makan murah,
            lalu simulasikan sisa gaji bulananmu sebelum melangkah.
          </p>

          <div class="hero-cta">
            <a href="#loker" class="btn btn-primary btn-lg">
              Cari Loker Sekarang <span class="arrow">→</span>
            </a>
            <a href="#kalkulator" class="btn btn-hero-ghost btn-lg">
              Hitung Biaya Hidup
            </a>
          </div>

          <div class="hero-stats" id="hero-stats-grid" role="list" aria-label="Ringkasan data Samarinda">
            <div class="hero-stat" role="listitem">
              <strong data-count-target="{{ $stats['jobs'] ?? 247 }}">{{ $stats['jobs'] ?? 247 }}+</strong>
              <span>Loker Aktif</span>
            </div>
            <div class="hero-stat" role="listitem">
              <strong data-count-target="{{ $stats['housings'] ?? 189 }}">{{ $stats['housings'] ?? 189 }}+</strong>
              <span>Kos Terdaftar</span>
            </div>
            <div class="hero-stat" role="listitem">
              <strong data-count-target="{{ $stats['eateries'] ?? 134 }}">{{ $stats['eateries'] ?? 134 }}+</strong>
              <span>Warung Murah</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── Search Bar ─────────────────────────────────────────── -->
    <div id="search-bar" role="search" aria-label="Cari lowongan kerja">
      <div class="search-card">
        <form id="search-form" onsubmit="handleSearch(event)">
          <div class="search-row">
            <div class="search-field">
              <label for="search-keyword">Posisi / Perusahaan</label>
              <input
                type="search"
                id="search-keyword"
                class="search-input"
                placeholder="Cth: kasir, admin, driver..."
                autocomplete="off"
              />
            </div>

            <div class="search-field">
              <label for="search-sektor">Sektor</label>
              <select id="search-sektor" class="search-select">
                <option value="">Semua Sektor</option>
                <option>Ritel</option>
                <option>Administrasi</option>
                <option>Perbankan</option>
                <option>Logistik</option>
                <option>F&amp;B</option>
                <option>Teknologi</option>
                <option>Properti</option>
                <option>Keamanan</option>
                <option>Kebersihan</option>
              </select>
            </div>

            <div class="search-field">
              <label for="search-area">Area</label>
              <select id="search-area" class="search-select">
                <option value="">Semua Area</option>
                <option>Samarinda Kota</option>
                <option>Samarinda Ulu</option>
                <option>Gunung Kelua</option>
                <option>Samarinda Seberang</option>
                <option>Sungai Pinang</option>
              </select>
            </div>

            <div class="search-field">
              <label for="search-gaji">Gaji Minimal</label>
              <select id="search-gaji" class="search-select">
                <option value="0">Semua Gaji</option>
                <option value="2500000">Rp 2.500.000+</option>
                <option value="3000000">Rp 3.000.000+</option>
                <option value="3500000">Rp 3.500.000+</option>
                <option value="4000000">Rp 4.000.000+</option>
                <option value="5000000">Rp 5.000.000+</option>
              </select>
            </div>

            <div class="search-field" style="justify-content:flex-end;">
              <button type="submit" class="btn btn-primary btn-search">Cari Loker</button>
            </div>
          </div>
        </form>
      </div>
    </div>

    <!-- ─── Keunggulan / Alur Rute Perantau ────────────────────── -->
    <section class="section scroll-section" id="keunggulan" aria-label="Keunggulan Sobat Rantau">
      <div class="container">
        <div class="section-header section-header-split reveal">
          <div>
            <div class="section-label">Alur Rute Perantau</div>
            <h2 class="section-title">Dari loker sampai sisa gaji bulanan</h2>
          </div>
          <p class="section-desc">Semua langkah disusun supaya kamu nggak salah hitung sebelum merantau atau pindah kos di Samarinda. Klik tiap langkah untuk langsung mencoba.</p>
        </div>

        <div class="roadmap-track reveal">
          <a href="#loker" class="roadmap-step">
            <div class="roadmap-step-top">
              <span class="roadmap-num">01</span>
              <span class="roadmap-icon" aria-hidden="true">💼</span>
            </div>
            <h3 class="roadmap-title">Loker Terverifikasi</h3>
            <p class="roadmap-desc">Lowongan aktif yang lolos pengecekan tampil dengan lencana terverifikasi dan batas lamaran jelas.</p>
            <span class="roadmap-action">Telusuri loker →</span>
          </a>

          <a href="#map-section" class="roadmap-step">
            <div class="roadmap-step-top">
              <span class="roadmap-num">02</span>
              <span class="roadmap-icon" aria-hidden="true">🗺️</span>
            </div>
            <h3 class="roadmap-title">Rute Dekat Tempat Kerja</h3>
            <p class="roadmap-desc">Klik loker untuk menjadikan lokasi kerja sebagai titik acuan dan melihat jarak kos serta warung terdekat.</p>
            <span class="roadmap-action">Buka peta rute →</span>
          </a>

          <a href="#kalkulator" class="roadmap-step">
            <div class="roadmap-step-top">
              <span class="roadmap-num">03</span>
              <span class="roadmap-icon" aria-hidden="true">🧮</span>
            </div>
            <h3 class="roadmap-title">Kalkulator Gaji vs Biaya</h3>
            <p class="roadmap-desc">Gaji loker, harga kos, dan paket makan sehari bisa masuk otomatis ke kalkulator biaya hidupmu.</p>
            <span class="roadmap-action">Hitung anggaran →</span>
          </a>

          <a href="#anti-penipuan" class="roadmap-step">
            <div class="roadmap-step-top">
              <span class="roadmap-num">04</span>
              <span class="roadmap-icon" aria-hidden="true">🛡️</span>
            </div>
            <h3 class="roadmap-title">Lapor &amp; Tindak Cepat</h3>
            <p class="roadmap-desc">Temukan loker minta biaya atau gaji tidak wajar? Laporkan langsung ke antrean moderasi admin.</p>
            <span class="roadmap-action">Cek panduan aman →</span>
          </a>
        </div>
      </div>
    </section>

    <!-- ─── Loker ───────────────────────────────────────────────── -->
    <section class="section section-alt scroll-section" id="loker" aria-label="Daftar lowongan kerja">
      <div class="container">
        <div class="section-header section-header-split section-parallax reveal">
          <div>
            <div class="section-label">Lowongan Aktif · Samarinda</div>
            <h2 class="section-title">Loker di Samarinda</h2>
          </div>
          <p class="section-desc">Klik kartu loker untuk melihat detail, rute sekitar kerja, dan mengisi gaji ke kalkulator.</p>
        </div>

        <div class="jobs-controls reveal">
          <div class="sector-filter-bar" role="tablist" aria-label="Filter sektor loker">
            <button type="button" class="chip active" data-sector="all" role="tab" aria-selected="true">Semua</button>
            <button type="button" class="chip" data-sector="Ritel" role="tab" aria-selected="false">Ritel</button>
            <button type="button" class="chip" data-sector="Administrasi" role="tab" aria-selected="false">Administrasi</button>
            <button type="button" class="chip" data-sector="Perbankan" role="tab" aria-selected="false">Perbankan</button>
            <button type="button" class="chip" data-sector="Logistik" role="tab" aria-selected="false">Logistik</button>
            <button type="button" class="chip" data-sector="F&amp;B" role="tab" aria-selected="false">F&amp;B</button>
            <button type="button" class="chip" data-sector="Teknologi" role="tab" aria-selected="false">Teknologi</button>
            <button type="button" class="chip" data-sector="Properti" role="tab" aria-selected="false">Properti</button>
            <button type="button" class="chip" data-sector="Keamanan" role="tab" aria-selected="false">Keamanan</button>
          </div>

          <div class="filter-meta">
            <span class="filter-count" id="job-count-label" aria-live="polite"></span>
            <button type="button" class="btn-reset-filter" id="btn-reset-job-filter" onclick="resetJobFilters()" style="display:none;">
              Reset Filter
            </button>
          </div>
        </div>

        <div class="carousel-shell reveal">
          <button type="button" class="carousel-nav-btn prev" data-carousel-prev="jobs-grid" aria-label="Geser loker ke kiri">‹</button>
          <div class="jobs-grid horizontal-track" id="jobs-grid" role="list" aria-label="Daftar loker"></div>
          <button type="button" class="carousel-nav-btn next" data-carousel-next="jobs-grid" aria-label="Geser loker ke kanan">›</button>
        </div>

        <div class="section-load-more reveal">
          <button type="button" id="btn-load-more" class="btn btn-outline" onclick="loadMoreJobs()" style="display:none;">
            Tampilkan Lebih Banyak Loker
          </button>
        </div>
      </div>
    </section>

    <!-- ─── Rute Perantau & Peta Interaktif ───────────────────── -->
    <section id="map-section" class="section section-alt scroll-section" aria-label="Peta rute perantau dan lokasi sekitar kerja">
      <div class="container">
        <div class="map-editorial-layout reveal">
          <div class="map-editorial-left">
            <div class="map-editorial-header">
              <h2 class="map-editorial-title">Kos, makan murah, dan fasilitas <em>di sekitar kerja</em></h2>
              <p class="map-editorial-desc">
                Pilih titik kerja untuk melihat jalur terdekat, jarak tempuh, dan estimasi biaya harian di Samarinda.
              </p>
            </div>

            <div class="map-controls-bar">
              <div class="panel-tabs" role="tablist" aria-label="Kategori sekitar kerja">
                <button type="button" class="panel-tab active" data-panel-tab="housing" role="tab" aria-selected="true">Kos</button>
                <button type="button" class="panel-tab" data-panel-tab="eatery" role="tab" aria-selected="false">Makan</button>
                <button type="button" class="panel-tab" data-panel-tab="facility" role="tab" aria-selected="false">Fasilitas</button>
              </div>

              <div class="panel-sort">
                <label for="panel-sort-select" class="sr-only">Urutkan lokasi</label>
                <select id="panel-sort-select" onchange="window.sortPanel(this.value)">
                  <option value="distance">Terdekat</option>
                  <option value="price">Termurah</option>
                  <option value="rating">Rating Tertinggi</option>
                </select>
              </div>
            </div>

            <div id="panel-list" class="panel-list" role="list" aria-live="polite"></div>
          </div>

          <div class="map-editorial-right">
            <div class="map-frame">
              <div id="map" role="application" aria-label="Peta interaktif sekitar lokasi kerja"></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── Kalkulator Biaya Hidup ────────────────────────────── -->
    <section class="section scroll-section" id="kalkulator" aria-label="Kalkulator biaya hidup perantau">
      <div class="container">
        <div class="section-header section-header-split section-parallax reveal">
          <div>
            <div class="section-label">Kalkulator Biaya Hidup</div>
            <h2 class="section-title">Gajinya cukup nggak buat hidup di Samarinda?</h2>
          </div>
          <p class="section-desc">Sesuaikan nominal pemasukan dan pengeluaran bulanan secara langsung atau isi otomatis dari loker, kos, dan paket makan.</p>
        </div>

        <div class="calc-toolbar-center reveal" role="group" aria-label="Preset cepat biaya hidup">
          <button type="button" class="ledger-preset-btn" onclick="applyCalcPreset('hemat')">Hemat</button>
          <button type="button" class="ledger-preset-btn" onclick="applyCalcPreset('standar')">Standar</button>
          <button type="button" class="ledger-reset-btn" onclick="applyCalcPreset('reset')">Reset</button>
        </div>

        <div class="calc-workspace reveal">
          <div class="calc-ledger">
            <div class="ledger-head">
              <h3>Rincian Pemasukan &amp; Pengeluaran</h3>
            </div>

            <div class="ledger-row">
              <div class="ledger-row-head">
                <label for="calc-gaji">Gaji per bulan</label>
                <div class="ledger-quick-steps">
                  <button type="button" class="btn-step" onclick="stepCalc('gaji', -100000)">-100rb</button>
                  <button type="button" class="btn-step" onclick="stepCalc('gaji', 100000)">+100rb</button>
                </div>
              </div>
              <div class="ledger-input-wrap">
                <span class="calc-prefix">Rp</span>
                <input type="text" inputmode="numeric" id="calc-gaji" class="calc-number-input" placeholder="0" autocomplete="off">
              </div>
            </div>

            <div class="ledger-row">
              <div class="ledger-row-head">
                <label for="calc-kos">Sewa kos / kontrakan per bulan</label>
                <div class="ledger-quick-steps">
                  <button type="button" class="btn-step" onclick="stepCalc('kos', -50000)">-50rb</button>
                  <button type="button" class="btn-step" onclick="stepCalc('kos', 50000)">+50rb</button>
                </div>
              </div>
              <div class="ledger-input-wrap">
                <span class="calc-prefix">Rp</span>
                <input type="text" inputmode="numeric" id="calc-kos" class="calc-number-input" placeholder="0" autocomplete="off">
              </div>
            </div>

            <div class="ledger-row">
              <div class="ledger-row-head">
                <span>Biaya makan bulanan</span>
                <span class="calc-sub-summary" id="calc-makan-total-label">Rp 0/bln</span>
              </div>
              <div class="calc-meal-grid">
                <div>
                  <label for="calc-makan-per-kali" class="calc-mini-label">Per kali makan (Rp)</label>
                  <input type="text" inputmode="numeric" id="calc-makan-per-kali" class="calc-number-input" placeholder="0" autocomplete="off">
                </div>
                <div>
                  <label for="calc-makan-kali-hari" class="calc-mini-label">Kali / hari</label>
                  <input type="text" inputmode="numeric" id="calc-makan-kali-hari" class="calc-number-input" placeholder="0" autocomplete="off">
                </div>
                <div>
                  <label for="calc-makan-hari-bulan" class="calc-mini-label">Hari / bulan</label>
                  <input type="text" inputmode="numeric" id="calc-makan-hari-bulan" class="calc-number-input" placeholder="0" autocomplete="off">
                </div>
              </div>
            </div>

            <div class="ledger-row">
              <div class="ledger-row-head">
                <label for="calc-transport">Transportasi per bulan</label>
                <div class="ledger-quick-steps">
                  <button type="button" class="btn-step" onclick="stepCalc('transport', -50000)">-50rb</button>
                  <button type="button" class="btn-step" onclick="stepCalc('transport', 50000)">+50rb</button>
                </div>
              </div>
              <div class="ledger-input-wrap">
                <span class="calc-prefix">Rp</span>
                <input type="text" inputmode="numeric" id="calc-transport" class="calc-number-input" placeholder="0" autocomplete="off">
              </div>
            </div>

            <div class="ledger-row">
              <div class="ledger-row-head">
                <label for="calc-lain">Kebutuhan lain-lain per bulan</label>
                <div class="ledger-quick-steps">
                  <button type="button" class="btn-step" onclick="stepCalc('lain', -50000)">-50rb</button>
                  <button type="button" class="btn-step" onclick="stepCalc('lain', 50000)">+50rb</button>
                </div>
              </div>
              <div class="ledger-input-wrap">
                <span class="calc-prefix">Rp</span>
                <input type="text" inputmode="numeric" id="calc-lain" class="calc-number-input" placeholder="0" autocomplete="off">
              </div>
            </div>

            <div class="umk-compare" id="umk-compare" aria-live="polite"></div>
          </div>

          <aside class="calc-statement" aria-label="Ringkasan biaya hidup bulanan">
            <div class="statement-header">
              <span class="statement-eyebrow">Ringkasan Bulanan</span>
              <span class="statement-badge" id="calc-status-label">SIAP DIHITUNG</span>
            </div>

            <div class="calc-result paspan" id="calc-result">
              <div class="calc-sisa" id="calc-sisa">Rp 0</div>
              <div class="calc-sisa-label" id="calc-sisa-label">Sisa per bulan · Tabungan: 0% · Total biaya: Rp 0</div>
            </div>

            <div class="proportion-block">
              <div class="proportion-header">
                <span>Proporsi Gaji</span>
                <span id="calc-total-expense-label">Total Keluar: Rp 0</span>
              </div>
              <div class="stacked-bar" id="calc-stacked-bar" role="img" aria-label="Proporsi alokasi gaji bulanan"></div>
            </div>

            <div id="calc-breakdown"></div>
            <p class="statement-note" id="calc-autofill-note"></p>
          </aside>
        </div>
      </div>
    </section>

    <!-- ─── Tempat Tinggal (Kos & Kontrakan) ──────────────────── -->
    <section class="section scroll-section" id="tempat-tinggal" aria-label="Daftar kos dan kontrakan">
      <div class="container">
        <div class="section-header section-header-split section-parallax reveal">
          <div>
            <div class="section-label">Tempat Tinggal · Samarinda</div>
            <h2 class="section-title">Kos &amp; kontrakan di Samarinda</h2>
          </div>
          <p class="section-desc">Saring berdasarkan tipe, batas harga, atau area, lalu pakai harganya langsung di kalkulator.</p>
        </div>

        <div class="housing-toolbar reveal" role="region" aria-label="Filter pencarian kos dan kontrakan">
          <div class="housing-filter-group">
            <label for="housing-filter-tipe" class="filter-field-label">Tipe Penghuni</label>
            <select class="filter-select" id="housing-filter-tipe" onchange="filterHousing()">
              <option value="">Semua Tipe</option>
              <option value="putra">Putra</option>
              <option value="putri">Putri</option>
              <option value="campur">Campur</option>
            </select>
          </div>

          <div class="housing-filter-group">
            <label for="housing-filter-harga" class="filter-field-label">Batas Harga / Bulan</label>
            <select class="filter-select" id="housing-filter-harga" onchange="filterHousing()">
              <option value="0">Semua Harga</option>
              <option value="800000">Maksimal Rp 800.000</option>
              <option value="1000000">Maksimal Rp 1.000.000</option>
              <option value="1500000">Maksimal Rp 1.500.000</option>
            </select>
          </div>

          <div class="housing-filter-group">
            <label for="housing-filter-area" class="filter-field-label">Wilayah / Area</label>
            <select class="filter-select" id="housing-filter-area" onchange="filterHousing()">
              <option value="">Semua Area</option>
              <option>Samarinda Ulu</option>
              <option>Samarinda Kota</option>
              <option>Gunung Kelua</option>
              <option>Samarinda Seberang</option>
              <option>Sungai Pinang</option>
            </select>
          </div>

          <div class="housing-toolbar-actions">
            <span class="filter-count" id="housing-count-label" aria-live="polite"></span>
            <button type="button" class="btn-reset-filter" id="btn-reset-housing-filter" onclick="resetHousingFilters()">
              Reset
            </button>
          </div>
        </div>

        <div class="carousel-shell reveal">
          <button type="button" class="carousel-nav-btn prev" data-carousel-prev="housing-grid" aria-label="Geser kos ke kiri">‹</button>
          <div class="housing-grid horizontal-track" id="housing-grid" role="list" aria-label="Daftar tempat tinggal"></div>
          <button type="button" class="carousel-nav-btn next" data-carousel-next="housing-grid" aria-label="Geser kos ke kanan">›</button>
        </div>

        <div class="section-load-more reveal">
          <button type="button" id="btn-load-more-housing" class="btn btn-outline" onclick="loadMoreHousing()" style="display:none;">
            Tampilkan Lebih Banyak Kos
          </button>
        </div>
      </div>
    </section>

    <!-- ─── Kuliner Murah & Menu Warung ─────────────────────────── -->
    <section class="section section-alt scroll-section" id="kuliner" aria-label="Daftar kuliner murah dan menu">
      <div class="container">
        <div class="section-header section-header-split section-parallax reveal">
          <div>
            <div class="section-label">Kuliner Murah · Samarinda</div>
            <h2 class="section-title">Warung makan &amp; paket makan sehari</h2>
          </div>
          <p class="section-desc">Klik kartu warung untuk membuka panel menu, menyusun paket makan sehari, dan mengirim totalnya ke kalkulator.</p>
        </div>

        <div class="eatery-toolbar reveal">
          <span class="filter-count" id="eatery-count-label" aria-live="polite"></span>
        </div>

        <div class="carousel-shell reveal">
          <button type="button" class="carousel-nav-btn prev" data-carousel-prev="eatery-grid" aria-label="Geser warung ke kiri">‹</button>
          <div class="housing-grid horizontal-track" id="eatery-grid" role="list" aria-label="Daftar tempat makan"></div>
          <button type="button" class="carousel-nav-btn next" data-carousel-next="eatery-grid" aria-label="Geser warung ke kanan">›</button>
        </div>

        <div class="section-load-more reveal">
          <button type="button" id="btn-load-more-eatery" class="btn btn-outline" onclick="loadMoreEateries()" style="display:none;">
            Tampilkan Lebih Banyak Warung
          </button>
        </div>
      </div>
    </section>

    <!-- ─── ANTI-PENIPUAN SECTION ────────────────────────────────── -->
    <section id="anti-penipuan" class="section section-dark scroll-section" aria-labelledby="fraud-heading">
      <div class="container section-parallax">
        <div class="fraud-header-row reveal">
          <div>
            <span class="section-label">Keamanan Perantau</span>
            <h2 id="fraud-heading" class="section-title">Waspada loker palsu &amp; pungutan awal</h2>
          </div>
          <p class="fraud-header-desc">
            Perusahaan resmi tidak memungut biaya administrasi, seragam, atau tes kesehatan berbayar sebelum kerja.
          </p>
        </div>

        <div class="fraud-banner reveal">
          <strong>Perlindungan Pelamar:</strong> Seluruh laporan loker mencurigakan akan diperiksa oleh tim moderasi untuk menjaga keamanan pencari kerja di Samarinda.
        </div>

        <div id="fraud-grid" class="fraud-grid reveal" role="list">
          <article class="fraud-card" role="listitem">
            <span class="fraud-code">WASPADA 01</span>
            <h3 class="fraud-title">Diminta Transfer Biaya Awal</h3>
            <p class="fraud-desc">
              Jangan transfer uang seragam, materai, kartu anggota, atau biaya administrasi sebelum diterima resmi.
            </p>
          </article>

          <article class="fraud-card" role="listitem">
            <span class="fraud-code">WASPADA 02</span>
            <h3 class="fraud-title">Gaji Terlalu Tinggi Tanpa Syarat</h3>
            <p class="fraud-desc">
              Waspada tawaran gaji jutaan per minggu untuk kerja ringan tanpa wawancara atau alamat kantor jelas.
            </p>
          </article>

          <article class="fraud-card" role="listitem">
            <span class="fraud-code">WASPADA 03</span>
            <h3 class="fraud-title">Tes Kesehatan di Klinik Tertentu Berbayar</h3>
            <p class="fraud-desc">
              Modus meminta pelamar membayar biaya MCU ke rekening pribadi sebelum jadwal kerja.
            </p>
          </article>

          <article class="fraud-card" role="listitem">
            <span class="fraud-code">WASPADA 04</span>
            <h3 class="fraud-title">Alamat Kantor Fiktif / Tidak Jelas</h3>
            <p class="fraud-desc">
              Pastikan titik lokasi kerja berada di area Samarinda yang masuk akal dan bisa diverifikasi.
            </p>
          </article>
        </div>

        <div class="fraud-cta-wrap reveal">
          <button type="button" class="btn btn-primary btn-lg" onclick="openReportModal()">
            Laporkan Loker Mencurigakan
          </button>
        </div>
      </div>
    </section>

    <!-- ─── Statistik (Bento Metric Strip) ──────────────────────── -->
    <section class="section scroll-section" id="statistik" aria-label="Statistik platform">
      <div class="container">
        <div class="bento-stats-banner reveal">
          <div class="bento-stats-intro">
            <span class="section-label">Ekosistem Samarinda</span>
            <h2 class="section-title">Sobat Rantau dalam angka</h2>
            <p class="section-desc">
              Ringkasan data loker, hunian, dan warung makan untuk membantu perantau menghitung kelayakan hidup bulanan.
            </p>
            <a href="#kalkulator" class="btn btn-primary btn-sm" style="margin-top:14px;">
              Mulai Hitung Biaya <span class="arrow">→</span>
            </a>
          </div>
          <div class="bento-stats-grid" id="stats-grid" role="list" aria-label="Angka statistik platform"></div>
        </div>
      </div>
    </section>
  </main>

  <!-- ─── Footer ───────────────────────────────────────────────── -->
  <footer id="footer" aria-label="Footer Sobat Rantau">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="#hero" class="footer-logo">
          <span aria-hidden="true">🌿</span>
          <span>Sobat Rantau</span>
        </a>
        <p class="footer-desc">
          Platform pencari kerja, hunian kos, dan panduan biaya hidup harian bagi perantau di Kota Samarinda.
        </p>
      </div>

      <div class="footer-col">
        <h4>Jelajah</h4>
        <ul class="footer-links">
          <li><a href="#loker" class="footer-link">Cari Loker</a></li>
          <li><a href="#map-section" class="footer-link">Rute Sekitar Kerja</a></li>
          <li><a href="#kalkulator" class="footer-link">Kalkulator Biaya</a></li>
          <li><a href="#tempat-tinggal" class="footer-link">Kos &amp; Kontrakan</a></li>
          <li><a href="#kuliner" class="footer-link">Kuliner &amp; Menu</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Keamanan &amp; Peran</h4>
        <ul class="footer-links">
          <li><a href="#anti-penipuan" class="footer-link">Panduan Anti Penipuan</a></li>
          <li><a href="#" class="footer-link" onclick="openReportModal(null);return false;">Laporkan Loker</a></li>
          <li><a href="#" class="footer-link" onclick="openAuthModal();return false;">Masuk / Ganti Peran</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Referensi Kota</h4>
        <ul class="footer-links">
          <li><a href="#statistik" class="footer-link">Statistik Samarinda</a></li>
          <li><a href="#" class="footer-link" id="footer-admin-link" onclick="openAdmin();return false;" style="display:none;">Panel Admin</a></li>
        </ul>
        <div style="margin-top:16px;">
          <div style="font-size:0.75rem;color:rgba(255,255,255,0.68);">UMK Samarinda</div>
          <div style="font-size:1rem;font-weight:700;color:var(--clr-orange);" id="footer-umk">Rp 3.600.000</div>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <div>© 2026 Sobat Rantau · Samarinda, Kalimantan Timur</div>
      <div>Informasi Loker, Hunian &amp; Biaya Hidup Perantau</div>
    </div>
  </footer>

  <!-- ─── Modal: Detail Loker ───────────────────────────────────── -->
  <div class="modal-overlay" id="job-modal" role="dialog" aria-modal="true" aria-labelledby="job-modal-title" aria-hidden="true">
    <div class="modal" id="job-modal-box">
      <div class="modal-drag-handle" aria-hidden="true"></div>
      <div class="modal-header">
        <div>
          <h2 class="modal-title" id="job-modal-title">Detail Loker</h2>
          <div id="job-modal-company" style="font-size:0.82rem;color:var(--clr-text-sec);margin-top:2px;"></div>
        </div>
        <button type="button" class="btn-close-modal" onclick="closeJobModal()" aria-label="Tutup modal detail loker">✕</button>
      </div>
      <div class="modal-body" id="job-modal-body"></div>
    </div>
  </div>

  <!-- ─── Drawer / Panel Detail Warung & Paket Makan Sehari ─────── -->
  <aside class="slide-panel" id="eatery-panel" role="dialog" aria-modal="true" aria-labelledby="eatery-panel-title" aria-hidden="true">
    <div class="slide-panel-header">
      <div>
        <h2 id="eatery-panel-title">Detail Warung</h2>
        <div id="eatery-panel-meta" style="font-size:0.82rem;color:var(--clr-text-sec);"></div>
      </div>
      <button type="button" class="btn-close-modal" onclick="closeEateryPanel()" aria-label="Tutup panel menu warung">✕</button>
    </div>
    <div class="slide-panel-body" id="eatery-panel-body"></div>
  </aside>
  <div class="panel-backdrop" id="eatery-panel-backdrop" onclick="closeEateryPanel()"></div>

  <!-- ─── Modal: Masuk & Peran Akun ─────────────────────────────── -->
  <div class="modal-overlay" id="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title" aria-hidden="true">
    <div class="modal" style="max-width:440px;">
      <div class="modal-header">
        <h2 class="modal-title" id="auth-modal-title">Masuk ke Akun</h2>
        <button type="button" class="btn-close-modal" onclick="closeAuthModal()" aria-label="Tutup modal masuk">✕</button>
      </div>
      <div class="modal-body">
        <p style="font-size:0.86rem;color:var(--clr-text-sec);margin-bottom:18px;">
          Pilih peran akses atau masuk ke akun terintegrasi untuk mengelola lowongan, hunian, warung, atau moderasi platform.
        </p>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button type="button" class="btn btn-secondary btn-block" onclick="selectDemoRole('pemilik')">
            Masuk sebagai Pemilik Usaha
          </button>
          <button type="button" class="btn btn-primary btn-block" onclick="selectDemoRole('admin')">
            Masuk sebagai Admin
          </button>
          <button type="button" class="btn btn-ghost btn-block" onclick="selectDemoRole('pengunjung')">
            Kembali ke Pengunjung (Tanpa Akun)
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- ─── Modal: Laporan Loker Mencurigakan ─────────────────────── -->
  <div class="modal-overlay" id="report-modal" role="dialog" aria-modal="true" aria-labelledby="report-modal-title" aria-hidden="true">
    <div class="modal" style="max-width:480px;">
      <div class="modal-header">
        <h2 class="modal-title" id="report-modal-title">Laporkan Loker Mencurigakan</h2>
        <button type="button" class="btn-close-modal" onclick="closeReportModal()" aria-label="Tutup form laporan">✕</button>
      </div>
      <div class="modal-body">
        <p style="font-size:0.84rem;color:var(--clr-text-sec);margin-bottom:16px;">
          Laporan yang dikirim akan masuk ke antrean moderasi admin untuk ditinjau lebih lanjut.
        </p>
        <form id="report-form" action="{{ url('/laporan') }}" method="POST" onsubmit="submitReport(event)">
          @csrf
          <input type="hidden" id="report-job-id" name="job_id" />
          <div class="form-group">
            <label for="report-job-select">Loker yang Dilaporkan</label>
            <select id="report-job-select" name="job_select" class="form-control"></select>
          </div>
          <div class="form-group">
            <label for="report-alasan">Alasan Pelaporan</label>
            <select id="report-alasan" name="alasan" class="form-control" required>
              <option value="">Pilih alasan...</option>
              <option value="Diminta biaya">Diminta biaya (administrasi, seragam, atau tes)</option>
              <option value="Gaji tidak wajar">Gaji tidak wajar / tidak masuk akal</option>
              <option value="Info tidak sesuai">Info tidak sesuai (alamat, posisi, atau syarat beda)</option>
              <option value="Kontak tidak bisa dihubungi">Kontak tidak bisa dihubungi</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>
          <div class="form-group">
            <label for="report-detail">Detail Tambahan (opsional)</label>
            <textarea id="report-detail" name="detail" class="form-control" placeholder="Tuliskan detail temuanmu..." rows="3" maxlength="500"></textarea>
          </div>
          <div style="display:flex;gap:10px;">
            <button type="submit" class="btn btn-danger" style="flex:1;">Kirim Laporan</button>
            <button type="button" class="btn btn-ghost" onclick="closeReportModal()">Batal</button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <!-- ─── Toast Container ───────────────────────────────────────── -->
  <div id="toast-container" aria-live="assertive" aria-atomic="true"></div>

  <!-- ─── Panel Admin Sidebar Layout (Khusus Admin) ─────────────── -->
  <section id="admin-panel" role="dialog" aria-modal="true" aria-labelledby="admin-title" aria-hidden="true" aria-label="Panel Admin Sobat Rantau">
    <aside class="admin-sidebar" aria-label="Menu Navigasi Admin">
      <div class="admin-brand">
        <span class="admin-brand-badge" aria-hidden="true">SR</span>
        <div>
          <div class="admin-brand-title">Sobat Rantau</div>
          <div class="admin-brand-sub">Admin Workspace</div>
        </div>
      </div>

      <div class="admin-nav-group" role="tablist" aria-label="Menu Panel Admin">
        <span class="admin-nav-label">Moderasi &amp; Data</span>

        <button type="button" class="admin-nav-btn admin-tab active" data-admin-tab="verifikasi" role="tab" aria-selected="true">
          <span>Verifikasi &amp; Semua Data</span>
        </button>

        <button type="button" class="admin-nav-btn admin-tab" data-admin-tab="laporan" role="tab" aria-selected="false">
          <span>Antrean Laporan</span>
        </button>

        <span class="admin-nav-label">Kelola Direktori</span>

        <button type="button" class="admin-nav-btn admin-tab" data-admin-tab="loker" role="tab" aria-selected="false">
          <span>Lowongan Kerja</span>
        </button>

        <button type="button" class="admin-nav-btn admin-tab" data-admin-tab="kos" role="tab" aria-selected="false">
          <span>Kos dan Kontrakan</span>
        </button>

        <button type="button" class="admin-nav-btn admin-tab" data-admin-tab="warung" role="tab" aria-selected="false">
          <span>Warung Makan</span>
        </button>

        <span class="admin-nav-label">Media &amp; Sistem</span>

        <button type="button" class="admin-nav-btn admin-tab" data-admin-tab="foto" role="tab" aria-selected="false">
          <span>Kelola Foto</span>
        </button>

        <button type="button" class="admin-nav-btn admin-tab" data-admin-tab="pengaturan" role="tab" aria-selected="false">
          <span>Pengaturan dan Reset</span>
        </button>
      </div>

      <div class="admin-sidebar-footer">
        <button type="button" id="btn-close-admin" class="admin-exit-btn" onclick="closeAdmin()" aria-label="Keluar dari Panel Admin">
          <span>Keluar</span>
        </button>
      </div>
    </aside>

    <div class="admin-main">
      <header class="admin-header">
        <h1 id="admin-title">Panel Admin — Sobat Rantau</h1>
        <span class="demo-badge">Mode Moderasi</span>
      </header>

      <div class="admin-content">
        <div id="admin-kpi-grid" class="kpi-grid"></div>

        <div id="admin-tab-verifikasi" class="admin-tab-content active" role="tabpanel">
          <div id="admin-verifikasi-body">
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;">
              <select id="admin-data-type" class="filter-select" onchange="refreshAdminData()">
                <option value="jobs">Lowongan Kerja</option>
                <option value="housings">Kos &amp; Kontrakan</option>
                <option value="eateries">Warung Makan</option>
              </select>
              <select id="admin-status-filter" class="filter-select" onchange="refreshAdminData()">
                <option value="">Semua Status</option>
                <option value="menunggu">Menunggu</option>
                <option value="aktif">Aktif</option>
                <option value="arsip">Arsip</option>
                <option value="kedaluwarsa">Kedaluwarsa</option>
                <option value="ditolak">Ditolak</option>
              </select>
            </div>
            <div class="admin-table-wrap">
              <table class="admin-table" role="table" aria-label="Daftar data moderasi admin">
                <thead>
                  <tr>
                    <th>Judul / Nama</th>
                    <th>Area</th>
                    <th>Status</th>
                    <th>Tindakan</th>
                  </tr>
                </thead>
                <tbody id="admin-data-tbody"></tbody>
              </table>
            </div>
          </div>
        </div>

        <div id="admin-tab-laporan" class="admin-tab-content" role="tabpanel">
          <div id="admin-laporan-body">
            <div class="admin-table-wrap">
              <table class="admin-table" role="table" aria-label="Antrean laporan loker">
                <thead>
                  <tr>
                    <th>Loker Terlapor</th>
                    <th>Alasan &amp; Detail</th>
                    <th>Status</th>
                    <th>Catatan Admin &amp; Aksi</th>
                  </tr>
                </thead>
                <tbody id="admin-reports-tbody"></tbody>
              </table>
            </div>
          </div>
        </div>

        <div id="admin-tab-loker" class="admin-tab-content" role="tabpanel">
          <div id="admin-loker-body"></div>
        </div>

        <div id="admin-tab-kos" class="admin-tab-content" role="tabpanel">
          <div id="admin-kos-body"></div>
        </div>

        <div id="admin-tab-warung" class="admin-tab-content" role="tabpanel">
          <div id="admin-warung-body"></div>
        </div>

        <div id="admin-tab-foto" class="admin-tab-content" role="tabpanel">
          <div id="admin-foto-body">
            <div id="admin-foto-list" class="housing-grid"></div>
          </div>
        </div>

        <div id="admin-tab-pengaturan" class="admin-tab-content" role="tabpanel">
          <div id="admin-pengaturan-body">
            <div class="calc-card" style="max-width:520px;">
              <h3>Pengaturan UMK Samarinda</h3>
              <div class="form-group">
                <label for="admin-umk">Nilai UMK Samarinda (Rp)</label>
                <input type="number" id="admin-umk" class="form-control" step="50000" min="0" />
              </div>
              <button type="button" class="btn btn-primary btn-sm" onclick="saveUMK()">Simpan UMK</button>

              <div style="margin-top:28px;padding-top:20px;border-top:1px solid var(--clr-border);">
                <h4 style="font-size:0.9rem;font-weight:700;color:var(--clr-warn);margin-bottom:8px;">Reset Data Awal</h4>
                <p style="font-size:0.82rem;color:var(--clr-text-sec);margin-bottom:12px;">
                  Mengembalikan seluruh data (loker, kos, warung, menu, laporan, dan UMK) ke kondisi awal.
                </p>
                <button type="button" class="btn btn-danger btn-sm" onclick="resetDemoData()">Reset Data</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Jembatan Konfigurasi & Data Laravel ke JavaScript -->
  <script>
    window.LARAVEL_CONFIG = {
      baseUrl: "{{ url('/') }}",
      detailLokerUrl: "{{ url('/loker') }}",
      csrfToken: "{{ csrf_token() }}",
      jobs: @json($jobs ?? []),
      housings: @json($housings ?? []),
      eateries: @json($eateries ?? []),
      umk: {{ $umk ?? 3600000 }}
    };
  </script>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
  <script type="module" src="{{ asset('js/app.js') }}"></script>
</body>
</html>