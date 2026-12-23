import { useInfiniteQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import {
  getProjectsControllerFetchPostsQueryKey,
  getProjectsControllerFilterPostsQueryKey,
  projectsControllerFetchPosts,
  projectsControllerFilterPosts,
} from '@/http/api'

interface UsePostsFeedOptions {
  /** Filters accepted by `/posts/search`. Without any, every post is listed. */
  filters: URLSearchParams
  enabled?: boolean
}

/** Lists the published projects, one page at a time. */
export function usePostsFeed({ filters, enabled = true }: UsePostsFeedOptions) {
  const search = filters.toString()

  const { data, ...query } = useInfiniteQuery({
    queryKey: search
      ? [...getProjectsControllerFilterPostsQueryKey(), search]
      : getProjectsControllerFetchPostsQueryKey(),
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams(search)
      params.set('page', String(pageParam))

      return search
        ? projectsControllerFilterPosts({ params }, signal)
        : projectsControllerFetchPosts({ params }, signal)
    },
    initialPageParam: 1,
    getNextPageParam: ({ pagination }, _pages, page) =>
      page < pagination.totalPages ? page + 1 : undefined,
    enabled,
    placeholderData: previousData => previousData,
  })

  // A project published between two requests pushes the others to the next
  // page, so the same one can come twice
  const posts = useMemo(() => {
    const allPosts = data?.pages.flatMap(page => page.posts) ?? []

    return [...new Map(allPosts.map(post => [post.id, post])).values()]
  }, [data])

  return { ...query, posts }
}
