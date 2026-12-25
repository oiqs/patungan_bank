import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Handshake,
  CheckCircle2,
  Banknote,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import RoleGuard from '../../components/RoleGuard'
import { rp, shortRp } from '../../lib/format'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function BantuanTunai() {
  const navigate = useNavigate()
  const { currentUser, anggotaList = [], catatBantuanTunai } = useBankStore()
  const { isEn, t, trStatus, trText } = useI18n()
  const listWarga = anggotaList || []

  const [selectedAnggota, setSelectedAnggota] = useState(listWarga[0]?.id || 'u1')
  const [nominal, setNominal] = useState(10000)
  const [jenisSetoran, setJenisSetoran] = useState('Iuran Wajib')
  const [keterangan, setKeterangan] = useState('')
  const [sukses, setSukses] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!sukses) return
    containerRef.current?.closest('main')?.scrollTo({ top: 0, behavior: 'instant' })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [sukses])

  const anggotaTerpilih = listWarga.find(a => a.id === selectedAnggota)

  const handleSimpan = (e) => {
    e.preventDefault()
    if (!nominal || nominal <= 0) return

    const res = catatBantuanTunai(selectedAnggota, nominal, jenisSetoran, keterangan)
    if (res && res.success === false) return
    setSukses(true)
    setTimeout(() => {
      navigate('/pengurus')
    }, 1800)
  }

  const getSuccessDesc = () => {
    if (jenisSetoran === 'Iuran Wajib') {
      return t('cashAid.successDesc', { amount: rp(nominal), name: anggotaTerpilih?.nama || '' })
    }
    if (jenisSetoran === 'Arisan') {
      return isEn
        ? `Physical cash of ${rp(nominal)} from ${anggotaTerpilih?.nama || ''} has been booked to the Arisan pool. Mandatory dues status was not altered.`
        : `Uang tunai ${rp(nominal)} dari ${anggotaTerpilih?.nama || ''} berhasil dicatat sebagai setoran Arisan. Status iuran wajib tidak ikut diubah.`
    }
    return isEn
      ? `Voluntary cash contribution of ${rp(nominal)} from ${anggotaTerpilih?.nama || ''} has been recorded to Tarunesha cash. Mandatory dues status was not altered.`
      : `Setoran tunai sukarela ${rp(nominal)} dari ${anggotaTerpilih?.nama || ''} berhasil dibukukan ke kas Tarunesha. Status iuran wajib tidak ikut diubah.`
  }

  return (
    <RoleGuard allowedRoles={['Bendahara', 'Ketua']} title={t('cashAid.title')} fallbackPath={currentUser?.peran === 'Sekretaris' ? '/pengurus' : '/beranda'}>
    <div ref={containerRef} className="no-scrollbar min-h-full bg-[var(--bg-canvas)] flex flex-col pt-12 pb-8">
      {/* Header */}
      <div className="bg-[var(--bg-surface)] px-5 py-3 border-b border-[var(--border-subtle)] flex items-center gap-2 sticky top-0 z-10">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          title={t('common.back')}
          className="w-11 h-11 -ml-2 rounded-xl flex items-center justify-center text-[var(--brand-ink)] hover:bg-[var(--bg-subtle)] active:scale-95 transition-colors"
        >
          <ArrowLeft aria-hidden="true" className="w-5 h-5 stroke-[2]" />
        </button>
        <h1 className="text-[var(--text-primary)] font-bold text-base flex-1">{t('cashAid.title')}</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Banner Penjelasan */}
        <div className="bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-2xl p-4 text-xs text-[var(--text-primary)] leading-relaxed flex gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0 text-[var(--accent-ink)]">
            <Handshake aria-hidden="true" className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <strong className="block text-sm font-bold mb-0.5 text-[var(--accent-ink)]">{t('cashAid.bannerTitle')}</strong>
            {t('cashAid.bannerDesc')}
          </div>
        </div>

        {sukses ? (
          <Card className="p-8 text-center flex flex-col items-center gap-4 my-8">
            <div className="w-16 h-16 rounded-2xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)]">
              <CheckCircle2 aria-hidden="true" className="w-10 h-10 stroke-[2]" />
            </div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">{t('cashAid.successTitle')}</h2>
            <p className="text-xs text-[var(--text-secondary)] max-w-xs">
              {getSuccessDesc()}
            </p>
          </Card>
        ) : (
          <form onSubmit={handleSimpan} className="space-y-4">
            {/* Pilih Anggota */}
            <div>
              <label htmlFor="cashaid-member-select" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1 px-1">
                {t('cashAid.selectMember')}
              </label>
              <select
                id="cashaid-member-select"
                value={selectedAnggota}
                onChange={e => setSelectedAnggota(e.target.value)}
                className="w-full min-h-[46px] border border-[var(--border-subtle)] rounded-xl px-4 py-3 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              >
                {listWarga.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.nama} ({a.noHp}) - {t('common.status')}: {trStatus(a.statusIuran)}
                  </option>
                ))}
              </select>
            </div>

            {/* Jenis Setoran */}
            <div>
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5 px-1">
                {t('cashAid.receiveType')}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {['Iuran Wajib', 'Iuran Sukarela', 'Arisan'].map(j => (
                  <button
                    key={j}
                    type="button"
                    onClick={() => setJenisSetoran(j)}
                    className={`min-h-[44px] py-2 rounded-xl border text-xs font-semibold transition-colors ${
                      jenisSetoran === j
                        ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {trText(j)}
                  </button>
                ))}
              </div>
            </div>

            {/* Nominal Setoran Tunai */}
            <Card className="p-4 space-y-2">
              <label htmlFor="cashaid-amount-input" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block px-1">
                {t('cashAid.physicalAmount')}
              </label>
              <div className="grid grid-cols-3 gap-2 mb-2">
                {[10000, 20000, 50000].map(nom => (
                  <button
                    key={nom}
                    type="button"
                    onClick={() => setNominal(nom)}
                    className={`font-num min-h-[44px] py-2 rounded-xl border text-xs font-bold ${
                      nominal === nom
                        ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {shortRp(nom)}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 focus-within:border-[var(--brand)]">
                <span className="font-bold text-[var(--brand-ink)] text-sm">Rp</span>
                <input
                  id="cashaid-amount-input"
                  type="number"
                  value={nominal}
                  onChange={e => setNominal(Number(e.target.value))}
                  className="font-num flex-1 bg-transparent text-base font-extrabold text-[var(--text-primary)]"
                  required
                />
              </div>
            </Card>

            {/* Keterangan */}
            <div>
              <label htmlFor="cashaid-note-input" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1 px-1">
                {t('cashAid.noteLabel')}
              </label>
              <input
                id="cashaid-note-input"
                type="text"
                placeholder={t('cashAid.defaultNote')}
                value={keterangan}
                onChange={e => setKeterangan(e.target.value)}
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-3 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              full
              size="lg"
              className="mt-4"
            >
              <Banknote aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              <span>{t('cashAid.submitBtn')}</span>
            </Button>
          </form>
        )}
      </div>
    </div>
    </RoleGuard>
  )
}
