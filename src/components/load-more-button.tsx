import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface LoadMoreButtonProps {
  isLoading: boolean
  hasError: boolean
  onLoadMore: () => void
}

export function LoadMoreButton({
  isLoading,
  hasError,
  onLoadMore,
}: LoadMoreButtonProps) {
  return (
    <div className="col-span-full flex flex-col items-center gap-3 py-4">
      {hasError && !isLoading && (
        <p role="alert" className="text-center text-deck-secondary-text">
          Não foi possível carregar mais projetos.
        </p>
      )}

      <Button
        variant="dark"
        onClick={() => onLoadMore()}
        disabled={isLoading}
        className="h-10 min-w-[160px] gap-2"
      >
        {isLoading && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {isLoading
          ? 'Carregando...'
          : hasError
            ? 'Tentar novamente'
            : 'Carregar mais'}
      </Button>
    </div>
  )
}
