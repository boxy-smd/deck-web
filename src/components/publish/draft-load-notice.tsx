import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { InlineErrorNotice } from '@/components/ui/inline-error-notice'

interface DraftLoadNoticeProps {
  isLoading: boolean
  onRetry(): void
}

export function DraftLoadNotice({ isLoading, onRetry }: DraftLoadNoticeProps) {
  return (
    <div
      className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-deck-bg px-3"
      aria-busy={isLoading}
    >
      {isLoading ? (
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-deck-border border-t-deck-darkest" />
      ) : (
        <>
          <InlineErrorNotice
            message="Não foi possível carregar o rascunho. Verifique sua conexão e tente novamente."
            textSize="sm"
          />

          <div className="flex gap-2">
            <Button asChild size="sm" className="text-deck-darkest">
              <Link href="/">Voltar ao início</Link>
            </Button>

            <Button
              type="button"
              variant="dark"
              size="sm"
              className="text-deck-bg"
              onClick={onRetry}
            >
              Tentar novamente
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
