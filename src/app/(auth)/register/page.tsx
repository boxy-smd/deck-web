'use client'

import { ChevronLeft } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { FormProvider } from 'react-hook-form'
import authWidget from '@/assets/widgets/authWidgets/authWidget.svg'
import finishRegisterWidget from '@/assets/widgets/authWidgets/finishRegisterWidget.svg'
import registerWidget from '@/assets/widgets/authWidgets/registerWidget.svg'
import { RegisterMailStep } from '@/components/register/register-mail-step'
import { MoreYouRegisterStep } from '@/components/register/register-more-you-step'
import { RegisterNameStep } from '@/components/register/register-name-step'
import { Button } from '@/components/ui/button'
import { type RegisterFormSchema, useRegister } from '@/hooks/auth/use-register'

export default function Register() {
  const {
    currentStep,
    registerMutation,
    registerErrorMessage,
    methods,
    goToNextStep,
    goToPreviousStep,
  } = useRegister()

  const isFistStep = currentStep === 1

  return (
    <main className="flex min-h-screen items-center justify-center bg-deck-bg px-3 py-6 lg:px-0 lg:py-0">
      <div className="mr-16 hidden h-[570px] w-60 lg:block">
        <Image
          src={authWidget}
          width={240}
          height={570}
          alt="register widget"
        />
      </div>

      <FormProvider {...methods}>
        <form
          onSubmit={methods.handleSubmit(data =>
            registerMutation.mutate(data as unknown as RegisterFormSchema),
          )}
        >
          {currentStep === 1 && (
            <RegisterMailStep onGoToNextStep={goToNextStep} />
          )}

          {currentStep === 2 && (
            <RegisterNameStep onGoToNextStep={goToNextStep} />
          )}

          {currentStep === 3 && (
            <MoreYouRegisterStep
              isSubmitting={registerMutation.isPending}
              submitError={registerErrorMessage}
            />
          )}

          {currentStep > 1 && (
            <Button
              type="button"
              onClick={goToPreviousStep}
              className="absolute top-5 left-5 rounded-full text-slate-700 hover:bg-slate-200"
              variant="transparent"
              size="icon"
            >
              <ChevronLeft size={24} />
            </Button>
          )}

          {isFistStep && (
            <Button
              asChild
              onClick={goToPreviousStep}
              className="absolute top-5 left-5 rounded-full text-slate-700 hover:bg-slate-200"
              variant="transparent"
              size="icon"
            >
              <Link href="/login">
                <ChevronLeft size={24} />
              </Link>
            </Button>
          )}
        </form>
      </FormProvider>

      <div className="ml-16 hidden h-[570px] w-60 lg:block">
        <Image
          src={currentStep === 3 ? finishRegisterWidget : registerWidget}
          width={240}
          height={570}
          alt="register widget"
        />
      </div>
    </main>
  )
}
