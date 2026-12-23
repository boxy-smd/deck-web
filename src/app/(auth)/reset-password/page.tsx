import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'

export const metadata: Metadata = {
  title: 'Criar nova senha | Deck',
  robots: { index: false },
  // The address carries the reset token, so it must not leak to other sites.
  referrer: 'no-referrer',
}

interface ResetPasswordProps {
  searchParams: Promise<{ token?: string | string[] }>
}

export default async function ResetPassword({
  searchParams,
}: ResetPasswordProps) {
  const { token } = await searchParams

  return <ResetPasswordForm token={typeof token === 'string' ? token : ''} />
}
