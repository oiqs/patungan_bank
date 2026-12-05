export default function Card({ children, className = '', onClick }) {
  const baseSurface =
    'bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-[var(--shadow-card)]'

  if (onClick) {
    const widthRule = className.includes('flex-1') ? '' : 'w-full'
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${widthRule} text-left ${baseSurface} hover:bg-[var(--bg-surface-hover)] active:scale-[0.985] transition-colors ${className}`}
      >
        {children}
      </button>
    )
  }

  return (
    <div className={`${baseSurface} ${className}`}>
      {children}
    </div>
  )
}
