'use client'

import hljs from 'highlight.js/lib/common'
import { useEffect, useMemo, useRef } from 'react'

import { sanitizeContent } from '@/lib/sanitize-content'
import { cn } from '@/lib/utils'

interface RichTextContentProps {
  html: string
  className?: string
}

/**
 * Mostra o HTML salvo pelo editor. Os blocos de código vêm sem cores (o
 * editor pinta com decorações), então o realce é aplicado aqui, com as
 * mesmas classes e o mesmo tema do editor.
 *
 * O HTML é sempre sanitizado aqui: a API limpa o conteúdo ao salvar, mas
 * isso também cobre o que foi salvo antes e a prévia, que não passa por ela.
 */
export function RichTextContent({ html, className }: RichTextContentProps) {
  const ref = useRef<HTMLDivElement>(null)
  // Mesmo objeto enquanto o HTML não mudar: com um objeto novo a cada render,
  // o React reaplicaria o innerHTML e apagaria o realce.
  const innerHtml = useMemo(() => ({ __html: sanitizeContent(html) }), [html])

  // biome-ignore lint/correctness/useExhaustiveDependencies: o HTML novo troca o DOM; é preciso realçar de novo
  useEffect(() => {
    const blocks = ref.current?.querySelectorAll<HTMLElement>('pre code')
    for (const code of blocks ?? []) {
      if (code.dataset.highlighted) {
        continue
      }
      const language = /language-([\w-]+)/.exec(code.className)?.[1]
      if (language && !hljs.getLanguage(language)) {
        code.classList.replace(`language-${language}`, 'language-plaintext')
      }
      hljs.highlightElement(code)
    }
  }, [html])

  return (
    <div
      ref={ref}
      className={cn('rich-text-content', className)}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitizado em sanitizeContent
      dangerouslySetInnerHTML={innerHtml}
    />
  )
}
