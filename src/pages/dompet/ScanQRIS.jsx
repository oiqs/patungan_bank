import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Zap,
  ScanLine,
  QrCode,
  Fingerprint,
  Delete,
} from 'lucide-react'
import Button from '../../components/Button'
import { rp } from '../../lib/format'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function ScanQRIS() {
  const navigate = useNavigate()
  const { dompetSaldo, currentUser } = useBankStore()
  const { t } = useI18n()

  const [tahap, setTahap] = useState('scan')
  const [merchant] = useState('KAS TARUNESHA RT 05')
  const [nominalBayar, setNominalBayar] = useState(10000)
  const [pinInput, setPinInput] = useState('')
  const [errorPin, setErrorPin] = useState('')

  const handleDeteksiQR = () => {
    setTahap('konfirmasi')
  }

  const handleKonfirmasiBayar = () => {
    if (!nominalBayar || nominalBayar <= 0) return
    setTahap('pin')
  }

  const handleInputPin = (digit) => {
    setErrorPin('')
    if (digit === 'del') {
      setPinInput(p => p.slice(0, -1))
      return
    }
    if (digit === 'bio') {
      prosesSukses()
      return
    }
    if (pinInput.length < 6) {
      const next = pinInput + digit
      setPinInput(next)
      if (next.length === 6) {
        if (next === currentUser.pin) {
          prosesSukses()
        } else {
          setErrorPin(t('scan.wrongPin'))
          setPinInput('')
        }
      }
    }
  }

  const prosesSukses = () => {
    navigate('/kas/bukti', {
      state: {
        judul: merchant,
        nominal: nominalBayar,
        metode: 'Scan QRIS (Tarunesha Pay)',
      },
    })
  }

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[#0E1612] text-white flex flex-col pt-12">
      {/* Header */}
      <div className="px-5 py-3 flex items-center justify-between border-b border-white/10">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          title={t('common.back')}
          className="w-11 h-11 -ml-2 rounded-xl flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-colors"
        >
          <ArrowLeft aria-hidden="true" className="w-5 h-5 stroke-[2]" />
        </button>
        <h1 className="text-sm font-bold tracking-wide">{t('scan.title')}</h1>
        <Zap aria-hidden="true" className="w-4 h-4 text-[#9CE7BE] stroke-[2]" />
      </div>

      {tahap === 'scan' && (
        <div className="flex-1 flex flex-col items-center justify-between p-6">
          <p className="text-xs text-[#DCECE3] text-center max-w-xs mt-2">
            {t('scan.hint')}
          </p>

          {/* Viewfinder Scanner */}
          <div className="relative w-64 h-64 border-2 border-white/30 rounded-2xl overflow-hidden flex items-center justify-center my-auto">
            <div className="absolute top-2 left-2 w-8 h-8 border-t-4 border-l-4 border-[#66D49B] rounded-tl-lg" />
            <div className="absolute top-2 right-2 w-8 h-8 border-t-4 border-r-4 border-[#66D49B] rounded-tr-lg" />
            <div className="absolute bottom-2 left-2 w-8 h-8 border-b-4 border-l-4 border-[#66D49B] rounded-bl-lg" />
            <div className="absolute bottom-2 right-2 w-8 h-8 border-b-4 border-r-4 border-[#66D49B] rounded-br-lg" />

            <div className="absolute inset-x-0 top-1/2 h-0.5 bg-[#66D49B]/80" />
            <ScanLine aria-hidden="true" className="w-16 h-16 opacity-35 stroke-[1.5]" />
          </div>

          <div className="w-full space-y-3">
            <button
              type="button"
              onClick={handleDeteksiQR}
              className="w-full min-h-[48px] py-3.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-bold rounded-xl active:scale-[0.98] transition-colors flex items-center justify-center gap-2"
            >
              <QrCode aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              <span>{t('scan.simulateBtn')}</span>
            </button>
            <p className="font-num text-[11px] text-center text-[#DCECE3]">
              {t('scan.walletAvail', { amount: rp(dompetSaldo) })}
            </p>
          </div>
        </div>
      )}

      {/* TAHAP KONFIRMASI */}
      {tahap === 'konfirmasi' && (
        <div className="flex-1 bg-[var(--bg-canvas)] text-[var(--text-primary)] rounded-t-[28px] p-6 flex flex-col justify-between mt-6">
          <div>
            <div className="w-12 h-1 bg-[var(--border-strong)] rounded-full mx-auto mb-4" />
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-bold text-center">{t('scan.confirmTitle')}</p>
            <h2 className="text-xl font-bold text-center mt-1">{merchant}</h2>
            <p className="font-num text-xs text-center text-[var(--text-secondary)] mt-0.5">NMID: ID102026110992 (Demo)</p>

            <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-5 my-6 text-center">
              <label htmlFor="scan-nominal-input" className="text-xs text-[var(--text-muted)] font-semibold block">
                {t('scan.amountLabel')}
              </label>
              <div className="flex items-center justify-center gap-1 mt-1">
                <span className="text-lg font-bold text-[var(--brand-ink)]">Rp</span>
                <input
                  id="scan-nominal-input"
                  type="number"
                  min={1000}
                  value={nominalBayar}
                  onChange={e => setNominalBayar(Number(e.target.value))}
                  className="font-num text-3xl font-extrabold text-[var(--text-primary)] text-center w-40 bg-transparent"
                />
              </div>
              <p className="font-num text-xs text-[var(--text-secondary)] mt-2">{t('scan.sourceLabel', { amount: rp(dompetSaldo) })}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Button
              full
              size="lg"
              variant="primary"
              disabled={!nominalBayar || nominalBayar <= 0}
              onClick={handleKonfirmasiBayar}
            >
              {t('scan.continuePin')}
            </Button>
            <Button full size="md" variant="ghost" onClick={() => setTahap('scan')}>
              {t('common.cancel')}
            </Button>
          </div>
        </div>
      )}

      {/* TAHAP PIN */}
      {tahap === 'pin' && (
        <div className="flex-1 bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-t-[28px] p-6 flex flex-col items-center justify-between mt-4">
          <div className="w-full flex flex-col items-center">
            <div className="w-12 h-1 bg-[var(--border-strong)] rounded-full mx-auto mb-4" />
            <p className="text-sm font-bold text-[var(--text-primary)]">{t('scan.enterPin')}</p>
            <p className="font-num text-xs text-[var(--text-muted)] mt-0.5">{t('scan.confirmPay', { amount: rp(nominalBayar) })}</p>

            {errorPin && (
              <p role="alert" className="text-xs font-bold text-[var(--danger-ink)] mt-2 bg-[var(--danger-soft)] border border-[var(--danger-border)] px-3 py-1 rounded-lg">
                {errorPin}
              </p>
            )}

            <div className="flex gap-3 my-6" aria-label="Indikator PIN">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full transition-all ${
                    i < pinInput.length ? 'bg-[var(--brand-ink)] scale-110' : 'bg-[var(--border-subtle)]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 w-64 max-w-xs mb-4">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'del'].map(key => (
              <button
                key={key}
                type="button"
                aria-label={key === 'bio' ? 'Konfirmasi biometrik' : key === 'del' ? 'Hapus digit' : key}
                onClick={() => handleInputPin(key)}
                className="h-14 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] font-num font-bold text-lg active:scale-95 transition-colors flex items-center justify-center text-[var(--text-primary)]"
              >
                {key === 'bio' ? (
                  <Fingerprint aria-hidden="true" className="w-6 h-6 text-[var(--brand-ink)] stroke-[2]" />
                ) : key === 'del' ? (
                  <Delete aria-hidden="true" className="w-6 h-6 text-[var(--text-secondary)] stroke-[2]" />
                ) : (
                  key
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
