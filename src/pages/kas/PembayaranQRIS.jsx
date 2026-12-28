import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  Download,
  Share2,
  Check,
  Zap,
} from 'lucide-react'
import { rp } from '../../lib/format'
import Button from '../../components/Button'
import PinVerifyModal from '../../components/PinVerifyModal'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

function QRPattern() {
  const pattern = [
    [1,1,1,1,1,1,1,0,1,0,0,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,0,0,1,0,0,1,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,0,1,0,0,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1],
    [0,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,0,0],
    [1,1,0,1,1,0,1,1,0,1,1,0,1,0,1,1,0,1,0],
    [0,1,1,0,0,1,0,0,1,0,0,1,0,1,1,0,1,0,1],
    [1,0,1,1,0,0,1,0,0,1,0,0,1,1,0,1,0,1,1],
    [0,0,0,0,0,0,0,0,1,0,1,1,0,0,1,0,0,0,1],
    [1,1,1,1,1,1,1,0,0,1,0,0,1,0,1,0,1,0,0],
    [1,0,0,0,0,0,1,0,1,0,1,0,0,1,0,1,0,1,1],
    [1,0,1,1,1,0,1,0,0,1,1,1,1,0,1,0,1,0,1],
    [1,0,1,1,1,0,1,0,1,0,0,0,0,1,0,0,1,1,0],
    [1,0,1,1,1,0,1,0,0,1,1,0,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,1,0,1,0,0,1,0,0,1,0,0,0,0],
    [1,1,1,1,1,1,1,0,0,1,0,0,1,1,0,1,0,1,0],
  ]
  return (
    <div
      role="img"
      aria-label="Kode QRIS Patungan Bank RT 05"
      className="inline-grid gap-0"
      style={{ gridTemplateColumns: `repeat(${pattern[0].length}, 1fr)` }}
    >
      {pattern.map((row, ri) =>
        row.map((cell, ci) => (
          <div
            key={`${ri}-${ci}`}
            className="w-3.5 h-3.5"
            style={{ backgroundColor: cell ? '#16231D' : '#FFFFFF' }}
          />
        ))
      )}
    </div>
  )
}

