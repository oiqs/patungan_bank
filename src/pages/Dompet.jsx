import { useNavigate } from 'react-router-dom'
import {
  Landmark,
  QrCode,
  Store,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowUpCircle,
  History,
  ScanLine,
  ReceiptText,
} from 'lucide-react'
import { rp, shortRp } from '../lib/format'
import Card from '../components/Card'
import Button from '../components/Button'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'

export default function Dompet() {
  const navigate = useNavigate()
  const { dompetSaldo, transaksi } = useBankStore()
  const { t, trText } = useI18n()

  const topupMethods = [
    { icon: Landmark, label: t('dompet.bankTransfer') },
    { icon: QrCode, label: 'QRIS' },
    { icon: Store, label: t('dompet.minimarket') },
  ]

  const totalMasuk = transaksi
    .filter(item => item.type === 'in')
    .reduce((acc, curr) => acc + curr.amount, 0)

  const totalKeluar = transaksi
    .filter(item => item.type === 'out')
    .reduce((acc, curr) => acc + Math.abs(curr.amount), 0)

  return (
    <div className="w-full">

      {/* ── HEADER HERO ── */}
      <div className="bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] pt-12 pb-7 px-5 rounded-b-[28px]">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[var(--hero-muted)] text-xs font-semibold">{t('dompet.title')}</p>
          <span className="text-xs bg-white/15 border border-white/20 text-white font-bold px-2.5 py-1 rounded-lg">
            Tarunesha Pay
          </span>
        </div>

        <p className="text-[var(--hero-muted)] text-[11px] font-semibold uppercase tracking-wider mb-1">
          {t('dompet.availableBalance')}
        </p>
        <p className="font-num text-white text-4xl font-extrabold tracking-tight mb-5">{rp(dompetSaldo)}</p>

        {/* Action buttons */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => navigate('/dompet/topup')}
            className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 bg-[var(--hero-surface)] hover:bg-white/20 border border-[var(--hero-border)] rounded-xl py-3 text-white text-xs font-semibold active:scale-95 transition-colors"
          >
            <ArrowUpCircle aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            {t('dompet.topup')}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dompet/scan')}
            className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 bg-[var(--hero-surface)] hover:bg-white/20 border border-[var(--hero-border)] rounded-xl py-3 text-white text-xs font-semibold active:scale-95 transition-colors"
          >
            <ScanLine aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            {t('dompet.scanQris')}
          </button>
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('riwayat-dompet')
              el?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 bg-[var(--hero-surface)] hover:bg-white/20 border border-[var(--hero-border)] rounded-xl py-3 text-white text-xs font-semibold active:scale-95 transition-colors"
          >
            <History aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            {t('dompet.history')}
          </button>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-4 pb-20">

        {/* ── STAT ROW ── */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4">
            <div className="w-8 h-8 rounded-lg bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center mb-2">
              <ArrowDownLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
            </div>
            <p className="text-[11px] text-[var(--text-muted)] font-semibold uppercase tracking-wider mb-0.5">{t('dompet.totalIn')}</p>
            <p className="font-num text-base font-extrabold text-[var(--brand-ink)]">+{shortRp(totalMasuk)}</p>
          </Card>
          <Card className="p-4">
            <div className="w-8 h-8 rounded-lg bg-[var(--danger-soft)] text-[var(--danger-ink)] flex items-center justify-center mb-2">
              <ArrowUpRight aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
            </div>
            <p className="text-[11px] text-[var(--text-muted)] font-semibold uppercase tracking-wider mb-0.5">{t('dompet.totalOut')}</p>
            <p className="font-num text-base font-extrabold text-[var(--danger-ink)]">-{shortRp(totalKeluar)}</p>
          </Card>
        </div>

        {/* ── TOP-UP METHODS QUICK ACCESS ── */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2.5 px-1">
            {t('dompet.topupMethods')}
          </p>
          <div className="flex gap-2">
            {topupMethods.map((m) => {
              const Icon = m.icon
              return (
                <Card
                  key={m.label}
                  onClick={() => navigate('/dompet/topup')}
                  className="flex-1 p-3 flex flex-col items-center gap-1.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center">
                    <Icon aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)] text-center">{m.label}</span>
                </Card>
              )
            })}
          </div>
        </div>

        {/* ── SCAN QRIS QUICK ACCESS ── */}
        <Card className="p-4 flex gap-4 items-center">
          <div aria-hidden="true" className="w-16 h-16 rounded-xl flex-shrink-0 overflow-hidden grid grid-cols-4 gap-px bg-[var(--border-subtle)] p-1">
            {Array.from({ length: 16 }).map((_, i) => (
              <div
                key={i}
                className="rounded-sm"
                style={{ backgroundColor: [0,1,3,4,5,7,8,10,12,14,15].includes(i) ? '#16231D' : '#FFFFFF' }}
              />
            ))}
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-[var(--text-primary)]">{t('dompet.scanTitle')}</p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
              {t('dompet.scanDesc')}
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-2.5"
              onClick={() => navigate('/dompet/scan')}
            >
              <ScanLine aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
              <span>{t('dompet.openScanner')}</span>
            </Button>
          </div>
        </Card>

        {/* ── RIWAYAT TRANSAKSI ── */}
        <div id="riwayat-dompet">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">{t('dompet.txHistory')}</p>
            <span className="font-num text-xs font-semibold text-[var(--text-muted)]">
              {t('dompet.txCount', { count: transaksi.length })}
            </span>
          </div>
          <Card>
            {transaksi.length === 0 ? (
              <div className="p-6 text-center flex flex-col items-center gap-2">
                <ReceiptText aria-hidden="true" className="w-8 h-8 text-[var(--text-muted)] stroke-[1.6]" />
                <p className="text-xs text-[var(--text-secondary)]">Belum ada riwayat transaksi dompet.</p>
              </div>
            ) : (
              transaksi.map((tx, i) => (
                <div
                  key={tx.id || i}
                  className={`flex items-center gap-3 p-4 ${i < transaksi.length - 1 ? 'border-b border-[var(--border-subtle)]' : ''}`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    tx.amount > 0
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                      : 'bg-[var(--danger-soft)] text-[var(--danger-ink)]'
                  }`}>
                    {tx.amount > 0 ? (
                      <ArrowDownLeft aria-hidden="true" className="w-5 h-5 stroke-[2.2]" />
                    ) : (
                      <ArrowUpRight aria-hidden="true" className="w-5 h-5 stroke-[2.2]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{trText(tx.judul)}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{trText(tx.sub)}</p>
                  </div>
                  <p className={`font-num text-sm font-bold flex-shrink-0 ${tx.amount > 0 ? 'text-[var(--brand-ink)]' : 'text-[var(--danger-ink)]'}`}>
                    {tx.amount > 0 ? '+' : '-'}{shortRp(Math.abs(tx.amount))}
                  </p>
                </div>
              ))
            )}
          </Card>
        </div>

      </div>
    </div>
  )
}
