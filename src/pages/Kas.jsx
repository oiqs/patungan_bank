import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  Clock,
  AlertCircle,
  Gift,
  HeartHandshake,
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  X,
  Wallet,
  QrCode,
  ChevronRight,
  ReceiptText,
} from 'lucide-react'
import { rp, shortRp } from '../lib/format'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import PinVerifyModal from '../components/PinVerifyModal'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'

const StatusPill = ({ status, t }) => {
  if (status === 'lunas') {
    return (
      <span className="bg-[var(--brand-soft)] text-[var(--brand-ink)] text-[11px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap inline-flex items-center gap-1">
        <Check aria-hidden="true" className="w-3 h-3 stroke-[2.5]" /> {t('common.paid')}
      </span>
    )
  }
  if (status === 'pending') {
    return (
      <span className="bg-[var(--accent-soft)] text-[var(--accent-ink)] text-[11px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap inline-flex items-center gap-1">
        <Clock aria-hidden="true" className="w-3 h-3 stroke-[2.2]" /> {t('common.pending')}
      </span>
    )
  }
  return (
    <span className="bg-[var(--danger-soft)] text-[var(--danger-ink)] text-[11px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap inline-flex items-center gap-1">
      <AlertCircle aria-hidden="true" className="w-3 h-3 stroke-[2.2]" /> {status === 'telat' ? t('common.overdue') : t('common.unpaid')}
    </span>
  )
}

