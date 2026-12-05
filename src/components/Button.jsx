export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  full = false,
  type = 'button',
  onClick,
  className = '',
  disabled = false,
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-bold rounded-xl transition-colors active:scale-[0.98] disabled:opacity-50 select-none'

  const sizes = {
    sm: 'text-xs px-3.5 py-2 min-h-[44px]',
    md: 'text-sm px-5 py-3 min-h-[44px]',
    lg: 'text-base px-6 py-3.5 min-h-[48px]',
  }

  const variants = {
    primary:   'bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]',
    secondary: 'bg-[var(--brand-soft)] text-[var(--brand-ink)] hover:bg-[var(--brand-soft-hover)] border border-[var(--border-subtle)]',
    danger:    'bg-[var(--danger)] text-white hover:bg-[var(--danger-hover)]',
    accent:    'bg-[var(--accent)] text-[var(--accent-on)] hover:bg-[var(--accent-hover)]',
    ghost:     'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]',
    outline:   'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${full ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  )
}
