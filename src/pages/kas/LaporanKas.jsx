import { useState } from 'react'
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
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

const chartData = [
  { masuk: 850000, keluar: 320000 },
  { masuk: 920000, keluar: 410000 },
  { masuk: 780000, keluar: 280000 },
  { masuk: 1100000, keluar: 530000 },
  { masuk: 960000, keluar: 400000 },
  { masuk: 870000, keluar: 350000 },
]
const maxVal = Math.max(...chartData.flatMap(d => [d.masuk, d.keluar]))
const bulanList = ['November 2026', 'Oktober 2026', 'September 2026', 'Agustus 2026']

export default function LaporanKas() {
  const navigate = useNavigate()
  const { kasSaldo, kasBulanIniMasuk, kasBulanIniKeluar, kasTransaksi } = useBankStore()
  const { lang, t, trText } = useI18n()
  const months = lang === 'en' ? ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'] : ['Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov']
  const [bulan, setBulan] = useState(bulanList[0])
  const [isExporting, setIsExporting] = useState(false)
  const [downloadMsg, setDownloadMsg] = useState('')

  const handleEksporPDF = () => {
    setIsExporting(true)
    setDownloadMsg(t('report.preparing'))
    setTimeout(() => {
      setIsExporting(false)
      setDownloadMsg(t('report.downloaded'))
      setTimeout(() => setDownloadMsg(''), 3000)
    }, 900)
  }

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pt-12 pb-24">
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
        <h1 className="text-[var(--text-primary)] font-bold text-base flex-1">{t('report.title')}</h1>
        <label htmlFor="laporan-bulan-select" className="sr-only">
          Pilih bulan laporan
        </label>
        <select
          id="laporan-bulan-select"
          value={bulan}
          onChange={e => setBulan(e.target.value)}
          className="min-h-[40px] text-xs border border-[var(--border-subtle)] rounded-xl px-2.5 py-1.5 focus:border-[var(--brand)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold"
        >
          {bulanList.map(b => <option key={b} value={b}>{trText(b)}</option>)}
        </select>
      </div>

      <div className="flex-1 px-4 py-4 flex flex-col gap-4">
        {downloadMsg && (
          <div
            role="status"
            className="bg-[var(--brand-soft)] border border-[var(--border-subtle)] text-[var(--brand-ink)] text-xs font-bold p-3 rounded-xl text-center flex items-center justify-center gap-2 animate-fade-in"
          >
            <CheckCircle2 aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            <span>{downloadMsg}</span>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          <Card className="p-3">
            <p className="text-[11px] text-[var(--text-muted)] font-semibold uppercase">{t('report.totalIn')}</p>
            <p className="font-num text-sm font-extrabold text-[var(--brand-ink)] mt-0.5">{shortRp(kasBulanIniMasuk)}</p>
          </Card>
          <Card className="p-3">
            <p className="text-[11px] text-[var(--text-muted)] font-semibold uppercase">{t('report.totalOut')}</p>
            <p className="font-num text-sm font-extrabold text-[var(--danger-ink)] mt-0.5">{shortRp(kasBulanIniKeluar)}</p>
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
            <span className="text-[11px] text-[var(--text-muted)]">{t('report.unit')} (Demo)</span>
          </div>
          <div className="flex items-end justify-between gap-2 h-36 pt-4">
            {chartData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="flex items-end gap-1 w-full h-24">
                  <div
                    title={`${t('report.cashIn')}: ${rp(d.masuk)}`}
                    className="flex-1 bg-[var(--brand)] rounded-t-sm transition-all"
                    style={{ height: `${(d.masuk / maxVal) * 100}%` }}
                  />
                  <div
                    title={`${t('report.cashOut')}: ${rp(d.keluar)}`}
                    className="flex-1 bg-[var(--danger)] rounded-t-sm transition-all"
                    style={{ height: `${(d.keluar / maxVal) * 100}%` }}
                  />
                </div>
                <span className="text-[11px] text-[var(--text-muted)] font-semibold">{months[i]}</span>
              </div>
            ))}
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

        {/* Transactions List */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
            {t('report.journalTitle')} {trText(bulan)}
          </p>
          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            {kasTransaksi.length === 0 ? (
              <div className="p-6 text-center flex flex-col items-center gap-2">
                <ReceiptText aria-hidden="true" className="w-8 h-8 text-[var(--text-muted)] stroke-[1.6]" />
                <p className="text-xs text-[var(--text-secondary)]">Belum ada jurnal transaksi kas.</p>
              </div>
            ) : (
              kasTransaksi.map((tx, i) => (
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
          <span>{isExporting ? t('report.preparing') : t('report.exportBtn')}</span>
        </Button>
      </div>
    </div>
  )
}