export default function Kas() {
  const navigate = useNavigate()
  const {
    tagihanIuran,
    kasTransaksi,
    kasBulanIniMasuk,
    kasBulanIniKeluar,
    dompetSaldo,
    bayarIuranWajib,
    bayarIuranSukarela,
  } = useBankStore()
  const { isEn, t, trText } = useI18n()

  const tabs = [t('kas.tab0'), t('kas.tab1'), t('kas.tab2'), t('kas.tab3'), t('kas.tab4')]

  const [activeTab, setActiveTab] = useState(0)
  const [modalBayar, setModalBayar] = useState(null)
  const [bayarNotif, setBayarNotif] = useState('')
  const [bayarOk, setBayarOk] = useState(false)

  const [sukarelaNominal, setSukarelaNominal] = useState('')
  const [sukarelaTujuan, setSukarelaTujuan] = useState('Kas Umum')
  const [sukarelaCatatan, setSukarelaCatatan] = useState('')
  const [pendingPinAction, setPendingPinAction] = useState(null)

  const lunasCount = tagihanIuran.filter(d => d.status === 'lunas').length
  const belumCount = tagihanIuran.filter(d => d.status !== 'lunas').length
  const kasMasukList = kasTransaksi.filter(k => k.jenis === 'masuk')
  const kasKeluarList = kasTransaksi.filter(k => k.jenis === 'keluar')
  const surplusBulan = kasBulanIniMasuk - kasBulanIniKeluar

  const handleMintaPinBayarDompet = (item) => {
    if (dompetSaldo < item.nominal) {
      setBayarOk(false)
      setBayarNotif(t('kas.payInsufficientWallet'))
      return
    }
    setBayarNotif('')
    setPendingPinAction({
      type: 'iuran_wajib',
      tagihanId: item.id,
      subtitle: trText(item.judul),
      amount: item.nominal,
    })
  }

  const handleKirimSukarela = (e) => {
    e.preventDefault()
    const nom = Number(sukarelaNominal)
    if (!nom || nom <= 0) return

    setPendingPinAction({
      type: 'iuran_sukarela',
      nominal: nom,
      tujuan: sukarelaTujuan,
      catatan: sukarelaCatatan,
      subtitle: `${t('kas.voluntaryTitle')} · ${trText(sukarelaTujuan)}`,
      amount: nom,
    })
  }

  const handlePinTerverifikasi = () => {
    const action = pendingPinAction
    setPendingPinAction(null)
    if (!action) return

    if (action.type === 'iuran_wajib') {
      const success = bayarIuranWajib(action.tagihanId, 'dompet')
      if (success) {
        const saldoSetelah = useBankStore.getState().dompetSaldo
        setModalBayar(null)
        setBayarNotif('')
        setBayarOk(false)
        navigate('/kas/bukti', {
          state: {
            judul: action.subtitle,
            nominal: action.amount,
            metode: isEn ? 'Tarunesha Wallet Balance' : 'Saldo Dompet Tarunesha',
            saldoAkhir: saldoSetelah,
            refPrefix: 'IUR',
            returnTo: '/kas',
            returnLabel: isEn ? 'Back to Treasury' : 'Kembali ke Kas RT',
          },
        })
      } else {
        setBayarOk(false)
        setBayarNotif(t('kas.payInsufficientWallet'))
      }
      return
    }

    if (action.type === 'iuran_sukarela') {
      bayarIuranSukarela(action.nominal, action.tujuan, action.catatan)
      const saldoSekarang = useBankStore.getState().dompetSaldo
      setSukarelaNominal('')
      setSukarelaCatatan('')
      navigate('/kas/bukti', {
        state: {
          headerTitle: isEn ? 'Contribution Receipt' : 'Bukti Sumbangan Kas',
          successTitle: isEn ? 'Contribution Sent!' : 'Sumbangan Berhasil!',
          judul: action.subtitle,
          nominal: action.nominal,
          metode: isEn ? 'Tarunesha Voluntary Fund' : 'Kas Sukarela Tarunesha',
          statusLabel: isEn ? 'Recorded in Cashbook' : 'Tercatat di Buku Kas',
          saldoAkhir: saldoSekarang,
          refPrefix: 'SKR',
          returnTo: '/kas',
          returnLabel: isEn ? 'Back to Treasury' : 'Kembali ke Kas RT',
        },
      })
    }
  }

  return (
    <div className="w-full">

      {/* ── HEADER ── */}
      <div className="bg-[var(--bg-canvas)] pt-12 pb-2 px-5">
        <h1 className="text-xl font-extrabold text-[var(--text-primary)] tracking-tight">{t('kas.title')}</h1>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('kas.subtitle')}</p>
      </div>

      {/* ── TAB SCROLL ── */}
      <div role="tablist" aria-label={t('kas.title')} className="flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar">
        {tabs.map((tabLabel, i) => (
          <button
            key={tabLabel}
            type="button"
            role="tab"
            aria-selected={activeTab === i}
            onClick={() => setActiveTab(i)}
            className={`whitespace-nowrap min-h-[44px] text-xs font-bold px-4 py-2 rounded-xl transition-colors flex-shrink-0 ${
              activeTab === i
                ? 'bg-[var(--brand)] text-white'
                : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            {tabLabel}
          </button>
        ))}
      </div>

      <div className="px-4 space-y-4 pb-20">

        {/* ════ TAB 0: IURAN WAJIB ════ */}
        {activeTab === 0 && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <Card className="p-3">
                <p className="text-[11px] text-[var(--text-muted)] font-semibold uppercase tracking-wider mb-1">{t('common.paid')}</p>
                <p className="font-num text-base font-extrabold text-[var(--brand-ink)]">{lunasCount} {t('common.monthShort')}</p>
              </Card>
              <Card className="p-3">
                <p className="text-[11px] text-[var(--text-muted)] font-semibold uppercase tracking-wider mb-1">{t('common.unpaid')}</p>
                <p className="font-num text-base font-extrabold text-[var(--danger-ink)]">{belumCount} {t('common.monthShort')}</p>
              </Card>
              <Card className="p-3">
                <p className="text-[11px] text-[var(--text-muted)] font-semibold uppercase tracking-wider mb-1">{t('kas.collected')}</p>
                <p className="font-num text-base font-extrabold text-[var(--text-primary)]">{shortRp(lunasCount * 10000)}</p>
              </Card>
            </div>

            <div className="space-y-2.5">
              {tagihanIuran.map((item) => (
                <Card key={item.id} className="p-4 flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0 border ${
                    item.telat
                      ? 'bg-[var(--danger-soft)] border-[var(--danger-border)]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)]'
                  }`}>
                    <span className={`text-[11px] font-bold uppercase ${item.telat ? 'text-[var(--danger-ink)]' : 'text-[var(--text-secondary)]'}`}>
                      {trText(item.bln)}
                    </span>
                    <span className="font-num text-[10px] text-[var(--text-muted)]">{item.thn}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{trText(item.judul)}</p>
                    <p className="font-num text-xs text-[var(--text-muted)] mt-0.5">
                      {rp(item.nominal)} · {item.status === 'lunas' ? t('common.paid') : `${t('common.dueDate')}: ${trText(item.jatuhTempo)}`}
                    </p>
                  </div>

                  {item.status === 'lunas' || item.status === 'pending' ? (
                    <StatusPill status={item.status} t={t} />
                  ) : (
                    <Button
                      variant={item.telat ? 'danger' : 'primary'}
                      size="sm"
                      onClick={() => setModalBayar(item)}
                    >
                      {t('common.pay')}
                    </Button>
                  )}
                </Card>
              ))}
            </div>

            <Card
              onClick={() => setActiveTab(1)}
              className="p-4 flex items-center gap-4"
            >
              <div className="w-11 h-11 bg-[var(--accent-soft)] text-[var(--accent-ink)] rounded-xl flex items-center justify-center flex-shrink-0">
                <Gift aria-hidden="true" className="w-5 h-5 stroke-[2]" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-[var(--text-primary)]">{t('kas.voluntaryTitle')}</p>
                <p className="text-xs text-[var(--text-muted)]">{t('kas.voluntarySub')}</p>
              </div>
              <span className="text-[var(--brand-ink)] font-bold text-sm flex items-center gap-1">
                {t('common.open')} <ChevronRight aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </span>
            </Card>
          </div>
        )}

        {/* ════ TAB 1: IURAN SUKARELA ════ */}
        {activeTab === 1 && (
          <div className="space-y-4">
            <div className="bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-2xl p-4 text-xs text-[var(--accent-ink)] leading-relaxed flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--accent)]/20 text-[var(--accent-ink)] flex items-center justify-center flex-shrink-0 mt-0.5">
                <Gift aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div>
                <strong className="block font-bold text-sm mb-1">{t('kas.voluntaryBannerTitle')}</strong>
                <span className="text-[var(--text-primary)]">{t('kas.voluntaryBannerDesc')}</span>
              </div>
            </div>

            <form onSubmit={handleKirimSukarela} className="space-y-4">
                <div>
                  <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5 px-1">
                    {t('kas.chooseAllocation')}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {['Kas Umum', 'Kegiatan', 'Dana Sosial'].map(alokasi => (
                      <button
                        key={alokasi}
                        type="button"
                        onClick={() => setSukarelaTujuan(alokasi)}
                        className={`min-h-[44px] py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                          sukarelaTujuan === alokasi
                            ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {trText(alokasi)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="kas-sukarela-nominal" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1.5 px-1">
                    {t('kas.voluntaryAmount')}
                  </label>
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    {[20000, 50000, 100000].map(nom => (
                      <button
                        key={nom}
                        type="button"
                        onClick={() => setSukarelaNominal(nom.toString())}
                        className={`font-num min-h-[44px] py-2 rounded-xl border text-xs font-semibold transition-colors ${
                          sukarelaNominal === nom.toString()
                            ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {shortRp(nom)}
                      </button>
                    ))}
                  </div>
                  <input
                    id="kas-sukarela-nominal"
                    type="number"
                    placeholder={t('kas.voluntaryPlaceholder')}
                    value={sukarelaNominal}
                    onChange={e => setSukarelaNominal(e.target.value)}
                    className="font-num w-full min-h-[46px] border border-[var(--border-subtle)] rounded-xl px-4 py-3 text-sm font-bold bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="kas-sukarela-catatan" className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-1 px-1">
                    {t('kas.optionalNote')}
                  </label>
                  <input
                    id="kas-sukarela-catatan"
                    type="text"
                    placeholder={t('kas.optionalNotePlaceholder')}
                    value={sukarelaCatatan}
                    onChange={e => setSukarelaCatatan(e.target.value)}
                    className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
                  />
                </div>

                <Button type="submit" variant="primary" full size="lg">
                  <HeartHandshake aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                  <span>{t('kas.sendDonation')}</span>
                </Button>
              </form>
          </div>
        )}

        {/* ════ TAB 2: KAS MASUK ════ */}
        {activeTab === 2 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">{t('kas.recordedIncome')}</p>
              <span className="text-xs text-[var(--brand-ink)] font-bold">Buku Kas</span>
            </div>
            <Card>
              {kasMasukList.length === 0 ? (
                <div className="p-6 text-center flex flex-col items-center gap-2">
                  <ReceiptText aria-hidden="true" className="w-8 h-8 text-[var(--text-muted)] stroke-[1.6]" />
                  <p className="text-xs text-[var(--text-secondary)]">Belum ada pemasukan kas tercatat.</p>
                </div>
              ) : (
                kasMasukList.map((item, i, arr) => (
                  <div
                    key={item.id || i}
                    className={`p-4 flex items-center gap-3 ${i < arr.length - 1 ? 'border-b border-[var(--border-subtle)]' : ''}`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)]">
                      <ArrowDownLeft aria-hidden="true" className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{trText(item.judul)}</p>
                      <p className="text-xs text-[var(--text-muted)]">{trText(item.tgl)} · {t('common.by')}: {trText(item.oleh)}</p>
                    </div>
                    <p className="font-num text-sm font-bold text-[var(--brand-ink)]">
                      +{rp(item.nominal)}
                    </p>
                  </div>
                ))
              )}
            </Card>
          </div>
        )}

        {/* ════ TAB 3: KAS KELUAR ════ */}
        {activeTab === 3 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">{t('kas.receiptRequired')}</p>
              <span className="text-xs text-[var(--danger-ink)] font-bold">{t('kas.jointlyMonitored')}</span>
            </div>
            <Card>
              {kasKeluarList.length === 0 ? (
                <div className="p-6 text-center flex flex-col items-center gap-2">
                  <ReceiptText aria-hidden="true" className="w-8 h-8 text-[var(--text-muted)] stroke-[1.6]" />
                  <p className="text-xs text-[var(--text-secondary)]">Belum ada pengeluaran kas tercatat.</p>
                </div>
              ) : (
                kasKeluarList.map((item, i, arr) => (
                  <div
                    key={item.id || i}
                    className={`p-4 flex items-center gap-3 ${i < arr.length - 1 ? 'border-b border-[var(--border-subtle)]' : ''}`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[var(--danger-soft)] flex items-center justify-center text-[var(--danger-ink)]">
                      <ArrowUpRight aria-hidden="true" className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{trText(item.judul)}</p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="text-xs text-[var(--text-muted)]">{trText(item.tgl)}</span>
                        {item.nota && (
                          <span className="text-[11px] bg-[var(--bg-subtle)] text-[var(--text-secondary)] px-2 py-0.5 rounded-md font-semibold inline-flex items-center gap-1">
                            <FileText aria-hidden="true" className="w-3 h-3 stroke-[2]" /> {item.nota}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="font-num text-sm font-bold text-[var(--danger-ink)]">
                      -{rp(item.nominal)}
                    </p>
                  </div>
                ))
              )}
            </Card>
          </div>
        )}

        {/* ════ TAB 4: LAPORAN ════ */}
        {activeTab === 4 && (
          <div className="space-y-4">
            <div className="bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] rounded-2xl p-5 text-white flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[var(--hero-muted)] font-semibold uppercase tracking-wider">{t('kas.officialReport')}</p>
                <h3 className="text-lg font-extrabold mt-1">{t('kas.cashbook2026')}</h3>
                <p className="text-xs text-[var(--hero-muted)] mt-1">{t('kas.pdfDownloadable')}</p>
              </div>
              <Button
                variant="accent"
                size="sm"
                onClick={() => navigate('/kas/laporan')}
              >
                {t('kas.openChartPdf')}
              </Button>
            </div>

            <Card className="p-4 space-y-3">
              <p className="text-sm font-bold text-[var(--text-primary)]">{t('kas.monthlySummary')}</p>
              <div className="flex justify-between text-xs text-[var(--text-secondary)] py-1.5 border-b border-[var(--border-subtle)]">
                <span>{t('kas.totalIncome')}</span>
                <strong className="font-num text-[var(--brand-ink)]">+{rp(kasBulanIniMasuk)}</strong>
              </div>
              <div className="flex justify-between text-xs text-[var(--text-secondary)] py-1.5 border-b border-[var(--border-subtle)]">
                <span>{t('kas.totalExpense')}</span>
                <strong className="font-num text-[var(--danger-ink)]">-{rp(kasBulanIniKeluar)}</strong>
              </div>
              <div className="flex justify-between text-xs text-[var(--text-primary)] font-bold py-1.5">
                <span>{t('kas.netSurplus')}</span>
                <strong className={`font-num font-extrabold ${surplusBulan >= 0 ? 'text-[var(--brand-ink)]' : 'text-[var(--danger-ink)]'}`}>
                  {rp(surplusBulan)}
                </strong>
              </div>
            </Card>
          </div>
        )}

      </div>

      {/* ── MODAL PILIHAN PEMBAYARAN IURAN WAJIB ── */}
      <Modal
        isOpen={!!modalBayar}
        onClose={() => setModalBayar(null)}
        labelledBy="modal-bayar-title"
      >
        {modalBayar && (
          <>
            <div className="flex items-center justify-between">
              <h3 id="modal-bayar-title" className="font-bold text-base text-[var(--text-primary)]">
                {trText(modalBayar.judul)}
              </h3>
              <button
                type="button"
                onClick={() => setModalBayar(null)}
                aria-label={t('common.close')}
                className="w-11 h-11 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </button>
            </div>

            <div className="bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-2xl p-4 text-center">
              <p className="text-xs text-[var(--text-muted)]">{t('kas.totalBill')}</p>
              <p className="font-num text-2xl font-extrabold text-[var(--text-primary)] mt-0.5">{rp(modalBayar.nominal)}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{t('common.dueDate')}: {trText(modalBayar.jatuhTempo)}</p>
            </div>

            {bayarNotif && (
              <div
                role="status"
                className={`p-3 rounded-xl text-xs font-bold text-center border ${
                  bayarOk
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)] border-[var(--border-subtle)]'
                    : 'bg-[var(--danger-soft)] text-[var(--danger-ink)] border-[var(--danger-border)]'
                }`}
              >
                {bayarNotif}
              </div>
            )}

            <div className="space-y-2">
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">{t('kas.chooseMethod')}</p>

              <button
                type="button"
                onClick={() => handleMintaPinBayarDompet(modalBayar)}
                className="w-full min-h-[56px] p-3.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--brand)] rounded-xl flex items-center justify-between text-left active:scale-[0.99] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)]">
                    <Wallet aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[var(--text-primary)]">{t('kas.payWallet')}</p>
                    <p className="font-num text-[11px] text-[var(--text-muted)]">{t('kas.yourBalance')}: {rp(dompetSaldo)}</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[var(--brand-ink)]">{t('kas.payDirect')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setModalBayar(null)
                  navigate(`/kas/qris?id=${modalBayar.id}`)
                }}
                className="w-full min-h-[56px] p-3.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--brand)] rounded-xl flex items-center justify-between text-left active:scale-[0.99] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)]">
                    <QrCode aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[var(--text-primary)]">{t('kas.scanDynamicQris')}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{t('kas.qrisProviders')}</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[var(--brand-ink)]">{t('kas.showQr')}</span>
              </button>
            </div>

            <Button variant="ghost" size="sm" onClick={() => setModalBayar(null)}>
              {t('common.close')}
            </Button>
          </>
        )}
      </Modal>

      <PinVerifyModal
        isOpen={!!pendingPinAction}
        onClose={() => setPendingPinAction(null)}
        onVerified={handlePinTerverifikasi}
        subtitle={pendingPinAction?.subtitle}
        amount={pendingPinAction?.amount}
      />
    </div>
  )
}
