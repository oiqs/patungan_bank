import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Landmark,
  QrCode,
  Store,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  History,
  ScanLine,
  ReceiptText,
  Eye,
  EyeOff,
  Wifi,
  ChevronRight,
  Copy,
  Check,
} from 'lucide-react'
import { rp, shortRp } from '../lib/format'
import Card from '../components/Card'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'

function CardChipSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 38 28"
      className="w-8 h-6 flex-shrink-0"
      fill="none"
    >
      <defs>
        <linearGradient id="taruneshaChip" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5D58E" />
          <stop offset="50%" stopColor="#DCA546" />
          <stop offset="100%" stopColor="#A9741D" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="37" height="27" rx="5.5" fill="url(#taruneshaChip)" stroke="rgba(255,255,255,0.35)" />
      <path d="M12.5 1V27M25.5 1V27M1 9.5H12.5M25.5 9.5H37M1 18.5H12.5M25.5 18.5H37" stroke="#6B470D" strokeOpacity="0.45" strokeWidth="1" />
      <rect x="14.5" y="9" width="9" height="10" rx="2" stroke="#6B470D" strokeOpacity="0.45" strokeWidth="1" />
    </svg>
  )
}

function formatFullAccount(rekening = '') {
  const raw = String(rekening).trim()
  if (!raw) return { display: 'TRN 8219 0123 89', rawDigits: '8219012389' }
  const parts = raw.split(/\s+/)
  const bankPrefix = parts.length > 1 ? parts[0] : 'TRN'
  const digits = raw.replace(/\D/g, '') || '8219012389'
  const grouped = digits.replace(/(\d{4})(?=\d)/g, '$1 ')
  return {
    display: `${bankPrefix} ${grouped}`,
    rawDigits: digits,
  }
}

