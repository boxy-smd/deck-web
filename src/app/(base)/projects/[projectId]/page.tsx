'use client'

import { ChevronLeft } from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'

import { ProjectOptionsMenu } from '@/components/project-options-menu'
import { ProjectView } from '@/components/project-view'
import { useAuthenticatedStudent } from '@/contexts/hooks/use-authenticated-student'
import { useProjectsControllerGetProject } from '@/http/api'

export default function ProjectPage() {
  const { projectId } = useParams<{
    projectId: string
  }>()
  const router = useRouter()
  const { student } = useAuthenticatedStudent()
  // Mesma query da ProjectView: o React Query reaproveita o resultado.
  const { data: project } = useProjectsControllerGetProject(projectId)

  const isAuthor =
    !!student.data && student.data.username === project?.author.username

  return (
    <div className="w-full">
      <div className="mx-auto flex w-full max-w-[860px] items-center justify-between px-3 pt-2 lg:px-0 lg:pt-4 print:hidden">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-deck-border bg-deck-bg px-3 font-medium text-[13px] text-deck-darkest hover:bg-slate-200"
        >
          <ChevronLeft size={18} />
          Voltar
        </button>

        {isAuthor && <ProjectOptionsMenu projectId={projectId} />}
      </div>

      <ProjectView id={projectId} />
    </div>
  )
}
