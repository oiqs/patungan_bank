import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Button from '../../components/Button'
import { useI18n } from '../../lib/i18n'

export default function Daftar() {
  const navigate = useNavigate()
  const { t } = useI18n()
  const [nama, setNama] = useState('')
  const [hp, setHp] = useState('')
  const [kode, setKode] = useState('')
  const [setuju, setSetuju] = useState(false)

  const isValid = nama.trim() && hp.trim() && kode.trim() && setuju

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pt-12">
      {/* Header */}
      <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="min-h-[44px] -ml-2 px-2 text-[var(--brand-ink)] text-sm font-bold active:scale-95 transition-transform mb-1 inline-flex items-center gap-1.5"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
          <span>{t('common.back')}</span>
        </button>
        <h1 className="text-[var(--text-primary)] text-2xl font-bold">{t('auth.createAccount')}</h1>
        <p className="text-[var(--text-secondary)] text-sm mt-0.5">{t('auth.joinTarunesha')}</p>
      </div>

      {/* Form */}
      <div className="flex-1 px-5 py-6 flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="daftar-nama" className="text-sm font-semibold text-[var(--text-primary)]">
            {t('auth.fullName')}
          </label>
          <input
            id="daftar-nama"
            type="text"
            placeholder={t('auth.fullNamePlaceholder')}
            value={nama}
            onChange={e => setNama(e.target.value)}
            className="w-full min-h-[46px] border border-[var(--border-subtle)] rounded-xl px-4 py-3 text-sm focus:border-[var(--brand)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="daftar-hp" className="text-sm font-semibold text-[var(--text-primary)]">
            {t('auth.phoneLabel')}
          </label>
          <div className="flex items-center border border-[var(--border-subtle)] rounded-xl bg-[var(--bg-surface)] overflow-hidden focus-within:border-[var(--brand)]">
            <span className="px-4 py-3 text-sm text-[var(--text-secondary)] font-semibold border-r border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
              +62
            </span>
            <input
              id="daftar-hp"
              type="tel"
              placeholder="812-xxxx-xxxx"
              value={hp}
              onChange={e => setHp(e.target.value)}
              className="flex-1 min-h-[46px] px-4 py-3 text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] font-num"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="daftar-kode" className="text-sm font-semibold text-[var(--text-primary)]">
            {t('auth.inviteCode')}
          </label>
          <input
            id="daftar-kode"
            type="text"
            placeholder={t('auth.inviteCodePlaceholder')}
            value={kode}
            onChange={e => setKode(e.target.value)}
            className="w-full min-h-[46px] border border-[var(--border-subtle)] rounded-xl px-4 py-3 text-sm focus:border-[var(--brand)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
          <p className="text-xs text-[var(--text-muted)]">{t('auth.inviteCodeHint')}</p>
        </div>

        <label htmlFor="daftar-setuju" className="flex items-start gap-3 min-h-[44px] py-1">
          <input
            id="daftar-setuju"
            type="checkbox"
            checked={setuju}
            onChange={e => setSetuju(e.target.checked)}
            className="mt-0.5 w-5 h-5 accent-[var(--brand)] rounded flex-shrink-0"
          />
          <span className="text-sm text-[var(--text-secondary)]">
            {t('auth.agreePrefix')}{' '}
            <span className="text-[var(--brand-ink)] font-semibold">{t('auth.agreeLink')}</span>{' '}
            {t('auth.agreeSuffix')}
          </span>
        </label>

        <div className="mt-2">
          <Button
            full
            size="lg"
            disabled={!isValid}
            onClick={() => navigate('/otp')}
          >
            {t('auth.sendOtp')}
          </Button>
        </div>
      </div>
    </div>
  )
}
