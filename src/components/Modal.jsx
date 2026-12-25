import { useEffect } from 'react'

export default function Modal({
  isOpen,
  onClose,
  labelledBy,
  disableClose = false,
  zIndexClass = 'z-50',
  children,
  className = '',
}) {
  useEffect(() => {
    if (!isOpen || disableClose) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, disableClose, onClose])

  if (!isOpen) return null

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} bg-black/60 backdrop-blur-sm flex items-center justify-center px-4 animate-fade-in`}
      onClick={(e) => {
        e.stopPropagation()
        if (!disableClose) onClose?.()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(e) => e.stopPropagation()}
        className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-6 w-full max-w-sm flex flex-col gap-4 shadow-xl animate-scale-up ${className}`}
      >
        {children}
      </div>
    </div>
  )
}
