import { useEffect } from 'react'
import { useFormContext } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { FieldError, FieldHint, FieldLabel } from '@/components/ui/form-field'
import { Input, PasswordInput } from '@/components/ui/input'
import {
  PASSWORD_MISMATCH_MESSAGE,
  type RegisterFormSchema,
} from '@/hooks/auth/use-register'

interface RegisterMailProps {
  onGoToNextStep: () => void
}

export function RegisterMailStep({ onGoToNextStep }: RegisterMailProps) {
  const {
    register,
    formState: { errors, touchedFields },
    setError,
    clearErrors,
    trigger,
    watch,
  } = useFormContext<RegisterFormSchema>()

  const [email, password, confirmPassword] = watch([
    'email',
    'password',
    'confirmPassword',
  ])

  const hasStepErrors = Boolean(
    errors.email || errors.password || errors.confirmPassword,
  )
  const isFormValid =
    !hasStepErrors && Boolean(email && password && confirmPassword)

  const passwordsDiffer =
    Boolean(confirmPassword) && password !== confirmPassword
  const confirmErrorMessage = errors.confirmPassword?.message
  const isConfirmTouched = Boolean(touchedFields.confirmPassword)

  // A comparação das senhas fica aqui: o refine do schema inteiro só roda
  // quando todos os passos estão preenchidos, e a validação do campo sozinho
  // limparia este erro.
  useEffect(() => {
    if (!isConfirmTouched) {
      return
    }

    if (passwordsDiffer && confirmErrorMessage !== PASSWORD_MISMATCH_MESSAGE) {
      setError('confirmPassword', {
        type: 'manual',
        message: PASSWORD_MISMATCH_MESSAGE,
      })
    }

    if (!passwordsDiffer && confirmErrorMessage === PASSWORD_MISMATCH_MESSAGE) {
      clearErrors('confirmPassword')
    }
  }, [
    clearErrors,
    confirmErrorMessage,
    isConfirmTouched,
    passwordsDiffer,
    setError,
  ])

  async function handleNextStep() {
    const isValid = await trigger(['email', 'password', 'confirmPassword'])

    if (passwordsDiffer) {
      setError('confirmPassword', {
        type: 'manual',
        message: PASSWORD_MISMATCH_MESSAGE,
      })
      return
    }

    if (isValid) {
      onGoToNextStep()
    }
  }

  return (
    <div className="flex min-h-[610px] w-full max-w-[420px] flex-col rounded-md border border-deck-border bg-deck-bg px-6 pt-7 pb-7 lg:px-8 lg:pt-9 lg:pb-8">
      <div className="flex grow flex-col justify-between gap-8">
        <div className="flex flex-col gap-7">
          <div className="flex flex-col gap-3">
            <h1 className="font-semibold text-[32px] text-deck-darkest leading-none">
              Crie uma Conta!
            </h1>

            <p className="text-base text-deck-secondary-text leading-tight">
              Com uma conta, você poderá publicar seus projetos e interagir com
              a comunidade!
            </p>
          </div>

          <div className="flex w-full flex-col gap-6">
            <div className="flex w-full flex-col gap-3">
              <FieldLabel htmlFor="email">E-mail Institucional *</FieldLabel>

              <div className="flex flex-col gap-2">
                <Input
                  id="email"
                  variant={errors.email ? 'error' : 'default'}
                  type="email"
                  autoComplete="email"
                  placeholder="Insira seu e-mail"
                  aria-invalid={!!errors.email}
                  {...register('email')}
                />

                <FieldError>{errors.email?.message}</FieldError>
              </div>
            </div>

            <div className="flex w-full flex-col gap-3">
              <FieldLabel htmlFor="password">Senha *</FieldLabel>

              <div className="flex flex-col gap-2">
                <PasswordInput
                  id="password"
                  variant={errors.password ? 'error' : 'default'}
                  autoComplete="new-password"
                  placeholder="Crie uma senha"
                  aria-invalid={!!errors.password}
                  {...register('password')}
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
                Confirme sua senha *
              </FieldLabel>

              <div className="flex flex-col gap-2">
                <PasswordInput
                  id="confirmPassword"
                  variant={errors.confirmPassword ? 'error' : 'default'}
                  autoComplete="new-password"
                  placeholder="Repita a senha"
                  aria-invalid={!!errors.confirmPassword}
                  {...register('confirmPassword')}
                />

                <FieldError>{errors.confirmPassword?.message}</FieldError>
              </div>
            </div>
          </div>
        </div>

        <Button
          type="button"
          onClick={handleNextStep}
          className="w-full"
          variant="dark"
          size="lg"
          disabled={!isFormValid}
        >
          Avançar
        </Button>
      </div>
    </div>
  )
}
