import { type UseMutationOptions, useMutation } from '@tanstack/react-query'
import { customInstance } from '../../mutator'

// PATCH /projects/{projectId}/archive. Escrito à mão porque `pnpm generate:api`
// falha hoje (orval.config.ts importa '@next/env', que não está instalado).
// Ao regenerar o cliente, troque por useProjectsControllerArchiveProject.
export const projectsControllerArchiveProject = (projectId: string) =>
  customInstance<void>({
    url: `/projects/${projectId}/archive`,
    method: 'PATCH',
  })

export function useProjectsControllerArchiveProject<TError = unknown>(
  options?: UseMutationOptions<void, TError, { projectId: string }>,
) {
  return useMutation({
    mutationFn: ({ projectId }) => projectsControllerArchiveProject(projectId),
    ...options,
  })
}
