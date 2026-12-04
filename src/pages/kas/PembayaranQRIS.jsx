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
    <div className="inline-grid gap-0" style={{ gridTemplateColumns: `repeat(${pattern[0].length}, 1fr)` }}>
      {pattern.map((row, ri) =>
        row.map((cell, ci) => (
          <div
            key={`${ri}-${ci}`}
            className="w-3.5 h-3.5"
            style={{ backgroundColor: cell ? '#111F1A' : '#FFFFFF' }}
          />
        ))
      )}
    </div>
  )
}

export default function PembayaranQRIS() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const tagihanId = searchParams.get('id') || 't-nov26'

  const { tagihanIuran, bayarIuranWajib } = useBankStore()
  const { t, trText } = useI18n()
  const targetTagihan = tagihanIuran.find(item => item.id === tagihanId) || {
    judul: t('receipt.defaultTitle'),
    nominal: 10000,
  }

  const [seconds, setSeconds] = useState(300)
  const [tersimpan, setTersimpan] = useState(false)

  useEffect(() => {
    if (seconds <= 0) return
    const t = setInterval(() => setSeconds(s => s - 1), 1000)
    return () => clearInterval(t)
  }, [seconds])

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  const handleSimulasiBayarBerhasil = () => {
    bayarIuranWajib(tagihanId, 'qris')
    navigate('/kas/bukti', {
      state: {
        judul: targetTagihan.judul,
        nominal: targetTagihan.nominal,
        metode: 'QRIS Nasional (BCA/GoPay/OVO)',
      }
    })
  }

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[#F4F7F5] flex flex-col pt-12 pb-20">
      {/* Header */}
      <div className="bg-[#111F1A] px-5 py-4 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="text-white active:scale-95 transition-transform"
          title={t('common.back')}
        >
          <ArrowLeft className="w-5 h-5 stroke-[2]" />
        </button>
        <h1 className="text-white font-bold text-base">{t('qris.title')}</h1>
        <span className="text-white/60 text-xs">RT 05</span>
      </div>

      <div className="flex-1 flex flex-col items-center px-6 py-6 gap-5">
        {/* Nominal */}
        <div className="text-center">
          <p className="text-[#4A6358] text-xs font-semibold mb-0.5">{trText(targetTagihan.judul)}</p>
          <p className="text-[#111F1A] text-4xl font-extrabold">{rp(targetTagihan.nominal)}</p>
          <p className="text-[11px] text-[#8FA89E] mt-1">{t('qris.nmid')}</p>
        </div>

        {/* QR Box */}
        <div className="bg-white rounded-3xl p-5 shadow-lg border border-[#E2EBE7] flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#E84040]">QRIS</span>
            <span className="text-xs text-[#8FA89E]">|</span>
            <span className="text-[10px] text-[#4A6358] font-bold tracking-widest uppercase">{t('qris.officialPay')}</span>
          </div>
          <div className="p-3 border-2 border-[#E2EBE7] rounded-2xl bg-white keep-white shadow-inner">
            <QRPattern />
          </div>
          <p className="text-xs font-bold text-[#111F1A]">{t('qris.merchantName')}</p>
        </div>

        {/* Countdown */}
        <div className={`text-center px-6 py-2.5 rounded-full ${seconds < 60 ? 'bg-red-50 text-[#E84040]' : 'bg-[#E6F4EE] text-[#1A6B4A]'}`}>
          <p className="font-extrabold text-base flex items-center justify-center gap-1.5">
            <Clock className="w-4 h-4 stroke-[2]" />
            <span>{fmt(seconds)}</span>
          </p>
          <p className="text-[10px] opacity-80">{t('qris.countdownHint')}</p>
        </div>

        {/* Status Animation */}
        <div className="flex items-center gap-2 text-[#4A6358] text-xs font-medium">
          <div className="w-2.5 h-2.5 rounded-full bg-[#F5A623] animate-pulse" />
          {t('qris.waiting')}
        </div>

        {/* Actions */}
        <div className="flex gap-2.5 w-full">
          <button
            onClick={() => {
              setTersimpan(true)
              setTimeout(() => setTersimpan(false), 2000)
            }}
            className="flex-1 py-3 border border-[#E2EBE7] rounded-2xl text-xs font-bold text-[#4A6358] bg-white active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-sm"
          >
            {tersimpan ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#1A6B4A] stroke-[2.5]" />
                <span>{t('qris.saved')}</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 stroke-[2]" />
                <span>{t('qris.saveQr')}</span>
              </>
            )}
          </button>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: t('qris.shareTitle'), text: t('qris.shareText') })
              } else {
                alert(t('qris.linkCopied'))
              }
            }}
            className="flex-1 py-3 border border-[#E2EBE7] rounded-2xl text-xs font-bold text-[#4A6358] bg-white active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Share2 className="w-3.5 h-3.5 stroke-[2]" />
            <span>{t('qris.share')}</span>
          </button>
        </div>

        {/* Simulasi Trigger (Untuk demo wireframe & alur interaktif) */}
        <div className="w-full pt-2">
          <Button
            variant="primary"
            full
            size="lg"
            className="flex items-center justify-center gap-1.5"
            onClick={handleSimulasiBayarBerhasil}
          >
            <Zap className="w-4 h-4 stroke-[2.2]" />
            {t('qris.simulateBtn')}
          </Button>
          <p className="text-[10px] text-center text-[#8FA89E] mt-1.5">
            {t('qris.simulateHint')}
          </p>
        </div>
      </div>
    </div>
  )
}
