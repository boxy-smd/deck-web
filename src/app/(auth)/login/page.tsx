'use client'

import { ChevronLeft } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import authWidget from '@/assets/widgets/authWidgets/authWidget.svg'
import loginWidget from '@/assets/widgets/authWidgets/loginWidget.svg'
import { Button } from '@/components/ui/button'
import { FieldError, FieldHint, FieldLabel } from '@/components/ui/form-field'
import { Input, PasswordInput } from '@/components/ui/input'
import { useLogin } from '@/hooks/auth/use-login'

export default function Login() {
  const {
    register,
    handleSubmit,
    errors,
    isValid,
    trigger,
    isLoginFailed,
    loginMutation,
  } = useLogin()

  return (
    <main className="flex min-h-screen items-center justify-center bg-deck-bg px-3 py-6 lg:px-0 lg:py-0">
      <div className="mr-16 hidden h-[570px] w-60 lg:block">
        <Image src={authWidget} width={240} height={570} alt="login widget" />
      </div>

      <div className="flex min-h-[610px] w-full max-w-[420px] flex-col rounded-md border border-deck-border bg-deck-bg px-6 pt-7 pb-7 lg:px-8 lg:pt-9 lg:pb-8">
        <form
          onSubmit={handleSubmit(data => loginMutation.mutate(data))}
          className="flex grow flex-col justify-between"
        >
          <div>
            <div>
              <h1 className="font-semibold text-[32px] text-deck-darkest leading-none">
                Login
              </h1>

              <p className="pt-3 text-base text-deck-secondary-text leading-tight">
                Que bom receber você novamente!
              </p>
            </div>

            <div className="flex w-full flex-col gap-6 pt-10">
              <div className="flex w-full flex-col gap-3">
                <FieldLabel htmlFor="email">E-mail Institucional *</FieldLabel>

                <div className="flex flex-col gap-2">
                  <Input
                    id="email"
                    variant={
                      errors.email || isLoginFailed ? 'error' : 'default'
                    }
                    type="email"
                    autoComplete="email"
                    placeholder="Insira seu e-mail"
                    aria-invalid={!!errors.email || isLoginFailed}
                    {...register('email', {
                      onBlur: () => trigger('email'),
                    })}
                  />

                  {/* A API não informa se o e-mail existe (evita expor quem
                      tem conta), então a falha de login é uma mensagem só. */}
                  <FieldError>
                    {errors.email?.message ||
                      (isLoginFailed && 'E-mail ou senha incorretos.')}
                  </FieldError>
                </div>
              </div>

              <div className="flex w-full flex-col gap-3">
                <FieldLabel htmlFor="password">Senha *</FieldLabel>

                <div className="flex flex-col gap-2">
                  <PasswordInput
                    id="password"
                    variant={errors.password ? 'error' : 'default'}
                    autoComplete="current-password"
                    placeholder="Insira sua senha"
                    aria-invalid={!!errors.password}
                    {...register('password', {
                      onBlur: () => trigger('password'),
                    })}
                  />

                  <div className="flex items-start justify-between gap-3">
                    {errors.password ? (
                      <FieldError>{errors.password.message}</FieldError>
                    ) : (
                      <FieldHint>Pelo menos 6 caracteres</FieldHint>
                    )}

                    <Link
                      href="/forgot-password"
                      className="shrink-0 rounded-sm font-medium text-deck-darkest text-xs leading-normal underline-offset-2 hover:underline focus-visible:underline"
                    >
                      Esqueci a minha senha
                    </Link>
                  </div>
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
              disabled={!isValid || loginMutation.isPending}
            >
              Login
            </Button>

            <Button type="button" asChild size="lg" className="mt-4 w-full">
              <Link href="/register">Criar uma Conta</Link>
            </Button>

            <Link
              href="/"
              className="absolute top-5 left-5 flex h-10 w-10 items-center justify-center rounded-full hover:bg-deck-clear-tone"
            >
              <ChevronLeft size={24} className="text-deck-darkest" />
            </Link>
          </div>
        </form>
      </div>

      <div className="ml-16 hidden min-h-[570px] w-64 lg:block">
        <Image src={loginWidget} width={257} height={570} alt="login widget" />
      </div>
    </main>
  )
}
