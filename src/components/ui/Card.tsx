import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type CardProps = HTMLAttributes<HTMLDivElement> & {
  interactive?: boolean
  glow?: boolean
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, interactive, glow, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'relative rounded-xl2 glass p-5 transition duration-300',
        glow && 'shadow-glow',
        interactive && 'hover:-translate-y-0.5 hover:border-brand-400/40 hover:shadow-glow cursor-pointer',
        className
      )}
      {...props}
    />
  )
)
Card.displayName = 'Card'

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-3 flex items-center justify-between gap-3', className)} {...props} />
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('font-display text-lg font-semibold', className)} {...props} />
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('text-sm text-surface-200/90', className)} {...props} />
}
