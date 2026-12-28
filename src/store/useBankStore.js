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

const SHORT_BULAN_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export function getNextPeriodeLabel(periode) {
  const parts = String(periode || CURRENT_BULAN_LABEL).trim().split(/\s+/)
  const idx = NAMA_BULAN_ID.findIndex(b => b.toLowerCase() === (parts[0] || '').toLowerCase())
  const tahun = parseInt(parts[1], 10) || 2026
  if (idx === -1) return 'Januari 2027'
  if (idx === 11) return `${NAMA_BULAN_ID[0]} ${tahun + 1}`
  return `${NAMA_BULAN_ID[idx + 1]} ${tahun}`
}

function parsePeriodeParts(periodeLabel) {
  const parts = String(periodeLabel || CURRENT_BULAN_LABEL).trim().split(/\s+/)
  const idx = NAMA_BULAN_ID.findIndex(b => b.toLowerCase() === (parts[0] || '').toLowerCase())
  const thn = parts[1] || '2026'
  const bln = idx >= 0 ? SHORT_BULAN_ID[idx] : (parts[0] || 'Des').slice(0, 3)
  return { bln, thn, idx }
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

function buildMemberTagihan(uid, overrides = {}) {
  const base = [
    { id: `${uid === 'u1' ? 't-des26' : `t-${uid}-des26`}`, periode: 'Desember 2026', bln: 'Des', thn: '2026', judul: 'Iuran Wajib Desember 2026', nominal: 10000, jatuhTempo: '31 Des 2026', status: 'lunas', telat: false },
    { id: `${uid === 'u1' ? 't-nov26' : `t-${uid}-nov26`}`, periode: 'November 2026', bln: 'Nov', thn: '2026', judul: 'Iuran Wajib November 2026', nominal: 10000, jatuhTempo: '20 Nov 2026', status: 'lunas', telat: false },
    { id: `${uid === 'u1' ? 't-okt26' : `t-${uid}-okt26`}`, periode: 'Oktober 2026', bln: 'Okt', thn: '2026', judul: 'Iuran Wajib Oktober 2026', nominal: 10000, jatuhTempo: '20 Okt 2026', status: 'lunas', telat: false },
  ]
  if (uid === 'u1') {
    base.push(
      { id: 't-sep26', periode: 'September 2026', bln: 'Sep', thn: '2026', judul: 'Iuran Wajib September 2026', nominal: 10000, jatuhTempo: '20 Sep 2026', status: 'lunas', telat: false },
      { id: 't-agu26', periode: 'Agustus 2026', bln: 'Agu', thn: '2026', judul: 'Iuran Wajib Agustus 2026', nominal: 10000, jatuhTempo: '20 Agu 2026', status: 'pending', telat: false },
      { id: 't-jul26', periode: 'Juli 2026', bln: 'Jul', thn: '2026', judul: 'Iuran Wajib Juli 2026', nominal: 10000, jatuhTempo: '20 Jul 2026', status: 'lunas', telat: false },
    )
  }
  return base.map((item) => (overrides[item.periode] ? { ...item, ...overrides[item.periode] } : item))
}

const INITIAL_ACCOUNT_DATA = {
  u1: {
    dompetSaldo: 125000,
    tagihanIuran: buildMemberTagihan('u1', {
      'Desember 2026': { status: 'belum', telat: false },
      'November 2026': { status: 'belum', telat: true },
    }),
    transaksi: [
      { id: 'trx-u1-1', icon: '⬆️', bg: 'bg-[#E6F4EE]', judul: 'Top-Up Transfer Bank', sub: '24 Des 2026 · BCA Virtual Account', amount: 200000, type: 'in', date: '2026-12-24' },
      { id: 'trx-u1-2', icon: '💳', bg: 'bg-[#FAEAEA]', judul: 'Bayar Iuran Wajib Okt', sub: '22 Des 2026 · QRIS', amount: -10000, type: 'out', date: '2026-12-22' },
      { id: 'trx-u1-3', icon: '❤️', bg: 'bg-[#FAEAEA]', judul: 'Donasi Jenguk Pak Hasan', sub: '18 Des 2026 · Dana Sosial', amount: -20000, type: 'out', date: '2026-12-18' },
      { id: 'trx-u1-4', icon: '🎲', bg: 'bg-[#FEF3DC]', judul: 'Setoran Arisan Desember', sub: '12 Des 2026 · Pot Arisan', amount: -50000, type: 'out', date: '2026-12-12' },
    ],
    notifikasi: [
      { id: 'n-u1-1', judul: 'Pengingat Tagihan Iuran', pesan: 'Iuran wajib Desember 2026 sebesar Rp 10.000 jatuh tempo pada 31 Des 2026.', tgl: '28 Des 2026, 08:00', dibaca: false, link: '/kas' },
      { id: 'n-u1-2', judul: 'Rapat Awal Tahun RT 05', pesan: 'Rapat awal tahun & evaluasi kas akan diadakan Minggu, 3 Jan 2027 pukul 19:30 di Balai RW 02.', tgl: '28 Des 2026, 09:00', dibaca: false, link: '/beranda' },
      { id: 'n-u1-3', judul: 'Hasil Arisan November', pesan: 'Selamat kepada Dewi Lestari yang memenangkan arisan periode November 2026 sebesar Rp 400.000.', tgl: '1 Des 2026, 20:00', dibaca: true, link: '/layanan/arisan' },
      { id: 'n-u1-4', judul: 'Verifikasi Pembayaran Berhasil', pesan: 'Pembayaran iuran Oktober Anda telah diverifikasi oleh Bendahara.', tgl: '18 Okt 2026, 10:15', dibaca: true, link: '/kas' },
    ],
  },
  u2: {
    dompetSaldo: 485000,
    tagihanIuran: buildMemberTagihan('u2'),
    transaksi: [
      { id: 'trx-u2-1', icon: '⬆️', bg: 'bg-[#E6F4EE]', judul: 'Top-Up Mandiri VA', sub: '21 Des 2026 · Mandiri Virtual Account', amount: 300000, type: 'in', date: '2026-12-21' },
      { id: 'trx-u2-2', icon: '💳', bg: 'bg-[#FAEAEA]', judul: 'Bayar Iuran Wajib Desember 2026', sub: '10 Des 2026 · Saldo Dompet', amount: -10000, type: 'out', date: '2026-12-10' },
      { id: 'trx-u2-3', icon: '🎲', bg: 'bg-[#FEF3DC]', judul: 'Setoran Arisan Desember', sub: '10 Des 2026 · Pot Arisan', amount: -50000, type: 'out', date: '2026-12-10' },
    ],
    notifikasi: [
      { id: 'n-u2-1', judul: 'Antrean Verifikasi Menunggu', pesan: 'Terdapat 4 setoran warga yang menunggu verifikasi Bendahara di Panel Pengurus.', tgl: '28 Des 2026, 08:30', dibaca: false, link: '/pengurus' },
      { id: 'n-u2-2', judul: 'Iuran Desember Lunas', pesan: 'Iuran wajib Desember 2026 Anda sudah tercatat lunas.', tgl: '10 Des 2026, 11:00', dibaca: true, link: '/kas' },
    ],
  },
  u3: {
    dompetSaldo: 310000,
    tagihanIuran: buildMemberTagihan('u3'),
    transaksi: [
      { id: 'trx-u3-1', icon: '⬆️', bg: 'bg-[#E6F4EE]', judul: 'Top-Up BNI VA', sub: '19 Des 2026 · BNI Virtual Account', amount: 250000, type: 'in', date: '2026-12-19' },
      { id: 'trx-u3-2', icon: '💳', bg: 'bg-[#FAEAEA]', judul: 'Bayar Iuran Wajib Desember 2026', sub: '11 Des 2026 · Saldo Dompet', amount: -10000, type: 'out', date: '2026-12-11' },
    ],
    notifikasi: [
      { id: 'n-u3-1', judul: 'Agenda Rapat Awal Tahun', pesan: 'Siapkan notulensi dan daftar hadir warga untuk rapat Minggu, 3 Jan 2027.', tgl: '28 Des 2026, 09:10', dibaca: false, link: '/pengurus' },
    ],
  },
  u4: {
    dompetSaldo: 875000,
    tagihanIuran: buildMemberTagihan('u4'),
    transaksi: [
      { id: 'trx-u4-1', icon: '⬆️', bg: 'bg-[#E6F4EE]', judul: 'Top-Up BRI VA', sub: '20 Des 2026 · BRI Virtual Account', amount: 500000, type: 'in', date: '2026-12-20' },
      { id: 'trx-u4-2', icon: '💳', bg: 'bg-[#FAEAEA]', judul: 'Bayar Iuran Wajib Desember 2026', sub: '09 Des 2026 · Saldo Dompet', amount: -10000, type: 'out', date: '2026-12-09' },
    ],
    notifikasi: [
      { id: 'n-u4-1', judul: '2 Pengajuan Pinjaman Menunggu', pesan: 'Dewi Lestari (Rp 500.000) dan Roni Wijaya (Rp 1.000.000) menunggu persetujuan Ketua RT 05.', tgl: '28 Des 2026, 08:15', dibaca: false, link: '/pengurus' },
      { id: 'n-u4-2', judul: 'Laporan Kas Desember Siap', pesan: 'Rekap kas bulan Desember 2026 siap ditinjau sebelum rapat awal tahun.', tgl: '27 Des 2026, 17:00', dibaca: true, link: '/kas/laporan' },
    ],
  },
  u5: {
    dompetSaldo: 140000,
    tagihanIuran: buildMemberTagihan('u5', {
      'Desember 2026': { status: 'pending', telat: false },
    }),
    transaksi: [],
    notifikasi: [],
  },
  u6: {
    dompetSaldo: 210000,
    tagihanIuran: buildMemberTagihan('u6'),
    transaksi: [],
    notifikasi: [],
  },
  u7: {
    dompetSaldo: 95000,
    tagihanIuran: buildMemberTagihan('u7', {
      'Desember 2026': { status: 'belum', telat: false },
      'November 2026': { status: 'pending', telat: true },
    }),
    transaksi: [],
    notifikasi: [],
  },
  u8: {
    dompetSaldo: 185000,
    tagihanIuran: buildMemberTagihan('u8'),
    transaksi: [],
    notifikasi: [],
  },
  u9: {
    dompetSaldo: 50000,
    tagihanIuran: buildMemberTagihan('u9', {
      'Desember 2026': { status: 'belum', telat: false },
      'November 2026': { status: 'belum', telat: true },
    }),
    transaksi: [],
    notifikasi: [],
  },
}

const INITIAL_KAS_TRANSAKSI = [
  // Desember 2026 (Masuk: 650.000, Keluar: 320.000)
  { id: 'kt-des-1', bulan: 'Desember 2026', tgl: '24 Des 2026', jenis: 'masuk', judul: 'Iuran Wajib Kolektif Blok A & B', kategori: 'Iuran Wajib', nominal: 350000, oleh: 'Siti Rahayu, S.E.' },
  { id: 'kt-des-2', bulan: 'Desember 2026', tgl: '22 Des 2026', jenis: 'masuk', judul: 'Setoran Kas Arisan Desember', kategori: 'Arisan', nominal: 250000, oleh: 'Peserta Arisan' },
  { id: 'kt-des-3', bulan: 'Desember 2026', tgl: '20 Des 2026', jenis: 'keluar', judul: 'Beli ATK & Konsumsi Rapat Tutup Tahun', kategori: 'Operasional', alokasi: 'Kas Umum RT 05', kegiatanId: null, nominal: 85000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-ATK-Des.jpg', disetujui: true },
  { id: 'kt-des-4', bulan: 'Desember 2026', tgl: '16 Des 2026', jenis: 'masuk', judul: 'Iuran Sukarela Persiapan Tahun Baru', kategori: 'Iuran Sukarela', nominal: 50000, oleh: 'Hendra Pratama, S.Kom.' },
  { id: 'kt-des-5', bulan: 'Desember 2026', tgl: '12 Des 2026', jenis: 'keluar', judul: 'Perlengkapan & Konsumsi Bakti Sosial RT 05', kategori: 'Kegiatan', alokasi: 'Bakti Sosial Akhir Tahun RT 05', kegiatanId: 'kg-2', nominal: 235000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Bakti-Des.jpg', disetujui: true },
  // November 2026 (Masuk: 960.000, Keluar: 400.000)
  { id: 'kt-nov-1', bulan: 'November 2026', tgl: '24 Nov 2026', jenis: 'masuk', judul: 'Iuran Wajib Warga November', kategori: 'Iuran Wajib', nominal: 460000, oleh: 'Siti Rahayu, S.E.' },
  { id: 'kt-nov-2', bulan: 'November 2026', tgl: '18 Nov 2026', jenis: 'masuk', judul: 'Setoran Arisan November (8 Peserta)', kategori: 'Arisan', nominal: 400000, oleh: 'Peserta Arisan' },
  { id: 'kt-nov-3', bulan: 'November 2026', tgl: '15 Nov 2026', jenis: 'masuk', judul: 'Sumbangan Kas Operasional', kategori: 'Iuran Sukarela', nominal: 100000, oleh: 'H. Bambang Sujatmiko' },
  { id: 'kt-nov-4', bulan: 'November 2026', tgl: '14 Nov 2026', jenis: 'keluar', judul: 'Perbaikan Lampu Jalan Gang Melati', kategori: 'Pemeliharaan', alokasi: 'Kas Umum RT 05', nominal: 260000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Lampu-Nov.jpg', disetujui: true },
  { id: 'kt-nov-5', bulan: 'November 2026', tgl: '08 Nov 2026', jenis: 'keluar', judul: 'Konsumsi Rapat Bulanan RT 05', kategori: 'Konsumsi', alokasi: 'Kas Umum RT 05', nominal: 140000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Rapat-Nov.jpg', disetujui: true },
  // Oktober 2026 (Masuk: 1.100.000, Keluar: 530.000)
  { id: 'kt-okt-1', bulan: 'Oktober 2026', tgl: '25 Okt 2026', jenis: 'masuk', judul: 'Iuran Wajib Warga Oktober', kategori: 'Iuran Wajib', nominal: 500000, oleh: 'Siti Rahayu, S.E.' },
  { id: 'kt-okt-2', bulan: 'Oktober 2026', tgl: '19 Okt 2026', jenis: 'masuk', judul: 'Setoran Arisan Oktober (8 Peserta)', kategori: 'Arisan', nominal: 400000, oleh: 'Peserta Arisan' },
  { id: 'kt-okt-3', bulan: 'Oktober 2026', tgl: '12 Okt 2026', jenis: 'masuk', judul: 'Cicilan Pinjaman Tani Masuk', kategori: 'Pembiayaan', nominal: 200000, oleh: 'Budi Santoso' },
  { id: 'kt-okt-4', bulan: 'Oktober 2026', tgl: '10 Okt 2026', jenis: 'keluar', judul: 'Santunan Warga Sakit & Duka', kategori: 'Dana Sosial', alokasi: 'Penjengukan Pak Hasan (Sakit)', nominal: 350000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Sosial-Okt.jpg', disetujui: true },
  { id: 'kt-okt-5', bulan: 'Oktober 2026', tgl: '04 Okt 2026', jenis: 'keluar', judul: 'Pembelian Alat Kebersihan Selokan', kategori: 'Pemeliharaan', alokasi: 'Kas Umum RT 05', nominal: 180000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Alat-Okt.jpg', disetujui: true },
  // September 2026 (Masuk: 780.000, Keluar: 280.000)
  { id: 'kt-sep-1', bulan: 'September 2026', tgl: '22 Sep 2026', jenis: 'masuk', judul: 'Iuran Wajib Warga September', kategori: 'Iuran Wajib', nominal: 380000, oleh: 'Siti Rahayu, S.E.' },
  { id: 'kt-sep-2', bulan: 'September 2026', tgl: '16 Sep 2026', jenis: 'masuk', judul: 'Setoran Arisan September (8 Peserta)', kategori: 'Arisan', nominal: 400000, oleh: 'Peserta Arisan' },
  { id: 'kt-sep-3', bulan: 'September 2026', tgl: '10 Sep 2026', jenis: 'keluar', judul: 'Cetak Buku Iuran & Stempel RT 05', kategori: 'Operasional', alokasi: 'Kas Umum RT 05', nominal: 280000, oleh: 'Siti Rahayu, S.E.', nota: 'Nota-Cetak-Sep.jpg', disetujui: true },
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
    totalBayar: simPinjamanAwal.totalBayar,
    cicilanPerBulan: simPinjamanAwal.cicilanPerBulan,
    terbayar: simPinjamanAwal.cicilanPerBulan * 2,
    sisaPokok: simPinjamanAwal.totalBayar - simPinjamanAwal.cicilanPerBulan * 2,
    cicilanKe: 3,
    totalCicilan: 6,
    status: 'Aktif',
    tglPencairan: '1 Okt 2026',
    jatuhTempoBerikut: '31 Des 2026',
    jatuhTempoIso: '2026-12-31',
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
    { id: 'p1', userId: 'u1', nama: 'Budi Santoso', lunas: true, sudahMenang: true, avatar: '👤' },
    { id: 'p2', userId: 'u2', nama: 'Siti Rahayu, S.E.', lunas: true, sudahMenang: false, avatar: '👩' },
    { id: 'p3', userId: 'u5', nama: 'Ahmad Fauzi', lunas: false, sudahMenang: false, avatar: '👨' },
    { id: 'p4', userId: 'u6', nama: 'Dewi Lestari', lunas: true, sudahMenang: true, avatar: '👩' },
    { id: 'p5', userId: 'u7', nama: 'Roni Wijaya', lunas: false, sudahMenang: false, avatar: '👨' },
    { id: 'p6', userId: 'u8', nama: 'Yuni Astuti', lunas: true, sudahMenang: true, avatar: '👩' },
    { id: 'p7', userId: 'u9', nama: 'Hasan Basri', lunas: false, sudahMenang: false, avatar: '👨' },
    { id: 'p8', userId: 'u3', nama: 'Hendra Pratama, S.Kom.', lunas: true, sudahMenang: false, avatar: '👨' },
  ],
  riwayatPemenang: [
    { nama: 'Dewi Lestari', bulan: 'November 2026', jumlah: 400000 },
    { nama: 'Budi Santoso', bulan: 'Oktober 2026', jumlah: 400000 },
    { nama: 'Yuni Astuti', bulan: 'September 2026', jumlah: 400000 },
  ],
}

const INITIAL_VERIFIKASI_PENDING = [
  {
    id: 'vp-budi-agu',
    userId: 'u1',
    tagihanId: 't-agu26',
    periode: 'Agustus 2026',
    nama: 'Budi Santoso',
    jenis: 'Iuran Wajib Agustus 2026',
    jumlah: 10000,
    waktu: '26 Des 2026, 18:10 WIB',
    via: 'QRIS',
    buktiRef: 'QRS-20261226-4410',
    catatan: 'Pelunasan susulan iuran Agustus via QRIS.',
  },
  {
    id: 'vp-1',
    userId: 'u5',
    tagihanId: 't-u5-des26',
    periode: 'Desember 2026',
    nama: 'Ahmad Fauzi',
    jenis: 'Iuran Wajib Desember 2026',
    jumlah: 10000,
    waktu: '27 Des 2026, 09:15 WIB',
    via: 'QRIS',
    buktiRef: 'QRS-20261227-1922',
    catatan: 'Transfer QRIS GoPay untuk iuran bulan Desember.',
  },
  {
    id: 'vp-2',
    userId: 'u7',
    tagihanId: 't-u7-nov26',
    periode: 'November 2026',
    nama: 'Roni Wijaya',
    jenis: 'Iuran Wajib November 2026',
    jumlah: 10000,
    waktu: '27 Des 2026, 14:30 WIB',
    via: 'Transfer VA',
    buktiRef: 'TRF-20261227-8814',
    catatan: 'Transfer BCA VA untuk tunggakan November.',
  },
  {
    id: 'vp-3',
    userId: 'u9',
    tagihanId: null,
    periode: 'Desember 2026',
    nama: 'Hasan Basri',
    jenis: 'Iuran Sukarela Sosial',
    jumlah: 50000,
    waktu: '26 Des 2026, 16:45 WIB',
    via: 'QRIS',
    buktiRef: 'QRS-20261226-7730',
    catatan: 'Sumbangan sukarela kas sosial RT 05.',
  },
]

const INITIAL_PENGUMUMAN = [
  {
    id: 'pg-1',
    judul: 'Rapat Awal Tahun & Evaluasi Kas RT 05',
    tanggal: 'Minggu, 3 Jan 2027 · 19:30 WIB',
    lokasi: 'Balai RW 02 Tarunesha',
    isi: 'Agenda: Laporan pertanggungjawaban kas 2026, penetapan jadwal ronda Januari 2027, dan pengocokan arisan periode baru.',
    kategori: 'Rapat',
    dibuatOleh: 'H. Bambang Sujatmiko',
    peranPembuat: 'Ketua',
    tglDibuat: '28 Des 2026',
  },
  {
    id: 'pg-2',
    judul: 'Batas Akhir Pelunasan Iuran Desember 2026',
    tanggal: 'Kamis, 31 Des 2026 · 23:59 WIB',
    lokasi: 'Aplikasi Patungan Bank / Bendahara',
    isi: 'Mohon warga yang belum melunasi iuran Desember segera menyelesaikan pembayaran sebelum penutupan buku kas tahun 2026.',
    kategori: 'Pengumuman',
    dibuatOleh: 'Siti Rahayu, S.E.',
    peranPembuat: 'Bendahara',
    tglDibuat: '28 Des 2026',
  },
]

const INITIAL_RIWAYAT_AKTIVITAS = [
  {
    id: 'act-1',
    aktor: 'H. Bambang Sujatmiko',
    peran: 'Ketua',
    aksi: 'Mempublikasikan Pengumuman Rapat',
    detail: 'Rapat Awal Tahun & Evaluasi Kas RT 05 (Minggu, 3 Jan 2027)',
    kategori: 'Pengumuman',
    waktu: '28 Des 2026, 09:00 WIB',
  },
  {
    id: 'act-2',
    aktor: 'Siti Rahayu, S.E.',
    peran: 'Bendahara',
    aksi: 'Mencatat Kas Keluar',
    detail: 'Beli ATK & Konsumsi Rapat Tutup Tahun sebesar Rp 85.000 (Kas Umum RT 05)',
    kategori: 'Kas',
    waktu: '20 Des 2026, 15:20 WIB',
  },
  {
    id: 'act-3',
    aktor: 'Siti Rahayu, S.E.',
    peran: 'Bendahara',
    aksi: 'Mencatat Kas Keluar Kegiatan',
    detail: 'Perlengkapan & Konsumsi Bakti Sosial RT 05 sebesar Rp 235.000 (Bakti Sosial Akhir Tahun RT 05)',
    kategori: 'Kas',
    waktu: '12 Des 2026, 11:05 WIB',
  },
]

// ── HELPERS ──
function computeStatusIuranForMember(tagihanList = [], periodeAktif = CURRENT_BULAN_LABEL) {
  const activeBill = tagihanList.find((item) => item.periode === periodeAktif)
  if (activeBill) {
    if (activeBill.status === 'lunas') return 'lunas'
    if (activeBill.status === 'pending') return 'pending'
    return 'belum'
  }
  const hasUnpaid = tagihanList.some((item) => item.status === 'belum')
  if (hasUnpaid) return 'belum'
  const hasPending = tagihanList.some((item) => item.status === 'pending')
  if (hasPending) return 'pending'
  return 'lunas'
}

function syncAnggotaStatus(anggotaList, accountData, periodeAktif) {
  return anggotaList.map((a) => {
    const acc = accountData[a.id]
    if (!acc || !Array.isArray(acc.tagihanIuran)) return a
    return {
      ...a,
      statusIuran: computeStatusIuranForMember(acc.tagihanIuran, periodeAktif),
    }
  })
}

function computeKasBulanIni(kasTransaksi, periodeAktif) {
  let masuk = 0
  let keluar = 0
  for (const tx of kasTransaksi) {
    if (tx.bulan === periodeAktif) {
      if (tx.jenis === 'masuk') masuk += Number(tx.nominal || 0)
      if (tx.jenis === 'keluar') keluar += Number(tx.nominal || 0)
    }
  }
  return { kasBulanIniMasuk: masuk, kasBulanIniKeluar: keluar }
}

function ensureAccountSlice(accountData, userId, periodeAktif = CURRENT_BULAN_LABEL) {
  if (accountData && accountData[userId]) return accountData[userId]
  const { bln, thn } = parsePeriodeParts(periodeAktif)
  return {
    dompetSaldo: 0,
    tagihanIuran: [
      {
        id: `t-${userId}-${bln.toLowerCase()}${thn.slice(-2)}`,
        periode: periodeAktif,
        bln,
        thn,
        judul: `Iuran Wajib ${periodeAktif}`,
        nominal: 10000,
        jatuhTempo: `28 ${bln} ${thn}`,
        status: 'belum',
        telat: false,
      },
    ],
    transaksi: [],
    notifikasi: [],
  }
}

function mirrorAccountToTopLevel(accountData, userId, periodeAktif) {
  const slice = ensureAccountSlice(accountData, userId, periodeAktif)
  return {
    dompetSaldo: slice.dompetSaldo,
    tagihanIuran: slice.tagihanIuran,
    transaksi: slice.transaksi,
    notifikasi: slice.notifikasi,
  }
}

function pushNotifToAccounts(accountData, targetIds, notifFactory, periodeAktif) {
  const next = { ...accountData }
  const uniqueIds = Array.from(new Set(targetIds.filter(Boolean)))
  for (const uid of uniqueIds) {
    const slice = ensureAccountSlice(next, uid, periodeAktif)
    const notif = typeof notifFactory === 'function' ? notifFactory(uid) : notifFactory
    next[uid] = {
      ...slice,
      notifikasi: [notif, ...(slice.notifikasi || [])],
    }
  }
  return next
}

function buildAktivitasEntry(currentUser, { aksi, detail, kategori = 'Umum' }) {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    aktor: currentUser?.nama || 'Pengurus',
    peran: currentUser?.peran || 'Pengurus',
    aksi,
    detail,
    kategori,
    waktu: getTodayDateTimeWib(),
  }
}

const INITIAL_PERIODE_TERSEDIA = ['Desember 2026', 'November 2026', 'Oktober 2026', 'September 2026']
const INITIAL_ANGGOTA_SYNCED = syncAnggotaStatus(INITIAL_ANGGOTA, INITIAL_ACCOUNT_DATA, CURRENT_BULAN_LABEL)
const INITIAL_KAS_BULAN = computeKasBulanIni(INITIAL_KAS_TRANSAKSI, CURRENT_BULAN_LABEL)

const INITIAL_DATA_STATE = {
  currentUser: { ...PRESET_USERS.anggota },
  userPins: { ...INITIAL_USER_PINS },
  periodeAktif: CURRENT_BULAN_LABEL,
  periodeTersedia: INITIAL_PERIODE_TERSEDIA,

  // --- DATA PER AKUN ---
  accountData: INITIAL_ACCOUNT_DATA,

  // --- MIRROR AKUN AKTIF ---
  ...mirrorAccountToTopLevel(INITIAL_ACCOUNT_DATA, PRESET_USERS.anggota.id, CURRENT_BULAN_LABEL),

  // --- KAS KOMUNITAS ---
  kasSaldo: 4820000,
  ...INITIAL_KAS_BULAN,
  kasTransaksi: INITIAL_KAS_TRANSAKSI,

  // --- ARISAN ---
  arisan: INITIAL_ARISAN,

  // --- KEGIATAN & SOSIAL ---
  kegiatanList: [
    { id: 'kg-1', nama: 'Semarak Tahun Baru 2027', target: 1000000, terkumpul: 640000, emoji: '🎆', rab: 1000000, realisasi: 250000, panitia: 'Remaja Tarunesha' },
    { id: 'kg-2', nama: 'Bakti Sosial Akhir Tahun RT 05', target: 500000, terkumpul: 380000, emoji: '🤝', rab: 500000, realisasi: 235000, panitia: 'Seksi Sosial RT 05' },
  ],

  sosialList: [
    { id: 'ds-1', nama: 'Penjengukan Pak Hasan (Sakit)', target: 200000, terkumpul: 145000, tersalurkan: 0, emoji: '🏥', alasan: 'Dirawat di RS karena tipes', penerima: 'Keluarga Pak Hasan' },
  ],

  // --- PINJAMAN ---
  pinjamanList: INITIAL_PINJAMAN_LIST,
  pengajuanPinjamanPending: INITIAL_PENGAJUAN_PENDING,
  riwayatPengajuanPinjaman: INITIAL_RIWAYAT_PENGAJUAN,

  // --- ANTREAN PENGURUS ---
  verifikasiPembayaranPending: INITIAL_VERIFIKASI_PENDING,

  kasKeluarPending: [
    {
      id: 'kkp-1',
      keperluan: 'Beli ATK & Konsumsi Rapat Tutup Tahun',
      nominal: 85000,
      alokasi: 'Kas Umum RT 05',
      kegiatanId: null,
      diajukanOleh: 'Siti Rahayu, S.E.',
      nota: 'Nota-ATK-Des.jpg',
      tgl: '20 Des 2026',
    },
  ],

  // --- ANGGOTA LIST ---
  anggotaList: INITIAL_ANGGOTA_SYNCED,
  anggota: INITIAL_ANGGOTA_SYNCED,

  // --- PENGUMUMAN & PENGINGAT & LOG AKTIVITAS ---
  pengumumanList: INITIAL_PENGUMUMAN,
  pengingatTerkirim: {},
  riwayatAktivitas: INITIAL_RIWAYAT_AKTIVITAS,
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
          const nextAccData = {
            ...state.accountData,
            [hydratedUser.id]: ensureAccountSlice(state.accountData, hydratedUser.id, state.periodeAktif),
          }
          set({
            currentUser: hydratedUser,
            accountData: nextAccData,
            ...mirrorAccountToTopLevel(nextAccData, hydratedUser.id, state.periodeAktif),
          })
          return { success: true, user: hydratedUser }
        }

        if (
          state.currentUser &&
          !presetUsers.some(u => u.id === state.currentUser.id) &&
          (pinsMap[state.currentUser.id] ?? state.currentUser.pin) === enteredPin
        ) {
          return { success: true, user: state.currentUser }
        }

        const anggotaPin = pinsMap[PRESET_USERS.anggota.id] ?? PRESET_USERS.anggota.pin
        if (enteredPin === '123456' && anggotaPin === PRESET_USERS.anggota.pin) {
          const user = { ...PRESET_USERS.anggota, pin: anggotaPin }
          const nextAccData = {
            ...state.accountData,
            [user.id]: ensureAccountSlice(state.accountData, user.id, state.periodeAktif),
          }
          set({
            currentUser: user,
            accountData: nextAccData,
            ...mirrorAccountToTopLevel(nextAccData, user.id, state.periodeAktif),
          })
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
          const nextAccData = {
            ...state.accountData,
            [hydratedUser.id]: ensureAccountSlice(state.accountData, hydratedUser.id, state.periodeAktif),
          }
          set({
            currentUser: hydratedUser,
            accountData: nextAccData,
            ...mirrorAccountToTopLevel(nextAccData, hydratedUser.id, state.periodeAktif),
          })
          return hydratedUser
        }
        return null
      },

      setPeran: (peran) => set((state) => ({
        currentUser: { ...state.currentUser, peran },
      })),

      updateProfil: (data) => set((state) => {
        const updatedUser = { ...state.currentUser, ...data }
        const updatedAnggota = state.anggotaList.map((a) =>
          a.id === updatedUser.id
            ? { ...a, nama: updatedUser.nama, noHp: updatedUser.telepon || a.noHp }
            : a,
        )
        return {
          currentUser: updatedUser,
          anggotaList: updatedAnggota,
          anggota: updatedAnggota,
        }
      }),

      setPin: (newPin) => {
        const state = get()
        const pinsMap = { ...INITIAL_USER_PINS, ...(state.userPins || {}) }
        const currentId = state.currentUser?.id || 'u1'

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

      // --- TOP-UP DOMPET (PER AKUN) ---
      topupDompet: (nominal, metode = 'Transfer Bank') => {
        const state = get()
        const uid = state.currentUser.id
        const slice = ensureAccountSlice(state.accountData, uid, state.periodeAktif)
        const nom = Number(nominal)
        const newSaldo = slice.dompetSaldo + nom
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

        const nextAccData = {
          ...state.accountData,
          [uid]: {
            ...slice,
            dompetSaldo: newSaldo,
            transaksi: [newTrx, ...slice.transaksi],
            notifikasi: [notif, ...slice.notifikasi],
          },
        }

        set({
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, uid, state.periodeAktif),
        })
        return { refNo, timestamp, saldoAkhir: newSaldo, nominal: nom, metode }
      },

      // --- BAYAR VIA SCAN QRIS (PER AKUN) ---
      bayarScanQRIS: (nominal, merchant = 'KAS TARUNESHA RT 05') => {
        const state = get()
        const uid = state.currentUser.id
        const slice = ensureAccountSlice(state.accountData, uid, state.periodeAktif)
        const nom = Number(nominal)
        if (!Number.isFinite(nom) || nom <= 0) {
          return { success: false, message: 'Nominal pembayaran tidak valid.' }
        }
        if (slice.dompetSaldo < nom) {
          return { success: false, message: 'Saldo dompet tidak mencukupi untuk transaksi ini.' }
        }

        const isKasTarunesha = String(merchant).toUpperCase().includes('TARUNESHA')
        const tglShort = getTodayShortLabel()
        const waktuWib = getTodayDateTimeWib()
        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL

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
                bulan: activePeriode,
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
          tgl: waktuWib,
          dibaca: false,
          link: '/dompet',
        }

        const nextAccData = {
          ...state.accountData,
          [uid]: {
            ...slice,
            dompetSaldo: slice.dompetSaldo - nom,
            transaksi: [newTrx, ...slice.transaksi],
            notifikasi: [notif, ...slice.notifikasi],
          },
        }

        const kasBulan = computeKasBulanIni(nextKasTransaksi, activePeriode)

        set({
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, uid, activePeriode),
          kasSaldo: isKasTarunesha ? state.kasSaldo + nom : state.kasSaldo,
          ...kasBulan,
          kasTransaksi: nextKasTransaksi,
        })

        return { success: true }
      },

      // --- BAYAR IURAN WAJIB (SINKRON DENGAN ANGGOTA & ANTREAN VERIFIKASI) ---
      bayarIuranWajib: (tagihanId, sumber = 'dompet') => {
        const state = get()
        const uid = state.currentUser.id
        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const slice = ensureAccountSlice(state.accountData, uid, activePeriode)
        const target = slice.tagihanIuran.find((t) => t.id === tagihanId)
        if (!target || target.status === 'lunas' || target.status === 'pending') return false

        const nominal = target.nominal
        const tglShort = getTodayShortLabel()
        const waktuWib = getTodayDateTimeWib()
        const nowTs = Date.now()

        // Jalur QRIS / Transfer: masuk ke antrean verifikasi Bendahara (status: pending)
        if (sumber === 'qris' || sumber === 'transfer') {
          const updatedTagihan = slice.tagihanIuran.map((t) =>
            t.id === tagihanId ? { ...t, status: 'pending', telat: false } : t,
          )
          const buktiRef = `${sumber === 'qris' ? 'QRS' : 'TRF'}-${String(nowTs).slice(-8)}`
          const newVerif = {
            id: `vp-${nowTs}`,
            userId: uid,
            tagihanId,
            periode: target.periode || activePeriode,
            nama: state.currentUser.nama,
            jenis: target.judul,
            jumlah: nominal,
            waktu: waktuWib,
            via: sumber === 'qris' ? 'QRIS' : 'Transfer VA',
            buktiRef,
            catatan: `Pembayaran ${target.judul} dikirim via ${sumber === 'qris' ? 'QRIS' : 'Transfer VA'}.`,
          }

          const userNotif = {
            id: `n-${nowTs}`,
            judul: 'Bukti Pembayaran Terkirim',
            pesan: `${target.judul} (${buktiRef}) sedang menunggu verifikasi Bendahara RT 05.`,
            tgl: waktuWib,
            dibaca: false,
            link: '/kas',
          }

          let nextAccData = {
            ...state.accountData,
            [uid]: {
              ...slice,
              tagihanIuran: updatedTagihan,
              notifikasi: [userNotif, ...slice.notifikasi],
            },
          }

          // Kirim notifikasi ke Bendahara & Ketua
          const pengurusIds = state.anggotaList
            .filter((a) => ['Bendahara', 'Ketua'].includes(a.peran) && a.id !== uid)
            .map((a) => a.id)
          nextAccData = pushNotifToAccounts(
            nextAccData,
            pengurusIds,
            {
              id: `n-verif-${nowTs}`,
              judul: 'Verifikasi Setoran Baru',
              pesan: `${state.currentUser.nama} mengirim pembayaran ${target.judul} (Rp ${nominal.toLocaleString('id-ID')}) via ${newVerif.via}.`,
              tgl: waktuWib,
              dibaca: false,
              link: '/pengurus',
            },
            activePeriode,
          )

          const syncedAnggota = syncAnggotaStatus(state.anggotaList, nextAccData, activePeriode)
          const filteredPending = state.verifikasiPembayaranPending.filter(
            (v) => !(v.userId === uid && v.tagihanId === tagihanId),
          )

          set({
            accountData: nextAccData,
            ...mirrorAccountToTopLevel(nextAccData, uid, activePeriode),
            verifikasiPembayaranPending: [newVerif, ...filteredPending],
            anggotaList: syncedAnggota,
            anggota: syncedAnggota,
          })
          return { success: true, status: 'pending', refNo: buktiRef }
        }

        // Jalur Dompet: potong saldo langsung, lunas instan, sinkron ke anggotaList & kas
        if (slice.dompetSaldo < nominal) return false
        const newDompetSaldo = slice.dompetSaldo - nominal

        const updatedTagihan = slice.tagihanIuran.map((t) =>
          t.id === tagihanId ? { ...t, status: 'lunas', telat: false } : t,
        )

        const newTrx = {
          id: `trx-${nowTs}`,
          icon: '💳',
          bg: 'bg-[#FAEAEA]',
          judul: `Bayar ${target.judul}`,
          sub: `${waktuWib} · Dompet`,
          amount: -nominal,
          type: 'out',
          date: new Date().toISOString().split('T')[0],
        }

        const newKasTrx = {
          id: `kt-${nowTs}`,
          bulan: activePeriode,
          tgl: tglShort,
          jenis: 'masuk',
          judul: `${target.judul} (${state.currentUser.nama})`,
          kategori: 'Iuran Wajib',
          nominal,
          oleh: state.currentUser.nama,
        }

        const notif = {
          id: `n-${nowTs}`,
          judul: 'Iuran Berhasil Dibayar',
          pesan: `${target.judul} sebesar Rp ${nominal.toLocaleString('id-ID')} berhasil lunas via saldo dompet.`,
          tgl: waktuWib,
          dibaca: false,
          link: '/kas',
        }

        const nextAccData = {
          ...state.accountData,
          [uid]: {
            ...slice,
            dompetSaldo: newDompetSaldo,
            tagihanIuran: updatedTagihan,
            transaksi: [newTrx, ...slice.transaksi],
            notifikasi: [notif, ...slice.notifikasi],
          },
        }

        const nextKasTransaksi = [newKasTrx, ...state.kasTransaksi]
        const kasBulan = computeKasBulanIni(nextKasTransaksi, activePeriode)
        const syncedAnggota = syncAnggotaStatus(state.anggotaList, nextAccData, activePeriode)
        const cleanedPending = state.verifikasiPembayaranPending.filter(
          (v) => !(v.userId === uid && v.tagihanId === tagihanId),
        )

        set({
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, uid, activePeriode),
          kasSaldo: state.kasSaldo + nominal,
          ...kasBulan,
          kasTransaksi: nextKasTransaksi,
          anggotaList: syncedAnggota,
          anggota: syncedAnggota,
          verifikasiPembayaranPending: cleanedPending,
        })

        return true
      },

      // --- BAYAR IURAN SUKARELA ---
      bayarIuranSukarela: (nominal, tujuan = 'Kas Umum', catatan = '') => {
        const state = get()
        const nom = Number(nominal)
        if (nom <= 0) return

        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const newKasTrx = {
          id: `kt-${Date.now()}`,
          bulan: activePeriode,
          tgl: getTodayShortLabel(),
          jenis: 'masuk',
          judul: `Iuran Sukarela: ${tujuan}${catatan ? ' (' + catatan + ')' : ''}`,
          kategori: 'Iuran Sukarela',
          nominal: nom,
          oleh: state.currentUser.nama,
        }

        const nextKasTransaksi = [newKasTrx, ...state.kasTransaksi]
        const kasBulan = computeKasBulanIni(nextKasTransaksi, activePeriode)

        set({
          kasSaldo: state.kasSaldo + nom,
          ...kasBulan,
          kasTransaksi: nextKasTransaksi,
        })
      },

      // --- PENGURUS (KETUA / BENDAHARA): TAMBAH KEGIATAN WARGA ---
      tambahKegiatan: (data) => {
        const state = get()
        if (!['Ketua', 'Bendahara'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Hanya Ketua atau Bendahara yang dapat menambah kegiatan warga.' }
        }

        const nama = (data?.nama || '').trim()
        const panitia = (data?.panitia || '').trim() || 'Pengurus RT 05'
        const target = Number(data?.target)

        if (!nama || !Number.isFinite(target) || target <= 0) {
          return { success: false, message: 'Nama kegiatan dan target RAB harus diisi dengan benar.' }
        }

        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const kegiatanBaru = {
          id: `kg-${Date.now()}`,
          nama,
          target,
          terkumpul: 0,
          rab: target,
          realisasi: 0,
          panitia,
        }

        const allIds = state.anggotaList.filter((a) => a.aktif).map((a) => a.id)
        const nextAccData = pushNotifToAccounts(
          state.accountData,
          allIds,
          {
            id: `n-kg-${Date.now()}`,
            judul: 'Kegiatan Warga Baru',
            pesan: `${state.currentUser.peran} menambahkan kegiatan "${nama}" dengan target RAB Rp ${target.toLocaleString('id-ID')}.`,
            tgl: getTodayDateTimeWib(),
            dibaca: false,
            link: '/layanan/kegiatan',
          },
          activePeriode,
        )

        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Menambah Kegiatan Warga',
          detail: `${nama} (Target RAB Rp ${target.toLocaleString('id-ID')}, Panitia: ${panitia})`,
          kategori: 'Kegiatan',
        })

        set({
          kegiatanList: [kegiatanBaru, ...state.kegiatanList],
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, activePeriode),
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true, kegiatan: kegiatanBaru }
      },

      // --- PENGURUS: TAMBAH KAMPANYE DANA SOSIAL ---
      tambahDanaSosial: (data) => {
        const state = get()
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Akses khusus pengurus RT 05.' }
        }

        const nama = (data?.nama || '').trim()
        const target = Number(data?.target)
        const alasan = (data?.alasan || '').trim() || 'Bantuan sosial warga RT 05'
        const penerima = (data?.penerima || '').trim() || 'Warga RT 05'

        if (!nama || !Number.isFinite(target) || target <= 0) {
          return { success: false, message: 'Nama program dan target dana sosial wajib diisi.' }
        }

        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const sosialBaru = {
          id: `ds-${Date.now()}`,
          nama,
          target,
          terkumpul: 0,
          tersalurkan: 0,
          emoji: '🤝',
          alasan,
          penerima,
        }

        const allIds = state.anggotaList.filter((a) => a.aktif).map((a) => a.id)
        const nextAccData = pushNotifToAccounts(
          state.accountData,
          allIds,
          {
            id: `n-ds-${Date.now()}`,
            judul: 'Galang Dana Sosial Baru',
            pesan: `${nama} untuk ${penerima} (target Rp ${target.toLocaleString('id-ID')}) telah dibuka.`,
            tgl: getTodayDateTimeWib(),
            dibaca: false,
            link: '/layanan/kegiatan',
          },
          activePeriode,
        )

        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Membuka Dana Sosial',
          detail: `${nama} — Target Rp ${target.toLocaleString('id-ID')} (${penerima})`,
          kategori: 'Sosial',
        })

        set({
          sosialList: [sosialBaru, ...state.sosialList],
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, activePeriode),
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true, sosial: sosialBaru }
      },

      // --- IKUT PATUNGAN KEGIATAN (PER AKUN) ---
      ikutPatunganKegiatan: (kegiatanId, nominal, sumber = 'dompet') => {
        const state = get()
        const uid = state.currentUser.id
        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const slice = ensureAccountSlice(state.accountData, uid, activePeriode)
        const nom = Number(nominal)
        if (nom <= 0) return false

        let newDompetSaldo = slice.dompetSaldo
        if (sumber === 'dompet') {
          if (newDompetSaldo < nom) return false
          newDompetSaldo -= nom
        }

        const updatedKegiatan = state.kegiatanList.map((k) =>
          k.id === kegiatanId ? { ...k, terkumpul: k.terkumpul + nom } : k,
        )

        const targetKegiatan = state.kegiatanList.find((k) => k.id === kegiatanId)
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
          bulan: activePeriode,
          tgl: tglShort,
          jenis: 'masuk',
          judul: `Patungan ${targetKegiatan?.nama} oleh ${state.currentUser.nama}`,
          kategori: 'Kegiatan',
          alokasi: targetKegiatan?.nama || 'Kegiatan',
          kegiatanId,
          nominal: nom,
          oleh: state.currentUser.nama,
        }

        const nextAccData = {
          ...state.accountData,
          [uid]: {
            ...slice,
            dompetSaldo: newDompetSaldo,
            transaksi: [newTrx, ...slice.transaksi],
          },
        }
        const nextKasTransaksi = [newKasTrx, ...state.kasTransaksi]
        const kasBulan = computeKasBulanIni(nextKasTransaksi, activePeriode)

        set({
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, uid, activePeriode),
          kasSaldo: state.kasSaldo + nom,
          ...kasBulan,
          kegiatanList: updatedKegiatan,
          kasTransaksi: nextKasTransaksi,
        })
        return true
      },

      // --- DONASI DANA SOSIAL (PER AKUN) ---
      donasiSosial: (sosialId, nominal, sumber = 'dompet') => {
        const state = get()
        const uid = state.currentUser.id
        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const slice = ensureAccountSlice(state.accountData, uid, activePeriode)
        const nom = Number(nominal)
        if (nom <= 0) return false

        let newDompetSaldo = slice.dompetSaldo
        if (sumber === 'dompet') {
          if (newDompetSaldo < nom) return false
          newDompetSaldo -= nom
        }

        const updatedSosial = state.sosialList.map((s) =>
          s.id === sosialId ? { ...s, terkumpul: s.terkumpul + nom } : s,
        )

        const targetSosial = state.sosialList.find((s) => s.id === sosialId)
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
          bulan: activePeriode,
          tgl: tglShort,
          jenis: 'masuk',
          judul: `Donasi ${targetSosial?.nama || 'Dana Sosial'} oleh ${state.currentUser.nama}`,
          kategori: 'Dana Sosial',
          alokasi: targetSosial?.nama || 'Dana Sosial',
          sosialId,
          nominal: nom,
          oleh: state.currentUser.nama,
        }

        const nextAccData = {
          ...state.accountData,
          [uid]: {
            ...slice,
            dompetSaldo: newDompetSaldo,
            transaksi: [newTrx, ...slice.transaksi],
          },
        }
        const nextKasTransaksi = [newKasTrx, ...state.kasTransaksi]
        const kasBulan = computeKasBulanIni(nextKasTransaksi, activePeriode)

        set({
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, uid, activePeriode),
          kasSaldo: state.kasSaldo + nom,
          ...kasBulan,
          sosialList: updatedSosial,
          kasTransaksi: nextKasTransaksi,
        })
        return true
      },

      // --- BAYAR CICILAN PINJAMAN (PER AKUN) ---
      bayarCicilanPinjaman: (pinjamanId, nominal) => {
        const state = get()
        const uid = state.currentUser.id
        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const slice = ensureAccountSlice(state.accountData, uid, activePeriode)
        const targetPinjaman = state.pinjamanList.find((p) => p.id === pinjamanId)
        if (!targetPinjaman || targetPinjaman.sisaPokok <= 0) return false

        const nom = Math.min(Number(nominal), targetPinjaman.sisaPokok)
        if (slice.dompetSaldo < nom || nom <= 0) return false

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
          bulan: activePeriode,
          tgl: tglShort,
          jenis: 'masuk',
          judul: `Cicilan ${targetPinjaman.judul} (${state.currentUser.nama})`,
          kategori: 'Pembiayaan',
          nominal: nom,
          oleh: state.currentUser.nama,
        }

        const nextAccData = {
          ...state.accountData,
          [uid]: {
            ...slice,
            dompetSaldo: slice.dompetSaldo - nom,
            transaksi: [newTrx, ...slice.transaksi],
          },
        }
        const nextKasTransaksi = [newKasTrx, ...state.kasTransaksi]
        const kasBulan = computeKasBulanIni(nextKasTransaksi, activePeriode)

        set({
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, uid, activePeriode),
          kasSaldo: state.kasSaldo + nom,
          ...kasBulan,
          pinjamanList: updatedPinjaman,
          kasTransaksi: nextKasTransaksi,
        })
        return true
      },

      // --- AJUKAN PINJAMAN BARU (PER AKUN + NOTIF KE KETUA) ---
      ajukanPinjaman: (data) => set((state) => {
        const uid = state.currentUser.id
        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const tenorBulan = parseInt(data.tenor ?? data.tenorBulan, 10) || 6
        const sim = hitungSimulasiPinjaman(data.nominal, tenorBulan)
        const tglShort = getTodayShortLabel()
        const waktuWib = getTodayDateTimeWib()

        const newItem = {
          id: `pp-${Date.now()}`,
          userId: uid,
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

        let nextAccData = pushNotifToAccounts(
          state.accountData,
          [uid],
          {
            id: `n-loan-${Date.now()}`,
            judul: 'Pengajuan Pinjaman Terkirim',
            pesan: `Pengajuan pinjaman Rp ${sim.pokok.toLocaleString('id-ID')} (${sim.tenor} bln) sedang menunggu persetujuan Ketua RT 05.`,
            tgl: waktuWib,
            dibaca: false,
            link: '/layanan',
          },
          activePeriode,
        )

        const ketuaIds = state.anggotaList
          .filter((a) => a.peran === 'Ketua' && a.id !== uid)
          .map((a) => a.id)
        nextAccData = pushNotifToAccounts(
          nextAccData,
          ketuaIds,
          {
            id: `n-loan-chair-${Date.now()}`,
            judul: 'Pengajuan Pinjaman Baru',
            pesan: `${state.currentUser.nama} mengajukan ${newItem.jenis} sebesar Rp ${sim.pokok.toLocaleString('id-ID')} (${sim.tenor} bln).`,
            tgl: waktuWib,
            dibaca: false,
            link: '/pengurus',
          },
          activePeriode,
        )

        return {
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, uid, activePeriode),
          pengajuanPinjamanPending: [newItem, ...state.pengajuanPinjamanPending],
          riwayatPengajuanPinjaman: [newItem, ...(state.riwayatPengajuanPinjaman || [])],
        }
      }),

      // --- BAYAR SETORAN ARISAN (ANGGOTA HANYA DIRI SENDIRI; PENGURUS BOLEH TANDAI ORANG LAIN) ---
      bayarArisan: (pesertaNama) => {
        const state = get()
        const uid = state.currentUser.id
        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const isPengurus = ['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)

        if (state.arisan.sudahDiundiPeriodeIni) {
          return { success: false, message: 'Undian periode ini sudah selesai. Mulai periode berikutnya terlebih dahulu.' }
        }

        const isMe = pesertaNama === state.currentUser.nama
        if (!isMe && !isPengurus) {
          return { success: false, message: 'Anggota biasa hanya dapat membayar setoran arisan milik sendiri.' }
        }

        const targetPeserta = state.arisan.peserta.find((p) => p.nama === pesertaNama)
        if (!targetPeserta || targetPeserta.lunas) {
          return { success: false, message: 'Setoran peserta ini sudah tercatat lunas.' }
        }

        const potTambah = state.arisan.nominalSetoran
        const slice = ensureAccountSlice(state.accountData, uid, activePeriode)
        let nextAccData = { ...state.accountData }

        if (isMe) {
          if (slice.dompetSaldo < potTambah) {
            return { success: false, message: 'Saldo dompet tidak cukup untuk setor arisan.' }
          }
          const newTrx = {
            id: `trx-${Date.now()}`,
            icon: '🎲',
            bg: 'bg-[#FEF3DC]',
            judul: `Setoran ${state.arisan.judul}`,
            sub: `${state.arisan.periode} · Arisan Digital`,
            amount: -potTambah,
            type: 'out',
            date: new Date().toISOString().split('T')[0],
          }
          nextAccData[uid] = {
            ...slice,
            dompetSaldo: slice.dompetSaldo - potTambah,
            transaksi: [newTrx, ...slice.transaksi],
          }
        } else if (targetPeserta.userId) {
          nextAccData = pushNotifToAccounts(
            nextAccData,
            [targetPeserta.userId],
            {
              id: `n-arisan-${Date.now()}`,
              judul: 'Setoran Arisan Ditandai Lunas',
              pesan: `${state.currentUser.nama} (${state.currentUser.peran}) menandai setoran arisan ${state.arisan.periode} Anda sebesar Rp ${potTambah.toLocaleString('id-ID')} lunas.`,
              tgl: getTodayDateTimeWib(),
              dibaca: false,
              link: '/layanan/arisan',
            },
            activePeriode,
          )
        }

        const updatedPeserta = state.arisan.peserta.map((p) =>
          p.nama === pesertaNama ? { ...p, lunas: true } : p,
        )
        const totalLunas = updatedPeserta.filter((p) => p.lunas).length

        const nextLogs = !isMe
          ? [
              buildAktivitasEntry(state.currentUser, {
                aksi: 'Menandai Setoran Arisan',
                detail: `${pesertaNama} lunas Rp ${potTambah.toLocaleString('id-ID')} (${state.arisan.periode})`,
                kategori: 'Arisan',
              }),
              ...state.riwayatAktivitas,
            ]
          : state.riwayatAktivitas

        set({
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, uid, activePeriode),
          arisan: {
            ...state.arisan,
            pot: totalLunas * potTambah,
            peserta: updatedPeserta,
          },
          riwayatAktivitas: nextLogs,
        })

        return { success: true }
      },

      // --- KOCOK UNDIAN ARISAN (KHUSUS PENGURUS + POT MASUK DOMPET PEMENANG) ---
      simpanPemenangArisan: (pemenangNama, jumlah) => {
        const state = get()
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Hanya pengurus RT 05 yang dapat mengocok undian arisan.' }
        }
        if (state.arisan.sudahDiundiPeriodeIni) {
          return { success: false, message: 'Undian untuk periode ini sudah dilaksanakan.' }
        }

        const kandidat = state.arisan.peserta.find((p) => p.nama === pemenangNama)
        if (!kandidat || kandidat.sudahMenang) {
          return { success: false, message: 'Peserta ini sudah pernah memenangkan arisan pada siklus berjalan.' }
        }

        const potMenang = jumlah ?? state.arisan.pot
        if (potMenang <= 0) {
          return { success: false, message: 'Belum ada dana pot yang terkumpul untuk diundi.' }
        }

        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const waktuWib = getTodayDateTimeWib()
        const newWinner = {
          nama: pemenangNama,
          bulan: state.arisan.periode,
          jumlah: potMenang,
        }

        const updatedPeserta = state.arisan.peserta.map((p) =>
          p.nama === pemenangNama ? { ...p, sudahMenang: true } : p,
        )

        // Cairkan pot arisan ke dompet pemenang jika memiliki akun
        const winnerAnggota = state.anggotaList.find((a) => a.nama === pemenangNama)
        const winnerId = kandidat.userId || winnerAnggota?.id
        let nextAccData = { ...state.accountData }

        if (winnerId) {
          const winnerSlice = ensureAccountSlice(nextAccData, winnerId, activePeriode)
          nextAccData[winnerId] = {
            ...winnerSlice,
            dompetSaldo: winnerSlice.dompetSaldo + potMenang,
            transaksi: [
              {
                id: `trx-arisan-win-${Date.now()}`,
                icon: '🏆',
                bg: 'bg-[#E6F4EE]',
                judul: `Pencairan Pemenang Arisan (${state.arisan.periode})`,
                sub: `${waktuWib} · Arisan RT 05`,
                amount: potMenang,
                type: 'in',
                date: new Date().toISOString().split('T')[0],
              },
              ...winnerSlice.transaksi,
            ],
          }
        }

        const allIds = state.anggotaList.filter((a) => a.aktif).map((a) => a.id)
        nextAccData = pushNotifToAccounts(
          nextAccData,
          allIds,
          {
            id: `n-arisan-win-${Date.now()}`,
            judul: 'Pemenang Arisan Terpilih!',
            pesan: `Selamat kepada ${pemenangNama} yang memenangkan pot arisan periode ${state.arisan.periode} sebesar Rp ${potMenang.toLocaleString('id-ID')}.`,
            tgl: waktuWib,
            dibaca: false,
            link: '/layanan/arisan',
          },
          activePeriode,
        )

        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Mengocok Undian Arisan',
          detail: `Pemenang ${state.arisan.periode}: ${pemenangNama} (Pot Rp ${potMenang.toLocaleString('id-ID')})`,
          kategori: 'Arisan',
        })

        set({
          arisan: {
            ...state.arisan,
            pot: 0,
            sudahDiundiPeriodeIni: true,
            pemenangPeriodeIni: pemenangNama,
            peserta: updatedPeserta,
            riwayatPemenang: [newWinner, ...state.arisan.riwayatPemenang],
          },
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, activePeriode),
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })

        return { success: true, winner: newWinner }
      },

      // --- MULAI PERIODE ARISAN BERIKUTNYA (KHUSUS PENGURUS) ---
      mulaiPeriodeArisanBaru: () => {
        const state = get()
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Hanya pengurus RT 05 yang dapat memulai periode arisan baru.' }
        }
        const semuaSudahMenang = state.arisan.peserta.every((p) => p.sudahMenang)
        const nextPeriode = getNextPeriodeLabel(state.arisan.periode)
        const resetPeserta = state.arisan.peserta.map((p) => ({
          ...p,
          lunas: false,
          sudahMenang: semuaSudahMenang ? false : p.sudahMenang,
        }))

        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Memulai Periode Arisan Baru',
          detail: `Periode baru: ${nextPeriode}${semuaSudahMenang ? ' (Siklus pemenang direset)' : ''}`,
          kategori: 'Arisan',
        })

        set({
          arisan: {
            ...state.arisan,
            periode: nextPeriode,
            pot: 0,
            sudahDiundiPeriodeIni: false,
            pemenangPeriodeIni: null,
            peserta: resetPeserta,
          },
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true, periode: nextPeriode }
      },

      // --- PENGURUS: VERIFIKASI PEMBAYARAN (SINKRON TAGIHAN ANGGOTA + ALASAN TOLAK + NOTIFIKASI) ---
      verifikasiPembayaranAction: (id, setujui = true, alasanPenolakan = '') => {
        const state = get()
        if (!['Bendahara', 'Ketua'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Hanya Bendahara atau Ketua yang dapat memverifikasi setoran.' }
        }

        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const item = state.verifikasiPembayaranPending.find((v) => v.id === id)
        const filtered = state.verifikasiPembayaranPending.filter((v) => v.id !== id)
        if (!item) {
          set({ verifikasiPembayaranPending: filtered })
          return { success: false, message: 'Data verifikasi tidak ditemukan.' }
        }

        const matchedMember = state.anggotaList.find(
          (a) => (item.userId && a.id === item.userId) || a.nama === item.nama,
        )
        const targetUid = item.userId || matchedMember?.id
        const isIuranWajib = String(item.jenis || '').toLowerCase().includes('iuran wajib')
        const waktuWib = getTodayDateTimeWib()

        let nextAccData = { ...state.accountData }

        if (!setujui) {
          const alasanFinal = alasanPenolakan.trim() || 'Bukti pembayaran belum sesuai / tidak ditemukan di mutasi kas.'
          if (targetUid) {
            const slice = ensureAccountSlice(nextAccData, targetUid, activePeriode)
            const revertedTagihan = isIuranWajib
              ? slice.tagihanIuran.map((t) => {
                  const matchById = item.tagihanId && t.id === item.tagihanId
                  const matchByPeriode = !item.tagihanId && item.periode && t.periode === item.periode && t.status === 'pending'
                  return matchById || matchByPeriode ? { ...t, status: 'belum' } : t
                })
              : slice.tagihanIuran

            nextAccData[targetUid] = {
              ...slice,
              tagihanIuran: revertedTagihan,
              notifikasi: [
                {
                  id: `n-verif-rej-${Date.now()}`,
                  judul: 'Verifikasi Pembayaran Ditolak',
                  pesan: `${item.jenis} (Rp ${item.jumlah.toLocaleString('id-ID')}) ditolak oleh ${state.currentUser.nama}. Alasan: ${alasanFinal}`,
                  tgl: waktuWib,
                  dibaca: false,
                  link: '/kas',
                },
                ...slice.notifikasi,
              ],
            }
          }

          const syncedAnggota = syncAnggotaStatus(state.anggotaList, nextAccData, activePeriode)
          const logItem = buildAktivitasEntry(state.currentUser, {
            aksi: 'Menolak Verifikasi Setoran',
            detail: `${item.nama} — ${item.jenis} Rp ${item.jumlah.toLocaleString('id-ID')} (Alasan: ${alasanFinal})`,
            kategori: 'Verifikasi',
          })

          set({
            verifikasiPembayaranPending: filtered,
            accountData: nextAccData,
            ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, activePeriode),
            anggotaList: syncedAnggota,
            anggota: syncedAnggota,
            riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
          })
          return { success: true }
        }

        // Disetujui -> tandai tagihan anggota LUNAS, tambah kas, kirim notifikasi ke anggota
        if (targetUid) {
          const slice = ensureAccountSlice(nextAccData, targetUid, activePeriode)
          const updatedTagihan = isIuranWajib
            ? slice.tagihanIuran.map((t) => {
                const matchById = item.tagihanId && t.id === item.tagihanId
                const matchByPeriode = !item.tagihanId && item.periode && t.periode === item.periode && t.status !== 'lunas'
                return matchById || matchByPeriode ? { ...t, status: 'lunas', telat: false } : t
              })
            : slice.tagihanIuran

          nextAccData[targetUid] = {
            ...slice,
            tagihanIuran: updatedTagihan,
            notifikasi: [
              {
                id: `n-verif-ok-${Date.now()}`,
                judul: 'Pembayaran Diverifikasi Lunas',
                pesan: `${item.jenis} sebesar Rp ${item.jumlah.toLocaleString('id-ID')} (${item.buktiRef || item.via}) telah diverifikasi oleh ${state.currentUser.nama}.`,
                tgl: waktuWib,
                dibaca: false,
                link: '/kas',
              },
              ...slice.notifikasi,
            ],
          }
        }

        const syncedAnggota = syncAnggotaStatus(state.anggotaList, nextAccData, activePeriode)
        const nextKasTransaksi = [
          {
            id: `kt-${Date.now()}`,
            bulan: activePeriode,
            tgl: getTodayShortLabel(),
            jenis: 'masuk',
            judul: `Verifikasi Lunas: ${item.jenis} (${item.nama})`,
            kategori: isIuranWajib ? 'Iuran Wajib' : 'Iuran Sukarela',
            nominal: item.jumlah,
            oleh: item.nama,
            buktiRef: item.buktiRef,
          },
          ...state.kasTransaksi,
        ]
        const kasBulan = computeKasBulanIni(nextKasTransaksi, activePeriode)
        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Menyetujui Verifikasi Setoran',
          detail: `${item.nama} — ${item.jenis} Rp ${item.jumlah.toLocaleString('id-ID')} (${item.via})`,
          kategori: 'Verifikasi',
        })

        set({
          verifikasiPembayaranPending: filtered,
          kasSaldo: state.kasSaldo + item.jumlah,
          ...kasBulan,
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, activePeriode),
          anggotaList: syncedAnggota,
          anggota: syncedAnggota,
          kasTransaksi: nextKasTransaksi,
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true }
      },

      // --- PENGURUS: PERSETUJUAN PINJAMAN (CEK SALDO KAS + CAIRKAN KE DOMPET PEMINJAM) ---
      persetujuanPinjamanAction: (id, disetujui = true, alasanPenolakan = '') => {
        const state = get()
        if (state.currentUser?.peran !== 'Ketua') {
          return { success: false, message: 'Hanya Ketua RT 05 yang berwenang menyetujui atau menolak pinjaman.' }
        }

        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const item = state.pengajuanPinjamanPending.find((p) => p.id === id)
        const filtered = state.pengajuanPinjamanPending.filter((p) => p.id !== id)
        if (!item) {
          set({ pengajuanPinjamanPending: filtered })
          return { success: false, message: 'Data pengajuan tidak ditemukan.' }
        }

        const matchedBorrower = state.anggotaList.find(
          (a) => (item.userId && a.id === item.userId) || a.nama === item.nama,
        )
        const borrowerId = item.userId || matchedBorrower?.id
        const tglKeputusan = getTodayShortLabel()
        const waktuWib = getTodayDateTimeWib()
        const statusBaru = disetujui ? 'disetujui' : 'ditolak'

        const tenorBulan = item.tenorBulan || parseInt(item.tenor, 10) || 6
        const sim = hitungSimulasiPinjaman(item.nominal, tenorBulan)

        // Cek saldo kas RT sebelum pencairan!
        if (disetujui && state.kasSaldo < sim.pokok) {
          return {
            success: false,
            message: `Saldo kas RT (Rp ${state.kasSaldo.toLocaleString('id-ID')}) tidak mencukupi untuk mencairkan pinjaman Rp ${sim.pokok.toLocaleString('id-ID')}.`,
          }
        }

        const existingRiwayat = state.riwayatPengajuanPinjaman || []
        const hasInRiwayat = existingRiwayat.some((r) => r.id === id)
        const updatedRiwayat = hasInRiwayat
          ? existingRiwayat.map((r) =>
              r.id === id
                ? {
                    ...r,
                    status: statusBaru,
                    tglKeputusan,
                    diprosesOleh: state.currentUser.nama,
                    alasanPenolakan: !disetujui ? (alasanPenolakan.trim() || '') : undefined,
                  }
                : r,
            )
          : [
              {
                ...item,
                status: statusBaru,
                tglKeputusan,
                diprosesOleh: state.currentUser.nama,
                alasanPenolakan: !disetujui ? (alasanPenolakan.trim() || '') : undefined,
              },
              ...existingRiwayat,
            ]

        if (!disetujui) {
          const alasanText = alasanPenolakan.trim() ? ` Alasan: ${alasanPenolakan.trim()}` : ''
          let nextAccData = { ...state.accountData }
          if (borrowerId) {
            nextAccData = pushNotifToAccounts(
              nextAccData,
              [borrowerId],
              {
                id: `n-loan-rej-${Date.now()}`,
                judul: 'Pengajuan Pinjaman Ditolak',
                pesan: `Pengajuan ${item.jenis} sebesar Rp ${item.nominal.toLocaleString('id-ID')} belum dapat disetujui oleh Ketua RT 05.${alasanText}`,
                tgl: waktuWib,
                dibaca: false,
                link: '/layanan',
              },
              activePeriode,
            )
          }

          const logItem = buildAktivitasEntry(state.currentUser, {
            aksi: 'Menolak Pengajuan Pinjaman',
            detail: `${item.nama} — ${item.jenis} Rp ${item.nominal.toLocaleString('id-ID')}${alasanText}`,
            kategori: 'Pinjaman',
          })

          set({
            pengajuanPinjamanPending: filtered,
            riwayatPengajuanPinjaman: updatedRiwayat,
            accountData: nextAccData,
            ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, activePeriode),
            riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
          })
          return { success: true }
        }

        const nextPeriod = getNextPeriodeLabel(activePeriode)
        const { bln: nextBln, thn: nextThn, idx: nextIdx } = parsePeriodeParts(nextPeriod)
        const nextMonthNum = String((nextIdx >= 0 ? nextIdx : 0) + 1).padStart(2, '0')

        const pinjamanBaru = {
          id: `pj-${Date.now()}`,
          userId: borrowerId || null,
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
          jatuhTempoBerikut: `28 ${nextBln} ${nextThn}`,
          jatuhTempoIso: `${nextThn}-${nextMonthNum}-28`,
        }

        // Cairkan dana LANGSUNG ke dompet peminjam (bukan ke dompet Ketua!)
        let nextAccData = { ...state.accountData }
        if (borrowerId) {
          const borrowerSlice = ensureAccountSlice(nextAccData, borrowerId, activePeriode)
          nextAccData[borrowerId] = {
            ...borrowerSlice,
            dompetSaldo: borrowerSlice.dompetSaldo + sim.pokok,
            transaksi: [
              {
                id: `trx-loan-in-${Date.now()}`,
                icon: '💰',
                bg: 'bg-[#E6F4EE]',
                judul: `Pencairan ${item.jenis}`,
                sub: `${waktuWib} · Disetujui ${state.currentUser.nama}`,
                amount: sim.pokok,
                type: 'in',
                date: new Date().toISOString().split('T')[0],
              },
              ...borrowerSlice.transaksi,
            ],
            notifikasi: [
              {
                id: `n-loan-ok-${Date.now()}`,
                judul: 'Pinjaman Disetujui & Dicairkan',
                pesan: `Dana ${item.jenis} Rp ${sim.pokok.toLocaleString('id-ID')} telah masuk ke saldo dompet Anda. Cicilan Rp ${sim.cicilanPerBulan.toLocaleString('id-ID')}/bln (${sim.tenor} bln).`,
                tgl: waktuWib,
                dibaca: false,
                link: '/dompet',
              },
              ...borrowerSlice.notifikasi,
            ],
          }
        }

        const nextKasTransaksi = [
          {
            id: `kt-${Date.now()}`,
            bulan: activePeriode,
            tgl: tglKeputusan,
            jenis: 'keluar',
            judul: `Pencairan ${item.jenis} ke ${item.nama}`,
            kategori: 'Pembiayaan',
            alokasi: `Pinjaman ${item.nama}`,
            nominal: sim.pokok,
            oleh: state.currentUser.nama,
            disetujui: true,
          },
          ...state.kasTransaksi,
        ]
        const kasBulan = computeKasBulanIni(nextKasTransaksi, activePeriode)
        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Menyetujui & Mencairkan Pinjaman',
          detail: `${item.nama} — Rp ${sim.pokok.toLocaleString('id-ID')} (${sim.tenor} bln, masuk dompet peminjam)`,
          kategori: 'Pinjaman',
        })

        set({
          pengajuanPinjamanPending: filtered,
          riwayatPengajuanPinjaman: updatedRiwayat,
          kasSaldo: state.kasSaldo - sim.pokok,
          ...kasBulan,
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, activePeriode),
          pinjamanList: [pinjamanBaru, ...state.pinjamanList],
          kasTransaksi: nextKasTransaksi,
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true }
      },

      // Aliases untuk aksi pengurus
      verifikasiPembayaran: (id, setujui = true, alasan = '') =>
        get().verifikasiPembayaranAction(id, setujui, alasan),
      setujuiPengajuanPinjaman: (id) => get().persetujuanPinjamanAction(id, true),
      tolakPengajuanPinjaman: (id, alasan = '') => get().persetujuanPinjamanAction(id, false, alasan),

      // --- PENGURUS: INPUT KAS KELUAR (TERHUBUNG KE KEGIATAN / DANA SOSIAL & REALISASI RAB) ---
      inputKasKeluar: (data) => {
        const state = get()
        if (!['Bendahara', 'Ketua'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Hanya Bendahara atau Ketua yang dapat mencatat kas keluar.' }
        }

        const nom = Number(data.nominal)
        if (!Number.isFinite(nom) || nom <= 0) {
          return { success: false, message: 'Nominal pengeluaran tidak valid.' }
        }
        if (state.kasSaldo < nom) {
          return {
            success: false,
            message: `Saldo kas RT (Rp ${state.kasSaldo.toLocaleString('id-ID')}) tidak mencukupi.`,
          }
        }

        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const tglShort = getTodayShortLabel()

        const matchedKegiatan = data.kegiatanId
          ? state.kegiatanList.find((k) => k.id === data.kegiatanId)
          : state.kegiatanList.find((k) => k.nama === data.kegiatanTerkait)
        const matchedSosial = !matchedKegiatan
          ? (data.sosialId
              ? state.sosialList.find((s) => s.id === data.sosialId)
              : state.sosialList.find((s) => s.nama === data.kegiatanTerkait))
          : null

        const alokasiLabel =
          matchedKegiatan?.nama ||
          matchedSosial?.nama ||
          data.kegiatanTerkait ||
          'Kas Umum RT 05'

        const updatedKegiatan = matchedKegiatan
          ? state.kegiatanList.map((k) =>
              k.id === matchedKegiatan.id ? { ...k, realisasi: (k.realisasi || 0) + nom } : k,
            )
          : state.kegiatanList

        const updatedSosial = matchedSosial
          ? state.sosialList.map((s) =>
              s.id === matchedSosial.id ? { ...s, tersalurkan: (s.tersalurkan || 0) + nom } : s,
            )
          : state.sosialList

        const itemBaru = {
          id: `kt-${Date.now()}`,
          bulan: activePeriode,
          tgl: tglShort,
          jenis: 'keluar',
          judul: data.keperluan,
          kategori: matchedKegiatan ? 'Kegiatan' : matchedSosial ? 'Dana Sosial' : (data.kategori || 'Operasional'),
          alokasi: alokasiLabel,
          kegiatanId: matchedKegiatan?.id || null,
          sosialId: matchedSosial?.id || null,
          nominal: nom,
          oleh: state.currentUser.nama,
          nota: data.nota || 'Nota-Pengeluaran.jpg',
          disetujui: true,
        }

        const pendingEntry = {
          id: `kkp-${Date.now()}`,
          keperluan: data.keperluan,
          nominal: nom,
          alokasi: alokasiLabel,
          kegiatanId: matchedKegiatan?.id || null,
          diajukanOleh: state.currentUser.nama,
          nota: data.nota || 'Nota-Pengeluaran.jpg',
          tgl: tglShort,
        }

        const nextKasTransaksi = [itemBaru, ...state.kasTransaksi]
        const kasBulan = computeKasBulanIni(nextKasTransaksi, activePeriode)
        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Mencatat Kas Keluar',
          detail: `${data.keperluan} sebesar Rp ${nom.toLocaleString('id-ID')} (Alokasi: ${alokasiLabel})`,
          kategori: 'Kas',
        })

        set({
          kasSaldo: state.kasSaldo - nom,
          ...kasBulan,
          kegiatanList: updatedKegiatan,
          sosialList: updatedSosial,
          kasTransaksi: nextKasTransaksi,
          kasKeluarPending: [pendingEntry, ...state.kasKeluarPending],
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true, alokasi: alokasiLabel }
      },

      // --- PENGURUS: MODE BANTUAN TUNAI (SINKRON MELUNASI TAGIHAN ANGGOTA) ---
      catatBantuanTunai: (anggotaId, nominal, jenis = 'Iuran Wajib', keterangan = '', tagihanIdOpt = null) => {
        const state = get()
        if (!['Bendahara', 'Ketua'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Hanya Bendahara atau Ketua yang dapat mencatat bantuan tunai.' }
        }

        const nom = Number(nominal)
        if (!Number.isFinite(nom) || nom <= 0) {
          return { success: false, message: 'Nominal setoran tunai tidak valid.' }
        }

        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const targetAnggota = state.anggotaList.find((a) => a.id === anggotaId)
        const nama = targetAnggota ? targetAnggota.nama : 'Anggota'
        const isIuranWajib = jenis === 'Iuran Wajib'
        const isArisan = jenis === 'Arisan'
        const waktuWib = getTodayDateTimeWib()

        let nextAccData = { ...state.accountData }
        let paidTagihanId = null
        let paidTagihanJudul = jenis

        if (isIuranWajib && targetAnggota) {
          const slice = ensureAccountSlice(nextAccData, anggotaId, activePeriode)
          const targetBill =
            (tagihanIdOpt && slice.tagihanIuran.find((t) => t.id === tagihanIdOpt && t.status !== 'lunas')) ||
            slice.tagihanIuran.find((t) => t.periode === activePeriode && t.status !== 'lunas') ||
            slice.tagihanIuran.find((t) => t.status !== 'lunas')

          const updatedTagihan = targetBill
            ? slice.tagihanIuran.map((t) =>
                t.id === targetBill.id ? { ...t, status: 'lunas', telat: false } : t,
              )
            : slice.tagihanIuran

          paidTagihanId = targetBill?.id || null
          paidTagihanJudul = targetBill?.judul || `Iuran Wajib ${activePeriode}`

          nextAccData[anggotaId] = {
            ...slice,
            tagihanIuran: updatedTagihan,
            notifikasi: [
              {
                id: `n-cash-${Date.now()}`,
                judul: 'Setoran Tunai Tercatat Lunas',
                pesan: `${paidTagihanJudul} (Rp ${nom.toLocaleString('id-ID')}) diterima tunai oleh ${state.currentUser.nama}. Tagihan Anda sudah lunas.`,
                tgl: waktuWib,
                dibaca: false,
                link: '/kas',
              },
              ...slice.notifikasi,
            ],
          }
        } else if (targetAnggota) {
          nextAccData = pushNotifToAccounts(
            nextAccData,
            [anggotaId],
            {
              id: `n-cash-${Date.now()}`,
              judul: `Setoran Tunai ${jenis} Tercatat`,
              pesan: `Setoran tunai ${jenis} Rp ${nom.toLocaleString('id-ID')} dicatat oleh ${state.currentUser.nama}.`,
              tgl: waktuWib,
              dibaca: false,
              link: isArisan ? '/layanan/arisan' : '/kas',
            },
            activePeriode,
          )
        }

        let updatedArisan = state.arisan
        if (isArisan && !state.arisan.sudahDiundiPeriodeIni) {
          const pesertaArisan = state.arisan.peserta.find((p) => p.nama === nama)
          if (pesertaArisan && !pesertaArisan.lunas) {
            const nextPeserta = state.arisan.peserta.map((p) =>
              p.nama === nama ? { ...p, lunas: true } : p,
            )
            const totalLunas = nextPeserta.filter((p) => p.lunas).length
            updatedArisan = {
              ...state.arisan,
              pot: totalLunas * state.arisan.nominalSetoran,
              peserta: nextPeserta,
            }
          }
        }

        const syncedAnggota = syncAnggotaStatus(state.anggotaList, nextAccData, activePeriode)
        const cleanedPending = paidTagihanId
          ? state.verifikasiPembayaranPending.filter(
              (v) => !(v.userId === anggotaId && v.tagihanId === paidTagihanId),
            )
          : state.verifikasiPembayaranPending

        const catatanSuffix = keterangan?.trim() ? ` (${keterangan.trim()})` : ''
        const newKasTrx = {
          id: `kt-${Date.now()}`,
          bulan: activePeriode,
          tgl: getTodayShortLabel(),
          jenis: 'masuk',
          judul: `[Tunai] ${paidTagihanJudul} - ${nama}${catatanSuffix}`,
          kategori: jenis,
          nominal: nom,
          oleh: `${state.currentUser.peran} (${nama})`,
        }

        const nextKasTransaksi = [newKasTrx, ...state.kasTransaksi]
        const kasBulan = computeKasBulanIni(nextKasTransaksi, activePeriode)
        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Mencatat Bantuan Tunai',
          detail: `${nama} — ${paidTagihanJudul} Rp ${nom.toLocaleString('id-ID')}${catatanSuffix}`,
          kategori: 'Kas',
        })

        set({
          kasSaldo: state.kasSaldo + nom,
          ...kasBulan,
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, activePeriode),
          anggotaList: syncedAnggota,
          anggota: syncedAnggota,
          arisan: updatedArisan,
          verifikasiPembayaranPending: cleanedPending,
          kasTransaksi: nextKasTransaksi,
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true, paidTagihanId }
      },

      // --- PENGURUS: BUAT TAGIHAN BULANAN BARU (DINAMIS, TIDAK TERKUNCI DESEMBER 2026) ---
      buatTagihanBulanan: ({ bulanLabel, nominal = 10000, jatuhTempo } = {}) => {
        const state = get()
        if (!['Ketua', 'Bendahara'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Hanya Ketua atau Bendahara yang dapat membuat tagihan bulanan.' }
        }

        const targetPeriode = (bulanLabel || '').trim() || getNextPeriodeLabel(state.periodeAktif)
        const nom = Number(nominal)
        if (!Number.isFinite(nom) || nom <= 0) {
          return { success: false, message: 'Nominal tagihan bulanan tidak valid.' }
        }

        const { bln, thn } = parsePeriodeParts(targetPeriode)
        const dueLabel = (jatuhTempo || '').trim() || `28 ${bln} ${thn}`
        const slug = `${bln.toLowerCase()}${thn.slice(-2)}`

        // Cek apakah periode sudah pernah diterbitkan
        const sampleSlice = ensureAccountSlice(state.accountData, state.anggotaList[0]?.id || 'u1', state.periodeAktif)
        if (sampleSlice.tagihanIuran.some((t) => t.periode === targetPeriode)) {
          return { success: false, message: `Tagihan untuk periode ${targetPeriode} sudah pernah diterbitkan.` }
        }

        const waktuWib = getTodayDateTimeWib()
        const nextAccData = { ...state.accountData }
        let createdCount = 0

        for (const member of state.anggotaList) {
          if (!member.aktif) continue
          const slice = ensureAccountSlice(nextAccData, member.id, state.periodeAktif)
          // Tandai tagihan bulan sebelumnya yang masih belum lunas sebagai telat
          const agedBills = slice.tagihanIuran.map((t) =>
            t.status === 'belum' ? { ...t, telat: true } : t,
          )
          const newBill = {
            id: `t-${member.id}-${slug}`,
            periode: targetPeriode,
            bln,
            thn,
            judul: `Iuran Wajib ${targetPeriode}`,
            nominal: nom,
            jatuhTempo: dueLabel,
            status: 'belum',
            telat: false,
          }
          nextAccData[member.id] = {
            ...slice,
            tagihanIuran: [newBill, ...agedBills],
            notifikasi: [
              {
                id: `n-bill-${member.id}-${Date.now()}`,
                judul: `Tagihan ${targetPeriode} Terbit`,
                pesan: `Iuran wajib ${targetPeriode} sebesar Rp ${nom.toLocaleString('id-ID')} jatuh tempo ${dueLabel}.`,
                tgl: waktuWib,
                dibaca: false,
                link: '/kas',
              },
              ...slice.notifikasi,
            ],
          }
          createdCount++
        }

        const nextPeriodeTersedia = state.periodeTersedia.includes(targetPeriode)
          ? state.periodeTersedia
          : [targetPeriode, ...state.periodeTersedia]
        const syncedAnggota = syncAnggotaStatus(state.anggotaList, nextAccData, targetPeriode)
        const kasBulan = computeKasBulanIni(state.kasTransaksi, targetPeriode)
        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Menerbitkan Tagihan Bulanan',
          detail: `${targetPeriode} sebesar Rp ${nom.toLocaleString('id-ID')} untuk ${createdCount} warga aktif (JT: ${dueLabel})`,
          kategori: 'Tagihan',
        })

        set({
          periodeAktif: targetPeriode,
          periodeTersedia: nextPeriodeTersedia,
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, targetPeriode),
          anggotaList: syncedAnggota,
          anggota: syncedAnggota,
          ...kasBulan,
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true, periode: targetPeriode, count: createdCount }
      },

      // --- PENGURUS: KIRIM PENGINGAT TUNGGAKAN KE ANGGOTA ---
      kirimPengingatTunggakan: (anggotaIds, periodeLabel) => {
        const state = get()
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Akses khusus pengurus RT 05.' }
        }
        const ids = Array.isArray(anggotaIds) ? anggotaIds : [anggotaIds]
        const targetPeriode = periodeLabel || state.periodeAktif
        const waktuWib = getTodayDateTimeWib()
        const nextPengingat = { ...(state.pengingatTerkirim || {}) }
        let nextAccData = { ...state.accountData }
        const remindedNames = []

        for (const uid of ids) {
          const member = state.anggotaList.find((a) => a.id === uid)
          if (!member) continue
          const slice = ensureAccountSlice(nextAccData, uid, state.periodeAktif)
          const unpaidBill = slice.tagihanIuran.find(
            (t) => t.periode === targetPeriode && t.status === 'belum',
          )
          const nominalText = unpaidBill ? ` sebesar Rp ${unpaidBill.nominal.toLocaleString('id-ID')}` : ''

          nextAccData[uid] = {
            ...slice,
            notifikasi: [
              {
                id: `n-remind-${uid}-${Date.now()}`,
                judul: `Pengingat Iuran ${targetPeriode}`,
                pesan: `Halo ${member.nama}, mohon segera melunasi Iuran Wajib ${targetPeriode}${nominalText}. Dikirim oleh ${state.currentUser.nama} (${state.currentUser.peran}).`,
                tgl: waktuWib,
                dibaca: false,
                link: '/kas',
              },
              ...slice.notifikasi,
            ],
          }
          nextPengingat[`${uid}:${targetPeriode}`] = waktuWib
          remindedNames.push(member.nama)
        }

        if (remindedNames.length === 0) {
          return { success: false, message: 'Tidak ada warga penunggak yang dipilih.' }
        }

        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Mengirim Pengingat Tunggakan',
          detail: `${targetPeriode} ke ${remindedNames.length > 2 ? `${remindedNames.length} warga` : remindedNames.join(', ')}`,
          kategori: 'Pengingat',
        })

        set({
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, state.periodeAktif),
          pengingatTerkirim: nextPengingat,
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true, count: remindedNames.length }
      },

      // --- PENGURUS: KIRIM PENGINGAT CICILAN PINJAMAN ---
      kirimPengingatCicilan: (pinjamanId) => {
        const state = get()
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Akses khusus pengurus RT 05.' }
        }
        const loan = state.pinjamanList.find((p) => p.id === pinjamanId)
        if (!loan) return { success: false, message: 'Pinjaman tidak ditemukan.' }

        const member = state.anggotaList.find(
          (a) => (loan.userId && a.id === loan.userId) || a.nama === loan.pemilikNama,
        )
        const targetUid = loan.userId || member?.id
        const waktuWib = getTodayDateTimeWib()
        let nextAccData = { ...state.accountData }

        if (targetUid) {
          nextAccData = pushNotifToAccounts(
            nextAccData,
            [targetUid],
            {
              id: `n-loan-rem-${Date.now()}`,
              judul: 'Pengingat Cicilan Pinjaman',
              pesan: `Cicilan ke-${loan.cicilanKe} untuk ${loan.judul} sebesar Rp ${loan.cicilanPerBulan.toLocaleString('id-ID')} jatuh tempo ${loan.jatuhTempoBerikut}.`,
              tgl: waktuWib,
              dibaca: false,
              link: '/layanan',
            },
            state.periodeAktif,
          )
        }

        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Mengirim Pengingat Cicilan',
          detail: `${loan.pemilikNama} — ${loan.judul} (Cicilan ke-${loan.cicilanKe}/${loan.totalCicilan})`,
          kategori: 'Pinjaman',
        })

        set({
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, state.periodeAktif),
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true }
      },

      // --- PENGURUS: KELOLA PENGUMUMAN & RAPAT ---
      tambahPengumuman: ({ judul, tanggal, lokasi, isi, kategori = 'Rapat' }) => {
        const state = get()
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Akses khusus pengurus RT 05.' }
        }
        if (!judul?.trim() || !isi?.trim()) {
          return { success: false, message: 'Judul dan isi pengumuman wajib diisi.' }
        }

        const item = {
          id: `pg-${Date.now()}`,
          judul: judul.trim(),
          tanggal: (tanggal || '').trim() || getTodayShortLabel(),
          lokasi: (lokasi || '').trim() || 'Balai RW 02 Tarunesha',
          isi: isi.trim(),
          kategori,
          dibuatOleh: state.currentUser.nama,
          peranPembuat: state.currentUser.peran,
          tglDibuat: getTodayShortLabel(),
        }

        const allIds = state.anggotaList.filter((a) => a.aktif).map((a) => a.id)
        const nextAccData = pushNotifToAccounts(
          state.accountData,
          allIds,
          {
            id: `n-pg-${Date.now()}`,
            judul: `${kategori}: ${item.judul}`,
            pesan: `${item.tanggal} · ${item.lokasi}. ${item.isi}`,
            tgl: getTodayDateTimeWib(),
            dibaca: false,
            link: '/beranda',
          },
          state.periodeAktif,
        )

        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: `Membuat ${kategori}`,
          detail: `${item.judul} (${item.tanggal})`,
          kategori: 'Pengumuman',
        })

        set({
          pengumumanList: [item, ...(state.pengumumanList || [])],
          accountData: nextAccData,
          ...mirrorAccountToTopLevel(nextAccData, state.currentUser.id, state.periodeAktif),
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true, item }
      },

      updatePengumuman: (id, data) => {
        const state = get()
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Akses khusus pengurus RT 05.' }
        }
        const updated = (state.pengumumanList || []).map((p) =>
          p.id === id
            ? {
                ...p,
                judul: (data.judul ?? p.judul).trim(),
                tanggal: (data.tanggal ?? p.tanggal).trim(),
                lokasi: (data.lokasi ?? p.lokasi).trim(),
                isi: (data.isi ?? p.isi).trim(),
                kategori: data.kategori ?? p.kategori,
              }
            : p,
        )
        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Memperbarui Pengumuman',
          detail: `${data.judul || 'Pengumuman RT 05'}`,
          kategori: 'Pengumuman',
        })
        set({
          pengumumanList: updated,
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true }
      },

      hapusPengumuman: (id) => {
        const state = get()
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Akses khusus pengurus RT 05.' }
        }
        const target = (state.pengumumanList || []).find((p) => p.id === id)
        const filtered = (state.pengumumanList || []).filter((p) => p.id !== id)
        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Menghapus Pengumuman',
          detail: target?.judul || 'Pengumuman',
          kategori: 'Pengumuman',
        })
        set({
          pengumumanList: filtered,
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true }
      },

      // --- PENGURUS: KELOLA ANGGOTA (BATASI PENETAPAN PERAN PENGURUS HANYA UNTUK KETUA) ---
      toggleAnggotaAktif: (anggotaId) => {
        const state = get()
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(state.currentUser?.peran)) {
          return { success: false, message: 'Akses khusus pengurus RT 05.' }
        }
        const target = state.anggotaList.find((a) => a.id === anggotaId)
        if (!target) return { success: false, message: 'Anggota tidak ditemukan.' }
        if (target.peran === 'Ketua' && state.currentUser.peran !== 'Ketua') {
          return { success: false, message: 'Hanya Ketua yang dapat mengubah status akun Ketua.' }
        }

        const updated = state.anggotaList.map((a) =>
          a.id === anggotaId ? { ...a, aktif: !a.aktif } : a,
        )
        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: target.aktif ? 'Menonaktifkan Anggota' : 'Mengaktifkan Anggota',
          detail: `${target.nama} (${target.peran})`,
          kategori: 'Anggota',
        })

        set({
          anggotaList: updated,
          anggota: updated,
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true }
      },

      tambahAnggota: (anggotaBaru) => {
        const state = get()
        const rolePengurus = state.currentUser?.peran
        if (!['Ketua', 'Bendahara', 'Sekretaris'].includes(rolePengurus)) {
          return { success: false, message: 'Akses khusus pengurus RT 05.' }
        }

        const requestedRole = anggotaBaru.peran || 'Anggota'
        if (rolePengurus !== 'Ketua' && requestedRole !== 'Anggota') {
          return {
            success: false,
            message: 'Hanya Ketua RT 05 yang berwenang menetapkan peran pengurus (Ketua/Bendahara/Sekretaris).',
          }
        }

        const newId = `u-${Date.now()}`
        const activePeriode = state.periodeAktif || CURRENT_BULAN_LABEL
        const nextItem = {
          id: newId,
          nama: anggotaBaru.nama,
          peran: requestedRole,
          noHp: anggotaBaru.noHp,
          aktif: true,
          statusIuran: 'belum',
        }

        const nextAccData = {
          ...state.accountData,
          [newId]: ensureAccountSlice(state.accountData, newId, activePeriode),
        }
        const updated = [...state.anggotaList, nextItem]
        const logItem = buildAktivitasEntry(state.currentUser, {
          aksi: 'Menambah Anggota Baru',
          detail: `${nextItem.nama} sebagai ${nextItem.peran}`,
          kategori: 'Anggota',
        })

        set({
          accountData: nextAccData,
          anggotaList: updated,
          anggota: updated,
          riwayatAktivitas: [logItem, ...state.riwayatAktivitas],
        })
        return { success: true, anggota: nextItem }
      },

      // --- NOTIFIKASI (PER AKUN) ---
      markAllNotifAsRead: () => set((state) => {
        const uid = state.currentUser.id
        const slice = ensureAccountSlice(state.accountData, uid, state.periodeAktif)
        const updatedNotif = slice.notifikasi.map((n) => ({ ...n, dibaca: true }))
        const nextAccData = {
          ...state.accountData,
          [uid]: {
            ...slice,
            notifikasi: updatedNotif,
          },
        }
        return {
          accountData: nextAccData,
          notifikasi: updatedNotif,
        }
      }),

      resetStateKeAwal: () => {
        localStorage.removeItem('patungan-bank-storage')
        window.location.reload()
      },
    }),
    {
      name: 'patungan-bank-storage',
      version: 3,
      migrate: (persistedState, version) => {
        if (!persistedState || version < 3) {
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
