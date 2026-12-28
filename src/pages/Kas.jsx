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
  BarChart3,
  Landmark,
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
      <span className="bg-[var(--brand-soft)] text-[var(--brand-ink)] text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap inline-flex items-center gap-1">
        <Check aria-hidden="true" className="w-3 h-3 stroke-[2.5]" /> {t('common.paid')}
      </span>
    )
  }
  if (status === 'pending') {
    return (
      <span className="bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)] text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap inline-flex items-center gap-1">
        <Clock aria-hidden="true" className="w-3 h-3 stroke-[2.2]" /> {t('common.pending')}
      </span>
    )
  }
  return (
    <span className="bg-[var(--danger-soft)] text-[var(--danger-ink)] border border-[var(--danger-border)] text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap inline-flex items-center gap-1">
      <AlertCircle aria-hidden="true" className="w-3 h-3 stroke-[2.2]" /> {status === 'telat' ? t('common.overdue') : t('common.unpaid')}
    </span>
  )
}

export default function Kas() {
  const navigate = useNavigate()
  const {
    tagihanIuran,
    kasSaldo,
    periodeAktif,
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

  const lunasBills = tagihanIuran.filter(d => d.status === 'lunas')
  const lunasCount = lunasBills.length
  const totalLunasNominal = lunasBills.reduce((sum, item) => sum + Number(item.nominal || 0), 0)
  const belumCount = tagihanIuran.filter(d => d.status === 'belum').length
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
    <div className="w-full pb-24">

      {/* ── CLEAN MODERN TOP BAR (SELARAS DENGAN DOMPET & PROFIL) ── */}
      <div className="bg-[var(--bg-canvas)] pt-12 pb-3 px-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold text-[var(--text-primary)] tracking-tight leading-tight">
            {t('kas.title')}
          </h1>
          <p className="text-[11px] font-medium text-[var(--text-muted)] mt-0.5 truncate">
            {t('kas.subtitle')} · {periodeAktif || 'Desember 2026'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/kas/laporan')}
          aria-label={t('kas.openChartPdf')}
          title={t('kas.openChartPdf')}
          className="w-9 h-9 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-90 transition-all shadow-xs flex-shrink-0"
        >
          <BarChart3 aria-hidden="true" className="w-4 h-4 stroke-[2]" />
        </button>
      </div>

      <div className="px-4 space-y-3.5">
        {/* ── FLOATING TREASURY HERO CARD (METAL EMERALD) ── */}
        <div
          className="relative overflow-hidden rounded-[22px] p-4 text-white border border-white/15 shadow-[0_12px_30px_rgba(11,38,28,0.22)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
          style={{
            background: 'linear-gradient(135deg, #0A241B 0%, #124231 55%, #0E3426 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-10 w-40 h-40 rounded-full opacity-20"
            style={{
              background: 'radial-gradient(circle, rgba(232,188,102,0.55) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[#A9CEBE]">
                <Landmark aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.1]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em]">
                  {isEn ? 'RT 05 Treasury Balance' : 'Total Kas RT 05'}
                </span>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[#F0C875]">
                {periodeAktif || 'Desember 2026'}
              </span>
            </div>

            <p className="font-num text-[28px] font-extrabold tracking-tight text-white leading-tight mt-1.5">
              {rp(kasSaldo)}
            </p>

            <div className="grid grid-cols-2 gap-3 mt-3.5 pt-3 border-t border-white/12">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-full bg-white/10 text-[#6CE5B5] flex items-center justify-center flex-shrink-0">
                  <ArrowDownLeft aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.4]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[9px] uppercase tracking-wider text-[#A9CEBE] truncate">
                    {isEn ? 'Monthly In' : 'Masuk Bulan Ini'}
                  </p>
                  <p className="font-num text-xs font-extrabold text-[#6CE5B5] truncate">
                    +{shortRp(kasBulanIniMasuk)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-full bg-white/10 text-[#FFB4B4] flex items-center justify-center flex-shrink-0">
                  <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.4]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[9px] uppercase tracking-wider text-[#A9CEBE] truncate">
                    {isEn ? 'Monthly Out' : 'Keluar Bulan Ini'}
                  </p>
                  <p className="font-num text-xs font-extrabold text-[#FFB4B4] truncate">
                    -{shortRp(kasBulanIniKeluar)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── MODERN PILL TAB SCROLL ── */}
        <div role="tablist" aria-label={t('kas.title')} className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 py-0.5">
          {tabs.map((tabLabel, i) => {
            const active = activeTab === i
            return (
              <button
                key={tabLabel}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(i)}
                className={`whitespace-nowrap h-9 text-xs font-bold px-3.5 rounded-full transition-all flex-shrink-0 flex items-center gap-1.5 ${
                  active
                    ? 'bg-[var(--brand)] text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                }`}
              >
                <span>{tabLabel}</span>
                {i === 0 && belumCount > 0 && (
                  <span
                    className={`font-num text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
                      active ? 'bg-white/20 text-white' : 'bg-[var(--danger-soft)] text-[var(--danger-ink)]'
                    }`}
                  >
                    {belumCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* ════ TAB 0: IURAN WAJIB ════ */}
        {activeTab === 0 && (
          <div className="space-y-3">
            {/* Unified 3-Column Summary Card */}
            <Card className="p-3 grid grid-cols-3 divide-x divide-[var(--border-subtle)] text-center">
              <div className="px-1">
                <p className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider">{t('common.paid')}</p>
                <p className="font-num text-sm font-extrabold text-[var(--brand-ink)] mt-0.5">{lunasCount} {t('common.monthShort')}</p>
              </div>
              <div className="px-1">
                <p className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider">{t('common.unpaid')}</p>
                <p className="font-num text-sm font-extrabold text-[var(--danger-ink)] mt-0.5">{belumCount} {t('common.monthShort')}</p>
              </div>
              <div className="px-1">
                <p className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-wider">{t('kas.collected')}</p>
                <p className="font-num text-sm font-extrabold text-[var(--text-primary)] mt-0.5">{shortRp(totalLunasNominal)}</p>
              </div>
            </Card>

            <div className="space-y-2.5">
              {tagihanIuran.map((item) => (
                <Card key={item.id} className="p-3.5 flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-2xl flex flex-col items-center justify-center flex-shrink-0 border ${
                    item.status === 'lunas'
                      ? 'bg-[var(--brand-soft)] border-[var(--brand)]/20'
                      : item.telat
                        ? 'bg-[var(--danger-soft)] border-[var(--danger-border)]'
                        : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)]'
                  }`}>
                    <span className={`text-[11px] font-extrabold uppercase leading-none ${
                      item.status === 'lunas'
                        ? 'text-[var(--brand-ink)]'
                        : item.telat
                          ? 'text-[var(--danger-ink)]'
                          : 'text-[var(--text-primary)]'
                    }`}>
                      {trText(item.bln)}
                    </span>
                    <span className="font-num text-[9px] text-[var(--text-muted)] mt-0.5 leading-none">{item.thn}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[var(--text-primary)] truncate">{trText(item.judul)}</p>
                    <p className="font-num text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                      {rp(item.nominal)} · {item.status === 'lunas' ? t('common.paid') : `${t('common.dueDate')}: ${trText(item.jatuhTempo)}`}
                    </p>
                  </div>

                  {item.status === 'lunas' || item.status === 'pending' ? (
                    <StatusPill status={item.status} t={t} />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setModalBayar(item)}
                      className={`h-8 px-3.5 rounded-full text-xs font-bold text-white active:scale-95 transition-all flex-shrink-0 ${
                        item.telat
                          ? 'bg-[var(--danger)] hover:bg-[var(--danger-hover)]'
                          : 'bg-[var(--brand)] hover:bg-[var(--brand-hover)]'
                      }`}
                    >
                      {t('common.pay')}
                    </button>
                  )}
                </Card>
              ))}
            </div>

            <Card
              onClick={() => setActiveTab(1)}
              className="p-3.5 flex items-center gap-3.5"
            >
              <div className="w-10 h-10 bg-[var(--accent-soft)] text-[var(--accent-ink)] rounded-full flex items-center justify-center flex-shrink-0">
                <Gift aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[var(--text-primary)]">{t('kas.voluntaryTitle')}</p>
                <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{t('kas.voluntarySub')}</p>
              </div>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0 stroke-[2]" />
            </Card>
          </div>
        )}

        {/* ════ TAB 1: IURAN SUKARELA ════ */}
        {activeTab === 1 && (
          <div className="space-y-4">
            <div className="bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-2xl p-3.5 text-xs text-[var(--accent-ink)] leading-relaxed flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[var(--accent)]/20 text-[var(--accent-ink)] flex items-center justify-center flex-shrink-0">
                <Gift aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div>
                <strong className="block font-bold text-xs mb-0.5">{t('kas.voluntaryBannerTitle')}</strong>
                <span className="text-[11px] text-[var(--text-primary)]">{t('kas.voluntaryBannerDesc')}</span>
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
                        className={`h-10 rounded-full border text-xs font-bold transition-colors ${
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
                        className={`font-num h-10 rounded-full border text-xs font-bold transition-colors ${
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
                    className="font-num w-full min-h-[46px] border border-[var(--border-subtle)] rounded-2xl px-4 py-3 text-sm font-bold bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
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
                    className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-2xl px-4 py-2.5 text-xs bg-[var(--bg-surface)] text-[var(--text-primary)] focus:border-[var(--brand)]"
                  />
                </div>

                <Button type="submit" variant="primary" full size="lg" className="rounded-full">
                  <HeartHandshake aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                  <span>{t('kas.sendDonation')}</span>
                </Button>
              </form>
          </div>
        )}

        {/* ════ TAB 2: KAS MASUK ════ */}
        {activeTab === 2 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">{t('kas.recordedIncome')}</p>
              <span className="font-num text-[11px] text-[var(--brand-ink)] font-bold">{kasMasukList.length} transaksi</span>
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
                    className={`p-3.5 flex items-center gap-3 ${i < arr.length - 1 ? 'border-b border-[var(--border-subtle)]' : ''}`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)] flex-shrink-0">
                      <ArrowDownLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">{trText(item.judul)}</p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{trText(item.tgl)} · {trText(item.oleh)}</p>
                    </div>
                    <p className="font-num text-xs font-extrabold text-[var(--brand-ink)] flex-shrink-0">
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
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">{t('kas.receiptRequired')}</p>
              <span className="text-[11px] text-[var(--danger-ink)] font-bold">{t('kas.jointlyMonitored')}</span>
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
                    className={`p-3.5 flex items-center gap-3 ${i < arr.length - 1 ? 'border-b border-[var(--border-subtle)]' : ''}`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[var(--danger-soft)] flex items-center justify-center text-[var(--danger-ink)] flex-shrink-0">
                      <ArrowUpRight aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">{trText(item.judul)}</p>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="text-[11px] text-[var(--text-muted)]">{trText(item.tgl)}</span>
                        {item.alokasi && (
                          <span className="text-[10px] bg-[var(--bg-subtle)] text-[var(--text-secondary)] px-2 py-0.5 rounded-full font-semibold truncate max-w-[140px]">
                            {item.alokasi}
                          </span>
                        )}
                        {item.nota && (
                          <span className="text-[10px] bg-[var(--bg-subtle)] text-[var(--text-muted)] px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1">
                            <FileText aria-hidden="true" className="w-2.5 h-2.5 stroke-[2]" /> Nota
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="font-num text-xs font-extrabold text-[var(--danger-ink)] flex-shrink-0">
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
          <div className="space-y-3.5">
            <div
              className="rounded-[22px] p-5 text-white border border-white/15 flex items-center justify-between gap-3"
              style={{
                background: 'linear-gradient(135deg, #0A241B 0%, #124231 55%, #0E3426 100%)',
              }}
            >
              <div className="min-w-0">
                <p className="text-[10px] text-[#A9CEBE] font-semibold uppercase tracking-[0.12em]">{t('kas.officialReport')}</p>
                <h3 className="text-base font-extrabold mt-1">{t('kas.cashbook2026')}</h3>
                <p className="text-[11px] text-[#A9CEBE] mt-0.5">{t('kas.pdfDownloadable')}</p>
              </div>
              <Button
                variant="accent"
                size="sm"
                className="rounded-full flex-shrink-0"
                onClick={() => navigate('/kas/laporan')}
              >
                {t('kas.openChartPdf')}
              </Button>
            </div>

            <Card className="p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[var(--text-primary)]">{t('kas.monthlySummary')}</p>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  {periodeAktif || 'Desember 2026'}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[var(--text-secondary)] py-1.5 border-b border-[var(--border-subtle)]">
                <span>{t('kas.totalIncome')}</span>
                <strong className="font-num text-[var(--brand-ink)]">+{rp(kasBulanIniMasuk)}</strong>
              </div>
              <div className="flex justify-between text-xs text-[var(--text-secondary)] py-1.5 border-b border-[var(--border-subtle)]">
                <span>{t('kas.totalExpense')}</span>
                <strong className="font-num text-[var(--danger-ink)]">-{rp(kasBulanIniKeluar)}</strong>
              </div>
              <div className="flex justify-between text-xs text-[var(--text-primary)] font-bold pt-1">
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
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 id="modal-bayar-title" className="font-extrabold text-[15px] text-[var(--text-primary)] truncate">
                  {trText(modalBayar.judul)}
                </h3>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  {t('common.dueDate')}: {trText(modalBayar.jatuhTempo)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalBayar(null)}
                aria-label={t('common.close')}
                className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-90 transition-all flex-shrink-0"
              >
                <X aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
              </button>
            </div>

            <div className="bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-2xl px-4 py-4 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('kas.totalBill')}
              </p>
              <p className="font-num text-3xl font-extrabold text-[var(--text-primary)] tracking-tight mt-1">
                {rp(modalBayar.nominal)}
              </p>
              {modalBayar.telat && (
                <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--danger-soft)] text-[var(--danger-ink)] border border-[var(--danger-border)]">
                  <AlertCircle aria-hidden="true" className="w-3 h-3 stroke-[2.2]" />
                  <span>{t('common.overdue')}</span>
                </span>
              )}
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

            <div className="space-y-2.5">
              <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider px-1">
                {t('kas.chooseMethod')}
              </p>

              <button
                type="button"
                onClick={() => handleMintaPinBayarDompet(modalBayar)}
                className="w-full p-3.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] hover:border-[var(--brand)] rounded-2xl flex items-center gap-3 text-left active:scale-[0.985] transition-all"
              >
                <div className="w-10 h-10 rounded-full bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)] flex-shrink-0">
                  <Wallet aria-hidden="true" className="w-4 h-4 stroke-[2.1]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold text-[var(--text-primary)] truncate">{t('kas.payWallet')}</p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] flex-shrink-0 leading-none">
                      {isEn ? 'Instant' : 'Instan'}
                    </span>
                  </div>
                  <p className="font-num text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                    {t('kas.yourBalance')}: <strong className="text-[var(--text-secondary)]">{rp(dompetSaldo)}</strong>
                  </p>
                </div>
                <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0 stroke-[2]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setModalBayar(null)
                  navigate(`/kas/qris?id=${modalBayar.id}`)
                }}
                className="w-full p-3.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] hover:border-[var(--brand)] rounded-2xl flex items-center gap-3 text-left active:scale-[0.985] transition-all"
              >
                <div className="w-10 h-10 rounded-full bg-[var(--brand-soft)] flex items-center justify-center text-[var(--brand-ink)] flex-shrink-0">
                  <QrCode aria-hidden="true" className="w-4 h-4 stroke-[2.1]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[var(--text-primary)] truncate">{t('kas.scanDynamicQris')}</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">{t('kas.qrisProviders')}</p>
                </div>
                <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0 stroke-[2]" />
              </button>
            </div>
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
