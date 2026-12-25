'use client'

import {
  NodeViewContent,
  type NodeViewProps,
  NodeViewWrapper,
} from '@tiptap/react'
import { Check, ChevronDown, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

/** Nomes amigáveis; o resto aparece com a inicial maiúscula. */
const LANGUAGE_LABELS: Record<string, string> = {
  plaintext: 'Texto simples',
  bash: 'Bash',
  c: 'C',
  cpp: 'C++',
  csharp: 'C#',
  css: 'CSS',
  go: 'Go',
  graphql: 'GraphQL',
  java: 'Java',
  javascript: 'JavaScript',
  json: 'JSON',
  kotlin: 'Kotlin',
  markdown: 'Markdown',
  php: 'PHP',
  python: 'Python',
  ruby: 'Ruby',
  rust: 'Rust',
  scss: 'SCSS',
  shell: 'Shell',
  sql: 'SQL',
  swift: 'Swift',
  typescript: 'TypeScript',
  xml: 'HTML / XML',
  yaml: 'YAML',
}

function labelOf(language: string) {
  return (
    LANGUAGE_LABELS[language] ??
    language.charAt(0).toUpperCase() + language.slice(1)
  )
}

const isMac =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

export function CodeBlockNodeView({
  node,
  updateAttributes,
  extension,
  editor,
}: NodeViewProps) {
  const language: string = node.attrs.language || 'plaintext'
  const languages: string[] = [
    'plaintext',
    ...extension.options.lowlight
      .listLanguages()
      .filter((name: string) => name !== 'plaintext')
      .sort((a: string, b: string) => labelOf(a).localeCompare(labelOf(b))),
  ]

  const [copied, setCopied] = useState(false)
  const copiedTimer = useRef(0)
  useEffect(() => () => window.clearTimeout(copiedTimer.current), [])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(node.textContent)
      setCopied(true)
      window.clearTimeout(copiedTimer.current)
      copiedTimer.current = window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Sem permissão para a área de transferência: não faz nada.
    }
  }

  return (
    <NodeViewWrapper className="code-block" data-language={language}>
      <div className="code-block__bar" contentEditable={false}>
        <label className="code-block__language">
          <span className="sr-only">Linguagem do código</span>
          <select
            value={language}
            disabled={!editor.isEditable}
            onChange={event =>
              updateAttributes({ language: event.target.value })
            }
          >
            {languages.map(name => (
              <option key={name} value={name}>
                {labelOf(name)}
              </option>
            ))}
          </select>
          <ChevronDown size={14} aria-hidden />
        </label>

        <span className="code-block__hint">
          {isMac ? '⌘' : 'Ctrl'} + Enter para sair
        </span>

        <button
          type="button"
          className="code-block__copy"
          onClick={handleCopy}
          aria-label={copied ? 'Código copiado' : 'Copiar código'}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? 'Copiado' : 'Copiar'}</span>
        </button>
      </div>

      <pre spellCheck={false}>
        <NodeViewContent as="code" className={`hljs language-${language}`} />
      </pre>
    </NodeViewWrapper>
  )
}