export default function Dompet() {
  const navigate = useNavigate()
  const { currentUser, dompetSaldo, transaksi } = useBankStore()
  const { isEn, t, trText } = useI18n()
  const [hideSaldo, setHideSaldo] = useState(false)
  const [rekeningCopied, setRekeningCopied] = useState(false)

  const accountInfo = formatFullAccount(currentUser?.rekeningBank)

  const handleCopyRekening = () => {
    navigator.clipboard?.writeText(accountInfo.rawDigits)
    setRekeningCopied(true)
    setTimeout(() => setRekeningCopied(false), 1800)
  }

  const topupMethods = [
    { icon: Landmark, label: t('dompet.bankTransfer'), kanal: 'bank' },
    { icon: QrCode, label: 'QRIS', kanal: 'qris' },
    { icon: Store, label: t('dompet.minimarket'), kanal: 'minimarket' },
  ]

  const totalMasuk = transaksi
    .filter((item) => item.type === 'in')
    .reduce((acc, curr) => acc + curr.amount, 0)

  const totalKeluar = transaksi
    .filter((item) => item.type === 'out')
    .reduce((acc, curr) => acc + Math.abs(curr.amount), 0)

  return (
    <div className="w-full pb-24">
      {/* ── CLEAN MODERN TOP BAR (SELARAS DENGAN PROFIL) ── */}
      <div className="bg-[var(--bg-canvas)] pt-12 pb-3 px-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold text-[var(--text-primary)] tracking-tight leading-tight">
            {t('dompet.title')}
          </h1>
          <p className="text-[11px] font-medium text-[var(--text-muted)] mt-0.5 truncate">
            Tarunesha Pay · {currentUser?.nama}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setHideSaldo((prev) => !prev)}
          aria-label={hideSaldo ? (isEn ? 'Show balance' : 'Tampilkan saldo') : (isEn ? 'Hide balance' : 'Sembunyikan saldo')}
          title={hideSaldo ? (isEn ? 'Show balance' : 'Tampilkan saldo') : (isEn ? 'Hide balance' : 'Sembunyikan saldo')}
          className="w-9 h-9 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-90 transition-all shadow-xs flex-shrink-0"
        >
          {hideSaldo ? (
            <EyeOff aria-hidden="true" className="w-4 h-4 stroke-[2]" />
          ) : (
            <Eye aria-hidden="true" className="w-4 h-4 stroke-[2]" />
          )}
        </button>
      </div>

      <div className="px-4 space-y-4">
        {/* ── FLOATING VIRTUAL WALLET CARD (METAL EMERALD & CHAMPAGNE GOLD) ── */}
        <div
          className="relative overflow-hidden rounded-[24px] p-5 text-white border border-white/15 shadow-[0_14px_34px_rgba(11,38,28,0.24)] dark:shadow-[0_16px_38px_rgba(0,0,0,0.6)]"
          style={{
            background: 'linear-gradient(135deg, #0A241B 0%, #124231 52%, #0D3024 100%)',
          }}
        >
          {/* Subtle Metallic Light Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 -right-12 w-48 h-48 rounded-full opacity-25"
            style={{
              background: 'radial-gradient(circle, rgba(232,188,102,0.55) 0%, rgba(69,200,150,0.18) 45%, transparent 72%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-10 w-44 h-44 rounded-full opacity-20"
            style={{
              background: 'radial-gradient(circle, rgba(69,200,150,0.5) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10 flex flex-col justify-between gap-5">
            {/* Card Header: Chip + Brand + Contactless */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CardChipSvg />
                <div>
                  <p className="text-[11px] font-extrabold tracking-wide text-white leading-none">
                    Tarunesha Pay
                  </p>
                  <p className="text-[10px] text-[#A9CEBE] font-medium mt-0.5 leading-none">
                    RT 05 · Digital Wallet
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[#A9CEBE]">
                <Wifi aria-hidden="true" className="w-4 h-4 rotate-90 stroke-[2]" />
              </div>
            </div>

            {/* Balance Display */}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A9CEBE]">
                {t('dompet.availableBalance')}
              </p>
              <p className="font-num text-[30px] font-extrabold tracking-tight text-white leading-tight mt-1">
                {hideSaldo ? 'Rp •••••••' : rp(dompetSaldo)}
              </p>
            </div>

            {/* Card Footer: Holder + Full Copyable Account Number */}
            <div className="flex items-end justify-between gap-2 pt-3 border-t border-white/12">
              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-[0.12em] text-[#9AC2B0]">
                  {isEn ? 'Account Holder' : 'Pemilik Dompet'}
                </p>
                <p className="text-xs font-bold tracking-wide text-white/95 truncate mt-0.5">
                  {currentUser?.nama}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyRekening}
                aria-label={isEn ? 'Copy account number' : 'Salin nomor rekening'}
                title={isEn ? 'Copy account number' : 'Salin nomor rekening'}
                className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 active:scale-95 transition-all"
              >
                <span className="font-num text-[11px] font-bold tracking-wide text-[#F0C875]">
                  {rekeningCopied ? (isEn ? 'Copied!' : 'Disalin!') : accountInfo.display}
                </span>
                {rekeningCopied ? (
                  <Check aria-hidden="true" className="w-3.5 h-3.5 text-[#9CE7BE] stroke-[2.5]" />
                ) : (
                  <Copy aria-hidden="true" className="w-3 h-3 text-[#F0C875] stroke-[2.2]" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ── MODERN PILL ACTION DOCK ── */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/dompet/topup')}
            className="flex-1 h-12 rounded-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
          >
            <Plus aria-hidden="true" className="w-4 h-4 stroke-[2.5]" />
            <span>{t('dompet.topup')}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/dompet/scan')}
            className="flex-1 h-12 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-bold flex items-center justify-center gap-1.5 shadow-[var(--shadow-card)] active:scale-[0.98] transition-all"
          >
            <ScanLine aria-hidden="true" className="w-4 h-4 text-[var(--brand-ink)] stroke-[2.1]" />
            <span>{t('dompet.scanQris')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('riwayat-dompet')
              el?.scrollIntoView({ behavior: 'smooth' })
            }}
            aria-label={t('dompet.history')}
            title={t('dompet.history')}
            className="w-12 h-12 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center shadow-[var(--shadow-card)] active:scale-90 transition-all flex-shrink-0"
          >
            <History aria-hidden="true" className="w-4 h-4 stroke-[2.1]" />
          </button>
        </div>

        {/* ── UNIFIED CASHFLOW CARD (MASUK / KELUAR) ── */}
        <Card className="p-3.5 grid grid-cols-2 divide-x divide-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5 pr-3">
            <div className="w-9 h-9 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0">
              <ArrowDownLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider truncate">
                {t('dompet.totalIn')}
              </p>
              <p className="font-num text-sm font-extrabold text-[var(--brand-ink)] mt-0.5 truncate">
                +{shortRp(totalMasuk)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pl-3">
            <div className="w-9 h-9 rounded-full bg-[var(--danger-soft)] text-[var(--danger-ink)] flex items-center justify-center flex-shrink-0">
              <ArrowUpRight aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider truncate">
                {t('dompet.totalOut')}
              </p>
              <p className="font-num text-sm font-extrabold text-[var(--danger-ink)] mt-0.5 truncate">
                -{shortRp(totalKeluar)}
              </p>
            </div>
          </div>
        </Card>

        {/* ── TOP-UP METHODS QUICK ACCESS ── */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2.5 px-1">
            {t('dompet.topupMethods')}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {topupMethods.map((m) => {
              const Icon = m.icon
              return (
                <Card
                  key={m.label}
                  onClick={() => navigate(`/dompet/topup?kanal=${m.kanal}`)}
                  className="p-3 flex flex-col items-center gap-1.5"
                >
                  <div className="w-10 h-10 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center">
                    <Icon aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)] text-center leading-tight">
                    {m.label}
                  </span>
                </Card>
              )
            })}
          </div>
        </div>

        {/* ── SCAN QRIS BANNER ── */}
        <Card
          onClick={() => navigate('/dompet/scan')}
          className="p-3.5 flex items-center gap-3.5"
        >
          <div className="w-11 h-11 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0">
            <ScanLine aria-hidden="true" className="w-5 h-5 stroke-[2]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-[var(--text-primary)]">{t('dompet.scanTitle')}</p>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug line-clamp-2">
              {t('dompet.scanDesc')}
            </p>
          </div>
          <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0 stroke-[2]" />
        </Card>

        {/* ── RIWAYAT TRANSAKSI ── */}
        <div id="riwayat-dompet">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              {t('dompet.txHistory')}
            </p>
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
                  className={`flex items-center gap-3 p-3.5 ${i < transaksi.length - 1 ? 'border-b border-[var(--border-subtle)]' : ''}`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      tx.amount > 0
                        ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                        : 'bg-[var(--danger-soft)] text-[var(--danger-ink)]'
                    }`}
                  >
                    {tx.amount > 0 ? (
                      <ArrowDownLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
                    ) : (
                      <ArrowUpRight aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[var(--text-primary)] truncate">{trText(tx.judul)}</p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">{trText(tx.sub)}</p>
                  </div>
                  <p
                    className={`font-num text-xs font-extrabold flex-shrink-0 ${
                      tx.amount > 0 ? 'text-[var(--brand-ink)]' : 'text-[var(--danger-ink)]'
                    }`}
                  >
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
