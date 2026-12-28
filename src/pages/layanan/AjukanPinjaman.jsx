import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Sprout,
  Waves,
  AlertCircle,
  Calculator,
  Camera,
  Check,
  Send,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import { rp, shortRp } from '../../lib/format'
import { hitungSimulasiPinjaman } from '../../lib/loan'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function AjukanPinjaman() {
  const navigate = useNavigate()
  const location = useLocation()
  const prefill = location.state || {}
  const { currentUser, ajukanPinjaman } = useBankStore()
  const { t, trText } = useI18n()

  const [jenis, setJenis] = useState(prefill.jenis || 'Pertanian')
  const [nominal, setNominal] = useState(() => {
    const initial = Number(prefill.nominal) || 1000000
    return Math.min(Math.max(300000, initial), currentUser.plafonTersedia || 2000000)
  })
  const [tenor, setTenor] = useState(prefill.tenor || 6)
  const [tujuan, setTujuan] = useState('')
  const [fotoLahan, setFotoLahan] = useState(null)
  const [penjamin, setPenjamin] = useState('Siti Rahayu, S.E. (RT 05)')
  const [setujuSyarat, setSetujuSyarat] = useState(false)
  const [berhasil, setBerhasil] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!berhasil) return
    containerRef.current?.closest('main')?.scrollTo({ top: 0, behavior: 'instant' })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [berhasil])

  const simulasi = hitungSimulasiPinjaman(nominal, tenor)
  const cicilanPerBulan = simulasi.cicilanPerBulan
  const totalBayar = simulasi.totalBayar

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!setujuSyarat || !tujuan.trim()) return

    ajukanPinjaman({
      jenis,
      judul: `Modal Usaha ${jenis}`,
      nominal,
      tenor,
      bungaPersen: simulasi.bungaPersenPerBulan,
      tujuan: tujuan.trim(),
      penjamin,
      fotoLahan: fotoLahan || 'foto_lahan_default.jpg',
    })

    setBerhasil(true)
    setTimeout(() => {
      navigate('/layanan')
    }, 2000)
  }

  return (
    <div ref={containerRef} className="no-scrollbar min-h-full bg-[var(--bg-canvas)] flex flex-col pb-24">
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
        <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] tracking-tight flex-1 truncate">{t('loan.title')}</h1>
      </div>

      <div className="p-4 space-y-4">
        {berhasil ? (
          <Card className="p-8 text-center flex flex-col items-center gap-4 my-6">
            <div className="w-16 h-16 rounded-full bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)]">
              <CheckCircle2 aria-hidden="true" className="w-9 h-9 stroke-[2]" />
            </div>
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">{t('loan.sentTitle')}</h2>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-xs">
              {t('loan.sentDesc', { amount: rp(nominal) })}
            </p>
            <span className="text-xs text-[var(--brand-ink)] font-bold bg-[var(--brand-soft)] px-4 py-1.5 rounded-full">
              {t('loan.sentStatus')}
            </span>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Plafon Info Metal Emerald Card */}
            <div
              className="rounded-[22px] p-4 text-white border border-white/15 flex items-center justify-between gap-2"
              style={{
                background: 'linear-gradient(135deg, #0A241B 0%, #124231 55%, #0E3426 100%)',
              }}
            >
              <div>
                <p className="text-[11px] text-[#A9CEBE] font-semibold">{t('loan.maxLimit')}</p>
                <p className="font-num text-xl font-extrabold mt-0.5">{rp(currentUser.plafonTersedia)}</p>
              </div>
              <span className="font-num text-xs bg-white/12 border border-white/20 text-[#F0C875] px-3 py-1 rounded-full font-bold">
                {t('loan.scoreBadge', { score: currentUser.skor })}
              </span>
            </div>

            {/* Pilihan Jenis */}
            <div>
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-2 px-1">
                {t('loan.sectorLabel')}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Pertanian', icon: Sprout, color: 'text-[var(--brand-ink)]' },
                  { label: 'Perikanan', icon: Waves, color: 'text-[var(--accent-ink)]' },
                  { label: 'Pribadi/Darurat', icon: AlertCircle, color: 'text-[var(--danger-ink)]' },
                ].map(item => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setJenis(item.label)}
                      className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 text-center transition-colors ${
                        jenis === item.label
                          ? 'border-[var(--brand)] bg-[var(--brand-soft)] font-bold text-[var(--brand-ink)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <div className={item.color}>
                        <Icon aria-hidden="true" className="w-6 h-6 stroke-[2]" />
                      </div>
                      <span className="text-xs">{trText(item.label)}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Nominal Slider */}
            <div>
              <div className="flex justify-between items-center mb-1.5 px-1">
                <label htmlFor="loan-nominal-range" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                  {t('loan.amountLabel')}
                </label>
                <span className="font-num text-base font-extrabold text-[var(--brand-ink)]">{rp(nominal)}</span>
              </div>
              <input
                id="loan-nominal-range"
                type="range"
                min={300000}
                max={currentUser.plafonTersedia}
                step={100000}
                value={nominal}
                onChange={e => setNominal(Number(e.target.value))}
                className="w-full accent-[var(--brand)] mb-2"
              />
              <div className="font-num flex justify-between text-[11px] text-[var(--text-muted)] mb-3">
                <span>{shortRp(300000)}</span>
                <span>{t('loan.maxPrefix', { amount: shortRp(currentUser.plafonTersedia) })}</span>
              </div>
            </div>

            {/* Pilihan Tenor */}
            <div>
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5 px-1">
                {t('loan.tenorLabel')}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[3, 6, 12].map(tn => (
                  <button
                    key={tn}
                    type="button"
                    onClick={() => setTenor(tn)}
                    className={`font-num min-h-[44px] py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                      tenor === tn
                        ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {tn} {t('common.months')}
                  </button>
                ))}
              </div>
            </div>

            {/* Ringkasan Simulasi */}
            <div className="bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-2xl p-4 space-y-2">
              <p className="text-xs font-bold text-[var(--accent-ink)] flex items-center gap-1.5">
                <Calculator aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                {t('loan.simTitle')}
              </p>
              <div className="flex justify-between text-xs text-[var(--text-primary)]">
                <span>{t('loan.monthlyInst')}</span>
                <strong className="font-num">{rp(cicilanPerBulan)} / {t('common.monthShort')}</strong>
              </div>
              <div className="flex justify-between text-xs text-[var(--text-primary)]">
                <span>{t('loan.totalReturn')}</span>
                <strong className="font-num">{rp(totalBayar)}</strong>
              </div>
              <div className="flex justify-between text-[11px] text-[var(--accent-ink)]">
                <span>{t('loan.serviceLabel')}</span>
                <span>{t('loan.serviceRate')}</span>
              </div>
            </div>

            {/* Tujuan Penggunaan */}
            <div>
              <label htmlFor="loan-purpose-input" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1 px-1">
                {t('loan.purposeLabel')}
              </label>
              <textarea
                id="loan-purpose-input"
                rows={3}
                value={tujuan}
                onChange={e => setTujuan(e.target.value)}
                placeholder={t('loan.purposePlaceholder')}
                className="w-full border border-[var(--border-subtle)] rounded-xl p-3.5 text-xs focus:border-[var(--brand)] bg-[var(--bg-surface)] text-[var(--text-primary)] leading-relaxed"
                required
              />
            </div>

            {/* Unggah Foto Lahan / Kolam */}
            <div>
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1 px-1">
                {t('loan.photoLabel')}
              </p>
              <div className="border-2 border-dashed border-[var(--border-subtle)] rounded-2xl p-4 text-center bg-[var(--bg-surface)] flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]">
                  <Camera aria-hidden="true" className="w-6 h-6 stroke-[1.8]" />
                </div>
                <p className="text-xs font-semibold text-[var(--text-secondary)] flex items-center gap-1">
                  {fotoLahan ? (
                    <>
                      <Check aria-hidden="true" className="w-3.5 h-3.5 text-[var(--brand-ink)] stroke-[2.5]" />
                      <span>{t('loan.photoAttached')}</span>
                    </>
                  ) : (
                    t('loan.photoPrompt')
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setFotoLahan('foto_lahan_terverifikasi.jpg')}
                  className="min-h-[40px] px-3 text-xs text-[var(--brand-ink)] font-bold underline"
                >
                  {fotoLahan ? t('loan.changePhoto') : t('loan.pickPhoto')}
                </button>
              </div>
            </div>

            {/* Penjamin */}
            <div>
              <label htmlFor="loan-guarantor-select" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1 px-1">
                {t('loan.guarantorLabel')}
              </label>
              <select
                id="loan-guarantor-select"
                value={penjamin}
                onChange={e => setPenjamin(e.target.value)}
                className="w-full min-h-[46px] border border-[var(--border-subtle)] rounded-xl px-4 py-3 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              >
                <option value="Siti Rahayu, S.E. (RT 05)">Siti Rahayu, S.E. (RT 05)</option>
                <option value="Hendra Pratama, S.Kom. (RT 05)">Hendra Pratama, S.Kom. (RT 05)</option>
                <option value="Ahmad Fauzi (RT 05)">Ahmad Fauzi (RT 05)</option>
                <option value="Dewi Lestari (RT 05)">Dewi Lestari (RT 05)</option>
                <option value="Roni Wijaya (RT 05)">Roni Wijaya (RT 05)</option>
              </select>
            </div>

            {/* Checkbox Persetujuan */}
            <label htmlFor="loan-agree-check" className="flex items-start gap-3 px-1 min-h-[44px] py-1">
              <input
                id="loan-agree-check"
                type="checkbox"
                checked={setujuSyarat}
                onChange={e => setSetujuSyarat(e.target.checked)}
                className="mt-0.5 rounded accent-[var(--brand)] w-5 h-5 flex-shrink-0"
              />
              <span className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t('loan.agreeText')}
              </span>
            </label>

            <Button
              type="submit"
              variant="primary"
              full
              size="lg"
              disabled={!setujuSyarat || !tujuan.trim()}
            >
              <Send aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              <span>{t('loan.submitBtn')}</span>
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
