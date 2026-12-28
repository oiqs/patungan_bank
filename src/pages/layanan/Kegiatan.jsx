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
import Modal from '../../components/Modal'
import PinVerifyModal from '../../components/PinVerifyModal'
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
  const { isEn, t, trText } = useI18n()

  const isKetua = ['Ketua', 'Bendahara'].includes(currentUser?.peran)

  const [tab, setTab] = useState('kegiatan')
  const [modalPatungan, setModalPatungan] = useState(null)
  const [nominalInput, setNominalInput] = useState(20000)
  const [pesanNotif, setPesanNotif] = useState('')
  const [notifOk, setNotifOk] = useState(false)
  const [pendingBayar, setPendingBayar] = useState(null)

  const [modalTambah, setModalTambah] = useState(
    () => isKetua && searchParams.get('tambah') === '1'
  )
  const [namaKegiatan, setNamaKegiatan] = useState('')
  const [panitiaKegiatan, setPanitiaKegiatan] = useState('')
  const [targetKegiatan, setTargetKegiatan] = useState(500000)
  const [errorTambah, setErrorTambah] = useState('')
  const [suksesTambah, setSuksesTambah] = useState('')

  const handleMintaPinBayar = () => {
    if (!modalPatungan || !nominalInput || nominalInput <= 0) return
    if (dompetSaldo < nominalInput) {
      setNotifOk(false)
      setPesanNotif(t('kegiatan.insufficient'))
      return
    }
    setPesanNotif('')
    setPendingBayar({
      type: modalPatungan.type,
      id: modalPatungan.id,
      nama: modalPatungan.nama,
      nominal: nominalInput,
    })
  }

  const handleEksekusiBayar = () => {
    const target = pendingBayar
    setPendingBayar(null)
    if (!target) return

    if (target.type === 'kegiatan') {
      const success = ikutPatunganKegiatan(target.id, target.nominal, 'dompet')
      if (success) {
        const saldoSetelah = useBankStore.getState().dompetSaldo
        setModalPatungan(null)
        setPesanNotif('')
        setNotifOk(false)
        navigate('/kas/bukti', {
          state: {
            headerTitle: isEn ? 'Contribution Receipt' : 'Bukti Patungan Kegiatan',
            successTitle: isEn ? 'Contribution Sent!' : 'Patungan Berhasil!',
            judul: `Patungan · ${trText(target.nama)}`,
            nominal: target.nominal,
            metode: isEn ? 'Tarunesha Wallet Balance' : 'Saldo Dompet Tarunesha',
            saldoAkhir: saldoSetelah,
            refPrefix: 'KGT',
            returnTo: '/layanan/kegiatan',
            returnLabel: isEn ? 'Back to Events' : 'Kembali ke Kegiatan',
          },
        })
      } else {
        setNotifOk(false)
        setPesanNotif(t('kegiatan.insufficient'))
      }
      return
    }

    const success = donasiSosial(target.id, target.nominal, 'dompet')
    if (success) {
      const saldoSetelah = useBankStore.getState().dompetSaldo
      setModalPatungan(null)
      setPesanNotif('')
      setNotifOk(false)
      navigate('/kas/bukti', {
        state: {
          headerTitle: isEn ? 'Donation Receipt' : 'Bukti Donasi Sosial',
          successTitle: isEn ? 'Donation Sent!' : 'Donasi Berhasil Disalurkan!',
          judul: `Donasi · ${trText(target.nama)}`,
          nominal: target.nominal,
          metode: isEn ? 'Tarunesha Wallet Balance' : 'Saldo Dompet Tarunesha',
          saldoAkhir: saldoSetelah,
          refPrefix: 'DNS',
          returnTo: '/layanan/kegiatan',
          returnLabel: isEn ? 'Back to Social Fund' : 'Kembali ke Dana Sosial',
        },
      })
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
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pb-24">
      {/* Sticky Header + Modern Pill Switcher */}
      <div className="bg-[var(--bg-surface)] pt-12 pb-3 px-4 border-b border-[var(--border-subtle)] sticky top-0 z-10 space-y-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label={t('common.back')}
            title={t('common.back')}
            className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-90 transition-all flex-shrink-0"
          >
            <ArrowLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
          </button>
          <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] tracking-tight flex-1 truncate">
            {t('kegiatan.title')}
          </h1>
          {isKetua && tab === 'kegiatan' && (
            <button
              type="button"
              onClick={() => setModalTambah(true)}
              className="h-9 px-3 rounded-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-bold flex items-center gap-1 active:scale-95 transition-all flex-shrink-0"
            >
              <PlusCircle aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
              <span>{isEn ? 'Add' : 'Tambah'}</span>
            </button>
          )}
        </div>

        {/* Modern Segmented Pill Switcher */}
        <div
          role="tablist"
          aria-label={t('kegiatan.title')}
          className="grid grid-cols-2 gap-1.5 bg-[var(--bg-subtle)] p-1 rounded-2xl border border-[var(--border-subtle)]"
        >
          {[
            { key: 'kegiatan', label: t('kegiatan.tabKegiatan'), icon: Calendar },
            { key: 'sosial', label: t('kegiatan.tabSosial'), icon: Heart },
          ].map((tabItem) => {
            const Icon = tabItem.icon
            const active = tab === tabItem.key
            return (
              <button
                key={tabItem.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(tabItem.key)}
                className={`h-9 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  active
                    ? 'bg-[var(--brand)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.1]" />
                <span>{tabItem.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex-1 px-4 py-4 flex flex-col gap-4">
        {/* TAB KEGIATAN */}
        {tab === 'kegiatan' && (
          <>
            <div className="bg-[var(--brand-soft)] border border-[var(--border-subtle)] rounded-2xl p-4 text-xs text-[var(--brand-ink)] leading-relaxed">
              <strong>{t('kegiatan.bannerTitle')}</strong>{' '}
              <span className="text-[var(--text-primary)]">{t('kegiatan.bannerDesc')}</span>
            </div>

            {suksesTambah && (
              <div
                role="status"
                className="bg-[var(--brand-soft)] border border-[var(--border-subtle)] text-[var(--brand-ink)] text-xs font-bold p-3 rounded-xl flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                <span>{suksesTambah}</span>
              </div>
            )}

            {isKetua && (
              <Button
                full
                size="sm"
                variant="primary"
                onClick={() => {
                  setErrorTambah('')
                  setModalTambah(true)
                }}
              >
                <PlusCircle aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                <span>{t('kegiatan.addBtn')}</span>
              </Button>
            )}

            {kegiatanList.length === 0 ? (
              <Card className="p-6 text-center">
                <p className="text-xs text-[var(--text-secondary)]">Belum ada agenda kegiatan warga.</p>
              </Card>
            ) : (
              kegiatanList.map((k) => {
                const pct = Math.min(100, Math.round((k.terkumpul / k.target) * 100))
                return (
                  <Card key={k.id} className="p-4 flex flex-col gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)] flex-shrink-0">
                        <Calendar aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[var(--text-primary)] text-sm">{trText(k.nama)}</p>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('kegiatan.committee', { name: trText(k.panitia) })}</p>
                        <p className="font-num text-xs text-[var(--text-secondary)] mt-0.5">{t('kegiatan.rabTarget')} <strong>{rp(k.target)}</strong></p>
                      </div>
                      <span className="font-num text-xs font-extrabold text-[var(--brand-ink)] bg-[var(--brand-soft)] px-2.5 py-1 rounded-lg">
                        {pct}%
                      </span>
                    </div>

                    <div>
                      <div className="font-num flex justify-between text-xs text-[var(--text-secondary)] mb-1.5 font-medium">
                        <span>{t('kegiatan.collected')} <strong>{rp(k.terkumpul)}</strong></span>
                        <span>{t('kegiatan.remaining')} {shortRp(Math.max(0, k.target - k.terkumpul))}</span>
                      </div>
                      <div className="w-full h-2.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--brand)] rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <Button
                        full
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setModalPatungan({ ...k, type: 'kegiatan' })
                          setNominalInput(20000)
                        }}
                      >
                        <Handshake aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                        <span>{t('kegiatan.joinBtn')}</span>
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
              })
            )}
          </>
        )}

        {/* TAB DANA SOSIAL */}
        {tab === 'sosial' && (
          <>
            <div className="bg-[var(--danger-soft)] border border-[var(--danger-border)] rounded-2xl p-4 text-xs text-[var(--danger-ink)] leading-relaxed">
              <strong>{t('kegiatan.sosialBannerTitle')}</strong>{' '}
              <span className="text-[var(--text-primary)]">{t('kegiatan.sosialBannerDesc')}</span>
            </div>

            {sosialList.length === 0 ? (
              <Card className="p-6 text-center">
                <p className="text-xs text-[var(--text-secondary)]">Belum ada program dana sosial aktif.</p>
              </Card>
            ) : (
              sosialList.map((d) => {
                const pct = Math.min(100, Math.round((d.terkumpul / d.target) * 100))
                return (
                  <Card key={d.id} className="p-4 flex flex-col gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[var(--danger-soft)] flex items-center justify-center text-[var(--danger-ink)] flex-shrink-0">
                        <HeartHandshake aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[var(--text-primary)] text-sm">{trText(d.nama)}</p>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('kegiatan.recipient', { name: trText(d.penerima) })}</p>
                        <p className="text-[11px] text-[var(--danger-ink)] mt-1 bg-[var(--danger-soft)] p-2 rounded-lg">
                          <strong>{t('kegiatan.reason')}</strong> {trText(d.alasan)}
                        </p>
                      </div>
                    </div>

                    <div>
                      <div className="font-num flex justify-between text-xs text-[var(--text-secondary)] mb-1.5">
                        <span>{t('kegiatan.collected')} <strong>{rp(d.terkumpul)}</strong></span>
                        <span>{t('kegiatan.target', { amount: rp(d.target), pct })}</span>
                      </div>
                      <div className="w-full h-2.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--danger)] rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <Button
                      full
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        setModalPatungan({ ...d, type: 'sosial' })
                        setNominalInput(10000)
                      }}
                    >
                      <Heart aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                      <span>{t('kegiatan.sendDonation')}</span>
                    </Button>
                  </Card>
                )
              })
            )}
          </>
        )}
      </div>

      {/* MODAL NOMINAL PATUNGAN / DONASI */}
      <Modal
        isOpen={!!modalPatungan}
        onClose={() => setModalPatungan(null)}
        labelledBy="modal-patungan-title"
      >
        {modalPatungan && (
          <>
            <div className="flex items-center justify-between">
              <h3 id="modal-patungan-title" className="font-bold text-sm text-[var(--text-primary)]">
                {modalPatungan.type === 'kegiatan' ? t('kegiatan.modalJoinTitle') : t('kegiatan.modalDonateTitle')}
              </h3>
              <button
                type="button"
                onClick={() => setModalPatungan(null)}
                aria-label={t('common.close')}
                className="w-11 h-11 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </button>
            </div>

            <p className="text-xs text-[var(--text-secondary)] font-semibold">{trText(modalPatungan.nama)}</p>

            {pesanNotif && (
              <div
                role="status"
                className={`p-3 rounded-xl text-xs font-bold text-center border ${
                  notifOk
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)] border-[var(--border-subtle)]'
                    : 'bg-[var(--danger-soft)] text-[var(--danger-ink)] border-[var(--danger-border)]'
                }`}
              >
                {pesanNotif}
              </div>
            )}

            <div>
              <label htmlFor="kegiatan-nominal-input" className="text-xs text-[var(--text-muted)] mb-2 block">
                {t('kegiatan.chooseAmount')}
              </label>
              <div className="grid grid-cols-2 gap-2 mb-2">
                {nominalCepat.map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNominalInput(n)}
                    className={`font-num min-h-[44px] py-2 px-3 rounded-xl border text-xs font-bold transition-colors ${
                      nominalInput === n
                        ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {shortRp(n)}
                  </button>
                ))}
              </div>

              <input
                id="kegiatan-nominal-input"
                type="number"
                placeholder={t('kegiatan.otherAmountPlaceholder')}
                value={nominalInput}
                onChange={e => setNominalInput(Number(e.target.value))}
                className="font-num w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)] font-bold"
              />
            </div>

            <p className="font-num text-[11px] text-[var(--text-muted)]">
              {t('kegiatan.deductFromWallet')} <strong className="text-[var(--text-primary)]">{rp(dompetSaldo)}</strong>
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
                onClick={handleMintaPinBayar}
              >
                {t('kegiatan.confirmPay')}
              </Button>
            </div>
          </>
        )}
      </Modal>

      {/* MODAL TAMBAH KEGIATAN WARGA (KHUSUS KETUA) */}
      <Modal
        isOpen={modalTambah && isKetua}
        onClose={handleCloseModalTambah}
        labelledBy="modal-tambah-kegiatan-title"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 id="modal-tambah-kegiatan-title" className="font-bold text-base text-[var(--text-primary)]">{t('kegiatan.modalAddTitle')}</h3>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{t('kegiatan.modalAddSub')}</p>
          </div>
          <button
            type="button"
            onClick={handleCloseModalTambah}
            aria-label={t('common.close')}
            className="w-11 h-11 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
          >
            <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
          </button>
        </div>

        {errorTambah && (
          <div role="alert" className="p-3 rounded-xl text-xs font-bold text-center bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger-ink)]">
            {errorTambah}
          </div>
        )}

        <form onSubmit={handleSimpanKegiatan} className="space-y-3">
          <div>
            <label htmlFor="kegiatan-field-name" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1">
              {t('kegiatan.fieldName')}
            </label>
            <input
              id="kegiatan-field-name"
              type="text"
              placeholder={t('kegiatan.fieldNamePlaceholder')}
              value={namaKegiatan}
              onChange={e => setNamaKegiatan(e.target.value)}
              className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              required
            />
          </div>

          <div>
            <label htmlFor="kegiatan-field-committee" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1">
              {t('kegiatan.fieldCommittee')}
            </label>
            <input
              id="kegiatan-field-committee"
              type="text"
              placeholder={t('kegiatan.fieldCommitteePlaceholder')}
              value={panitiaKegiatan}
              onChange={e => setPanitiaKegiatan(e.target.value)}
              className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              required
            />
          </div>

          <div>
            <label htmlFor="kegiatan-field-target" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1">
              {t('kegiatan.fieldTarget')}
            </label>
            <div className="grid grid-cols-2 gap-2 mb-2">
              {targetCepat.map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setTargetKegiatan(n)}
                  className={`font-num min-h-[44px] py-2 px-3 rounded-xl border text-xs font-bold transition-colors ${
                    Number(targetKegiatan) === n
                      ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {shortRp(n)}
                </button>
              ))}
            </div>
            <input
              id="kegiatan-field-target"
              type="number"
              min={1000}
              step={1000}
              placeholder={t('kegiatan.fieldTargetPlaceholder')}
              value={targetKegiatan}
              onChange={e => setTargetKegiatan(e.target.value)}
              className="font-num w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)] font-bold"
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
      </Modal>

      <PinVerifyModal
        isOpen={!!pendingBayar}
        onClose={() => setPendingBayar(null)}
        onVerified={handleEksekusiBayar}
        subtitle={pendingBayar ? trText(pendingBayar.nama) : ''}
        amount={pendingBayar?.nominal}
      />
    </div>
  )
}
