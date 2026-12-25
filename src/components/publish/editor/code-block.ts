import type { Editor } from '@tiptap/core'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import type { Node as PMNode } from '@tiptap/pm/model'
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { common, createLowlight } from 'lowlight'

import { CodeBlockNodeView } from './code-block-node-view'

const lowlight = createLowlight(common)

/**
 * Sai do bloco de código, como no Notion (Ctrl/Cmd + Enter):
 * - com o cursor no fim, cria um parágrafo logo abaixo;
 * - no meio, quebra o bloco em dois com um parágrafo entre eles, para
 *   escrever texto normal ali;
 * - num bloco vazio, ele vira parágrafo.
 */
export function breakOutOfCodeBlock(editor: Editor) {
  const { state, view } = editor
  const { $from, $to } = state.selection
  const node = $from.parent

  if (node.type.name !== 'codeBlock' || !$from.sameParent($to)) {
    return false
  }

  const { schema } = state
  const text = node.textContent
  const before = text.slice(0, $from.parentOffset).replace(/\n$/, '')
  const after = text.slice($to.parentOffset).replace(/^\n/, '')

  const codeBlock = (content: string) =>
    schema.nodes.codeBlock.create(node.attrs, schema.text(content))

  const nodes: PMNode[] = []
  if (before) {
    nodes.push(codeBlock(before))
  }
  const paragraph = schema.nodes.paragraph.create()
  nodes.push(paragraph)
  if (after) {
    nodes.push(codeBlock(after))
  }

  const start = $from.before()
  const tr = state.tr.replaceWith(start, $from.after(), nodes)
  const paragraphPos = start + (before ? nodes[0].nodeSize : 0) + 1
  tr.setSelection(TextSelection.create(tr.doc, paragraphPos)).scrollIntoView()
  view.dispatch(tr)
  return true
}

/** Mantém um parágrafo depois de um bloco de código no fim do documento,
 *  para sempre dar para clicar abaixo dele e continuar escrevendo. */
const trailingParagraph = new Plugin({
  key: new PluginKey('codeBlockTrailingParagraph'),
  appendTransaction: (transactions, _oldState, newState) => {
    if (!transactions.some(tr => tr.docChanged)) {
      return null
    }
    const last = newState.doc.lastChild
    if (last?.type.name !== 'codeBlock') {
      return null
    }
    return newState.tr.insert(
      newState.doc.content.size,
      newState.schema.nodes.paragraph.create(),
    )
  },
})

export const NotionCodeBlock = CodeBlockLowlight.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockNodeView)
  },

  addKeyboardShortcuts() {
    return {
      ...this.parent?.(),
      'Mod-Enter': ({ editor }) => breakOutOfCodeBlock(editor),
      // Tab indenta dentro do código em vez de sair do editor.
      Tab: ({ editor }) =>
        editor.isActive('codeBlock') && editor.commands.insertContent('  '),
    }
  },

  addProseMirrorPlugins() {
    return [...(this.parent?.() ?? []), trailingParagraph]
  },
}).configure({
  lowlight,
  defaultLanguage: 'plaintext',
  HTMLAttributes: { spellcheck: 'false' },
})
