/**
 * Sobat Rantau v2.1 — js/data.js
 * Satu-satunya lapisan akses localStorage (awalan "sr_").
 */

const PREFIX = 'sr_';

export function getRelativeDate(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatRp(num) {
  const n = Math.max(0, Math.round(Number(num) || 0));
  return 'Rp ' + n.toLocaleString('id-ID');
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function isJobExpired(job) {
  if (!job?.batas_lamaran) return false;
  const deadline = new Date(`${job.batas_lamaran}T23:59:59`);
  return Date.now() > deadline.getTime();
}

export function daysUntilDeadline(dateStr) {
  const deadline = new Date(`${dateStr}T23:59:59`);
  const diffMs = deadline.getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/* ─── Data Contoh: 8 Pemberi Kerja (Dengan Email Resmi HRD) ──── */
export const employers = [
  { id: 'e1', nama: 'PT Borneo Ritel Sejahtera', alamat: 'Jl. Pahlawan, Samarinda Kota', kontak: '6281254001101', email: 'hrd@borneoritel.co.id', logo: 'e1' },
  { id: 'e2', nama: 'CV Mahakam Logistik Jaya', alamat: 'Jl. Bung Tomo, Samarinda Seberang', kontak: '6281254001102', email: 'rekrutmen@mahakamlogistik.id', logo: 'e2' },
  { id: 'e3', nama: 'BPD Kaltimtara Cabang Utama', alamat: 'Jl. Jenderal Sudirman, Samarinda Kota', kontak: '6281254001103', email: 'karir@bankaltimtara.co.id', logo: 'e3' },
  { id: 'e4', nama: 'Kopi Tepian Mahakam', alamat: 'Jl. Gajah Mada, Samarinda Kota', kontak: '6281254001104', email: 'hr@kopitepianmahakam.id', logo: 'e4' },
  { id: 'e5', nama: 'PT Etam Digital Kreatif', alamat: 'Jl. Juanda, Samarinda Ulu', kontak: '6281254001105', email: 'jobs@etamdigital.id', logo: 'e5' },
  { id: 'e6', nama: 'Pesut Properti Samarinda', alamat: 'Jl. AW Syahranie, Gunung Kelua', kontak: '6281254001106', email: 'admin@pesutproperti.co.id', logo: 'e6' },
  { id: 'e7', nama: 'PT Garda Etam Mandiri', alamat: 'Jl. DI Panjaitan, Sungai Pinang', kontak: '6281254001107', email: 'personalia@gardaetam.co.id', logo: 'e7' },
  { id: 'e8', nama: 'RS Samarinda Medika Center', alamat: 'Jl. Kadrie Oening, Samarinda Ulu', kontak: '6281254001108', email: 'sdm@rsmc-samarinda.co.id', logo: 'e8' }
];

/* ─── Data Contoh: 14 Loker ──────────────────────────────────── */
const defaultJobs = [
  {
    id: 'j1', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Kasir & Pramuniaga Toko', employer_id: 'e1', sektor: 'Ritel', jenis: 'Penuh Waktu',
    gaji_min: 3400000, gaji_max: 3800000, area: 'Samarinda Kota',
    deskripsi: 'Melayani transaksi kasir, penataan rak barang, dan pengecekan stok harian di minimarket area Samarinda Kota.',
    syarat: ['Minimal SMA/SMK sederajat', 'Jujur dan teliti menghitung uang', 'Bersedia kerja shift'],
    fasilitas: ['BPJS Kesehatan', 'Uang Makan', 'Bonus Target'],
    lat: -0.4948, lng: 117.1436, batas_lamaran: getRelativeDate(24), wa: '6281254001101', email: 'hrd@borneoritel.co.id', terverifikasi: true
  },
  {
    id: 'j2', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Admin Gudang & Pengiriman', employer_id: 'e2', sektor: 'Logistik', jenis: 'Penuh Waktu',
    gaji_min: 3600000, gaji_max: 4200000, area: 'Samarinda Seberang',
    deskripsi: 'Mencatat surat jalan, menginput stok keluar masuk gudang, dan berkoordinasi dengan kurir pengiriman antar-kecamatan.',
    syarat: ['Menguasai Microsoft Excel dasar', 'Terbiasa bekerja rapi dengan dokumen', 'Penempatan Samarinda Seberang'],
    fasilitas: ['BPJS Ketenagakerjaan', 'Tunjangan Transport', 'THR'],
    lat: -0.5182, lng: 117.1489, batas_lamaran: getRelativeDate(30), wa: '6281254001102', email: 'rekrutmen@mahakamlogistik.id', terverifikasi: true
  },
  {
    id: 'j3', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Customer Service Frontliner', employer_id: 'e3', sektor: 'Perbankan', jenis: 'Kontrak',
    gaji_min: 4200000, gaji_max: 4800000, area: 'Samarinda Kota',
    deskripsi: 'Memberikan layanan pembukaan rekening, informasi produk tabungan, serta penanganan keluhan nasabah.',
    syarat: ['Minimal D3 semua jurusan', 'Komunikatif dan berpenampilan rapi', 'Mampu mengoperasikan komputer'],
    fasilitas: ['BPJS Lengkap', 'Seragam Kerja', 'Tunjangan Kesehatan'],
    lat: -0.4985, lng: 117.1412, batas_lamaran: getRelativeDate(18), wa: '6281254001103', email: 'karir@bankaltimtara.co.id', terverifikasi: true
  },
  {
    id: 'j4', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Barista & Crew Outlet', employer_id: 'e4', sektor: 'F&B', jenis: 'Penuh Waktu',
    gaji_min: 3100000, gaji_max: 3500000, area: 'Samarinda Kota',
    deskripsi: 'Meracik minuman kopi dan non-kopi, menjaga kebersihan bar, serta melayani pelanggan di kawasan Tepian Mahakam.',
    syarat: ['Tidak wajib berpengalaman (ada pelatihan)', 'Ramah dan cekatan', 'Siap bekerja di akhir pekan'],
    fasilitas: ['Makan 1x/Shift', 'Tips Harian', 'Pelatihan Barista'],
    lat: -0.5015, lng: 117.1385, batas_lamaran: getRelativeDate(21), wa: '6281254001104', email: 'hr@kopitepianmahakam.id', terverifikasi: true
  },
  {
    id: 'j5', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Staff Admin & Social Media', employer_id: 'e5', sektor: 'Teknologi', jenis: 'Penuh Waktu',
    gaji_min: 3800000, gaji_max: 4500000, area: 'Samarinda Ulu',
    deskripsi: 'Mengelola jadwal konten media sosial klien lokal, membalas pesan masuk, dan membuat rekap laporan bulanan.',
    syarat: ['Paham Instagram & TikTok', 'Bisa desain dasar (Canva/Affinity)', 'Kreatif dan tepat waktu'],
    fasilitas: ['WiFi Kantor Cepat', 'Bonus Proyek', 'BPJS Kesehatan'],
    lat: -0.4765, lng: 117.1362, batas_lamaran: getRelativeDate(35), wa: '6281254001105', email: 'jobs@etamdigital.id', terverifikasi: true
  },
  {
    id: 'j6', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Staf Administrasi Kantor', employer_id: 'e6', sektor: 'Properti', jenis: 'Penuh Waktu',
    gaji_min: 3600000, gaji_max: 4000000, area: 'Gunung Kelua',
    deskripsi: 'Mengarsipkan berkas akad rumah, menginput data calon pembeli, dan menyiapkan dokumen administrasi kantor pemasaran.',
    syarat: ['Minimal SMA/SMK/D3', 'Teliti dengan dokumen administrasi', 'Domisili Samarinda Ulu / Gunung Kelua diutamakan'],
    fasilitas: ['BPJS Ketenagakerjaan', 'Uang Makan', 'Insentif'],
    lat: -0.4698, lng: 117.1495, batas_lamaran: getRelativeDate(28), wa: '6281254001106', email: 'admin@pesutproperti.co.id', terverifikasi: true
  },
  {
    id: 'j7', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Petugas Keamanan (Satpam)', employer_id: 'e7', sektor: 'Keamanan', jenis: 'Penuh Waktu',
    gaji_min: 3650000, gaji_max: 4100000, area: 'Sungai Pinang',
    deskripsi: 'Menjaga keamanan area perkantoran dan gudang, mencatat tamu keluar masuk, serta melakukan patroli rutin.',
    syarat: ['Memiliki sertifikat Gada Pratama', 'Sehat jasmani dan rohani', 'Tinggi badan proporsional'],
    fasilitas: ['BPJS Lengkap', 'Seragam Lengkap', 'Tunjangan Shift Malam'],
    lat: -0.4789, lng: 117.1632, batas_lamaran: getRelativeDate(40), wa: '6281254001107', email: 'personalia@gardaetam.co.id', terverifikasi: true
  },
  {
    id: 'j8', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Admin Pendaftaran Pasien', employer_id: 'e8', sektor: 'Administrasi', jenis: 'Penuh Waktu',
    gaji_min: 3700000, gaji_max: 4300000, area: 'Samarinda Ulu',
    deskripsi: 'Melayani registrasi pasien rawat jalan, verifikasi kepesertaan BPJS, dan pengaturan antrean poli klinik.',
    syarat: ['Minimal D3 Administrasi/Kesehatan', 'Sabar dan komunikatif', 'Bersedia kerja sistem shift'],
    fasilitas: ['BPJS Lengkap', 'Jaminan Kesehatan Keluarga', 'Uang Makan'],
    lat: -0.4732, lng: 117.1318, batas_lamaran: getRelativeDate(19), wa: '6281254001108', email: 'sdm@rsmc-samarinda.co.id', terverifikasi: true
  },
  {
    id: 'j9', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Kurir Pengantar Paket Motor', employer_id: 'e2', sektor: 'Logistik', jenis: 'Kontrak',
    gaji_min: 3500000, gaji_max: 4600000, area: 'Sungai Pinang',
    deskripsi: 'Mengantarkan paket belanja online area Sungai Pinang dan Samarinda Kota sesuai titik aplikasi.',
    syarat: ['Memiliki motor pribadi dan SIM C aktif', 'Hafal jalanan Samarinda', 'Memiliki HP Android'],
    fasilitas: ['Uang Bensin Harian', 'Insentif Per Paket', 'BPJS Ketenagakerjaan'],
    lat: -0.4835, lng: 117.1590, batas_lamaran: getRelativeDate(25), wa: '6281254001102', email: 'rekrutmen@mahakamlogistik.id', terverifikasi: true
  },
  {
    id: 'j10', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Kepala Gudang Ritel', employer_id: 'e1', sektor: 'Ritel', jenis: 'Penuh Waktu',
    gaji_min: 4500000, gaji_max: 5300000, area: 'Samarinda Kota',
    deskripsi: 'Memimpin tim gudang cabang, mengawasi stok opname mingguan, dan memastikan ketepatan distribusi barang ke toko.',
    syarat: ['Pengalaman minimal 1 tahun di gudang/ritel', 'Mampu memimpin tim kecil', 'Menguasai Excel'],
    fasilitas: ['BPJS Lengkap', 'Tunjangan Jabatan', 'Bonus Tahunan'],
    lat: -0.4915, lng: 117.1475, batas_lamaran: getRelativeDate(33), wa: '6281254001101', email: 'hrd@borneoritel.co.id', terverifikasi: true
  },
  {
    id: 'j11', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Cook Helper & Dapur', employer_id: 'e4', sektor: 'F&B', jenis: 'Penuh Waktu',
    gaji_min: 3200000, gaji_max: 3600000, area: 'Gunung Kelua',
    deskripsi: 'Menyiapkan bahan masakan, membantu juru masak utama, serta menjaga higienitas peralatan dapur.',
    syarat: ['Suka memasak dan rapi', 'Siap bekerja dalam tim dapur', 'Jujur dan disiplin'],
    fasilitas: ['Makan 2x Sehari', 'Bonus Omzet', 'BPJS Kesehatan'],
    lat: -0.4675, lng: 117.1520, batas_lamaran: getRelativeDate(15), wa: '6281254001104', email: 'hr@kopitepianmahakam.id', terverifikasi: true
  },
  {
    id: 'j12', owner_id: 'pemilik-1', status: 'aktif',
    judul: 'Frontend Web Junior', employer_id: 'e5', sektor: 'Teknologi', jenis: 'Kontrak',
    gaji_min: 4500000, gaji_max: 5800000, area: 'Samarinda Ulu',
    deskripsi: 'Membangun halaman web profil usaha lokal Samarinda menggunakan HTML, CSS, dan JavaScript responsif.',
    syarat: ['Menguasai HTML, CSS, dan JavaScript dasar', 'Punya portofolio proyek web', 'Terbuka untuk fresh graduate'],
    fasilitas: ['Jam Kerja Fleksibel', 'Bonus Proyek', 'BPJS Kesehatan'],
    lat: -0.4790, lng: 117.1390, batas_lamaran: getRelativeDate(45), wa: '6281254001105', email: 'jobs@etamdigital.id', terverifikasi: true
  },
  {
    id: 'j13', owner_id: 'pemilik-1', status: 'menunggu',
    judul: 'Staff Kasir & Gudang Cabang Baru', employer_id: 'e1', sektor: 'Ritel', jenis: 'Penuh Waktu',
    gaji_min: 3500000, gaji_max: 3900000, area: 'Samarinda Seberang',
    deskripsi: 'Lowongan contoh berstatus Menunggu Verifikasi admin.',
    syarat: ['Minimal SMA/SMK', 'Domisili Samarinda Seberang'],
    fasilitas: ['BPJS Kesehatan', 'Uang Makan'],
    lat: -0.5210, lng: 117.1450, batas_lamaran: getRelativeDate(30), wa: '6281254001101', email: 'hrd@borneoritel.co.id', terverifikasi: false
  },
  {
    id: 'j14', owner_id: 'pemilik-1', status: 'arsip',
    judul: 'Operator Entri Data (Arsip)', employer_id: 'e6', sektor: 'Administrasi', jenis: 'Paruh Waktu',
    gaji_min: 2400000, gaji_max: 2800000, area: 'Gunung Kelua',
    deskripsi: 'Lowongan contoh berstatus Arsip untuk demo pemulihan data oleh pemilik/admin.',
    syarat: ['Mengetik cepat dan teliti'],
    fasilitas: ['Uang Transport'],
    lat: -0.4712, lng: 117.1510, batas_lamaran: getRelativeDate(20), wa: '6281254001106', email: 'admin@pesutproperti.co.id', terverifikasi: true
  }
];

/* ─── Data Contoh: 10 Kos & Kontrakan ────────────────────────── */
const defaultHousings = [
  { id: 'h1', owner_id: 'pemilik-1', status: 'aktif', nama: 'Kos Melati Pahlawan', tipe: 'putri', harga: 750000, sisa_kamar: 3, pemilik: 'Ibu Hj. Fatimah', area: 'Samarinda Kota', fasilitas: ['WiFi', 'Kasur & Lemari', 'Parkir Motor'], lat: -0.4932, lng: 117.1450, wa: '6281254002201', rating: 4.7, foto: 'h1' },
  { id: 'h2', owner_id: 'pemilik-1', status: 'aktif', nama: 'Pondok Mahakam Seberang', tipe: 'putra', harga: 650000, sisa_kamar: 2, pemilik: 'Bapak H. Syahrul', area: 'Samarinda Seberang', fasilitas: ['Kamar Mandi Dalam', 'Parkir Motor', 'Dapur Bersama'], lat: -0.5165, lng: 117.1472, wa: '6281254002202', rating: 4.5, foto: 'h2' },
  { id: 'h3', owner_id: 'pemilik-1', status: 'aktif', nama: 'Griya Kelua Asri', tipe: 'campur', harga: 850000, sisa_kamar: 4, pemilik: 'Ibu Ratna Sari', area: 'Gunung Kelua', fasilitas: ['WiFi', 'Kamar Mandi Dalam', 'CCTV 24 Jam'], lat: -0.4685, lng: 117.1508, wa: '6281254002203', rating: 4.8, foto: 'h3' },
  { id: 'h4', owner_id: 'pemilik-1', status: 'aktif', nama: 'Kos Juanda Residence', tipe: 'campur', harga: 1100000, sisa_kamar: 2, pemilik: 'Bapak Hendra Wijaya', area: 'Samarinda Ulu', fasilitas: ['AC', 'WiFi', 'Kamar Mandi Dalam', 'Parkir Luas'], lat: -0.4778, lng: 117.1355, wa: '6281254002204', rating: 4.9, foto: 'h4' },
  { id: 'h5', owner_id: 'pemilik-1', status: 'aktif', nama: 'Wisma Pinang Hijau', tipe: 'putra', harga: 700000, sisa_kamar: 5, pemilik: 'Bapak Ridwan', area: 'Sungai Pinang', fasilitas: ['WiFi', 'Dapur Bersama', 'Jemuran Tertutup'], lat: -0.4802, lng: 117.1615, wa: '6281254002205', rating: 4.4, foto: 'h5' },
  { id: 'h6', owner_id: 'pemilik-1', status: 'aktif', nama: 'Kos Tepian Sudirman', tipe: 'putri', harga: 900000, sisa_kamar: 1, pemilik: 'Ibu Nurlaila', area: 'Samarinda Kota', fasilitas: ['WiFi', 'Kamar Mandi Dalam', 'Kulkas Bersama'], lat: -0.4998, lng: 117.1402, wa: '6281254002206', rating: 4.6, foto: 'h6' },
  { id: 'h7', owner_id: 'pemilik-1', status: 'aktif', nama: 'Kos Kadrie Oening Hemat', tipe: 'putra', harga: 600000, sisa_kamar: 3, pemilik: 'Bapak Agus Salim', area: 'Samarinda Ulu', fasilitas: ['Kasur', 'Parkir Motor', 'Air PDAM Lancar'], lat: -0.4720, lng: 117.1330, wa: '6281254002207', rating: 4.3, foto: 'h7' },
  { id: 'h8', owner_id: 'pemilik-1', status: 'aktif', nama: 'Paviliun Pramuka Permai', tipe: 'campur', harga: 950000, sisa_kamar: 2, pemilik: 'Ibu Dewi Kartika', area: 'Gunung Kelua', fasilitas: ['WiFi', 'Kamar Mandi Dalam', 'Token Listrik'], lat: -0.4710, lng: 117.1535, wa: '6281254002208', rating: 4.7, foto: 'h8' },
  { id: 'h9', owner_id: 'pemilik-1', status: 'aktif', nama: 'Kos Panjaitan Mandiri', tipe: 'campur', harga: 800000, sisa_kamar: 3, pemilik: 'Bapak Suryadi', area: 'Sungai Pinang', fasilitas: ['WiFi', 'Parkir Motor', 'CCTV'], lat: -0.4775, lng: 117.1645, wa: '6281254002209', rating: 4.5, foto: 'h9' },
  { id: 'h10', owner_id: 'pemilik-1', status: 'aktif', nama: 'Kos Bung Tomo Seberang', tipe: 'putri', harga: 680000, sisa_kamar: 2, pemilik: 'Ibu Rahmawati', area: 'Samarinda Seberang', fasilitas: ['WiFi', 'Dapur Bersama', 'Dekat Halte'], lat: -0.5195, lng: 117.1502, wa: '6281254002210', rating: 4.6, foto: 'h10' }
];

/* ─── Data Contoh: 10 Warung Makan ───────────────────────────── */
const defaultEateries = [
  { id: 'eat1', owner_id: 'pemilik-1', status: 'aktif', nama: 'Warung Sederhana Pahlawan', jam_buka: '07.00 – 21.00', area: 'Samarinda Kota', lat: -0.4940, lng: 117.1442, rating: 4.8, foto: 'eat1' },
  { id: 'eat2', owner_id: 'pemilik-1', status: 'aktif', nama: 'Nasi Kuning Banjar Tepian', jam_buka: '06.00 – 13.00', area: 'Samarinda Kota', lat: -0.5005, lng: 117.1392, rating: 4.9, foto: 'eat2' },
  { id: 'eat3', owner_id: 'pemilik-1', status: 'aktif', nama: 'Warteg Bahari Juanda', jam_buka: '07.00 – 22.00', area: 'Samarinda Ulu', lat: -0.4772, lng: 117.1370, rating: 4.7, foto: 'eat3' },
  { id: 'eat4', owner_id: 'pemilik-1', status: 'aktif', nama: 'Ayam Geprek Mahasiswa Kelua', jam_buka: '10.00 – 22.30', area: 'Gunung Kelua', lat: -0.4692, lng: 117.1502, rating: 4.8, foto: 'eat4' },
  { id: 'eat5', owner_id: 'pemilik-1', status: 'aktif', nama: 'Warung Makan Seberang Jaya', jam_buka: '07.00 – 20.30', area: 'Samarinda Seberang', lat: -0.5175, lng: 117.1480, rating: 4.6, foto: 'eat5' },
  { id: 'eat6', owner_id: 'pemilik-1', status: 'aktif', nama: 'Lalapan Mas Joko Pinang', jam_buka: '11.00 – 23.00', area: 'Sungai Pinang', lat: -0.4795, lng: 117.1620, rating: 4.7, foto: 'eat6' },
  { id: 'eat7', owner_id: 'pemilik-1', status: 'aktif', nama: 'Soto Banjar Kadrie Oening', jam_buka: '07.30 – 16.00', area: 'Samarinda Ulu', lat: -0.4738, lng: 117.1325, rating: 4.8, foto: 'eat7' },
  { id: 'eat8', owner_id: 'pemilik-1', status: 'aktif', nama: 'Warung Prasmanan Pramuka', jam_buka: '08.00 – 21.00', area: 'Gunung Kelua', lat: -0.4705, lng: 117.1528, rating: 4.6, foto: 'eat8' },
  { id: 'eat9', owner_id: 'pemilik-1', status: 'aktif', nama: 'Kedai Nasi Campur Panjaitan', jam_buka: '07.00 – 20.00', area: 'Sungai Pinang', lat: -0.4820, lng: 117.1602, rating: 4.5, foto: 'eat9' },
  { id: 'eat10', owner_id: 'pemilik-1', status: 'aktif', nama: 'Warung Hemat Bung Tomo', jam_buka: '06.30 – 21.00', area: 'Samarinda Seberang', lat: -0.5200, lng: 117.1495, rating: 4.7, foto: 'eat10' }
];

/* ─── Data Contoh: 50 Menu Warung ────────────────────────────── */
const defaultMenus = [
  { id: 'm1', eatery_id: 'eat1', nama: 'Nasi Campur Ayam Kecap', harga: 15000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm2', eatery_id: 'eat1', nama: 'Nasi Ikan Tongkol Balado', harga: 14000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm3', eatery_id: 'eat1', nama: 'Sayur Asem + Tahu Tempe', harga: 10000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm4', eatery_id: 'eat1', nama: 'Es Teh Manis', harga: 4000, kelompok: 'minuman', favorit: true, status: 'aktif' },
  { id: 'm5', eatery_id: 'eat1', nama: 'Paket Hemat Rantau (Nasi + Ayam + Es Teh)', harga: 17000, kelompok: 'paket', favorit: true, status: 'aktif' },
  { id: 'm6', eatery_id: 'eat2', nama: 'Nasi Kuning Telur Bumbu Habang', harga: 13000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm7', eatery_id: 'eat2', nama: 'Nasi Kuning Ayam Suwir', harga: 15000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm8', eatery_id: 'eat2', nama: 'Lontong Sayur Banjar', harga: 12000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm9', eatery_id: 'eat2', nama: 'Teh Hangat Tawar/Manis', harga: 3000, kelompok: 'minuman', favorit: false, status: 'aktif' },
  { id: 'm10', eatery_id: 'eat2', nama: 'Paket Sarapan Pagi + Teh Hangat', harga: 15000, kelompok: 'paket', favorit: true, status: 'aktif' },
  { id: 'm11', eatery_id: 'eat3', nama: 'Nasi Telur Dadar + Sayur Bayam', harga: 12000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm12', eatery_id: 'eat3', nama: 'Nasi Ayam Goreng Serundeng', harga: 16000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm13', eatery_id: 'eat3', nama: 'Nasi Orek Tempe + Perkedel', harga: 11000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm14', eatery_id: 'eat3', nama: 'Es Jeruk Peras', harga: 5000, kelompok: 'minuman', favorit: false, status: 'aktif' },
  { id: 'm15', eatery_id: 'eat3', nama: 'Paket Kenyang Mahasiswa/Perantau', harga: 16000, kelompok: 'paket', favorit: true, status: 'aktif' },
  { id: 'm16', eatery_id: 'eat4', nama: 'Nasi Ayam Geprek Sambal Bawang', harga: 15000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm17', eatery_id: 'eat4', nama: 'Nasi Ayam Geprek Sambal Matah', harga: 16000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm18', eatery_id: 'eat4', nama: 'Jamur Crispy Geprek + Nasi', harga: 12000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm19', eatery_id: 'eat4', nama: 'Es Teh Jumbo', harga: 5000, kelompok: 'minuman', favorit: true, status: 'aktif' },
  { id: 'm20', eatery_id: 'eat4', nama: 'Paket Geprek + Es Teh Jumbo', harga: 18000, kelompok: 'paket', favorit: true, status: 'aktif' },
  { id: 'm21', eatery_id: 'eat5', nama: 'Nasi Ikan Patin Bakar', harga: 18000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm22', eatery_id: 'eat5', nama: 'Nasi Ayam Lalapan', harga: 15000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm23', eatery_id: 'eat5', nama: 'Nasi Telur Balado + Sayur Sop', harga: 12000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm24', eatery_id: 'eat5', nama: 'Air Mineral Botol', harga: 4000, kelompok: 'minuman', favorit: false, status: 'aktif' },
  { id: 'm25', eatery_id: 'eat5', nama: 'Paket Hemat Seberang', harga: 15000, kelompok: 'paket', favorit: true, status: 'aktif' },
  { id: 'm26', eatery_id: 'eat6', nama: 'Nasi Lele Goreng + Sambal Terasi', harga: 14000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm27', eatery_id: 'eat6', nama: 'Nasi Ayam Bakar Madu', harga: 18000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm28', eatery_id: 'eat6', nama: 'Nasi Tahu Tempe Penyet', harga: 11000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm29', eatery_id: 'eat6', nama: 'Es Teh Tawar', harga: 2000, kelompok: 'minuman', favorit: false, status: 'aktif' },
  { id: 'm30', eatery_id: 'eat6', nama: 'Paket Lele + Es Teh Manis', harga: 16000, kelompok: 'paket', favorit: true, status: 'aktif' },
  { id: 'm31', eatery_id: 'eat7', nama: 'Soto Banjar Nasi', harga: 16000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm32', eatery_id: 'eat7', nama: 'Soto Banjar Ketupat', harga: 16000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm33', eatery_id: 'eat7', nama: 'Sate Ayam Banjar (5 Tusuk)', harga: 14000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm34', eatery_id: 'eat7', nama: 'Es Sirup Jeruk', harga: 5000, kelompok: 'minuman', favorit: false, status: 'aktif' },
  { id: 'm35', eatery_id: 'eat7', nama: 'Paket Soto + Perkedel + Es Teh', harga: 20000, kelompok: 'paket', favorit: true, status: 'aktif' },
  { id: 'm36', eatery_id: 'eat8', nama: 'Nasi Prasmanan 1 Lauk + 2 Sayur', harga: 13000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm37', eatery_id: 'eat8', nama: 'Nasi Ayam Rica-Rica', harga: 16000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm38', eatery_id: 'eat8', nama: 'Mie Goreng Jawa Spesial', harga: 14000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm39', eatery_id: 'eat8', nama: 'Es Cappucino Cincau', harga: 6000, kelompok: 'minuman', favorit: false, status: 'aktif' },
  { id: 'm40', eatery_id: 'eat8', nama: 'Paket Prasmanan Hemat + Es Teh', harga: 15000, kelompok: 'paket', favorit: true, status: 'aktif' },
  { id: 'm41', eatery_id: 'eat9', nama: 'Nasi Campur Daging Bumbu Bali', harga: 18000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm42', eatery_id: 'eat9', nama: 'Nasi Ikan Nila Goreng', harga: 16000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm43', eatery_id: 'eat9', nama: 'Nasi Sayur Lodeh + Telur Ceplok', harga: 12000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm44', eatery_id: 'eat9', nama: 'Kopi Hitam Panas', harga: 4000, kelompok: 'minuman', favorit: false, status: 'aktif' },
  { id: 'm45', eatery_id: 'eat9', nama: 'Paket Makan Siang Panjaitan', harga: 16000, kelompok: 'paket', favorit: true, status: 'aktif' },
  { id: 'm46', eatery_id: 'eat10', nama: 'Nasi Rawon Daging Sapi', harga: 18000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm47', eatery_id: 'eat10', nama: 'Nasi Pecel Madiun + Rempeyek', harga: 12000, kelompok: 'makanan', favorit: true, status: 'aktif' },
  { id: 'm48', eatery_id: 'eat10', nama: 'Nasi Ayam Kremes', harga: 16000, kelompok: 'makanan', favorit: false, status: 'aktif' },
  { id: 'm49', eatery_id: 'eat10', nama: 'Es Teh Lemon', harga: 5000, kelompok: 'minuman', favorit: false, status: 'aktif' },
  { id: 'm50', eatery_id: 'eat10', nama: 'Paket Pecel Hemat + Es Teh', harga: 14000, kelompok: 'paket', favorit: true, status: 'aktif' }
];

/* ─── Fasilitas Sekitar & Tanda Anti-Penipuan ────────────────── */
export const facilities = [
  { id: 'f1', nama: 'ATM Bersama Pahlawan', kategori: 'ATM', lat: -0.4945, lng: 117.1440 },
  { id: 'f2', nama: 'Indomaret Juanda', kategori: 'Minimarket', lat: -0.4770, lng: 117.1365 },
  { id: 'f3', nama: 'Laundry Kiloan Kelua', kategori: 'Laundry', lat: -0.4690, lng: 117.1500 },
  { id: 'f4', nama: 'Apotek Kimia Farma Sudirman', kategori: 'Apotek', lat: -0.4990, lng: 117.1415 },
  { id: 'f5', nama: 'Halte Angkot Seberang', kategori: 'Transportasi', lat: -0.5178, lng: 117.1485 },
  { id: 'f6', nama: 'Alfamart Sungai Pinang', kategori: 'Minimarket', lat: -0.4792, lng: 117.1628 }
];

export const fraudSigns = [
  { kode: 'WASPADA 01', judul: 'Diminta Transfer Biaya Awal', deskripsi: 'Jangan transfer uang seragam, materai, kartu anggota, atau biaya administrasi sebelum diterima resmi.' },
  { kode: 'WASPADA 02', judul: 'Gaji Terlalu Tinggi Tanpa Syarat', deskripsi: 'Waspada tawaran gaji jutaan per minggu untuk kerja ringan tanpa wawancara atau alamat kantor jelas.' },
  { kode: 'WASPADA 03', judul: 'Tes Kesehatan di Klinik Tertentu Berbayar', deskripsi: 'Modus meminta pelamar membayar biaya MCU ke rekening pribadi sebelum jadwal kerja.' },
  { kode: 'WASPADA 04', judul: 'Alamat Kantor Fiktif / Tidak Jelas', deskripsi: 'Pastikan titik lokasi kerja berada di area Samarinda yang masuk akal dan bisa diverifikasi.' }
];

const defaultReports = [
  {
    id: 'rep1',
    job_id: 'j4',
    alasan: 'Info tidak sesuai',
    detail: 'Jam shift di deskripsi berbeda saat dihubungi.',
    status: 'ditinjau',
    catatan_admin: 'Sudah dikonfirmasi ke pemilik, deskripsi diperbarui.',
    dibuat_pada: getRelativeDate(-2)
  },
  {
    id: 'rep2',
    job_id: 'j1',
    alasan: 'Kontak tidak bisa dihubungi',
    detail: 'Nomor sempat tidak aktif siang hari.',
    status: 'baru',
    catatan_admin: '',
    dibuat_pada: getRelativeDate(-1)
  }
];

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  localStorage.setItem(PREFIX + key, JSON.stringify(val));
}

function seedIfNeeded() {
  if (!localStorage.getItem(PREFIX + 'seeded_v21')) {
    writeJSON('jobs', defaultJobs);
    writeJSON('housings', defaultHousings);
    writeJSON('eateries', defaultEateries);
    writeJSON('menus', defaultMenus);
    writeJSON('reports', defaultReports);
    writeJSON('applications', []);
    writeJSON('bookings', []);
    writeJSON('saved_jobs', ['j1', 'j5']);
    writeJSON('settings', { umk: 3600000 });
    writeJSON('custom_photos', {});
    localStorage.setItem(PREFIX + 'seeded_v21', '1');
  }
}

seedIfNeeded();

export const Store = {
  getAuth() {
    return readJSON('auth', null);
  },
  setAuth(user) {
    if (!user) {
      localStorage.removeItem(PREFIX + 'auth');
    } else {
      writeJSON('auth', user);
    }
  },

  /* Jobs */
  getJobs() {
    const jobs = readJSON('jobs', []);
    let changed = false;
    const synced = jobs.map((j) => {
      if (j.status === 'aktif' && isJobExpired(j)) {
        changed = true;
        return { ...j, status: 'kedaluwarsa', diubah_pada: new Date().toISOString() };
      }
      return j;
    });
    if (changed) writeJSON('jobs', synced);
    return synced;
  },
  getActiveJobs() {
    return this.getJobs().filter((j) => j.status === 'aktif' && !isJobExpired(j));
  },
  addJob(data) {
    const jobs = this.getJobs();
    const item = {
      ...data,
      id: 'j' + Date.now(),
      dibuat_pada: new Date().toISOString(),
      diubah_pada: new Date().toISOString()
    };
    jobs.unshift(item);
    writeJSON('jobs', jobs);
    return item;
  },
  updateJob(id, patch) {
    const jobs = this.getJobs().map((j) =>
      j.id === id ? { ...j, ...patch, diubah_pada: new Date().toISOString() } : j
    );
    writeJSON('jobs', jobs);
  },
  archiveJob(id) {
    this.updateJob(id, { status: 'arsip' });
  },
  deleteJob(id) {
    writeJSON('jobs', this.getJobs().filter((j) => j.id !== id));
  },

  /* Job Applications (Lamaran Masuk dari Detail Loker) */
  getApplications() {
    return readJSON('applications', []);
  },
  addApplication(data) {
    const list = this.getApplications();
    const item = {
      ...data,
      job_title: data.job_title || data.job_judul || '-',
      company: data.company || data.perusahaan || '-',
      wa: data.wa || data.telepon || '-',
      email_pelamar: data.email_pelamar || data.email || '-',
      pendidikan: data.pendidikan || data.status || '-',
      cv_name: data.cv_name || data.cvName || 'Tidak melampirkan file',
      catatan: data.catatan || '-',
      id: 'app' + Date.now(),
      status: 'Menunggu',
      dibuat_pada: new Date().toISOString()
    };
    list.unshift(item);
    writeJSON('applications', list);
    return item;
  },
  updateApplicationStatus(id, status) {
    const list = this.getApplications().map((a) =>
      a.id === id ? { ...a, status, diubah_pada: new Date().toISOString() } : a
    );
    writeJSON('applications', list);
  },
  deleteApplication(id) {
    writeJSON('applications', this.getApplications().filter((a) => a.id !== id));
  },

  /* Housing Bookings (Pemesanan Kamar Kos / Kontrakan) */
  getBookings() {
    return readJSON('bookings', []);
  },
  getSisaKamar(h) {
    if (!h) return 0;
    if (h.sisa_kamar !== undefined && h.sisa_kamar !== null) return Math.max(0, Number(h.sisa_kamar));
    if (h.kamar_kosong !== undefined && h.kamar_kosong !== null) return Math.max(0, Number(h.kamar_kosong));
    const num = String(h.id || '').replace(/\D/g, '');
    return (Number(num || 2) % 4) + 1;
  },
  addBooking(data) {
    const list = this.getBookings();
    const item = {
      ...data,
      id: 'bkg' + Date.now(),
      status: 'Menunggu',
      dibuat_pada: new Date().toISOString()
    };
    list.unshift(item);
    writeJSON('bookings', list);

    // Otomatis kurangi sisa kamar kosong pada kos yang dipesan
    if (data.housing_id) {
      const target = this.getHousings().find((h) => String(h.id) === String(data.housing_id));
      if (target) {
        const currentSisa = this.getSisaKamar(target);
        if (currentSisa > 0) {
          this.updateHousing(target.id, { sisa_kamar: currentSisa - 1 });
        }
      }
    }
    return item;
  },
  updateBookingStatus(id, status) {
    const existing = this.getBookings().find((b) => b.id === id);
    const list = this.getBookings().map((b) =>
      b.id === id ? { ...b, status, diubah_pada: new Date().toISOString() } : b
    );
    writeJSON('bookings', list);

    if (existing?.housing_id && existing.status !== status) {
      const target = this.getHousings().find((h) => String(h.id) === String(existing.housing_id));
      if (target) {
        const currentSisa = this.getSisaKamar(target);
        if (status === 'Dibatalkan' && existing.status !== 'Dibatalkan') {
          this.updateHousing(target.id, { sisa_kamar: currentSisa + 1 });
        } else if (existing.status === 'Dibatalkan' && status !== 'Dibatalkan' && currentSisa > 0) {
          this.updateHousing(target.id, { sisa_kamar: currentSisa - 1 });
        }
      }
    }
  },
  deleteBooking(id) {
    writeJSON('bookings', this.getBookings().filter((b) => b.id !== id));
  },

  /* Housings */
  getHousings() {
    return readJSON('housings', []);
  },
  getActiveHousings() {
    return this.getHousings().filter((h) => h.status === 'aktif');
  },
  addHousing(data) {
    const list = this.getHousings();
    const item = {
      ...data,
      id: 'h' + Date.now(),
      sisa_kamar: Number(data.sisa_kamar ?? 3),
      rating: data.rating || 4.5,
      dibuat_pada: new Date().toISOString(),
      diubah_pada: new Date().toISOString()
    };
    list.unshift(item);
    writeJSON('housings', list);
    return item;
  },
  updateHousing(id, patch) {
    const list = this.getHousings().map((h) =>
      h.id === id ? { ...h, ...patch, diubah_pada: new Date().toISOString() } : h
    );
    writeJSON('housings', list);
  },
  archiveHousing(id) {
    this.updateHousing(id, { status: 'arsip' });
  },
  deleteHousing(id) {
    writeJSON('housings', this.getHousings().filter((h) => h.id !== id));
  },

  /* Eateries */
  getEateries() {
    return readJSON('eateries', []);
  },
  getActiveEateries() {
    return this.getEateries().filter((e) => e.status === 'aktif');
  },
  addEatery(data) {
    const list = this.getEateries();
    const item = {
      ...data,
      id: 'eat' + Date.now(),
      rating: data.rating || 4.6,
      dibuat_pada: new Date().toISOString(),
      diubah_pada: new Date().toISOString()
    };
    list.unshift(item);
    writeJSON('eateries', list);
    return item;
  },
  updateEatery(id, patch) {
    const list = this.getEateries().map((e) =>
      e.id === id ? { ...e, ...patch, diubah_pada: new Date().toISOString() } : e
    );
    writeJSON('eateries', list);
  },
  archiveEatery(id) {
    this.updateEatery(id, { status: 'arsip' });
  },
  deleteEatery(id) {
    writeJSON('eateries', this.getEateries().filter((e) => e.id !== id));
    writeJSON('menus', this.getMenus().filter((m) => m.eatery_id !== id));
  },

  /* Menu Items */
  getMenus() {
    return readJSON('menus', []);
  },
  getMenuByEatery(eateryId) {
    return this.getMenus().filter((m) => m.eatery_id === eateryId && m.status !== 'arsip');
  },
  addMenuItem(data) {
    const list = this.getMenus();
    const item = {
      ...data,
      id: 'm' + Date.now() + Math.floor(Math.random() * 100),
      status: data.status || 'aktif'
    };
    list.push(item);
    writeJSON('menus', list);
    return item;
  },
  updateMenuItem(id, patch) {
    const list = this.getMenus().map((m) => (m.id === id ? { ...m, ...patch } : m));
    writeJSON('menus', list);
  },
  deleteMenuItem(id) {
    writeJSON('menus', this.getMenus().filter((m) => m.id !== id));
  },

  /* Reports */
  getReports() {
    return readJSON('reports', []);
  },
  addReport(data) {
    const list = this.getReports();
    const item = {
      ...data,
      id: 'rep' + Date.now(),
      status: 'baru',
      catatan_admin: '',
      dibuat_pada: getRelativeDate(0)
    };
    list.unshift(item);
    writeJSON('reports', list);
    return item;
  },
  updateReport(id, patch) {
    const list = this.getReports().map((r) => (r.id === id ? { ...r, ...patch } : r));
    writeJSON('reports', list);
  },

  /* Saved Jobs */
  getSavedJobs() {
    return readJSON('saved_jobs', []);
  },
  toggleSavedJob(jobId) {
    const saved = this.getSavedJobs();
    const exists = saved.includes(jobId);
    const next = exists ? saved.filter((id) => id !== jobId) : [...saved, jobId];
    writeJSON('saved_jobs', next);
    return !exists;
  },

  /* Settings */
  getSettings() {
    return readJSON('settings', { umk: 3600000 });
  },
  updateSettings(patch) {
    writeJSON('settings', { ...this.getSettings(), ...patch });
  },

  /* Custom Photos */
  getCustomPhotos() {
    return readJSON('custom_photos', {});
  },
  setCustomPhoto(key, dataUrl) {
    const photos = this.getCustomPhotos();
    if (!dataUrl) {
      delete photos[key];
    } else {
      photos[key] = dataUrl;
    }
    writeJSON('custom_photos', photos);
  },

  /* Reset Data Demo */
  resetAll() {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
    seedIfNeeded();
  }
};