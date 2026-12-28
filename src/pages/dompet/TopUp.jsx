import { useState, useRef, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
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
  Clock,
  Download,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import PinVerifyModal from '../../components/PinVerifyModal'
import { rp, shortRp } from '../../lib/format'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

const quickNominal = [50000, 100000, 200000, 500000]

const QR_MATRIX = [
  [1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,1,0,0,1,0,1,1,0,0,0,0,0,1],
  [1,0,1,1,1,0,1,0,1,1,0,0,1,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,0,0,1,1,1,0,1,1,1,0,1],
  [1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,1,1,0,1],
  [1,0,0,0,0,0,1,0,0,1,0,1,1,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1],
  [0,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,0,0],
  [1,0,1,1,0,1,1,1,0,1,1,0,1,1,0,1,0,1,0],
  [0,1,0,0,1,0,0,1,1,0,0,1,0,0,1,0,1,0,1],
  [1,1,1,0,1,1,1,0,0,1,1,0,1,1,0,1,1,1,0],
  [0,0,0,0,0,0,0,0,1,0,1,1,0,1,0,0,1,0,1],
  [1,1,1,1,1,1,1,0,0,1,0,0,1,0,1,1,0,1,0],
  [1,0,0,0,0,0,1,0,1,0,1,1,0,1,0,0,1,0,1],
  [1,0,1,1,1,0,1,0,0,1,0,0,1,1,1,0,1,1,0],
  [1,0,1,1,1,0,1,0,1,1,1,0,0,0,1,1,0,0,1],
  [1,0,1,1,1,0,1,0,0,0,1,1,1,0,0,1,1,1,0],
  [1,0,0,0,0,0,1,0,1,0,0,1,0,1,1,0,0,1,0],
  [1,1,1,1,1,1,1,0,0,1,1,0,1,0,1,1,1,0,1],
]

const BARCODE_WIDTHS = [2,1,3,1,1,2,1,3,2,1,1,2,3,1,2,1,1,3,2,1,2,1,3,1,2,1,1,2,3,1,2,1]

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

function getPhoneSuffix(telepon = '') {
  const digits = String(telepon).replace(/\D/g, '')
  if (digits.length >= 10) return digits.slice(-10)
  return '0812345678'
}

export default function TopUp() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { currentUser, dompetSaldo, topupDompet } = useBankStore()
  const { isEn, t } = useI18n()
  const containerRef = useRef(null)

  const rawKanal = searchParams.get('kanal')
  const initialKanal = ['bank', 'qris', 'minimarket'].includes(rawKanal) ? rawKanal : 'bank'
  const [kanal, setKanal] = useState(initialKanal)

  const phoneTail = getPhoneSuffix(currentUser?.telepon)

  const bankOptions = [
    { id: 'bca', nama: 'BCA Virtual Account', sub: 'm-BCA / KlikBCA / ATM BCA', icon: Landmark, code: `8219-${phoneTail.slice(0, 4)}-${phoneTail.slice(4)}` },
    { id: 'bri', nama: 'BRI Virtual Account (BRIVA)', sub: 'BRImo / ATM BRI', icon: Building2, code: `7721-${phoneTail.slice(0, 4)}-${phoneTail.slice(4)}` },
    { id: 'mandiri', nama: 'Mandiri Virtual Account', sub: 'Livin by Mandiri / ATM', icon: Landmark, code: `8902-${phoneTail.slice(0, 4)}-${phoneTail.slice(4)}` },
  ]

  const minimarketOptions = [
    { id: 'alfamart', nama: 'Alfamart / Alfamidi', sub: isEn ? 'Cash at cashier · Free admin' : 'Bayar tunai di kasir · Bebas admin', icon: Store, code: `ALF-${phoneTail.slice(-6)}` },
    { id: 'indomaret', nama: 'Indomaret / Ceriamart', sub: isEn ? 'Cash at cashier · Free admin' : 'Bayar tunai di kasir · Bebas admin', icon: Store, code: `IDM-${phoneTail.slice(-6)}` },
  ]

  const [selectedBankId, setSelectedBankId] = useState('bca')
  const [selectedStoreId, setSelectedStoreId] = useState('alfamart')
  const [nominal, setNominal] = useState(100000)
  const [customInput, setCustomInput] = useState('')
  const [salinStatus, setSalinStatus] = useState(false)
  const [qrSaved, setQrSaved] = useState(false)
  const [salinBukti, setSalinBukti] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [showPinModal, setShowPinModal] = useState(false)

  const activeNominal = customInput ? Number(customInput) : nominal

  const selectedBank = bankOptions.find((b) => b.id === selectedBankId) || bankOptions[0]
  const selectedStore = minimarketOptions.find((s) => s.id === selectedStoreId) || minimarketOptions[0]

  const activeMethodMeta =
    kanal === 'bank'
      ? { nama: selectedBank.nama, code: selectedBank.code, label: 'Nomor Virtual Account' }
      : kanal === 'qris'
        ? {
            nama: isEn ? 'Instant QRIS' : 'QRIS Instan',
            code: `QRIS-TRN-${phoneTail.slice(-6)}`,
            label: 'Kode Referensi QRIS',
          }
        : {
            nama: selectedStore.nama,
            code: selectedStore.code,
            label: isEn ? 'Cashier Payment Code' : 'Kode Pembayaran Kasir',
          }

  const handleSwitchKanal = (nextKanal) => {
    setKanal(nextKanal)
    setSalinStatus(false)
    setQrSaved(false)
    setSearchParams({ kanal: nextKanal }, { replace: true })
  }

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
    navigator.clipboard?.writeText(activeMethodMeta.code)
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
    const result = topupDompet(activeNominal, activeMethodMeta.nama)
    setReceipt({
      refNo: result.refNo,
      timestamp: result.timestamp,
      nominal: result.nominal,
      metode: result.metode,
      va: activeMethodMeta.code,
      penerima: currentUser?.nama || 'Anggota RT 05',
      rekening: currentUser?.rekeningBank || 'Tarunesha Pay · RT 05',
      biayaAdmin: 0,
      saldoAkhir: result.saldoAkhir,
    })
  }

  const handleSalinBukti = () => {
    if (!receipt) return
    const waktuStr = formatReceiptDateTime(receipt.timestamp, isEn)
    const teks = [
      'BUKTI TRANSAKSI PATUNGAN BANK TARUNESHA',
      `Status   : ${isEn ? 'SUCCESS' : 'BERHASIL'}`,
      `Jenis    : Top-Up Dompet`,
      `Nominal  : ${rp(receipt.nominal)}`,
      `Admin    : Rp 0`,
      `Total    : ${rp(receipt.nominal)}`,
      `Metode   : ${receipt.metode}`,
      `Kode/VA  : ${receipt.va}`,
      `Penerima : ${receipt.penerima}`,
      `Waktu    : ${waktuStr}`,
      `No. Ref  : ${receipt.refNo}`,
    ].join('\n')

    if (navigator.share) {
      navigator.share({ title: 'Bukti Top-Up Patungan Bank', text: teks }).catch(() => {})
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(teks)
      setSalinBukti(true)
      setTimeout(() => setSalinBukti(false), 2000)
    }
  }

  const kanalTabs = [
    { key: 'bank', label: t('dompet.bankTransfer'), icon: Landmark },
    { key: 'qris', label: 'QRIS', icon: QrCode },
    { key: 'minimarket', label: t('dompet.minimarket'), icon: Store },
  ]

  const headerTitle = receipt
    ? (isEn ? 'Transaction Receipt' : 'Bukti Transaksi')
    : kanal === 'bank'
      ? (isEn ? 'Top-Up via Bank Transfer' : 'Top-Up Transfer Bank')
      : kanal === 'qris'
        ? (isEn ? 'Top-Up via QRIS' : 'Top-Up QRIS Instan')
        : (isEn ? 'Top-Up at Minimarket' : 'Top-Up via Minimarket')

  return (
    <div ref={containerRef} className="no-scrollbar min-h-full bg-[var(--bg-canvas)] flex flex-col pb-24">
      {/* Sticky Header (aman di bawah Dynamic Island) */}
      <div className="bg-[var(--bg-surface)] pt-12 pb-3 px-4 border-b border-[var(--border-subtle)] flex items-center gap-2.5 sticky top-0 z-10">
        <button
          type="button"
          onClick={() => navigate(receipt ? '/dompet' : -1)}
          aria-label={t('common.back')}
          title={t('common.back')}
          className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-90 transition-all flex-shrink-0"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
        </button>
        <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] tracking-tight flex-1 truncate">
          {headerTitle}
        </h1>
      </div>

      <div className="p-4 space-y-4">
        {receipt ? (
          <div className="space-y-4 animate-fade-in">
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] px-5 py-6 text-center text-white flex flex-col items-center gap-2">
                <div className="w-14 h-14 rounded-full bg-white/15 border border-white/25 flex items-center justify-center">
                  <CheckCircle2 aria-hidden="true" className="w-8 h-8 text-[#9CE7BE] stroke-[2.2]" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#9CE7BE]">
                  {isEn ? 'Transaction Successful' : 'Transaksi Berhasil'}
                </span>
                <h2 className="text-lg font-extrabold tracking-tight">{t('topup.successTitle')}</h2>
                <p className="font-num text-3xl font-extrabold tracking-tight mt-0.5">
                  +{rp(receipt.nominal)}
                </p>
                <p className="font-num text-[11px] text-[var(--hero-muted)] flex items-center gap-1.5 mt-1">
                  <CalendarClock aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                  <span>{formatReceiptDateTime(receipt.timestamp, isEn)}</span>
                </p>
              </div>

              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">{isEn ? 'Reference No.' : 'No. Referensi'}</span>
                  <span className="font-num font-bold text-[var(--text-primary)]">{receipt.refNo}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">{isEn ? 'Date & Time' : 'Tanggal & Waktu'}</span>
                  <span className="font-num font-semibold text-[var(--text-primary)] text-right">
                    {formatReceiptDateTime(receipt.timestamp, isEn)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">{isEn ? 'Recipient' : 'Tujuan Dompet'}</span>
                  <span className="font-semibold text-[var(--text-primary)] text-right">{receipt.penerima}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">{isEn ? 'Payment Channel' : 'Metode Top-Up'}</span>
                  <span className="font-semibold text-[var(--text-primary)] text-right">{receipt.metode}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">{isEn ? 'Code / VA' : 'Kode / No. VA'}</span>
                  <span className="font-num font-semibold text-[var(--text-secondary)] text-right">{receipt.va}</span>
                </div>

                <div className="border-t border-dashed border-[var(--border-strong)] my-2" />

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">{isEn ? 'Top-Up Amount' : 'Nominal Top-Up'}</span>
                  <span className="font-num font-semibold text-[var(--text-primary)]">{rp(receipt.nominal)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">{isEn ? 'Admin Fee' : 'Biaya Admin'}</span>
                  <span className="font-num font-semibold text-[var(--brand-ink)]">Rp 0 ({isEn ? 'Free' : 'Gratis'})</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                  <span className="text-xs font-bold text-[var(--text-primary)]">{isEn ? 'Total Paid' : 'Total Bayar'}</span>
                  <span className="font-num text-base font-extrabold text-[var(--brand-ink)]">{rp(receipt.nominal)}</span>
                </div>
              </div>
            </Card>

            <div className="space-y-2.5">
              <Button full size="lg" variant="primary" onClick={() => navigate('/dompet')}>
                <span>{isEn ? 'Done & Back to Wallet' : 'Selesai & Kembali ke Dompet'}</span>
              </Button>
              <div className="grid grid-cols-2 gap-2.5">
                <Button full size="md" variant="outline" onClick={handleSalinBukti}>
                  {salinBukti ? (
                    <>
                      <Check aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
                      <span>{isEn ? 'Copied!' : 'Disalin!'}</span>
                    </>
                  ) : (
                    <>
                      <Share2 aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                      <span>{isEn ? 'Share Receipt' : 'Bagikan Bukti'}</span>
                    </>
                  )}
                </Button>
                <Button full size="md" variant="secondary" onClick={() => setReceipt(null)}>
                  <span>{isEn ? 'Top-Up Again' : 'Top-Up Lagi'}</span>
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Switcher 3 Kanal (Transfer Bank | QRIS | Minimarket) */}
            <div className="grid grid-cols-3 gap-1.5 bg-[var(--bg-surface)] p-1.5 rounded-2xl border border-[var(--border-subtle)]">
              {kanalTabs.map((tab) => {
                const Icon = tab.icon
                const active = kanal === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => handleSwitchKanal(tab.key)}
                    aria-pressed={active}
                    className={`min-h-[40px] rounded-xl px-2 py-2 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                      active
                        ? 'bg-[var(--brand)] text-white shadow-xs'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <Icon aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.1] flex-shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Saldo Saat Ini */}
            <Card className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0">
                  <Wallet aria-hidden="true" className="w-4 h-4 stroke-[2.1]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {t('topup.currentBalance')}
                  </p>
                  <p className="font-num text-lg font-extrabold text-[var(--text-primary)] leading-tight mt-0.5">
                    {rp(dompetSaldo)}
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] flex-shrink-0">
                Tarunesha Pay
              </span>
            </Card>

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
              <div className="grid grid-cols-4 gap-1.5 mb-2">
                {quickNominal.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => { setNominal(n); setCustomInput(''); setErrorMsg('') }}
                    className={`font-num h-10 rounded-xl border text-xs font-bold transition-colors ${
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
                onChange={(e) => { setCustomInput(e.target.value); setErrorMsg('') }}
                className="font-num w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              />
            </div>

            {/* ════════ KANAL 1: TRANSFER BANK (VIRTUAL ACCOUNT) ════════ */}
            {kanal === 'bank' && (
              <div className="space-y-3">
                <div>
                  <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
                    {isEn ? 'Select Bank Virtual Account' : 'Pilih Bank Virtual Account'}
                  </p>
                  <div className="space-y-2">
                    {bankOptions.map((b) => {
                      const Icon = b.icon
                      const isSelected = selectedBank.id === b.id
                      return (
                        <Card
                          key={b.id}
                          onClick={() => setSelectedBankId(b.id)}
                          className={`p-3.5 flex items-center gap-3 ${
                            isSelected
                              ? 'border-2 border-[var(--brand)] bg-[var(--brand-soft)]/50'
                              : 'border border-[var(--border-subtle)]'
                          }`}
                        >
                          <div className="w-10 h-10 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0">
                            <Icon aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[var(--text-primary)] truncate">{b.nama}</p>
                            <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">{b.sub}</p>
                          </div>
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                            isSelected ? 'border-[var(--brand)] bg-[var(--brand)]' : 'border-[var(--border-strong)]'
                          }`}>
                            {isSelected && <Check aria-hidden="true" className="w-3 h-3 text-white stroke-[2.5]" />}
                          </div>
                        </Card>
                      )
                    })}
                  </div>
                </div>

                {/* Box Nomor Virtual Account */}
                <Card className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-[var(--text-muted)]">Nomor Virtual Account · {selectedBank.nama}</p>
                      <p className="font-num text-base font-extrabold text-[var(--text-primary)] tracking-wide mt-0.5">
                        {selectedBank.code}
                      </p>
                      <p className="text-[11px] text-[var(--brand-ink)] font-semibold mt-0.5">
                        a.n. Tarunesha Pay · {currentUser?.nama}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSalin}
                      className="h-9 bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--brand-ink)] px-3 rounded-full active:scale-95 flex items-center gap-1.5 flex-shrink-0"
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

                  <div className="border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-secondary)] space-y-1 leading-relaxed">
                    <p>1. Buka aplikasi m-Banking atau ATM bank pilihan Anda.</p>
                    <p>2. Pilih <strong>Transfer &gt; Virtual Account</strong> lalu tempel nomor VA di atas.</p>
                    <p>3. Masukkan nominal <strong>{rp(activeNominal)}</strong> (bebas biaya admin) lalu konfirmasi.</p>
                  </div>
                </Card>
              </div>
            )}

            {/* ════════ KANAL 2: QRIS INSTAN (DYNAMIC QR DISPLAY) ════════ */}
            {kanal === 'qris' && (
              <Card className="p-4 flex flex-col items-center text-center gap-3">
                <div className="w-full flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[var(--danger-ink)] tracking-wide">QRIS NASIONAL</span>
                  <span className="text-[11px] font-semibold text-[var(--brand-ink)] inline-flex items-center gap-1">
                    <Clock aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                    <span>Instan · 24 Jam</span>
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-[var(--border-subtle)] shadow-xs">
                  <div
                    role="img"
                    aria-label="Kode QRIS Top-Up Tarunesha Pay"
                    className="grid gap-0"
                    style={{ gridTemplateColumns: `repeat(${QR_MATRIX[0].length}, 1fr)` }}
                  >
                    {QR_MATRIX.map((row, ri) =>
                      row.map((cell, ci) => (
                        <div
                          key={`${ri}-${ci}`}
                          className="w-3 h-3"
                          style={{ backgroundColor: cell ? '#16231D' : '#FFFFFF' }}
                        />
                      )),
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    Tarunesha Pay · {currentUser?.nama}
                  </p>
                  <p className="font-num text-lg font-extrabold text-[var(--brand-ink)] mt-0.5">
                    {rp(activeNominal)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setQrSaved(true)
                    setTimeout(() => setQrSaved(false), 1800)
                  }}
                  className="h-9 px-4 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 active:scale-95 transition-colors"
                >
                  {qrSaved ? (
                    <>
                      <Check aria-hidden="true" className="w-3.5 h-3.5 text-[var(--brand-ink)] stroke-[2.5]" />
                      <span>Kode QR Tersimpan</span>
                    </>
                  ) : (
                    <>
                      <Download aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                      <span>Simpan Gambar QRIS</span>
                    </>
                  )}
                </button>

                <div className="w-full text-left border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-secondary)] space-y-1 leading-relaxed">
                  <p>1. Buka e-wallet atau m-Banking apa saja (GoPay, OVO, DANA, BCA, BRI, Mandiri).</p>
                  <p>2. Pilih <strong>Scan QRIS</strong> lalu pindai atau unggah gambar QR di atas.</p>
                  <p>3. Konfirmasi pembayaran <strong>{rp(activeNominal)}</strong> dan saldo langsung masuk otomatis.</p>
                </div>
              </Card>
            )}

            {/* ════════ KANAL 3: MINIMARKET (SETOR TUNAI KASIR + KODE BAYAR) ════════ */}
            {kanal === 'minimarket' && (
              <div className="space-y-3">
                <div>
                  <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
                    {isEn ? 'Select Minimarket Outlet' : 'Pilih Gerai Minimarket'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {minimarketOptions.map((s) => {
                      const Icon = s.icon
                      const isSelected = selectedStore.id === s.id
                      return (
                        <Card
                          key={s.id}
                          onClick={() => setSelectedStoreId(s.id)}
                          className={`p-3 flex flex-col gap-1.5 ${
                            isSelected
                              ? 'border-2 border-[var(--brand)] bg-[var(--brand-soft)]/50'
                              : 'border border-[var(--border-subtle)]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)] flex items-center justify-center">
                              <Icon aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                            </div>
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected ? 'border-[var(--brand)] bg-[var(--brand)]' : 'border-[var(--border-strong)]'
                            }`}>
                              {isSelected && <Check aria-hidden="true" className="w-2.5 h-2.5 text-white stroke-[2.8]" />}
                            </div>
                          </div>
                          <p className="text-xs font-bold text-[var(--text-primary)] leading-tight">{s.nama}</p>
                          <p className="text-[10px] text-[var(--text-muted)] leading-snug">{s.sub}</p>
                        </Card>
                      )
                    })}
                  </div>
                </div>

                {/* Kartu Kode Bayar Kasir + Barcode */}
                <Card className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                        Kode Bayar Kasir · {selectedStore.nama}
                      </p>
                      <p className="font-num text-xl font-extrabold tracking-[0.14em] text-[var(--text-primary)] mt-0.5">
                        {selectedStore.code}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSalin}
                      className="h-9 bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--brand-ink)] px-3 rounded-full active:scale-95 flex items-center gap-1.5 flex-shrink-0"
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

                  {/* Visual Barcode untuk Scan Kasir */}
                  <div
                    aria-hidden="true"
                    className="bg-white rounded-xl py-3 px-4 border border-[var(--border-subtle)] flex flex-col items-center gap-1.5"
                  >
                    <div className="flex items-stretch justify-center gap-[2px] h-10 w-full">
                      {BARCODE_WIDTHS.map((w, idx) => (
                        <div
                          key={idx}
                          className="bg-[#16231D] rounded-[0.5px]"
                          style={{ width: `${w * 2.4}px` }}
                        />
                      ))}
                    </div>
                    <span className="font-num text-[10px] font-bold tracking-[0.22em] text-[#16231D]">
                      {selectedStore.code} · {rp(activeNominal)}
                    </span>
                  </div>

                  <div className="border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-secondary)] space-y-1 leading-relaxed">
                    <p>1. Kunjungi gerai <strong>{selectedStore.nama}</strong> terdekat dan menuju kasir.</p>
                    <p>2. Sebutkan ingin <strong>Top-Up Tarunesha Pay</strong> lalu tunjukkan barcode / kode bayar di atas.</p>
                    <p>3. Serahkan uang tunai sebesar <strong>{rp(activeNominal)}</strong> dan simpan struk kasir sebagai bukti.</p>
                  </div>
                </Card>
              </div>
            )}

            {/* Tombol Konfirmasi Top-Up */}
            <div className="pt-1">
              <Button variant="primary" full size="lg" onClick={handleProsesTopUp}>
                <Zap aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
                <span>
                  {kanal === 'bank'
                    ? (isEn ? 'Confirm Bank Transfer' : 'Konfirmasi Transfer Bank')
                    : kanal === 'qris'
                      ? (isEn ? 'Confirm QRIS Payment' : 'Konfirmasi Pembayaran QRIS')
                      : (isEn ? 'Confirm Cashier Payment' : 'Konfirmasi Bayar di Kasir')}
                </span>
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
        subtitle={`Top-Up · ${activeMethodMeta.nama}`}
        amount={activeNominal}
      />
    </div>
  )
}
