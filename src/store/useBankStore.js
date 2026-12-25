import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { hitungSimulasiPinjaman } from '../lib/loan.js'

export const CURRENT_BULAN_LABEL = 'Desember 2026'

const NAMA_BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

function getNextPeriodeLabel(periode) {
  const parts = String(periode || CURRENT_BULAN_LABEL).trim().split(/\s+/)
  const idx = NAMA_BULAN_ID.findIndex(b => b.toLowerCase() === (parts[0] || '').toLowerCase())
  const tahun = parseInt(parts[1], 10) || 2026
  if (idx === -1) return 'Januari 2027'
  if (idx === 11) return `${NAMA_BULAN_ID[0]} ${tahun + 1}`
  return `${NAMA_BULAN_ID[idx + 1]} ${tahun}`
}

function getTodayShortLabel() {
  return new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getTodayDateTimeWib() {
  const now = new Date()
  const jamWib = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).replace('.', ':')
  return `${getTodayShortLabel()}, ${jamWib} WIB`
}

export const PENGURUS_RESMI = {
  ketua: {
    nama: 'H. Bambang Sujatmiko',
    peran: 'Ketua RT 05',
    telepon: '+62 811-2233-4455',
    wa: 'https://wa.me/6281122334455',
  },
  bendahara: {
    nama: 'Siti Rahayu, S.E.',
    peran: 'Bendahara Kas RT',
    telepon: '+62 812-9876-5432',
    wa: 'https://wa.me/6281298765432',
  },
  sekretaris: {
    nama: 'Hendra Pratama, S.Kom.',
    peran: 'Sekretaris RT 05',
    telepon: '+62 813-4567-8901',
    wa: 'https://wa.me/6281345678901',
  },
}

const INITIAL_TAGIHAN = [
  { id: 't-des26', bln: 'Des', thn: '2026', judul: 'Iuran Wajib Desember 2026', nominal: 10000, jatuhTempo: '28 Des 2026', status: 'belum', telat: false },
  { id: 't-nov26', bln: 'Nov', thn: '2026', judul: 'Iuran Wajib November 2026', nominal: 10000, jatuhTempo: '20 Nov 2026', status: 'belum', telat: true },
  { id: 't-okt26', bln: 'Okt', thn: '2026', judul: 'Iuran Wajib Oktober 2026', nominal: 10000, jatuhTempo: '20 Okt 2026', status: 'lunas', telat: false },
  { id: 't-sep26', bln: 'Sep', thn: '2026', judul: 'Iuran Wajib September 2026', nominal: 10000, jatuhTempo: '20 Sep 2026', status: 'lunas', telat: false },
  { id: 't-agu26', bln: 'Agu', thn: '2026', judul: 'Iuran Wajib Agustus 2026', nominal: 10000, jatuhTempo: '20 Agu 2026', status: 'pending', telat: false },
  { id: 't-jul26', bln: 'Jul', thn: '2026', judul: 'Iuran Wajib Juli 2026', nominal: 10000, jatuhTempo: '20 Jul 2026', status: 'lunas', telat: false },
]

export const PRESET_USERS = {
  anggota: {
    id: 'u1',
    nama: 'Budi Santoso',
    telepon: '+62 812-3456-7890',
    kodeUndangan: 'TRN-RT05-2026',
    alamat: 'RT 05 / RW 02, Desa Tarunesha',
    peran: 'Anggota',
    avatar: '👨‍🌾',
    skor: 82,
    plafonTersedia: 2000000,
    fingerprintAktif: true,
    pin: '111111',
    rekeningBank: 'BCA 8219012389',
    perangkat: 'Samsung Galaxy A54',
  },
  bendahara: {
    id: 'u2',
    nama: 'Siti Rahayu, S.E.',
    telepon: '+62 812-9876-5432',
    kodeUndangan: 'TRN-RT05-BNDH',
    alamat: 'RT 05 / RW 02, Desa Tarunesha',
    peran: 'Bendahara',
    avatar: '👩‍💼',
    skor: 96,
    plafonTersedia: 5000000,
    fingerprintAktif: true,
    pin: '222222',
    rekeningBank: 'Mandiri 13700188992',
    perangkat: 'iPhone 15 Pro',
  },
  sekretaris: {
    id: 'u3',
    nama: 'Hendra Pratama, S.Kom.',
    telepon: '+62 813-4567-8901',
    kodeUndangan: 'TRN-RT05-SKRT',
    alamat: 'RT 05 / RW 02, Desa Tarunesha',
    peran: 'Sekretaris',
    avatar: '👨‍💼',
    skor: 92,
    plafonTersedia: 4000000,
    fingerprintAktif: true,
    pin: '333333',
    rekeningBank: 'BNI 0981248721',
    perangkat: 'Xiaomi 13T',
  },
  ketua: {
    id: 'u4',
    nama: 'H. Bambang Sujatmiko',
    telepon: '+62 811-2233-4455',
    kodeUndangan: 'TRN-RT05-KTUA',
    alamat: 'RT 05 / RW 02, Desa Tarunesha',
    peran: 'Ketua',
    avatar: '👑',
    skor: 99,
    plafonTersedia: 10000000,
    fingerprintAktif: true,
    pin: '444444',
    rekeningBank: 'BRI 0192837465',
    perangkat: 'Samsung Galaxy S24 Ultra',
  },
}

const INITIAL_USER_PINS = {
  u1: PRESET_USERS.anggota.pin,
  u2: PRESET_USERS.bendahara.pin,
  u3: PRESET_USERS.sekretaris.pin,
  u4: PRESET_USERS.ketua.pin,
}

const INITIAL_ANGGOTA = [
  { id: 'u1', nama: 'Budi Santoso', peran: 'Anggota', noHp: '+62 812-3456-7890', aktif: true, statusIuran: 'belum' },
  { id: 'u2', nama: 'Siti Rahayu, S.E.', peran: 'Bendahara', noHp: '+62 812-9876-5432', aktif: true, statusIuran: 'lunas' },
  { id: 'u3', nama: 'Hendra Pratama, S.Kom.', peran: 'Sekretaris', noHp: '+62 813-4567-8901', aktif: true, statusIuran: 'lunas' },
  { id: 'u4', nama: 'H. Bambang Sujatmiko', peran: 'Ketua', noHp: '+62 811-2233-4455', aktif: true, statusIuran: 'lunas' },
  { id: 'u5', nama: 'Ahmad Fauzi', peran: 'Anggota', noHp: '+62 815-5566-7788', aktif: true, statusIuran: 'pending' },
  { id: 'u6', nama: 'Dewi Lestari', peran: 'Anggota', noHp: '+62 817-9988-1122', aktif: true, statusIuran: 'lunas' },
  { id: 'u7', nama: 'Roni Wijaya', peran: 'Anggota', noHp: '+62 818-4433-2211', aktif: true, statusIuran: 'belum' },
  { id: 'u8', nama: 'Yuni Astuti', peran: 'Anggota', noHp: '+62 819-2233-4455', aktif: true, statusIuran: 'lunas' },
  { id: 'u9', nama: 'Hasan Basri', peran: 'Anggota', noHp: '+62 816-7788-9900', aktif: false, statusIuran: 'belum' },
]

