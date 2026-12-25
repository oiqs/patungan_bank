import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Landmark,
  Building2,
  QrCode,
  Store,
  Wallet,
  CheckCircle2,
  Check,
  Copy,
  Zap,
  Share2,
  CalendarClock,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import PinVerifyModal from '../../components/PinVerifyModal'
import { rp, shortRp } from '../../lib/format'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

const quickNominal = [50000, 100000, 200000, 500000]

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

export default function TopUp() {
  const navigate = useNavigate()
  const { currentUser, dompetSaldo, topupDompet } = useBankStore()
  const { isEn, t } = useI18n()
  const containerRef = useRef(null)

  const metodeList = [
    { id: 'bca', nama: 'BCA Virtual Account', icon: Landmark, va: '8219-0812-3456-7890' },
    { id: 'bri', nama: 'BRI Virtual Account (BRIVA)', icon: Building2, va: '7721-0812-3456-7890' },
    { id: 'qris', nama: isEn ? 'Instant QRIS' : 'QRIS Instan', icon: QrCode, va: isEn ? 'Scan Dynamic QRIS' : 'Scan QRIS Dinamis' },
    { id: 'alfa', nama: 'Alfamart / Indomaret', icon: Store, va: isEn ? 'CODE: TRN-992102' : 'KODE: TRN-992102' },
  ]

  const [selectedId, setSelectedId] = useState('bca')
  const selectedMetode = metodeList.find(m => m.id === selectedId) || metodeList[0]
  const [nominal, setNominal] = useState(100000)
  const [customInput, setCustomInput] = useState('')
  const [salinStatus, setSalinStatus] = useState(false)
  const [salinBukti, setSalinBukti] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [showPinModal, setShowPinModal] = useState(false)

  const activeNominal = customInput ? Number(customInput) : nominal

  useEffect(() => {
    if (!receipt) return
    const scrollParent = containerRef.current?.closest('main')
    if (scrollParent) {
      scrollParent.scrollTo({ top: 0, behavior: 'instant' })
    }
    containerRef.current?.scrollTo?.({ top: 0, behavior: 'instant' })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [receipt])

  const handleSalin = () => {
    navigator.clipboard?.writeText(selectedMetode.va)
    setSalinStatus(true)
    setTimeout(() => setSalinStatus(false), 1500)
  }

  const handleProsesTopUp = () => {
    setErrorMsg('')
    if (!activeNominal || activeNominal < 10000) {
      setErrorMsg(isEn ? 'Minimum top-up amount is Rp 10,000.' : 'Nominal top-up minimal Rp 10.000.')
      return
    }
    setShowPinModal(true)
  }

  const handleEksekusiTopUp = () => {
    setShowPinModal(false)
    const result = topupDompet(activeNominal, selectedMetode.nama)
    setReceipt({
      refNo: result.refNo,
      timestamp: result.timestamp,
      nominal: result.nominal,
      metode: result.metode,
      va: selectedMetode.va,
      penerima: currentUser?.nama || 'Anggota RT 05',
      saldoAkhir: result.saldoAkhir,
    })
  }

  const handleBagikanBukti = () => {
    if (!receipt) return
    const waktu = formatReceiptDateTime(receipt.timestamp, isEn)
    const text = [
      'Patungan Bank Tarunesha RT 05 - Bukti Top-Up',
      `No. Referensi: ${receipt.refNo}`,
      `Tanggal & Waktu: ${waktu}`,
      `Metode: ${receipt.metode}`,
      `Nominal: ${rp(receipt.nominal)}`,
      'Status: Berhasil',
    ].join('\n')

    if (navigator.share) {
      navigator.share({ title: 'Bukti Top-Up Patungan Bank', text }).catch(() => {})
    } else {
      navigator.clipboard?.writeText(text)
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
          onClick={() => (receipt ? navigate('/dompet') : navigate(-1))}
          aria-label={t('common.back')}
          title={t('common.back')}
          className="w-11 h-11 -ml-2 rounded-xl flex items-center justify-center text-[var(--brand-ink)] hover:bg-[var(--bg-subtle)] active:scale-95 transition-colors"
        >
          <ArrowLeft aria-hidden="true" className="w-5 h-5 stroke-[2]" />
        </button>
        <h1 className="text-[var(--text-primary)] font-bold text-base flex-1">
          {receipt
            ? (isEn ? 'Top-Up Receipt' : 'Bukti Top-Up')
            : t('topup.title')}
        </h1>
      </div>

      <div className="p-4 space-y-4">
        {receipt ? (
          <div className="space-y-4 animate-fade-in">
            {/* Kartu Struk Top-Up Realistis */}
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] px-5 py-6 text-white text-center flex flex-col items-center gap-2">
                <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-[#9CE7BE]">
                  <CheckCircle2 aria-hidden="true" className="w-8 h-8 stroke-[2.2]" />
                </div>
                <h2 className="text-lg font-extrabold tracking-tight mt-1">{t('topup.successTitle')}</h2>
                <p className="font-num text-3xl font-extrabold tracking-tight">+{rp(receipt.nominal)}</p>
                <span className="font-num inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/15 border border-white/20 text-[var(--hero-muted)] px-3 py-1 rounded-full">
                  <CalendarClock aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                  {formatReceiptDateTime(receipt.timestamp, isEn)}
                </span>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] px-4">
                {[
                  { label: isEn ? 'Reference No.' : 'No. Referensi', value: receipt.refNo, mono: true },
                  { label: isEn ? 'Date & Time' : 'Tanggal & Waktu', value: formatReceiptDateTime(receipt.timestamp, isEn), mono: true },
                  { label: isEn ? 'Top-Up Method' : 'Metode Top-Up', value: receipt.metode },
                  { label: isEn ? 'Recipient Wallet' : 'Tujuan Dompet', value: `${receipt.penerima} (RT 05)` },
                  { label: isEn ? 'Top-Up Amount' : 'Nominal Top-Up', value: rp(receipt.nominal), mono: true },
                  { label: isEn ? 'Admin Fee' : 'Biaya Admin', value: isEn ? 'Free (Rp 0)' : 'Gratis (Rp 0)', mono: true },
                  { label: isEn ? 'Status' : 'Status Transaksi', value: isEn ? 'Success' : 'Berhasil', highlight: true },
                ].map((row) => (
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

            <div className="space-y-2">
              <Button
                full
                size="lg"
                variant="primary"
                onClick={() => navigate('/dompet')}
              >
                <Wallet aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                <span>{isEn ? 'Back to Wallet' : 'Kembali ke Dompet'}</span>
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  full
                  size="md"
                  variant="outline"
                  onClick={handleBagikanBukti}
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
                <Button
                  full
                  size="md"
                  variant="secondary"
                  onClick={() => setReceipt(null)}
                >
                  <span>{isEn ? 'Top-Up Again' : 'Top-Up Lagi'}</span>
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Saldo Saat Ini */}
            <div className="bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] rounded-2xl p-4 text-white flex items-center justify-between">
              <div>
                <p className="text-xs text-[var(--hero-muted)] font-semibold">{t('topup.currentBalance')}</p>
                <p className="font-num text-2xl font-extrabold mt-0.5">{rp(dompetSaldo)}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center text-white">
                <Wallet aria-hidden="true" className="w-6 h-6 stroke-[2]" />
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger-ink)] text-xs font-bold p-3 rounded-xl text-center"
              >
                {errorMsg}
              </div>
            )}

            {/* Pilihan Nominal Cepat */}
            <div>
              <label htmlFor="topup-custom-nominal" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-2 px-1">
                {t('topup.chooseAmount')}
              </label>
              <div className="grid grid-cols-2 gap-2 mb-2">
                {quickNominal.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => { setNominal(n); setCustomInput(''); setErrorMsg('') }}
                    className={`font-num min-h-[44px] py-3 px-4 rounded-xl border text-sm font-bold transition-colors ${
                      activeNominal === n && !customInput
                        ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {shortRp(n)}
                  </button>
                ))}
              </div>

              <input
                id="topup-custom-nominal"
                type="number"
                placeholder={t('topup.customPlaceholder')}
                value={customInput}
                onChange={e => { setCustomInput(e.target.value); setErrorMsg('') }}
                className="font-num w-full min-h-[46px] border border-[var(--border-subtle)] rounded-xl px-4 py-3 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              />
            </div>

            {/* Pilihan Metode Pembayaran */}
            <div>
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-2 px-1">
                {t('topup.methodLabel')}
              </p>
              <div className="space-y-2">
                {metodeList.map((m) => {
                  const Icon = m.icon
                  const isSelected = selectedMetode.id === m.id
                  return (
                    <Card
                      key={m.id}
                      onClick={() => setSelectedId(m.id)}
                      className={`p-3.5 flex items-center gap-3 ${
                        isSelected
                          ? 'border-2 border-[var(--brand)] bg-[var(--brand-soft)]/50'
                          : 'border border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0">
                        <Icon aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-[var(--text-primary)]">{m.nama}</p>
                        <p className="font-num text-xs text-[var(--text-muted)] mt-0.5">{m.va}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        isSelected ? 'border-[var(--brand)] bg-[var(--brand)]' : 'border-[var(--border-strong)]'
                      }`}>
                        {isSelected && <Check aria-hidden="true" className="w-3 h-3 text-white stroke-[2.5]" />}
                      </div>
                    </Card>
                  )
                })}
              </div>
            </div>

            {/* Box Instruksi & Copy VA */}
            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">{t('topup.payNumber', { name: selectedMetode.nama })}</p>
                  <p className="font-num text-sm font-bold text-[var(--text-primary)] mt-0.5">{selectedMetode.va}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSalin}
                  className="min-h-[44px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--brand-ink)] px-3.5 py-2 rounded-xl active:scale-95 flex items-center gap-1.5"
                >
                  {salinStatus ? (
                    <>
                      <Check aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>{t('topup.copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                      <span>{t('topup.copy')}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-secondary)] space-y-1">
                <p>{t('topup.step1')}</p>
                <p>{t('topup.step2', { amount: rp(activeNominal) })}</p>
                <p>{t('topup.step3')}</p>
              </div>
            </Card>

            {/* Tombol Simulasi Pembayaran Instan */}
            <div className="pt-2">
              <Button
                variant="primary"
                full
                size="lg"
                onClick={handleProsesTopUp}
              >
                <Zap aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
                <span>{t('topup.confirmBtn')}</span>
              </Button>
              <p className="text-center text-[11px] text-[var(--text-muted)] mt-2">
                {t('topup.confirmHint')}
              </p>
            </div>
          </>
        )}
      </div>

      <PinVerifyModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onVerified={handleEksekusiTopUp}
        subtitle={`Top-Up · ${selectedMetode.nama}`}
        amount={activeNominal}
      />
    </div>
  )
}
