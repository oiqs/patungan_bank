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
} from 'lucide-react'
import { rp, shortRp } from '../lib/format'
import Card from '../components/Card'
import Button from '../components/Button'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'

export default function Layanan() {
  const navigate = useNavigate()
  const {
    currentUser,
    pinjamanList,
    kegiatanList = [],
    bayarCicilanPinjaman,
  } = useBankStore()
  const { t, trText, trStatus } = useI18n()

  const jenisPinjaman = [
    { icon: Sprout, label: trText('Pertanian'), color: 'text-[var(--brand-ink)]' },
    { icon: Waves, label: trText('Perikanan'), color: 'text-[var(--accent-ink)]' },
    { icon: AlertCircle, label: trText('Pribadi/Darurat'), color: 'text-[var(--danger-ink)]' },
  ]

  const [jenis, setJenis] = useState(0)
  const [nominal, setNominal] = useState(1200000)
  const [tenor, setTenor] = useState(6)
  const [bayarNotif, setBayarNotif] = useState('')
  const [bayarOk, setBayarOk] = useState(false)

  const cicilan = Math.round(nominal * (1 + (tenor * 0.015)) / tenor)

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
      badge: t('layanan.activeBadge', { count: pinjamanList.length }),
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
    const success = bayarCicilanPinjaman(p.id, p.cicilanPerBulan)
    if (success) {
      setBayarOk(true)
      setBayarNotif(t('layanan.installmentSuccess'))
      setTimeout(() => setBayarNotif(''), 2000)
    } else {
      setBayarOk(false)
      setBayarNotif(t('layanan.installmentInsufficient'))
      setTimeout(() => setBayarNotif(''), 2500)
    }
  }

  return (
    <div className="w-full">

      {/* ── HEADER ── */}
      <div className="bg-[var(--bg-canvas)] pt-12 pb-2 px-5">
        <h1 className="text-xl font-extrabold text-[var(--text-primary)] tracking-tight">{t('layanan.title')}</h1>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('layanan.subtitle')}</p>
      </div>

      <div className="px-4 mt-3 space-y-5 pb-20">

        {/* ── LAYANAN GRID ── */}
        <div className="grid grid-cols-2 gap-3">
          {layananMenu.map((l) => {
            const Icon = l.icon
            return (
              <Card
                key={l.label}
                onClick={() => navigate(l.to)}
                className="p-4 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between mb-2.5">
                  <div className={`w-11 h-11 ${l.bg} ${l.color} rounded-xl flex items-center justify-center`}>
                    <Icon aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                  </div>
                  {l.badge && (
                    <span className="text-[11px] font-bold bg-[var(--brand-soft)] text-[var(--brand-ink)] px-2 py-0.5 rounded-md">
                      {l.badge}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{l.label}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">{l.desc}</p>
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
              className="min-h-[36px] text-xs font-bold text-[var(--brand-ink)] hover:underline"
            >
              {t('layanan.applyLoan')}
            </button>
          </div>

          {/* Score card */}
          <button
            type="button"
            onClick={() => navigate('/profil/skor')}
            className="w-full text-left bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] rounded-2xl p-4 flex items-center gap-4 mb-3 active:scale-[0.99] transition-transform"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/30 flex flex-col items-center justify-center flex-shrink-0">
              <span className="font-num text-xl font-extrabold text-white leading-none">{currentUser.skor}</span>
              <span className="text-[10px] text-[var(--hero-muted)] font-semibold mt-0.5">{t('layanan.scoreLabel')}</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-white font-bold text-sm">{t('layanan.yourScore')}</p>
                <span className="text-[11px] text-[var(--hero-muted)] font-bold flex items-center gap-0.5">
                  {t('layanan.details')} <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                </span>
              </div>
              <p className="text-[var(--hero-muted)] text-xs">{t('layanan.availableLimit')}</p>
              <span className="font-num inline-block bg-white/15 border border-white/25 text-white text-xs font-bold px-3 py-1 rounded-lg mt-1.5">
                {shortRp(currentUser.plafonTersedia)}
              </span>
            </div>
          </button>

          {/* Jenis selector */}
          <div className="flex gap-2 mb-3">
            {jenisPinjaman.map((j, i) => {
              const Icon = j.icon
              return (
                <button
                  key={j.label}
                  type="button"
                  onClick={() => setJenis(i)}
                  className={`flex-1 min-h-[56px] flex flex-col items-center gap-1.5 py-2.5 rounded-xl border-2 transition-colors ${
                    jenis === i
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] font-bold'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <div className={j.color}>
                    <Icon aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{j.label}</span>
                </button>
              )
            })}
          </div>

          {/* Simulasi */}
          <Card className="p-4">
            <label htmlFor="simulasi-nominal-range" className="text-sm font-bold text-[var(--text-primary)] mb-2 flex items-center gap-1.5">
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
            <div className="flex gap-2 mb-4">
              {[3, 6, 12].map((tn) => (
                <button
                  key={tn}
                  type="button"
                  onClick={() => setTenor(tn)}
                  className={`font-num flex-1 min-h-[44px] py-2 rounded-xl text-xs font-bold border transition-colors ${
                    tenor === tn
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {tn} {t('common.months')}
                </button>
              ))}
            </div>

            {/* Result */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { label: t('layanan.instPerMonth'), val: shortRp(cicilan) },
                { label: t('layanan.totalPay'), val: shortRp(cicilan * tenor) },
                { label: t('layanan.serviceFee'), val: `1.5%/${t('common.monthShort')}` },
              ].map((r) => (
                <div key={r.label} className="bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-center">
                  <p className="text-[11px] text-[var(--text-muted)] font-semibold mb-0.5">{r.label}</p>
                  <p className="font-num text-xs font-extrabold text-[var(--text-primary)]">{r.val}</p>
                </div>
              ))}
            </div>

            <Button
              variant="primary"
              full
              onClick={() => navigate('/layanan/ajukan-pinjaman')}
            >
              {t('layanan.applyThis')}
            </Button>
          </Card>

          {/* Pinjaman aktif */}
          {pinjamanList.length > 0 && (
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

              {pinjamanList.map((p) => {
                const pct = Math.round((p.terbayar / p.nominal) * 100)
                return (
                  <Card key={p.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0">
                          <Landmark aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[var(--text-primary)]">
                            {trText(p.judul)}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            {t('layanan.disbursed', { date: trText(p.tglPencairan), tenor: p.tenorBulan })}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold bg-[var(--brand-soft)] text-[var(--brand-ink)] px-2.5 py-1 rounded-lg">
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
                      <span>{t('layanan.paidProgress', { paid: shortRp(p.terbayar), total: shortRp(p.nominal) })}</span>
                      <span>{t('layanan.remainingPrincipal', { amount: shortRp(p.sisaPokok) })}</span>
                    </div>

                    {p.sisaPokok > 0 && (
                      <Button
                        variant="primary"
                        full
                        size="sm"
                        onClick={() => handleBayarCicilan(p)}
                      >
                        {t('layanan.payInstallment', { n: p.cicilanKe, amount: rp(p.cicilanPerBulan) })}
                      </Button>
                    )}
                  </Card>
                )
              })}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