const INITIAL_KAS_TRANSAKSI = [
  // Desember 2026 (Masuk: 650.000, Keluar: 320.000)
  { id: 'kt-des-1', bulan: 'Desember 2026', tgl: '24 Des 2026', jenis: 'masuk', judul: 'Iuran Wajib Kolektif Blok A & B', kategori: 'Iuran Wajib', nominal: 350000, oleh: 'Siti Rahayu, S.E.' },
  { id: 'kt-des-2', bulan: 'Desember 2026', tgl: '22 Des 2026', jenis: 'masuk', judul: 'Setoran Kas Arisan Desember', kategori: 'Arisan', nominal: 250000, oleh: 'Peserta Arisan' },
  { id: 'kt-des-3', bulan: 'Desember 2026', tgl: '20 Des 2026', jenis: 'keluar', judul: 'Beli ATK & Konsumsi Rapat Tutup Tahun', kategori: 'Operasional', nominal: 85000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-ATK-Des.jpg', disetujui: true },
  { id: 'kt-des-4', bulan: 'Desember 2026', tgl: '16 Des 2026', jenis: 'masuk', judul: 'Iuran Sukarela Persiapan Tahun Baru', kategori: 'Iuran Sukarela', nominal: 50000, oleh: 'Hendra Pratama, S.Kom.' },
  { id: 'kt-des-5', bulan: 'Desember 2026', tgl: '12 Des 2026', jenis: 'keluar', judul: 'Perlengkapan & Konsumsi Kerja Bakti RT 05', kategori: 'Kegiatan', nominal: 235000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Bakti-Des.jpg', disetujui: true },
  // November 2026 (Masuk: 960.000, Keluar: 400.000)
  { id: 'kt-nov-1', bulan: 'November 2026', tgl: '24 Nov 2026', jenis: 'masuk', judul: 'Iuran Wajib Warga November', kategori: 'Iuran Wajib', nominal: 460000, oleh: 'Siti Rahayu, S.E.' },
  { id: 'kt-nov-2', bulan: 'November 2026', tgl: '18 Nov 2026', jenis: 'masuk', judul: 'Setoran Arisan November (8 Peserta)', kategori: 'Arisan', nominal: 400000, oleh: 'Peserta Arisan' },
  { id: 'kt-nov-3', bulan: 'November 2026', tgl: '15 Nov 2026', jenis: 'masuk', judul: 'Sumbangan Kas Operasional', kategori: 'Iuran Sukarela', nominal: 100000, oleh: 'H. Bambang Sujatmiko' },
  { id: 'kt-nov-4', bulan: 'November 2026', tgl: '14 Nov 2026', jenis: 'keluar', judul: 'Perbaikan Lampu Jalan Gang Melati', kategori: 'Pemeliharaan', nominal: 260000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Lampu-Nov.jpg', disetujui: true },
  { id: 'kt-nov-5', bulan: 'November 2026', tgl: '08 Nov 2026', jenis: 'keluar', judul: 'Konsumsi Rapat Bulanan RT 05', kategori: 'Konsumsi', nominal: 140000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Rapat-Nov.jpg', disetujui: true },
  // Oktober 2026 (Masuk: 1.100.000, Keluar: 530.000)
  { id: 'kt-okt-1', bulan: 'Oktober 2026', tgl: '25 Okt 2026', jenis: 'masuk', judul: 'Iuran Wajib Warga Oktober', kategori: 'Iuran Wajib', nominal: 500000, oleh: 'Siti Rahayu, S.E.' },
  { id: 'kt-okt-2', bulan: 'Oktober 2026', tgl: '19 Okt 2026', jenis: 'masuk', judul: 'Setoran Arisan Oktober (8 Peserta)', kategori: 'Arisan', nominal: 400000, oleh: 'Peserta Arisan' },
  { id: 'kt-okt-3', bulan: 'Oktober 2026', tgl: '12 Okt 2026', jenis: 'masuk', judul: 'Cicilan Pinjaman Tani Masuk', kategori: 'Pembiayaan', nominal: 200000, oleh: 'Budi Santoso' },
  { id: 'kt-okt-4', bulan: 'Oktober 2026', tgl: '10 Okt 2026', jenis: 'keluar', judul: 'Santunan Warga Sakit & Duka', kategori: 'Dana Sosial', nominal: 350000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Sosial-Okt.jpg', disetujui: true },
  { id: 'kt-okt-5', bulan: 'Oktober 2026', tgl: '04 Okt 2026', jenis: 'keluar', judul: 'Pembelian Alat Kebersihan Selokan', kategori: 'Pemeliharaan', nominal: 180000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Alat-Okt.jpg', disetujui: true },
  // September 2026 (Masuk: 780.000, Keluar: 280.000)
  { id: 'kt-sep-1', bulan: 'September 2026', tgl: '22 Sep 2026', jenis: 'masuk', judul: 'Iuran Wajib Warga September', kategori: 'Iuran Wajib', nominal: 380000, oleh: 'Siti Rahayu, S.E.' },
  { id: 'kt-sep-2', bulan: 'September 2026', tgl: '16 Sep 2026', jenis: 'masuk', judul: 'Setoran Arisan September (8 Peserta)', kategori: 'Arisan', nominal: 400000, oleh: 'Peserta Arisan' },
  { id: 'kt-sep-3', bulan: 'September 2026', tgl: '10 Sep 2026', jenis: 'keluar', judul: 'Cetak Buku Iuran & Stempel RT 05', kategori: 'Operasional', nominal: 280000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Cetak-Sep.jpg', disetujui: true },
]

const simPinjamanAwal = hitungSimulasiPinjaman(1200000, 6)

const INITIAL_PINJAMAN_LIST = [
  {
    id: 'pj-1',
    userId: 'u1',
    pemilikNama: 'Budi Santoso',
    jenis: 'Pertanian',
    emoji: '🌾',
    judul: 'Pinjaman Modal Tani Padi',
    nominal: 1200000,
    tenorBulan: 6,
    bungaPersen: 1.5,
    totalBayar: simPinjamanAwal.totalBayar, // 1.308.000
    cicilanPerBulan: simPinjamanAwal.cicilanPerBulan, // 218.000
    terbayar: simPinjamanAwal.cicilanPerBulan * 2, // 436.000
    sisaPokok: simPinjamanAwal.totalBayar - simPinjamanAwal.cicilanPerBulan * 2, // 872.000
    cicilanKe: 3,
    totalCicilan: 6,
    status: 'Aktif',
    tglPencairan: '1 Okt 2026',
    jatuhTempoBerikut: '28 Des 2026',
  },
]

const simDarurat = hitungSimulasiPinjaman(500000, 3)
const simPerikanan = hitungSimulasiPinjaman(1000000, 6)

const INITIAL_PENGAJUAN_PENDING = [
  {
    id: 'pp-1',
    userId: 'u6',
    nama: 'Dewi Lestari',
    jenis: 'Pinjaman Darurat',
    nominal: 500000,
    tenor: '3 bln',
    tenorBulan: 3,
    bungaPersen: 1.5,
    cicilanPerBulan: simDarurat.cicilanPerBulan,
    totalBayar: simDarurat.totalBayar,
    tujuan: 'Kebutuhan berobat keluarga',
    status: 'pending',
    tgl: '24 Des 2026',
    fotoLahan: 'nota_medis.jpg',
    penjamin: 'Siti Rahayu, S.E. (RT 05)',
  },
  {
    id: 'pp-2',
    userId: 'u7',
    nama: 'Roni Wijaya',
    jenis: 'Modal Usaha Perikanan',
    nominal: 1000000,
    tenor: '6 bln',
    tenorBulan: 6,
    bungaPersen: 1.5,
    cicilanPerBulan: simPerikanan.cicilanPerBulan,
    totalBayar: simPerikanan.totalBayar,
    tujuan: 'Beli bibit & pakan lele kolam terpal',
    status: 'review',
    tgl: '23 Des 2026',
    fotoLahan: 'kolam_lele.jpg',
    penjamin: 'Hendra Pratama, S.Kom. (RT 05)',
  },
]

const INITIAL_RIWAYAT_PENGAJUAN = [
  ...INITIAL_PENGAJUAN_PENDING,
  {
    id: 'pp-hist-1',
    userId: 'u1',
    nama: 'Budi Santoso',
    jenis: 'Pertanian',
    nominal: 1200000,
    tenor: '6 bln',
    tenorBulan: 6,
    bungaPersen: 1.5,
    cicilanPerBulan: simPinjamanAwal.cicilanPerBulan,
    totalBayar: simPinjamanAwal.totalBayar,
    tujuan: 'Pembelian benih padi unggul dan pupuk NPK',
    status: 'disetujui',
    tgl: '28 Sep 2026',
    tglKeputusan: '1 Okt 2026',
    diprosesOleh: 'H. Bambang Sujatmiko',
    fotoLahan: 'sawah_blok_kidul.jpg',
    penjamin: 'Siti Rahayu, S.E. (RT 05)',
  },
]

const INITIAL_ARISAN = {
  judul: 'Arisan Bulanan RT 05',
  periode: 'Desember 2026',
  nominalSetoran: 50000,
  pot: 250000, // 5 peserta sudah setor × Rp 50.000 (pot penuh 8 × Rp 50.000 = Rp 400.000)
  sudahDiundiPeriodeIni: false,
  pemenangPeriodeIni: null,
  peserta: [
    { id: 'p1', nama: 'Budi Santoso', lunas: true, sudahMenang: true, avatar: '👤' },
    { id: 'p2', nama: 'Siti Rahayu, S.E.', lunas: true, sudahMenang: false, avatar: '👩' },
    { id: 'p3', nama: 'Ahmad Fauzi', lunas: false, sudahMenang: false, avatar: '👨' },
    { id: 'p4', nama: 'Dewi Lestari', lunas: true, sudahMenang: true, avatar: '👩' },
    { id: 'p5', nama: 'Roni Wijaya', lunas: false, sudahMenang: false, avatar: '👨' },
    { id: 'p6', nama: 'Yuni Astuti', lunas: true, sudahMenang: true, avatar: '👩' },
    { id: 'p7', nama: 'Hasan Basri', lunas: false, sudahMenang: false, avatar: '👨' },
    { id: 'p8', nama: 'Lina Marlina', lunas: true, sudahMenang: false, avatar: '👩' },
  ],
  riwayatPemenang: [
    { nama: 'Dewi Lestari', bulan: 'November 2026', jumlah: 400000 },
    { nama: 'Budi Santoso', bulan: 'Oktober 2026', jumlah: 400000 },
    { nama: 'Yuni Astuti', bulan: 'September 2026', jumlah: 400000 },
  ],
}

const INITIAL_DATA_STATE = {
  currentUser: { ...PRESET_USERS.anggota },
  userPins: { ...INITIAL_USER_PINS },

  // --- KEUANGAN UTAMA ---
  dompetSaldo: 125000,
  kasSaldo: 4820000,
  kasBulanIniMasuk: 650000,
  kasBulanIniKeluar: 320000,

  // --- TAGIHAN IURAN ---
  tagihanIuran: INITIAL_TAGIHAN,

  // --- RIWAYAT DOMPET ---
  transaksi: [
    { id: 'trx-1', icon: '⬆️', bg: 'bg-[#E6F4EE]', judul: 'Top-Up Transfer Bank', sub: '24 Des 2026 · BCA Virtual Account', amount: 200000, type: 'in', date: '2026-12-24' },
    { id: 'trx-2', icon: '💳', bg: 'bg-[#FAEAEA]', judul: 'Bayar Iuran Wajib Okt', sub: '22 Des 2026 · QRIS', amount: -10000, type: 'out', date: '2026-12-22' },
    { id: 'trx-3', icon: '❤️', bg: 'bg-[#FAEAEA]', judul: 'Donasi Jenguk Pak Hasan', sub: '18 Des 2026 · Dana Sosial', amount: -20000, type: 'out', date: '2026-12-18' },
    { id: 'trx-4', icon: '🎲', bg: 'bg-[#FEF3DC]', judul: 'Setoran Arisan Desember', sub: '12 Des 2026 · Pot Arisan', amount: -50000, type: 'out', date: '2026-12-12' },
  ],

  // --- KAS TRANSAKSI (PEMBUKUAN RESMI TARUNESHA) ---
  kasTransaksi: INITIAL_KAS_TRANSAKSI,

  // --- ARISAN ---
  arisan: INITIAL_ARISAN,

  // --- KEGIATAN & SOSIAL ---
  kegiatanList: [
    { id: 'kg-1', nama: 'Semarak Tahun Baru 2027', target: 1000000, terkumpul: 640000, emoji: '🎆', rab: 1000000, realisasi: 250000, panitia: 'Remaja Tarunesha' },
    { id: 'kg-2', nama: 'Bakti Sosial Akhir Tahun RT 05', target: 500000, terkumpul: 380000, emoji: '🤝', rab: 500000, realisasi: 180000, panitia: 'Seksi Sosial RT 05' },
  ],

  sosialList: [
    { id: 'ds-1', nama: 'Penjengukan Pak Hasan (Sakit)', target: 200000, terkumpul: 145000, emoji: '🏥', alasan: 'Dirawat di RS karena tipes', penerima: 'Keluarga Pak Hasan' },
  ],

  // --- PINJAMAN ---
  pinjamanList: INITIAL_PINJAMAN_LIST,
  pengajuanPinjamanPending: INITIAL_PENGAJUAN_PENDING,
  riwayatPengajuanPinjaman: INITIAL_RIWAYAT_PENGAJUAN,

  verifikasiPembayaranPending: [
    { id: 'vp-1', nama: 'Ahmad Fauzi', jenis: 'Iuran Wajib Des', jumlah: 10000, waktu: '25 Des 09:15', via: 'QRIS' },
    { id: 'vp-2', nama: 'Roni Wijaya', jenis: 'Iuran Wajib Nov', jumlah: 10000, waktu: '24 Des 14:30', via: 'Transfer VA' },
    { id: 'vp-3', nama: 'Hasan Basri', jenis: 'Iuran Sukarela Sosial', jumlah: 50000, waktu: '23 Des 16:45', via: 'QRIS' },
  ],

  kasKeluarPending: [
    { id: 'kkp-1', keperluan: 'Perlengkapan Kebersihan Pos Ronda', nominal: 85000, diajukanOleh: 'Siti Rahayu, S.E.', nota: 'Nota-PosRonda.jpg', tgl: '24 Des 2026' },
  ],

  // --- ANGGOTA LIST ---
  anggotaList: INITIAL_ANGGOTA,
  anggota: INITIAL_ANGGOTA,

  // --- NOTIFIKASI ---
  notifikasi: [
    { id: 'n1', judul: 'Pengingat Tagihan Iuran', pesan: 'Iuran wajib Desember sebesar Rp 10.000 jatuh tempo pada 28 Des 2026.', tgl: '25 Des 2026, 08:00', dibaca: false, link: '/kas' },
    { id: 'n2', judul: 'Undangan Rapat Tarunesha', pesan: 'Rapat tutup tahun akan diadakan pada Minggu, 27 Des 2026 di Balai RW 05 pukul 19:00.', tgl: '24 Des 2026, 14:00', dibaca: false, link: '/' },
    { id: 'n3', judul: 'Hasil Arisan November', pesan: 'Selamat kepada Dewi Lestari yang memenangkan arisan periode November 2026 sebesar Rp 400.000.', tgl: '1 Des 2026, 20:00', dibaca: true, link: '/layanan/arisan' },
    { id: 'n4', judul: 'Verifikasi Pembayaran Berhasil', pesan: 'Pembayaran iuran Oktober Anda telah diverifikasi oleh Bendahara.', tgl: '18 Okt 2026, 10:15', dibaca: true, link: '/kas' },
  ],
}

export const useBankStore = create(
  persist(
    (set, get) => ({
      ...INITIAL_DATA_STATE,

      // --- PENGATURAN & TAMPILAN ---
      theme: 'light',
      language: 'id',
      pengingatIuranAktif: true,
      notifikasiKegiatanAktif: true,

      setTheme: (theme) => set({ theme: theme === 'dark' ? 'dark' : 'light' }),
      toggleTheme: () => set((state) => ({
        theme: state.theme === 'dark' ? 'light' : 'dark',
      })),
      setLanguage: (language) => {
        const nextLang = language === 'en' ? 'en' : 'id'
        if (typeof document !== 'undefined') document.documentElement.lang = nextLang
        set({ language: nextLang })
      },
      toggleLanguage: () => set((state) => {
        const nextLang = state.language === 'en' ? 'id' : 'en'
        if (typeof document !== 'undefined') document.documentElement.lang = nextLang
        return { language: nextLang }
      }),
      togglePengingatIuran: () => set((state) => ({
        pengingatIuranAktif: !state.pengingatIuranAktif,
      })),
      toggleNotifikasiKegiatan: () => set((state) => ({
        notifikasiKegiatanAktif: !state.notifikasiKegiatanAktif,
      })),

      loginUserByPin: (enteredPin) => {
        const state = get()
        const pinsMap = state.userPins || INITIAL_USER_PINS

        // Cek PIN aktual tiap peran (memprioritaskan PIN yang sudah diubah user)
        const presetUsers = Object.values(PRESET_USERS)
        const matched = presetUsers.find((u) => {
          const activePin = pinsMap[u.id] ?? u.pin
          return activePin === enteredPin
        })

        if (matched) {
          const activePin = pinsMap[matched.id] ?? matched.pin
          const hydratedUser = {
            ...matched,
            ...(state.currentUser?.id === matched.id
              ? {
                  nama: state.currentUser.nama,
                  telepon: state.currentUser.telepon,
                  fingerprintAktif: state.currentUser.fingerprintAktif,
                }
              : {}),
            pin: activePin,
          }
          set({ currentUser: hydratedUser })
          return { success: true, user: hydratedUser }
        }

        // Cek jika ada akun kustom non-preset yang sedang aktif
        if (
          state.currentUser &&
          !presetUsers.some(u => u.id === state.currentUser.id) &&
          (pinsMap[state.currentUser.id] ?? state.currentUser.pin) === enteredPin
        ) {
          return { success: true, user: state.currentUser }
        }

        // Kompatibilitas PIN demo 123456 hanya jika PIN Anggota belum diubah dari bawaan
        const anggotaPin = pinsMap[PRESET_USERS.anggota.id] ?? PRESET_USERS.anggota.pin
        if (enteredPin === '123456' && anggotaPin === PRESET_USERS.anggota.pin) {
          const user = { ...PRESET_USERS.anggota, pin: anggotaPin }
          set({ currentUser: user })
          return { success: true, user }
        }

        return { success: false, message: 'PIN salah! Silakan coba lagi.' }
      },

      loginAsPreset: (roleKey) => {
        const state = get()
        const user = PRESET_USERS[roleKey]
        if (user) {
          const activePin = state.userPins?.[user.id] ?? user.pin
          const hydratedUser = { ...user, pin: activePin }
          set({ currentUser: hydratedUser })
          return hydratedUser
        }
        return null
      },

      setPeran: (peran) => set((state) => ({
        currentUser: { ...state.currentUser, peran },
      })),

      updateProfil: (data) => set((state) => ({
        currentUser: { ...state.currentUser, ...data },
      })),

      setPin: (newPin) => {
        const state = get()
        const pinsMap = { ...INITIAL_USER_PINS, ...(state.userPins || {}) }
        const currentId = state.currentUser?.id || 'u1'

        // Cegah PIN bentrok dengan akun peran lain
        const conflict = Object.entries(pinsMap).some(
          ([uid, pinVal]) => uid !== currentId && pinVal === newPin,
        )
        if (conflict) {
          return { success: false, message: 'PIN ini sudah digunakan akun lain. Pilih kombinasi 6 digit berbeda.' }
        }

        const updatedPins = {
          ...pinsMap,
          [currentId]: newPin,
        }

        set({
          userPins: updatedPins,
          currentUser: { ...state.currentUser, pin: newPin },
        })
        return { success: true }
      },

      toggleFingerprint: () => set((state) => ({
        currentUser: { ...state.currentUser, fingerprintAktif: !state.currentUser.fingerprintAktif },
      })),

      // --- AI ASSISTANT MODAL STATE ---
      isAiModalOpen: false,
      openAiModal: () => set({ isAiModalOpen: true }),
      closeAiModal: () => set({ isAiModalOpen: false }),

      // --- ACTIONS ---

      // TOP-UP DOMPET
      topupDompet: (nominal, metode = 'Transfer Bank') => {
        const state = get()
        const nom = Number(nominal)
        const newSaldo = state.dompetSaldo + nom
        const now = new Date()
        const timestamp = now.getTime()
        const jamWib = now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).replace('.', ':')
        const waktuLabel = `${getTodayShortLabel()}, ${jamWib} WIB`
        const y = now.getFullYear()
        const m = String(now.getMonth() + 1).padStart(2, '0')
        const day = String(now.getDate()).padStart(2, '0')
        const refNo = `TOP-${y}${m}${day}-${String(timestamp).slice(-4)}`

        const newTrx = {
          id: `trx-${timestamp}`,
          icon: '⬆️',
          bg: 'bg-[#E6F4EE]',
          judul: `Top-Up via ${metode}`,
          sub: `${waktuLabel} · Berhasil`,
          amount: nom,
          type: 'in',
          date: now.toISOString().split('T')[0],
        }
        const notif = {
          id: `n-${timestamp}`,
          judul: 'Top-Up Berhasil',
          pesan: `Saldo dompet Anda bertambah Rp ${nom.toLocaleString('id-ID')} via ${metode} pada ${waktuLabel}.`,
          tgl: waktuLabel,
          dibaca: false,
          link: '/dompet',
        }
        set({
          dompetSaldo: newSaldo,
          transaksi: [newTrx, ...state.transaksi],
          notifikasi: [notif, ...state.notifikasi],
        })
        return { refNo, timestamp, saldoAkhir: newSaldo, nominal: nom, metode }
      },

      // BAYAR VIA SCAN QRIS (memotong saldo dompet & mencatat transaksi)
      bayarScanQRIS: (nominal, merchant = 'KAS TARUNESHA RT 05') => {
        const state = get()
        const nom = Number(nominal)
        if (!Number.isFinite(nom) || nom <= 0) {
          return { success: false, message: 'Nominal pembayaran tidak valid.' }
        }
        if (state.dompetSaldo < nom) {
          return { success: false, message: 'Saldo dompet tidak mencukupi untuk transaksi ini.' }
        }

        const isKasTarunesha = String(merchant).toUpperCase().includes('TARUNESHA')
        const tglShort = getTodayShortLabel()
        const waktuWib = getTodayDateTimeWib()

        const newTrx = {
          id: `trx-${Date.now()}`,
          icon: '💳',
          bg: 'bg-[#FAEAEA]',
          judul: `Bayar QRIS: ${merchant}`,
          sub: `${waktuWib} · Scan QRIS`,
          amount: -nom,
          type: 'out',
          date: new Date().toISOString().split('T')[0],
        }

        const nextKasTransaksi = isKasTarunesha
          ? [
              {
                id: `kt-${Date.now()}`,
                bulan: CURRENT_BULAN_LABEL,
                tgl: tglShort,
                jenis: 'masuk',
                judul: `Pembayaran QRIS (${state.currentUser.nama})`,
                kategori: 'QRIS',
                nominal: nom,
                oleh: state.currentUser.nama,
              },
              ...state.kasTransaksi,
            ]
          : state.kasTransaksi

        const notif = {
          id: `n-${Date.now()}`,
          judul: 'Pembayaran QRIS Berhasil',
          pesan: `Pembayaran ke ${merchant} sebesar Rp ${nom.toLocaleString('id-ID')} telah memotong saldo dompet.`,
          tgl: 'Baru saja',
          dibaca: false,
          link: '/dompet',
        }

        set({
          dompetSaldo: state.dompetSaldo - nom,
          kasSaldo: isKasTarunesha ? state.kasSaldo + nom : state.kasSaldo,
          kasBulanIniMasuk: isKasTarunesha ? state.kasBulanIniMasuk + nom : state.kasBulanIniMasuk,
          transaksi: [newTrx, ...state.transaksi],
          kasTransaksi: nextKasTransaksi,
          notifikasi: [notif, ...state.notifikasi],
        })

        return { success: true }
      },

      // BAYAR IURAN WAJIB (via dompet atau QRIS)
      bayarIuranWajib: (tagihanId, sumber = 'dompet') => {
        const state = get()
        const target = state.tagihanIuran.find(t => t.id === tagihanId)
        if (!target || target.status === 'lunas') return false

        const nominal = target.nominal

        let newDompetSaldo = state.dompetSaldo
        if (sumber === 'dompet') {
          if (newDompetSaldo < nominal) return false
          newDompetSaldo -= nominal
        }

        const updatedTagihan = state.tagihanIuran.map(t =>
          t.id === tagihanId ? { ...t, status: 'lunas', telat: false } : t,
        )

        const tglShort = getTodayShortLabel()
        const waktuWib = getTodayDateTimeWib()
        const newKasSaldo = state.kasSaldo + nominal
        const newKasMasuk = state.kasBulanIniMasuk + nominal

        const newTrx = {
          id: `trx-${Date.now()}`,
          icon: '💳',
          bg: 'bg-[#FAEAEA]',
          judul: `Bayar ${target.judul}`,
          sub: `${waktuWib} · ${sumber === 'dompet' ? 'Dompet' : 'QRIS'}`,
          amount: -nominal,
          type: 'out',
          date: new Date().toISOString().split('T')[0],
        }

        const newKasTrx = {
          id: `kt-${Date.now()}`,
          bulan: CURRENT_BULAN_LABEL,
          tgl: tglShort,
          jenis: 'masuk',
          judul: `${target.judul} (${state.currentUser.nama})`,
          kategori: 'Iuran Wajib',
          nominal,
          oleh: state.currentUser.nama,
        }

        const notif = {
          id: `n-${Date.now()}`,
          judul: 'Iuran Berhasil Dibayar',
          pesan: `${target.judul} sebesar Rp ${nominal.toLocaleString('id-ID')} berhasil lunas!`,
          tgl: 'Baru saja',
          dibaca: false,
          link: '/kas',
        }

        set({
          dompetSaldo: newDompetSaldo,
          kasSaldo: newKasSaldo,
          kasBulanIniMasuk: newKasMasuk,
          tagihanIuran: updatedTagihan,
          transaksi: [newTrx, ...state.transaksi],
          kasTransaksi: [newKasTrx, ...state.kasTransaksi],
          notifikasi: [notif, ...state.notifikasi],
        })

        return true
      },

      // BAYAR IURAN SUKARELA
      bayarIuranSukarela: (nominal, tujuan = 'Kas Umum', catatan = '') => {
        const state = get()
        const nom = Number(nominal)
        if (nom <= 0) return

        const newKasSaldo = state.kasSaldo + nom
        const newKasMasuk = state.kasBulanIniMasuk + nom

        const newKasTrx = {
          id: `kt-${Date.now()}`,
          bulan: CURRENT_BULAN_LABEL,
          tgl: getTodayShortLabel(),
          jenis: 'masuk',
          judul: `Iuran Sukarela: ${tujuan}${catatan ? ' (' + catatan + ')' : ''}`,
          kategori: 'Iuran Sukarela',
          nominal: nom,
          oleh: state.currentUser.nama,
        }

        set({
          kasSaldo: newKasSaldo,
          kasBulanIniMasuk: newKasMasuk,
          kasTransaksi: [newKasTrx, ...state.kasTransaksi],
        })
      },

      // KETUA: TAMBAH KEGIATAN WARGA
      tambahKegiatan: (data) => {
        const state = get()
        if (state.currentUser?.peran !== 'Ketua') {
          return { success: false, message: 'Hanya Ketua yang dapat menambah kegiatan warga.' }
        }

        const nama = (data?.nama || '').trim()
        const panitia = (data?.panitia || '').trim() || 'Pengurus RT 05'
        const target = Number(data?.target)

        if (!nama || !Number.isFinite(target) || target <= 0) {
          return { success: false, message: 'Nama kegiatan dan target RAB harus diisi dengan benar.' }
        }

        const kegiatanBaru = {
          id: `kg-${Date.now()}`,
          nama,
          target,
          terkumpul: 0,
          rab: target,
          realisasi: 0,
          panitia,
        }

        const notifBaru = {
          id: `n-${Date.now()}`,
          judul: 'Kegiatan Warga Baru',
          pesan: `Ketua menambahkan kegiatan "${nama}" dengan target RAB Rp ${target.toLocaleString('id-ID')}.`,
          tgl: 'Baru saja',
          dibaca: false,
          link: '/layanan/kegiatan',
        }

        set({
          kegiatanList: [kegiatanBaru, ...state.kegiatanList],
          notifikasi: [notifBaru, ...state.notifikasi],
        })
        return { success: true, kegiatan: kegiatanBaru }
      },

      // IKUT PATUNGAN KEGIATAN
      ikutPatunganKegiatan: (kegiatanId, nominal, sumber = 'dompet') => {
        const state = get()
        const nom = Number(nominal)
        if (nom <= 0) return false

        let newDompetSaldo = state.dompetSaldo
        if (sumber === 'dompet') {
          if (newDompetSaldo < nom) return false
          newDompetSaldo -= nom
        }

        const updatedKegiatan = state.kegiatanList.map(k =>
          k.id === kegiatanId ? { ...k, terkumpul: k.terkumpul + nom } : k,
        )

        const targetKegiatan = state.kegiatanList.find(k => k.id === kegiatanId)
        const tglShort = getTodayShortLabel()
        const waktuWib = getTodayDateTimeWib()

        const newTrx = {
          id: `trx-${Date.now()}`,
          icon: '🎉',
          bg: 'bg-[#E6F4EE]',
          judul: `Patungan ${targetKegiatan ? targetKegiatan.nama : 'Kegiatan'}`,
          sub: `${waktuWib} · Berhasil`,
          amount: -nom,
          type: 'out',
          date: new Date().toISOString().split('T')[0],
        }

        const newKasTrx = {
          id: `kt-${Date.now()}`,
          bulan: CURRENT_BULAN_LABEL,
          tgl: tglShort,
          jenis: 'masuk',
          judul: `Patungan ${targetKegiatan?.nama} oleh ${state.currentUser.nama}`,
          kategori: 'Kegiatan',
          nominal: nom,
          oleh: state.currentUser.nama,
        }

        set({
          dompetSaldo: newDompetSaldo,
          kasSaldo: state.kasSaldo + nom,
          kasBulanIniMasuk: state.kasBulanIniMasuk + nom,
          kegiatanList: updatedKegiatan,
          transaksi: [newTrx, ...state.transaksi],
          kasTransaksi: [newKasTrx, ...state.kasTransaksi],
        })
        return true
      },

      // DONASI DANA SOSIAL
      donasiSosial: (sosialId, nominal, sumber = 'dompet') => {
        const state = get()
        const nom = Number(nominal)
        if (nom <= 0) return false

        let newDompetSaldo = state.dompetSaldo
        if (sumber === 'dompet') {
          if (newDompetSaldo < nom) return false
          newDompetSaldo -= nom
        }

        const updatedSosial = state.sosialList.map(s =>
          s.id === sosialId ? { ...s, terkumpul: s.terkumpul + nom } : s,
        )

        const targetSosial = state.sosialList.find(s => s.id === sosialId)
        const tglShort = getTodayShortLabel()
        const waktuWib = getTodayDateTimeWib()

        const newTrx = {
          id: `trx-${Date.now()}`,
          icon: '❤️',
          bg: 'bg-[#FAEAEA]',
          judul: `Donasi: ${targetSosial ? targetSosial.nama : 'Dana Sosial'}`,
          sub: `${waktuWib} · Berhasil`,
          amount: -nom,
          type: 'out',
          date: new Date().toISOString().split('T')[0],
        }

        const newKasTrx = {
          id: `kt-${Date.now()}`,
          bulan: CURRENT_BULAN_LABEL,
          tgl: tglShort,
          jenis: 'masuk',
          judul: `Donasi ${targetSosial?.nama || 'Dana Sosial'} oleh ${state.currentUser.nama}`,
          kategori: 'Dana Sosial',
          nominal: nom,
          oleh: state.currentUser.nama,
        }

        set({
          dompetSaldo: newDompetSaldo,
          kasSaldo: state.kasSaldo + nom,
          kasBulanIniMasuk: state.kasBulanIniMasuk + nom,
          sosialList: updatedSosial,
          transaksi: [newTrx, ...state.transaksi],
          kasTransaksi: [newKasTrx, ...state.kasTransaksi],
        })
        return true
      },

      // BAYAR CICILAN PINJAMAN
      bayarCicilanPinjaman: (pinjamanId, nominal) => {
        const state = get()
        const targetPinjaman = state.pinjamanList.find(p => p.id === pinjamanId)
        if (!targetPinjaman || targetPinjaman.sisaPokok <= 0) return false

        const nom = Math.min(Number(nominal), targetPinjaman.sisaPokok)
        if (state.dompetSaldo < nom || nom <= 0) return false

        const updatedPinjaman = state.pinjamanList.map((p) => {
          if (p.id === pinjamanId) {
            const newTerbayar = p.terbayar + nom
            const newSisa = Math.max(0, p.sisaPokok - nom)
            const nextCicilan = p.cicilanKe + 1
            return {
              ...p,
              terbayar: newTerbayar,
              sisaPokok: newSisa,
              cicilanKe: Math.min(nextCicilan, p.totalCicilan),
              status: newSisa === 0 ? 'Lunas' : 'Aktif',
            }
          }
          return p
        })

        const tglShort = getTodayShortLabel()
        const waktuWib = getTodayDateTimeWib()
        const newTrx = {
          id: `trx-${Date.now()}`,
          icon: '🏦',
          bg: 'bg-[#E8EEF9]',
          judul: `Bayar Cicilan ${targetPinjaman.judul}`,
          sub: `${waktuWib} · Potong Dompet`,
          amount: -nom,
          type: 'out',
          date: new Date().toISOString().split('T')[0],
        }

        const newKasTrx = {
          id: `kt-${Date.now()}`,
          bulan: CURRENT_BULAN_LABEL,
          tgl: tglShort,
          jenis: 'masuk',
          judul: `Cicilan ${targetPinjaman.judul} (${state.currentUser.nama})`,
          kategori: 'Pembiayaan',
          nominal: nom,
          oleh: state.currentUser.nama,
        }

        set({
          dompetSaldo: state.dompetSaldo - nom,
          kasSaldo: state.kasSaldo + nom,
          kasBulanIniMasuk: state.kasBulanIniMasuk + nom,
          pinjamanList: updatedPinjaman,
          transaksi: [newTrx, ...state.transaksi],
          kasTransaksi: [newKasTrx, ...state.kasTransaksi],
        })
        return true
      },

      // AJUKAN PINJAMAN BARU (bunga konsisten 1.5%/bulan & masuk riwayat status anggota)
      ajukanPinjaman: (data) => set((state) => {
        const tenorBulan = parseInt(data.tenor ?? data.tenorBulan, 10) || 6
        const sim = hitungSimulasiPinjaman(data.nominal, tenorBulan)
        const tglShort = getTodayShortLabel()

        const newItem = {
          id: `pp-${Date.now()}`,
          userId: state.currentUser.id,
          nama: state.currentUser.nama,
          jenis: data.jenis || 'Pertanian',
          judul: data.judul || `Modal Usaha ${data.jenis || 'Pertanian'}`,
          nominal: sim.pokok,
          tenor: `${sim.tenor} bln`,
          tenorBulan: sim.tenor,
          bungaPersen: sim.bungaPersenPerBulan,
          cicilanPerBulan: sim.cicilanPerBulan,
          totalBayar: sim.totalBayar,
          tujuan: (data.tujuan || 'Modal Kerja').trim(),
          status: 'pending',
          tgl: tglShort,
          fotoLahan: data.fotoLahan || 'lampiran_lahan.jpg',
          penjamin: data.penjamin || 'Belum diisi',
        }

        const notif = {
          id: `n-${Date.now()}`,
          judul: 'Pengajuan Pinjaman Terkirim',
          pesan: `Pengajuan pinjaman Rp ${sim.pokok.toLocaleString('id-ID')} (${sim.tenor} bln) sedang menunggu persetujuan Ketua RT 05.`,
          tgl: 'Baru saja',
          dibaca: false,
          link: '/layanan',
        }

        return {
          pengajuanPinjamanPending: [newItem, ...state.pengajuanPinjamanPending],
          riwayatPengajuanPinjaman: [newItem, ...(state.riwayatPengajuanPinjaman || [])],
          notifikasi: [notif, ...state.notifikasi],
        }
      }),

      // BAYAR SETORAN ARISAN
      bayarArisan: (pesertaNama) => {
        const state = get()
        if (state.arisan.sudahDiundiPeriodeIni) {
          return { success: false, message: 'Undian periode ini sudah selesai. Mulai periode berikutnya terlebih dahulu.' }
        }

        const targetPeserta = state.arisan.peserta.find(p => p.nama === pesertaNama)
        if (!targetPeserta || targetPeserta.lunas) {
          return { success: false, message: 'Setoran peserta ini sudah tercatat lunas.' }
        }

        const potTambah = state.arisan.nominalSetoran
        const isMe = pesertaNama === state.currentUser.nama
        let newDompet = state.dompetSaldo
        let newTrx = state.transaksi

        if (isMe) {
          if (newDompet < potTambah) {
            return { success: false, message: 'Saldo dompet tidak cukup untuk setor arisan.' }
          }
          newDompet -= potTambah
          newTrx = [
            {
              id: `trx-${Date.now()}`,
              icon: '🎲',
              bg: 'bg-[#FEF3DC]',
              judul: `Setoran ${state.arisan.judul}`,
              sub: `${state.arisan.periode} · Arisan Digital`,
              amount: -potTambah,
              type: 'out',
              date: new Date().toISOString().split('T')[0],
            },
            ...state.transaksi,
          ]
        }

        const updatedPeserta = state.arisan.peserta.map(p =>
          p.nama === pesertaNama ? { ...p, lunas: true } : p,
        )
        const totalLunas = updatedPeserta.filter(p => p.lunas).length

        set({
          dompetSaldo: newDompet,
          transaksi: newTrx,
          arisan: {
            ...state.arisan,
            pot: totalLunas * potTambah,
            peserta: updatedPeserta,
          },
        })

        return { success: true }
      },

      // KOCOK UNDIAN ARISAN & SIMPAN PEMENANG (1x per periode, tidak bisa menang lagi, pot direset)
      simpanPemenangArisan: (pemenangNama, jumlah) => {
        const state = get()
        if (state.arisan.sudahDiundiPeriodeIni) {
          return { success: false, message: 'Undian untuk periode ini sudah dilaksanakan.' }
        }

        const kandidat = state.arisan.peserta.find(p => p.nama === pemenangNama)
        if (!kandidat || kandidat.sudahMenang) {
          return { success: false, message: 'Peserta ini sudah pernah memenangkan arisan pada siklus berjalan.' }
        }

        const potMenang = jumlah ?? state.arisan.pot
        if (potMenang <= 0) {
          return { success: false, message: 'Belum ada dana pot yang terkumpul untuk diundi.' }
        }

        const newWinner = {
          nama: pemenangNama,
          bulan: state.arisan.periode,
          jumlah: potMenang,
        }

        const updatedPeserta = state.arisan.peserta.map(p =>
          p.nama === pemenangNama ? { ...p, sudahMenang: true } : p,
        )

        const notif = {
          id: `n-${Date.now()}`,
          judul: 'Pemenang Arisan Terpilih!',
          pesan: `Selamat kepada ${pemenangNama} yang memenangkan pot arisan periode ${state.arisan.periode} sebesar Rp ${potMenang.toLocaleString('id-ID')}.`,
          tgl: 'Baru saja',
          dibaca: false,
          link: '/layanan/arisan',
        }

        set({
          arisan: {
            ...state.arisan,
            pot: 0,
            sudahDiundiPeriodeIni: true,
            pemenangPeriodeIni: pemenangNama,
            peserta: updatedPeserta,
            riwayatPemenang: [newWinner, ...state.arisan.riwayatPemenang],
          },
          notifikasi: [notif, ...state.notifikasi],
        })

        return { success: true, winner: newWinner }
      },

      // MULAI PERIODE ARISAN BERIKUTNYA
      mulaiPeriodeArisanBaru: () => set((state) => {
        const semuaSudahMenang = state.arisan.peserta.every(p => p.sudahMenang)
        const nextPeriode = getNextPeriodeLabel(state.arisan.periode)
        const resetPeserta = state.arisan.peserta.map(p => ({
          ...p,
          lunas: false,
          sudahMenang: semuaSudahMenang ? false : p.sudahMenang,
        }))

        return {
          arisan: {
            ...state.arisan,
            periode: nextPeriode,
            pot: 0,
            sudahDiundiPeriodeIni: false,
            pemenangPeriodeIni: null,
            peserta: resetPeserta,
          },
        }
      }),

      // PENGURUS: VERIFIKASI PEMBAYARAN (Khusus Bendahara & Ketua)
      verifikasiPembayaranAction: (id, setujui = true) => {
        const state = get()
        if (!['Bendahara', 'Ketua'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Hanya Bendahara atau Ketua yang dapat memverifikasi setoran.' }
        }

        const item = state.verifikasiPembayaranPending.find(v => v.id === id)
        const filtered = state.verifikasiPembayaranPending.filter(v => v.id !== id)
        if (!item || !setujui) {
          set({ verifikasiPembayaranPending: filtered })
          return { success: true }
        }

        const isIuranWajib = String(item.jenis || '').toLowerCase().includes('iuran wajib')
        const updatedAnggota = isIuranWajib
          ? state.anggotaList.map(a =>
              a.nama === item.nama ? { ...a, statusIuran: 'lunas' } : a,
            )
          : state.anggotaList

        set({
          verifikasiPembayaranPending: filtered,
          kasSaldo: state.kasSaldo + item.jumlah,
          kasBulanIniMasuk: state.kasBulanIniMasuk + item.jumlah,
          anggotaList: updatedAnggota,
          anggota: updatedAnggota,
          kasTransaksi: [
            {
              id: `kt-${Date.now()}`,
              bulan: CURRENT_BULAN_LABEL,
              tgl: getTodayShortLabel(),
              jenis: 'masuk',
              judul: `Verifikasi Lunas: ${item.jenis} (${item.nama})`,
              kategori: isIuranWajib ? 'Iuran Wajib' : 'Iuran Sukarela',
              nominal: item.jumlah,
              oleh: item.nama,
            },
            ...state.kasTransaksi,
          ],
        })
        return { success: true }
      },

      // PENGURUS: PERSETUJUAN PINJAMAN (Khusus Ketua -> bunga konsisten 1.5%/bulan)
      persetujuanPinjamanAction: (id, disetujui = true) => {
        const state = get()
        if (state.currentUser?.peran !== 'Ketua') {
          return { success: false, message: 'Hanya Ketua RT 05 yang berwenang menyetujui atau menolak pinjaman.' }
        }

        const item = state.pengajuanPinjamanPending.find(p => p.id === id)
        const filtered = state.pengajuanPinjamanPending.filter(p => p.id !== id)
        if (!item) {
          set({ pengajuanPinjamanPending: filtered })
          return { success: false, message: 'Data pengajuan tidak ditemukan.' }
        }

        const tglKeputusan = getTodayShortLabel()
        const statusBaru = disetujui ? 'disetujui' : 'ditolak'

        const existingRiwayat = state.riwayatPengajuanPinjaman || []
        const hasInRiwayat = existingRiwayat.some(r => r.id === id)
        const updatedRiwayat = hasInRiwayat
          ? existingRiwayat.map(r =>
              r.id === id
                ? { ...r, status: statusBaru, tglKeputusan, diprosesOleh: state.currentUser.nama }
                : r,
            )
          : [
              { ...item, status: statusBaru, tglKeputusan, diprosesOleh: state.currentUser.nama },
              ...existingRiwayat,
            ]

        if (!disetujui) {
          const notifTolak = {
            id: `n-${Date.now()}`,
            judul: 'Pengajuan Pinjaman Ditolak',
            pesan: `Pengajuan ${item.jenis} atas nama ${item.nama} sebesar Rp ${item.nominal.toLocaleString('id-ID')} belum dapat disetujui.`,
            tgl: 'Baru saja',
            dibaca: false,
            link: '/layanan',
          }
          set({
            pengajuanPinjamanPending: filtered,
            riwayatPengajuanPinjaman: updatedRiwayat,
            notifikasi: [notifTolak, ...state.notifikasi],
          })
          return { success: true }
        }

        const tenorBulan = item.tenorBulan || parseInt(item.tenor, 10) || 6
        const sim = hitungSimulasiPinjaman(item.nominal, tenorBulan)

        const pinjamanBaru = {
          id: `pj-${Date.now()}`,
          userId: item.userId || null,
          pemilikNama: item.nama,
          jenis: item.jenis,
          emoji: item.jenis.includes('Tani') || item.jenis.includes('Pertanian')
            ? '🌾'
            : item.jenis.includes('Ikan') || item.jenis.includes('Perikanan')
              ? '🐟'
              : '💼',
          judul: `${item.jenis} - ${item.tujuan}`,
          nominal: sim.pokok,
          tenorBulan: sim.tenor,
          bungaPersen: sim.bungaPersenPerBulan,
          totalBayar: sim.totalBayar,
          cicilanPerBulan: sim.cicilanPerBulan,
          terbayar: 0,
          sisaPokok: sim.totalBayar,
          cicilanKe: 1,
          totalCicilan: sim.tenor,
          status: 'Aktif',
          tglPencairan: tglKeputusan,
          jatuhTempoBerikut: '28 Jan 2027',
        }

        const isCurrentUser = item.userId
          ? item.userId === state.currentUser.id
          : item.nama === state.currentUser.nama

        const notifSetuju = {
          id: `n-${Date.now()}`,
          judul: 'Pengajuan Pinjaman Disetujui',
          pesan: `Pinjaman ${item.jenis} Rp ${sim.pokok.toLocaleString('id-ID')} (${sim.tenor} bln, cicilan Rp ${sim.cicilanPerBulan.toLocaleString('id-ID')}/bln) atas nama ${item.nama} telah dicairkan.`,
          tgl: 'Baru saja',
          dibaca: false,
          link: '/layanan',
        }

        set({
          pengajuanPinjamanPending: filtered,
          riwayatPengajuanPinjaman: updatedRiwayat,
          kasSaldo: Math.max(0, state.kasSaldo - sim.pokok),
          kasBulanIniKeluar: state.kasBulanIniKeluar + sim.pokok,
          dompetSaldo: isCurrentUser ? state.dompetSaldo + sim.pokok : state.dompetSaldo,
          pinjamanList: [pinjamanBaru, ...state.pinjamanList],
          kasTransaksi: [
            {
              id: `kt-${Date.now()}`,
              bulan: CURRENT_BULAN_LABEL,
              tgl: tglKeputusan,
              jenis: 'keluar',
              judul: `Pencairan ${item.jenis} ke ${item.nama}`,
              kategori: 'Pembiayaan',
              nominal: sim.pokok,
              oleh: state.currentUser.nama,
              disetujui: true,
            },
            ...state.kasTransaksi,
          ],
          notifikasi: [notifSetuju, ...state.notifikasi],
        })
        return { success: true }
      },

      // Aliases untuk aksi pengurus
      verifikasiPembayaran: (id, setujui = true) => get().verifikasiPembayaranAction(id, setujui),
      setujuiPengajuanPinjaman: (id) => get().persetujuanPinjamanAction(id, true),
      tolakPengajuanPinjaman: (id) => get().persetujuanPinjamanAction(id, false),

      // PENGURUS: INPUT KAS KELUAR (Khusus Bendahara & Ketua)
      inputKasKeluar: (data) => {
        const state = get()
        if (!['Bendahara', 'Ketua'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Hanya Bendahara atau Ketua yang dapat mencatat kas keluar.' }
        }

        const nom = Number(data.nominal)
        if (!Number.isFinite(nom) || nom <= 0) {
          return { success: false, message: 'Nominal pengeluaran tidak valid.' }
        }

        const tglShort = getTodayShortLabel()
        const itemBaru = {
          id: `kt-${Date.now()}`,
          bulan: CURRENT_BULAN_LABEL,
          tgl: tglShort,
          jenis: 'keluar',
          judul: data.keperluan,
          kategori: data.kategori || 'Operasional',
          nominal: nom,
          oleh: state.currentUser.nama,
          nota: data.nota || 'Nota-Pengeluaran.jpg',
          disetujui: true,
        }

        const pendingEntry = {
          id: `kkp-${Date.now()}`,
          keperluan: data.keperluan,
          nominal: nom,
          diajukanOleh: state.currentUser.nama,
          nota: data.nota || 'Nota-Pengeluaran.jpg',
          tgl: tglShort,
        }

        set({
          kasSaldo: Math.max(0, state.kasSaldo - nom),
          kasBulanIniKeluar: state.kasBulanIniKeluar + nom,
          kasTransaksi: [itemBaru, ...state.kasTransaksi],
          kasKeluarPending: [pendingEntry, ...state.kasKeluarPending],
        })
        return { success: true }
      },

      // PENGURUS: MODE BANTUAN TUNAI (Hanya Bendahara & Ketua; hanya tandai iuran wajib lunas jika jenis === 'Iuran Wajib')
      catatBantuanTunai: (anggotaId, nominal, jenis = 'Iuran Wajib', keterangan = '') => {
        const state = get()
        if (!['Bendahara', 'Ketua'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Hanya Bendahara atau Ketua yang dapat mencatat bantuan tunai.' }
        }

        const nom = Number(nominal)
        if (!Number.isFinite(nom) || nom <= 0) {
          return { success: false, message: 'Nominal setoran tunai tidak valid.' }
        }

        const targetAnggota = state.anggotaList.find(a => a.id === anggotaId)
        const nama = targetAnggota ? targetAnggota.nama : 'Anggota'
        const isIuranWajib = jenis === 'Iuran Wajib'
        const isArisan = jenis === 'Arisan'

        const updatedAnggota = isIuranWajib
          ? state.anggotaList.map(a =>
              a.id === anggotaId ? { ...a, statusIuran: 'lunas' } : a,
            )
          : state.anggotaList

        let updatedArisan = state.arisan
        if (isArisan && !state.arisan.sudahDiundiPeriodeIni) {
          const pesertaArisan = state.arisan.peserta.find(p => p.nama === nama)
          if (pesertaArisan && !pesertaArisan.lunas) {
            const nextPeserta = state.arisan.peserta.map(p =>
              p.nama === nama ? { ...p, lunas: true } : p,
            )
            const totalLunas = nextPeserta.filter(p => p.lunas).length
            updatedArisan = {
              ...state.arisan,
              pot: totalLunas * state.arisan.nominalSetoran,
              peserta: nextPeserta,
            }
          }
        }

        const catatanSuffix = keterangan?.trim() ? ` (${keterangan.trim()})` : ''
        const newKasTrx = {
          id: `kt-${Date.now()}`,
          bulan: CURRENT_BULAN_LABEL,
          tgl: getTodayShortLabel(),
          jenis: 'masuk',
          judul: `[Tunai] ${jenis} - ${nama}${catatanSuffix}`,
          kategori: jenis,
          nominal: nom,
          oleh: `${state.currentUser.peran} (${nama})`,
        }

        set({
          kasSaldo: state.kasSaldo + nom,
          kasBulanIniMasuk: state.kasBulanIniMasuk + nom,
          anggotaList: updatedAnggota,
          anggota: updatedAnggota,
          arisan: updatedArisan,
          kasTransaksi: [newKasTrx, ...state.kasTransaksi],
        })
        return { success: true }
      },

      // PENGURUS: KELOLA ANGGOTA (Ketua, Bendahara, Sekretaris)
      toggleAnggotaAktif: (anggotaId) => {
        const state = get()
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Akses khusus pengurus RT 05.' }
        }
        const updated = state.anggotaList.map(a =>
          a.id === anggotaId ? { ...a, aktif: !a.aktif } : a,
        )
        set({ anggotaList: updated, anggota: updated })
        return { success: true }
      },

      tambahAnggota: (anggotaBaru) => {
        const state = get()
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Akses khusus pengurus RT 05.' }
        }
        const nextItem = {
          id: `u-${Date.now()}`,
          nama: anggotaBaru.nama,
          peran: anggotaBaru.peran || 'Anggota',
          noHp: anggotaBaru.noHp,
          aktif: true,
          statusIuran: 'belum',
        }
        const updated = [...state.anggotaList, nextItem]
        set({ anggotaList: updated, anggota: updated })
        return { success: true }
      },

      // NOTIFIKASI
      markAllNotifAsRead: () => set((state) => ({
        notifikasi: state.notifikasi.map(n => ({ ...n, dibaca: true })),
      })),

      resetStateKeAwal: () => {
        localStorage.removeItem('patungan-bank-storage')
        window.location.reload()
      },
    }),
    {
      name: 'patungan-bank-storage',
      version: 2,
      migrate: (persistedState, version) => {
        if (!persistedState || version < 2) {
          return {
            ...INITIAL_DATA_STATE,
            theme: persistedState?.theme === 'dark' ? 'dark' : 'light',
            language: persistedState?.language === 'en' ? 'en' : 'id',
            pengingatIuranAktif: persistedState?.pengingatIuranAktif ?? true,
            notifikasiKegiatanAktif: persistedState?.notifikasiKegiatanAktif ?? true,
          }
        }
        return persistedState
      },
      onRehydrateStorage: () => (state) => {
        if (typeof document !== 'undefined' && state) {
          document.documentElement.dataset.theme = state.theme === 'dark' ? 'dark' : 'light'
          document.documentElement.lang = state.language === 'en' ? 'en' : 'id'
        }
      },
    },
  ),
)
