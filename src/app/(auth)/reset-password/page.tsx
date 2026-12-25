'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { ChevronLeft, CircleCheck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import authWidget from '@/assets/widgets/authWidgets/authWidget.svg'
import loginWidget from '@/assets/widgets/authWidgets/loginWidget.svg'
import { Button } from '@/components/ui/button'
import { FieldError, FieldHint, FieldLabel } from '@/components/ui/form-field'
import { PasswordInput } from '@/components/ui/input'
import { useUsersControllerResetPassword } from '@/http/api'

const resetPasswordSchema = z
  .object({
    password: z.string().min(6, 'Pelo menos 6 caracteres'),
    confirmPassword: z.string().min(1, 'Repita a nova senha'),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'As senhas não são iguais',
    path: ['confirmPassword'],
  })

type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>

// O interceptor do axios rejeita com o corpo da resposta ({ message, ... }).
function apiErrorMessage(error: unknown) {
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof error.message === 'string' &&
    !isAxiosError(error)
  ) {
    return error.message
  }
  return 'Não foi possível redefinir a senha. Tente de novo.'
}

function ResetPasswordForm() {
  const token = useSearchParams().get('token') ?? ''

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors, isValid },
  } = useForm<ResetPasswordSchema>({
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onChange',
  })

  const resetPassword = useUsersControllerResetPassword()

  function onSubmit({ password }: ResetPasswordSchema) {
    resetPassword.mutate({ data: { token, newPassword: password } })
  }

  if (!token) {
    return (
      <div className="flex grow flex-col justify-between">
        <div>
          <h1 className="font-semibold text-[32px] text-deck-darkest leading-none">
            Link inválido
          </h1>
          <p className="pt-3 text-base text-deck-secondary-text leading-tight">
            Este link de recuperação está incompleto. Abra o link do e-mail de
            novo ou peça um novo.
          </p>
        </div>
        <Button asChild variant="dark" size="lg" className="w-full">
          <Link href="/forgot-password">Pedir um novo link</Link>
        </Button>
      </div>
    )
  }

  if (resetPassword.isSuccess) {
    return (
      <div className="flex grow flex-col justify-between">
        <div>
          <CircleCheck size={40} className="text-deck-darkest" />
          <h1 className="pt-5 font-semibold text-[32px] text-deck-darkest leading-none">
            Senha alterada
          </h1>
          <p className="pt-3 text-base text-deck-secondary-text leading-tight">
            Pronto! Agora é só entrar com a sua nova senha.
          </p>
        </div>
        <Button asChild variant="dark" size="lg" className="w-full">
          <Link href="/login">Ir para o login</Link>
        </Button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex grow flex-col justify-between"
    >
      <div>
        <h1 className="font-semibold text-[32px] text-deck-darkest leading-none">
          Nova senha
        </h1>
        <p className="pt-3 text-base text-deck-secondary-text leading-tight">
          Crie uma nova senha para a sua conta.
        </p>

        <div className="flex w-full flex-col gap-6 pt-10">
          <div className="flex w-full flex-col gap-3">
            <FieldLabel htmlFor="password">Nova senha *</FieldLabel>
            <div className="flex flex-col gap-2">
              <PasswordInput
                id="password"
                autoComplete="new-password"
                placeholder="Insira a nova senha"
                variant={errors.password ? 'error' : 'default'}
                aria-invalid={!!errors.password}
                {...register('password', {
                  onBlur: () => trigger('password'),
                })}
              />
              {errors.password ? (
                <FieldError>{errors.password.message}</FieldError>
              ) : (
                <FieldHint>Pelo menos 6 caracteres</FieldHint>
              )}
            </div>
          </div>

          <div className="flex w-full flex-col gap-3">
            <FieldLabel htmlFor="confirmPassword">
              Confirmar nova senha *
            </FieldLabel>
            <div className="flex flex-col gap-2">
              <PasswordInput
                id="confirmPassword"
                autoComplete="new-password"
                placeholder="Repita a nova senha"
                variant={errors.confirmPassword ? 'error' : 'default'}
                aria-invalid={!!errors.confirmPassword}
                {...register('confirmPassword', {
                  onBlur: () => trigger('confirmPassword'),
                })}
              />
              <FieldError>
                {errors.confirmPassword?.message ||
                  (resetPassword.isError &&
                    apiErrorMessage(resetPassword.error))}
              </FieldError>
            </div>
          </div>
        </div>
      </div>

      <div>
        <Button
          className="w-full"
          variant="dark"
          type="submit"
          size="lg"
          disabled={!isValid || resetPassword.isPending}
        >
          {resetPassword.isPending ? 'Salvando…' : 'Salvar nova senha'}
        </Button>
        {resetPassword.isError ? (
          <Button asChild size="lg" className="mt-4 w-full">
            <Link href="/forgot-password">Pedir um novo link</Link>
          </Button>
        ) : null}
      </div>
    </form>
  )
}

export default function ResetPassword() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-deck-bg px-3 py-6 lg:px-0 lg:py-0">
      <div className="mr-16 hidden h-[570px] w-60 lg:block">
        <Image src={authWidget} width={240} height={570} alt="" />
      </div>

      <div className="flex min-h-[610px] w-full max-w-[420px] flex-col rounded-md border border-deck-border bg-deck-bg px-6 pt-7 pb-7 lg:px-8 lg:pt-9 lg:pb-8">
        <Link
          href="/login"
          aria-label="Voltar para o login"
          className="absolute top-5 left-5 flex h-10 w-10 items-center justify-center rounded-full hover:bg-deck-clear-tone"
        >
          <ChevronLeft size={24} className="text-deck-darkest" />
        </Link>

        <Suspense fallback={null}>
          <ResetPasswordForm />
        </Suspense>
      </div>

      <div className="ml-16 hidden min-h-[570px] w-64 lg:block">
        <Image src={loginWidget} width={257} height={570} alt="" />
      </div>
    </main>
  )
}
