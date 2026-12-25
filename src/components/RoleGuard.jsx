import { useNavigate } from 'react-router-dom'
import { ShieldAlert, ArrowLeft } from 'lucide-react'
import Card from './Card'
import Button from './Button'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'

export default function RoleGuard({
  allowedRoles = ['Ketua', 'Bendahara', 'Sekretaris'],
  title,
  description,
  fallbackPath = '/beranda',
  children,
}) {
  const navigate = useNavigate()
  const currentUser = useBankStore((state) => state.currentUser)
  const { isEn, trRole } = useI18n()

  const peran = currentUser?.peran || 'Anggota'
  if (allowedRoles.includes(peran)) {
    return children
  }

  const allowedLabel = allowedRoles.map((r) => trRole(r)).join(', ')

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pt-12 pb-24">
      <div className="bg-[var(--bg-surface)] px-5 py-3 border-b border-[var(--border-subtle)] flex items-center gap-2 sticky top-0 z-10">
        <button
          type="button"
          onClick={() => navigate(fallbackPath)}
          aria-label={isEn ? 'Back' : 'Kembali'}
          className="w-11 h-11 -ml-2 rounded-xl flex items-center justify-center text-[var(--brand-ink)] hover:bg-[var(--bg-subtle)] active:scale-95 transition-colors"
        >
          <ArrowLeft aria-hidden="true" className="w-5 h-5 stroke-[2]" />
        </button>
        <h1 className="text-[var(--text-primary)] font-bold text-base flex-1">
          {title || (isEn ? 'Restricted Access' : 'Akses Dibatasi')}
        </h1>
      </div>

      <div className="flex-1 px-4 py-8 flex items-center justify-center">
        <Card className="p-6 text-center max-w-sm w-full space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger-ink)] flex items-center justify-center mx-auto">
            <ShieldAlert aria-hidden="true" className="w-7 h-7 stroke-[2]" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-base font-extrabold text-[var(--text-primary)]">
              {isEn ? 'Authorized Officers Only' : 'Halaman Khusus Pengurus RT 05'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {description || (isEn
                ? `Your current role is ${trRole(peran)}. This feature is restricted to: ${allowedLabel}.`
                : `Akun Anda saat ini berperan sebagai ${trRole(peran)}. Fitur ini hanya dapat diakses oleh: ${allowedLabel}.`)}
            </p>
          </div>

          <div className="pt-1 space-y-2">
            <Button full size="md" variant="primary" onClick={() => navigate(fallbackPath)}>
              {fallbackPath === '/pengurus'
                ? (isEn ? 'Back to Officer Panel' : 'Kembali ke Panel Pengurus')
                : (isEn ? 'Back to Home' : 'Kembali ke Beranda')}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
