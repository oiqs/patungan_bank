import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  FileDown,
  CheckCircle2,
  ReceiptText,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import { rp, shortRp } from '../../lib/format'
import { unduhPdfLaporanKas } from '../../lib/pdfReport'
import { useBankStore, PENGURUS_RESMI, CURRENT_BULAN_LABEL } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

const DEFAULT_BULAN_KEYS = ['Desember 2026', 'November 2026', 'Oktober 2026', 'September 2026']

const SHORT_ID_TO_EN = {
  Jan: 'Jan', Feb: 'Feb', Mar: 'Mar', Apr: 'Apr', Mei: 'May', Jun: 'Jun',
  Jul: 'Jul', Agu: 'Aug', Sep: 'Sep', Okt: 'Oct', Nov: 'Nov', Des: 'Dec',
}

function buildBulanMeta(key) {
  const firstWord = String(key || '').trim().split(/\s+/)[0] || 'Des'
  const shortId = firstWord.slice(0, 3)
  return {
    key,
    shortId,
    shortEn: SHORT_ID_TO_EN[shortId] || shortId,
    token: shortId,
  }
}

const HISTORIS_AWAL = [
  { key: 'Juli 2026', shortId: 'Jul', shortEn: 'Jul', masuk: 820000, keluar: 310000 },
  { key: 'Agustus 2026', shortId: 'Agu', shortEn: 'Aug', masuk: 920000, keluar: 410000 },
]

function matchBulanTransaksi(tx, bulanMeta, activePeriod) {
  if (tx.bulan) return tx.bulan === bulanMeta.key
  if (typeof tx.tgl === 'string' && tx.tgl.includes(bulanMeta.token)) return true
  if (bulanMeta.key === activePeriod && tx.tgl === 'Hari ini') return true
  return false
}

