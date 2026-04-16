import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type Size = 'sm' | 'md' | 'lg' | 'icon'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

const variants: Record<Variant, string> = {
  primary:   'bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700 shadow-soft',
  secondary: 'bg-surface-800 text-surface-50 hover:bg-surface-800/80',
  ghost:     'bg-transparent text-surface-50 hover:bg-surface-800/60',
  danger:    'bg-red-600 text-white hover:bg-red-700',
  outline:   'border border-surface-200/20 text-surface-50 hover:bg-surface-800/60'
}

const sizes: Record<Size, string> = {
  sm:   'h-8 px-3 text-sm rounded-lg',
  md:   'h-10 px-4 text-sm rounded-xl',
  lg:   'h-12 px-6 text-base rounded-xl2',
  icon: 'h-10 w-10 rounded-xl'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition',
        'focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30',
        'disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]',
        variants[variant], sizes[size], className
      )}
      {...props}
    >
      {loading && (
        <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
      )}
      {children}
    </button>
  )
)
Button.displayName = 'Button'
