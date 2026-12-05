import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Fingerprint } from 'lucide-react'
import Button from '../../components/Button'
import { useI18n } from '../../lib/i18n'

export default function BuatPIN() {
  const navigate = useNavigate()
  const { t } = useI18n()
  const [pin, setPin] = useState(['', '', '', '', '', ''])
  const [fingerprint, setFingerprint] = useState(false)

  const handleChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return
    const next = [...pin]
    next[idx] = val.slice(-1)
    setPin(next)
    if (val && idx < 5) {
      document.getElementById(`pin-${idx + 1}`)?.focus()
    }
  }

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !pin[idx] && idx > 0) {
      document.getElementById(`pin-${idx - 1}`)?.focus()
    }
  }

  const isFull = pin.every(d => d !== '')

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pt-12">
      <div className="flex-1 flex flex-col items-center px-6 py-10 gap-6">
        <div className="w-16 h-16 rounded-2xl bg-[var(--brand-soft)] border border-[var(--border-subtle)] text-[var(--brand-ink)] flex items-center justify-center">
          <Lock aria-hidden="true" className="w-8 h-8 stroke-[2]" />
        </div>

        <div className="text-center">
          <h1 className="text-[var(--text-primary)] text-2xl font-bold mb-1">{t('auth.createPinTitle')}</h1>
          <p className="text-[var(--text-secondary)] text-sm">{t('auth.createPinDesc')}</p>
        </div>

        {/* PIN Grid */}
        <div className="grid grid-cols-6 gap-2 w-full max-w-xs">
          {pin.map((digit, i) => (
            <input
              key={i}
              id={`pin-${i}`}
              type="password"
              inputMode="numeric"
              aria-label={`Digit PIN ${i + 1}`}
              maxLength={1}
              value={digit}
              onChange={e => handleChange(e.target.value, i)}
              onKeyDown={e => handleKeyDown(e, i)}
              className={`w-full aspect-square text-center text-2xl font-bold border-2 rounded-xl bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors ${
                digit ? 'border-[var(--brand)]' : 'border-[var(--border-subtle)]'
              }`}
            />
          ))}
        </div>

        {/* Fingerprint Toggle */}
        <div className="flex items-center justify-between w-full max-w-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)]">
              <Fingerprint aria-hidden="true" className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">{t('auth.enableFingerprint')}</p>
              <p className="text-xs text-[var(--text-muted)]">{t('auth.fasterSaferLogin')}</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={fingerprint}
            aria-label={t('auth.enableFingerprint')}
            onClick={() => setFingerprint(f => !f)}
            className={`w-12 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
              fingerprint ? 'bg-[var(--brand)]' : 'bg-[var(--border-strong)]'
            }`}
          >
            <div
              className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                fingerprint ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <Button
          full
          disabled={!isFull}
          onClick={() => navigate('/beranda')}
          className="max-w-xs"
        >
          {t('auth.savePinContinue')}
        </Button>
      </div>
    </div>
  )
}