export default function LaporanKas() {
  const navigate = useNavigate()
  const { kasSaldo, kasTransaksi, currentUser, periodeAktif, periodeTersedia } = useBankStore()
  const { lang, isEn, t, trText } = useI18n()

  const activePeriod = periodeAktif || CURRENT_BULAN_LABEL
  const bulanList = useMemo(() => {
    const keys = Array.isArray(periodeTersedia) && periodeTersedia.length > 0
      ? periodeTersedia
      : DEFAULT_BULAN_KEYS
    const unique = Array.from(new Set([activePeriod, ...keys]))
    return unique.map(buildBulanMeta)
  }, [periodeTersedia, activePeriod])

  const [bulan, setBulan] = useState(activePeriod)
  const [isExporting, setIsExporting] = useState(false)
  const [downloadMsg, setDownloadMsg] = useState('')

  const selectedMeta = useMemo(
    () => bulanList.find((b) => b.key === bulan) || bulanList[0],
    [bulanList, bulan],
  )

  const transaksiBulan = useMemo(
    () => kasTransaksi.filter((tx) => matchBulanTransaksi(tx, selectedMeta, activePeriod)),
    [kasTransaksi, selectedMeta, activePeriod],
  )

  const totalMasukBulan = useMemo(
    () => transaksiBulan.filter((tx) => tx.jenis === 'masuk').reduce((sum, tx) => sum + Number(tx.nominal || 0), 0),
    [transaksiBulan],
  )

  const totalKeluarBulan = useMemo(
    () => transaksiBulan.filter((tx) => tx.jenis === 'keluar').reduce((sum, tx) => sum + Number(tx.nominal || 0), 0),
    [transaksiBulan],
  )

  const chartSeries = useMemo(() => {
    const dinamis = [...bulanList].reverse().map((b) => {
      const items = kasTransaksi.filter((tx) => matchBulanTransaksi(tx, b, activePeriod))
      return {
        key: b.key,
        label: lang === 'en' ? b.shortEn : b.shortId,
        masuk: items.filter((tx) => tx.jenis === 'masuk').reduce((s, tx) => s + Number(tx.nominal || 0), 0),
        keluar: items.filter((tx) => tx.jenis === 'keluar').reduce((s, tx) => s + Number(tx.nominal || 0), 0),
      }
    })
    return [
      ...HISTORIS_AWAL.map((h) => ({
        key: h.key,
        label: lang === 'en' ? h.shortEn : h.shortId,
        masuk: h.masuk,
        keluar: h.keluar,
      })),
      ...dinamis,
    ].slice(-6)
  }, [kasTransaksi, bulanList, activePeriod, lang])

  const maxVal = Math.max(100000, ...chartSeries.flatMap(d => [d.masuk, d.keluar]))

  const handleEksporPDF = () => {
    setIsExporting(true)
    setDownloadMsg(t('report.preparing'))
    try {
      const filename = unduhPdfLaporanKas({
        bulan,
        totalMasuk: totalMasukBulan,
        totalKeluar: totalKeluarBulan,
        saldoKas: kasSaldo,
        transaksi: transaksiBulan,
        ketua: PENGURUS_RESMI.ketua.nama,
        bendahara: PENGURUS_RESMI.bendahara.nama,
        dicetakOleh: currentUser?.nama || 'Warga RT 05',
      })
      setDownloadMsg(
        isEn
          ? `PDF downloaded: ${filename}`
          : `PDF berhasil diunduh: ${filename}`,
      )
    } catch {
      setDownloadMsg(
        isEn
          ? 'Failed to generate PDF report.'
          : 'Gagal membuat file laporan PDF.',
      )
    } finally {
      setIsExporting(false)
      setTimeout(() => setDownloadMsg(''), 4000)
    }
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
        <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] tracking-tight flex-1 truncate">{t('report.title')}</h1>
        <label htmlFor="laporan-bulan-select" className="sr-only">
          Pilih bulan laporan
        </label>
        <select
          id="laporan-bulan-select"
          value={bulan}
          onChange={e => setBulan(e.target.value)}
          className="h-9 text-xs border border-[var(--border-subtle)] rounded-full px-3 focus:border-[var(--brand)] bg-[var(--bg-subtle)] text-[var(--text-primary)] font-bold"
        >
          {bulanList.map(b => (
            <option key={b.key} value={b.key}>
              {trText(b.key)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1 px-4 py-4 flex flex-col gap-4">
        {downloadMsg && (
          <div
            role="status"
            className="bg-[var(--brand-soft)] border border-[var(--border-subtle)] text-[var(--brand-ink)] text-xs font-bold p-3 rounded-xl text-center flex items-center justify-center gap-2 animate-fade-in"
          >
            <CheckCircle2 aria-hidden="true" className="w-4 h-4 stroke-[2] flex-shrink-0" />
            <span className="break-all">{downloadMsg}</span>
          </div>
        )}

        {/* Stats (sesuai bulan yang dipilih) */}
        <div className="grid grid-cols-3 gap-2">
          <Card className="p-3">
            <p className="text-[11px] text-[var(--text-muted)] font-semibold uppercase">{t('report.totalIn')}</p>
            <p className="font-num text-sm font-extrabold text-[var(--brand-ink)] mt-0.5">{shortRp(totalMasukBulan)}</p>
          </Card>
          <Card className="p-3">
            <p className="text-[11px] text-[var(--text-muted)] font-semibold uppercase">{t('report.totalOut')}</p>
            <p className="font-num text-sm font-extrabold text-[var(--danger-ink)] mt-0.5">{shortRp(totalKeluarBulan)}</p>
          </Card>
          <Card className="p-3">
            <p className="text-[11px] text-[var(--text-muted)] font-semibold uppercase">{t('report.cashBalance')}</p>
            <p className="font-num text-sm font-extrabold text-[var(--text-primary)] mt-0.5">{shortRp(kasSaldo)}</p>
          </Card>
        </div>

        {/* Bar Chart Gotong Royong */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">{t('report.chartTitle')}</p>
            <span className="text-[11px] text-[var(--text-muted)]">{t('report.unit')}</span>
          </div>
          <div className="flex items-end justify-between gap-2 h-36 pt-4">
            {chartSeries.map((d) => {
              const isSelected = d.key === bulan
              return (
                <div
                  key={d.key}
                  className={`flex-1 flex flex-col items-center gap-1 rounded-lg px-1 py-1 transition-colors ${
                    isSelected ? 'bg-[var(--brand-soft)]/70' : ''
                  }`}
                >
                  <div className="flex items-end gap-1 w-full h-24">
                    <div
                      title={`${d.label} ${t('report.cashIn')}: ${rp(d.masuk)}`}
                      className={`flex-1 rounded-t-sm transition-all ${
                        isSelected ? 'bg-[var(--brand)]' : 'bg-[var(--brand)]/60'
                      }`}
                      style={{ height: `${Math.max(4, (d.masuk / maxVal) * 100)}%` }}
                    />
                    <div
                      title={`${d.label} ${t('report.cashOut')}: ${rp(d.keluar)}`}
                      className={`flex-1 rounded-t-sm transition-all ${
                        isSelected ? 'bg-[var(--danger)]' : 'bg-[var(--danger)]/60'
                      }`}
                      style={{ height: `${Math.max(4, (d.keluar / maxVal) * 100)}%` }}
                    />
                  </div>
                  <span className={`text-[11px] font-semibold ${isSelected ? 'text-[var(--brand-ink)] font-bold' : 'text-[var(--text-muted)]'}`}>
                    {d.label}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="flex gap-4 mt-3 pt-3 border-t border-[var(--border-subtle)] justify-center">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-[var(--brand)]" />
              <span className="text-xs text-[var(--text-secondary)] font-semibold">{t('report.cashIn')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-[var(--danger)]" />
              <span className="text-xs text-[var(--text-secondary)] font-semibold">{t('report.cashOut')}</span>
            </div>
          </div>
        </Card>

        {/* Transactions List (terfilter sesuai bulan terpilih) */}
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              {t('report.journalTitle')} {trText(bulan)}
            </p>
            <span className="font-num text-[11px] font-bold text-[var(--text-muted)]">
              {transaksiBulan.length} {isEn ? 'entries' : 'transaksi'}
            </span>
          </div>
          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            {transaksiBulan.length === 0 ? (
              <div className="p-6 text-center flex flex-col items-center gap-2">
                <ReceiptText aria-hidden="true" className="w-8 h-8 text-[var(--text-muted)] stroke-[1.6]" />
                <p className="text-xs text-[var(--text-secondary)]">
                  {isEn
                    ? `No cash transactions recorded for ${trText(bulan)}.`
                    : `Belum ada jurnal transaksi kas untuk ${bulan}.`}
                </p>
              </div>
            ) : (
              transaksiBulan.map((tx, i) => (
                <div key={tx.id || i} className="flex items-center gap-3 px-4 py-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                    tx.jenis === 'masuk'
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                      : 'bg-[var(--danger-soft)] text-[var(--danger-ink)]'
                  }`}>
                    {tx.jenis === 'masuk' ? (
                      <ArrowDownLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
                    ) : (
                      <ArrowUpRight aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[var(--text-primary)] truncate">{trText(tx.judul)}</p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{trText(tx.kategori)} · {trText(tx.tgl)} · {trText(tx.oleh)}</p>
                  </div>
                  <p className={`font-num text-xs font-extrabold flex-shrink-0 ${
                    tx.jenis === 'masuk' ? 'text-[var(--brand-ink)]' : 'text-[var(--danger-ink)]'
                  }`}>
                    {tx.jenis === 'masuk' ? '+' : '-'}{rp(tx.nominal)}
                  </p>
                </div>
              ))
            )}
          </Card>
        </div>

        {/* Export Button */}
        <Button
          full
          size="md"
          variant="outline"
          disabled={isExporting}
          className="mt-2"
          onClick={handleEksporPDF}
        >
          <FileDown aria-hidden="true" className="w-4 h-4 stroke-[2]" />
          <span>{isExporting ? t('report.preparing') : `${t('report.exportBtn')} - ${trText(bulan)}`}</span>
        </Button>
      </div>
    </div>
  )
}
