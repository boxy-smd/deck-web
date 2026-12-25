'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type MouseEvent, useEffect, useId, useRef, useState } from 'react'
import { isMotionReduced, onMotionChange } from '@/lib/motion'
import { usePageTransitionStore } from '@/stores/page-transition-store'
import { BUTTON, COLORS, PublishAnimation, VIEWBOX } from './publish-animation'

const HREF = '/projects/publish'
/** Pixels por unidade do desenho: o texto de 62 unidades fica com 16px. */
const SCALE = 16 / 62
/** Pausa com a estrela pronta antes de a tela começar a ser coberta. */
const STAR_HOLD_MS = 180
/** Borda colorida do hover: 2px na tela. */
const BORDER_PX = 2

const slotWidth = BUTTON.width * SCALE
const slotHeight = BUTTON.height * SCALE
const svgWidth = VIEWBOX.width * SCALE
const svgHeight = VIEWBOX.height * SCALE
const centerX = (BUTTON.x - VIEWBOX.x) * SCALE
const centerY = (BUTTON.y - VIEWBOX.y) * SCALE

/**
 * Copia o desenho com ids próprios: se a cópia apontasse para as máscaras do
 * original (que fica oculto), partes da estrela sumiriam.
 */
function cloneWithOwnIds(svg: SVGSVGElement) {
  const copy = svg.cloneNode(true) as SVGSVGElement
  for (const node of copy.querySelectorAll('[id]')) {
    node.id = `${node.id}-copia`
  }
  for (const node of copy.querySelectorAll('[mask]')) {
    const mask = node.getAttribute('mask') ?? ''
    node.setAttribute('mask', mask.replace(/\)$/, '-copia)'))
  }
  return copy
}

/**
 * Encaixa o desenho em pixels inteiros. Sem isso, a borda fina cai entre
 * dois pixels e parece mais grossa e borrada.
 */
function alignToPixels(slot: HTMLElement | null, svg: SVGSVGElement | null) {
  if (!(slot && svg)) {
    return
  }
  const { left, top } = slot.getBoundingClientRect()
  svg.style.translate = `${Math.round(left) - left}px ${Math.round(top) - top}px`
}

export function PublishProjectButton() {
  const router = useRouter()
  const startTransition = usePageTransitionStore(state => state.start)
  const idPrefix = `publicar${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const slotRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const animationRef = useRef<PublishAnimation | null>(null)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) {
      return
    }
    let holdTimer = 0
    const animation = new PublishAnimation({
      svg,
      idPrefix,
      reducedMotion: isMotionReduced(),
      borderWidth: BORDER_PX / SCALE,
      onStar: () => {
        holdTimer = window.setTimeout(() => {
          const rect = animation.circleRect()
          const box = svg.getBoundingClientRect()
          startTransition({
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            radius: rect.width / 2,
            color: COLORS.purple,
            href: HREF,
            star: {
              node: cloneWithOwnIds(svg),
              left: box.left,
              top: box.top,
              width: box.width,
              height: box.height,
            },
          })
          // A cópia assume daqui; o original some para não aparecer duplicado.
          setLeaving(true)
        }, STAR_HOLD_MS)
      },
    })
    animationRef.current = animation
    const align = () => alignToPixels(slotRef.current, svg)
    align()
    window.addEventListener('resize', align)
    const stopMotionSync = onMotionChange(() =>
      animation.setReducedMotion(isMotionReduced()),
    )

    return () => {
      window.removeEventListener('resize', align)
      stopMotionSync()
      window.clearTimeout(holdTimer)
      animation.destroy()
      animationRef.current = null
    }
  }, [idPrefix, startTransition])

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Ctrl/Cmd/Shift + clique e clique do meio continuam abrindo em outra aba.
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    event.preventDefault()
    if (isMotionReduced()) {
      router.push(HREF)
      return
    }
    router.prefetch(HREF)
    animationRef.current?.press()
  }

  return (
    <div
      ref={slotRef}
      className="relative z-50 shrink-0"
      style={{ width: slotWidth, height: slotHeight }}
    >
      <svg
        ref={svgRef}
        aria-hidden="true"
        viewBox={`${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.width} ${VIEWBOX.height}`}
        className="pointer-events-none absolute max-w-none overflow-visible"
        style={{
          width: svgWidth,
          height: svgHeight,
          left: slotWidth / 2 - centerX,
          top: slotHeight / 2 - centerY,
          visibility: leaving ? 'hidden' : 'visible',
        }}
      />
      <Link
        href={HREF}
        aria-label="Novo Projeto"
        className="absolute inset-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-deck-darkest focus-visible:ring-offset-4"
        onClick={handleClick}
        onPointerEnter={() => {
          router.prefetch(HREF)
          alignToPixels(slotRef.current, svgRef.current)
          animationRef.current?.setHover(true)
        }}
        onPointerLeave={event => {
          animationRef.current?.setHover(
            event.currentTarget.matches(':focus-visible'),
          )
        }}
        onPointerMove={event =>
          animationRef.current?.setPointer(event.clientX, event.clientY)
        }
        onFocus={event => {
          if (event.currentTarget.matches(':focus-visible')) {
            animationRef.current?.setHover(true)
          }
        }}
        onBlur={() => animationRef.current?.setHover(false)}
      />
    </div>
  )
}
