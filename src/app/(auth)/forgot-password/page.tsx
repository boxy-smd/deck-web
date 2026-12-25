'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronLeft, MailCheck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import authWidget from '@/assets/widgets/authWidgets/authWidget.svg'
import loginWidget from '@/assets/widgets/authWidgets/loginWidget.svg'
import { Button } from '@/components/ui/button'
import { FieldError, FieldLabel } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { useUsersControllerForgotPassword } from '@/http/api'

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Insira seu e-mail institucional')
    .regex(/^[^\s@]+@alu\.ufc\.br$/, 'Insira um e-mail institucional'),
})

type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>

export default function ForgotPassword() {
  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors, isValid },
  } = useForm<ForgotPasswordSchema>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onChange',
  })

  const forgotPassword = useUsersControllerForgotPassword()

  function onSubmit({ email }: ForgotPasswordSchema) {
    forgotPassword.mutate({ data: { email } })
  }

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

        {forgotPassword.isSuccess ? (
          <div className="flex grow flex-col justify-between">
            <div>
              <MailCheck size={40} className="text-deck-darkest" />
              <h1 className="pt-5 font-semibold text-[32px] text-deck-darkest leading-none">
                Confira seu e-mail
              </h1>
              <p className="pt-3 text-base text-deck-secondary-text leading-tight">
                Se existir uma conta com{' '}
                <strong className="font-semibold text-deck-darkest">
                  {getValues('email')}
                </strong>
                , enviamos um link para criar uma nova senha. Ele vale por 1
                hora.
              </p>
              <p className="pt-3 text-deck-secondary-text text-sm leading-tight">
                Não chegou? Olhe a caixa de spam ou peça outro link.
              </p>
            </div>

            <div>
              <Button
                type="button"
                size="lg"
                className="w-full"
                onClick={() => forgotPassword.reset()}
              >
                Enviar outro link
              </Button>
              <Button asChild variant="dark" size="lg" className="mt-4 w-full">
                <Link href="/login">Voltar para o login</Link>
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex grow flex-col justify-between"
          >
            <div>
              <h1 className="font-semibold text-[32px] text-deck-darkest leading-none">
                Esqueci a senha
              </h1>
              <p className="pt-3 text-base text-deck-secondary-text leading-tight">
                Informe seu e-mail institucional e enviaremos um link para você
                criar uma nova senha.
              </p>

              <div className="flex w-full flex-col gap-3 pt-10">
                <FieldLabel htmlFor="email">E-mail Institucional *</FieldLabel>
                <div className="flex flex-col gap-2">
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Insira seu e-mail"
                    variant={errors.email ? 'error' : 'default'}
                    aria-invalid={!!errors.email}
                    {...register('email', { onBlur: () => trigger('email') })}
                  />
                  <FieldError>
                    {errors.email?.message ||
                      (forgotPassword.isError &&
                        'Não foi possível enviar agora. Tente de novo.')}
                  </FieldError>
                </div>
              </div>
            </div>

            <div>
              <Button
                className="w-full"
                variant="dark"
                type="submit"
                size="lg"
                disabled={!isValid || forgotPassword.isPending}
              >
                {forgotPassword.isPending ? 'Enviando…' : 'Enviar link'}
              </Button>
              <Button asChild size="lg" className="mt-4 w-full">
                <Link href="/login">Lembrei a senha</Link>
              </Button>
            </div>
          </form>
        )}
      </div>

      <div className="ml-16 hidden min-h-[570px] w-64 lg:block">
        <Image src={loginWidget} width={257} height={570} alt="" />
      </div>
    </main>
  )
}
