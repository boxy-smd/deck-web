'use client'

import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { FieldError } from '@/components/auth/field-error'
import { Button } from '@/components/ui/button'
import { InlineErrorNotice } from '@/components/ui/inline-error-notice'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useResetPassword } from '@/hooks/auth/use-reset-password'

interface ResetPasswordFormProps {
  token: string
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const {
    register,
    errors,
    isReady,
    onSubmit,
    isPending,
    isSuccess,
    isLinkRefused,
    isRequestFailed,
  } = useResetPassword(token)

  if (isSuccess) {
    return (
      <AuthShell
        isResult
        title="Senha alterada"
        description="Pronto! Agora é só entrar com a nova senha."
      >
        <Button asChild variant="dark" className="mt-auto w-full">
          <Link href="/login">Ir para o login</Link>
        </Button>
      </AuthShell>
    )
  }

  if (!token || isLinkRefused) {
    return (
      <AuthShell
        isResult
        title="Este link não vale mais"
        description="Ele pode ter expirado ou já ter sido usado. Peça outro para criar sua nova senha."
      >
        <Button asChild variant="dark" className="mt-auto w-full">
          <Link href="/forgot-password">Pedir outro link</Link>
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Crie uma nova senha"
      description="Use pelo menos 6 caracteres."
    >
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex grow flex-col justify-between pt-8"
      >
        <div className="flex flex-col gap-5">
          <div>
            <Label
              htmlFor="new-password"
              className="font-normal text-deck-secondary-text"
            >
              Nova senha
            </Label>

            <Input
              id="new-password"
              className="mt-2"
              variant={errors.newPassword ? 'error' : 'default'}
              type="password"
              autoComplete="new-password"
              placeholder="Crie uma senha"
              aria-invalid={Boolean(errors.newPassword)}
              aria-describedby="new-password-error"
              {...register('newPassword')}
            />

            <FieldError
              id="new-password-error"
              message={errors.newPassword?.message}
            />
          </div>

          <div>
            <Label
              htmlFor="confirm-password"
              className="font-normal text-deck-secondary-text"
            >
              Confirmar senha
            </Label>

            <Input
              id="confirm-password"
              className="mt-2"
              variant={errors.confirmPassword ? 'error' : 'default'}
              type="password"
              autoComplete="new-password"
              placeholder="Repita a senha"
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby="confirm-password-error"
              {...register('confirmPassword')}
            />

            <FieldError
              id="confirm-password-error"
              message={errors.confirmPassword?.message}
            />
          </div>

          {isRequestFailed && (
            <InlineErrorNotice
              textSize="sm"
              message="Não foi possível salvar a nova senha. Tente de novo em instantes."
            />
          )}
        </div>

        <Button
          className="w-full"
          variant="dark"
          type="submit"
          disabled={!isReady || isPending}
        >
          {isPending ? 'Salvando...' : 'Salvar nova senha'}
        </Button>
      </form>
    </AuthShell>
  )
}
