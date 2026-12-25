'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { Eye, EyeOff } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/lib/utils'

const inputVariants = cva(
  'w-full rounded-[6px] border outline-hidden transition-colors focus:outline-hidden',
  {
    variants: {
      variant: {
        default:
          'border-deck-border bg-deck-bg text-deck-darkest placeholder-deck-placeholder hover:bg-deck-bg-hover/20 focus:border-deck-darkest focus:shadow-[inset_0_0_0_1px_var(--color-deck-darkest)]',
        error:
          'border-red-800 bg-deck-bg text-deck-darkest placeholder-deck-placeholder hover:bg-deck-bg-hover/20',
      },
      'input-size': {
        default: 'p-3',
        md: 'px-3 py-2',
        sm: 'px-2.5 py-1.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      'input-size': 'default',
    },
  },
)

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputVariants> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(inputVariants({ className, ...props }))}
        ref={ref}
        {...props}
      />
    )
  },
)

Input.displayName = 'Input'

const PasswordInput = React.forwardRef<
  HTMLInputElement,
  Omit<InputProps, 'type'>
>(({ className, ...props }, ref) => {
  const [isVisible, setIsVisible] = React.useState(false)
  const Icon = isVisible ? EyeOff : Eye

  return (
    <div className="relative w-full">
      <Input
        ref={ref}
        type={isVisible ? 'text' : 'password'}
        className={cn('pr-[42px]', className)}
        {...props}
      />

      <button
        type="button"
        onClick={() => setIsVisible(visible => !visible)}
        className="absolute top-1/2 right-3 -translate-y-1/2 rounded-sm text-deck-secondary-text hover:text-deck-darkest"
        aria-label={isVisible ? 'Ocultar senha' : 'Mostrar senha'}
        aria-pressed={isVisible}
      >
        <Icon className="size-5" />
      </button>
    </div>
  )
})

PasswordInput.displayName = 'PasswordInput'

export { Input, PasswordInput }
