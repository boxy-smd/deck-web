import '../styles/globals.css'
import type { Metadata } from 'next'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import type { ReactNode } from 'react'

import { CardExpandTransition } from '@/components/card-expand-transition'
import { PageTransitionOverlay } from '@/components/page-transition-overlay'
import { motionBootScript } from '@/lib/motion-boot'
import { QueryProvider } from '@/lib/tanstack-query/query-provider'
import { GlobalStateSync } from '@/providers/global-state-sync'
import { NextAuthSessionProvider } from '@/providers/session-provider'

export const metadata: Metadata = {
  title: 'Deck',
  description:
    'Conheça o repositório de trabalhos acadêmicos multidisciplinares do curso de Sistemas e Mídias Digitais',
  authors: [
    {
      name: 'Amanda Coelho',
      url: 'http://linkedIn.com/in/amandaco3lho/',
    },
    {
      name: 'David Silva',
      url: 'https://github.com/davsilvam',
    },
    {
      name: 'Gabriel Sousa',
      url: '',
    },
    {
      name: 'Guilherme Bessa',
      url: 'https://github.com/Guiezz',
    },
    {
      name: 'Levi Ribeiro',
      url: 'https://github.com/ribeiroLevi',
    },
    {
      name: 'Márcio Freires',
      url: 'https://github.com/Siriusz1',
    },
  ],
  creator: 'Deck Team',
  keywords: [
    'deck',
    'trabalhos acadêmicos',
    'sistemas e mídias digitais',
    'repositório',
    'multidisciplinar',
    'universidade federal do ceará',
    'ufc',
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode
}>) {
  return (
    // A classe reduce-motion pode ser posta pelo script antes da hidratação.
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: script fixo, sem dados do usuário
          dangerouslySetInnerHTML={{ __html: motionBootScript }}
        />
      </head>
      <body
        className="overflow-x-hidden"
        suppressHydrationWarning={true}
      >
        <NuqsAdapter>
          <QueryProvider>
            <NextAuthSessionProvider>
              <GlobalStateSync>{children}</GlobalStateSync>
              <PageTransitionOverlay />
              <CardExpandTransition />
            </NextAuthSessionProvider>
          </QueryProvider>
        </NuqsAdapter>
      </body>
    </html>
  )
}
