import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Users,
  ShieldCheck,
  Landmark,
  AlertTriangle,
  ClipboardCheck,
  Sprout,
  PlusCircle,
  Banknote,
  CheckCircle2,
  Check,
  X,
  FileText,
  CalendarPlus,
  ChevronRight,
  BellRing,
  Megaphone,
  Dices,
  RotateCcw,
  HeartHandshake,
  History,
  Eye,
  Pencil,
  Trash2,
  Receipt,
  Clock,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import RoleGuard from '../../components/RoleGuard'
import { rp, shortRp } from '../../lib/format'
import { useBankStore, getNextPeriodeLabel, CURRENT_BULAN_LABEL } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

const REJECT_PRESETS = [
  'Nominal tidak sesuai tagihan',
  'Mutasi transfer belum masuk ke kas RT',
  'Bukti pembayaran buram / tidak terbaca',
]

function getLoanLateStatus(loan) {
  if (loan.status === 'Lunas' || loan.sisaPokok <= 0) {
    return { label: 'Lunas', tone: 'brand' }
  }
  if (!loan.jatuhTempoIso) return { label: 'Lancar', tone: 'brand' }
  const todayIso = new Date().toISOString().split('T')[0]
  if (loan.jatuhTempoIso < todayIso) {
    return { label: 'Terlambat', tone: 'danger' }
  }
  if (loan.jatuhTempoIso === todayIso) {
    return { label: 'Jatuh Tempo Hari Ini', tone: 'accent' }
  }
  return { label: 'Lancar', tone: 'brand' }
}

