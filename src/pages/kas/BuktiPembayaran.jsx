import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Share2,
  Home,
  Check,
  CalendarClock,
} from 'lucide-react'
import { rp } from '../../lib/format'
import Card from '../../components/Card'
import Button from '../../components/Button'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

function formatReceiptDateTime(timestamp, isEn) {
  const date = new Date(timestamp)
  const datePart = date.toLocaleDateString(isEn ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const timePart = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).replace('.', ':')
  return `${datePart}, ${timePart} WIB`
}

function buildRefNo(timestamp, prefix = 'TRN') {
  const d = new Date(timestamp)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${prefix}-${y}${m}${day}-${String(timestamp).slice(-4)}`
}

export default function BuktiPembayaran() {
  const navigate = useNavigate()
  const location = useLocation()
  const customData = location.state || {}
  const { currentUser } = useBankStore()
  const { isEn, t, trText } = useI18n()
  const containerRef = useRef(null)

  const [txTimestamp] = useState(() => customData.timestamp || Date.now())
  const [refNo] = useState(() => customData.refNo || buildRefNo(customData.timestamp || Date.now(), customData.refPrefix || 'TRN'))
  const [salinBukti, setSalinBukti] = useState(false)

  useEffect(() => {
    const scrollParent = containerRef.current?.closest('main')
    if (scrollParent) {
      scrollParent.scrollTo({ top: 0, behavior: 'instant' })
    }
    containerRef.current?.scrollTo?.({ top: 0, behavior: 'instant' })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const txTimeText = formatReceiptDateTime(txTimestamp, isEn)
  const judulTransaksi = trText(customData.judul) || t('receipt.defaultTitle')
  const nominalTransaksi = Number(customData.nominal || 10000)
  const metodeTransaksi = customData.metode || (isEn ? 'Dynamic QRIS' : 'QRIS Dinamis')
  const statusLabel = customData.statusLabel || t('receipt.autoPaid')
  const headerTitle = customData.headerTitle || (isEn ? 'Payment Receipt' : 'Bukti Pembayaran')
  const successHeading = customData.successTitle || t('receipt.successTitle')
  const returnTo = customData.returnTo || '/beranda'
  const returnLabel = customData.returnLabel || t('receipt.backHome')

  const details = [
    { label: t('receipt.refNo'), value: refNo, mono: true },
    { label: isEn ? 'Date & Time' : 'Tanggal & Waktu', value: txTimeText, mono: true },
    { label: t('receipt.payType'), value: judulTransaksi },
    { label: isEn ? 'Sender / Member' : 'Pengirim / Anggota', value: `${currentUser?.nama || 'Anggota'} (RT 05)` },
    { label: t('receipt.channel'), value: metodeTransaksi },
    { label: t('receipt.totalAmount'), value: rp(nominalTransaksi), mono: true },
    { label: isEn ? 'Admin Fee' : 'Biaya Admin', value: isEn ? 'Free (Rp 0)' : 'Gratis (Rp 0)', mono: true },
    { label: t('receipt.verifyStatus'), value: statusLabel, highlight: true },
  ]

  const handleShare = () => {
    const receiptText = [
      'Patungan Bank Tarunesha RT 05 - Bukti Transaksi Resmi',
      `No. Referensi: ${refNo}`,
      `Tanggal & Waktu: ${txTimeText}`,
      `Transaksi: ${judulTransaksi}`,
      `Pengirim: ${currentUser?.nama || 'Anggota'} (RT 05)`,
      `Metode: ${metodeTransaksi}`,
      `Nominal: ${rp(nominalTransaksi)}`,
      `Status: ${statusLabel}`,
    ].join('\n')

    if (navigator.share) {
      navigator.share({
        title: 'Patungan Bank Tarunesha - Bukti Pembayaran',
        text: receiptText,
      }).catch(() => {})
    } else {
      navigator.clipboard?.writeText(receiptText)
      setSalinBukti(true)
      setTimeout(() => setSalinBukti(false), 2000)
    }
  }

  return (
    <div
      ref={containerRef}
      className="no-scrollbar min-h-full bg-[var(--bg-canvas)] flex flex-col pt-12 pb-8"
    >
      {/* Header */}
      <div className="bg-[var(--bg-surface)] px-5 py-3 border-b border-[var(--border-subtle)] flex items-center gap-2 sticky top-0 z-10">
        <button
          type="button"
          onClick={() => navigate(returnTo)}
          aria-label={t('common.back')}
          title={t('common.back')}
          className="w-11 h-11 -ml-2 rounded-xl flex items-center justify-center text-[var(--brand-ink)] hover:bg-[var(--bg-subtle)] active:scale-95 transition-colors"
        >
          <ArrowLeft aria-hidden="true" className="w-5 h-5 stroke-[2]" />
        </button>
        <h1 className="text-[var(--text-primary)] font-bold text-base flex-1">{headerTitle}</h1>
      </div>

      <div className="p-4 space-y-4 animate-fade-in">
        {/* Kartu Struk Resmi */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] px-5 py-6 text-white text-center flex flex-col items-center gap-2">
            <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-[#9CE7BE]">
              <CheckCircle2 aria-hidden="true" className="w-8 h-8 stroke-[2.2]" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--hero-muted)]">
              {t('receipt.officialDigital')}
            </p>
            <h2 className="text-lg font-extrabold tracking-tight leading-tight">{successHeading}</h2>
            <p className="font-num text-3xl font-extrabold tracking-tight">{rp(nominalTransaksi)}</p>
            <span className="font-num inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/15 border border-white/20 text-[var(--hero-muted)] px-3 py-1 rounded-full">
              <CalendarClock aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
              {txTimeText}
            </span>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] px-4">
            {details.map((row) => (
              <div key={row.label} className="py-3 flex items-center justify-between gap-3 text-xs">
                <span className="text-[var(--text-muted)] font-medium">{row.label}</span>
                <span
                  className={`text-right font-bold ${row.mono ? 'font-num' : ''} ${
                    row.highlight
                      ? 'text-[var(--brand-ink)] bg-[var(--brand-soft)] px-2.5 py-0.5 rounded-md'
                      : 'text-[var(--text-primary)]'
                  }`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Actions */}
        <div className="space-y-2">
          <Button
            full
            size="lg"
            variant="primary"
            onClick={() => navigate(returnTo)}
          >
            <span>{returnLabel}</span>
          </Button>

          <div className={`grid gap-2 ${returnTo !== '/beranda' ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <Button
              full
              size="md"
              variant="outline"
              onClick={handleShare}
            >
              {salinBukti ? (
                <>
                  <Check aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
                  <span>{isEn ? 'Copied' : 'Bukti Disalin'}</span>
                </>
              ) : (
                <>
                  <Share2 aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                  <span>{isEn ? 'Share Receipt' : 'Bagikan Bukti'}</span>
                </>
              )}
            </Button>

            {returnTo !== '/beranda' && (
              <Button
                full
                size="md"
                variant="secondary"
                onClick={() => navigate('/beranda')}
              >
                <Home aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                <span>{isEn ? 'Home' : 'Beranda'}</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
