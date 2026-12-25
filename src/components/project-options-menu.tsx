'use client'

import { Archive, Download, Ellipsis, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { InlineErrorNotice } from '@/components/ui/inline-error-notice'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  getProjectsControllerFetchPostsQueryKey,
  getProjectsControllerGetProjectQueryKey,
  useProjectsControllerDeleteProject,
} from '@/http/api'
import { useProjectsControllerArchiveProject } from '@/http/archive-project'
import { queryClient } from '@/lib/tanstack-query/client'
import { cn } from '@/lib/utils'

type ConfirmAction = 'archive' | 'delete'

const CONFIRM_COPY: Record<
  ConfirmAction,
  { title: string; description: string; confirm: string; pending: string }
> = {
  archive: {
    title: 'Arquivar Projeto',
    description:
      'O projeto deixará de aparecer no feed, nas buscas e no seu perfil. Ele não será excluído.',
    confirm: 'Arquivar',
    pending: 'Arquivando...',
  },
  delete: {
    title: 'Excluir Projeto',
    description:
      'Tem certeza de que deseja excluir permanentemente esse projeto?',
    confirm: 'Excluir',
    pending: 'Excluindo...',
  },
}

const menuItemClassName =
  'flex w-full items-center gap-1.5 bg-deck-bg px-3 py-2 text-left text-deck-darkest text-sm tracking-[-0.0075em] hover:bg-deck-clear-hover'

export function exportProject() {
  window.print()
}

export function ProjectOptionsMenu({ projectId }: { projectId: string }) {
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function leaveProject() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: getProjectsControllerFetchPostsQueryKey(),
      }),
      queryClient.invalidateQueries({ queryKey: ['/posts/search'] }),
    ])
    queryClient.removeQueries({
      queryKey: getProjectsControllerGetProjectQueryKey(projectId),
    })
    router.push('/')
  }

  function handleError(fallback: string) {
    setError(
      typeof navigator !== 'undefined' && !navigator.onLine
        ? 'Sem conexão. Verifique sua internet e tente novamente.'
        : fallback,
    )
  }

  const deleteProjectMutation = useProjectsControllerDeleteProject({
    mutation: {
      networkMode: 'online',
      retry: 0,
      onSuccess: leaveProject,
      onError: () => handleError('Não foi possível excluir o projeto.'),
    },
  })

  const archiveProjectMutation = useProjectsControllerArchiveProject({
    networkMode: 'online',
    retry: 0,
    onSuccess: leaveProject,
    onError: () => handleError('Não foi possível arquivar o projeto.'),
  })

  const activeMutation =
    confirmAction === 'archive' ? archiveProjectMutation : deleteProjectMutation
  const copy = confirmAction ? CONFIRM_COPY[confirmAction] : null

  function openConfirm(action: ConfirmAction) {
    setError(null)
    setIsMenuOpen(false)
    setConfirmAction(action)
  }

  return (
    <>
      <Popover open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <PopoverTrigger
          className="flex size-10 items-center justify-center rounded-full text-deck-darkest hover:bg-deck-bg-hover print:hidden"
          aria-label="Opções do projeto"
        >
          <Ellipsis className="size-6" />
        </PopoverTrigger>

        <PopoverContent
          align="end"
          className="flex w-[172px] flex-col overflow-hidden rounded-md border border-deck-border bg-deck-bg p-0"
        >
          <button
            type="button"
            className={menuItemClassName}
            onClick={() => {
              setIsMenuOpen(false)
              // Espera o popover fechar para ele não sair na impressão.
              setTimeout(exportProject, 150)
            }}
          >
            <Download className="size-[18px]" />
            Exportar
          </button>

          <button
            type="button"
            className={menuItemClassName}
            onClick={() => openConfirm('archive')}
          >
            <Archive className="size-[18px]" />
            Arquivar
          </button>

          <button
            type="button"
            className={cn(menuItemClassName, 'text-deck-red-icon')}
            onClick={() => openConfirm('delete')}
          >
            <Trash2 className="size-[18px]" />
            Excluir
          </button>
        </PopoverContent>
      </Popover>

      <Dialog
        open={!!confirmAction}
        onOpenChange={open => !open && setConfirmAction(null)}
      >
        {copy && (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{copy.title}</DialogTitle>
              <DialogDescription>{copy.description}</DialogDescription>
            </DialogHeader>

            {error && <InlineErrorNotice message={error} textSize="sm" />}

            <DialogFooter>
              <Button
                onClick={() => setConfirmAction(null)}
                type="button"
                size="sm"
              >
                Cancelar
              </Button>

              <Button
                onClick={() => {
                  setError(null)
                  activeMutation.mutate({ projectId })
                }}
                disabled={activeMutation.isPending}
                variant="dark"
                size="sm"
                type="button"
              >
                {activeMutation.isPending ? copy.pending : copy.confirm}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