export default function PembayaranQRIS() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { tagihanIuran, bayarIuranWajib } = useBankStore()
  const { isEn, t, trText } = useI18n()
  const tagihanId = searchParams.get('id') || tagihanIuran[0]?.id || 't-des26'
  const targetTagihan = tagihanIuran.find(item => item.id === tagihanId) || {
    judul: t('receipt.defaultTitle'),
    nominal: 10000,
  }

  const [seconds, setSeconds] = useState(300)
  const [tersimpan, setTersimpan] = useState(false)
  const [showPinModal, setShowPinModal] = useState(false)

  useEffect(() => {
    if (seconds <= 0) return
    const timer = setInterval(() => setSeconds(s => s - 1), 1000)
    return () => clearInterval(timer)
  }, [seconds])

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  const handleEksekusiBayarQRIS = () => {
    setShowPinModal(false)
    const res = bayarIuranWajib(tagihanId, 'qris')
    navigate('/kas/bukti', {
      state: {
        headerTitle: isEn ? 'QRIS Payment Proof' : 'Bukti Kirim QRIS',
        successTitle: isEn ? 'Payment Sent for Verification' : 'Pembayaran Menunggu Verifikasi',
        statusLabel: isEn ? 'Pending Treasurer Verification' : 'Menunggu Verifikasi Bendahara',
        judul: targetTagihan.judul,
        nominal: targetTagihan.nominal,
        metode: 'QRIS Nasional (BCA/GoPay/OVO)',
        refNo: typeof res === 'object' ? res?.refNo : undefined,
        refPrefix: 'QRS',
        returnTo: '/kas',
        returnLabel: isEn ? 'Back to Treasury' : 'Kembali ke Kas RT',
      },
    })
  }

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pt-12 pb-20">
      {/* Header */}
      <div className="bg-[var(--hero-start)] px-5 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          title={t('common.back')}
          className="w-11 h-11 -ml-2 rounded-xl flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-colors"
        >
          <ArrowLeft aria-hidden="true" className="w-5 h-5 stroke-[2]" />
        </button>
        <h1 className="text-white font-bold text-base">{t('qris.title')}</h1>
        <span className="text-[var(--hero-muted)] text-xs font-semibold">RT 05</span>
      </div>

      <div className="flex-1 flex flex-col items-center px-6 py-6 gap-5">
        {/* Nominal */}
        <div className="text-center">
          <p className="text-[var(--text-secondary)] text-xs font-semibold mb-0.5">{trText(targetTagihan.judul)}</p>
          <p className="font-num text-[var(--text-primary)] text-4xl font-extrabold">{rp(targetTagihan.nominal)}</p>
          <p className="font-num text-[11px] text-[var(--text-muted)] mt-1">{t('qris.nmid')} (Demo)</p>
        </div>

        {/* QR Box */}
        <div className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-subtle)] shadow-[var(--shadow-card)] flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--danger-ink)]">QRIS</span>
            <span className="text-xs text-[var(--text-muted)]">|</span>
            <span className="text-[11px] text-[var(--text-secondary)] font-bold tracking-wider uppercase">{t('qris.officialPay')}</span>
          </div>
          <div className="p-3 border-2 border-[var(--border-subtle)] rounded-xl bg-white">
            <QRPattern />
          </div>
          <p className="text-xs font-bold text-[var(--text-primary)]">{t('qris.merchantName')}</p>
        </div>

        {/* Countdown */}
        <div className={`text-center px-6 py-2.5 rounded-xl border ${
          seconds < 60
            ? 'bg-[var(--danger-soft)] text-[var(--danger-ink)] border-[var(--danger-border)]'
            : 'bg-[var(--brand-soft)] text-[var(--brand-ink)] border-[var(--border-subtle)]'
        }`}>
          <p className="font-num font-extrabold text-base flex items-center justify-center gap-1.5">
            <Clock aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            <span>{fmt(seconds)}</span>
          </p>
          <p className="text-[11px] font-medium">{t('qris.countdownHint')}</p>
        </div>

        {/* Status */}
        <div className="flex items-center gap-2 text-[var(--text-secondary)] text-xs font-semibold">
          <Clock aria-hidden="true" className="w-4 h-4 text-[var(--accent-ink)] stroke-[2]" />
          <span>{t('qris.waiting')}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2.5 w-full">
          <button
            type="button"
            onClick={() => {
              setTersimpan(true)
              setTimeout(() => setTersimpan(false), 2000)
            }}
            className="flex-1 min-h-[44px] py-3 border border-[var(--border-subtle)] rounded-xl text-xs font-bold text-[var(--text-secondary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition-colors flex items-center justify-center gap-1.5"
          >
            {tersimpan ? (
              <>
                <Check aria-hidden="true" className="w-3.5 h-3.5 text-[var(--brand-ink)] stroke-[2.5]" />
                <span>{t('qris.saved')}</span>
              </>
            ) : (
              <>
                <Download aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                <span>{t('qris.saveQr')}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: t('qris.shareTitle'), text: t('qris.shareText') })
              } else {
                alert(t('qris.linkCopied'))
              }
            }}
            className="flex-1 min-h-[44px] py-3 border border-[var(--border-subtle)] rounded-xl text-xs font-bold text-[var(--text-secondary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.98] transition-colors flex items-center justify-center gap-1.5"
          >
            <Share2 aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
            <span>{t('qris.share')}</span>
          </button>
        </div>

        {/* Simulasi Trigger */}
        <div className="w-full pt-2">
          <Button
            variant="primary"
            full
            size="lg"
            onClick={() => setShowPinModal(true)}
          >
            <Zap aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
            <span>{t('qris.simulateBtn')}</span>
          </Button>
          <p className="text-[11px] text-center text-[var(--text-muted)] mt-1.5">
            {t('qris.simulateHint')}
          </p>
        </div>
      </div>

      <PinVerifyModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onVerified={handleEksekusiBayarQRIS}
        subtitle={trText(targetTagihan.judul)}
        amount={targetTagihan.nominal}
      />
    </div>
  )
}
