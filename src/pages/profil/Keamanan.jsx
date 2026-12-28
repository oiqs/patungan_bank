import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ShieldCheck, KeyRound, Fingerprint, Smartphone, Lightbulb, X } from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function Keamanan() {
  const navigate = useNavigate()
  const { currentUser, toggleFingerprint, setPin } = useBankStore()
  const { t } = useI18n()

  const [modalGantiPin, setModalGantiPin] = useState(false)
  const [pinLama, setPinLama] = useState('')
  const [pinBaru, setPinBaru] = useState('')
  const [konfirmasiPin, setKonfirmasiPin] = useState('')
  const [pesanError, setPesanError] = useState('')
  const [suksesMsg, setSuksesMsg] = useState('')

  const handleSimpanPin = (e) => {
    e.preventDefault()
    setPesanError('')

    if (pinLama !== currentUser.pin) {
      setPesanError(t('security.errWrongOld'))
      return
    }
    if (pinBaru.length !== 6 || !/^\d+$/.test(pinBaru)) {
      setPesanError(t('security.errLength'))
      return
    }
    if (pinBaru !== konfirmasiPin) {
      setPesanError(t('security.errMismatch'))
      return
    }

    const res = setPin(pinBaru)
    if (res && res.success === false) {
      setPesanError(res.message)
      return
    }
    setSuksesMsg(t('security.successUpdated'))
    setTimeout(() => {
      setModalGantiPin(false)
      setPinLama('')
      setPinBaru('')
      setKonfirmasiPin('')
      setSuksesMsg('')
    }, 1500)
  }

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pb-24">
      {/* Sticky Header */}
      <div className="bg-[var(--bg-surface)] pt-12 pb-3 px-4 border-b border-[var(--border-subtle)] flex items-center gap-2.5 sticky top-0 z-10">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          title={t('common.back')}
          className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-90 transition-all flex-shrink-0"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
        </button>
        <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] tracking-tight flex-1 truncate">{t('security.title')}</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Banner Status */}
        <div
          className="rounded-[22px] p-4 text-white border border-white/15 flex items-center gap-3.5"
          style={{
            background: 'linear-gradient(135deg, #0A241B 0%, #124231 55%, #0E3426 100%)',
          }}
        >
          <div className="w-11 h-11 rounded-full bg-white/12 border border-white/20 flex items-center justify-center text-[#9CE7BE] flex-shrink-0">
            <ShieldCheck aria-hidden="true" className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <p className="font-bold text-sm">{t('security.protectedTitle')}</p>
            <p className="text-[#A9CEBE] text-xs mt-0.5">{t('security.protectedSub')}</p>
          </div>
        </div>

        {/* Pengaturan PIN & Biometrik */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
            {t('security.authSection')}
          </p>
          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            <div className="p-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)]">
                  <KeyRound aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{t('security.pinTitle')}</p>
                  <p className="text-xs text-[var(--text-muted)]">{t('security.pinSub')}</p>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => setModalGantiPin(true)}>
                {t('security.changePin')}
              </Button>
            </div>

            <div className="p-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)]">
                  <Fingerprint aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{t('security.fingerprintTitle')}</p>
                  <p className="text-xs text-[var(--text-muted)]">{t('security.fingerprintSub')}</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={!!currentUser.fingerprintAktif}
                aria-label={t('security.fingerprintTitle')}
                onClick={toggleFingerprint}
                className={`w-12 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
                  currentUser.fingerprintAktif ? 'bg-[var(--brand)]' : 'bg-[var(--border-strong)]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                    currentUser.fingerprintAktif ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </Card>
        </div>

        {/* Perangkat Terdaftar */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
            {t('security.connectedDevice')}
          </p>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)]">
                <Smartphone aria-hidden="true" className="w-5 h-5 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-[var(--text-primary)] truncate">{currentUser.perangkat}</p>
                  <span className="text-[11px] bg-[var(--brand-soft)] text-[var(--brand-ink)] font-bold px-2 py-0.5 rounded-md">
                    {t('security.activeBadge')}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('security.lastLogin')}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Edukasi Keamanan */}
        <div className="bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-2xl p-4 flex gap-3 items-start">
          <Lightbulb aria-hidden="true" className="w-5 h-5 text-[var(--accent-ink)] flex-shrink-0 mt-0.5 stroke-[2]" />
          <div className="text-xs text-[var(--text-primary)] leading-relaxed">
            <strong className="block mb-0.5 text-[var(--accent-ink)]">{t('security.tipsTitle')}</strong>
            {t('security.tipsDesc')}
          </div>
        </div>
      </div>

      {/* MODAL GANTI PIN */}
      <Modal
        isOpen={modalGantiPin}
        onClose={() => setModalGantiPin(false)}
        labelledBy="modal-ganti-pin-title"
      >
        <div className="flex items-center justify-between">
          <h3 id="modal-ganti-pin-title" className="font-bold text-base text-[var(--text-primary)]">
            {t('security.modalTitle')}
          </h3>
          <button
            type="button"
            onClick={() => setModalGantiPin(false)}
            aria-label={t('common.close')}
            className="w-11 h-11 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors"
          >
            <X aria-hidden="true" className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {pesanError && (
          <div role="alert" className="bg-[var(--danger-soft)] text-[var(--danger-ink)] text-xs p-3 rounded-xl border border-[var(--danger-border)]">
            {pesanError}
          </div>
        )}

        {suksesMsg && (
          <div role="status" className="bg-[var(--brand-soft)] text-[var(--brand-ink)] text-xs p-3 rounded-xl border border-[var(--border-subtle)] font-bold">
            {suksesMsg}
          </div>
        )}

        <form onSubmit={handleSimpanPin} className="space-y-3">
          <div>
            <label htmlFor="sec-old-pin" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1">
              {t('security.currentPin')}
            </label>
            <input
              id="sec-old-pin"
              type="password"
              maxLength={6}
              value={pinLama}
              onChange={(e) => setPinLama(e.target.value)}
              placeholder={t('security.currentPinPlaceholder')}
              className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:border-[var(--brand)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              required
            />
          </div>

          <div>
            <label htmlFor="sec-new-pin" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1">
              {t('security.newPin')}
            </label>
            <input
              id="sec-new-pin"
              type="password"
              maxLength={6}
              value={pinBaru}
              onChange={(e) => setPinBaru(e.target.value)}
              placeholder={t('security.newPinPlaceholder')}
              className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:border-[var(--brand)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              required
            />
          </div>

          <div>
            <label htmlFor="sec-confirm-pin" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1">
              {t('security.confirmPin')}
            </label>
            <input
              id="sec-confirm-pin"
              type="password"
              maxLength={6}
              value={konfirmasiPin}
              onChange={(e) => setKonfirmasiPin(e.target.value)}
              placeholder={t('security.confirmPinPlaceholder')}
              className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm focus:border-[var(--brand)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              required
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" full onClick={() => setModalGantiPin(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="primary" full>
              {t('security.savePin')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
