'use client'

import { ChevronLeft } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { type ReactNode, useEffect, useRef } from 'react'
import authWidget from '@/assets/widgets/authWidgets/authWidget.svg'
import loginWidget from '@/assets/widgets/authWidgets/loginWidget.svg'

interface AuthShellProps {
  title: string
  description: string
  /** Replaces a form: moves focus to the title so screen readers announce it. */
  isResult?: boolean
  children: ReactNode
}

export function AuthShell({
  title,
  description,
  isResult = false,
  children,
}: AuthShellProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (isResult) {
      titleRef.current?.focus()
    }
  }, [isResult])

  return (
    <main className="flex min-h-screen items-center justify-center bg-deck-bg px-3 py-6 lg:px-0 lg:py-0">
      <Link
        href="/login"
        aria-label="Voltar para o login"
        className="absolute top-5 left-5 flex h-10 w-10 items-center justify-center rounded-full hover:bg-deck-clear-tone"
      >
        <ChevronLeft size={24} className="text-deck-darkest" />
      </Link>

      <div className="mr-16 hidden h-[570px] w-60 lg:block">
        <Image src={authWidget} width={240} height={570} alt="" />
      </div>

      <div className="flex min-h-[610px] w-full max-w-[420px] flex-col rounded-md border px-6 py-7 lg:px-8 lg:py-9">
        <h1
          ref={titleRef}
          tabIndex={isResult ? -1 : undefined}
          className="font-semibold text-[32px] text-deck-darkest leading-none outline-hidden"
        >
          {title}
        </h1>

        <p className="pt-3 text-base text-deck-secondary-text leading-tight">
          {description}
        </p>

        {children}
      </div>

      <div className="ml-16 hidden min-h-[570px] w-64 lg:block">
        <Image src={loginWidget} width={257} height={570} alt="" />
      </div>
    </main>
  )
}
