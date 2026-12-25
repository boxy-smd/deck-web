'use client'

import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { FieldError } from '@/components/auth/field-error'
import { Button } from '@/components/ui/button'
import { InlineErrorNotice } from '@/components/ui/inline-error-notice'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useForgotPassword } from '@/hooks/auth/use-forgot-password'

export default function ForgotPassword() {
  const { register, errors, isReady, onSubmit, isPending, isSuccess, isError } =
    useForgotPassword()

  if (isSuccess) {
    return (
      <AuthShell
        isResult
        title="Confira seu e-mail"
        description="Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha. Ele vale por 1 hora."
      >
        <p className="pt-5 text-deck-secondary-text text-sm leading-normal">
          Não chegou? Olhe a caixa de spam. Se precisar, peça outro link depois
          de um minuto.
        </p>

        <Button asChild variant="dark" className="mt-auto w-full">
          <Link href="/login">Voltar para o login</Link>
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Esqueceu a senha?"
      description="Informe o e-mail da sua conta e enviaremos um link para criar uma nova."
    >
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex grow flex-col justify-between pt-8"
      >
        <div>
          <Label
            htmlFor="email"
            className="font-normal text-deck-secondary-text"
          >
            E-mail Institucional
          </Label>

          <Input
            id="email"
            className="mt-2"
            variant={errors.email ? 'error' : 'default'}
            type="email"
            autoComplete="email"
            placeholder="Insira seu e-mail"
            aria-invalid={Boolean(errors.email)}
            aria-describedby="email-error"
            {...register('email')}
          />

          <FieldError id="email-error" message={errors.email?.message} />

          {isError && (
            <InlineErrorNotice
              className="mt-5"
              textSize="sm"
              message="Não foi possível enviar o pedido. Tente de novo em instantes."
            />
          )}
        </div>

        <Button
          className="w-full"
          variant="dark"
          type="submit"
          disabled={!isReady || isPending}
        >
          {isPending ? 'Enviando...' : 'Enviar link'}
        </Button>
      </form>
    </AuthShell>
  )
}