export default function PanelPengurus() {
  const navigate = useNavigate()
  const {
    currentUser = {},
    kasSaldo = 0,
    periodeAktif = CURRENT_BULAN_LABEL,
    periodeTersedia = [],
    accountData = {},
    verifikasiPembayaranPending = [],
    pengajuanPinjamanPending = [],
    pinjamanList = [],
    kasKeluarPending = [],
    anggotaList = [],
    arisan,
    kegiatanList = [],
    sosialList = [],
    pengumumanList = [],
    pengingatTerkirim = {},
    riwayatAktivitas = [],
    verifikasiPembayaranAction,
    persetujuanPinjamanAction,
    buatTagihanBulanan,
    kirimPengingatTunggakan,
    kirimPengingatCicilan,
    tambahPengumuman,
    updatePengumuman,
    hapusPengumuman,
    bayarArisan,
    simpanPemenangArisan,
    mulaiPeriodeArisanBaru,
    tambahDanaSosial,
  } = useBankStore()
  const { isEn, t, trRole, trText } = useI18n()

  const [activeTab, setActiveTab] = useState('antrean')
  const [pesanSukses, setPesanSukses] = useState('')
  const [pesanError, setPesanError] = useState('')

  // Modal Detail Verifikasi & Penolakan
  const [detailVerif, setDetailVerif] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null) // { kind: 'verif' | 'loan', item }
  const [rejectReason, setRejectReason] = useState('')

  // Tagihan Bulanan & Daftar Penunggak
  const [selectedPeriode, setSelectedPeriode] = useState(periodeAktif)
  const [showModalTagihan, setShowModalTagihan] = useState(false)
  const [newBillPeriode, setNewBillPeriode] = useState(() => getNextPeriodeLabel(periodeAktif))
  const [newBillNominal, setNewBillNominal] = useState('10000')
  const [newBillDue, setNewBillDue] = useState('')

  // Pengumuman & Rapat Modal
  const [showModalPengumuman, setShowModalPengumuman] = useState(false)
  const [editPengumumanId, setEditPengumumanId] = useState(null)
  const [pgJudul, setPgJudul] = useState('')
  const [pgTanggal, setPgTanggal] = useState('')
  const [pgLokasi, setPgLokasi] = useState('')
  const [pgIsi, setPgIsi] = useState('')
  const [pgKategori, setPgKategori] = useState('Rapat')

  // Dana Sosial Modal
  const [showModalSosial, setShowModalSosial] = useState(false)
  const [dsNama, setDsNama] = useState('')
  const [dsTarget, setDsTarget] = useState('300000')
  const [dsPenerima, setDsPenerima] = useState('')
  const [dsAlasan, setDsAlasan] = useState('')

  const currentPeran = currentUser?.peran || 'Anggota'
  const isKetua = currentPeran === 'Ketua'
  const canManageKas = ['Bendahara', 'Ketua'].includes(currentPeran)

  const notifyOk = (msg) => {
    setPesanError('')
    setPesanSukses(msg)
    setTimeout(() => setPesanSukses(''), 2800)
  }

  const notifyErr = (msg) => {
    setPesanSukses('')
    setPesanError(msg)
    setTimeout(() => setPesanError(''), 3200)
  }

  // Hitung penunggak per bulan yang dipilih
  const penunggakBulanIni = useMemo(() => {
    const targetPeriod = selectedPeriode || periodeAktif
    return anggotaList
      .filter((a) => a.aktif)
      .map((member) => {
        const acc = accountData[member.id]
        const bill = acc?.tagihanIuran?.find((b) => b.periode === targetPeriod)
        return { member, bill }
      })
      .filter(({ bill }) => bill && bill.status === 'belum')
  }, [anggotaList, accountData, selectedPeriode, periodeAktif])

  const penunggakPeriodeAktifCount = useMemo(() => {
    return anggotaList.filter((a) => a.aktif && a.statusIuran !== 'lunas').length
  }, [anggotaList])

  const activeLoans = useMemo(
    () => pinjamanList.filter((p) => p.status !== 'Lunas' && p.sisaPokok > 0),
    [pinjamanList],
  )
  const totalSisaPinjaman = useMemo(
    () => activeLoans.reduce((sum, p) => sum + Number(p.sisaPokok || 0), 0),
    [activeLoans],
  )

  // ── HANDLERS ──
  const handleVerifApprove = (id) => {
    const res = verifikasiPembayaranAction(id, true)
    if (res && res.success === false) {
      notifyErr(res.message)
      return
    }
    setDetailVerif(null)
    notifyOk(t('admin.verifiedSuccess'))
  }

  const openRejectModal = (kind, item) => {
    setDetailVerif(null)
    setRejectTarget({ kind, item })
    setRejectReason('')
  }

  const handleConfirmReject = (e) => {
    e.preventDefault()
    if (!rejectTarget) return
    const { kind, item } = rejectTarget
    const res =
      kind === 'verif'
        ? verifikasiPembayaranAction(item.id, false, rejectReason)
        : persetujuanPinjamanAction(item.id, false, rejectReason)

    setRejectTarget(null)
    setRejectReason('')
    if (res && res.success === false) {
      notifyErr(res.message)
      return
    }
    notifyOk(kind === 'verif' ? t('admin.verifiedRejected') : t('admin.loanRejectedMsg'))
  }

  const handleApproveLoan = (id) => {
    const res = persetujuanPinjamanAction(id, true)
    if (res && res.success === false) {
      notifyErr(res.message)
      return
    }
    notifyOk(
      isEn
        ? 'Loan approved and disbursed directly to borrower wallet.'
        : 'Pinjaman disetujui dan langsung cair ke dompet peminjam.',
    )
  }

  const handleTerbitkanTagihan = (e) => {
    e.preventDefault()
    const res = buatTagihanBulanan({
      bulanLabel: newBillPeriode,
      nominal: Number(newBillNominal),
      jatuhTempo: newBillDue,
    })
    if (res && res.success === false) {
      notifyErr(res.message)
      return
    }
    setSelectedPeriode(res.periode)
    setNewBillPeriode(getNextPeriodeLabel(res.periode))
    setNewBillDue('')
    setShowModalTagihan(false)
    notifyOk(
      isEn
        ? `Issued ${res.periode} bills for ${res.count} active residents.`
        : `Tagihan ${res.periode} berhasil diterbitkan untuk ${res.count} warga aktif.`,
    )
  }

  const handleIngatkanWarga = (ids) => {
    const targetPeriod = selectedPeriode || periodeAktif
    const res = kirimPengingatTunggakan(ids, targetPeriod)
    if (res && res.success === false) {
      notifyErr(res.message)
      return
    }
    notifyOk(
      isEn
        ? `Reminder sent to ${res.count} resident(s) for ${targetPeriod}.`
        : `Pengingat iuran ${targetPeriod} terkirim ke ${res.count} warga.`,
    )
  }

  const openCreatePengumuman = () => {
    setEditPengumumanId(null)
    setPgJudul('')
    setPgTanggal('')
    setPgLokasi('Balai RW 02 Tarunesha')
    setPgIsi('')
    setPgKategori('Rapat')
    setShowModalPengumuman(true)
  }

  const openEditPengumuman = (pg) => {
    setEditPengumumanId(pg.id)
    setPgJudul(pg.judul)
    setPgTanggal(pg.tanggal)
    setPgLokasi(pg.lokasi)
    setPgIsi(pg.isi)
    setPgKategori(pg.kategori || 'Rapat')
    setShowModalPengumuman(true)
  }

  const handleSavePengumuman = (e) => {
    e.preventDefault()
    const payload = {
      judul: pgJudul,
      tanggal: pgTanggal,
      lokasi: pgLokasi,
      isi: pgIsi,
      kategori: pgKategori,
    }
    const res = editPengumumanId
      ? updatePengumuman(editPengumumanId, payload)
      : tambahPengumuman(payload)

    if (res && res.success === false) {
      notifyErr(res.message)
      return
    }
    setShowModalPengumuman(false)
    notifyOk(
      editPengumumanId
        ? (isEn ? 'Announcement updated.' : 'Pengumuman berhasil diperbarui.')
        : (isEn ? 'Announcement published to all residents.' : 'Pengumuman dipublikasikan ke seluruh warga.'),
    )
  }

  const handleDeletePengumuman = (id) => {
    const res = hapusPengumuman(id)
    if (res && res.success === false) {
      notifyErr(res.message)
      return
    }
    notifyOk(isEn ? 'Announcement removed.' : 'Pengumuman berhasil dihapus.')
  }

  const handleKocokArisanCepat = () => {
    if (!arisan) return
    const eligible = arisan.peserta.filter((p) => !p.sudahMenang && p.lunas)
    const fallback = arisan.peserta.filter((p) => !p.sudahMenang)
    const pool = eligible.length > 0 ? eligible : fallback
    if (pool.length === 0) {
      notifyErr('Semua peserta sudah menang. Mulai periode baru.')
      return
    }
    const picked = pool[Math.floor(Math.random() * pool.length)]
    const res = simpanPemenangArisan(picked.nama, arisan.pot)
    if (res && res.success === false) {
      notifyErr(res.message)
      return
    }
    notifyOk(`Pemenang arisan ${arisan.periode}: ${picked.nama} (${rp(res.winner.jumlah)} masuk dompet).`)
  }

  const handlePeriodeArisanBaru = () => {
    const res = mulaiPeriodeArisanBaru()
    if (res && res.success === false) {
      notifyErr(res.message)
      return
    }
    notifyOk(`Periode arisan baru (${res.periode}) berhasil dimulai.`)
  }

  const handleTandaiArisanLunas = (nama) => {
    const res = bayarArisan(nama)
    if (res && res.success === false) {
      notifyErr(res.message)
      return
    }
    notifyOk(`Setoran arisan ${nama} ditandai lunas.`)
  }

  const handleCreateDanaSosial = (e) => {
    e.preventDefault()
    const res = tambahDanaSosial({
      nama: dsNama,
      target: Number(dsTarget),
      penerima: dsPenerima,
      alasan: dsAlasan,
    })
    if (res && res.success === false) {
      notifyErr(res.message)
      return
    }
    setDsNama('')
    setDsTarget('300000')
    setDsPenerima('')
    setDsAlasan('')
    setShowModalSosial(false)
    notifyOk(isEn ? 'Social fund campaign opened.' : 'Program dana sosial berhasil dibuka.')
  }

  const antreanCount = verifikasiPembayaranPending.length + pengajuanPinjamanPending.length
  const tabs = [
    { key: 'antrean', label: isEn ? 'Queue' : 'Antrean', count: antreanCount },
    { key: 'tagihan', label: isEn ? 'Billing' : 'Tagihan', count: penunggakPeriodeAktifCount },
    { key: 'pinjaman', label: isEn ? 'Loans' : 'Pinjaman', count: activeLoans.length },
    { key: 'program', label: isEn ? 'Programs' : 'Program', count: pengumumanList.length },
    { key: 'aktivitas', label: isEn ? 'Log' : 'Aktivitas', count: riwayatAktivitas.length },
  ]

  const arisanPesertaLunas = arisan?.peserta?.filter((p) => p.lunas) || []
  const arisanPesertaBelum = arisan?.peserta?.filter((p) => !p.lunas) || []
  const arisanTargetPot = (arisan?.peserta?.length || 0) * (arisan?.nominalSetoran || 50000)

  return (
    <RoleGuard allowedRoles={['Ketua', 'Bendahara', 'Sekretaris']} title={t('admin.title')}>
      <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pb-24">
        {/* ── HEADER KHUSUS PENGURUS ── */}
        <div className="bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] pt-12 pb-5 px-5 text-white rounded-b-[28px]">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => navigate('/beranda')}
              aria-label={t('admin.backHome')}
              title={t('admin.backHome')}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white active:scale-90 transition-all"
            >
              <ArrowLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/pengurus/anggota')}
              className="h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 pl-3 pr-2.5 text-[11px] font-semibold text-white flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <Users aria-hidden="true" className="w-3.5 h-3.5 text-[#F4BC52] stroke-[2.1]" />
              <span>{t('admin.manageMembers')}</span>
              <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 text-white/65 stroke-[2.2]" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 text-[#F4BC52]">
              <ShieldCheck aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
              <span className="text-[11px] font-bold uppercase tracking-wider">
                {t('admin.badge', { role: trRole(currentPeran) })}
              </span>
            </div>
            <span className="text-[10px] font-bold bg-white/10 border border-white/15 text-[var(--hero-muted)] px-2.5 py-0.5 rounded-full">
              {periodeAktif}
            </span>
          </div>

          <h1 className="text-xl font-extrabold text-white tracking-tight">
            {t('admin.title')}
          </h1>
          <p className="text-[var(--hero-muted)] text-xs mt-0.5 leading-relaxed">
            {t('admin.subtitle')}
          </p>
        </div>

        <div className="flex-1 px-4 py-4 flex flex-col gap-3.5">
          {pesanError && (
            <div
              role="alert"
              className="bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger-ink)] text-xs font-bold p-3 rounded-xl text-center"
            >
              {pesanError}
            </div>
          )}

          {pesanSukses && (
            <div
              role="status"
              className="bg-[var(--brand-soft)] border border-[var(--border-subtle)] text-[var(--brand-ink)] text-xs font-bold p-3 rounded-xl animate-fade-in text-center flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 aria-hidden="true" className="w-4 h-4 stroke-[2] flex-shrink-0" />
              <span>{pesanSukses}</span>
            </div>
          )}

          {/* ── RINGKASAN 4 KPI ── */}
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { label: t('admin.statCash'), value: rp(kasSaldo), icon: Landmark, color: 'text-[var(--brand-ink)]', bg: 'bg-[var(--brand-soft)]' },
              { label: t('admin.statArrears'), value: t('admin.statArrearsVal', { count: penunggakPeriodeAktifCount }), icon: AlertTriangle, color: 'text-[var(--danger-ink)]', bg: 'bg-[var(--danger-soft)]' },
              { label: t('admin.statVerify'), value: t('admin.statVerifyVal', { count: verifikasiPembayaranPending.length }), icon: ClipboardCheck, color: 'text-[var(--accent-ink)]', bg: 'bg-[var(--accent-soft)]' },
              { label: t('admin.statLoan'), value: t('admin.statLoanVal', { count: pengajuanPinjamanPending.length }), icon: Sprout, color: 'text-[var(--brand-ink)]', bg: 'bg-[var(--brand-soft)]' },
            ].map((s, i) => {
              const Icon = s.icon
              return (
                <Card key={i} className="p-3.5 flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg ${s.bg} ${s.color} flex items-center justify-center flex-shrink-0`}>
                      <Icon aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                    </div>
                    <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider truncate">{s.label}</p>
                  </div>
                  <p className={`font-num text-base font-extrabold ${s.color}`}>{s.value}</p>
                </Card>
              )
            })}
          </div>

          {/* ── AKSI CEPAT BENDAHARA & KETUA ── */}
          {canManageKas ? (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="primary" size="sm" onClick={() => navigate('/pengurus/kas-keluar')}>
                <PlusCircle aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                <span>{t('admin.inputExpense')}</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => navigate('/pengurus/bantuan-tunai')}>
                <Banknote aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                <span>{t('admin.cashAid')}</span>
              </Button>
            </div>
          ) : (
            <div className="bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-2xl p-3 text-xs text-[var(--accent-ink)] leading-relaxed">
              {isEn
                ? 'Secretary role has access to member management, reminders, announcements, arisan, and activity logs. Cash disbursements and loan approvals require Treasurer or Chairperson authority.'
                : 'Peran Sekretaris dapat mengelola anggota, pengingat, pengumuman rapat, arisan, dan log aktivitas. Kas keluar dan persetujuan pinjaman khusus Bendahara/Ketua.'}
            </div>
          )}

          {/* ── NAVIGASI TAB PENGURUS ── */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5 -mx-1 px-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  aria-pressed={active}
                  className={`flex-shrink-0 h-9 px-3 rounded-full text-xs font-bold transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'bg-[var(--brand)] text-white'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-num text-[10px] px-1.5 py-0.5 rounded-full leading-none ${
                      active ? 'bg-white/20 text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* ════════════════ TAB 1: ANTREAN VERIFIKASI & PINJAMAN ════════════════ */}
          {activeTab === 'antrean' && (
            <div className="space-y-4">
              {/* Verifikasi Pembayaran */}
              <div>
                <div className="flex items-center justify-between mb-2 px-1">
                  <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                    {t('admin.verifyIncoming')}
                  </p>
                  <span className="font-num text-xs bg-[var(--accent)] text-[var(--accent-on)] font-bold px-2.5 py-0.5 rounded-full">
                    {verifikasiPembayaranPending.length}
                  </span>
                </div>

                {verifikasiPembayaranPending.length === 0 ? (
                  <Card className="p-5 text-center flex items-center justify-center gap-2">
                    <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[var(--brand-ink)] stroke-[2]" />
                    <p className="text-xs font-semibold text-[var(--brand-ink)]">{t('admin.allVerified')}</p>
                  </Card>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {verifikasiPembayaranPending.map((v) => (
                      <Card key={v.id} className="p-3.5 space-y-2.5">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-[var(--brand-soft)] flex items-center justify-center text-sm font-extrabold text-[var(--brand-ink)] flex-shrink-0">
                            {v.nama ? v.nama.charAt(0) : 'W'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-[var(--text-primary)] truncate">{v.nama}</p>
                              <span className="font-num text-xs font-extrabold text-[var(--brand-ink)] flex-shrink-0">
                                {rp(v.jumlah)}
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                              {trText(v.jenis)}
                            </p>
                            <div className="font-num flex items-center gap-2 mt-1 text-[10px] text-[var(--text-muted)] flex-wrap">
                              <span className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] font-semibold">{v.via}</span>
                              {v.buktiRef && <span>{v.buktiRef}</span>}
                              <span>· {v.waktu}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 pt-1 border-t border-[var(--border-subtle)]">
                          <button
                            type="button"
                            onClick={() => setDetailVerif(v)}
                            className="h-9 px-3 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] text-[var(--text-primary)] text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
                          >
                            <Eye aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                            <span>{isEn ? 'Proof' : 'Lihat Bukti'}</span>
                          </button>

                          {canManageKas ? (
                            <div className="flex-1 flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openRejectModal('verif', v)}
                                className="h-9 px-3 rounded-xl bg-[var(--danger-soft)] text-[var(--danger-ink)] text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-colors"
                              >
                                <X aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
                                <span>{t('admin.reject')}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleVerifApprove(v.id)}
                                className="h-9 px-3.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-colors"
                              >
                                <Check aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.5]" />
                                <span>{t('admin.approve')}</span>
                              </button>
                            </div>
                          ) : (
                            <span className="ml-auto text-[10px] font-semibold text-[var(--text-muted)] bg-[var(--bg-subtle)] px-2.5 py-1 rounded-full">
                              {isEn ? 'Treasurer only' : 'Khusus Bendahara'}
                            </span>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Persetujuan Pinjaman */}
              <div>
                <div className="flex items-center justify-between mb-2 px-1">
                  <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                    {t('admin.loanApprovalTitle')}
                  </p>
                  <span className="font-num text-xs bg-[var(--brand)] text-white font-bold px-2.5 py-0.5 rounded-full">
                    {pengajuanPinjamanPending.length}
                  </span>
                </div>

                {pengajuanPinjamanPending.length === 0 ? (
                  <Card className="p-5 text-center">
                    <p className="text-xs text-[var(--text-muted)]">{t('admin.noPendingLoans')}</p>
                  </Card>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {pengajuanPinjamanPending.map((p) => {
                      const kasCukup = kasSaldo >= p.nominal
                      return (
                        <Card key={p.id} className="p-4 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-[var(--text-primary)]">{p.nama}</p>
                              <p className="text-xs text-[var(--text-muted)]">
                                {trText(p.jenis)} · {t('admin.tenorLabel', { tenor: trText(p.tenor) })}
                              </p>
                            </div>
                            <span className="font-num text-sm font-extrabold text-[var(--brand-ink)]">
                              {rp(p.nominal)}
                            </span>
                          </div>

                          <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-subtle)] p-2.5 rounded-xl">
                            <strong>{t('admin.purposePrefix')}</strong> {trText(p.tujuan)}
                          </p>

                          {/* Cek Saldo Kas sebelum pencairan */}
                          <div
                            className={`text-[11px] font-semibold px-3 py-2 rounded-xl flex items-center justify-between gap-2 ${
                              kasCukup
                                ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                                : 'bg-[var(--danger-soft)] text-[var(--danger-ink)] border border-[var(--danger-border)]'
                            }`}
                          >
                            <span>
                              {kasCukup
                                ? (isEn ? 'Cash balance sufficient for disbursement' : 'Saldo kas mencukupi untuk pencairan')
                                : (isEn ? 'Insufficient RT cash balance' : 'Saldo kas RT tidak mencukupi')}
                            </span>
                            <span className="font-num font-bold">{shortRp(kasSaldo)}</span>
                          </div>

                          {isKetua ? (
                            <div className="flex gap-2 pt-1">
                              <Button
                                variant="primary"
                                size="sm"
                                full
                                disabled={!kasCukup}
                                onClick={() => handleApproveLoan(p.id)}
                              >
                                <Check aria-hidden="true" className="w-4 h-4 stroke-[2.5]" />
                                <span>{t('admin.approveDisburse')}</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openRejectModal('loan', p)}
                              >
                                {t('admin.reject')}
                              </Button>
                            </div>
                          ) : (
                            <p className="text-[11px] font-semibold text-[var(--accent-ink)] bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-xl px-3 py-2">
                              {isEn
                                ? 'Final loan approval and disbursement can only be processed by the RT 05 Chairperson.'
                                : 'Persetujuan akhir & pencairan pinjaman hanya dapat diproses oleh Ketua RT 05.'}
                            </p>
                          )}
                        </Card>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Kas Keluar Terkini */}
              <div>
                <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
                  {t('admin.recentExpenses')}
                </p>
                {kasKeluarPending.length === 0 ? (
                  <Card className="p-5 text-center">
                    <p className="text-xs text-[var(--text-muted)]">Belum ada catatan pengeluaran terbaru.</p>
                  </Card>
                ) : (
                  <div className="space-y-2">
                    {kasKeluarPending.slice(0, 5).map((k) => (
                      <Card key={k.id} className="p-3.5 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] flex-shrink-0">
                          <FileText aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[var(--text-primary)] truncate">{trText(k.keperluan)}</p>
                          <p className="font-num text-[11px] text-[var(--text-muted)] truncate">
                            {rp(k.nominal)} · {k.alokasi || 'Kas Umum RT 05'}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold bg-[var(--brand-soft)] text-[var(--brand-ink)] px-2 py-1 rounded-full flex-shrink-0">
                          {k.tgl}
                        </span>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ════════════════ TAB 2: TAGIHAN BULANAN & PENUNGGAK ════════════════ */}
          {activeTab === 'tagihan' && (
            <div className="space-y-4">
              {/* Terbitkan Tagihan Bulanan */}
              <Card className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                      {isEn ? 'Active Billing Period' : 'Periode Tagihan Aktif'}
                    </p>
                    <p className="text-base font-extrabold text-[var(--text-primary)] mt-0.5">{periodeAktif}</p>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                      {isEn
                        ? 'Generate next month bills so new transactions book to the new month.'
                        : 'Terbitkan tagihan bulan berikutnya agar transaksi masuk ke periode baru.'}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0">
                    <Receipt aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                  </div>
                </div>

                {canManageKas ? (
                  <Button
                    variant="primary"
                    size="sm"
                    full
                    onClick={() => {
                      setNewBillPeriode(getNextPeriodeLabel(periodeAktif))
                      setShowModalTagihan(true)
                    }}
                  >
                    <CalendarPlus aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                    <span>{isEn ? 'Create Monthly Bill' : 'Buat Tagihan Bulanan Baru'}</span>
                  </Button>
                ) : (
                  <p className="text-[11px] text-[var(--text-muted)] bg-[var(--bg-subtle)] rounded-xl px-3 py-2">
                    {isEn
                      ? 'Only Treasurer or Chairperson can issue new monthly bills.'
                      : 'Penerbitan tagihan bulanan dilakukan oleh Bendahara atau Ketua.'}
                  </p>
                )}
              </Card>

              {/* Daftar Penunggak per Bulan */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 px-1">
                  <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                    {isEn ? 'Unpaid Residents by Month' : 'Daftar Penunggak per Bulan'}
                  </p>
                  <select
                    aria-label={isEn ? 'Select month' : 'Pilih bulan penunggak'}
                    value={selectedPeriode}
                    onChange={(e) => setSelectedPeriode(e.target.value)}
                    className="h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[11px] font-bold px-3"
                  >
                    {periodeTersedia.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                {penunggakBulanIni.length > 0 && (
                  <div className="flex items-center justify-between gap-2 bg-[var(--danger-soft)] border border-[var(--danger-border)] rounded-2xl px-3.5 py-2.5">
                    <p className="text-xs font-bold text-[var(--danger-ink)]">
                      {penunggakBulanIni.length} {isEn ? 'unpaid residents' : 'warga belum lunas'}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleIngatkanWarga(penunggakBulanIni.map(({ member }) => member.id))}
                      className="h-8 px-3 rounded-full bg-[var(--danger)] hover:bg-[var(--danger-hover)] text-white text-[11px] font-bold flex items-center gap-1.5 active:scale-95 transition-colors"
                    >
                      <BellRing aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                      <span>{isEn ? 'Remind All' : 'Ingatkan Semua'}</span>
                    </button>
                  </div>
                )}

                {penunggakBulanIni.length === 0 ? (
                  <Card className="p-6 text-center flex flex-col items-center gap-1.5">
                    <CheckCircle2 aria-hidden="true" className="w-6 h-6 text-[var(--brand-ink)] stroke-[2]" />
                    <p className="text-xs font-bold text-[var(--brand-ink)]">
                      {isEn
                        ? `All active residents are paid for ${selectedPeriode}!`
                        : `Semua warga aktif sudah lunas untuk ${selectedPeriode}!`}
                    </p>
                  </Card>
                ) : (
                  <div className="space-y-2">
                    {penunggakBulanIni.map(({ member, bill }) => {
                      const remindedAt = pengingatTerkirim[`${member.id}:${selectedPeriode}`]
                      return (
                        <Card key={member.id} className="p-3.5 flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[var(--danger-soft)] text-[var(--danger-ink)] flex items-center justify-center text-xs font-extrabold flex-shrink-0">
                            {member.nama.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[var(--text-primary)] truncate">{member.nama}</p>
                            <p className="font-num text-[11px] text-[var(--text-muted)]">
                              {rp(bill.nominal)} · JT {bill.jatuhTempo}
                            </p>
                            {remindedAt && (
                              <p className="text-[10px] text-[var(--brand-ink)] font-semibold mt-0.5">
                                {isEn ? 'Reminded:' : 'Diingatkan:'} {remindedAt}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleIngatkanWarga([member.id])}
                            className="h-8 px-3 rounded-full bg-[var(--accent-soft)] hover:bg-[var(--accent)]/25 text-[var(--accent-ink)] border border-[var(--accent-border)] text-[11px] font-bold flex items-center gap-1 flex-shrink-0 active:scale-95 transition-colors"
                          >
                            <BellRing aria-hidden="true" className="w-3 h-3 stroke-[2.2]" />
                            <span>{isEn ? 'Remind' : 'Ingatkan'}</span>
                          </button>
                        </Card>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ════════════════ TAB 3: PANTAU PINJAMAN AKTIF ════════════════ */}
          {activeTab === 'pinjaman' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <Card className="p-3.5">
                  <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    {isEn ? 'Active Loans' : 'Pinjaman Aktif'}
                  </p>
                  <p className="font-num text-lg font-extrabold text-[var(--text-primary)] mt-0.5">
                    {activeLoans.length} {isEn ? 'Loans' : 'Pinjaman'}
                  </p>
                </Card>
                <Card className="p-3.5">
                  <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    {isEn ? 'Outstanding' : 'Total Sisa Pokok'}
                  </p>
                  <p className="font-num text-lg font-extrabold text-[var(--brand-ink)] mt-0.5">
                    {shortRp(totalSisaPinjaman)}
                  </p>
                </Card>
              </div>

              {pinjamanList.length === 0 ? (
                <Card className="p-6 text-center">
                  <p className="text-xs text-[var(--text-muted)]">Belum ada pinjaman warga yang berjalan.</p>
                </Card>
              ) : (
                <div className="space-y-2.5">
                  {pinjamanList.map((loan) => {
                    const pct = Math.min(100, Math.round((loan.terbayar / (loan.totalBayar || 1)) * 100))
                    const late = getLoanLateStatus(loan)
                    const badgeCls =
                      late.tone === 'danger'
                        ? 'bg-[var(--danger-soft)] text-[var(--danger-ink)] border border-[var(--danger-border)]'
                        : late.tone === 'accent'
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)]'
                          : 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'

                    return (
                      <Card key={loan.id} className="p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                              {loan.pemilikNama || 'Warga RT 05'}
                            </p>
                            <p className="text-xs text-[var(--text-muted)] truncate">{loan.judul}</p>
                          </div>
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${badgeCls}`}>
                            {late.label}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-num">
                            <span className="text-[var(--text-secondary)]">
                              Terbayar: <strong>{rp(loan.terbayar)}</strong> ({pct}%)
                            </span>
                            <span className="text-[var(--text-muted)]">
                              Cicilan {loan.cicilanKe}/{loan.totalCicilan}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[var(--brand)] rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)] text-[11px]">
                          <div>
                            <p className="text-[var(--text-muted)]">
                              Sisa: <strong className="font-num text-[var(--text-primary)]">{rp(loan.sisaPokok)}</strong>
                            </p>
                            <p className="font-num text-[10px] text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
                              <Clock aria-hidden="true" className="w-3 h-3 stroke-[2]" />
                              JT: {loan.jatuhTempoBerikut} · {rp(loan.cicilanPerBulan)}/bln
                            </p>
                          </div>

                          {loan.sisaPokok > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const res = kirimPengingatCicilan(loan.id)
                                if (res.success) {
                                  notifyOk(`Pengingat cicilan terkirim ke ${loan.pemilikNama}.`)
                                }
                              }}
                              className="h-8 px-3 rounded-full bg-[var(--brand-soft)] hover:bg-[var(--brand-soft-hover)] text-[var(--brand-ink)] text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-colors flex-shrink-0"
                            >
                              <BellRing aria-hidden="true" className="w-3 h-3 stroke-[2.2]" />
                              <span>{isEn ? 'Remind' : 'Ingatkan'}</span>
                            </button>
                          )}
                        </div>
                      </Card>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ════════════════ TAB 4: KELOLA PENGUMUMAN, ARISAN & DANA SOSIAL ════════════════ */}
          {activeTab === 'program' && (
            <div className="space-y-4">
              {/* 1. Kelola Pengumuman & Rapat */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                    {isEn ? 'Announcements & Meetings' : 'Pengumuman & Jadwal Rapat'}
                  </p>
                  <button
                    type="button"
                    onClick={openCreatePengumuman}
                    className="h-8 px-3 rounded-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-colors"
                  >
                    <Megaphone aria-hidden="true" className="w-3 h-3 stroke-[2.2]" />
                    <span>{isEn ? 'Add' : 'Buat Baru'}</span>
                  </button>
                </div>

                {pengumumanList.length === 0 ? (
                  <Card className="p-5 text-center">
                    <p className="text-xs text-[var(--text-muted)]">Belum ada pengumuman aktif.</p>
                  </Card>
                ) : (
                  pengumumanList.map((pg) => (
                    <Card key={pg.id} className="p-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                            {pg.kategori}
                          </span>
                          <p className="text-xs font-bold text-[var(--text-primary)] mt-1">{pg.judul}</p>
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                            {pg.tanggal} · {pg.lokasi}
                          </p>
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditPengumuman(pg)}
                            aria-label={`Edit ${pg.judul}`}
                            className="w-8 h-8 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] text-[var(--text-secondary)] flex items-center justify-center"
                          >
                            <Pencil aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePengumuman(pg.id)}
                            aria-label={`Hapus ${pg.judul}`}
                            className="w-8 h-8 rounded-full bg-[var(--danger-soft)] text-[var(--danger-ink)] flex items-center justify-center"
                          >
                            <Trash2 aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{pg.isi}</p>
                    </Card>
                  ))
                )}
              </div>

              {/* 2. Kelola Arisan RT 05 */}
              {arisan && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                      {isEn ? 'Arisan Control' : 'Kelola Arisan RT 05'}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/layanan/arisan')}
                      className="text-[11px] font-bold text-[var(--brand-ink)] hover:underline"
                    >
                      {isEn ? 'Full View' : 'Buka Halaman'}
                    </button>
                  </div>

                  <Card className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[var(--text-primary)]">{arisan.periode}</p>
                        <p className="font-num text-[11px] text-[var(--text-muted)]">
                          {arisanPesertaLunas.length}/{arisan.peserta.length} lunas · Pot {rp(arisan.pot)} / {rp(arisanTargetPot)}
                        </p>
                      </div>
                      {arisan.sudahDiundiPeriodeIni ? (
                        <Button size="sm" variant="accent" onClick={handlePeriodeArisanBaru}>
                          <RotateCcw aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                          <span>{isEn ? 'Next Period' : 'Periode Baru'}</span>
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="accent"
                          disabled={arisan.pot <= 0}
                          onClick={handleKocokArisanCepat}
                        >
                          <Dices aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                          <span>{isEn ? 'Draw' : 'Kocok'}</span>
                        </Button>
                      )}
                    </div>

                    {arisan.sudahDiundiPeriodeIni && arisan.pemenangPeriodeIni && (
                      <p className="text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent-ink)] rounded-xl px-3 py-2">
                        Pemenang {arisan.periode}: <strong>{arisan.pemenangPeriodeIni}</strong> (Pot telah dicairkan ke dompet).
                      </p>
                    )}

                    {!arisan.sudahDiundiPeriodeIni && arisanPesertaBelum.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
                        <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                          Belum setor ({arisanPesertaBelum.length}):
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {arisanPesertaBelum.map((p) => (
                            <button
                              key={p.id || p.nama}
                              type="button"
                              onClick={() => handleTandaiArisanLunas(p.nama)}
                              className="h-7 px-2.5 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-ink)] border border-[var(--border-subtle)] text-[11px] font-semibold text-[var(--text-primary)] flex items-center gap-1 transition-colors"
                            >
                              <Check aria-hidden="true" className="w-3 h-3 stroke-[2.2]" />
                              <span>{p.nama}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>
                </div>
              )}

              {/* 3. Kelola Kegiatan & Dana Sosial */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                    {isEn ? 'Activities & Social Funds' : 'Kegiatan & Dana Sosial'}
                  </p>
                  <div className="flex gap-1.5">
                    {canManageKas && (
                      <button
                        type="button"
                        onClick={() => navigate('/layanan/kegiatan?tambah=1')}
                        className="h-7 px-2.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] text-[10px] font-bold"
                      >
                        + Kegiatan
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowModalSosial(true)}
                      className="h-7 px-2.5 rounded-full bg-[var(--danger-soft)] text-[var(--danger-ink)] text-[10px] font-bold"
                    >
                      + Dana Sosial
                    </button>
                  </div>
                </div>

                {kegiatanList.map((k) => {
                  const pctRab = Math.min(100, Math.round(((k.realisasi || 0) / (k.rab || k.target || 1)) * 100))
                  return (
                    <Card key={k.id} className="p-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--text-primary)] truncate">{k.nama}</p>
                          <p className="text-[10px] text-[var(--text-muted)]">{k.panitia}</p>
                        </div>
                        {canManageKas && (
                          <button
                            type="button"
                            onClick={() => navigate('/pengurus/kas-keluar', { state: { kegiatanId: k.id } })}
                            className="h-7 px-2.5 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-ink)] text-[10px] font-bold text-[var(--text-secondary)] flex-shrink-0 transition-colors"
                          >
                            Catat Belanja
                          </button>
                        )}
                      </div>
                      <div className="font-num text-[11px] flex justify-between text-[var(--text-secondary)]">
                        <span>Realisasi RAB: <strong>{rp(k.realisasi || 0)}</strong></span>
                        <span>RAB: {rp(k.rab || k.target)} ({pctRab}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                        <div className="h-full bg-[var(--brand)] rounded-full" style={{ width: `${pctRab}%` }} />
                      </div>
                    </Card>
                  )
                })}

                {sosialList.map((s) => (
                  <Card key={s.id} className="p-3.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <HeartHandshake aria-hidden="true" className="w-4 h-4 text-[var(--danger-ink)] flex-shrink-0 stroke-[2]" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--text-primary)] truncate">{s.nama}</p>
                          <p className="text-[10px] text-[var(--text-muted)] truncate">{s.penerima}</p>
                        </div>
                      </div>
                      {canManageKas && (
                        <button
                          type="button"
                          onClick={() => navigate('/pengurus/kas-keluar', { state: { sosialId: s.id } })}
                          className="h-7 px-2.5 rounded-full bg-[var(--danger-soft)] text-[var(--danger-ink)] text-[10px] font-bold flex-shrink-0"
                        >
                          Salurkan
                        </button>
                      )}
                    </div>
                    <p className="font-num text-[11px] text-[var(--text-secondary)]">
                      Terkumpul: <strong>{rp(s.terkumpul)}</strong> / {rp(s.target)}
                      {(s.tersalurkan || 0) > 0 && ` · Tersalurkan: ${rp(s.tersalurkan)}`}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* ════════════════ TAB 5: RIWAYAT AKTIVITAS PENGURUS ════════════════ */}
          {activeTab === 'aktivitas' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                  {isEn ? 'Officer Audit Log' : 'Riwayat Aktivitas Pengurus'}
                </p>
                <span className="font-num text-[11px] text-[var(--text-muted)]">
                  {riwayatAktivitas.length} {isEn ? 'entries' : 'catatan'}
                </span>
              </div>

              {riwayatAktivitas.length === 0 ? (
                <Card className="p-6 text-center">
                  <p className="text-xs text-[var(--text-muted)]">Belum ada aktivitas pengurus tercatat.</p>
                </Card>
              ) : (
                riwayatAktivitas.map((log) => (
                  <Card key={log.id} className="p-3.5 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <History aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-xs font-bold text-[var(--text-primary)]">{log.aksi}</p>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                          {log.kategori}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                        {log.detail}
                      </p>
                      <p className="font-num text-[10px] text-[var(--text-muted)] mt-1">
                        Oleh <strong>{log.aktor}</strong> ({trRole(log.peran)}) · {log.waktu}
                      </p>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>

        {/* ── MODAL DETAIL BUKTI VERIFIKASI ── */}
        <Modal
          isOpen={!!detailVerif}
          onClose={() => setDetailVerif(null)}
          labelledBy="modal-verif-detail-title"
        >
          {detailVerif && (
            <>
              <div className="flex items-center justify-between">
                <h3 id="modal-verif-detail-title" className="font-bold text-base text-[var(--text-primary)]">
                  {isEn ? 'Payment Proof Details' : 'Detail Bukti Pembayaran'}
                </h3>
                <button
                  type="button"
                  onClick={() => setDetailVerif(null)}
                  aria-label={t('common.close')}
                  className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]"
                >
                  <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                </button>
              </div>

              <div className="bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-2xl p-3.5 divide-y divide-[var(--border-subtle)] text-xs">
                <div className="flex items-center justify-between gap-3 py-1.5 first:pt-0">
                  <span className="text-[var(--text-muted)] flex-shrink-0">Warga</span>
                  <span className="font-bold text-[var(--text-primary)] text-right truncate">{detailVerif.nama}</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-1.5">
                  <span className="text-[var(--text-muted)] flex-shrink-0">Jenis</span>
                  <span className="font-bold text-[var(--text-primary)] text-right">{detailVerif.jenis}</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-1.5">
                  <span className="text-[var(--text-muted)] flex-shrink-0">Nominal</span>
                  <span className="font-num font-extrabold text-[var(--brand-ink)] text-right">{rp(detailVerif.jumlah)}</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-1.5">
                  <span className="text-[var(--text-muted)] flex-shrink-0">Kanal</span>
                  <span className="font-semibold text-[var(--text-primary)] text-right">{detailVerif.via}</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-1.5">
                  <span className="text-[var(--text-muted)] flex-shrink-0">No. Referensi</span>
                  <span className="font-num font-bold text-[var(--text-primary)] text-right">{detailVerif.buktiRef || '-'}</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-1.5">
                  <span className="text-[var(--text-muted)] flex-shrink-0">Waktu</span>
                  <span className="font-num text-[var(--text-secondary)] text-right">{detailVerif.waktu}</span>
                </div>
                {detailVerif.catatan && (
                  <div className="pt-2">
                    <p className="text-[11px] text-[var(--text-muted)] mb-0.5">Catatan:</p>
                    <p className="text-[var(--text-primary)] leading-relaxed">{detailVerif.catatan}</p>
                  </div>
                )}
              </div>

              {canManageKas && (
                <div className="flex gap-2">
                  <Button variant="outline" full size="sm" onClick={() => openRejectModal('verif', detailVerif)}>
                    {t('admin.reject')}
                  </Button>
                  <Button variant="primary" full size="sm" onClick={() => handleVerifApprove(detailVerif.id)}>
                    <Check aria-hidden="true" className="w-4 h-4 stroke-[2.5]" />
                    <span>{t('admin.approve')}</span>
                  </Button>
                </div>
              )}
            </>
          )}
        </Modal>

        {/* ── MODAL ALASAN PENOLAKAN ── */}
        <Modal
          isOpen={!!rejectTarget}
          onClose={() => setRejectTarget(null)}
          labelledBy="modal-reject-title"
        >
          <div className="flex items-center justify-between">
            <h3 id="modal-reject-title" className="font-bold text-base text-[var(--text-primary)]">
              {rejectTarget?.kind === 'verif' ? 'Tolak Verifikasi Setoran' : 'Tolak Pengajuan Pinjaman'}
            </h3>
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              aria-label={t('common.close')}
              className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]"
            >
              <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
          </div>

          <form onSubmit={handleConfirmReject} className="space-y-3">
            <p className="text-xs text-[var(--text-secondary)]">
              Notifikasi beserta alasan penolakan akan dikirim langsung ke <strong>{rejectTarget?.item?.nama}</strong>.
            </p>

            {rejectTarget?.kind === 'verif' && (
              <div className="flex flex-wrap gap-1.5">
                {REJECT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRejectReason(preset)}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            )}

            <div>
              <label htmlFor="reject-reason-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Alasan Penolakan
              </label>
              <input
                id="reject-reason-input"
                type="text"
                placeholder="Tulis alasan penolakan yang jelas..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                required
              />
            </div>

            <div className="flex gap-2 pt-1">
              <Button type="button" variant="outline" full size="sm" onClick={() => setRejectTarget(null)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" variant="danger" full size="sm">
                Konfirmasi Tolak
              </Button>
            </div>
          </form>
        </Modal>

        {/* ── MODAL BUAT TAGIHAN BULANAN ── */}
        <Modal
          isOpen={showModalTagihan}
          onClose={() => setShowModalTagihan(false)}
          labelledBy="modal-bill-title"
        >
          <div className="flex items-center justify-between">
            <h3 id="modal-bill-title" className="font-bold text-base text-[var(--text-primary)]">
              Buat Tagihan Bulanan
            </h3>
            <button
              type="button"
              onClick={() => setShowModalTagihan(false)}
              aria-label={t('common.close')}
              className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]"
            >
              <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
          </div>

          <form onSubmit={handleTerbitkanTagihan} className="space-y-3">
            <div>
              <label htmlFor="bill-period-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Periode Bulan
              </label>
              <input
                id="bill-period-input"
                type="text"
                value={newBillPeriode}
                onChange={(e) => setNewBillPeriode(e.target.value)}
                placeholder="Contoh: Januari 2027"
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                required
              />
            </div>
            <div>
              <label htmlFor="bill-nominal-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Nominal per Warga (Rp)
              </label>
              <input
                id="bill-nominal-input"
                type="number"
                value={newBillNominal}
                onChange={(e) => setNewBillNominal(e.target.value)}
                className="font-num w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                required
              />
            </div>
            <div>
              <label htmlFor="bill-due-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Jatuh Tempo (Opsional)
              </label>
              <input
                id="bill-due-input"
                type="text"
                value={newBillDue}
                onChange={(e) => setNewBillDue(e.target.value)}
                placeholder="Default: tanggal 28 bulan berjalan"
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <Button type="button" variant="outline" full size="sm" onClick={() => setShowModalTagihan(false)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" variant="primary" full size="sm">
                Terbitkan Tagihan
              </Button>
            </div>
          </form>
        </Modal>

        {/* ── MODAL PENGUMUMAN & RAPAT ── */}
        <Modal
          isOpen={showModalPengumuman}
          onClose={() => setShowModalPengumuman(false)}
          labelledBy="modal-pg-title"
        >
          <div className="flex items-center justify-between">
            <h3 id="modal-pg-title" className="font-bold text-base text-[var(--text-primary)]">
              {editPengumumanId ? 'Edit Pengumuman / Rapat' : 'Buat Pengumuman / Rapat'}
            </h3>
            <button
              type="button"
              onClick={() => setShowModalPengumuman(false)}
              aria-label={t('common.close')}
              className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]"
            >
              <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
          </div>

          <form onSubmit={handleSavePengumuman} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {['Rapat', 'Pengumuman'].map((kat) => (
                <button
                  key={kat}
                  type="button"
                  onClick={() => setPgKategori(kat)}
                  className={`h-9 rounded-xl text-xs font-bold border transition-colors ${
                    pgKategori === kat
                      ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {kat}
                </button>
              ))}
            </div>
            <div>
              <label htmlFor="pg-judul-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Judul
              </label>
              <input
                id="pg-judul-input"
                type="text"
                value={pgJudul}
                onChange={(e) => setPgJudul(e.target.value)}
                placeholder="Contoh: Rapat Kerja Bakti Januari"
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                required
              />
            </div>
            <div>
              <label htmlFor="pg-tgl-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Hari, Tanggal & Jam
              </label>
              <input
                id="pg-tgl-input"
                type="text"
                value={pgTanggal}
                onChange={(e) => setPgTanggal(e.target.value)}
                placeholder="Contoh: Minggu, 10 Jan 2027 · 19:30 WIB"
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                required
              />
            </div>
            <div>
              <label htmlFor="pg-lokasi-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Lokasi
              </label>
              <input
                id="pg-lokasi-input"
                type="text"
                value={pgLokasi}
                onChange={(e) => setPgLokasi(e.target.value)}
                placeholder="Balai RW 02 Tarunesha"
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label htmlFor="pg-isi-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Isi / Agenda
              </label>
              <textarea
                id="pg-isi-input"
                rows={3}
                value={pgIsi}
                onChange={(e) => setPgIsi(e.target.value)}
                placeholder="Tulis detail agenda atau informasi untuk warga..."
                className="w-full border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                required
              />
            </div>
            <div className="flex gap-2 pt-1">
              <Button type="button" variant="outline" full size="sm" onClick={() => setShowModalPengumuman(false)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" variant="primary" full size="sm">
                Simpan
              </Button>
            </div>
          </form>
        </Modal>

        {/* ── MODAL BUKA DANA SOSIAL ── */}
        <Modal
          isOpen={showModalSosial}
          onClose={() => setShowModalSosial(false)}
          labelledBy="modal-ds-title"
        >
          <div className="flex items-center justify-between">
            <h3 id="modal-ds-title" className="font-bold text-base text-[var(--text-primary)]">
              Buka Galang Dana Sosial
            </h3>
            <button
              type="button"
              onClick={() => setShowModalSosial(false)}
              aria-label={t('common.close')}
              className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]"
            >
              <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
          </div>

          <form onSubmit={handleCreateDanaSosial} className="space-y-3">
            <div>
              <label htmlFor="ds-nama-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Nama Program Sosial
              </label>
              <input
                id="ds-nama-input"
                type="text"
                value={dsNama}
                onChange={(e) => setDsNama(e.target.value)}
                placeholder="Contoh: Bantuan Pengobatan Bu Ratna"
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                required
              />
            </div>
            <div>
              <label htmlFor="ds-penerima-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Penerima Manfaat
              </label>
              <input
                id="ds-penerima-input"
                type="text"
                value={dsPenerima}
                onChange={(e) => setDsPenerima(e.target.value)}
                placeholder="Contoh: Keluarga Bu Ratna (Blok C)"
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                required
              />
            </div>
            <div>
              <label htmlFor="ds-target-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Target Dana (Rp)
              </label>
              <input
                id="ds-target-input"
                type="number"
                value={dsTarget}
                onChange={(e) => setDsTarget(e.target.value)}
                className="font-num w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                required
              />
            </div>
            <div>
              <label htmlFor="ds-alasan-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                Keterangan Singkat
              </label>
              <input
                id="ds-alasan-input"
                type="text"
                value={dsAlasan}
                onChange={(e) => setDsAlasan(e.target.value)}
                placeholder="Alasan galang dana sosial"
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <Button type="button" variant="outline" full size="sm" onClick={() => setShowModalSosial(false)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" variant="primary" full size="sm">
                Buka Program
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </RoleGuard>
  )
}
