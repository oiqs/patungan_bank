import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sprout,
  Waves,
  AlertCircle,
  Users,
  Landmark,
  Calendar,
  HeartHandshake,
  Calculator,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  FileSearch,
} from 'lucide-react'
import { rp, shortRp } from '../lib/format'
import { hitungSimulasiPinjaman } from '../lib/loan'
import Card from '../components/Card'
import Button from '../components/Button'
import PinVerifyModal from '../components/PinVerifyModal'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'

export default function Layanan() {
  const navigate = useNavigate()
  const {
    currentUser,
    dompetSaldo,
    pinjamanList,
    riwayatPengajuanPinjaman = [],
    kegiatanList = [],
    bayarCicilanPinjaman,
  } = useBankStore()
  const { isEn, t, trText, trStatus } = useI18n()

  const jenisPinjaman = [
    { key: 'Pertanian', icon: Sprout, label: trText('Pertanian'), color: 'text-[var(--brand-ink)]' },
    { key: 'Perikanan', icon: Waves, label: trText('Perikanan'), color: 'text-[var(--accent-ink)]' },
    { key: 'Pribadi/Darurat', icon: AlertCircle, label: trText('Pribadi/Darurat'), color: 'text-[var(--danger-ink)]' },
  ]

  const [jenis, setJenis] = useState(0)
  const [nominal, setNominal] = useState(1200000)
  const [tenor, setTenor] = useState(6)
  const [bayarNotif, setBayarNotif] = useState('')
  const [bayarOk, setBayarOk] = useState(false)
  const [pendingCicilan, setPendingCicilan] = useState(null)

  const simulasi = hitungSimulasiPinjaman(nominal, tenor)
  const cicilan = simulasi.cicilanPerBulan

  const pinjamanSaya = pinjamanList.filter((p) => {
    if (!p.userId && !p.pemilikNama) return true
    return p.userId === currentUser.id || p.pemilikNama === currentUser.nama
  })

  const riwayatPengajuanSaya = riwayatPengajuanPinjaman.filter(
    (item) => item.userId === currentUser.id || item.nama === currentUser.nama,
  )

  const layananMenu = [
    {
      icon: Users, label: 'Arisan Digital', bg: 'bg-[var(--accent-soft)]', color: 'text-[var(--accent-ink)]',
      desc: t('layanan.arisanDesc'),
      badge: t('layanan.arisanBadge'),
      to: '/layanan/arisan',
    },
    {
      icon: Landmark, label: t('layanan.financingTitle'), bg: 'bg-[var(--brand-soft)]', color: 'text-[var(--brand-ink)]',
      desc: t('layanan.financingDesc'),
      badge: t('layanan.activeBadge', { count: pinjamanSaya.length }),
      to: '/layanan/ajukan-pinjaman',
    },
    {
      icon: Calendar, label: t('layanan.kegiatanTitle'), bg: 'bg-[var(--bg-subtle)]', color: 'text-[var(--text-primary)]',
      desc: t('layanan.kegiatanDesc'),
      badge: t('layanan.eventBadge', { count: kegiatanList.length }),
      to: '/layanan/kegiatan',
    },
    {
      icon: HeartHandshake, label: t('layanan.sosialTitle'), bg: 'bg-[var(--danger-soft)]', color: 'text-[var(--danger-ink)]',
      desc: t('layanan.sosialDesc'),
      badge: t('layanan.openBadge'),
      to: '/layanan/kegiatan',
    },
  ]

  const handleBayarCicilan = (p) => {
    const nominalBayar = Math.min(p.cicilanPerBulan, p.sisaPokok)
    if (dompetSaldo < nominalBayar) {
      setBayarOk(false)
      setBayarNotif(t('layanan.installmentInsufficient'))
      setTimeout(() => setBayarNotif(''), 2500)
      return
    }
    setPendingCicilan({ pinjaman: p, amount: nominalBayar })
  }

  const handleEksekusiBayarCicilan = () => {
    const target = pendingCicilan
    setPendingCicilan(null)
    if (!target) return

    const success = bayarCicilanPinjaman(target.pinjaman.id, target.amount)
    if (success) {
      const saldoSetelah = useBankStore.getState().dompetSaldo
      navigate('/kas/bukti', {
        state: {
          headerTitle: isEn ? 'Installment Receipt' : 'Bukti Bayar Cicilan',
          successTitle: isEn ? 'Installment Paid!' : 'Cicilan Berhasil Dibayar!',
          judul: `${trText(target.pinjaman.judul)} (${isEn ? 'Installment' : 'Cicilan ke-'}${target.pinjaman.cicilanKe})`,
          nominal: target.amount,
          metode: isEn ? 'Tarunesha Wallet Balance' : 'Saldo Dompet Tarunesha',
          saldoAkhir: saldoSetelah,
          refPrefix: 'CCL',
          returnTo: '/layanan',
          returnLabel: isEn ? 'Back to Services' : 'Kembali ke Layanan',
        },
      })
    } else {
      setBayarOk(false)
      setBayarNotif(t('layanan.installmentInsufficient'))
      setTimeout(() => setBayarNotif(''), 2500)
    }
  }

  return (
    <div className="w-full pb-24">

      {/* ── CLEAN MODERN TOP BAR (SELARAS DENGAN KAS & DOMPET) ── */}
      <div className="bg-[var(--bg-canvas)] pt-12 pb-3 px-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold text-[var(--text-primary)] tracking-tight leading-tight">
            {t('layanan.title')}
          </h1>
          <p className="text-[11px] font-medium text-[var(--text-muted)] mt-0.5 truncate">
            {t('layanan.subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/layanan/ajukan-pinjaman')}
          aria-label={t('layanan.applyLoan')}
          title={t('layanan.applyLoan')}
          className="h-9 px-3 rounded-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-all shadow-xs flex-shrink-0"
        >
          <span>{isEn ? 'Apply' : 'Ajukan'}</span>
          <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
        </button>
      </div>

      <div className="px-4 space-y-4">

        {/* ── METAL EMERALD SCORE & PLAFON HERO CARD ── */}
        <button
          type="button"
          onClick={() => navigate('/profil/skor')}
          className="relative overflow-hidden w-full text-left rounded-[22px] p-4 text-white border border-white/15 shadow-[0_12px_30px_rgba(11,38,28,0.22)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.55)] flex items-center gap-3.5 active:scale-[0.99] transition-transform"
          style={{
            background: 'linear-gradient(135deg, #0A241B 0%, #124231 55%, #0E3426 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-10 w-40 h-40 rounded-full opacity-20"
            style={{
              background: 'radial-gradient(circle, rgba(232,188,102,0.55) 0%, transparent 70%)',
            }}
          />
          <div className="relative z-10 w-14 h-14 rounded-full bg-white/12 border-2 border-[#F0C875]/60 flex flex-col items-center justify-center flex-shrink-0">
            <span className="font-num text-lg font-extrabold text-white leading-none">{currentUser.skor}</span>
            <span className="text-[9px] text-[#F0C875] font-bold uppercase tracking-wider mt-0.5">{t('layanan.scoreLabel')}</span>
          </div>
          <div className="relative z-10 flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-white font-extrabold text-sm truncate">{t('layanan.yourScore')}</p>
              <span className="text-[11px] text-[#A9CEBE] font-semibold flex items-center gap-0.5 flex-shrink-0">
                {t('layanan.details')} <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
              </span>
            </div>
            <p className="text-[#A9CEBE] text-[11px] mt-0.5">{t('layanan.availableLimit')}</p>
            <span className="font-num inline-block bg-white/12 border border-white/20 text-[#F0C875] text-xs font-extrabold px-3 py-0.5 rounded-full mt-1.5">
              {shortRp(currentUser.plafonTersedia)}
            </span>
          </div>
        </button>

        {/* ── LAYANAN GRID ── */}
        <div className="grid grid-cols-2 gap-2.5">
          {layananMenu.map((l) => {
            const Icon = l.icon
            return (
              <Card
                key={l.label}
                onClick={() => navigate(l.to)}
                className="p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`w-10 h-10 ${l.bg} ${l.color} rounded-full flex items-center justify-center flex-shrink-0`}>
                    <Icon aria-hidden="true" className="w-4 h-4 stroke-[2.1]" />
                  </div>
                  {l.badge && (
                    <span className="text-[10px] font-bold bg-[var(--brand-soft)] text-[var(--brand-ink)] px-2 py-0.5 rounded-full whitespace-nowrap">
                      {l.badge}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">{l.label}</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">{l.desc}</p>
                </div>
              </Card>
            )
          })}
        </div>

        {/* ── PEMBIAYAAN SECTION ── */}
        <div>
          <div className="flex items-center justify-between mb-2.5 px-1">
            <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">{t('layanan.revolving')}</p>
            <button
              type="button"
              onClick={() => navigate('/layanan/ajukan-pinjaman')}
              className="text-xs font-bold text-[var(--brand-ink)] hover:underline"
            >
              {t('layanan.applyLoan')}
            </button>
          </div>

          {/* Jenis selector */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            {jenisPinjaman.map((j, i) => {
              const Icon = j.icon
              const active = jenis === i
              return (
                <button
                  key={j.label}
                  type="button"
                  onClick={() => setJenis(i)}
                  className={`py-2.5 px-2 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                    active
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${active ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-subtle)]'} ${j.color}`}>
                    <Icon aria-hidden="true" className="w-4 h-4 stroke-[2.1]" />
                  </div>
                  <span className={`text-[11px] leading-tight text-center ${active ? 'font-bold text-[var(--brand-ink)]' : 'font-semibold text-[var(--text-secondary)]'}`}>
                    {j.label}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Simulasi */}
          <Card className="p-4">
            <label htmlFor="simulasi-nominal-range" className="text-xs font-bold text-[var(--text-primary)] mb-1.5 flex items-center gap-1.5">
              <Calculator aria-hidden="true" className="w-4 h-4 text-[var(--brand-ink)] stroke-[2]" />
              {t('layanan.simTitle')}
            </label>
            <p className="font-num text-2xl font-extrabold text-[var(--brand-ink)] mb-2">{rp(nominal)}</p>

            <input
              id="simulasi-nominal-range"
              type="range"
              min={200000}
              max={currentUser.plafonTersedia}
              step={100000}
              value={nominal}
              onChange={e => setNominal(+e.target.value)}
              className="w-full mb-1 accent-[var(--brand)]"
            />
            <div className="font-num flex justify-between text-[11px] text-[var(--text-muted)] mb-3">
              <span>{shortRp(200000)}</span><span>{shortRp(currentUser.plafonTersedia)}</span>
            </div>

            {/* Tenor */}
            <div className="flex gap-2 mb-3.5">
              {[3, 6, 12].map((tn) => (
                <button
                  key={tn}
                  type="button"
                  onClick={() => setTenor(tn)}
                  className={`font-num flex-1 h-9 rounded-full text-xs font-bold border transition-colors ${
                    tenor === tn
                      ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {tn} {t('common.months')}
                </button>
              ))}
            </div>

            {/* Unified Result Bar */}
            <div className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-2xl py-2.5 mb-3.5 text-center">
              {[
                { label: t('layanan.instPerMonth'), val: shortRp(cicilan) },
                { label: t('layanan.totalPay'), val: shortRp(simulasi.totalBayar) },
                { label: t('layanan.serviceFee'), val: `1.5%/${t('common.monthShort')}` },
              ].map((r) => (
                <div key={r.label} className="px-1.5">
                  <p className="text-[10px] text-[var(--text-muted)] font-semibold mb-0.5 truncate">{r.label}</p>
                  <p className="font-num text-xs font-extrabold text-[var(--text-primary)]">{r.val}</p>
                </div>
              ))}
            </div>

            <Button
              variant="primary"
              full
              className="rounded-full"
              onClick={() => navigate('/layanan/ajukan-pinjaman', {
                state: {
                  jenis: jenisPinjaman[jenis]?.key || 'Pertanian',
                  nominal,
                  tenor,
                },
              })}
            >
              {t('layanan.applyThis')}
            </Button>
          </Card>

          {/* Pinjaman aktif */}
          {pinjamanSaya.length > 0 && (
            <div className="mt-4">
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
                {t('layanan.ongoingLoans')}
              </p>

              {bayarNotif && (
                <div
                  role="status"
                  className={`p-3 rounded-xl text-xs font-bold text-center mb-2 border ${
                    bayarOk
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)] border-[var(--border-subtle)]'
                      : 'bg-[var(--danger-soft)] text-[var(--danger-ink)] border-[var(--danger-border)]'
                  }`}
                >
                  {bayarNotif}
                </div>
              )}

              <div className="space-y-3">
                {pinjamanSaya.map((p) => {
                  const totalTagihan = p.totalBayar || p.nominal
                  const pct = Math.min(100, Math.round((p.terbayar / totalTagihan) * 100))
                  return (
                    <Card key={p.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0">
                            <Landmark aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                              {trText(p.judul)}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              {t('layanan.disbursed', { date: trText(p.tglPencairan), tenor: p.tenorBulan })}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold bg-[var(--brand-soft)] text-[var(--brand-ink)] px-2.5 py-1 rounded-full flex-shrink-0">
                          {trStatus(p.status)}
                        </span>
                      </div>

                      <div className="w-full h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--brand)] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="font-num flex justify-between text-xs text-[var(--text-muted)]">
                        <span>{t('layanan.paidProgress', { paid: shortRp(p.terbayar), total: shortRp(totalTagihan) })}</span>
                        <span>{t('layanan.remainingPrincipal', { amount: shortRp(p.sisaPokok) })}</span>
                      </div>

                      {p.sisaPokok > 0 && (
                        <Button
                          variant="primary"
                          full
                          size="sm"
                          onClick={() => handleBayarCicilan(p)}
                        >
                          {t('layanan.payInstallment', { n: p.cicilanKe, amount: rp(Math.min(p.cicilanPerBulan, p.sisaPokok)) })}
                        </Button>
                      )}
                    </Card>
                  )
                })}
              </div>
            </div>
          )}

          {/* Riwayat Status Pengajuan Pinjaman Anggota */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2 px-1">
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                {isEn ? 'Your Loan Application Status' : 'Riwayat Status Pengajuan Pinjaman'}
              </p>
              <span className="font-num text-[11px] font-bold text-[var(--text-muted)]">
                {riwayatPengajuanSaya.length} {isEn ? 'items' : 'pengajuan'}
              </span>
            </div>

            {riwayatPengajuanSaya.length === 0 ? (
              <Card className="p-5 text-center space-y-2">
                <p className="text-xs text-[var(--text-secondary)]">
                  {isEn
                    ? 'You have no loan applications yet.'
                    : 'Belum ada riwayat pengajuan pinjaman atas nama Anda.'}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate('/layanan/ajukan-pinjaman')}
                >
                  {t('layanan.applyLoan')}
                </Button>
              </Card>
            ) : (
              <div className="space-y-2.5">
                {riwayatPengajuanSaya.map((item) => {
                  const statusMeta =
                    item.status === 'disetujui'
                      ? {
                          label: isEn ? 'Approved' : 'Disetujui',
                          cls: 'bg-[var(--brand-soft)] text-[var(--brand-ink)]',
                          Icon: CheckCircle2,
                        }
                      : item.status === 'ditolak'
                        ? {
                            label: isEn ? 'Rejected' : 'Ditolak',
                            cls: 'bg-[var(--danger-soft)] text-[var(--danger-ink)]',
                            Icon: XCircle,
                          }
                        : item.status === 'review'
                          ? {
                              label: isEn ? 'Under Review' : 'Sedang Ditinjau',
                              cls: 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
                              Icon: FileSearch,
                            }
                          : {
                              label: isEn ? 'Pending Approval' : 'Menunggu Persetujuan',
                              cls: 'bg-[var(--accent-soft)] text-[var(--accent-ink)]',
                              Icon: Clock,
                            }
                  const StatusIcon = statusMeta.Icon
                  return (
                    <Card key={item.id} className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                            {trText(item.jenis)}
                          </p>
                          <p className="font-num text-xs text-[var(--text-muted)] mt-0.5">
                            {rp(item.nominal)} · {trText(item.tenor)} · {trText(item.tgl)}
                          </p>
                        </div>
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1 whitespace-nowrap flex-shrink-0 ${statusMeta.cls}`}>
                          <StatusIcon aria-hidden="true" className="w-3 h-3 stroke-[2.2]" />
                          {statusMeta.label}
                        </span>
                      </div>

                      {item.tujuan && (
                        <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-subtle)] px-3 py-2 rounded-xl">
                          {trText(item.tujuan)}
                        </p>
                      )}

                      <div className="font-num flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-0.5">
                        <span>
                          {isEn ? 'Est. installment:' : 'Cicilan:'}{' '}
                          <strong className="text-[var(--text-primary)]">{rp(item.cicilanPerBulan || 0)}/{t('common.monthShort')}</strong>
                        </span>
                        {item.tglKeputusan && (
                          <span>
                            {isEn ? 'Processed:' : 'Diproses:'} {trText(item.tglKeputusan)}
                          </span>
                        )}
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>

        </div>
      </div>

      <PinVerifyModal
        isOpen={!!pendingCicilan}
        onClose={() => setPendingCicilan(null)}
        onVerified={handleEksekusiBayarCicilan}
        subtitle={pendingCicilan ? `${trText(pendingCicilan.pinjaman.judul)} (ke-${pendingCicilan.pinjaman.cicilanKe})` : ''}
        amount={pendingCicilan?.amount}
      />
    </div>
  )
}
