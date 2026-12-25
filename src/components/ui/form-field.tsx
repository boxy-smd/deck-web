import { CircleAlert } from 'lucide-react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export function FieldLabel({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof Label>) {
  return (
    <Label
      className={cn(
        'font-medium text-deck-secondary-text text-sm leading-normal',
        className,
      )}
      {...props}
    />
  )
}

export function FieldHint({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <p
      className={cn(
        'font-medium text-deck-secondary-text text-xs leading-normal',
        className,
      )}
    >
      {children}
    </p>
  )
}

export function FieldError({
  children,
  className,
}: {
  children?: ReactNode
  className?: string
}) {
  if (!children) {
    return null
  }

  return (
    <div className={cn('flex items-start gap-1.5', className)} role="alert">
      <CircleAlert className="size-4 shrink-0 text-red-800" />
      <p className="text-deck-red-text text-xs leading-4">{children}</p>
    </div>
  )
}

/**
 * Contador "usados/limite" para campos com maxLength. Fica âmbar perto do
 * limite e vermelho quando chega nele; leitores de tela ouvem só esses avisos.
 */
export function CharacterCount({
  value,
  max,
  className,
}: {
  value: string | undefined
  max: number
  className?: string
}) {
  const used = value?.length ?? 0
  const remaining = max - used
  const nearLimit = remaining <= Math.ceil(max * 0.1)

  return (
    <p
      className={cn(
        'ml-auto shrink-0 font-medium text-deck-secondary-text text-xs tabular-nums leading-normal transition-colors',
        nearLimit && 'text-amber-700',
        remaining <= 0 && 'text-deck-red-text',
        className,
      )}
    >
      <span aria-hidden>
        {used}/{max}
      </span>
      <span className="sr-only" aria-live="polite">
        {nearLimit
          ? `${remaining} ${remaining === 1 ? 'caractere restante' : 'caracteres restantes'}`
          : ''}
      </span>
    </p>
  )
}
