import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

const fieldBase =
  'w-full rounded-xl bg-surface-900/70 border border-white/10 px-4 py-2.5 text-surface-50 ' +
  'placeholder:text-surface-200/40 focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/20 ' +
  'transition disabled:opacity-60'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, id, className, ...props }, ref) => {
    const inputId = id ?? props.name
    return (
      <div className="space-y-1.5">
        {label && <label htmlFor={inputId} className="text-sm font-medium text-surface-200">{label}</label>}
        <input id={inputId} ref={ref} className={cn(fieldBase, error && 'border-red-500 focus:border-red-500', className)} {...props} />
        {error ? <p className="text-xs text-red-400">{error}</p>
          : hint ? <p className="text-xs text-surface-200/60">{hint}</p> : null}
      </div>
    )
  }
)
Input.displayName = 'Input'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, className, ...props }, ref) => {
    const inputId = id ?? props.name
    return (
      <div className="space-y-1.5">
        {label && <label htmlFor={inputId} className="text-sm font-medium text-surface-200">{label}</label>}
        <textarea id={inputId} ref={ref} className={cn(fieldBase, 'min-h-[96px]', className)} {...props} />
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: { label: string; value: string }[]
}

export function Select({ label, options, id, name, className, ...rest }: SelectProps) {
  const inputId = id ?? name
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={inputId} className="text-sm font-medium text-surface-200">{label}</label>}
      <select id={inputId} name={name} className={cn(fieldBase, className)} {...rest}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}
