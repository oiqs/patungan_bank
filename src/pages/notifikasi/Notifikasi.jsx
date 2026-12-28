import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Bell, ChevronRight, Clock, Megaphone, Dices, CheckCircle2, FileText } from 'lucide-react'
import Card from '../../components/Card'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function Notifikasi() {
  const navigate = useNavigate()
  const { notifikasi, markAllNotifAsRead } = useBankStore()
  const { isEn, t, trText } = useI18n()

  const unreadCount = notifikasi.filter(n => !n.dibaca).length

  const getNotifMeta = (judul = '') => {
    const j = judul.toLowerCase()
    if (j.includes('iuran') || j.includes('tagihan')) {
      return { icon: Clock, bg: 'bg-[var(--accent-soft)]', color: 'text-[var(--accent-ink)]' }
    }
    if (j.includes('rapat') || j.includes('undangan')) {
      return { icon: Megaphone, bg: 'bg-[var(--bg-subtle)]', color: 'text-[var(--text-primary)]' }
    }
    if (j.includes('arisan')) {
      return { icon: Dices, bg: 'bg-[var(--accent-soft)]', color: 'text-[var(--accent-ink)]' }
    }
    if (j.includes('verifikasi') || j.includes('lunas') || j.includes('berhasil')) {
      return { icon: CheckCircle2, bg: 'bg-[var(--brand-soft)]', color: 'text-[var(--brand-ink)]' }
    }
    if (j.includes('pinjaman')) {
      return { icon: FileText, bg: 'bg-[var(--bg-subtle)]', color: 'text-[var(--text-primary)]' }
    }
    return { icon: Bell, bg: 'bg-[var(--brand-soft)]', color: 'text-[var(--brand-ink)]' }
  }

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pb-24">
      {/* Sticky Topbar */}
      <div className="bg-[var(--bg-surface)] pt-12 pb-3 px-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 sticky top-0 z-10">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label={t('common.back')}
            title={t('common.back')}
            className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-90 transition-all flex-shrink-0"
          >
            <ArrowLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
          </button>
          <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] tracking-tight truncate">{t('notif.title')}</h1>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotifAsRead}
            className="h-8 px-3 rounded-full bg-[var(--brand-soft)] text-[11px] text-[var(--brand-ink)] font-bold active:scale-95 transition-all flex-shrink-0"
          >
            {t('notif.markAllRead')}
          </button>
        )}
      </div>

      <div className="p-4 space-y-2.5">
        {notifikasi.length === 0 ? (
          <div className="text-center py-16 flex flex-col items-center">
            <Bell aria-hidden="true" className="w-12 h-12 text-[var(--text-muted)] opacity-50 stroke-[1.5]" />
            <p className="text-sm font-bold text-[var(--text-primary)] mt-2">{t('notif.emptyTitle')}</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">{t('notif.emptyDesc')}</p>
          </div>
        ) : (
          notifikasi.map((item) => {
            const meta = getNotifMeta(item.judul)
            const IconComponent = meta.icon
            return (
              <Card
                key={item.id}
                onClick={item.link ? () => navigate(item.link) : undefined}
                className={`p-3.5 ${!item.dibaca ? 'bg-[var(--brand-soft)]/50 border-[var(--brand)]/40' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-full ${meta.bg} flex items-center justify-center ${meta.color} flex-shrink-0 mt-0.5`}>
                    <IconComponent aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-[var(--text-primary)]">{trText(item.judul)}</p>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {!item.dibaca && (
                          <span className="text-[10px] font-bold bg-[var(--brand)] text-white px-2 py-0.5 rounded-full">
                            {isEn ? 'New' : 'Baru'}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{trText(item.pesan)}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-num text-[10px] text-[var(--text-muted)]">{trText(item.tgl)}</span>
                      {item.link && (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[var(--brand-ink)]">
                          <span>{t('notif.viewDetail')}</span>
                          <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
