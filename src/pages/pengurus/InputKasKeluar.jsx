import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  ScanLine,
  Loader2,
  Check,
  FileText,
  Save,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import RoleGuard from '../../components/RoleGuard'
import { rp } from '../../lib/format'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function InputKasKeluar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { currentUser, kasSaldo, kegiatanList = [], sosialList = [], inputKasKeluar } = useBankStore()
  const { t, trRole, trText } = useI18n()

  const initialAlokasi = location.state?.kegiatanId
    ? `kg:${location.state.kegiatanId}`
    : location.state?.sosialId
      ? `ds:${location.state.sosialId}`
      : 'umum'

  const [keperluan, setKeperluan] = useState('')
  const [kategori, setKategori] = useState(
    location.state?.kegiatanId ? 'Kegiatan' : location.state?.sosialId ? 'Dana Sosial' : 'Operasional',
  )
  const [nominal, setNominal] = useState('')
  const [alokasiKey, setAlokasiKey] = useState(initialAlokasi)
  const [fotoNota, setFotoNota] = useState(null)
  const [isScanningAI, setIsScanningAI] = useState(false)
  const [aiDetectedInfo, setAiDetectedInfo] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [sukses, setSukses] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!sukses) return
    containerRef.current?.closest('main')?.scrollTo({ top: 0, behavior: 'instant' })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [sukses])

  const handleScanNotaAI = () => {
    setIsScanningAI(true)
    setAiDetectedInfo('')

    setTimeout(() => {
      setIsScanningAI(false)
      setKeperluan('Belanja Cat Tembok, Kuas & Perlengkapan Pos Ronda (Toko Makmur)')
      setNominal('85000')
      setKategori('Pemeliharaan')
      setAlokasiKey('umum')
      setFotoNota('Struk-Toko-Makmur-AI-Scan.jpg')
      setAiDetectedInfo(t('expense.ocrSuccess'))
    }, 1000)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrorMsg('')
    if (!keperluan.trim() || !nominal || Number(nominal) <= 0) return

    const kegiatanId = alokasiKey.startsWith('kg:') ? alokasiKey.slice(3) : null
    const sosialId = alokasiKey.startsWith('ds:') ? alokasiKey.slice(3) : null
    const matchedKegiatan = kegiatanId ? kegiatanList.find((k) => k.id === kegiatanId) : null
    const matchedSosial = sosialId ? sosialList.find((s) => s.id === sosialId) : null

    const res = inputKasKeluar({
      keperluan: keperluan.trim(),
      kategori,
      nominal: Number(nominal),
      kegiatanId,
      sosialId,
      kegiatanTerkait: matchedKegiatan?.nama || matchedSosial?.nama || 'Kas Umum RT 05',
      nota: fotoNota || 'Nota-Fisik-Terlampir.jpg',
    })
    if (res && res.success === false) {
      setErrorMsg(res.message)
      return
    }

    setSukses(true)
    setTimeout(() => {
      navigate('/pengurus')
    }, 1800)
  }

  return (
    <RoleGuard allowedRoles={['Bendahara', 'Ketua']} title={t('expense.title')} fallbackPath={currentUser?.peran === 'Sekretaris' ? '/pengurus' : '/beranda'}>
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
        <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] tracking-tight flex-1 truncate">{t('expense.title')}</h1>
      </div>

      <div className="p-4 space-y-4">
        {sukses ? (
          <Card className="p-8 text-center flex flex-col items-center gap-4 my-8">
            <div className="w-16 h-16 rounded-2xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)]">
              <CheckCircle2 aria-hidden="true" className="w-10 h-10 stroke-[2]" />
            </div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">{t('expense.successTitle')}</h2>
            <p className="text-xs text-[var(--text-secondary)] max-w-xs">
              {t('expense.successDesc', { amount: rp(Number(nominal)), purpose: keperluan })}
            </p>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Saldo Kas Banner */}
            <div className="bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] rounded-2xl p-4 text-white flex items-center justify-between gap-2">
              <div>
                <p className="text-xs text-[var(--hero-muted)] font-semibold">{t('expense.cashBalance')}</p>
                <p className="font-num text-2xl font-extrabold mt-0.5">{rp(kasSaldo)}</p>
              </div>
              <span className="text-xs bg-white/15 border border-white/20 px-3 py-1 rounded-lg font-bold">
                {trRole(currentUser?.peran || 'Bendahara')}
              </span>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger-ink)] text-xs font-bold p-3 rounded-xl text-center"
              >
                {errorMsg}
              </div>
            )}

            {/* OCR SCANNER CARD */}
            <div className="bg-[var(--brand-soft)] border border-[var(--border-subtle)] rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface)] flex items-center justify-center text-[var(--brand-ink)]">
                    <ScanLine aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[var(--brand-ink)]">{t('expense.ocrTitle')}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{t('expense.ocrSub')}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleScanNotaAI}
                  disabled={isScanningAI}
                  className="min-h-[44px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-50 text-white text-xs font-bold px-3.5 py-2 rounded-xl active:scale-95 transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ScanLine aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                  <span>{isScanningAI ? t('expense.scanning') : t('expense.scanBtn')}</span>
                </button>
              </div>

              {isScanningAI && (
                <div role="status" className="mt-3 flex items-center gap-2 text-xs text-[var(--brand-ink)] font-bold">
                  <Loader2 aria-hidden="true" className="w-3.5 h-3.5 animate-spin stroke-[2]" />
                  <span>{t('expense.ocrProcessing')}</span>
                </div>
              )}

              {aiDetectedInfo && (
                <div role="status" className="mt-2.5 bg-[var(--bg-surface)] p-2.5 rounded-xl border border-[var(--brand)] text-[11px] text-[var(--brand-ink)] font-medium leading-relaxed flex items-start gap-1.5">
                  <Check aria-hidden="true" className="w-3.5 h-3.5 text-[var(--brand-ink)] stroke-[2.5] mt-0.5 flex-shrink-0" />
                  <div>
                    <strong>AI Vision:</strong> {aiDetectedInfo}
                  </div>
                </div>
              )}
            </div>

            {/* Keperluan */}
            <div>
              <label htmlFor="expense-purpose-input" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1 px-1">
                {t('expense.purposeLabel')}
              </label>
              <input
                id="expense-purpose-input"
                type="text"
                placeholder={t('expense.purposePlaceholder')}
                value={keperluan}
                onChange={e => setKeperluan(e.target.value)}
                className="w-full min-h-[46px] border border-[var(--border-subtle)] rounded-xl px-4 py-3 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
                required
              />
            </div>

            {/* Nominal */}
            <div>
              <label htmlFor="expense-amount-input" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1 px-1">
                {t('expense.amountLabel')}
              </label>
              <input
                id="expense-amount-input"
                type="number"
                placeholder="0"
                value={nominal}
                onChange={e => setNominal(e.target.value)}
                className="font-num w-full min-h-[46px] border border-[var(--border-subtle)] rounded-xl px-4 py-3 text-base font-bold bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
                required
              />
            </div>

            {/* Kategori */}
            <div>
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5 px-1">
                {t('expense.categoryLabel')}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {['Operasional', 'Pemeliharaan', 'Konsumsi'].map(k => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKategori(k)}
                    className={`min-h-[44px] py-2 rounded-xl border text-xs font-semibold transition-colors ${
                      kategori === k
                        ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {trText(k)}
                  </button>
                ))}
              </div>
            </div>

            {/* Alokasi Kegiatan / Dana Sosial Terkait (Sinkron Realisasi RAB) */}
            <div>
              <label htmlFor="expense-allocation-select" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1 px-1">
                {t('expense.allocationLabel')}
              </label>
              <select
                id="expense-allocation-select"
                value={alokasiKey}
                onChange={(e) => setAlokasiKey(e.target.value)}
                className="w-full min-h-[46px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              >
                <option value="umum">Kas Umum RT 05 (Operasional)</option>
                {kegiatanList.map((k) => (
                  <option key={k.id} value={`kg:${k.id}`}>
                    [Kegiatan] {k.nama} (Realisasi: {rp(k.realisasi || 0)} / {rp(k.rab || k.target)})
                  </option>
                ))}
                {sosialList.map((s) => (
                  <option key={s.id} value={`ds:${s.id}`}>
                    [Dana Sosial] {s.nama} (Terkumpul: {rp(s.terkumpul)})
                  </option>
                ))}
              </select>
            </div>

            {/* Unggah Foto Struk */}
            <div>
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1 px-1">
                {t('expense.uploadLabel')}
              </p>
              <Card className="p-4 border-2 border-dashed border-[var(--border-subtle)] text-center flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]">
                  <FileText aria-hidden="true" className="w-6 h-6 stroke-[1.8]" />
                </div>
                <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                  {fotoNota ? (
                    <>
                      <Check aria-hidden="true" className="w-3.5 h-3.5 text-[var(--brand-ink)] stroke-[2.5]" />
                      <span>{t('expense.receiptAttached', { file: fotoNota })}</span>
                    </>
                  ) : (
                    t('expense.receiptRequired')
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setFotoNota('Struk-Toko-Makmur-Fisik.jpg')}
                  className="min-h-[40px] px-3 text-xs text-[var(--brand-ink)] font-bold underline"
                >
                  {fotoNota ? t('expense.changePhoto') : t('expense.takePhoto')}
                </button>
              </Card>
            </div>

            <Button
              type="submit"
              variant="primary"
              full
              size="lg"
              className="mt-4"
            >
              <Save aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              <span>{t('expense.submitBtn')}</span>
            </Button>
          </form>
        )}
      </div>
    </div>
    </RoleGuard>
  )
}
