import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  Heart,
  Handshake,
  HeartHandshake,
  PlusCircle,
  CheckCircle2,
  X,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import { rp, shortRp } from '../../lib/format'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

const nominalCepat = [5000, 10000, 20000, 50000]
const targetCepat = [250000, 500000, 1000000, 2000000]

export default function Kegiatan() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    currentUser,
    kegiatanList,
    sosialList,
    dompetSaldo,
    ikutPatunganKegiatan,
    donasiSosial,
    tambahKegiatan,
  } = useBankStore()
  const { t, trText } = useI18n()

  const isKetua = currentUser?.peran === 'Ketua'

  const [tab, setTab] = useState('kegiatan')
  const [modalPatungan, setModalPatungan] = useState(null)
  const [nominalInput, setNominalInput] = useState(20000)
  const [pesanNotif, setPesanNotif] = useState('')
  const [notifOk, setNotifOk] = useState(false)

  const [modalTambah, setModalTambah] = useState(
    () => isKetua && searchParams.get('tambah') === '1'
  )
  const [namaKegiatan, setNamaKegiatan] = useState('')
  const [panitiaKegiatan, setPanitiaKegiatan] = useState('')
  const [targetKegiatan, setTargetKegiatan] = useState(500000)
  const [errorTambah, setErrorTambah] = useState('')
  const [suksesTambah, setSuksesTambah] = useState('')

  const handleKirimPatungan = () => {
    if (nominalInput <= 0) return
    const success = ikutPatunganKegiatan(modalPatungan.id, nominalInput, 'dompet')
    if (success) {
      setNotifOk(true)
      setPesanNotif(t('kegiatan.joinSuccess', { amount: rp(nominalInput) }))
      setTimeout(() => {
        setModalPatungan(null)
        setPesanNotif('')
        setNotifOk(false)
      }, 1500)
    } else {
      setNotifOk(false)
      setPesanNotif(t('kegiatan.insufficient'))
    }
  }

  const handleKirimDonasi = (sosialId) => {
    const success = donasiSosial(sosialId, nominalInput, 'dompet')
    if (success) {
      setNotifOk(true)
      setPesanNotif(t('kegiatan.donateSuccess', { amount: rp(nominalInput) }))
      setTimeout(() => {
        setModalPatungan(null)
        setPesanNotif('')
        setNotifOk(false)
      }, 1500)
    } else {
      setNotifOk(false)
      setPesanNotif(t('kegiatan.insufficient'))
    }
  }

  const handleCloseModalTambah = () => {
    setModalTambah(false)
    setErrorTambah('')
    if (searchParams.get('tambah')) {
      setSearchParams({}, { replace: true })
    }
  }

  const handleSimpanKegiatan = (e) => {
    e.preventDefault()
    setErrorTambah('')

    const result = tambahKegiatan({
      nama: namaKegiatan,
      panitia: panitiaKegiatan,
      target: targetKegiatan,
    })

    if (!result?.success) {
      setErrorTambah(result?.message || 'Error')
      return
    }

    setNamaKegiatan('')
    setPanitiaKegiatan('')
    setTargetKegiatan(500000)
    handleCloseModalTambah()
    setSuksesTambah(t('kegiatan.addSuccess', { name: result.kegiatan.nama }))
    setTimeout(() => setSuksesTambah(''), 2500)
  }

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[#F4F7F5] flex flex-col pt-12 pb-24">
      {/* Header */}
      <div className="bg-white px-5 py-4 border-b border-[#E2EBE7] flex items-center gap-3 sticky top-0 z-10 shadow-xs">
        <button
          onClick={() => navigate(-1)}
          className="text-[#1A6B4A] active:scale-95 transition-transform"
          title={t('common.back')}
        >
          <ArrowLeft className="w-5 h-5 stroke-[2]" />
        </button>
        <h1 className="text-[#111F1A] font-bold text-base flex-1">{t('kegiatan.title')}</h1>
      </div>

      {/* Tab Switcher */}
      <div className="bg-white px-5 flex gap-2 border-b border-[#E2EBE7]">
        {[
          { key: 'kegiatan', label: t('kegiatan.tabKegiatan'), icon: Calendar },
          { key: 'sosial', label: t('kegiatan.tabSosial'), icon: Heart },
        ].map(tabItem => {
          const Icon = tabItem.icon
          return (
            <button
              key={tabItem.key}
              onClick={() => setTab(tabItem.key)}
              className={`py-3 text-xs font-bold border-b-2 transition-all active:scale-95 flex-1 text-center flex items-center justify-center gap-1.5 ${
                tab === tabItem.key
                  ? 'border-[#1A6B4A] text-[#1A6B4A]'
                  : 'border-transparent text-[#8FA89E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 stroke-[2]" />
              {tabItem.label}
            </button>
          )
        })}
      </div>

      <div className="flex-1 px-4 py-4 flex flex-col gap-4">
        {/* TAB KEGIATAN */}
        {tab === 'kegiatan' && (
          <>
            <div className="bg-[#E6F4EE] rounded-2xl p-4 text-xs text-[#1A6B4A] leading-relaxed">
              <strong>{t('kegiatan.bannerTitle')}</strong> {t('kegiatan.bannerDesc')}
            </div>

            {suksesTambah && (
              <div className="bg-[#E6F4EE] border border-[#1A6B4A]/30 text-[#1A6B4A] text-xs font-bold p-3 rounded-2xl flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 stroke-[2]" />
                <span>{suksesTambah}</span>
              </div>
            )}

            {isKetua && (
              <Button
                full
                size="sm"
                variant="primary"
                className="flex items-center justify-center gap-1.5"
                onClick={() => {
                  setErrorTambah('')
                  setModalTambah(true)
                }}
              >
                <PlusCircle className="w-4 h-4 stroke-[2]" />
                <span>{t('kegiatan.addBtn')}</span>
              </Button>
            )}

            {kegiatanList.map((k) => {
              const pct = Math.min(100, Math.round((k.terkumpul / k.target) * 100))
              return (
                <Card key={k.id} className="p-4 flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#E6F4EE] flex items-center justify-center text-[#1A6B4A] flex-shrink-0">
                      <Calendar className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#111F1A] text-sm">{trText(k.nama)}</p>
                      <p className="text-xs text-[#8FA89E] mt-0.5">{t('kegiatan.committee', { name: trText(k.panitia) })}</p>
                      <p className="text-[11px] text-[#4A6358] mt-0.5">{t('kegiatan.rabTarget')} <strong>{rp(k.target)}</strong></p>
                    </div>
                    <span className="text-xs font-extrabold text-[#1A6B4A] bg-[#E6F4EE] px-2.5 py-1 rounded-full">
                      {pct}%
                    </span>
                  </div>

                  {/* Progress */}
                  <div>
                    <div className="flex justify-between text-xs text-[#4A6358] mb-1.5 font-medium">
                      <span>{t('kegiatan.collected')} <strong>{rp(k.terkumpul)}</strong></span>
                      <span>{t('kegiatan.remaining')} {shortRp(Math.max(0, k.target - k.terkumpul))}</span>
                    </div>
                    <div className="w-full h-2.5 bg-[#E2EBE7] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#1A6B4A] to-[#4DB87F] rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Button
                      full
                      size="sm"
                      variant="primary"
                      className="flex items-center justify-center gap-1.5"
                      onClick={() => {
                        setModalPatungan({ ...k, type: 'kegiatan' })
                        setNominalInput(20000)
                      }}
                    >
                      <Handshake className="w-4 h-4 stroke-[2]" />
                      {t('kegiatan.joinBtn')}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate('/kas')}
                    >
                      {t('kegiatan.rabNote')}
                    </Button>
                  </div>
                </Card>
              )
            })}
          </>
        )}

        {/* TAB DANA SOSIAL */}
        {tab === 'sosial' && (
          <>
            <div className="bg-[#FAEAEA] rounded-2xl p-4 text-xs text-[#E84040] leading-relaxed">
              <strong>{t('kegiatan.sosialBannerTitle')}</strong> {t('kegiatan.sosialBannerDesc')}
            </div>

            {sosialList.map((d) => {
              const pct = Math.min(100, Math.round((d.terkumpul / d.target) * 100))
              return (
                <Card key={d.id} className="p-4 flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-red-50 flex items-center justify-center text-[#E84040] flex-shrink-0">
                      <HeartHandshake className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#111F1A] text-sm">{trText(d.nama)}</p>
                      <p className="text-xs text-[#8FA89E] mt-0.5">{t('kegiatan.recipient', { name: trText(d.penerima) })}</p>
                      <p className="text-[11px] text-[#E84040] mt-1 bg-red-50 p-1.5 rounded-lg">
                        <strong>{t('kegiatan.reason')}</strong> {trText(d.alasan)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[#4A6358] mb-1.5">
                      <span>{t('kegiatan.collected')} <strong>{rp(d.terkumpul)}</strong></span>
                      <span>{t('kegiatan.target', { amount: rp(d.target), pct })}</span>
                    </div>
                    <div className="w-full h-2.5 bg-[#E2EBE7] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#E84040] rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <Button
                    full
                    size="sm"
                    variant="danger"
                    className="flex items-center justify-center gap-1.5"
                    onClick={() => {
                      setModalPatungan({ ...d, type: 'sosial' })
                      setNominalInput(10000)
                    }}
                  >
                    <Heart className="w-4 h-4 stroke-[2]" />
                    {t('kegiatan.sendDonation')}
                  </Button>
                </Card>
              )
            })}
          </>
        )}
      </div>

      {/* MODAL NOMINAL PATUNGAN / DONASI */}
      {modalPatungan && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm flex flex-col gap-4 animate-scale-up">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#111F1A]">
                {modalPatungan.type === 'kegiatan' ? t('kegiatan.modalJoinTitle') : t('kegiatan.modalDonateTitle')}
              </h3>
              <button
                onClick={() => setModalPatungan(null)}
                className="w-8 h-8 rounded-full bg-[#F4F7F5] hover:bg-[#E2EBE7] flex items-center justify-center text-[#8FA89E] hover:text-[#111F1A] transition-colors"
              >
                <X className="w-4 h-4 stroke-[2]" />
              </button>
            </div>

            <p className="text-xs text-[#4A6358] font-semibold">{trText(modalPatungan.nama)}</p>

            {pesanNotif && (
              <div className={`p-3 rounded-xl text-xs font-bold text-center ${
                notifOk ? 'bg-green-50 text-[#1A6B4A]' : 'bg-red-50 text-[#E84040]'
              }`}>
                {pesanNotif}
              </div>
            )}

            <div>
              <p className="text-xs text-[#8FA89E] mb-2">{t('kegiatan.chooseAmount')}</p>
              <div className="grid grid-cols-2 gap-2 mb-2">
                {nominalCepat.map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNominalInput(n)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      nominalInput === n
                        ? 'bg-[#1A6B4A] text-white border-[#1A6B4A]'
                        : 'bg-white text-[#4A6358] border-[#E2EBE7]'
                    }`}
                  >
                    {shortRp(n)}
                  </button>
                ))}
              </div>

              <input
                type="number"
                placeholder={t('kegiatan.otherAmountPlaceholder')}
                value={nominalInput}
                onChange={e => setNominalInput(Number(e.target.value))}
                className="w-full border border-[#E2EBE7] rounded-xl px-4 py-2.5 text-xs bg-[#F4F7F5] focus:outline-none focus:border-[#1A6B4A] font-bold"
              />
            </div>

            <p className="text-[10px] text-[#8FA89E]">
              {t('kegiatan.deductFromWallet')} <strong>{rp(dompetSaldo)}</strong>
            </p>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                full
                onClick={() => setModalPatungan(null)}
              >
                {t('common.cancel')}
              </Button>
              <Button
                variant={modalPatungan.type === 'kegiatan' ? 'primary' : 'danger'}
                size="sm"
                full
                onClick={() => {
                  if (modalPatungan.type === 'kegiatan') {
                    handleKirimPatungan()
                  } else {
                    handleKirimDonasi(modalPatungan.id)
                  }
                }}
              >
                {t('kegiatan.confirmPay')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH KEGIATAN WARGA (KHUSUS KETUA) */}
      {modalTambah && isKetua && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm flex flex-col gap-4 animate-scale-up">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-base text-[#111F1A]">{t('kegiatan.modalAddTitle')}</h3>
                <p className="text-[11px] text-[#8FA89E] mt-0.5">{t('kegiatan.modalAddSub')}</p>
              </div>
              <button
                type="button"
                onClick={handleCloseModalTambah}
                className="w-8 h-8 rounded-full bg-[#F4F7F5] hover:bg-[#E2EBE7] flex items-center justify-center text-[#8FA89E] hover:text-[#111F1A] transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4 stroke-[2]" />
              </button>
            </div>

            {errorTambah && (
              <div className="p-3 rounded-xl text-xs font-bold text-center bg-red-50 text-[#E84040]">
                {errorTambah}
              </div>
            )}

            <form onSubmit={handleSimpanKegiatan} className="space-y-3">
              <div>
                <label className="text-xs text-[#4A6358] font-semibold block mb-1">
                  {t('kegiatan.fieldName')}
                </label>
                <input
                  type="text"
                  placeholder={t('kegiatan.fieldNamePlaceholder')}
                  value={namaKegiatan}
                  onChange={e => setNamaKegiatan(e.target.value)}
                  className="w-full border border-[#E2EBE7] rounded-xl px-4 py-2.5 text-xs bg-[#F4F7F5] focus:outline-none focus:border-[#1A6B4A]"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-[#4A6358] font-semibold block mb-1">
                  {t('kegiatan.fieldCommittee')}
                </label>
                <input
                  type="text"
                  placeholder={t('kegiatan.fieldCommitteePlaceholder')}
                  value={panitiaKegiatan}
                  onChange={e => setPanitiaKegiatan(e.target.value)}
                  className="w-full border border-[#E2EBE7] rounded-xl px-4 py-2.5 text-xs bg-[#F4F7F5] focus:outline-none focus:border-[#1A6B4A]"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-[#4A6358] font-semibold block mb-1">
                  {t('kegiatan.fieldTarget')}
                </label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {targetCepat.map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setTargetKegiatan(n)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                        Number(targetKegiatan) === n
                          ? 'bg-[#1A6B4A] text-white border-[#1A6B4A]'
                          : 'bg-white text-[#4A6358] border-[#E2EBE7]'
                      }`}
                    >
                      {shortRp(n)}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  placeholder={t('kegiatan.fieldTargetPlaceholder')}
                  value={targetKegiatan}
                  onChange={e => setTargetKegiatan(e.target.value)}
                  className="w-full border border-[#E2EBE7] rounded-xl px-4 py-2.5 text-xs bg-[#F4F7F5] focus:outline-none focus:border-[#1A6B4A] font-bold"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  full
                  onClick={handleCloseModalTambah}
                >
                  {t('common.cancel')}
                </Button>
                <Button type="submit" variant="primary" size="sm" full>
                  {t('kegiatan.saveActivity')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
