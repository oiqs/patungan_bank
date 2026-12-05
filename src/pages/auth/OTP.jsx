import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Smartphone } from 'lucide-react'
import Button from '../../components/Button'
import { useI18n } from '../../lib/i18n'

export default function OTP() {
  const navigate = useNavigate()
  const { t } = useI18n()
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [countdown, setCountdown] = useState(59)
  const inputs = useRef([])

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setInterval(() => setCountdown(c => c - 1), 1000)
    return () => clearInterval(timer)
  }, [countdown])

  const handleChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return
    const next = [...otp]
    next[idx] = val.slice(-1)
    setOtp(next)
    if (val && idx < 5) inputs.current[idx + 1]?.focus()
  }

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus()
    }
  }

  const isFull = otp.every(d => d !== '')

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pt-12">
      {/* Header */}
      <div className="px-5 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="min-h-[44px] -ml-2 px-2 text-[var(--brand-ink)] text-sm font-bold active:scale-95 transition-transform inline-flex items-center gap-1.5"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4 stroke-[2]" /> {t('common.back')}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center px-6 py-10 gap-6">
        <div className="w-16 h-16 rounded-2xl bg-[var(--brand-soft)] border border-[var(--border-subtle)] text-[var(--brand-ink)] flex items-center justify-center">
          <Smartphone aria-hidden="true" className="w-8 h-8 stroke-[2]" />
        </div>
        <div className="text-center">
          <h1 className="text-[var(--text-primary)] text-2xl font-bold mb-1">{t('auth.enterOtp')}</h1>
          <p className="text-[var(--text-secondary)] text-sm">{t('auth.otpSentTo')}</p>
        </div>

        {/* OTP Inputs */}
        <div className="flex gap-2.5">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={el => (inputs.current[i] = el)}
              type="tel"
              inputMode="numeric"
              aria-label={`Digit OTP ${i + 1}`}
              maxLength={1}
              value={digit}
              onChange={e => handleChange(e.target.value, i)}
              onKeyDown={e => handleKeyDown(e, i)}
              className={`w-12 h-14 text-center text-2xl font-num font-bold border-2 rounded-xl bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors ${
                digit ? 'border-[var(--brand)]' : 'border-[var(--border-subtle)]'
              }`}
            />
          ))}
        </div>

        <p className="text-[var(--text-muted)] text-xs font-num">
          {t('auth.resendIn')} <span className="font-bold text-[var(--brand-ink)]">{countdown}s</span>
        </p>

        <Button
          full
          disabled={!isFull}
          onClick={() => navigate('/buat-pin')}
          className="max-w-xs"
        >
          {t('auth.verifyOtp')}
        </Button>
      </div>
    </div>
  )
}
