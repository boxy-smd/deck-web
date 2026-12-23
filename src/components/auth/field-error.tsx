import { CircleAlert } from 'lucide-react'

interface FieldErrorProps {
  id: string
  message?: string
}

export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) {
    return null
  }

  return (
    <p
      id={id}
      role="alert"
      className="flex items-center gap-2 pt-3 font-medium text-red-800 text-xs leading-tight"
    >
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      {message}
    </p>
  )
}
