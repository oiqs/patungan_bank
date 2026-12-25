import { useState } from 'react'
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
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import RoleGuard from '../../components/RoleGuard'
import { rp } from '../../lib/format'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function PanelPengurus() {
  const navigate = useNavigate()
  const {
    currentUser = {},
    kasSaldo = 0,
    verifikasiPembayaranPending = [],
    pengajuanPinjamanPending = [],
    kasKeluarPending = [],
    verifikasiPembayaran,
    verifikasiPembayaranAction,
    setujuiPengajuanPinjaman,
    tolakPengajuanPinjaman,
    persetujuanPinjamanAction,
    anggotaList = [],
    anggota = [],
  } = useBankStore()
  const { isEn, t, trRole, trText } = useI18n()

  const [pesanSukses, setPesanSukses] = useState('')
  const [pesanError, setPesanError] = useState('')

  const rawAnggota = (anggotaList && anggotaList.length > 0) ? anggotaList : (anggota || [])
  const listVerif = verifikasiPembayaranPending || []
  const listPengajuan = pengajuanPinjamanPending || []
  const listKasKeluar = kasKeluarPending || []

  const currentPeran = currentUser?.peran || 'Anggota'
  const isKetua = currentPeran === 'Ketua'
  const canManageKas = ['Bendahara', 'Ketua'].includes(currentPeran)

  const handleVerif = (id, terima) => {
    setPesanError('')
    const res = typeof verifikasiPembayaran === 'function'
      ? verifikasiPembayaran(id, terima)
      : verifikasiPembayaranAction?.(id, terima)
    if (res && res.success === false) {
      setPesanError(res.message)
      setTimeout(() => setPesanError(''), 2500)
      return
    }
    setPesanSukses(terima ? t('admin.verifiedMsg') : t('admin.rejectedMsg'))
    setTimeout(() => setPesanSukses(''), 2000)
  }

  const handlePersetujuanPinjaman = (id, setuju) => {
    setPesanError('')
    let res
    if (setuju) {
      res = typeof setujuiPengajuanPinjaman === 'function'
        ? setujuiPengajuanPinjaman(id)
        : persetujuanPinjamanAction?.(id, true)
    } else {
      res = typeof tolakPengajuanPinjaman === 'function'
        ? tolakPengajuanPinjaman(id)
        : persetujuanPinjamanAction?.(id, false)
    }
    if (res && res.success === false) {
      setPesanError(res.message)
      setTimeout(() => setPesanError(''), 2500)
      return
    }
    setPesanSukses(setuju ? t('admin.loanApprovedMsg') : t('admin.loanRejectedMsg'))
    setTimeout(() => setPesanSukses(''), 2000)
  }

  const anggotaMenunggak = rawAnggota.filter(a => a?.statusIuran !== 'lunas').length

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
            className="w-11 h-11 -ml-1 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white active:scale-95 transition-colors"
          >
            <ArrowLeft aria-hidden="true" className="w-5 h-5 stroke-[2]" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/pengurus/anggota')}
            className="min-h-[44px] bg-white/15 hover:bg-white/25 border border-white/20 rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-colors"
          >
            <Users aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
            <span>{t('admin.manageMembers')}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[#F4BC52] mb-1">
          <ShieldCheck aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
          <span className="text-[11px] font-bold uppercase tracking-wider">
            {t('admin.badge', { role: trRole(currentPeran) })}
          </span>
        </div>

        <h1 className="text-xl font-extrabold text-white tracking-tight">
          {t('admin.title')}
        </h1>
        <p className="text-[var(--hero-muted)] text-xs mt-0.5 leading-relaxed">
          {t('admin.subtitle')}
        </p>
      </div>

      <div className="flex-1 px-4 py-4 flex flex-col gap-4">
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
            <CheckCircle2 aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            <span>{pesanSukses}</span>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: t('admin.statCash'), value: rp(kasSaldo), icon: Landmark, color: 'text-[var(--brand-ink)]', bg: 'bg-[var(--brand-soft)]' },
            { label: t('admin.statArrears'), value: t('admin.statArrearsVal', { count: anggotaMenunggak }), icon: AlertTriangle, color: 'text-[var(--danger-ink)]', bg: 'bg-[var(--danger-soft)]' },
            { label: t('admin.statVerify'), value: t('admin.statVerifyVal', { count: listVerif.length }), icon: ClipboardCheck, color: 'text-[var(--accent-ink)]', bg: 'bg-[var(--accent-soft)]' },
            { label: t('admin.statLoan'), value: t('admin.statLoanVal', { count: listPengajuan.length }), icon: Sprout, color: 'text-[var(--brand-ink)]', bg: 'bg-[var(--brand-soft)]' },
          ].map((s, i) => {
            const Icon = s.icon
            return (
              <Card key={i} className="p-3.5 flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-lg ${s.bg} ${s.color} flex items-center justify-center flex-shrink-0`}>
                    <Icon aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                  </div>
                  <p className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">{s.label}</p>
                </div>
                <p className={`font-num text-base font-extrabold ${s.color}`}>{s.value}</p>
              </Card>
            )
          })}
        </div>

        {/* Quick Actions Bar (Bendahara & Ketua) */}
        {canManageKas ? (
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/pengurus/kas-keluar')}
            >
              <PlusCircle aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              <span>{t('admin.inputExpense')}</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/pengurus/bantuan-tunai')}
            >
              <Banknote aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              <span>{t('admin.cashAid')}</span>
            </Button>
          </div>
        ) : (
          <div className="bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-2xl p-3 text-xs text-[var(--accent-ink)] leading-relaxed">
            {isEn
              ? 'Secretary role has access to member management and treasury monitoring. Cash disbursements and loan approvals require Treasurer or Chairperson authority.'
              : 'Peran Sekretaris memiliki akses kelola data anggota dan pantau kas. Input kas keluar dan persetujuan pinjaman hanya dilakukan oleh Bendahara/Ketua.'}
          </div>
        )}

        {/* Aksi Khusus Ketua */}
        {currentPeran === 'Ketua' && (
          <Button
            variant="outline"
            size="sm"
            full
            onClick={() => navigate('/layanan/kegiatan?tambah=1')}
          >
            <CalendarPlus aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            <span>{t('admin.addActivityChair')}</span>
          </Button>
        )}

        {/* Verifikasi Pembayaran */}
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              {t('admin.verifyIncoming')}
            </p>
            <span className="font-num text-xs bg-[var(--accent)] text-[var(--accent-on)] font-bold px-2.5 py-0.5 rounded-md">
              {listVerif.length}
            </span>
          </div>

          {listVerif.length === 0 ? (
            <Card className="p-5 text-center flex items-center justify-center gap-2">
              <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[var(--brand-ink)] stroke-[2]" />
              <p className="text-sm font-semibold text-[var(--brand-ink)]">{t('admin.allVerified')}</p>
            </Card>
          ) : (
            <div className="flex flex-col gap-2">
              {listVerif.map((v) => (
                <Card key={v.id} className="p-3.5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-sm font-bold text-[var(--brand-ink)] flex-shrink-0">
                    {v.nama ? v.nama.charAt(0) : 'W'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[var(--text-primary)] truncate">{v.nama}</p>
                    <p className="font-num text-[11px] text-[var(--text-muted)] mt-0.5">
                      {trText(v.jenis)} · <strong className="text-[var(--brand-ink)]">{rp(v.jumlah)}</strong>
                    </p>
                  </div>
                  {canManageKas ? (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleVerif(v.id, true)}
                        aria-label={`${t('admin.approve')} ${v.nama}`}
                        title={t('admin.approve')}
                        className="w-11 h-11 rounded-xl bg-[var(--brand-soft)] hover:bg-[var(--brand-soft-hover)] text-[var(--brand-ink)] font-bold flex items-center justify-center active:scale-95 transition-colors"
                      >
                        <Check aria-hidden="true" className="w-4 h-4 stroke-[2.5]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVerif(v.id, false)}
                        aria-label={`${t('admin.reject')} ${v.nama}`}
                        title={t('admin.reject')}
                        className="w-11 h-11 rounded-xl bg-[var(--danger-soft)] text-[var(--danger-ink)] font-bold flex items-center justify-center active:scale-95 transition-colors"
                      >
                        <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11px] font-semibold text-[var(--text-muted)] bg-[var(--bg-subtle)] px-2.5 py-1 rounded-md">
                      {isEn ? 'Treasurer only' : 'Khusus Bendahara'}
                    </span>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Pengajuan Pinjaman */}
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              {t('admin.loanApprovalTitle')}
            </p>
            <span className="font-num text-xs bg-[var(--brand)] text-white font-bold px-2.5 py-0.5 rounded-md">
              {listPengajuan.length}
            </span>
          </div>

          {listPengajuan.length === 0 ? (
            <Card className="p-5 text-center">
              <p className="text-sm text-[var(--text-muted)]">{t('admin.noPendingLoans')}</p>
            </Card>
          ) : (
            <div className="flex flex-col gap-2.5">
              {listPengajuan.map((p) => (
                <Card key={p.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[var(--text-primary)]">{p.nama}</p>
                      <p className="text-xs text-[var(--text-muted)]">{trText(p.jenis)} · {t('admin.tenorLabel', { tenor: trText(p.tenor) })}</p>
                    </div>
                    <span className="font-num text-sm font-extrabold text-[var(--brand-ink)]">{rp(p.nominal)}</span>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-subtle)] p-2.5 rounded-xl">
                    <strong>{t('admin.purposePrefix')}</strong> {trText(p.tujuan)}
                  </p>

                  {isKetua ? (
                    <div className="flex gap-2 pt-1">
                      <Button
                        variant="primary"
                        size="sm"
                        full
                        onClick={() => handlePersetujuanPinjaman(p.id, true)}
                      >
                        <Check aria-hidden="true" className="w-4 h-4 stroke-[2.5]" />
                        <span>{t('admin.approveDisburse')}</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePersetujuanPinjaman(p.id, false)}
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
              ))}
            </div>
          )}
        </div>

        {/* Kas Keluar Terkini */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
            {t('admin.recentExpenses')}
          </p>
          {listKasKeluar.length === 0 ? (
            <Card className="p-5 text-center">
              <p className="text-xs text-[var(--text-muted)]">Belum ada catatan pengeluaran terbaru.</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {listKasKeluar.map((k) => (
                <Card key={k.id} className="p-3.5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] flex-shrink-0">
                    <FileText aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[var(--text-primary)]">{trText(k.keperluan)}</p>
                    <p className="font-num text-[11px] text-[var(--text-muted)]">{t('admin.expenseRow', { amount: rp(k.nominal), note: k.nota })}</p>
                  </div>
                  <span className="text-[11px] font-bold bg-[var(--brand-soft)] text-[var(--brand-ink)] px-2.5 py-1 rounded-md">
                    {t('admin.matchesRab')}
                  </span>
                </Card>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
    </RoleGuard>
  )
}
