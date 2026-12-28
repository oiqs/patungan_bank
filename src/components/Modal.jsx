import { useEffect } from 'react'
import { createPortal } from 'react-dom'

export default function Modal({
  isOpen,
  onClose,
  labelledBy,
  disableClose = false,
  zIndexClass = 'z-[55]',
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

  const portalTarget =
    typeof document !== 'undefined'
      ? document.getElementById('phone-screen-portal') || document.body
      : null

  const isInsidePhone = portalTarget && portalTarget.id === 'phone-screen-portal'

  const content = (
    <div
      className={`modal-backdrop ${isInsidePhone ? 'absolute' : 'fixed'} inset-0 ${zIndexClass} bg-black/60 backdrop-blur-sm flex items-center justify-center px-4 pt-14 pb-6 animate-fade-in`}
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
        className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 w-full max-w-sm max-h-full overflow-y-auto no-scrollbar flex flex-col gap-3.5 shadow-[var(--shadow-float)] animate-scale-up ${className}`}
      >
        {children}
      </div>
    </div>
  )

  return portalTarget ? createPortal(content, portalTarget) : content
}
