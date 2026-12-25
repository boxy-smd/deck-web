import { create } from 'zustand'

/** Círculo de onde a transição parte, em coordenadas da janela (px). */
export interface PageTransition {
  x: number
  y: number
  radius: number
  color: string
  href: string
  /** Cópia do desenho da estrela, mantida na tela até o círculo abrir. */
  star?: {
    node: SVGSVGElement
    left: number
    top: number
    width: number
    height: number
  }
}

interface PageTransitionState {
  transition: PageTransition | null
  start: (transition: PageTransition) => void
  finish: () => void
}

export const usePageTransitionStore = create<PageTransitionState>(set => ({
  transition: null,
  start: transition => set({ transition }),
  finish: () => set({ transition: null }),
}))
