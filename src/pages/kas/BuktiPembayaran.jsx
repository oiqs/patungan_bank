import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { CheckCircle2, Share2, Home } from 'lucide-react'
import { rp } from '../../lib/format'
import Button from '../../components/Button'
import { useI18n } from '../../lib/i18n'

export default function BuktiPembayaran() {
  const navigate = useNavigate()
  const location = useLocation()
  const customData = location.state || {}
  const { lang, t, trText } = useI18n()

  const [refNo] = useState(() => `TRN-${Date.now().toString().slice(-8)}`)
  const [txTimestamp] = useState(() => Date.now())
  const txTimeText = new Date(txTimestamp).toLocaleDateString(
    lang === 'en' ? 'en-US' : 'id-ID',
    { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' },
  )

  const details = [
    { label: t('receipt.refNo'), value: refNo },
    { label: t('receipt.txTime'), value: txTimeText },
    { label: t('receipt.payType'), value: trText(customData.judul) || t('receipt.defaultTitle') },
    { label: t('receipt.totalAmount'), value: rp(customData.nominal || 10000) },
    { label: t('receipt.channel'), value: customData.metode || (lang === 'en' ? 'Dynamic QRIS' : 'QRIS Dinamis') },
    { label: t('receipt.verifyStatus'), value: t('receipt.autoPaid') },
  ]

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Patungan Bank Tarunesha',
        text: `${trText(customData.judul) || t('receipt.defaultTitle')} - ${rp(customData.nominal || 10000)} (${details[0].value})`,
      })
    } else {
      alert(t('receipt.copied'))
    }
  }

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col items-center pt-12 px-5 py-8 gap-5 pb-20">
      {/* Success Badge */}
      <div className="w-20 h-20 rounded-2xl bg-[var(--brand-soft)] border border-[var(--border-subtle)] flex items-center justify-center animate-scale-up">
        <CheckCircle2 aria-hidden="true" className="w-11 h-11 text-[var(--brand-ink)] stroke-[2]" />
      </div>

      <div className="text-center">
        <h1 className="text-[var(--text-primary)] text-2xl font-extrabold tracking-tight">{t('receipt.successTitle')}</h1>
        <p className="text-[var(--text-secondary)] text-xs mt-1 max-w-xs">
          {t('receipt.successDesc')}
        </p>
      </div>

      {/* Detail Card Struk */}
      <div className="w-full bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] overflow-hidden shadow-[var(--shadow-card)] divide-y divide-[var(--border-subtle)]">
        <div className="bg-[var(--hero-start)] text-white p-4 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--hero-muted)]">{t('receipt.officialDigital')}</p>
          <p className="text-base font-extrabold mt-0.5">PATUNGAN BANK TARUNESHA RT 05</p>
        </div>

        {details.map((d, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 px-5 py-3.5 text-xs"
          >
            <span className="text-[var(--text-muted)] font-medium">{d.label}</span>
            <span className="font-num font-bold text-[var(--text-primary)] text-right">{d.value}</span>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2.5 w-full mt-2">
        <Button
          full
          size="md"
          variant="outline"
          onClick={handleShare}
        >
          <Share2 aria-hidden="true" className="w-4 h-4 stroke-[2]" />
          <span>{t('receipt.shareReceipt')}</span>
        </Button>
        <Button
          full
          size="lg"
          variant="primary"
          onClick={() => navigate('/beranda')}
        >
          <Home aria-hidden="true" className="w-4 h-4 stroke-[2]" />
          <span>{t('receipt.backHome')}</span>
        </Button>
      </div>
    </div>
  )
}
